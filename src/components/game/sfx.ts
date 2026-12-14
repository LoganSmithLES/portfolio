/**
 * Tiny synthesized sound effects (Web Audio oscillators — no audio files, so
 * nothing to license or download). Sounds only ever play in response to
 * something the player did, and the HUD has a mute button.
 *
 * The AudioContext is created lazily on first use, which is always inside a
 * key press or tap — browsers (especially iOS Safari) require that.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;

function audio(): { ctx: AudioContext; out: GainNode } | null {
  if (muted) return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();
      master = ctx.createGain();
      master.gain.value = 0.18;
      master.connect(ctx.destination);
    }
    if (ctx.state === "suspended") void ctx.resume();
    return { ctx, out: master! };
  } catch {
    return null; // no audio support — the game works silently
  }
}

export function setMuted(value: boolean) {
  muted = value;
  if (muted) stopLaserHum();
}

export function isMuted() {
  return muted;
}

function tone(freq: number, start: number, dur: number, type: OscillatorType = "sine", gain = 0.6, slideTo?: number) {
  const a = audio();
  if (!a) return;
  const t0 = a.ctx.currentTime + start;
  const osc = a.ctx.createOscillator();
  const g = a.ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(a.out);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

/** Data module recovered: a quick rising two-note blip. */
export function playPickup() {
  tone(660, 0, 0.12, "triangle");
  tone(990, 0.09, 0.2, "triangle");
}

/** Hoop scored: a bright little arpeggio. */
export function playScore() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.25, "sine", 0.5));
}

/** Easter egg found: a slow, slightly eerie chord swell. */
export function playDiscovery() {
  [220, 277, 330, 440].forEach((f, i) => tone(f, i * 0.12, 1.6, "sine", 0.35));
}

/** Getting in/out of the rover. */
export function playClunk() {
  tone(140, 0, 0.18, "square", 0.25, 70);
}

// The laser hum is continuous while the button is held.
let hum: { osc: OscillatorNode; lfo: OscillatorNode; g: GainNode } | null = null;

export function startLaserHum() {
  const a = audio();
  if (!a || hum) return;
  const osc = a.ctx.createOscillator();
  const lfo = a.ctx.createOscillator();
  const lfoGain = a.ctx.createGain();
  const g = a.ctx.createGain();
  osc.type = "sawtooth";
  osc.frequency.value = 180;
  lfo.frequency.value = 28;
  lfoGain.gain.value = 12;
  lfo.connect(lfoGain).connect(osc.frequency);
  g.gain.value = 0.0001;
  g.gain.exponentialRampToValueAtTime(0.12, a.ctx.currentTime + 0.05);
  osc.connect(g).connect(a.out);
  osc.start();
  lfo.start();
  hum = { osc, lfo, g };
}

export function stopLaserHum() {
  if (!hum || !ctx) return;
  const { osc, lfo, g } = hum;
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
  osc.stop(ctx.currentTime + 0.1);
  lfo.stop(ctx.currentTime + 0.1);
  hum = null;
}
