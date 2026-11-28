export function createSoundBank() {
  let context = null;
  let muted = false;
  function ensureContext() {
    if (!context) {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (AudioCtor) context = new AudioCtor();
    }
    if (context && context.state === "suspended") context.resume();
    return context;
  }
  function tone(frequency, seconds, type, gainValue, slideTo) {
    if (muted) return;
    const ctx = ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const start = ctx.currentTime;
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + seconds);
    gain.gain.setValueAtTime(gainValue, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain).connect(ctx.destination);
    osc.start(start);
    osc.stop(start + seconds);
  }
  return {
    unlock() { ensureContext(); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
    jump() { tone(420, 0.14, "square", 0.05, 760); },
    dash() { tone(180, 0.16, "sawtooth", 0.04, 520); },
    corn() { tone(660, 0.09, "triangle", 0.06); setTimeout(() => tone(880, 0.1, "triangle", 0.05), 55); },
    hit() { tone(150, 0.22, "sawtooth", 0.08, 70); },
    near() { tone(980, 0.08, "square", 0.035, 1240); },
    gobble() { tone(240, 0.09, "square", 0.05, 180); setTimeout(() => tone(280, 0.09, "square", 0.045, 190), 90); },
    win() { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.16, "triangle", 0.06), i * 90)); },
    lose() { [330, 262, 196, 147].forEach((f, i) => setTimeout(() => tone(f, 0.18, "triangle", 0.06), i * 110)); },
  };
}
