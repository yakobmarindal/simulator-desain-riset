import { getDesignById } from './designCatalog.js';
import { getReferencesByIds } from './references.js';

/**
 * Mesin Studi Kasus (Case Studio): mengevaluasi kesesuaian desain terhadap
 * batasan eksplisit empat skenario penelitian secara murni dan deterministik.
 *
 * Label fit (optimal, acceptable, misaligned) bersifat relatif terhadap batasan
 * skenario yang dinyatakan, bukan klaim universal maupun jaminan keberhasilan riset.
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

export const FIT_LEVELS = Object.freeze(['optimal', 'acceptable', 'misaligned']);

const RAW_CASES = [
  {
    id: 'intact-classrooms',
    titleKey: 'cases.intact-classrooms.title',
    scenarioKey: 'cases.intact-classrooms.scenario',
    contextKey: 'cases.intact-classrooms.context',
    constraints: {
      randomAssignmentAllowed: false,
      intactGroups: true,
      hasComparisonGroup: true,
      pretestFeasible: true,
      singleArchivalSeries: false,
      withinSubjectsAlternating: false,
      pretestSensitivityHigh: false
    },
    candidateDesignIds: [
      'nonequivalent-control-group',
      'static-group-comparison',
      'one-group-pretest-posttest',
      'pretest-posttest-control'
    ],
    optimalDesignIds: ['nonequivalent-control-group'],
    acceptableDesignIds: ['static-group-comparison', 'one-group-pretest-posttest'],
    relevantThreatIds: [
      'selection',
      'selection-maturation',
      'statistical-regression',
      'history'
    ],
    referenceIds: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'barnett-2005'],
    decisionCriteria: 'cases.intact-classrooms.decisionCriteria',
    rationaleKey: 'cases.intact-classrooms.overviewRationale'
  },
  {
    id: 'lab-pretest-sensitivity',
    titleKey: 'cases.lab-pretest-sensitivity.title',
    scenarioKey: 'cases.lab-pretest-sensitivity.scenario',
    contextKey: 'cases.lab-pretest-sensitivity.context',
    constraints: {
      randomAssignmentAllowed: true,
      intactGroups: false,
      hasComparisonGroup: true,
      pretestFeasible: false,
      singleArchivalSeries: false,
      withinSubjectsAlternating: false,
      pretestSensitivityHigh: true
    },
    candidateDesignIds: [
      'posttest-only-control',
      'solomon-four-group',
      'pretest-posttest-control',
      'static-group-comparison'
    ],
    optimalDesignIds: ['posttest-only-control'],
    acceptableDesignIds: ['solomon-four-group'],
    relevantThreatIds: ['testing', 'selection', 'instrumentation', 'attrition'],
    referenceIds: ['campbell-1957', 'campbell-stanley-1963', 'shadish-2002', 'appelbaum-2018'],
    decisionCriteria: 'cases.lab-pretest-sensitivity.decisionCriteria',
    rationaleKey: 'cases.lab-pretest-sensitivity.overviewRationale'
  },
  {
    id: 'policy-archival-time-series',
    titleKey: 'cases.policy-archival-time-series.title',
    scenarioKey: 'cases.policy-archival-time-series.scenario',
    contextKey: 'cases.policy-archival-time-series.context',
    constraints: {
      randomAssignmentAllowed: false,
      intactGroups: false,
      hasComparisonGroup: false,
      pretestFeasible: true,
      singleArchivalSeries: true,
      withinSubjectsAlternating: false,
      pretestSensitivityHigh: false
    },
    candidateDesignIds: [
      'interrupted-time-series',
      'one-group-pretest-posttest',
      'one-shot-case',
      'pretest-posttest-control'
    ],
    optimalDesignIds: ['interrupted-time-series'],
    acceptableDesignIds: ['one-group-pretest-posttest'],
    relevantThreatIds: [
      'history',
      'instrumentation',
      'maturation',
      'statistical-regression'
    ],
    referenceIds: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'bernal-2017'],
    decisionCriteria: 'cases.policy-archival-time-series.decisionCriteria',
    rationaleKey: 'cases.policy-archival-time-series.overviewRationale'
  },
  {
    id: 'alternating-conditions-counterbalanced',
    titleKey: 'cases.alternating-conditions-counterbalanced.title',
    scenarioKey: 'cases.alternating-conditions-counterbalanced.scenario',
    contextKey: 'cases.alternating-conditions-counterbalanced.context',
    constraints: {
      randomAssignmentAllowed: false,
      intactGroups: true,
      hasComparisonGroup: true,
      pretestFeasible: false,
      singleArchivalSeries: false,
      withinSubjectsAlternating: true,
      pretestSensitivityHigh: false
    },
    candidateDesignIds: [
      'counterbalanced-design',
      'nonequivalent-control-group',
      'static-group-comparison',
      'posttest-only-control'
    ],
    optimalDesignIds: ['counterbalanced-design'],
    acceptableDesignIds: ['nonequivalent-control-group'],
    relevantThreatIds: [
      'selection-maturation',
      'testing',
      'history',
      'attrition'
    ],
    referenceIds: ['campbell-stanley-1963', 'cook-campbell-1979', 'shadish-2002', 'appelbaum-2018'],
    decisionCriteria: 'cases.alternating-conditions-counterbalanced.decisionCriteria',
    rationaleKey: 'cases.alternating-conditions-counterbalanced.overviewRationale'
  }
];

export const CASE_STUDIES = deepFreeze(RAW_CASES);

export const CASE_IDS = Object.freeze(CASE_STUDIES.map((item) => item.id));

const CASE_BY_ID = Object.freeze(
  Object.fromEntries(CASE_STUDIES.map((item) => [item.id, item]))
);

/**
 * Mengembalikan seluruh daftar studi kasus (beku).
 * @returns {readonly object[]}
 */
export function getAllCases() {
  return CASE_STUDIES;
}

/**
 * Mengembalikan satu studi kasus berdasarkan ID, atau null jika tidak ditemukan.
 * @param {string} caseId
 * @returns {object|null}
 */
export function getCaseById(caseId) {
  if (typeof caseId !== 'string' || !Object.hasOwn(CASE_BY_ID, caseId)) {
    return null;
  }
  return CASE_BY_ID[caseId];
}

function resolveFit(caseItem, design) {
  if (caseItem.optimalDesignIds.includes(design.id)) {
    return 'optimal';
  }
  if (caseItem.acceptableDesignIds.includes(design.id)) {
    return 'acceptable';
  }
  return 'misaligned';
}

/**
 * Mengevaluasi pilihan desain pengguna terhadap batasan satu studi kasus secara deterministik.
 * @param {string} caseId
 * @param {string} selectedDesignId
 * @returns {object}
 */
export function evaluateCaseChoice(caseId, selectedDesignId) {
  const caseItem = getCaseById(caseId);
  if (!caseItem) {
    throw new RangeError(`Unknown case study ID: "${String(caseId)}"`);
  }
  const design = getDesignById(selectedDesignId);
  if (!design) {
    throw new RangeError(`Unknown research design ID: "${String(selectedDesignId)}"`);
  }

  const fit = resolveFit(caseItem, design);
  const isCandidate = caseItem.candidateDesignIds.includes(design.id);

  const mainThreats = design.threatAssessments
    .filter((assessment) => caseItem.relevantThreatIds.includes(assessment.threatId))
    .map((assessment) => ({
      threatId: assessment.threatId,
      status: assessment.status,
      rationaleKey: assessment.rationaleKey,
      assumptionKey: assessment.assumptionKey
    }));

  const limitations = [
    `cases.${caseItem.id}.limitations.${fit}`,
    design.contextualNoteKey
  ];

  const suggestedConsiderations = [
    `cases.${caseItem.id}.considerations.${fit}`,
    caseItem.decisionCriteria
  ];

  const mergedReferenceIds = Array.from(
    new Set([...caseItem.referenceIds, ...design.referenceIds])
  );
  const references = getReferencesByIds(mergedReferenceIds);

  return deepFreeze({
    caseId: caseItem.id,
    selectedDesignId: design.id,
    isCandidate,
    fit,
    rationale: {
      key: `cases.${caseItem.id}.rationales.${fit}`,
      fitLabelKey: `cases.fit.${fit}.label`,
      fitScopeNoteKey: `cases.fit.${fit}.scopeNote`
    },
    mainThreats,
    assumptions: [...design.assumptionsKeys],
    limitations,
    suggestedConsiderations,
    referenceIds: references.map((ref) => ref.id)
  });
}
