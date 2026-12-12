import test from 'node:test';
import assert from 'node:assert/strict';

import { createAppController } from './appController.js';
import { getDesignById } from './designCatalog.js';
import { createNotationCanvas } from '../components/NotationCanvas.js';
import { createStudioHeader } from '../components/StudioHeader.js';
import { createShareAdapter } from './shareSimulator.js';
import { createTactileAudio } from './tactileAudio.js';

function createMockElement(tagName, namespace = null) {
  const attrs = new Map();
  const listeners = new Map();
  const children = [];
  const el = {
    tagName: tagName.toUpperCase(),
    namespace,
    children,
    parentNode: null,
    style: {
      setProperty: () => {}
    },
    value: '',
    textContent: '',
    hidden: false,
    focused: false,
    setAttribute(k, v) {
      attrs.set(k, String(v));
      if (k === 'hidden') {
        this.hidden = true;
      }
    },
    getAttribute(k) {
      return attrs.has(k) ? attrs.get(k) : null;
    },
    removeAttribute(k) {
      attrs.delete(k);
      if (k === 'hidden') {
        this.hidden = false;
      }
    },
    hasAttribute(k) {
      return attrs.has(k);
    },
    appendChild(child) {
      children.push(child);
      child.parentNode = this;
      return child;
    },
    append(...nodes) {
      for (const n of nodes) {
        this.appendChild(n);
      }
    },
    removeChild(child) {
      const idx = children.indexOf(child);
      if (idx !== -1) {
        children.splice(idx, 1);
        child.parentNode = null;
      }
    },
    replaceChildren(...nodes) {
      children.length = 0;
      for (const n of nodes) {
        this.appendChild(n);
      }
    },
    addEventListener(type, fn) {
      if (!listeners.has(type)) {
        listeners.set(type, new Set());
      }
      listeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      if (listeners.has(type)) {
        listeners.get(type).delete(fn);
      }
    },
    dispatchEvent(event) {
      const set = listeners.get(event.type);
      if (set) {
        for (const fn of set) {
          fn(event);
        }
      }
    },
    focus() {
      this.focused = true;
    },
    closest() {
      return null;
    },
    getBoundingClientRect() {
      return { left: 0, top: 0, width: 100, height: 40 };
    },
    get firstChild() {
      return children[0] || null;
    },
    get id() {
      return attrs.get('id') || '';
    },
    set id(val) {
      attrs.set('id', String(val));
    },
    get className() {
      return attrs.get('class') || '';
    },
    set className(val) {
      attrs.set('class', String(val));
    }
  };
  return el;
}

function createMockDocument() {
  const docListeners = new Map();
  const rootEl = createMockElement('html');
  const bodyEl = createMockElement('body');
  const appEl = createMockElement('div');
  appEl.setAttribute('id', 'app');

  function findById(node, targetId) {
    if (!node || typeof node.getAttribute !== 'function') {
      return null;
    }
    if (node.getAttribute('id') === targetId) {
      return node;
    }
    for (const child of node.children || []) {
      const found = findById(child, targetId);
      if (found) {
        return found;
      }
    }
    return null;
  }

  return {
    documentElement: rootEl,
    body: bodyEl,
    title: '',
    createElement(tag) {
      return createMockElement(tag);
    },
    createElementNS(ns, tag) {
      return createMockElement(tag, ns);
    },
    createTextNode(text) {
      return { nodeType: 3, textContent: String(text), parentNode: null };
    },
    getElementById(id) {
      if (id === 'app') {
        return appEl;
      }
      return findById(appEl, id);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) {
        docListeners.set(type, new Set());
      }
      docListeners.get(type).add(fn);
    },
    removeEventListener(type, fn) {
      if (docListeners.has(type)) {
        docListeners.get(type).delete(fn);
      }
    },
    dispatchEvent(event) {
      const set = docListeners.get(event.type);
      if (set) {
        for (const fn of set) {
          fn(event);
        }
      }
    }
  };
}

function collectSvgNodesByTag(root, tagName, results = []) {
  if (!root) {
    return results;
  }
  if (root.tagName === tagName.toUpperCase()) {
    results.push(root);
  }
  for (const child of root.children || []) {
    collectSvgNodesByTag(child, tagName, results);
  }
  return results;
}

test('NotationCanvas faithfully renders design notationRows without fabricating pretest or random assignment', () => {
  const doc = createMockDocument();
  const canvas = createNotationCanvas({ documentObj: doc, windowObj: null });

  const posttestOnly = getDesignById('posttest-only-control');
  canvas.update({ design: posttestOnly, language: 'id' });
  const textNodesPostOnly = collectSvgNodesByTag(canvas.element, 'text').map(
    (n) => n.textContent
  );
  assert.ok(textNodesPostOnly.includes('R'));
  assert.ok(textNodesPostOnly.includes('X'));
  assert.ok(textNodesPostOnly.includes('O1'));
  assert.ok(textNodesPostOnly.includes('O2'));
  assert.equal(textNodesPostOnly.includes('Pretest'), false);

  const oneShot = getDesignById('one-shot-case');
  canvas.update({ design: oneShot, language: 'id' });
  const textNodesOneShot = collectSvgNodesByTag(canvas.element, 'text').map(
    (n) => n.textContent
  );
  assert.equal(textNodesOneShot.includes('R'), false);
  assert.equal(textNodesOneShot.includes('NR'), false);
  assert.deepEqual(
    textNodesOneShot.filter((t) => t === 'X' || t === 'O1'),
    ['X', 'O1']
  );

  canvas.destroy();
});

test('StudioHeader manages share disclosure #share-toggle-btn / #share-panel and Escape focus restoration', async () => {
  const doc = createMockDocument();
  const controller = createAppController();
  let audioCtxCreated = 0;
  const audio = createTactileAudio({
    AudioContextCtor: class {
      constructor() {
        audioCtxCreated += 1;
        this.state = 'running';
        this.currentTime = 0;
        this.destination = {};
      }
      createOscillator() {
        return {
          frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {},
          disconnect() {},
          start() {},
          stop() {}
        };
      }
      createGain() {
        return {
          gain: { setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect() {},
          disconnect() {}
        };
      }
      close() {}
    }
  });
  const shareAdapter = createShareAdapter({
    clipboard: { writeText: async () => {} }
  });

  const header = createStudioHeader({
    documentObj: doc,
    controller,
    audio,
    shareAdapter
  });
  doc.getElementById('app').appendChild(header.element);

  // AudioContext must not be created on initial render
  assert.equal(audioCtxCreated, 0);

  const toggleBtn = doc.getElementById('share-toggle-btn');
  const sharePanel = doc.getElementById('share-panel');
  assert.ok(toggleBtn);
  assert.ok(sharePanel);
  assert.equal(toggleBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(toggleBtn.getAttribute('aria-controls'), 'share-panel');
  assert.equal(sharePanel.hasAttribute('hidden'), true);

  toggleBtn.dispatchEvent({ type: 'click' });
  assert.equal(header.isShareOpen(), true);
  assert.equal(toggleBtn.getAttribute('aria-expanded'), 'true');
  assert.equal(sharePanel.hasAttribute('hidden'), false);

  // Escape closes disclosure and restores focus to #share-toggle-btn
  doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(header.isShareOpen(), false);
  assert.equal(toggleBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(sharePanel.hasAttribute('hidden'), true);
  assert.equal(toggleBtn.focused, true);

  header.destroy();
  audio.cleanup();
});
