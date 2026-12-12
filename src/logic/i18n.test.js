import test from 'node:test';
import assert from 'node:assert/strict';

import {
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  DICTIONARIES,
  normalizeLanguage,
  getLeafKeys,
  hasKey,
  translate,
  createI18n
} from '../i18n/i18n.js';
import { DESIGN_CATALOG, DESIGN_FAMILIES, THREAT_IDS } from './designCatalog.js';
import { CASE_STUDIES } from './caseStudio.js';

test('ID and EN dictionaries have 100% leaf-key parity and zero empty strings', () => {
  assert.deepEqual(SUPPORTED_LANGUAGES, ['id', 'en']);
  assert.equal(DEFAULT_LANGUAGE, 'id');

  const idKeys = getLeafKeys(DICTIONARIES.id);
  const enKeys = getLeafKeys(DICTIONARIES.en);

  assert.equal(idKeys.length, new Set(idKeys).size);
  assert.equal(enKeys.length, new Set(enKeys).size);
  assert.deepEqual(idKeys, enKeys);

  for (const key of idKeys) {
    assert.equal(hasKey(key, 'id'), true, `Empty or missing ID key: ${key}`);
    assert.equal(hasKey(key, 'en'), true, `Empty or missing EN key: ${key}`);
    assert.ok(translate(key, 'id').trim().length > 0);
    assert.ok(translate(key, 'en').trim().length > 0);
  }
});

test('all 3 families, 9 designs, 8 threats, 72 assessments, and 4 cases resolve in ID and EN', () => {
  for (const familyId of DESIGN_FAMILIES) {
    assert.equal(hasKey(`families.${familyId}.name`, 'id'), true);
    assert.equal(hasKey(`families.${familyId}.name`, 'en'), true);
  }

  for (const design of DESIGN_CATALOG) {
    assert.equal(hasKey(design.nameKey, 'id'), true);
    assert.equal(hasKey(design.nameKey, 'en'), true);
    assert.equal(hasKey(design.summaryKey, 'id'), true);
    assert.equal(hasKey(design.summaryKey, 'en'), true);
    assert.equal(hasKey(design.contextualNoteKey, 'id'), true);
    assert.equal(hasKey(design.contextualNoteKey, 'en'), true);
    for (const assumptionKey of design.assumptionsKeys) {
      assert.equal(hasKey(assumptionKey, 'id'), true);
      assert.equal(hasKey(assumptionKey, 'en'), true);
    }
    for (const row of design.notationRows) {
      assert.equal(hasKey(row.groupLabelKey, 'id'), true);
      assert.equal(hasKey(row.groupLabelKey, 'en'), true);
    }
    for (const assessment of design.threatAssessments) {
      assert.equal(hasKey(assessment.rationaleKey, 'id'), true);
      assert.equal(hasKey(assessment.rationaleKey, 'en'), true);
      assert.equal(hasKey(assessment.causalMechanismKey, 'id'), true);
      assert.equal(hasKey(assessment.causalMechanismKey, 'en'), true);
      assert.equal(hasKey(assessment.assumptionKey, 'id'), true);
      assert.equal(hasKey(assessment.assumptionKey, 'en'), true);
      assert.equal(hasKey(assessment.modifyingConditionKey, 'id'), true);
      assert.equal(hasKey(assessment.modifyingConditionKey, 'en'), true);
    }
  }

  for (const threatId of THREAT_IDS) {
    assert.equal(hasKey(`threats.${threatId}.name`, 'id'), true);
    assert.equal(hasKey(`threats.${threatId}.name`, 'en'), true);
    assert.equal(hasKey(`threats.${threatId}.statusGuidance.controlled`, 'id'), true);
    assert.equal(hasKey(`threats.${threatId}.statusGuidance.conditional`, 'id'), true);
    assert.equal(hasKey(`threats.${threatId}.statusGuidance.vulnerable`, 'id'), true);
  }

  for (const caseItem of CASE_STUDIES) {
    assert.equal(hasKey(caseItem.titleKey, 'id'), true);
    assert.equal(hasKey(caseItem.titleKey, 'en'), true);
    assert.equal(hasKey(caseItem.contextKey, 'id'), true);
    assert.equal(hasKey(caseItem.contextKey, 'en'), true);
    assert.equal(hasKey(caseItem.decisionCriteria, 'id'), true);
    assert.equal(hasKey(caseItem.decisionCriteria, 'en'), true);
    assert.equal(hasKey(caseItem.rationaleKey, 'id'), true);
    assert.equal(hasKey(caseItem.rationaleKey, 'en'), true);
  }
});

test('i18n manager supports fallback to id, missing keys, and creator metadata', () => {
  assert.equal(normalizeLanguage('es'), 'id');
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(translate('project.creator', 'id'), 'Yakob Yenbiser Marindal');
  assert.equal(translate('project.creator', 'en'), 'Yakob Yenbiser Marindal');
  assert.equal(translate('missing.nonexistent.key', 'en'), 'missing.nonexistent.key');

  const i18n = createI18n('unknown');
  assert.equal(i18n.getLanguage(), 'id');
  assert.equal(i18n.setLanguage('en'), 'en');
  assert.equal(i18n.t('theme.dark'), 'Dark Obsidian');
  assert.equal(i18n.t('theme.light'), 'Light — Warm Alabaster');
  assert.equal(i18n.t('ui.header.audioOff'), 'Sound: Off');
  assert.equal(i18n.t('ui.blueprint.printDocTitle'), 'RESEARCH DESIGN BLUEPRINT SHEET');
  assert.equal(translate('ui.explorer.openDoiLink', 'id'), 'Buka tautan DOI ↗');
  assert.equal(translate('ui.explorer.openDoiLink', 'en'), 'Open DOI link ↗');
});

test('all Commit #2 UI keys exist across ID and EN with non-empty values', () => {
  const uiKeys = getLeafKeys(DICTIONARIES.id).filter((k) => k.startsWith('ui.'));
  assert.ok(uiKeys.length >= 120);
  for (const key of uiKeys) {
    assert.equal(hasKey(key, 'id'), true, `Missing ID ui key: ${key}`);
    assert.equal(hasKey(key, 'en'), true, `Missing EN ui key: ${key}`);
  }
});
