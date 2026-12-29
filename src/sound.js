// Sonidos cortos, sintetizados en el momento. Se apagan con el botón «Sonido».
let ctx, noise;
let on = localStorage.getItem('sonido') !== 'no';
const vary = (n) => n * (0.88 + Math.random() * 0.24);

function hiss(at, time, freq, q, gain, type = 'bandpass') {
  const src = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + at;
  src.buffer = noise; filter.type = type; filter.frequency.value = vary(freq); filter.Q.value = q;
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  src.connect(filter).connect(g).connect(ctx.destination); src.start(t, Math.random(), time);
}
function low(time, from, to, gain) {
  const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime;
  o.frequency.setValueAtTime(vary(from), t); o.frequency.exponentialRampToValueAtTime(to, t + time);
  g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + time);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + time);
}
const SOUNDS = {
  tick() { hiss(0, 0.02, 3300, 1.1, 0.1); low(0.035, 200, 120, 0.06); },
  stamp() { low(0.12, 150, 60, 0.35); hiss(0, 0.09, 420, 1.5, 0.4); hiss(0.16, 0.04, 2400, 0.8, 0.07); },
  paper() { for (let i = 0; i < 8; i++) hiss(i * 0.026 + Math.random() * 0.012, 0.04, 4600, 1.2, 0.05); hiss(0.02, 0.22, 3600, 0.4, 0.035, 'highpass'); },
  pen() { for (let i = 0; i < 16; i++) hiss(i * 0.017, 0.022, 2900 + Math.sin(i / 2.4) * 900, 2.4, 0.055); },
};
export function play(name) {
  if (!on) return;
  if (!ctx) {
    ctx = new AudioContext();
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume().then(() => SOUNDS[name]()); else SOUNDS[name]();
}
export function setupSound(button) {
  const sync = () => { button.setAttribute('aria-pressed', String(on)); button.textContent = on ? 'Sonido: sí' : 'Sonido: no'; };
  button.addEventListener('click', () => { on = !on; localStorage.setItem('sonido', on ? 'si' : 'no'); sync(); play('tick'); });
  sync();
}
