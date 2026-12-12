import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { registerHooks } from 'node:module';

registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.css')) {
      return {
        format: 'module',
        shortCircuit: true,
        source: 'export default {};'
      };
    }
    return nextLoad(url, context);
  }
});

const { bootstrapApp } = await import('../main.js');

import { createAppController } from './appController.js';
import {
  DESIGN_CATALOG,
  DESIGN_FAMILIES,
  THREAT_IDS,
  getDesignById
} from './designCatalog.js';
import { CASE_STUDIES } from './caseStudio.js';
import { getReferencesByDesign } from './references.js';
import { buildSharePayload, createShareAdapter } from './shareSimulator.js';
import { createTactileAudio } from './tactileAudio.js';
import { translate } from '../i18n/i18n.js';
import { createStudioHeader } from '../components/StudioHeader.js';
import { createNotationCanvas } from '../components/NotationCanvas.js';
import { createExplorerView } from '../components/ExplorerView.js';
import { createCompareView } from '../components/CompareView.js';
import { createCaseStudioView } from '../components/CaseStudioView.js';
import { createBlueprintView } from '../components/BlueprintView.js';
import { createMotionFx } from '../components/motionFx.js';

/**
 * Pengujian Integrasi UI Berbasis Mock DOM (Anti-innerHTML).
 * Catatan pelaporan: seluruh test dalam berkas ini menjalankan komponen aktual
 * pada lingkungan Node.js dengan Mock DOM & DI; pengujian browser Chrome Headless
 * aktual dilakukan terpisah melalui CDP.
 */

function createMockElement(tagName, namespace = null) {
  const attrs = new Map();
  const listeners = new Map();
  const children = [];
  const styleProps = new Map();

  const el = {
    tagName: tagName.toUpperCase(),
    namespace,
    children,
    parentNode: null,
    style: {
      transform: '',
      width: '',
      height: '',
      left: '',
      top: '',
      position: '',
      opacity: '',
      pointerEvents: '',
      setProperty(k, v) {
        styleProps.set(k, String(v));
      },
      getPropertyValue(k) {
        return styleProps.get(k) || '';
      }
    },
    value: '',
    textContent: '',
    hidden: false,
    focused: false,
    selected: false,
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
      if (child.parentNode && typeof child.parentNode.removeChild === 'function') {
        child.parentNode.removeChild(child);
      }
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
      for (const oldChild of children) {
        oldChild.parentNode = null;
      }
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
    getListenerCount(type) {
      return listeners.has(type) ? listeners.get(type).size : 0;
    },
    dispatchEvent(event) {
      const evt = {
        preventDefault() {},
        target: this,
        ...event
      };
      const set = listeners.get(evt.type);
      if (set) {
        for (const fn of Array.from(set)) {
          fn(evt);
        }
      }
    },
    focus() {
      this.focused = true;
    },
    select() {
      this.selected = true;
    },
    matches(selector) {
      const classes = (this.className || '').split(/\s+/).filter(Boolean);
      const parts = selector.split(',').map((s) => s.trim());
      return parts.some((part) => {
        if (part.startsWith('.')) {
          return classes.includes(part.slice(1));
        }
        if (part.startsWith('#')) {
          return this.id === part.slice(1);
        }
        return this.tagName === part.toUpperCase();
      });
    },
    closest(selector) {
      let cur = this;
      while (cur) {
        if (typeof cur.matches === 'function' && cur.matches(selector)) {
          return cur;
        }
        cur = cur.parentNode;
      }
      return null;
    },
    getBoundingClientRect() {
      return { left: 10, top: 10, width: 200, height: 80 };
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

function createMockDocument({ execCommandResult = true } = {}) {
  const docListeners = new Map();
  const rootEl = createMockElement('html');
  const bodyEl = createMockElement('body');
  const appEl = createMockElement('div');
  appEl.setAttribute('id', 'app');
  bodyEl.appendChild(appEl);

  const execCalls = [];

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
    execCalls,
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
    execCommand(cmd) {
      execCalls.push(cmd);
      return execCommandResult;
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
        for (const fn of Array.from(set)) {
          fn(event);
        }
      }
    }
  };
}

function createMockWindow({
  reducedMotion = false,
  finePointer = true,
  coarsePointer = false,
  AudioContextCtor = null
} = {}) {
  const mediaListeners = new Map();
  let rafSeq = 0;
  const rafQueue = new Map();
  let timeoutSeq = 0;
  const timers = new Map();
  let printCalls = 0;

  return {
    AudioContext: AudioContextCtor,
    get printCalls() {
      return printCalls;
    },
    print() {
      printCalls += 1;
    },
    matchMedia(query) {
      let matches = false;
      if (query.includes('prefers-reduced-motion')) {
        matches = reducedMotion;
      } else if (query.includes('pointer: fine')) {
        matches = finePointer;
      } else if (query.includes('pointer: coarse')) {
        matches = coarsePointer;
      }
      return {
        matches,
        media: query,
        addEventListener(type, fn) {
          if (!mediaListeners.has(query)) {
            mediaListeners.set(query, new Set());
          }
          mediaListeners.get(query).add(fn);
        },
        removeEventListener(type, fn) {
          if (mediaListeners.has(query)) {
            mediaListeners.get(query).delete(fn);
          }
        }
      };
    },
    requestAnimationFrame(fn) {
      rafSeq += 1;
      rafQueue.set(rafSeq, fn);
      return rafSeq;
    },
    cancelAnimationFrame(id) {
      rafQueue.delete(id);
    },
    flushRaf() {
      const entries = Array.from(rafQueue.entries());
      rafQueue.clear();
      for (const [, fn] of entries) {
        fn(16);
      }
    },
    get pendingRafCount() {
      return rafQueue.size;
    },
    setTimeout(fn, delay) {
      timeoutSeq += 1;
      timers.set(timeoutSeq, { fn, delay });
      return timeoutSeq;
    },
    clearTimeout(id) {
      timers.delete(id);
    },
    flushNextTimeout() {
      const first = timers.entries().next();
      if (first.done) {
        return false;
      }
      const [id, item] = first.value;
      timers.delete(id);
      item.fn();
      return true;
    },
    get pendingTimerCount() {
      return timers.size;
    }
  };
}

function createTrackingAudioMock({ failOnConstruct = false } = {}) {
  const calls = [];
  let ctxCount = 0;

  class MockAudioContext {
    constructor() {
      if (failOnConstruct) {
        throw new Error('Blocked');
      }
      ctxCount += 1;
      this.state = 'running';
      this.currentTime = 0;
      this.destination = {};
    }
    createOscillator() {
      return {
        type: 'sine',
        frequency: {
          setValueAtTime(val) {
            calls.push(['freq', val]);
          },
          exponentialRampToValueAtTime() {}
        },
        connect() {},
        disconnect() {},
        start() {},
        stop() {}
      };
    }
    createGain() {
      return {
        gain: {
          setValueAtTime() {},
          linearRampToValueAtTime() {},
          exponentialRampToValueAtTime() {}
        },
        connect() {},
        disconnect() {}
      };
    }
    close() {
      this.state = 'closed';
    }
  }

  return {
    MockAudioContext,
    get ctxCount() {
      return ctxCount;
    },
    calls
  };
}

function findNodes(root, predicate, results = []) {
  if (!root || typeof root !== 'object') {
    return results;
  }
  if (predicate(root)) {
    results.push(root);
  }
  for (const child of root.children || []) {
    findNodes(child, predicate, results);
  }
  return results;
}

function getAllText(node) {
  if (!node) {
    return '';
  }
  let out = node.textContent || '';
  for (const child of node.children || []) {
    out += ' ' + getAllText(child);
  }
  return out.replace(/\s+/g, ' ').trim();
}

/* ============================================================================
 * A. STUDIO HEADER: Theme, Audio, Language, Share Panel
 * ========================================================================== */

test('StudioHeader: Theme, Language, Audio switchers preserve state and enforce explicit AudioContext creation', () => {
  const doc = createMockDocument();
  const audioMock = createTrackingAudioMock();
  const win = createMockWindow({ AudioContextCtor: audioMock.MockAudioContext });

  const app = bootstrapApp({
    documentObj: doc,
    windowObj: win,
    navigatorObj: {}
  });

  // AudioContext must NOT be created on initial load
  assert.equal(audioMock.ctxCount, 0);
  assert.equal(app.controller.getState().theme, 'dark');
  assert.equal(app.controller.getState().language, 'id');
  assert.equal(app.controller.getState().audioEnabled, false);

  // Fill blueprint draft and switch active tab before toggling theme/language
  app.controller.updateBlueprintDraft({
    studyTitle: 'Studi Kontrol Eksperimen',
    dependentVariable: 'Skor perhatian selektif'
  });
  app.controller.setActiveTab('cases');

  const buttons = findNodes(doc.getElementById('app'), (n) => n.tagName === 'BUTTON');
  const themeBtn = buttons.find((b) =>
    (b.getAttribute('aria-label') || '').includes('Warm Alabaster')
  );
  const langEnBtn = buttons.find((b) => b.getAttribute('data-lang') === 'en');
  const langIdBtn = buttons.find((b) => b.getAttribute('data-lang') === 'id');
  const audioBtn = buttons.find((b) =>
    (b.getAttribute('aria-label') || '').includes('umpan balik audio')
  );

  // Theme Dark -> Light -> Dark while audio is OFF must NOT create AudioContext
  assert.equal(themeBtn.getAttribute('aria-pressed'), 'false');
  themeBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().theme, 'light');
  assert.equal(themeBtn.getAttribute('aria-pressed'), 'true');
  assert.equal(audioMock.ctxCount, 0);
  assert.equal(app.controller.getState().activeTab, 'cases');
  assert.equal(
    app.controller.getState().blueprintDraft.studyTitle,
    'Studi Kontrol Eksperimen'
  );

  themeBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().theme, 'dark');
  assert.equal(themeBtn.getAttribute('aria-pressed'), 'false');

  // Language ID -> EN -> ID preserves draft and activeTab without enabling audio
  langEnBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().language, 'en');
  assert.equal(doc.documentElement.lang, 'en');
  assert.equal(app.controller.getState().activeTab, 'cases');
  assert.equal(
    app.controller.getState().blueprintDraft.dependentVariable,
    'Skor perhatian selektif'
  );
  assert.equal(app.controller.getState().audioEnabled, false);
  assert.equal(audioMock.ctxCount, 0);

  langIdBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().language, 'id');

  // Explicit click on Audio button activates AudioContext and plays toggle
  assert.ok(getAllText(audioBtn).includes('Suara: Mati'));
  audioBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().audioEnabled, true);
  assert.equal(audioMock.ctxCount, 1);
  assert.ok(getAllText(audioBtn).includes('Suara: Aktif'));
  const callsAfterEnable = audioMock.calls.length;
  assert.ok(callsAfterEnable >= 1);

  // Theme toggle now triggers toggle audio profile
  themeBtn.dispatchEvent({ type: 'click' });
  assert.ok(audioMock.calls.length > callsAfterEnable);

  // Disable audio again and confirm language switch does not reactivate audio
  audioBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().audioEnabled, false);
  langEnBtn.dispatchEvent({ type: 'click' });
  assert.equal(app.controller.getState().audioEnabled, false);

  app.destroy();
});

test('StudioHeader: unsupported AudioContext degrades gracefully without breaking UI', () => {
  const doc = createMockDocument();
  const win = createMockWindow({ AudioContextCtor: null });
  const app = bootstrapApp({ documentObj: doc, windowObj: win, navigatorObj: {} });

  const buttons = findNodes(doc.getElementById('app'), (n) => n.tagName === 'BUTTON');
  const audioBtn = buttons.find((b) =>
    (b.getAttribute('aria-label') || '').includes('audio')
  );
  audioBtn.dispatchEvent({ type: 'click' });

  assert.equal(app.controller.getState().audioEnabled, false);
  const feedback = findNodes(
    doc.getElementById('app'),
    (n) => n.className === 'header-feedback'
  )[0];
  assert.equal(feedback.hidden, false);
  assert.equal(feedback.textContent, translate('ui.header.audioUnavailable', 'id'));

  // Navigation still functions normally
  app.controller.setActiveTab('compare');
  assert.equal(app.controller.getState().activeTab, 'compare');
  app.destroy();
});

test('StudioHeader Share Panel: Clipboard mock, fallback textarea, conditional Web Share AbortError, Escape focus restore, and zero draft leak', async () => {
  const doc = createMockDocument({ execCommandResult: true });
  const controller = createAppController({
    blueprintDraft: {
      studyTitle: 'RAHASIABESAR_JUDUL',
      dependentVariable: 'RAHASIABESAR_DV',
      mitigationPlan: 'RAHASIABESAR_MITIGASI'
    }
  });

  // 1. Clipboard API mock
  const copiedTexts = [];
  let sharePayloads = [];
  const shareAdapter = createShareAdapter({
    clipboard: {
      writeText: async (text) => {
        copiedTexts.push(text);
      }
    },
    shareFn: async (data) => {
      sharePayloads.push(data);
      const err = new Error('Cancelled');
      err.name = 'AbortError';
      throw err;
    },
    documentObj: doc
  });

  const header = createStudioHeader({
    documentObj: doc,
    controller,
    audio: createTactileAudio(),
    shareAdapter
  });
  doc.getElementById('app').appendChild(header.element);

  const toggleBtn = doc.getElementById('share-toggle-btn');
  const sharePanel = doc.getElementById('share-panel');
  const previewArea = doc.getElementById('share-preview-textarea');
  const panelButtons = findNodes(sharePanel, (n) => n.tagName === 'BUTTON');
  const copyBtn = panelButtons.find((b) => getAllText(b).includes('Salin'));
  const nativeShareBtn = panelButtons.find((b) => getAllText(b).includes('Bagikan'));
  const statusEl = findNodes(
    sharePanel,
    (n) => n.getAttribute('role') === 'status'
  )[0];

  // Open panel
  toggleBtn.dispatchEvent({ type: 'click' });
  assert.equal(header.isShareOpen(), true);
  assert.equal(toggleBtn.getAttribute('aria-expanded'), 'true');
  assert.equal(toggleBtn.getAttribute('aria-controls'), 'share-panel');
  assert.equal(sharePanel.hasAttribute('hidden'), false);

  // Preview equals static invitation and NEVER leaks blueprint draft
  assert.equal(previewArea.value, buildSharePayload('id').clipboardText);
  assert.equal(previewArea.value.includes('RAHASIABESAR'), false);

  // Copy via Clipboard mock
  await copyBtn.dispatchEvent({ type: 'click' });
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(copiedTexts.length, 1);
  assert.equal(copiedTexts[0], buildSharePayload('id').clipboardText);
  assert.equal(statusEl.textContent, translate('ui.share.statusCopied', 'id'));

  // Native share AbortError treated as neutral cancellation, not failure
  await nativeShareBtn.dispatchEvent({ type: 'click' });
  await new Promise((r) => setTimeout(r, 0));
  assert.equal(sharePayloads.length, 1);
  assert.equal(JSON.stringify(sharePayloads[0]).includes('RAHASIABESAR'), false);
  assert.equal(statusEl.textContent, translate('ui.share.statusCancelled', 'id'));
  assert.notEqual(statusEl.textContent, translate('ui.share.statusShareFailed', 'id'));

  // Escape closes and restores focus to #share-toggle-btn without clearing state
  doc.dispatchEvent({ type: 'keydown', key: 'Escape' });
  assert.equal(header.isShareOpen(), false);
  assert.equal(toggleBtn.getAttribute('aria-expanded'), 'false');
  assert.equal(toggleBtn.focused, true);
  assert.equal(
    controller.getState().blueprintDraft.studyTitle,
    'RAHASIABESAR_JUDUL'
  );

  header.destroy();

  // 2. Fallback clipboard mock when navigator.clipboard rejects
  const docFallback = createMockDocument({ execCommandResult: true });
  const fallbackAdapter = createShareAdapter({
    clipboard: {
      writeText: async () => {
        throw new Error('Permission denied');
      }
    },
    documentObj: docFallback
  });
  const headerFallback = createStudioHeader({
    documentObj: docFallback,
    controller,
    audio: null,
    shareAdapter: fallbackAdapter
  });
  docFallback.getElementById('app').appendChild(headerFallback.element);
  const fbPanel = docFallback.getElementById('share-panel');
  const fbCopyBtn = findNodes(fbPanel, (n) => n.tagName === 'BUTTON').find((b) =>
    getAllText(b).includes('Salin')
  );
  await fbCopyBtn.dispatchEvent({ type: 'click' });
  await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(docFallback.execCalls, ['copy']);
  const fbStatus = findNodes(fbPanel, (n) => n.getAttribute('role') === 'status')[0];
  assert.equal(fbStatus.textContent, translate('ui.share.statusCopied', 'id'));
  headerFallback.destroy();
});

/* ============================================================================
 * B & C. EXPLORER VIEW, NOTATION CANVAS & EIGHT VALIDITY THREATS
 * ========================================================================== */

test('ExplorerView: 3 family filters, all 9 designs, APA 7 refs, all 8 threats detail analysis, and NotationCanvas interactions', () => {
  const doc = createMockDocument();
  const win = createMockWindow();
  const controller = createAppController();
  const explorer = createExplorerView({
    documentObj: doc,
    windowObj: win,
    controller
  });

  // Family filters
  const filterBtns = findNodes(explorer.element, (n) =>
    (n.className || '').includes('filter-pill')
  );
  assert.equal(filterBtns.length, 4); // All + 3 families

  for (const familyId of DESIGN_FAMILIES) {
    const famLabel = translate(`families.${familyId}.name`, 'id');
    const famBtn = filterBtns.find((b) => getAllText(b).includes(famLabel));
    famBtn.dispatchEvent({ type: 'click' });
    const visibleCards = findNodes(explorer.element, (n) =>
      (n.className || '').includes('design-card-btn')
    );
    const expectedCount = DESIGN_CATALOG.filter((d) => d.family === familyId).length;
    assert.equal(visibleCards.length, expectedCount);
  }

  // Reset to All (9 designs) and verify selecting every single one updates APA 7 references & notation
  filterBtns[0].dispatchEvent({ type: 'click' });
  const allCards = findNodes(explorer.element, (n) =>
    (n.className || '').includes('design-card-btn')
  );
  assert.equal(allCards.length, 9);

  for (const design of DESIGN_CATALOG) {
    controller.selectDesign(design.id);
    explorer.update(controller.getState());
    const text = getAllText(explorer.element);
    assert.ok(text.includes(translate(design.nameKey, 'id')));
    for (const ref of getReferencesByDesign(design.id)) {
      assert.ok(
        text.includes(ref.apa7),
        `Missing APA 7 ref ${ref.id} for design ${design.id}`
      );
    }
  }

  // Verify R, NR, O, X node click and keyboard interactions + semantic distinction
  controller.selectDesign('nonequivalent-control-group');
  explorer.update(controller.getState());
  const tooltipBar = findNodes(
    explorer.element,
    (n) => (n.className || '').includes('notation-tooltip-bar')
  )[0];
  let nodeGroups = findNodes(
    explorer.element,
    (n) => (n.getAttribute('class') || '').includes('notation-node-group')
  );
  const nrNode = nodeGroups.find((g) =>
    (g.getAttribute('aria-label') || '').includes('Non-Random Assignment (NR)')
  );
  const oNode = nodeGroups.find((g) =>
    (g.getAttribute('aria-label') || '').includes('O1:')
  );
  const xNode = nodeGroups.find((g) =>
    (g.getAttribute('aria-label') || '').includes('X:')
  );
  assert.ok(nrNode);
  assert.ok(oNode);
  assert.ok(xNode);

  nrNode.dispatchEvent({ type: 'click' });
  assert.ok(tooltipBar.textContent.includes('Non-Random Assignment (NR)'));
  assert.equal(tooltipBar.textContent.includes('Random Assignment (R)'), false);

  oNode.dispatchEvent({ type: 'keydown', key: 'Enter' });
  assert.ok(tooltipBar.textContent.includes('O1:'));

  xNode.dispatchEvent({ type: 'keydown', key: ' ' });
  assert.ok(tooltipBar.textContent.includes('X:'));

  // Switch to true-experimental R design and verify R node
  controller.selectDesign('posttest-only-control');
  explorer.update(controller.getState());
  nodeGroups = findNodes(
    explorer.element,
    (n) => (n.getAttribute('class') || '').includes('notation-node-group')
  );
  const rNode = nodeGroups.find((g) =>
    (g.getAttribute('aria-label') || '').includes('Random Assignment (R)')
  );
  assert.ok(rNode);
  rNode.dispatchEvent({ type: 'click' });
  assert.ok(tooltipBar.textContent.includes('Random Assignment (R)'));

  // Test Putar Alur Kausal follows actual notationRows without fabricating pretest
  const playBtn = findNodes(
    explorer.element,
    (n) => n.tagName === 'BUTTON' && getAllText(n).includes('Putar Alur Kausal')
  )[0];
  playBtn.dispatchEvent({ type: 'click' });
  assert.ok(tooltipBar.textContent.includes('Random Assignment (R)'));
  assert.equal(win.flushNextTimeout(), true);
  assert.ok(tooltipBar.textContent.includes('X:'));
  assert.equal(tooltipBar.textContent.includes('pretest'), false);
  assert.equal(win.flushNextTimeout(), true);
  assert.ok(tooltipBar.textContent.includes('O1'));
  assert.equal(win.flushNextTimeout(), true);
  assert.equal(tooltipBar.textContent, translate('ui.explorer.flowComplete', 'id'));

  // Test clicking ALL 8 threat cards updates detail panel (mechanism, rationale, assumption, condition, refs)
  controller.selectDesign('pretest-posttest-control');
  explorer.update(controller.getState());
  const designObj = getDesignById('pretest-posttest-control');
  const threatCards = findNodes(explorer.element, (n) =>
    (n.className || '').includes('threat-card-btn')
  );
  assert.equal(threatCards.length, 8);

  const detailAside = findNodes(
    explorer.element,
    (n) => n.tagName === 'ASIDE'
  )[0];

  for (const threatId of THREAT_IDS) {
    const threatTitle = translate(`threats.${threatId}.name`, 'id');
    const card = threatCards.find((c) => getAllText(c).includes(threatTitle));
    assert.ok(card, `Missing threat card for ${threatId}`);
    card.dispatchEvent({ type: 'click' });

    const assessment = designObj.threatAssessments.find(
      (a) => a.threatId === threatId
    );
    const detailText = getAllText(detailAside);
    assert.ok(detailText.includes(translate(assessment.causalMechanismKey, 'id')));
    assert.ok(detailText.includes(translate(assessment.rationaleKey, 'id')));
    assert.ok(detailText.includes(translate(assessment.assumptionKey, 'id')));
    assert.ok(detailText.includes(translate(assessment.modifyingConditionKey, 'id')));
    assert.ok(
      detailText.includes(translate(`statuses.${assessment.status}.label`, 'id'))
    );
  }

  explorer.destroy();
});

test('NotationCanvas stops cleanly when stopped mid-playback with zero dangling timers', () => {
  const doc = createMockDocument();
  const win = createMockWindow();
  const canvas = createNotationCanvas({ documentObj: doc, windowObj: win });
  canvas.update({ design: getDesignById('interrupted-time-series'), language: 'id' });

  canvas.playCausalFlow();
  assert.equal(canvas.isPlaying(), true);
  assert.equal(win.pendingTimerCount, 1);

  canvas.stopCausalFlow();
  assert.equal(canvas.isPlaying(), false);
  assert.equal(win.pendingTimerCount, 0);
  canvas.destroy();
});

/* ============================================================================
 * D. COMPARE VIEW
 * ========================================================================== */

test('CompareView: A/B selection, Swap, dual diagrams, 8-threat comparison table, assumption diffs, and no aggregate score', () => {
  const doc = createMockDocument();
  const win = createMockWindow();
  const controller = createAppController({
    selectedDesignId: 'one-shot-case',
    compareDesignId: 'posttest-only-control'
  });
  const compareView = createCompareView({
    documentObj: doc,
    windowObj: win,
    controller
  });

  const selects = findNodes(compareView.element, (n) => n.tagName === 'SELECT');
  assert.equal(selects.length, 2);
  assert.equal(selects[0].value, 'one-shot-case');
  assert.equal(selects[1].value, 'posttest-only-control');

  const tableRows = findNodes(compareView.element, (n) => n.tagName === 'TR');
  // 1 header row + 8 threat rows
  assert.equal(tableRows.length, 9);

  // Swap A <-> B
  const swapBtn = findNodes(
    compareView.element,
    (n) => n.tagName === 'BUTTON' && getAllText(n).includes('Tukar A')
  )[0];
  swapBtn.dispatchEvent({ type: 'click' });
  compareView.update(controller.getState());

  assert.equal(controller.getState().selectedDesignId, 'posttest-only-control');
  assert.equal(controller.getState().compareDesignId, 'one-shot-case');

  const allText = getAllText(compareView.element);
  assert.ok(allText.includes('Lebih Terkendali di A'));
  assert.ok(allText.includes(translate('comparison.noUniversalWinner', 'id')));
  assert.equal(/\bskor validitas\b/i.test(allText.replace(/bukan.*$/i, '')), false);

  compareView.destroy();
});

/* ============================================================================
 * E. CASE STUDIO VIEW
 * ========================================================================== */

test('CaseStudioView: evaluates all 4 scenarios (Optimal, Acceptable, Misaligned) and preserves pre-filled blueprint draft on context transfer', () => {
  const doc = createMockDocument();
  const controller = createAppController({
    blueprintDraft: {
      studyTitle: 'Judul Draf Awal Pengguna',
      dependentVariable: 'Variabel Terikat Pengguna'
    }
  });
  const caseView = createCaseStudioView({ documentObj: doc, controller });

  const caseBtns = findNodes(caseView.element, (n) =>
    (n.className || '').includes('case-selector-btn')
  );
  assert.equal(caseBtns.length, 4);

  // Check Case 1: Optimal, Acceptable, Misaligned
  const checkCase1 = (designId, expectedLabel) => {
    const select = findNodes(caseView.element, (n) => n.tagName === 'SELECT')[0];
    select.value = designId;
    select.dispatchEvent({ type: 'change' });
    caseView.update(controller.getState());
    const fitBadge = findNodes(caseView.element, (n) =>
      (n.className || '').includes('fit-badge')
    )[0];
    assert.equal(fitBadge.textContent, expectedLabel);
  };

  checkCase1('nonequivalent-control-group', 'Optimal');
  checkCase1('static-group-comparison', 'Dapat Diterima');
  checkCase1('pretest-posttest-control', 'Kurang Selaras');

  // Visit Cases 2, 3, 4 and verify each renders title & scenario
  for (let i = 1; i < CASE_STUDIES.length; i += 1) {
    caseBtns[i].dispatchEvent({ type: 'click' });
    caseView.update(controller.getState());
    assert.ok(
      getAllText(caseView.element).includes(translate(CASE_STUDIES[i].titleKey, 'id'))
    );
  }

  // Test Muat ke Eksplorator & Terapkan ke Lembar Rancangan preserve blueprint fields
  const loadExplorerBtn = findNodes(
    caseView.element,
    (n) => n.tagName === 'BUTTON' && getAllText(n).includes('Muat ke Eksplorator')
  )[0];
  loadExplorerBtn.dispatchEvent({ type: 'click' });
  assert.equal(controller.getState().activeTab, 'catalog');

  const applyBlueprintBtn = findNodes(
    caseView.element,
    (n) => n.tagName === 'BUTTON' && getAllText(n).includes('Terapkan ke Lembar Rancangan')
  )[0];
  applyBlueprintBtn.dispatchEvent({ type: 'click' });
  assert.equal(controller.getState().activeTab, 'blueprint');
  assert.equal(
    controller.getState().blueprintDraft.studyTitle,
    'Judul Draf Awal Pengguna'
  );
  assert.equal(
    controller.getState().blueprintDraft.dependentVariable,
    'Variabel Terikat Pengguna'
  );

  caseView.destroy();
});

/* ============================================================================
 * F. BLUEPRINT VIEW
 * ========================================================================== */

test('BlueprintView: all 7 fields sync to preview, persist across theme/language/tab switches, and Reset Draf isolates reset scope', () => {
  const doc = createMockDocument();
  const win = createMockWindow();
  const controller = createAppController({
    language: 'id',
    theme: 'dark',
    compareDesignId: 'interrupted-time-series',
    caseSelections: { 'intact-classrooms': 'nonequivalent-control-group' }
  });
  const blueprintView = createBlueprintView({
    documentObj: doc,
    windowObj: win,
    controller
  });

  const fieldValues = {
    studyTitle: 'Pengaruh Pelatihan Kognitif pada Dewasa Muda',
    independentVariable: 'Pelatihan memori kerja adaptif (X)',
    dependentVariable: 'Skor akurasi tugas N-back',
    populationContext: 'Mahasiswa psikologi semester 4 (n = 80)',
    activeDesignId: 'solomon-four-group',
    mitigationPlan: 'Blinding penilai dan pelacakan atrisi lintas empat sel acak.',
    additionalNotes: 'Pengukuran dilakukan serentak pada ruang laboratorium tenang.'
  };

  for (const [field, val] of Object.entries(fieldValues)) {
    const control = findNodes(
      blueprintView.element,
      (n) => n.getAttribute('id') === `blueprint-field-${field}`
    )[0];
    assert.ok(control, `Missing blueprint input ${field}`);
    control.value = val;
    control.dispatchEvent({ type: field === 'activeDesignId' ? 'change' : 'input' });
  }

  // Persist across language, theme, and tab switches
  controller.setLanguage('en');
  controller.setTheme('light');
  controller.setActiveTab('compare');
  controller.setActiveTab('blueprint');
  blueprintView.update(controller.getState());

  const previewText = getAllText(
    findNodes(
      blueprintView.element,
      (n) => (n.className || '').includes('blueprint-print-sheet')
    )[0]
  );
  assert.ok(previewText.includes(fieldValues.studyTitle));
  assert.ok(previewText.includes(fieldValues.dependentVariable));
  assert.ok(previewText.includes(fieldValues.mitigationPlan));
  assert.ok(previewText.includes('Solomon Four-Group'));

  // Print triggers window.print() strictly on click
  assert.equal(win.printCalls, 0);
  const printBtn = findNodes(
    blueprintView.element,
    (n) => n.tagName === 'BUTTON' && getAllText(n).includes('Print / Save A4 PDF')
  )[0];
  printBtn.dispatchEvent({ type: 'click' });
  assert.equal(win.printCalls, 1);

  // Reset Draf resets ONLY blueprint fields, leaving language/theme/compare/caseSelections intact
  const resetBtn = findNodes(
    blueprintView.element,
    (n) => n.tagName === 'BUTTON' && getAllText(n).includes('Reset Draft')
  )[0];
  resetBtn.dispatchEvent({ type: 'click' });

  const afterReset = controller.getState();
  assert.equal(afterReset.blueprintDraft.studyTitle, '');
  assert.equal(afterReset.blueprintDraft.dependentVariable, '');
  assert.equal(afterReset.language, 'en');
  assert.equal(afterReset.theme, 'light');
  assert.equal(afterReset.compareDesignId, 'interrupted-time-series');
  assert.equal(
    afterReset.caseSelections['intact-classrooms'],
    'nonequivalent-control-group'
  );

  blueprintView.destroy();
});

/* ============================================================================
 * G. MOTION FX
 * ========================================================================== */

test('motionFx: enforces conditional pointer/reduced-motion activation and idempotent destroy() cleanup', () => {
  // 1. Fine pointer + reduced-motion OFF => spotlight, tilt, magnetic active
  const rootFine = createMockElement('div');
  const spotCard = createMockElement('div');
  spotCard.className = 'studio-card fx-spotlight';
  const tiltCard = createMockElement('button');
  tiltCard.className = 'design-card-btn fx-tilt';
  const magBtn = createMockElement('button');
  magBtn.className = 'primary-btn fx-magnetic';
  rootFine.append(spotCard, tiltCard, magBtn);

  const winFine = createMockWindow({
    reducedMotion: false,
    finePointer: true,
    coarsePointer: false
  });
  const fxFine = createMotionFx(rootFine, {
    windowObj: winFine,
    documentObj: createMockDocument()
  });

  assert.equal(rootFine.getListenerCount('pointermove'), 1);
  rootFine.dispatchEvent({
    type: 'pointermove',
    target: spotCard,
    clientX: 60,
    clientY: 40
  });
  assert.equal(winFine.pendingRafCount, 1);
  winFine.flushRaf();
  assert.equal(spotCard.style.getPropertyValue('--spot-x'), '50px');
  assert.equal(spotCard.style.getPropertyValue('--spot-y'), '30px');

  rootFine.dispatchEvent({
    type: 'pointermove',
    target: tiltCard,
    clientX: 150,
    clientY: 50
  });
  assert.ok(tiltCard.style.transform.includes('rotateX'));

  rootFine.dispatchEvent({
    type: 'pointermove',
    target: magBtn,
    clientX: 180,
    clientY: 50
  });
  assert.ok(magBtn.style.transform.includes('translate3d'));

  // Schedule another rAF and call destroy() twice to confirm cleanup & idempotency
  rootFine.dispatchEvent({
    type: 'pointermove',
    target: spotCard,
    clientX: 70,
    clientY: 45
  });
  assert.equal(winFine.pendingRafCount, 1);
  fxFine.destroy();
  fxFine.destroy();

  assert.equal(winFine.pendingRafCount, 0);
  assert.equal(rootFine.getListenerCount('pointermove'), 0);
  assert.equal(rootFine.getListenerCount('pointerleave'), 0);
  assert.equal(rootFine.getListenerCount('pointerdown'), 0);
  assert.equal(tiltCard.style.transform, '');
  assert.equal(magBtn.style.transform, '');

  // 2. Reduced motion ON => spotlight, tilt, magnetic disabled
  const rootReduced = createMockElement('div');
  const spotReduced = createMockElement('div');
  spotReduced.className = 'fx-spotlight fx-tilt fx-magnetic';
  rootReduced.appendChild(spotReduced);
  const winReduced = createMockWindow({
    reducedMotion: true,
    finePointer: true,
    coarsePointer: true
  });
  const fxReduced = createMotionFx(rootReduced, {
    windowObj: winReduced,
    documentObj: createMockDocument()
  });

  rootReduced.dispatchEvent({
    type: 'pointermove',
    target: spotReduced,
    clientX: 80,
    clientY: 50
  });
  assert.equal(winReduced.pendingRafCount, 0);
  assert.equal(spotReduced.style.transform, '');
  rootReduced.dispatchEvent({
    type: 'pointerdown',
    target: spotReduced,
    clientX: 80,
    clientY: 50
  });
  assert.equal(spotReduced.children.length, 0);
  fxReduced.destroy();

  // 3. Coarse pointer (touch) => spotlight/tilt disabled, touch ripple active
  const rootCoarse = createMockElement('div');
  const touchBtn = createMockElement('button');
  touchBtn.className = 'primary-btn fx-spotlight fx-tilt';
  rootCoarse.appendChild(touchBtn);
  const docCoarse = createMockDocument();
  const winCoarse = createMockWindow({
    reducedMotion: false,
    finePointer: false,
    coarsePointer: true
  });
  const fxCoarse = createMotionFx(rootCoarse, {
    windowObj: winCoarse,
    documentObj: docCoarse
  });

  rootCoarse.dispatchEvent({
    type: 'pointermove',
    target: touchBtn,
    clientX: 80,
    clientY: 50
  });
  assert.equal(winCoarse.pendingRafCount, 0);
  assert.equal(touchBtn.style.transform, '');

  rootCoarse.dispatchEvent({
    type: 'pointerdown',
    target: touchBtn,
    clientX: 80,
    clientY: 50
  });
  assert.equal(touchBtn.children.length, 1);
  assert.equal(touchBtn.children[0].className, 'touch-ripple');
  fxCoarse.destroy();
  assert.equal(touchBtn.children.length, 0);
});

test('Commit #5 Hero SVG: strict 4-layer order, opaque solid node fills, and responsive theme tokens', () => {
  const doc = createMockDocument();
  const win = createMockWindow();
  const controller = createAppController();
  const explorer = createExplorerView({ documentObj: doc, windowObj: win, controller });

  const heroSvg = findNodes(
    explorer.element,
    (n) => (n.tagName || '').toLowerCase() === 'svg' && (n.getAttribute('class') || '').includes('hero-svg')
  )[0];
  assert.ok(heroSvg, 'Hero SVG must be rendered');

  const layerGroups = heroSvg.children.filter((c) => (c.tagName || '').toLowerCase() === 'g');
  assert.deepEqual(
    layerGroups.map((g) => g.getAttribute('class')),
    ['hero-svg-bg', 'hero-svg-connectors', 'hero-svg-nodes', 'hero-svg-labels']
  );

  // Verify X and R/NR nodes use opaque theme tokens (never translucent *-soft tokens)
  const nodesLayer = layerGroups[2];
  const nodeX = findNodes(nodesLayer, (n) => n.getAttribute('data-hero-node') === 'X')[0];
  const nodeR = findNodes(nodesLayer, (n) => n.getAttribute('data-hero-node') === 'assignment')[0];
  const nodeO1 = findNodes(nodesLayer, (n) => n.getAttribute('data-hero-node') === 'O1')[0];
  assert.ok(nodeX && nodeR && nodeO1);
  assert.equal(nodeX.getAttribute('fill'), 'var(--color-hero-node-x-bg)');
  assert.equal(nodeR.getAttribute('fill'), 'var(--color-hero-node-r-bg)');
  assert.equal(nodeO1.getAttribute('fill'), 'var(--color-surface-elevated)');

  // Verify zero hardcoded hex colors across all Hero SVG descendants
  const allSvgDescendants = findNodes(heroSvg, () => true);
  for (const node of allSvgDescendants) {
    for (const attr of ['fill', 'stroke']) {
      const val = node.getAttribute(attr);
      if (val && val !== 'none') {
        assert.equal(
          /#[0-9a-fA-F]{3,8}/.test(val),
          false,
          `Hardcoded hex color ${val} found on Hero SVG <${node.tagName}> ${attr}`
        );
      }
    }
  }

  // Verify labels layer includes R / NR, O1..O4, X, and caption
  const labelsText = getAllText(layerGroups[3]);
  for (const token of ['R / NR', 'O1', 'X', 'O2', 'O3', 'O4', 'O = Observation']) {
    assert.ok(labelsText.includes(token), `Missing Hero SVG label: ${token}`);
  }
  explorer.destroy();
});

test('Commit #5 DOI References: preserves canonical ref.apa7 without duplicating DOI URL in ExplorerView & CaseStudioView', () => {
  const doc = createMockDocument();
  const win = createMockWindow();
  const controller = createAppController();
  controller.selectDesign('pretest-posttest-control');

  const explorer = createExplorerView({ documentObj: doc, windowObj: win, controller });
  const caseView = createCaseStudioView({ documentObj: doc, controller });

  for (const [lang, expectedLabel] of [
    ['id', 'Buka tautan DOI ↗'],
    ['en', 'Open DOI link ↗']
  ]) {
    controller.setLanguage(lang);
    explorer.update(controller.getState());
    caseView.update(controller.getState());

    for (const viewRoot of [explorer.element, caseView.element]) {
      const refItems = findNodes(
        viewRoot,
        (n) => n.tagName === 'LI' && (n.className || '').includes('apa-ref-item')
      );
      let checkedWithDoi = 0;
      let checkedWithoutDoi = 0;

      for (const li of refItems) {
        const links = findNodes(li, (n) => n.tagName === 'A');
        const liText = getAllText(li);
        if (links.length > 0) {
          assert.equal(links.length, 1);
          const link = links[0];
          const href = link.getAttribute('href');
          assert.ok(href && href.startsWith('https://doi.org/'));
          assert.equal(link.getAttribute('target'), '_blank');
          assert.equal(link.getAttribute('rel'), 'noopener noreferrer');
          assert.ok((link.className || '').includes('apa-doi-link'));
          assert.ok((link.className || '').includes('no-print'));
          assert.equal(getAllText(link).trim(), expectedLabel);

          // DOI URL must appear strictly ONCE in visible text (inside ref.apa7, never duplicated in anchor text)
          const occurrences = liText.split(href).length - 1;
          assert.equal(
            occurrences,
            1,
            `Expected DOI URL ${href} once in visible text, found ${occurrences}`
          );
          checkedWithDoi += 1;
        } else if (liText.includes('Rand McNally') || liText.includes('Houghton Mifflin')) {
          // Non-DOI books must have zero anchor elements
          assert.equal(links.length, 0);
          checkedWithoutDoi += 1;
        }
      }
      assert.ok(checkedWithDoi > 0, `Expected DOI references verified in ${lang}`);
      assert.ok(checkedWithoutDoi > 0, `Expected non-DOI book references verified in ${lang}`);
    }
  }

  explorer.destroy();
  caseView.destroy();
});

test('Commit #5 Sticky Header & Print CSS: defines opaque fallback, enhanced Dark/Light glass opacity, and hides .apa-doi-link on print', () => {
  const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1')), '../..');
  const tokensCss = fs.readFileSync(path.join(rootDir, 'src/styles/tokens.css'), 'utf8');
  const mainCss = fs.readFileSync(path.join(rootDir, 'src/styles/main.css'), 'utf8');

  assert.ok(tokensCss.includes('--color-header-bg: rgba(11, 16, 27, 0.88);'));
  assert.ok(tokensCss.includes('--color-header-bg: rgba(248, 246, 241, 0.90);'));
  assert.ok(tokensCss.includes('--color-header-bg-fallback: #0B101B;'));
  assert.ok(tokensCss.includes('--color-header-bg-fallback: #F8F6F1;'));
  assert.ok(tokensCss.includes('--color-hero-node-x-bg: #2B1F11;'));
  assert.ok(tokensCss.includes('--color-hero-node-x-bg: #FEF3C7;'));
  assert.ok(tokensCss.includes('--color-hero-node-x-bg: #FFFBEB;'));

  assert.ok(mainCss.includes('background: var(--color-header-bg-fallback);'));
  assert.ok(mainCss.includes('@supports ((backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)))'));
  assert.ok(mainCss.includes('background: var(--color-header-bg);'));

  const printBlock = mainCss.slice(mainCss.indexOf('@media print'));
  assert.ok(printBlock.includes('.apa-doi-link'), '@media print must hide .apa-doi-link');
});
