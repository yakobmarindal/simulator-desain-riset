/**
 * Engine Audio Feedback Lokal (tactileAudio.js)
 *
 * Catatan terminologi:
 * Nama berkas `tactileAudio.js` dipertahankan sesuai spesifikasi proyek.
 * Empat profil yang disediakan adalah umpan balik audio sintetis lokal melalui
 * Web Audio API (OscillatorNode + GainNode), BUKAN getaran fisik atau haptic device.
 *
 * Parameter frekuensi, durasi, waveform, dan envelope merupakan keputusan desain
 * produk yang konservatif, bukan klaim efek psikologis atau terapeutik.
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

export const AUDIO_PROFILES = Object.freeze([
  'select',
  'controlled',
  'warning',
  'toggle'
]);

const VALID_WAVEFORMS = new Set(['sine', 'triangle', 'square', 'sawtooth']);

export const DEFAULT_PROFILE_CONFIG = deepFreeze({
  select: {
    waveform: 'triangle',
    frequencyHz: 520,
    endFrequencyHz: 340,
    durationSec: 0.045,
    peakGain: 0.06,
    attackSec: 0.004
  },
  controlled: {
    waveform: 'sine',
    frequencyHz: 587.33,
    endFrequencyHz: 783.99,
    durationSec: 0.14,
    peakGain: 0.055,
    attackSec: 0.01
  },
  warning: {
    waveform: 'triangle',
    frequencyHz: 210,
    endFrequencyHz: 155,
    durationSec: 0.16,
    peakGain: 0.07,
    attackSec: 0.008
  },
  toggle: {
    waveform: 'sine',
    frequencyHz: 440,
    endFrequencyHz: 554.37,
    durationSec: 0.075,
    peakGain: 0.05,
    attackSec: 0.005
  }
});

function validateAndMergeProfiles(customConfig) {
  const merged = {};
  for (const profile of AUDIO_PROFILES) {
    const base = DEFAULT_PROFILE_CONFIG[profile];
    const override =
      customConfig && typeof customConfig === 'object' && customConfig[profile]
        ? customConfig[profile]
        : {};

    const waveform =
      typeof override.waveform === 'string' && VALID_WAVEFORMS.has(override.waveform)
        ? override.waveform
        : base.waveform;

    const frequencyHz =
      typeof override.frequencyHz === 'number' &&
      Number.isFinite(override.frequencyHz) &&
      override.frequencyHz > 20 &&
      override.frequencyHz <= 12000
        ? override.frequencyHz
        : base.frequencyHz;

    const endFrequencyHz =
      typeof override.endFrequencyHz === 'number' &&
      Number.isFinite(override.endFrequencyHz) &&
      override.endFrequencyHz > 20 &&
      override.endFrequencyHz <= 12000
        ? override.endFrequencyHz
        : base.endFrequencyHz;

    const durationSec =
      typeof override.durationSec === 'number' &&
      Number.isFinite(override.durationSec) &&
      override.durationSec > 0.005 &&
      override.durationSec <= 1.5
        ? override.durationSec
        : base.durationSec;

    const peakGain =
      typeof override.peakGain === 'number' &&
      Number.isFinite(override.peakGain) &&
      override.peakGain > 0 &&
      override.peakGain <= 0.5
        ? override.peakGain
        : base.peakGain;

    const attackSec =
      typeof override.attackSec === 'number' &&
      Number.isFinite(override.attackSec) &&
      override.attackSec > 0 &&
      override.attackSec < durationSec
        ? override.attackSec
        : Math.min(base.attackSec, durationSec * 0.4);

    merged[profile] = {
      waveform,
      frequencyHz,
      endFrequencyHz,
      durationSec,
      peakGain,
      attackSec
    };
  }
  return deepFreeze(merged);
}

/**
 * Membuat adapter Web Audio API lokal dengan dependency injection.
 * Tidak mengakses global AudioContext saat import atau saat inisialisasi adapter.
 * Audio default MATI (`enabled: false`).
 *
 * @param {{ AudioContextCtor?: Function|null, profileConfig?: object }} [options]
 * @returns {object}
 */
export function createTactileAudio({ AudioContextCtor = null, profileConfig } = {}) {
  const profiles = validateAndMergeProfiles(profileConfig);
  let enabled = false;
  let context = null;
  let disposed = false;
  const activeNodes = new Set();

  function getContextState() {
    if (!context) {
      return 'uninitialized';
    }
    return typeof context.state === 'string' ? context.state : 'unknown';
  }

  function releaseNodePair(oscillator, gainNode) {
    activeNodes.delete(oscillator);
    try {
      if (typeof oscillator.disconnect === 'function') {
        oscillator.disconnect();
      }
    } catch {
      // Abaikan error pemutusan node yang sudah selesai
    }
    try {
      if (typeof gainNode.disconnect === 'function') {
        gainNode.disconnect();
      }
    } catch {
      // Abaikan error pemutusan gain node
    }
  }

  function stop() {
    for (const oscillator of Array.from(activeNodes)) {
      try {
        if (typeof oscillator.stop === 'function') {
          oscillator.stop();
        }
      } catch {
        // Idempoten jika oscillator sudah berhenti
      }
      try {
        if (typeof oscillator.disconnect === 'function') {
          oscillator.disconnect();
        }
      } catch {
        // Idempoten saat disconnect
      }
      activeNodes.delete(oscillator);
    }
    return Object.freeze({ stopped: true });
  }

  function ensureContext() {
    if (typeof AudioContextCtor !== 'function') {
      return { ok: false, reason: 'audio-context-unavailable' };
    }
    if (context && context.state === 'closed') {
      context = null;
    }
    if (!context) {
      try {
        context = new AudioContextCtor();
      } catch (error) {
        context = null;
        return { ok: false, reason: 'audio-context-init-failed', error };
      }
    }
    return { ok: true, context };
  }

  function enable() {
    if (disposed) {
      disposed = false;
    }
    const ensured = ensureContext();
    if (!ensured.ok) {
      enabled = false;
      return Object.freeze({
        enabled: false,
        ok: false,
        reason: ensured.reason
      });
    }

    if (context.state === 'suspended' && typeof context.resume === 'function') {
      try {
        const maybePromise = context.resume();
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {});
        }
      } catch {
        // Tetap lanjutkan penanganan status secara aman
      }
    }

    enabled = true;
    return Object.freeze({
      enabled: true,
      ok: true,
      contextState: getContextState()
    });
  }

  function disable() {
    stop();
    enabled = false;
    return Object.freeze({
      enabled: false,
      ok: true,
      contextState: getContextState()
    });
  }

  function playProfile(profileName) {
    if (!enabled || disposed) {
      return Object.freeze({ played: false, reason: 'disabled' });
    }
    if (typeof profileName !== 'string' || !AUDIO_PROFILES.includes(profileName)) {
      return Object.freeze({ played: false, reason: 'unknown-profile' });
    }

    const ensured = ensureContext();
    if (!ensured.ok) {
      return Object.freeze({ played: false, reason: ensured.reason });
    }

    if (context.state === 'closed') {
      return Object.freeze({ played: false, reason: 'context-closed' });
    }

    if (context.state === 'suspended' && typeof context.resume === 'function') {
      try {
        const maybePromise = context.resume();
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {});
        }
      } catch {
        // Biarkan status konteks ditangani dengan aman
      }
    }

    const spec = profiles[profileName];
    let oscillator;
    let gainNode;
    try {
      oscillator = context.createOscillator();
      gainNode = context.createGain();
      if (!oscillator || !gainNode || !context.destination) {
        return Object.freeze({ played: false, reason: 'node-creation-failed' });
      }
    } catch {
      return Object.freeze({ played: false, reason: 'node-creation-failed' });
    }

    const now = typeof context.currentTime === 'number' ? context.currentTime : 0;
    const endTime = now + spec.durationSec;

    try {
      oscillator.type = spec.waveform;
      if (oscillator.frequency && typeof oscillator.frequency.setValueAtTime === 'function') {
        oscillator.frequency.setValueAtTime(spec.frequencyHz, now);
        if (typeof oscillator.frequency.exponentialRampToValueAtTime === 'function') {
          oscillator.frequency.exponentialRampToValueAtTime(spec.endFrequencyHz, endTime);
        }
      }

      if (gainNode.gain && typeof gainNode.gain.setValueAtTime === 'function') {
        gainNode.gain.setValueAtTime(0.0001, now);
        if (typeof gainNode.gain.linearRampToValueAtTime === 'function') {
          gainNode.gain.linearRampToValueAtTime(spec.peakGain, now + spec.attackSec);
        }
        if (typeof gainNode.gain.exponentialRampToValueAtTime === 'function') {
          gainNode.gain.exponentialRampToValueAtTime(0.0001, endTime);
        }
      }

      oscillator.connect(gainNode);
      gainNode.connect(context.destination);

      activeNodes.add(oscillator);
      oscillator.onended = () => {
        releaseNodePair(oscillator, gainNode);
      };

      oscillator.start(now);
      oscillator.stop(endTime);
    } catch {
      releaseNodePair(oscillator, gainNode);
      return Object.freeze({ played: false, reason: 'playback-failed' });
    }

    return Object.freeze({
      played: true,
      profile: profileName,
      durationSec: spec.durationSec,
      frequencyHz: spec.frequencyHz
    });
  }

  function cleanup() {
    stop();
    enabled = false;
    disposed = true;
    if (context && typeof context.close === 'function' && context.state !== 'closed') {
      try {
        const maybePromise = context.close();
        if (maybePromise && typeof maybePromise.catch === 'function') {
          maybePromise.catch(() => {});
        }
      } catch {
        // Idempoten jika context gagal atau sudah tertutup
      }
    }
    context = null;
    return Object.freeze({ cleaned: true });
  }

  return Object.freeze({
    isEnabled: () => enabled,
    getStatus: () =>
      Object.freeze({
        enabled,
        disposed,
        hasContext: context !== null,
        contextState: getContextState(),
        activeVoices: activeNodes.size,
        isPhysicalHaptic: false
      }),
    getProfiles: () => profiles,
    enable,
    disable,
    playProfile,
    stop,
    cleanup,
    dispose: cleanup
  });
}
