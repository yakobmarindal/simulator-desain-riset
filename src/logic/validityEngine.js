import { getDesignById, THREAT_IDS } from './designCatalog.js';
import { getReferencesByDesign } from './references.js';

/**
 * Validity Engine: evaluasi murni dan deterministik atas profil pengendalian
 * delapan ancaman validitas internal.
 *
 * PENGAMAN INTERPRETASI:
 * - Status (controlled, conditional, vulnerable) bukan skor numerik atau skala psikometrik.
 * - STATUS_PRESENTATION_ORDER hanya alat penyajian kategoris untuk komparasi berpasangan,
 *   bukan skala interval atau ukuran kuantitatif kualitas kausal.
 */
export const STATUS_PRESENTATION_ORDER = Object.freeze({
  controlled: 0,
  conditional: 1,
  vulnerable: 2
});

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

function requireDesign(designId) {
  const design = getDesignById(designId);
  if (!design) {
    throw new RangeError(`Unknown research design ID: "${String(designId)}"`);
  }
  return design;
}

/**
 * Mengevaluasi satu desain riset dan mengembalikan profil ancaman, notasi,
 * asumsi, serta referensi pendukung secara deterministik.
 * @param {string} designId
 * @returns {object}
 */
export function evaluateDesign(designId) {
  const design = requireDesign(designId);
  const references = getReferencesByDesign(design.id);
  const threatMap = Object.fromEntries(
    design.threatAssessments.map((assessment) => [assessment.threatId, assessment])
  );

  return deepFreeze({
    design: {
      id: design.id,
      nameKey: design.nameKey,
      summaryKey: design.summaryKey,
      family: design.family,
      hasRandomAssignment: design.hasRandomAssignment,
      hasControlGroup: design.hasControlGroup,
      hasPretest: design.hasPretest,
      notationSummary: design.notationSummary,
      contextualNoteKey: design.contextualNoteKey
    },
    family: design.family,
    notationRows: design.notationRows,
    threats: design.threatAssessments,
    threatMap,
    assumptionsKeys: design.assumptionsKeys,
    references,
    interpretationGuardKey: 'ethics.validityMatrixGuard'
  });
}

/**
 * Membandingkan profil pengendalian ancaman antara dua desain secara kategoris
 * tanpa menghasilkan peringkat universal maupun skor total.
 * @param {string} designIdA
 * @param {string} designIdB
 * @returns {object}
 */
export function compareDesigns(designIdA, designIdB) {
  const evalA = evaluateDesign(designIdA);
  const evalB = evaluateDesign(designIdB);

  const threatComparisons = [];
  const moreControlledInA = [];
  const moreControlledInB = [];
  const equalStatus = [];

  for (const threatId of THREAT_IDS) {
    const assessmentA = evalA.threatMap[threatId];
    const assessmentB = evalB.threatMap[threatId];
    const rankA = STATUS_PRESENTATION_ORDER[assessmentA.status];
    const rankB = STATUS_PRESENTATION_ORDER[assessmentB.status];

    let categoricalRelation = 'equal';
    if (rankA < rankB) {
      categoricalRelation = 'more-controlled-in-a';
      moreControlledInA.push(threatId);
    } else if (rankB < rankA) {
      categoricalRelation = 'more-controlled-in-b';
      moreControlledInB.push(threatId);
    } else {
      equalStatus.push(threatId);
    }

    threatComparisons.push({
      threatId,
      statusA: assessmentA.status,
      statusB: assessmentB.status,
      categoricalRelation,
      rationaleKeyA: assessmentA.rationaleKey,
      rationaleKeyB: assessmentB.rationaleKey,
      assumptionKeyA: assessmentA.assumptionKey,
      assumptionKeyB: assessmentB.assumptionKey
    });
  }

  return deepFreeze({
    designA: evalA.design,
    designB: evalB.design,
    isSameDesign: evalA.design.id === evalB.design.id,
    threatComparisons,
    moreControlledInA,
    moreControlledInB,
    equalStatus,
    assumptionDifferences: {
      designAOnlyStructural: {
        randomAssignmentDifference:
          evalA.design.hasRandomAssignment !== evalB.design.hasRandomAssignment,
        controlGroupDifference:
          evalA.design.hasControlGroup !== evalB.design.hasControlGroup,
        pretestDifference: evalA.design.hasPretest !== evalB.design.hasPretest
      },
      assumptionsKeysA: evalA.assumptionsKeys,
      assumptionsKeysB: evalB.assumptionsKeys,
      contextualNoteKeyA: evalA.design.contextualNoteKey,
      contextualNoteKeyB: evalB.design.contextualNoteKey
    },
    presentationOrderDisclaimerKey: 'comparison.orderDisclaimer'
  });
}

/**
 * Menghitung frekuensi kategori status ancaman (controlled, conditional, vulnerable)
 * untuk sebuah desain. Ini hanya ringkasan frekuensi kategoris, bukan skor validitas.
 * @param {string} designId
 * @returns {object}
 */
export function computeControlSummary(designId) {
  const design = requireDesign(designId);
  const counts = {
    controlled: 0,
    conditional: 0,
    vulnerable: 0
  };

  for (const assessment of design.threatAssessments) {
    counts[assessment.status] += 1;
  }

  return deepFreeze({
    designId: design.id,
    totalThreats: design.threatAssessments.length,
    counts,
    summaryKind: 'categorical-frequency',
    disclaimerKey: 'summary.frequencyDisclaimer'
  });
}
