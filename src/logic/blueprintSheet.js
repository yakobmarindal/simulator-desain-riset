import { getDesignById } from './designCatalog.js';
import { getReferencesByDesign } from './references.js';
import { computeControlSummary, evaluateDesign } from './validityEngine.js';

/**
 * Mesin State In-Memory untuk Lembar Rancangan Riset (Blueprint Sheet).
 *
 * Catatan notasi:
 * - Simbol O dalam notasi Campbell-Stanley berarti titik observasi/pengukuran,
 *   BUKAN nama variabel terikat.
 * - Variabel terikat penelitian disimpan secara eksplisit pada field `dependentVariable`.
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

export const BLUEPRINT_FIELDS = Object.freeze([
  'studyTitle',
  'independentVariable',
  'dependentVariable',
  'populationContext',
  'activeDesignId',
  'mitigationPlan',
  'additionalNotes'
]);

export const REQUIRED_BLUEPRINT_FIELDS = Object.freeze([
  'studyTitle',
  'independentVariable',
  'dependentVariable',
  'populationContext',
  'activeDesignId',
  'mitigationPlan'
]);

export const DEFAULT_BLUEPRINT_DESIGN_ID = 'pretest-posttest-control';

function normalizeStringField(value) {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    throw new TypeError('Blueprint text fields must be strings.');
  }
  return value;
}

/**
 * Membentuk state awal lembar rancangan riset yang tervalidasi dan beku.
 * @param {object} [initialValues]
 * @returns {object}
 */
export function createInitialBlueprintState(initialValues = {}) {
  if (initialValues !== null && typeof initialValues !== 'object') {
    throw new TypeError('initialValues must be an object.');
  }
  const source = initialValues ?? {};

  const activeDesignId =
    source.activeDesignId !== undefined
      ? source.activeDesignId
      : DEFAULT_BLUEPRINT_DESIGN_ID;

  if (!getDesignById(activeDesignId)) {
    throw new RangeError(`Unknown research design ID: "${String(activeDesignId)}"`);
  }

  return deepFreeze({
    studyTitle: normalizeStringField(source.studyTitle),
    independentVariable: normalizeStringField(source.independentVariable),
    dependentVariable: normalizeStringField(source.dependentVariable),
    populationContext: normalizeStringField(source.populationContext),
    activeDesignId,
    mitigationPlan: normalizeStringField(source.mitigationPlan),
    additionalNotes: normalizeStringField(source.additionalNotes)
  });
}

/**
 * Memvalidasi draf lembar rancangan riset tanpa mengubah state input.
 * @param {object} draft
 * @returns {object}
 */
export function validateBlueprintDraft(draft) {
  if (!draft || typeof draft !== 'object') {
    return deepFreeze({
      isValid: false,
      isCompleteForPrint: false,
      errors: { _form: 'blueprint.errors.invalidDraftObject' },
      missingFields: [...REQUIRED_BLUEPRINT_FIELDS]
    });
  }

  const errors = {};
  const missingFields = [];

  for (const field of BLUEPRINT_FIELDS) {
    if (typeof draft[field] !== 'string') {
      errors[field] = 'blueprint.errors.mustBeString';
    }
  }

  if (typeof draft.activeDesignId !== 'string' || !getDesignById(draft.activeDesignId)) {
    errors.activeDesignId = 'blueprint.errors.unknownDesign';
  }

  for (const requiredField of REQUIRED_BLUEPRINT_FIELDS) {
    const val = draft[requiredField];
    if (typeof val !== 'string' || val.trim().length === 0) {
      missingFields.push(requiredField);
    }
  }

  return deepFreeze({
    isValid: Object.keys(errors).length === 0,
    isCompleteForPrint: Object.keys(errors).length === 0 && missingFields.length === 0,
    errors,
    missingFields
  });
}

/**
 * Membangun snapshot siap cetak (data terstruktur beku) dari draf lembar rancangan riset.
 * Fase 1 hanya membangun data snapshot, bukan dokumen PDF aktual.
 * @param {object} draft
 * @returns {object}
 */
export function buildBlueprintSnapshot(draft) {
  const validation = validateBlueprintDraft(draft);
  if (!validation.isValid) {
    throw new RangeError('Cannot build blueprint snapshot from invalid draft state.');
  }

  const evaluated = evaluateDesign(draft.activeDesignId);
  const controlSummary = computeControlSummary(draft.activeDesignId);
  const references = getReferencesByDesign(draft.activeDesignId);

  return deepFreeze({
    snapshotKind: 'print-ready-data',
    studyTitle: draft.studyTitle.trim(),
    independentVariable: draft.independentVariable.trim(),
    dependentVariable: draft.dependentVariable.trim(),
    populationContext: draft.populationContext.trim(),
    mitigationPlan: draft.mitigationPlan.trim(),
    additionalNotes: draft.additionalNotes.trim(),
    activeDesign: evaluated.design,
    notationRows: evaluated.notationRows,
    threatProfile: evaluated.threats,
    controlSummary,
    references,
    completeness: {
      isCompleteForPrint: validation.isCompleteForPrint,
      missingFields: validation.missingFields
    },
    notationClarificationKey: 'notation.oVsDependentVariable',
    interpretationDisclaimerKey: 'ethics.blueprintDisclaimer'
  });
}

/**
 * Membuat pengelola state in-memory untuk lembar rancangan riset.
 * @param {object} [initialValues]
 * @returns {object}
 */
export function createBlueprintSheet(initialValues = {}) {
  let state = createInitialBlueprintState(initialValues);

  function getState() {
    return state;
  }

  function updateField(fieldName, value) {
    if (!BLUEPRINT_FIELDS.includes(fieldName)) {
      return deepFreeze({
        updated: false,
        reason: 'unknown-field',
        state
      });
    }
    if (typeof value !== 'string') {
      return deepFreeze({
        updated: false,
        reason: 'invalid-value-type',
        state
      });
    }
    if (fieldName === 'activeDesignId' && !getDesignById(value)) {
      return deepFreeze({
        updated: false,
        reason: 'unknown-design',
        state
      });
    }
    if (state[fieldName] === value) {
      return deepFreeze({
        updated: false,
        reason: 'no-op',
        state
      });
    }

    state = deepFreeze({
      ...state,
      [fieldName]: value
    });

    return deepFreeze({
      updated: true,
      reason: null,
      state
    });
  }

  function updateFields(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) {
      return deepFreeze({
        updated: false,
        reason: 'invalid-patch',
        state
      });
    }

    const keys = Object.keys(patch);
    for (const key of keys) {
      if (!BLUEPRINT_FIELDS.includes(key)) {
        return deepFreeze({
          updated: false,
          reason: 'unknown-field',
          state
        });
      }
      if (typeof patch[key] !== 'string') {
        return deepFreeze({
          updated: false,
          reason: 'invalid-value-type',
          state
        });
      }
      if (key === 'activeDesignId' && !getDesignById(patch[key])) {
        return deepFreeze({
          updated: false,
          reason: 'unknown-design',
          state
        });
      }
    }

    let hasChange = false;
    const nextState = { ...state };
    for (const key of keys) {
      if (nextState[key] !== patch[key]) {
        nextState[key] = patch[key];
        hasChange = true;
      }
    }

    if (!hasChange) {
      return deepFreeze({
        updated: false,
        reason: 'no-op',
        state
      });
    }

    state = deepFreeze(nextState);
    return deepFreeze({
      updated: true,
      reason: null,
      state
    });
  }

  function setActiveDesign(designId) {
    return updateField('activeDesignId', designId);
  }

  function validate() {
    return validateBlueprintDraft(state);
  }

  function reset(nextInitialValues = {}) {
    state = createInitialBlueprintState(nextInitialValues);
    return state;
  }

  function buildSnapshot() {
    return buildBlueprintSnapshot(state);
  }

  return Object.freeze({
    getState,
    updateField,
    updateFields,
    setActiveDesign,
    validate,
    reset,
    buildSnapshot
  });
}
