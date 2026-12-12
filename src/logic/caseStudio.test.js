import test from 'node:test';
import assert from 'node:assert/strict';

import {
  CASE_STUDIES,
  CASE_IDS,
  FIT_LEVELS,
  getAllCases,
  getCaseById,
  evaluateCaseChoice
} from './caseStudio.js';
import { DESIGN_IDS, getDesignById } from './designCatalog.js';
import { REFERENCE_IDS } from './references.js';
import { hasKey } from '../i18n/i18n.js';

test('caseStudio exposes exactly 4 valid cases with valid candidateDesignIds and referenceIds', () => {
  assert.equal(CASE_STUDIES.length, 4);
  assert.equal(getAllCases(), CASE_STUDIES);
  assert.deepEqual(CASE_IDS, [
    'intact-classrooms',
    'lab-pretest-sensitivity',
    'policy-archival-time-series',
    'alternating-conditions-counterbalanced'
  ]);
  assert.deepEqual(FIT_LEVELS, ['optimal', 'acceptable', 'misaligned']);

  for (const item of CASE_STUDIES) {
    assert.ok(item.candidateDesignIds.length >= 4);
    for (const designId of item.candidateDesignIds) {
      assert.ok(DESIGN_IDS.includes(designId), `Invalid candidate ${designId}`);
      assert.notEqual(getDesignById(designId), null);
    }
    for (const refId of item.referenceIds) {
      assert.ok(REFERENCE_IDS.includes(refId), `Invalid refId ${refId}`);
    }
  }
});

test('evaluateCaseChoice accurately evaluates optimal, acceptable, and misaligned designs', () => {
  const intactOptimal = evaluateCaseChoice(
    'intact-classrooms',
    'nonequivalent-control-group'
  );
  assert.equal(intactOptimal.fit, 'optimal');
  assert.equal(intactOptimal.isCandidate, true);

  const intactAcceptable = evaluateCaseChoice(
    'intact-classrooms',
    'static-group-comparison'
  );
  assert.equal(intactAcceptable.fit, 'acceptable');

  const intactMisaligned = evaluateCaseChoice(
    'intact-classrooms',
    'pretest-posttest-control'
  );
  assert.equal(intactMisaligned.fit, 'misaligned');

  const labOptimal = evaluateCaseChoice(
    'lab-pretest-sensitivity',
    'posttest-only-control'
  );
  assert.equal(labOptimal.fit, 'optimal');

  const labAcceptable = evaluateCaseChoice(
    'lab-pretest-sensitivity',
    'solomon-four-group'
  );
  assert.equal(labAcceptable.fit, 'acceptable');

  const tsOptimal = evaluateCaseChoice(
    'policy-archival-time-series',
    'interrupted-time-series'
  );
  assert.equal(tsOptimal.fit, 'optimal');

  const cbOptimal = evaluateCaseChoice(
    'alternating-conditions-counterbalanced',
    'counterbalanced-design'
  );
  assert.equal(cbOptimal.fit, 'optimal');
});

test('all case evaluation i18n keys exist in both ID and EN and output is deterministic and frozen', () => {
  for (const caseItem of CASE_STUDIES) {
    assert.equal(hasKey(caseItem.titleKey, 'id'), true);
    assert.equal(hasKey(caseItem.titleKey, 'en'), true);
    assert.equal(hasKey(caseItem.scenarioKey, 'id'), true);
    assert.equal(hasKey(caseItem.scenarioKey, 'en'), true);

    for (const designId of caseItem.candidateDesignIds) {
      const first = evaluateCaseChoice(caseItem.id, designId);
      const second = evaluateCaseChoice(caseItem.id, designId);
      assert.deepEqual(first, second);
      assert.equal(Object.isFrozen(first), true);

      assert.equal(hasKey(first.rationale.key, 'id'), true);
      assert.equal(hasKey(first.rationale.key, 'en'), true);
      assert.equal(hasKey(first.rationale.fitLabelKey, 'id'), true);
      assert.equal(hasKey(first.rationale.fitLabelKey, 'en'), true);
      assert.equal(hasKey(first.rationale.fitScopeNoteKey, 'id'), true);
      assert.equal(hasKey(first.rationale.fitScopeNoteKey, 'en'), true);

      for (const limKey of first.limitations) {
        assert.equal(hasKey(limKey, 'id'), true);
        assert.equal(hasKey(limKey, 'en'), true);
      }
      for (const conKey of first.suggestedConsiderations) {
        assert.equal(hasKey(conKey, 'id'), true);
        assert.equal(hasKey(conKey, 'en'), true);
      }

      // No guaranteed research success or numeric score
      assert.equal('guaranteedSuccess' in first, false);
      assert.equal('fitScore' in first, false);
    }
  }
});

test('caseStudio handles unknown caseId and designId safely', () => {
  assert.equal(getCaseById('unknown-case'), null);
  assert.throws(() => evaluateCaseChoice('unknown-case', 'one-shot-case'), RangeError);
  assert.throws(
    () => evaluateCaseChoice('intact-classrooms', 'unknown-design'),
    RangeError
  );
});
