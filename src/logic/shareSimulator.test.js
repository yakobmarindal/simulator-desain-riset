import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_URL,
  SUPPORTED_SHARE_LANGUAGES,
  buildSharePayload,
  createShareAdapter
} from './shareSimulator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

test('buildSharePayload is pure, deterministic, deeply frozen, and falls back to id', () => {
  assert.equal(CANONICAL_URL, 'https://simulator-desain-riset.netlify.app');
  assert.deepEqual(SUPPORTED_SHARE_LANGUAGES, ['id', 'en']);

  const idPayload = buildSharePayload('id');
  const enPayload = buildSharePayload('en');
  const fallbackPayload = buildSharePayload('fr');

  assert.equal(Object.isFrozen(idPayload), true);
  assert.equal(Object.isFrozen(enPayload), true);
  assert.deepEqual(fallbackPayload, idPayload);
  assert.equal(idPayload.url, CANONICAL_URL);
  assert.equal(enPayload.url, CANONICAL_URL);
  assert.ok(idPayload.clipboardText.includes(CANONICAL_URL));
  assert.ok(enPayload.clipboardText.includes(CANONICAL_URL));
  assert.match(idPayload.text, /9 desain/i);
  assert.match(idPayload.text, /8 ancaman validitas internal/i);
  assert.match(enPayload.text, /9 .*designs/i);
  assert.match(enPayload.text, /8 internal validity threats/i);
});

test('shareSimulator is strictly isolated from blueprintSheet and appController', async () => {
  const source = await fs.readFile(path.join(__dirname, 'shareSimulator.js'), 'utf8');
  const codeOnly = source
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '');
  assert.equal(/blueprintSheet/.test(codeOnly), false);
  assert.equal(/appController/.test(codeOnly), false);
  assert.equal(/innerHTML/.test(codeOnly), false);
});

test('createShareAdapter prefers Clipboard API and falls back to temporary textarea cleanly', async () => {
  const copiedTexts = [];
  const adapterWithClipboard = createShareAdapter({
    clipboard: {
      writeText: async (text) => {
        copiedTexts.push(text);
      }
    }
  });

  const clipResult = await adapterWithClipboard.copyInvite('en');
  assert.equal(clipResult.ok, true);
  assert.equal(clipResult.method, 'clipboard');
  assert.equal(copiedTexts.length, 1);
  assert.equal(copiedTexts[0], buildSharePayload('en').clipboardText);

  // Fallback when clipboard rejects
  const appended = [];
  const removed = [];
  let createdTextarea = null;
  const mockDocument = {
    body: {
      appendChild: (el) => appended.push(el),
      removeChild: (el) => removed.push(el)
    },
    createElement: (tag) => {
      assert.equal(tag, 'textarea');
      createdTextarea = {
        value: '',
        style: {},
        attrs: {},
        setAttribute: (k, v) => {
          createdTextarea.attrs[k] = v;
        },
        focus: () => {},
        select: () => {}
      };
      return createdTextarea;
    },
    execCommand: (cmd) => cmd === 'copy'
  };

  const fallbackAdapter = createShareAdapter({
    clipboard: {
      writeText: async () => {
        throw new Error('Clipboard denied');
      }
    },
    documentObj: mockDocument
  });

  const fallbackResult = await fallbackAdapter.copyInvite('id');
  assert.equal(fallbackResult.ok, true);
  assert.equal(fallbackResult.method, 'execCommand');
  assert.equal(createdTextarea.value, buildSharePayload('id').clipboardText);
  assert.equal(appended.length, 1);
  assert.equal(removed.length, 1);

  // Do not report success when both clipboard and fallback fail
  const failingAdapter = createShareAdapter({
    documentObj: {
      ...mockDocument,
      execCommand: () => false
    }
  });
  const failResult = await failingAdapter.copyInvite('id');
  assert.equal(failResult.ok, false);
  assert.equal(failResult.status, 'failed');
});

test('nativeShare invokes injected shareFn only on call and handles AbortError as cancelled', async () => {
  let shareCalls = 0;
  const sharedPayloads = [];

  const shareAdapter = createShareAdapter({
    shareFn: async (data) => {
      shareCalls += 1;
      sharedPayloads.push(data);
    }
  });

  // No automatic invocation upon creation
  assert.equal(shareCalls, 0);

  const okRes = await shareAdapter.nativeShare('en');
  assert.equal(okRes.ok, true);
  assert.equal(okRes.status, 'shared');
  assert.equal(shareCalls, 1);
  assert.equal(sharedPayloads[0].url, CANONICAL_URL);

  const abortAdapter = createShareAdapter({
    shareFn: async () => {
      const err = new Error('User cancelled');
      err.name = 'AbortError';
      throw err;
    }
  });
  const abortRes = await abortAdapter.nativeShare('id');
  assert.equal(abortRes.ok, false);
  assert.equal(abortRes.status, 'cancelled');

  const unavailableAdapter = createShareAdapter();
  const unavailRes = await unavailableAdapter.nativeShare('id');
  assert.equal(unavailRes.ok, false);
  assert.equal(unavailRes.status, 'unavailable');
});
