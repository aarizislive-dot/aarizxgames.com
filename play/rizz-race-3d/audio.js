// Everything here is a recording: one motorbike loop, wind, crowd, tyre, barrier hit, pips.
export class Sound {
  constructor() { this.on = true; this.b = {}; this.files = { engine: 'engine.wav', wind: 'wind.mp3', crowd: 'crowd.mp3', skid: 'skid.mp3', hit: 'hit.mp3', beep: 'beep.mp3' }; }
  async load(step) { this.raw = {}; await Promise.all(Object.entries(this.files).map(async ([k, f]) => { try { this.raw[k] = await (await fetch('./' + f)).arrayBuffer(); } catch { } step(); })); }
  async start() {
    if (this.c) { this.c.resume(); return; } const c = this.c = new (window.AudioContext || window.webkitAudioContext)(); c.resume();
    this.out = c.createGain(); this.out.gain.value = this.on ? .85 : 0; const cp = c.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; this.out.connect(cp).connect(c.destination);
    await Promise.all(Object.entries(this.raw || {}).map(async ([k, r]) => { try { this.b[k] = await c.decodeAudioData(r); } catch { } }));
    const loop = (k, rate = 1, dest = this.out) => { if (!this.b[k]) return null; const s = c.createBufferSource(), g = c.createGain(); s.buffer = this.b[k]; s.loop = true; s.playbackRate.value = rate; g.gain.value = 0; s.connect(g).connect(dest); s.start(0, Math.random() * s.buffer.duration); return { s, g }; };
    this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 3000; const ps = c.createBiquadFilter(); ps.type = 'peaking'; ps.frequency.value = 900; ps.gain.value = 5; ps.Q.value = .8; this.lp.connect(ps).connect(this.out);
    this.e = [loop('engine', 1, this.lp), loop('engine', 1, this.lp), loop('engine', 1, this.lp)]; this.w = loop('wind', 1.5); this.cr = loop('crowd', 1);
    this.rv = [0, 1, 2].map(() => { const p = c.createStereoPanner ? c.createStereoPanner() : c.createGain(); p.connect(this.out); const l = loop('engine', 2, p); return l && { ...l, p }; }); this.ready = true;
  }
  set(on) { this.on = on; if (this.out) this.out.gain.setTargetAtTime(on ? .85 : 0, this.c.currentTime, .05); }
  one(k, v = 1, r = 1) { if (!this.ready || !this.b[k]) return; const s = this.c.createBufferSource(), g = this.c.createGain(); s.buffer = this.b[k]; s.playbackRate.value = r; g.gain.value = v; s.connect(g).connect(this.out); s.start(); }
  frame(o) {                                             // o: rpm 0..1, thr, v, crowd, rivals[{d,x,dv,rpm}], live
    if (!this.ready) return; const t = this.c.currentTime, S = (p, v, k = .04) => p.setTargetAtTime(v, t, k), r = 1.15 + o.rpm * 2.55, L = o.live;
    const [a, b, c] = this.e; if (a) { S(a.s.playbackRate, r); S(b.s.playbackRate, r * 1.008 * .5); S(c.s.playbackRate, r * 1.5 * .996); S(a.g.gain, L * (.20 + .22 * o.thr)); S(b.g.gain, L * (.26 + .14 * o.thr)); S(c.g.gain, L * (.02 + .12 * o.thr * o.rpm)); S(this.lp.frequency, 900 + 5200 * o.thr * (.4 + o.rpm * .6) + 900 * o.rpm, .06); }
    if (this.w) { const q = Math.min(1, o.v / 78); S(this.w.g.gain, L * q * q * .62, .1); S(this.w.s.playbackRate, .9 + q * 1.1, .1); } if (this.cr) S(this.cr.g.gain, o.crowd * .75, o.quiet ? .45 : .12);
    this.rv.forEach((l, i) => { if (!l) return; const x = o.rivals[i], g = x ? L * .55 / (1 + (x.d / 5.5) ** 2) : 0; S(l.g.gain, g, .05); if (x) { S(l.s.playbackRate, (1.2 + x.rpm * 2.4) * (1 - x.dv / 340), .05); if (l.p.pan) S(l.p.pan, Math.max(-1, Math.min(1, x.x * .6)), .05); } });
  }
}
