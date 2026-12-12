import test from 'node:test';
import assert from 'node:assert/strict';

import {
  VALID_TABS,
  VALID_THEMES,
  createAppController
} from './appController.js';

test('appController initializes with expected defaults, audioEnabled false, and deeply frozen state', () => {
  const controller = createAppController();
  const state = controller.getState();

  assert.equal(state.language, 'id');
  assert.equal(state.theme, 'dark');
  assert.equal(state.audioEnabled, false);
  assert.equal(state.activeTab, 'catalog');
  assert.equal(state.selectedDesignId, 'pretest-posttest-control');
  assert.equal(state.compareDesignId, 'nonequivalent-control-group');
  assert.deepEqual(state.caseSelections, {});
  assert.equal(state.blueprintDraft.activeDesignId, 'pretest-posttest-control');

  assert.equal(Object.isFrozen(state), true);
  assert.equal(Object.isFrozen(state.caseSelections), true);
  assert.equal(Object.isFrozen(state.blueprintDraft), true);
  assert.throws(() => {
    state.blueprintDraft.studyTitle = 'mutated';
  }, TypeError);

  // Even if caller tries passing audioEnabled: true at init, default stays false until explicit action
  const forcedOff = createAppController({ audioEnabled: true });
  assert.equal(forcedOff.getState().audioEnabled, false);
});

test('appController preserves blueprintDraft on language change and design selection on theme change', () => {
  const controller = createAppController();
  controller.updateBlueprintDraft({
    studyTitle: 'Studi Kontrol Eksperimental',
    dependentVariable: 'Skor memori kerja'
  });
  controller.selectDesign('solomon-four-group');
  controller.setCompareDesign('interrupted-time-series');

  const langRes = controller.setLanguage('en');
  assert.equal(langRes.changed, true);
  assert.equal(controller.getState().language, 'en');
  assert.equal(controller.getState().blueprintDraft.studyTitle, 'Studi Kontrol Eksperimental');
  assert.equal(controller.getState().blueprintDraft.dependentVariable, 'Skor memori kerja');

  const themeRes = controller.setTheme('light');
  assert.equal(themeRes.changed, true);
  assert.equal(controller.getState().theme, 'light');
  assert.equal(controller.getState().selectedDesignId, 'solomon-four-group');
  assert.equal(controller.getState().compareDesignId, 'interrupted-time-series');

  assert.deepEqual(VALID_TABS, [
    'catalog',
    'validity',
    'compare',
    'cases',
    'blueprint',
    'references'
  ]);
  assert.deepEqual(VALID_THEMES, ['dark', 'light']);
});

test('subscribe notifies only on valid state changes, prevents duplicate listeners, and handles idempotent unsubscribe', () => {
  const controller = createAppController();
  let calls = 0;
  const listener = () => {
    calls += 1;
  };

  assert.throws(() => controller.subscribe('not-a-function'), TypeError);

  const unsub1 = controller.subscribe(listener);
  controller.subscribe(listener); // deduplicated via Set

  controller.setActiveTab('validity');
  assert.equal(calls, 1);

  // No-op should not notify
  const noop = controller.setActiveTab('validity');
  assert.equal(noop.changed, false);
  assert.equal(noop.valid, true);
  assert.equal(calls, 1);

  // Invalid update should not notify
  const bad = controller.setActiveTab('nonexistent-tab');
  assert.equal(bad.changed, false);
  assert.equal(bad.valid, false);
  assert.equal(calls, 1);

  assert.equal(unsub1(), true);
  assert.equal(unsub1(), false);
  controller.setActiveTab('cases');
  assert.equal(calls, 1);

  controller.subscribe(listener);
  assert.equal(controller.unsubscribe(listener), true);
  assert.equal(controller.unsubscribe(listener), false);
});

test('appController validates all updates and isolates separate controller instances', () => {
  const c1 = createAppController();
  const c2 = createAppController();

  assert.equal(c1.setLanguage('de').valid, false);
  assert.equal(c1.setTheme('sepia').valid, false);
  assert.equal(c1.selectDesign('unknown').valid, false);
  assert.equal(c1.setCompareDesign('unknown').valid, false);
  assert.equal(c1.updateCaseSelection('bad-case', 'one-shot-case').valid, false);
  assert.equal(c1.updateCaseSelection('intact-classrooms', 'bad-design').valid, false);
  assert.equal(c1.updateBlueprintDraft({ unknownKey: 'x' }).valid, false);
  assert.equal(c1.setAudioEnabled('yes').valid, false);

  assert.equal(c1.setAudioEnabled(true).changed, true);
  assert.equal(c1.getState().audioEnabled, true);
  assert.equal(c2.getState().audioEnabled, false);

  assert.equal(
    c1.updateCaseSelection('intact-classrooms', 'nonequivalent-control-group').changed,
    true
  );
  assert.deepEqual(c2.getState().caseSelections, {});
});
