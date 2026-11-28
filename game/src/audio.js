// Gobble Run — synthesised sound. One job: every gobble, thud and fanfare
// is built with WebAudio oscillators, so the game ships no audio files.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (!ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return null;
      ctx = new AudioContext();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo !== null) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  return {
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    unlock() {
      ensure();
    },
    jump() {
      tone(320, 0.16, 'sine', 0.16, 0, 620);
    },
    gobble() {
      // A turkey's gobble: three quick low clucks.
      tone(180, 0.09, 'square', 0.12, 0, 120);
      tone(200, 0.09, 'square', 0.12, 0.1, 130);
      tone(170, 0.12, 'square', 0.12, 0.2, 110);
    },
    corn() {
      tone(880, 0.1, 'sine', 0.14, 0, 1320);
    },
    feather() {
      tone(660, 0.12, 'triangle', 0.16, 0, 990);
      tone(990, 0.16, 'triangle', 0.16, 0.1, 1480);
    },
    hit() {
      tone(140, 0.25, 'sawtooth', 0.22, 0, 60);
      tone(90, 0.3, 'square', 0.18, 0.05, 50);
    },
    stage() {
      tone(523, 0.14, 'triangle', 0.16);
      tone(659, 0.14, 'triangle', 0.16, 0.12);
      tone(784, 0.2, 'triangle', 0.16, 0.24);
    },
    caught() {
      tone(392, 0.25, 'sawtooth', 0.16, 0, 370);
      tone(311, 0.25, 'sawtooth', 0.16, 0.22, 294);
      tone(233, 0.5, 'sawtooth', 0.18, 0.44, 180);
    },
    escaped() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((freq, i) => tone(freq, 0.22, 'triangle', 0.18, i * 0.16));
    },
  };
}
