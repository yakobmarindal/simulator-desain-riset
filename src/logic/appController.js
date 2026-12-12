import { getDesignById } from './designCatalog.js';
import { getCaseById } from './caseStudio.js';
import {
  BLUEPRINT_FIELDS,
  createInitialBlueprintState
} from './blueprintSheet.js';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from '../i18n/i18n.js';

/**
 * App State Controller (In-Memory & Deterministik).
 * Tidak menggunakan storage persisten, jaringan, random, maupun waktu sistem.
 */

function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  const propNames = Object.getOwnPropertyNames(value);
  for (const name of propNames) {
    const prop = value[name];
    if (prop !== null && typeof prop === 'object') {
      deepFreeze(prop);
    }
  }
  return Object.freeze(value);
}

export const VALID_TABS = Object.freeze([
  'catalog',
  'validity',
  'compare',
  'cases',
  'blueprint',
  'references'
]);

export const VALID_THEMES = Object.freeze(['dark', 'light']);

export const DEFAULT_SELECTED_DESIGN_ID = 'pretest-posttest-control';
export const DEFAULT_COMPARE_DESIGN_ID = 'nonequivalent-control-group';

function normalizeInitialState(rawInitial) {
  if (rawInitial === undefined) {
    rawInitial = {};
  }
  if (rawInitial === null || typeof rawInitial !== 'object' || Array.isArray(rawInitial)) {
    throw new TypeError('initialState must be a plain object.');
  }

  const language =
    rawInitial.language !== undefined ? rawInitial.language : DEFAULT_LANGUAGE;
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    throw new RangeError(`Invalid initial language: "${String(language)}"`);
  }

  const theme = rawInitial.theme !== undefined ? rawInitial.theme : 'dark';
  if (!VALID_THEMES.includes(theme)) {
    throw new RangeError(`Invalid initial theme: "${String(theme)}"`);
  }

  const activeTab =
    rawInitial.activeTab !== undefined ? rawInitial.activeTab : 'catalog';
  if (!VALID_TABS.includes(activeTab)) {
    throw new RangeError(`Invalid initial activeTab: "${String(activeTab)}"`);
  }

  const selectedDesignId =
    rawInitial.selectedDesignId !== undefined
      ? rawInitial.selectedDesignId
      : DEFAULT_SELECTED_DESIGN_ID;
  if (!getDesignById(selectedDesignId)) {
    throw new RangeError(
      `Invalid initial selectedDesignId: "${String(selectedDesignId)}"`
    );
  }

  const compareDesignId =
    rawInitial.compareDesignId !== undefined
      ? rawInitial.compareDesignId
      : DEFAULT_COMPARE_DESIGN_ID;
  if (!getDesignById(compareDesignId)) {
    throw new RangeError(
      `Invalid initial compareDesignId: "${String(compareDesignId)}"`
    );
  }

  if (
    rawInitial.audioEnabled !== undefined &&
    typeof rawInitial.audioEnabled !== 'boolean'
  ) {
    throw new TypeError('audioEnabled must be a boolean if provided.');
  }
  // Pengaman default audio: audio selalu dimulai dalam keadaan MATI (false),
  // dan hanya boleh diaktifkan melalui tindakan eksplisit setAudioEnabled(true).
  const audioEnabled = false;

  const caseSelections = {};
  if (rawInitial.caseSelections !== undefined) {
    if (
      rawInitial.caseSelections === null ||
      typeof rawInitial.caseSelections !== 'object' ||
      Array.isArray(rawInitial.caseSelections)
    ) {
      throw new TypeError('caseSelections must be a plain object.');
    }
    for (const [caseId, designId] of Object.entries(rawInitial.caseSelections)) {
      if (!getCaseById(caseId)) {
        throw new RangeError(`Unknown caseId in caseSelections: "${caseId}"`);
      }
      if (!getDesignById(designId)) {
        throw new RangeError(`Unknown designId in caseSelections: "${String(designId)}"`);
      }
      caseSelections[caseId] = designId;
    }
  }

  const blueprintDraft = createInitialBlueprintState({
    activeDesignId: selectedDesignId,
    ...(rawInitial.blueprintDraft ?? {})
  });

  return deepFreeze({
    language,
    theme,
    audioEnabled,
    activeTab,
    selectedDesignId,
    compareDesignId,
    caseSelections,
    blueprintDraft
  });
}

/**
 * Membuat instance pengelola state aplikasi yang terisolasi dalam memori.
 * @param {object} [initialState]
 * @returns {object}
 */
export function createAppController(initialState = {}) {
  let state = normalizeInitialState(initialState);
  const listeners = new Set();

  function getState() {
    return state;
  }

  function notify(previousState) {
    for (const listener of Array.from(listeners)) {
      listener(state, previousState);
    }
  }

  function commitNext(nextRawState) {
    const previousState = state;
    state = deepFreeze(nextRawState);
    notify(previousState);
    return Object.freeze({
      changed: true,
      valid: true,
      reason: null,
      state
    });
  }

  function rejectUpdate(reason) {
    return Object.freeze({
      changed: false,
      valid: false,
      reason,
      state
    });
  }

  function noopUpdate() {
    return Object.freeze({
      changed: false,
      valid: true,
      reason: 'no-op',
      state
    });
  }

  function unsubscribe(listener) {
    if (typeof listener !== 'function') {
      return false;
    }
    return listeners.delete(listener);
  }

  function subscribe(listener) {
    if (typeof listener !== 'function') {
      throw new TypeError('subscribe listener must be a function.');
    }
    listeners.add(listener);
    let active = true;
    return () => {
      if (!active) {
        return false;
      }
      active = false;
      return listeners.delete(listener);
    };
  }

  function setLanguage(language) {
    if (!SUPPORTED_LANGUAGES.includes(language)) {
      return rejectUpdate('invalid-language');
    }
    if (state.language === language) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      language
    });
  }

  function setTheme(theme) {
    if (!VALID_THEMES.includes(theme)) {
      return rejectUpdate('invalid-theme');
    }
    if (state.theme === theme) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      theme
    });
  }

  function setActiveTab(activeTab) {
    if (!VALID_TABS.includes(activeTab)) {
      return rejectUpdate('invalid-tab');
    }
    if (state.activeTab === activeTab) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      activeTab
    });
  }

  function selectDesign(designId) {
    if (!getDesignById(designId)) {
      return rejectUpdate('unknown-design');
    }
    if (state.selectedDesignId === designId) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      selectedDesignId: designId
    });
  }

  function setCompareDesign(designId) {
    if (!getDesignById(designId)) {
      return rejectUpdate('unknown-design');
    }
    if (state.compareDesignId === designId) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      compareDesignId: designId
    });
  }

  function updateCaseSelection(caseId, designId) {
    if (!getCaseById(caseId)) {
      return rejectUpdate('unknown-case');
    }
    if (!getDesignById(designId)) {
      return rejectUpdate('unknown-design');
    }
    if (state.caseSelections[caseId] === designId) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      caseSelections: {
        ...state.caseSelections,
        [caseId]: designId
      }
    });
  }

  function updateBlueprintDraft(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      return rejectUpdate('invalid-blueprint-patch');
    }
    const keys = Object.keys(patch);
    if (keys.length === 0) {
      return noopUpdate();
    }
    for (const key of keys) {
      if (!BLUEPRINT_FIELDS.includes(key)) {
        return rejectUpdate('unknown-blueprint-field');
      }
      if (typeof patch[key] !== 'string') {
        return rejectUpdate('invalid-blueprint-field-type');
      }
      if (key === 'activeDesignId' && !getDesignById(patch[key])) {
        return rejectUpdate('unknown-design');
      }
    }

    let hasChange = false;
    const nextDraft = { ...state.blueprintDraft };
    for (const key of keys) {
      if (nextDraft[key] !== patch[key]) {
        nextDraft[key] = patch[key];
        hasChange = true;
      }
    }

    if (!hasChange) {
      return noopUpdate();
    }

    return commitNext({
      ...state,
      blueprintDraft: nextDraft
    });
  }

  function setAudioEnabled(enabled) {
    if (typeof enabled !== 'boolean') {
      return rejectUpdate('invalid-audio-flag');
    }
    if (state.audioEnabled === enabled) {
      return noopUpdate();
    }
    return commitNext({
      ...state,
      audioEnabled: enabled
    });
  }

  return Object.freeze({
    getState,
    subscribe,
    unsubscribe,
    setLanguage,
    setTheme,
    setActiveTab,
    selectDesign,
    setCompareDesign,
    updateCaseSelection,
    updateBlueprintDraft,
    setAudioEnabled
  });
}
