import test from 'node:test';
import assert from 'node:assert/strict';

import {
  BLUEPRINT_FIELDS,
  DEFAULT_BLUEPRINT_DESIGN_ID,
  createInitialBlueprintState,
  validateBlueprintDraft,
  buildBlueprintSnapshot,
  createBlueprintSheet
} from './blueprintSheet.js';

test('createInitialBlueprintState uses dependentVariable (never O) and freezes state', () => {
  const initial = createInitialBlueprintState();
  assert.equal(Object.isFrozen(initial), true);
  assert.deepEqual(Object.keys(initial), BLUEPRINT_FIELDS);
  assert.equal(initial.activeDesignId, DEFAULT_BLUEPRINT_DESIGN_ID);
  assert.equal(initial.dependentVariable, '');
  assert.equal('O' in initial, false);
  assert.throws(() => {
    initial.studyTitle = 'mutated';
  }, TypeError);
});

test('createBlueprintSheet updates fields immutably and rejects unknown fields or invalid designId', () => {
  const sheet = createBlueprintSheet();
  const initial = sheet.getState();

  const updateRes = sheet.updateField('dependentVariable', 'Skor kecemasan negara bagian');
  assert.equal(updateRes.updated, true);
  assert.equal(initial.dependentVariable, '');
  assert.equal(sheet.getState().dependentVariable, 'Skor kecemasan negara bagian');

  const unknownFieldRes = sheet.updateField('O', 'Salah');
  assert.equal(unknownFieldRes.updated, false);
  assert.equal(unknownFieldRes.reason, 'unknown-field');

  const invalidTypeRes = sheet.updateField('studyTitle', 42);
  assert.equal(invalidTypeRes.updated, false);
  assert.equal(invalidTypeRes.reason, 'invalid-value-type');

  const invalidDesignRes = sheet.setActiveDesign('nonexistent-design');
  assert.equal(invalidDesignRes.updated, false);
  assert.equal(invalidDesignRes.reason, 'unknown-design');

  // Atomic patch rejection: valid field alongside invalid field must leave state untouched
  const atomicReject = sheet.updateFields({
    studyTitle: 'Should Not Apply',
    activeDesignId: 'nonexistent-design'
  });
  assert.equal(atomicReject.updated, false);
  assert.equal(sheet.getState().studyTitle, '');
});

test('validateBlueprintDraft reports empty fields cleanly without failing on valid partial state', () => {
  const emptyDraft = createInitialBlueprintState();
  const validation = validateBlueprintDraft(emptyDraft);
  assert.equal(validation.isValid, true);
  assert.equal(validation.isCompleteForPrint, false);
  assert.ok(validation.missingFields.includes('studyTitle'));
  assert.ok(validation.missingFields.includes('dependentVariable'));

  const invalidDraftValidation = validateBlueprintDraft({
    ...emptyDraft,
    activeDesignId: 'bad-id'
  });
  assert.equal(invalidDraftValidation.isValid, false);
  assert.equal(invalidDraftValidation.errors.activeDesignId, 'blueprint.errors.unknownDesign');
});

test('buildBlueprintSnapshot produces deeply frozen print-ready data with APA 7 references', () => {
  const sheet = createBlueprintSheet({
    studyTitle: 'Efektivitas Pelatihan Regulasi Emosi pada Mahasiswa',
    independentVariable: 'Pelatihan regulasi emosi berbasis kesadaran (vs. kontrol daftar tunggu)',
    dependentVariable: 'Skor regulasi emosi adaptif',
    populationContext: 'Mahasiswa S1 Psikologi semester 3',
    activeDesignId: 'nonequivalent-control-group',
    mitigationPlan: 'Menambah dua titik observasi praintervensi dan memantau kesetaraan kalibrasi penilai.',
    additionalNotes: 'Instrumen utama menggunakan skala Likert terstandar.'
  });

  const snapshot = sheet.buildSnapshot();
  assert.equal(Object.isFrozen(snapshot), true);
  assert.equal(Object.isFrozen(snapshot.activeDesign), true);
  assert.equal(Object.isFrozen(snapshot.notationRows), true);
  assert.equal(Object.isFrozen(snapshot.threatProfile), true);
  assert.equal(Object.isFrozen(snapshot.controlSummary), true);
  assert.equal(Object.isFrozen(snapshot.references), true);

  assert.equal(snapshot.snapshotKind, 'print-ready-data');
  assert.equal(snapshot.activeDesign.id, 'nonequivalent-control-group');
  assert.equal(snapshot.completeness.isCompleteForPrint, true);
  assert.equal(snapshot.notationClarificationKey, 'notation.oVsDependentVariable');
  assert.equal(snapshot.interpretationDisclaimerKey, 'ethics.blueprintDisclaimer');
  assert.ok(snapshot.references.some((ref) => ref.id === 'cook-campbell-1979'));

  assert.throws(() => {
    snapshot.threatProfile[0].status = 'controlled';
  }, TypeError);
  assert.throws(() => buildBlueprintSnapshot({ activeDesignId: 'unknown' }), RangeError);
});

test('blueprintSheet operates strictly in-memory without touching global storage', async () => {
  const fs = await import('node:fs/promises');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const dir = path.dirname(fileURLToPath(import.meta.url));
  const source = await fs.readFile(path.join(dir, 'blueprintSheet.js'), 'utf8');
  assert.equal(/\b(localStorage|sessionStorage|indexedDB|document\.cookie)\b/.test(source), false);

  const sheet = createBlueprintSheet();
  sheet.updateField('studyTitle', 'Uji In-Memory');
  sheet.reset();
  assert.equal(sheet.getState().studyTitle, '');
});
