// Sound, synthesized live with WebAudio — no audio files, no network. A low engine hum
// that rises with speed, a beep for each countdown light, a filtered-noise whoosh for nitro
// and a thud for bumps. Everything is guarded: if audio is unavailable the game is silent.
export function createAudio() {
  let ctx = null;
  let engine = null;
  let engineGain = null;
  let noise = null;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext ?? window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      engine = ctx.createOscillator();
      engine.type = 'sawtooth';
      engine.frequency.value = 60;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 420;
      engineGain = ctx.createGain();
      engineGain.gain.value = 0;
      engine.connect(filter);
      filter.connect(engineGain);
      engineGain.connect(ctx.destination);
      engine.start();
      return true;
    } catch {
      return false;
    }
  }

  /** The engine hum follows speed (0..1) and whether the car is drifting. */
  function engineHum(speed01, drifting) {
    if (!ensure()) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume();
      const t = ctx.currentTime;
      engine.frequency.setTargetAtTime(55 + speed01 * 165 + (drifting ? 22 : 0), t, 0.08);
      engineGain.gain.setTargetAtTime(0.028 + speed01 * 0.05, t, 0.1);
    } catch {
      // Audio is decoration; a failure never stops the race.
    }
  }

  function beep(freq, seconds, gain) {
    if (!ensure()) return;
    try {
      const t = ctx.currentTime;
      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.setValueAtTime(gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + seconds);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + seconds);
    } catch {
      // Silent is fine.
    }
  }

  function countdownBeep(final) {
    beep(final ? 880 : 440, final ? 0.5 : 0.18, 0.06);
  }

  function nitroWhoosh() {
    if (!ensure()) return;
    try {
      const t = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * 0.7);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(400, t);
      filter.frequency.exponentialRampToValueAtTime(3200, t + 0.6);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.7);
      src.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);
      src.start(t);
    } catch {
      // Silent is fine.
    }
  }

  function bumpThud() {
    beep(90, 0.12, 0.09);
  }

  /** Cut the engine hum (pause screen, results screen): silence, not a stopped oscillator. */
  function silence() {
    if (!ctx || !engineGain) return;
    try {
      engineGain.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
    } catch {
      // Silent is fine.
    }
  }

  return { engineHum, countdownBeep, nitroWhoosh, bumpThud, silence };
}
