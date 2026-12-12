import test from 'node:test';
import assert from 'node:assert/strict';

import {
  AUDIO_PROFILES,
  DEFAULT_PROFILE_CONFIG,
  createTactileAudio
} from './tactileAudio.js';

function createMockAudioContextClass({
  initialState = 'running',
  failOnConstruct = false,
  failOnNodeCreate = false
} = {}) {
  const instances = [];

  class MockAudioContext {
    constructor() {
      if (failOnConstruct) {
        throw new Error('AudioContext construction failed');
      }
      this.state = initialState;
      this.currentTime = 1.5;
      this.destination = { kind: 'mock-destination' };
      this.oscillators = [];
      this.gains = [];
      this.resumeCalls = 0;
      this.closeCalls = 0;
      instances.push(this);
    }

    resume() {
      this.resumeCalls += 1;
      this.state = 'running';
      return Promise.resolve();
    }

    close() {
      this.closeCalls += 1;
      this.state = 'closed';
      return Promise.resolve();
    }

    createOscillator() {
      if (failOnNodeCreate) {
        throw new Error('Node creation failed');
      }
      const osc = {
        type: 'sine',
        frequencyCalls: [],
        frequency: {
          setValueAtTime: (val, time) => osc.frequencyCalls.push(['set', val, time]),
          exponentialRampToValueAtTime: (val, time) =>
            osc.frequencyCalls.push(['exp', val, time])
        },
        connectedTo: null,
        startedAt: null,
        stoppedAt: null,
        stopCalls: 0,
        disconnectCalls: 0,
        onended: null,
        connect(target) {
          this.connectedTo = target;
          return target;
        },
        disconnect() {
          this.disconnectCalls += 1;
        },
        start(when) {
          this.startedAt = when;
        },
        stop(when) {
          this.stoppedAt = when;
          this.stopCalls += 1;
        }
      };
      this.oscillators.push(osc);
      return osc;
    }

    createGain() {
      if (failOnNodeCreate) {
        throw new Error('Gain creation failed');
      }
      const gain = {
        gainCalls: [],
        gain: {
          setValueAtTime: (val, time) => gain.gainCalls.push(['set', val, time]),
          linearRampToValueAtTime: (val, time) =>
            gain.gainCalls.push(['linear', val, time]),
          exponentialRampToValueAtTime: (val, time) =>
            gain.gainCalls.push(['exp', val, time])
        },
        connectedTo: null,
        disconnectCalls: 0,
        connect(target) {
          this.connectedTo = target;
          return target;
        },
        disconnect() {
          this.disconnectCalls += 1;
        }
      };
      this.gains.push(gain);
      return gain;
    }
  }

  return { MockAudioContext, instances };
}

test('tactileAudio defaults to disabled and never creates AudioContext on adapter creation', () => {
  const { MockAudioContext, instances } = createMockAudioContextClass();
  const audio = createTactileAudio({ AudioContextCtor: MockAudioContext });

  assert.equal(audio.isEnabled(), false);
  assert.equal(instances.length, 0);
  assert.equal(audio.getStatus().hasContext, false);
  assert.equal(audio.getStatus().isPhysicalHaptic, false);

  const blocked = audio.playProfile('select');
  assert.equal(blocked.played, false);
  assert.equal(blocked.reason, 'disabled');
  assert.equal(instances.length, 0);
});

test('tactileAudio enables explicitly and plays all 4 profiles with valid parameters', () => {
  const { MockAudioContext, instances } = createMockAudioContextClass({
    initialState: 'suspended'
  });
  const audio = createTactileAudio({ AudioContextCtor: MockAudioContext });

  const enableRes = audio.enable();
  assert.equal(enableRes.ok, true);
  assert.equal(enableRes.enabled, true);
  assert.equal(instances.length, 1);
  assert.equal(instances[0].resumeCalls, 1);

  assert.deepEqual(AUDIO_PROFILES, ['select', 'controlled', 'warning', 'toggle']);

  for (const profile of AUDIO_PROFILES) {
    const res = audio.playProfile(profile);
    assert.equal(res.played, true);
    assert.equal(res.profile, profile);
    assert.equal(res.durationSec, DEFAULT_PROFILE_CONFIG[profile].durationSec);
    assert.equal(res.frequencyHz, DEFAULT_PROFILE_CONFIG[profile].frequencyHz);
  }

  const ctx = instances[0];
  assert.equal(ctx.oscillators.length, 4);
  assert.equal(ctx.gains.length, 4);
  assert.equal(ctx.oscillators[0].connectedTo, ctx.gains[0]);
  assert.equal(ctx.gains[0].connectedTo, ctx.destination);
});

test('tactileAudio supports stop, disable, and idempotent cleanup/dispose', () => {
  const { MockAudioContext, instances } = createMockAudioContextClass();
  const audio = createTactileAudio({ AudioContextCtor: MockAudioContext });
  audio.enable();
  audio.playProfile('controlled');

  const stop1 = audio.stop();
  const stop2 = audio.stop();
  assert.equal(stop1.stopped, true);
  assert.equal(stop2.stopped, true);

  const disableRes = audio.disable();
  assert.equal(disableRes.enabled, false);
  assert.equal(audio.playProfile('select').reason, 'disabled');

  const clean1 = audio.cleanup();
  const clean2 = audio.dispose();
  assert.equal(clean1.cleaned, true);
  assert.equal(clean2.cleaned, true);
  assert.equal(instances[0].closeCalls, 1);
  assert.equal(audio.getStatus().disposed, true);
  assert.equal(audio.getStatus().hasContext, false);
});

test('tactileAudio handles missing AudioContext, constructor errors, node errors, and invalid profiles cleanly', () => {
  const unavailable = createTactileAudio();
  assert.equal(unavailable.enable().ok, false);
  assert.equal(unavailable.enable().reason, 'audio-context-unavailable');

  const { MockAudioContext: FailingCtor } = createMockAudioContextClass({
    failOnConstruct: true
  });
  const initFail = createTactileAudio({ AudioContextCtor: FailingCtor });
  assert.equal(initFail.enable().ok, false);
  assert.equal(initFail.enable().reason, 'audio-context-init-failed');

  const { MockAudioContext: NodeFailCtor } = createMockAudioContextClass({
    failOnNodeCreate: true
  });
  const nodeFail = createTactileAudio({ AudioContextCtor: NodeFailCtor });
  assert.equal(nodeFail.enable().ok, true);
  assert.equal(nodeFail.playProfile('warning').played, false);
  assert.equal(nodeFail.playProfile('warning').reason, 'node-creation-failed');
  assert.equal(nodeFail.playProfile('unknown-profile').reason, 'unknown-profile');
});
