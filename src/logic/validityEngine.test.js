import test from 'node:test';
import assert from 'node:assert/strict';

import {
  STATUS_PRESENTATION_ORDER,
  evaluateDesign,
  compareDesigns,
  computeControlSummary
} from './validityEngine.js';
import { DESIGN_IDS, THREAT_IDS, THREAT_STATUSES } from './designCatalog.js';

test('evaluateDesign works deterministically for all 9 designs with complete 8 threats', () => {
  for (const designId of DESIGN_IDS) {
    const first = evaluateDesign(designId);
    const second = evaluateDesign(designId);

    assert.deepEqual(first, second);
    assert.equal(Object.isFrozen(first), true);
    assert.equal(Object.isFrozen(first.threats), true);
    assert.equal(Object.isFrozen(first.threatMap), true);
    assert.equal(first.design.id, designId);
    assert.equal(first.threats.length, 8);
    assert.deepEqual(Object.keys(first.threatMap), THREAT_IDS);

    for (const threat of first.threats) {
      assert.ok(THREAT_STATUSES.includes(threat.status));
    }

    assert.ok(first.references.length >= 4);
    assert.equal(first.interpretationGuardKey, 'ethics.validityMatrixGuard');

    // Ensure no composite validity score or ranking is fabricated
    assert.equal('score' in first, false);
    assert.equal('validityScore' in first, false);
    assert.equal('rank' in first, false);
  }
});

test('evaluateDesign, compareDesigns, and computeControlSummary throw RangeError on invalid IDs', () => {
  assert.throws(() => evaluateDesign('invalid-design'), RangeError);
  assert.throws(() => evaluateDesign(null), RangeError);
  assert.throws(() => compareDesigns('one-shot-case', 'invalid-design'), RangeError);
  assert.throws(() => compareDesigns('invalid-design', 'one-shot-case'), RangeError);
  assert.throws(() => computeControlSummary('invalid-design'), RangeError);
});

test('compareDesigns returns per-threat comparisons without universal winner or numeric score', () => {
  assert.deepEqual(STATUS_PRESENTATION_ORDER, {
    controlled: 0,
    conditional: 1,
    vulnerable: 2
  });

  const comparison = compareDesigns('posttest-only-control', 'one-shot-case');
  assert.equal(Object.isFrozen(comparison), true);
  assert.equal(comparison.isSameDesign, false);
  assert.equal(comparison.threatComparisons.length, 8);
  assert.ok(comparison.moreControlledInA.includes('selection'));
  assert.ok(comparison.moreControlledInA.includes('history'));
  assert.ok(comparison.moreControlledInA.includes('attrition'));
  assert.equal(comparison.moreControlledInB.length, 0);
  assert.deepEqual(comparison.equalStatus, ['instrumentation']);
  assert.equal(comparison.presentationOrderDisclaimerKey, 'comparison.orderDisclaimer');

  assert.equal('winner' in comparison, false);
  assert.equal('scoreA' in comparison, false);
  assert.equal('scoreB' in comparison, false);

  const sameComparison = compareDesigns('solomon-four-group', 'solomon-four-group');
  assert.equal(sameComparison.isSameDesign, true);
  assert.equal(sameComparison.moreControlledInA.length, 0);
  assert.equal(sameComparison.moreControlledInB.length, 0);
  assert.equal(sameComparison.equalStatus.length, 8);
});

test('computeControlSummary counts exactly 8 threats per design as categorical frequencies', () => {
  for (const designId of DESIGN_IDS) {
    const summary = computeControlSummary(designId);
    assert.equal(Object.isFrozen(summary), true);
    assert.equal(summary.designId, designId);
    assert.equal(summary.totalThreats, 8);
    assert.equal(summary.summaryKind, 'categorical-frequency');
    assert.equal(summary.disclaimerKey, 'summary.frequencyDisclaimer');
    const sum =
      summary.counts.controlled +
      summary.counts.conditional +
      summary.counts.vulnerable;
    assert.equal(sum, 8);

    assert.equal('validityScore' in summary, false);
    assert.equal('qualityIndex' in summary, false);
  }

  const solomonSummary = computeControlSummary('solomon-four-group');
  assert.deepEqual(solomonSummary.counts, {
    controlled: 5,
    conditional: 3,
    vulnerable: 0
  });
});

test('evaluateDesign output cannot be mutated', () => {
  const result = evaluateDesign('pretest-posttest-control');
  assert.throws(() => {
    result.threats[0].status = 'vulnerable';
  }, TypeError);
  assert.throws(() => {
    result.references.push({});
  }, TypeError);
});
