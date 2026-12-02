// Synthesised sound: every effect is a short WebAudio oscillator phrase,
// so the game ships no audio files and makes no network request.
// The context starts on the first user gesture; until then calls are silent.
export function createAudio() {
  let context = null;
  let muted = false;

  function ensure() {
    if (context) {
      if (context.state === 'suspended') void context.resume();
      return context;
    }
    try {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return null;
      context = new AudioContext();
    } catch {
      return null;
    }
    return context;
  }

  function tone(freqStart, freqEnd, duration, type, volume, delay = 0) {
    if (muted) return;
    const ctx = ensure();
    if (!ctx) return;
    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(1, freqEnd), start + duration);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  return {
    unlock() {
      ensure();
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    playCollect(combo) {
      const base = 520 + combo * 70;
      tone(base, base * 1.5, 0.12, 'sine', 0.16);
      tone(base * 2, base * 2.4, 0.1, 'triangle', 0.06, 0.03);
    },
    playShoot() {
      tone(880, 320, 0.09, 'square', 0.05);
    },
    playMinePop() {
      tone(220, 60, 0.22, 'sawtooth', 0.14);
      tone(440, 90, 0.18, 'triangle', 0.08, 0.02);
    },
    playHit() {
      tone(160, 40, 0.35, 'sawtooth', 0.2);
      tone(90, 30, 0.3, 'square', 0.12, 0.05);
    },
    playGraze() {
      tone(1200, 1800, 0.08, 'sine', 0.1);
    },
    playWaveClear() {
      [523, 659, 784, 1047].forEach((freq, i) => tone(freq, freq, 0.14, 'triangle', 0.12, i * 0.07));
    },
    playGameOver() {
      [392, 330, 262, 196].forEach((freq, i) => tone(freq, freq * 0.94, 0.22, 'triangle', 0.13, i * 0.14));
    },
  };
}
