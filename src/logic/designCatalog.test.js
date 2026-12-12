import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DESIGN_FAMILIES,
  DESIGN_CATALOG,
  DESIGN_IDS,
  THREAT_IDS,
  THREAT_STATUSES,
  NOTATION_SYMBOLS,
  getAllDesigns,
  getDesignById,
  getDesignsByFamily
} from './designCatalog.js';
import { REFERENCE_IDS } from './references.js';

test('designCatalog contains exactly 9 unique designs across 3 families', () => {
  assert.deepEqual(DESIGN_FAMILIES, [
    'pre-experimental',
    'quasi-experimental',
    'true-experimental'
  ]);
  assert.equal(DESIGN_CATALOG.length, 9);
  assert.equal(new Set(DESIGN_IDS).size, 9);
  assert.deepEqual(DESIGN_IDS, [
    'one-shot-case',
    'one-group-pretest-posttest',
    'static-group-comparison',
    'nonequivalent-control-group',
    'interrupted-time-series',
    'counterbalanced-design',
    'pretest-posttest-control',
    'posttest-only-control',
    'solomon-four-group'
  ]);
  assert.equal(getAllDesigns(), DESIGN_CATALOG);

  assert.equal(getDesignsByFamily('pre-experimental').length, 3);
  assert.equal(getDesignsByFamily('quasi-experimental').length, 3);
  assert.equal(getDesignsByFamily('true-experimental').length, 3);
  assert.deepEqual(getDesignsByFamily('unknown-family'), []);
});

test('every design has uniform structure, valid referenceIds, and 8 threat assessments (72 total)', () => {
  let totalAssessments = 0;

  for (const design of DESIGN_CATALOG) {
    assert.equal(typeof design.id, 'string');
    assert.equal(typeof design.nameKey, 'string');
    assert.equal(typeof design.summaryKey, 'string');
    assert.ok(DESIGN_FAMILIES.includes(design.family));
    assert.equal(typeof design.hasRandomAssignment, 'boolean');
    assert.equal(typeof design.hasControlGroup, 'boolean');
    assert.equal(typeof design.hasPretest, 'boolean');
    assert.equal(typeof design.notationSummary, 'string');
    assert.ok(Array.isArray(design.notationRows) && design.notationRows.length >= 1);
    assert.ok(Array.isArray(design.referenceIds) && design.referenceIds.length >= 4);
    assert.ok(Array.isArray(design.assumptionsKeys) && design.assumptionsKeys.length >= 2);
    assert.equal(typeof design.contextualNoteKey, 'string');

    for (const refId of design.referenceIds) {
      assert.ok(REFERENCE_IDS.includes(refId), `Invalid refId ${refId} on ${design.id}`);
    }

    assert.equal(design.threatAssessments.length, 8);
    assert.deepEqual(
      design.threatAssessments.map((t) => t.threatId),
      THREAT_IDS
    );

    for (const assessment of design.threatAssessments) {
      totalAssessments += 1;
      assert.ok(THREAT_STATUSES.includes(assessment.status));
      assert.equal(typeof assessment.rationaleKey, 'string');
      assert.equal(typeof assessment.causalMechanismKey, 'string');
      assert.equal(typeof assessment.assumptionKey, 'string');
      assert.equal(typeof assessment.modifyingConditionKey, 'string');
      assert.ok(assessment.referenceIds.length >= 1);
      for (const refId of assessment.referenceIds) {
        assert.ok(REFERENCE_IDS.includes(refId));
      }
    }
  }

  assert.equal(totalAssessments, 72);
});

test('notationRows strictly follow Campbell-Stanley R/NR/X/O/gap structure', () => {
  assert.deepEqual(Object.keys(NOTATION_SYMBOLS), ['R', 'NR', 'X', 'O']);

  const solomon = getDesignById('solomon-four-group');
  assert.equal(solomon.notationRows.length, 4);
  for (const row of solomon.notationRows) {
    assert.equal(row.assignment, 'R');
    assert.equal(row.steps.length, 3);
  }
  assert.equal(solomon.notationRows[2].steps[0].kind, 'gap');

  const counterbalanced = getDesignById('counterbalanced-design');
  assert.equal(counterbalanced.family, 'quasi-experimental');
  assert.equal(counterbalanced.hasRandomAssignment, false);
  assert.equal(counterbalanced.notationRows[0].assignment, 'NR');
});

test('catalog and nested notationRows/threatAssessments are deeply frozen', () => {
  assert.equal(Object.isFrozen(DESIGN_CATALOG), true);
  assert.throws(() => {
    DESIGN_CATALOG[0].notationRows[0].steps[0].label = 'MUTATED';
  }, TypeError);
  assert.throws(() => {
    DESIGN_CATALOG[0].threatAssessments[0].status = 'controlled';
  }, TypeError);
  assert.equal(getDesignById('does-not-exist'), null);
});
