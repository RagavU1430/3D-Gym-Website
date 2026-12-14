import { useAppStore } from '../store/useAppStore.js';

let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function isSoundEnabled() {
  return Boolean(useAppStore.getState().soundOn);
}

function playTone({ freq, endFreq, duration, gainPeak, type = 'sine' }) {
  if (!isSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context restrictions before user gesture
  }
}

export function playClickSound() {
  playTone({
    freq: 520,
    endFreq: 260,
    duration: 0.065,
    gainPeak: 0.045,
    type: 'triangle',
  });
}

export function playHoverSound() {
  playTone({
    freq: 660,
    endFreq: 740,
    duration: 0.04,
    gainPeak: 0.018,
    type: 'sine',
  });
}

export function playTransitionSound() {
  if (!isSoundEnabled()) return;
  playTone({
    freq: 220,
    endFreq: 480,
    duration: 0.24,
    gainPeak: 0.05,
    type: 'sine',
  });
  setTimeout(() => {
    playTone({
      freq: 440,
      endFreq: 660,
      duration: 0.18,
      gainPeak: 0.03,
      type: 'triangle',
    });
  }, 60);
}
