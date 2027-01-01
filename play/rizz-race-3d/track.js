// Centre line, height, zones. Curvature k > 0 turns left. n > 0 is the rider's right.
export const HALF = 3.7, FINISH = 2210, START = 130, SEA = 0;
export const clamp = (x, a, b) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const hash = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y), f = x - i, g = y - j, u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g); return lerp(lerp(hash(i, j), hash(i + 1, j), u), lerp(hash(i, j + 1), hash(i + 1, j + 1), u), v); }
export const fbm = (x, y) => noise(x, y) * .55 + noise(x * 2.1 + 7, y * 2.1) * .28 + noise(x * 4.3, y * 4.3 + 3) * .17;

// [length, curvature, grade]
const SEG = [
  [150, 0, .0], [120, 1 / 900, .004], [150, 0, .0], [130, -1 / 1050, .006], [90, 1 / 880, .03],
  [110, 0, .082], [60, -1 / 900, -.02], [140, -1 / 800, -.055], [150, 1 / 1100, -.03], [90, 0, -.022], [130, 0, -.012],
  [128, -1 / 70, -.004], [110, 0, .045], [112, 1 / 105, .035], [90, 0, .01],
  [100, 1 / 350, -.02], [100, -1 / 330, -.02], [70, 0, 0], [80, 1 / 500, .0], [560, 0, .0]];
const N = SEG.reduce((a, s) => a + s[0], 0);
const raw = new Float32Array(N + 1), rg = new Float32Array(N + 1);
{ let i = 0; for (const [l, k, g] of SEG) for (let j = 0; j < l; j++, i++) { raw[i] = k; rg[i] = g; } }
function blur(a, r) { let b = a; for (let p = 0; p < 3; p++) { const o = new Float32Array(a.length); let s = 0; for (let i = -r; i <= r; i++) s += b[clamp(i, 0, N)]; for (let i = 0; i <= N; i++) { o[i] = s / (2 * r + 1); s += b[clamp(i + r + 1, 0, N)] - b[clamp(i - r, 0, N)]; } b = o; } return b; }
export const K = blur(raw, 8), G = blur(rg, 14), LEN = N;
export const X = new Float32Array(N + 1), Y = new Float32Array(N + 1), Z = new Float32Array(N + 1), H = new Float32Array(N + 1);
{ let x = 0, y = 25, z = 0, h = 0; for (let i = 0; i <= N; i++) { X[i] = x; Y[i] = y; Z[i] = z; H[i] = h; x -= Math.sin(h); z -= Math.cos(h); y += G[i]; h += K[i]; } }
const at = (a, s) => { s = clamp(s, 0, N - .001); const i = s | 0; return a[i] + (a[i + 1] - a[i]) * (s - i); };
export const kAt = s => at(K, s), hAt = s => at(H, s), yAt = s => at(Y, s), gAt = s => at(G, s);

// zones, as [from, to, value] ramps
function ramp(list, r = 14) { const a = new Float32Array(N + 1); for (const [p, q, v] of list) for (let i = Math.max(0, p); i < Math.min(N, q); i++) a[i] = v; return blur(a, r); }
export const VILL = { L: ramp([[196, 520, 1], [1930, 2330, 1]], 3), R: ramp([[196, 520, 1], [1930, 2330, 1]], 3) };
export const CLIFF = ramp([[742, 1600, 1]], 9);                       // sea on the left
const BANK = { L: ramp([[0, 190, 1.2], [540, 720, 1.4], [1600, 1930, 1.6]]), R: ramp([[0, 190, 1.5], [560, 740, 2.2], [760, 1300, 4.2], [1300, 1440, 3.2], [1450, 1700, 2], [1700, 1930, 1.6]]) };
const HILL = { L: ramp([[0, 200, 5], [540, 700, 5], [1620, 1930, 8]], 25), R: ramp([[0, 200, 7], [560, 1300, 20], [1440, 1930, 8]], 25) };
export function prof(s, n) {                                          // height above the centre line
  const a = Math.abs(n), i = clamp(Math.round(s), 0, N), S = n < 0 ? 'L' : 'R', v = VILL[S][i], c = n < 0 ? CLIFF[i] : 0;
  let h = -.0035 * Math.min(a, HALF) ** 2;
  if (a <= HALF) return h;
  const verge = .06 * Math.min(a - HALF, 1.4) + BANK[S][i] * smooth(5.2, 11, a) + HILL[S][i] * smooth(9, 40, a) + (fbm(s * .13, n * .16) - .5) * smooth(5, 12, a) * 1.6;
  const pave = .13 + .004 * (a - HALF) + (fbm(s * .1, n * .1) - .4) * smooth(14, 30, a) * 3;
  h += lerp(verge * (1 - c) + c * .05 * (a - HALF), pave, v);
  if (c > .001) h -= c * smooth(7.6, 17 + 3 * noise(s * .05, 2), a) * (Y[i] + 7) + c * smooth(6, 9, a) * fbm(s * .3, n * .4) * .5;
  return h;
}
const mx = 1 / 26;                                                     // keeps the inside of tight bends from folding
export function nClamp(s, n) { const k = at(K, s), lim = Math.abs(k) > .002 ? .82 / Math.abs(k) : 1e9; return (n < 0) === (k > 0) ? Math.sign(n) * Math.min(Math.abs(n), lim) : n; }
export function place(s, n, up = 0, o = { x: 0, y: 0, z: 0 }) {
  const x = at(X, s), z = at(Z, s), h = at(H, s), sl = Math.min(0, s) * 1 || Math.max(0, s - N);
  o.x = x + Math.cos(h) * n - Math.sin(h) * sl; o.z = z - Math.sin(h) * n - Math.cos(h) * sl; o.y = at(Y, s) + up; o.h = h; return o;
}
// how far each side is rideable before you hit something
export function limits(s) { const i = clamp(s | 0, 0, N), v = VILL.L[i] > .5; return { L: v ? 5.75 : CLIFF[i] > .5 && s < 1440 ? 7.4 : 4.72, R: v ? 5.75 : 4.72, edge: CLIFF[i] > .5 && s < 1440 }; }
// fastest sensible speed at every metre: corner grip, then braking distance
export const VMAX = new Float32Array(N + 1);
{ const TOP = 77; for (let i = 0; i <= N; i++) VMAX[i] = Math.min(TOP, Math.sqrt(12.2 / Math.max(Math.abs(K[i]), 1e-5))); for (let i = N - 1; i >= 0; i--) VMAX[i] = Math.min(VMAX[i], Math.sqrt(VMAX[i + 1] ** 2 + 2 * 8.2)); }
