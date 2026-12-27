// synth.js: the sounds of the Home opening, made with Web Audio (no files). `use(ctx)` points them at a context.
let ctx = null, out = null, noiseBuf = null, floor = 0;
// cues earlier than this are dropped (Web Audio would otherwise play them all at once)
export const skipBefore = (t) => { floor = t; };

export function use(c) {
  ctx = c;
  noiseBuf = null;
  out = ctx.createDynamicsCompressor();
  const master = ctx.createGain();
  master.gain.value = 0.8;
  out.connect(master).connect(ctx.destination);
  return { ctx, master };
}
export const open = () => {
  const bus = use(new (window.AudioContext || window.webkitAudioContext)());
  bus.ctx.resume();
  return bus;
};

function env(g, at, gain, attack, dur) {
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
}
export function tone(at, f, { to = f, dur = 0.1, gain = 0.05, type = 'sine', attack = 0.005 } = {}) {
  if (at < floor) return;
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, at);
  o.frequency.exponentialRampToValueAtTime(to, at + dur);
  env(g, at, gain, attack, dur);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + dur + 0.05);
}
export function hiss(at, f, { to = f, mid, q = 1, dur = 0.2, gain = 0.05, attack = 0.02, kind = 'bandpass' } = {}) {
  if (at < floor) return;
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource(), flt = ctx.createBiquadFilter(), g = ctx.createGain();
  src.buffer = noiseBuf;
  flt.type = kind;
  flt.Q.value = q;
  flt.frequency.setValueAtTime(f, at);
  if (mid) flt.frequency.exponentialRampToValueAtTime(mid, at + dur * 0.45);
  flt.frequency.exponentialRampToValueAtTime(to, at + dur);
  env(g, at, gain, attack, dur);
  src.connect(flt).connect(g).connect(out);
  src.start(at, Math.random() * 0.5);
  src.stop(at + dur + 0.05);
}

// a warm mallet note
export const note = (at, f, gain = 0.05, dur = 0.5) => {
  tone(at, f, { dur, gain });
  tone(at, f * 2, { dur: dur * 0.5, gain: gain * 0.25 });
  tone(at, f * 3.01, { dur: dur * 0.2, gain: gain * 0.1 });
};
export const clink = (at, gain = 0.03) => {
  tone(at, 2350, { dur: 0.22, gain });
  tone(at + 0.008, 3170, { dur: 0.16, gain: gain * 0.6 });
  tone(at + 0.014, 4230, { dur: 0.09, gain: gain * 0.35 });
};
export const thud = (at, gain = 0.1) => {
  tone(at, 150, { to: 62, dur: 0.14, gain });
  hiss(at, 420, { to: 180, dur: 0.09, gain: gain * 0.7, attack: 0.004, kind: 'lowpass' });
};
// a mouse button: a sharp press, then a lighter release
export const press = (at, gain = 0.09) => {
  hiss(at, 3400, { dur: 0.022, gain, attack: 0.001, q: 1.4 });
  tone(at, 1500, { to: 700, dur: 0.025, gain: gain * 0.4, attack: 0.001 });
};
export const release = (at, gain = 0.05) => hiss(at, 4600, { dur: 0.018, gain, attack: 0.001, q: 1.6 });
