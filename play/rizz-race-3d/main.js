import * as THREE from './three.module.min.js';
import * as T from './track.js';
import { loadTextures, makeMaterials, loadModels, M, U, tex } from './mats.js';
import { buildWorld, updateChunks, chunks, crowdS, shade } from './world.js';
import { Rival, Cockpit, TEAM, ME } from './bikes.js';
import { Post } from './post.js';
import { Sound } from './audio.js';
const { clamp, lerp, smooth, place, prof, kAt, hAt, yAt, gAt, VMAX, HALF, limits, noise } = T;
const $ = id => document.getElementById(id), root = $('root'), Q = new URLSearchParams(location.search), touch = Q.has('touch') || matchMedia('(pointer:coarse)').matches;
const store = { get(k, d) { try { return localStorage.getItem('fl_' + k) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('fl_' + k, v); } catch { } } };

// ---------- renderer
const canvas = $('gl'), R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('film') });
R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = .92; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFShadowMap; R.autoClear = false;
const scene = new THREE.Scene(), inner = new THREE.Scene(), cam = new THREE.PerspectiveCamera(70, 2, .25, 5200), camIn = new THREE.PerspectiveCamera(70, 2, .03, 8), post = new Post(R), snd = new Sound();
scene.fog = new THREE.FogExp2(U.fogC.value, .00052);
const TOP = touch ? 1 : 2; let tier = +(Q.get('q') ?? (store.get('gfx', 'high') === 'low' ? 0 : TOP)), scale = 1, W = 1, H = 1, rot = false;
function resize() {
  ({ W, H, rot } = window.fitRoot()); if (Q.has('safe')) root.style.setProperty('--sl', Q.get('safe') + 'px');   // boot.js: always landscape, a portrait phone gets it turned
  const dpr = Math.min(devicePixelRatio || 1, [1, 1.5, 2][tier]) * scale; R.setPixelRatio(dpr); R.setSize(W, H, false); canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  post.size(Math.round(W * dpr), Math.round(H * dpr), [5, 7, 10][tier], [0, 2, 4][tier]);
  const a = W / H; for (const c of [cam, camIn]) { c.fov = a > 1.9 ? 60 : a > 1.6 ? 63 : 70; c.aspect = a; c.updateProjectionMatrix(); }
}
addEventListener('resize', resize);

// ---------- light and sky
const sunDir = new THREE.Vector3(), SAZ = .62, EL = .80; sunDir.set(Math.cos(EL) * Math.cos(SAZ), Math.sin(EL), Math.cos(EL) * Math.sin(SAZ)); U.sun.value.copy(sunDir);
const sun = new THREE.DirectionalLight(0xfff1dc, 3.6), sunIn = new THREE.DirectionalLight(0xfff1dc, 3.3); sun.castShadow = sunIn.castShadow = true; scene.add(sun, sun.target); inner.add(sunIn, sunIn.target);
{ const s = [1024, 2048, 2048][tier]; sun.shadow.mapSize.set(s, s); Object.assign(sun.shadow.camera, { left: -62, right: 62, top: 62, bottom: -62, near: 1, far: 260 }); sun.shadow.bias = -.0004; sun.shadow.normalBias = .05; sunIn.shadow.mapSize.set(1024, 1024); Object.assign(sunIn.shadow.camera, { left: -.62, right: .62, top: .62, bottom: -.62, near: .1, far: 6 }); sunIn.shadow.bias = -.0012; sunIn.shadow.normalBias = .003; }
const SKYU = .59497;
async function sky() {
  const du = SKYU - (SAZ / (2 * Math.PI) + .5);
  const m = new THREE.Mesh(new THREE.SphereGeometry(4600, 32, 20), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: { t: { value: tex.sky }, du: { value: du }, s: { value: sunDir }, f: { value: U.fogC.value } }, vertexShader: 'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader: `varying vec3 d;uniform sampler2D t;uniform float du;uniform vec3 s,f;void main(){vec3 n=normalize(d);float el=asin(clamp(n.y,-1.,1.));vec2 u=vec2(atan(n.z,n.x)/6.2831853+.5+du,1.-(.5-el/3.14159265)/.5298);u.y=clamp(u.y,.06,.999);vec3 c=textureGrad(t,u,vec2(.0003,0.),vec2(0.,.0003)).rgb;c=c*c*4.;float l=dot(c,vec3(.333));c=mix(vec3(l),c,1.32);c=c*vec3(.86,.96,1.10)*1.06;c=mix(c,f*1.28,exp(-max(n.y,0.)*13.)*.80);float g=max(dot(n,s),0.);c+=vec3(1.,.86,.62)*(pow(g,900.)*14.+pow(g,24.)*.16);gl_FragColor=vec4(c,1.);}` })); m.frustumCulled = false; m.renderOrder = -1; scene.add(m);
  // image light: the same sky, with ground painted below the horizon
  const im = new Image(); im.src = './env.png'; await im.decode(); const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const px = g.getImageData(0, 0, 256, 128).data, F = new Float32Array(256 * 128 * 4);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 256; x++) { const sx = (x + Math.round(du * 256) + 512) % 256, k = (y * 256 + sx) * 4, o = ((127 - y) * 256 + x) * 4, e = 90 - (y + .5) / 128 * 180; let r = (px[k] / 255) ** 2 * 4, gg = (px[k + 1] / 255) ** 2 * 4, b = (px[k + 2] / 255) ** 2 * 4; const th = 7 + 10 * noise(x * .11, 3) + 5 * noise(x * .4, 8); if (e < 0) { r = .20; gg = .20; b = .175; } else if (e < th) { r = .10; gg = .14; b = .055; } F[o] = r; F[o + 1] = gg; F[o + 2] = b; F[o + 3] = 1; }
  const t = new THREE.DataTexture(F, 256, 128, THREE.RGBAFormat, THREE.FloatType); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; const p = new THREE.PMREMGenerator(R), e = p.fromEquirectangular(t).texture; scene.environment = inner.environment = e; scene.environmentIntensity = 1.0; inner.environmentIntensity = 1.25;
}

// ---------- input
const key = {}, inp = { steer: 0, gas: 0, brake: 0 }, pads = new Map(); let padHold = {};
const KEYS = { KeyW: 'gas', ArrowUp: 'gas', KeyS: 'brake', ArrowDown: 'brake', Space: 'brake', KeyA: 'l', ArrowLeft: 'l', KeyD: 'r', ArrowRight: 'r', KeyQ: 'fl', KeyE: 'fr' };
addEventListener('keydown', e => { const k = KEYS[e.code]; if (k) { key[k] = 1; e.preventDefault(); } if (e.repeat) return; if (e.code === 'Enter' && (G.st === 'menu' || G.st === 'over')) begin(G.st === 'over' && G.practice); if (e.code === 'KeyB' && (G.st === 'menu' || G.st === 'over')) begin(true); if (e.code === 'KeyP' || e.code === 'Escape') pause(); if (e.code === 'KeyH') hud(); if (e.code === 'KeyM') mute(); });
addEventListener('keyup', e => { const k = KEYS[e.code]; if (k) key[k] = 0; }); addEventListener('blur', () => { for (const k in key) key[k] = 0; });
// left thumb: one wide pad, further from its middle = more lean. right thumb: gas and brake.
const pad = $('lean'); let leanId = null, leanX = 0;
const lx = e => { const r = pad.getBoundingClientRect(); return rot ? (e.clientY - r.top) / r.height * 2 - 1 : (e.clientX - r.left) / r.width * 2 - 1; };
const setLean = v => { leanX = clamp(v * 1.35, -1, 1); $('lL').classList.toggle('on', leanX < -.12); $('lR').classList.toggle('on', leanX > .12); $('knob').style.transform = `translateX(${leanX * 170}%)`; };
pad.addEventListener('pointerdown', e => { leanId = e.pointerId; try { pad.setPointerCapture(leanId); } catch { } setLean(lx(e)); e.preventDefault(); }); pad.addEventListener('pointermove', e => { if (e.pointerId === leanId) setLean(lx(e)); });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, e => { if (e.pointerId === leanId) { leanId = null; setLean(0); } });
for (const [id, k] of [['bGas', 'tg'], ['bBrake', 'tb']]) { const b = $(id); b.addEventListener('pointerdown', e => { key[k] = 1; b.classList.add('on'); try { b.setPointerCapture(e.pointerId); } catch { } e.preventDefault(); buzz(6); }); for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) b.addEventListener(t, () => { key[k] = 0; b.classList.remove('on'); }); }
document.addEventListener('contextmenu', e => e.preventDefault()); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
const buzz = n => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(n); } catch { } };
function readInput(dt) {
  let s = +(key.r || 0) - +(key.l || 0) + ((key.fr ? .42 : 0) - (key.fl ? .42 : 0)), g = key.gas || key.tg ? 1 : 0, b = key.brake || key.tb ? 1 : 0; if (leanId !== null) s = leanX;
  const gp = navigator.getGamepads?.()[0]; if (gp) { const x = gp.axes[0]; if (Math.abs(x) > .12) s = Math.sign(x) * (Math.abs(x) - .12) / .88; g = Math.max(g, gp.buttons[7]?.value || 0); b = Math.max(b, gp.buttons[6]?.value || 0); if (gp.buttons[0]?.pressed && !padHold.a && (G.st === 'menu' || G.st === 'over')) begin(false); padHold.a = gp.buttons[0]?.pressed; if (gp.buttons[9]?.pressed && !padHold.s) pause(); padHold.s = gp.buttons[9]?.pressed; }
  s = clamp(s, -1, 1); inp.steer += clamp(s - inp.steer, -dt * 6.5, dt * 6.5); inp.gas += clamp(g - inp.gas, -dt * 9, dt * 7); inp.brake += clamp(b - inp.brake, -dt * 9, dt * 8);
}

// ---------- game state
const G = { st: 'load', t: 0, time: 0, practice: false, cd: 0, pos: 4, shake: 0, over: 0, hud: true };
const P = { s: 60, n: 1.2, psi: 0, v: 45, lean: 0, lr: 0, wob: 0, gear: 4, rpm: .6, air: 0, bump: 0, scrape: 0 };
const riv = [], cock = {}; let me;
const GEARS = [0, 31, 43, 53, 62, 71, 82], bikeRpm = (v, o) => { while (o.gear < 6 && v > GEARS[o.gear] * .985) o.gear++; while (o.gear > 1 && v < GEARS[o.gear - 1] * .80) o.gear--; return clamp(v / GEARS[o.gear], .18, 1); };
function grid(practice) {
  const s0 = practice ? 1010 : 38; Object.assign(P, { s: s0, n: practice ? .8 : 1.35, psi: 0, v: practice ? 60 : 44, lean: 0, lr: 0, wob: 0, air: 0, bump: 0, scrape: 0, gear: 4 });
  const at = practice ? [[15, -1.0], [34, .9], [58, -.4]] : [[4.4, -1.35], [11.5, 1.75], [25, -.2]]; riv.forEach((r, i) => Object.assign(r, { s: s0 + at[i][0], n: at[i][1], v: P.v, lean: 0, line: at[i][1], psi: 0, gear: 4, fin: 0, skill: [.955, .985, 1.015][i], tick: i * 7 }));
}
function begin(practice) { snd.start(); G.practice = !!practice; grid(practice); G.st = 'count'; G.cd = 3.2; G.last = 9; G.time = 0; G.over = 0; G.shake = 0; G.crash = 0; ui(); buzz(8); }
function pause() { if (G.st === 'race' || G.st === 'count') { G.was = G.st; G.st = 'pause'; ui(); } else if (G.st === 'pause') { G.st = G.was; ui(); } }
function hud() { G.hud = !G.hud; root.classList.toggle('nohud', !G.hud); $('tHud').setAttribute('aria-pressed', G.hud); }
function gfx() { const low = tier > 0; tier = low ? 0 : TOP; scale = 1; store.set('gfx', low ? 'low' : 'high'); $('tGfx').textContent = low ? 'Graphics: Low' : 'Graphics: High'; resize(); }
function mute() { snd.set(!snd.on); $('tSnd').setAttribute('aria-pressed', snd.on); }
const fmt = t => { const m = Math.floor(t / 60), s = Math.floor(t % 60), k = Math.floor(t * 1000 % 1000); return [`${m}:${String(s).padStart(2, '0')}`, '.' + String(k).padStart(3, '0')]; };
const TIP = { wall: ['WALL', 'Ease off a little earlier and keep a metre off the stones.'], edge: ['OVER THE EDGE', 'Brake between the 150 and 100 boards, then lean right.'], contact: ['CONTACT', 'Pull out before you pass. Leave them a bike width.'] };
function crash(why) { if (G.st !== 'race') return; G.st = 'crash'; G.why = why; G.crash = 0; G.dir = why === 'edge' ? -1 : Math.abs(P.n) > 2.4 ? -Math.sign(P.n) : Math.sign(P.lean || P.n || 1); snd.one('hit', .9, .8); snd.one('skid', .5, .9); buzz([12, 40, 18]); ui(); }
function finish() { G.st = 'done'; G.over = 0; G.fin = G.time; const p = G.pos = 1 + riv.filter(r => r.fin || r.s > P.s).length; buzz(p === 1 ? [10, 50, 10, 50, 16] : 12); ui(); }
const order = () => [{ s: P.s, me: 1, t: ME }, ...riv].sort((a, b) => (b.fin && a.fin) ? a.fin - b.fin : b.s - a.s);
function results() {
  const won = G.st === 'done', b = +store.get('best', 0); $('rT').textContent = won ? (G.practice ? 'BEND CLEARED' : ['', 'RACE WON', 'SECOND', 'THIRD', 'FOURTH'][G.pos]) : TIP[G.why][0];
  let sub = won ? (G.practice ? `Out of the bend at ${Math.round(P.v * 3.6)} km/h.` : `${fmt(G.fin).join('')}`) : `${Math.max(0, Math.round(P.s - T.START))} m  /  ${TIP[G.why][1]}`; if (won && !G.practice) { if (!b || G.fin < b) { store.set('best', G.fin); sub += '  /  New best time'; } else sub += `  /  Best ${fmt(b).join('')}`; } $('rS').textContent = sub;
  const l = $('rL'); l.replaceChildren(); if (won && !G.practice) { const o = [{ t: ME, me: 1, x: G.fin }, ...riv.map(r => ({ t: r.t, x: r.fin || G.fin + (T.FINISH - r.s) / Math.max(30, r.v) }))].sort((a, b) => a.x - b.x); o.forEach((r, i) => { const e = document.createElement('li'); if (r.me) e.className = 'me'; const a = document.createElement('b'), n = document.createElement('i'), g = document.createElement('span'); a.textContent = i + 1; n.textContent = `${r.t.no}  ${r.t.name}`; n.style.setProperty('--c', r.t.col); g.textContent = i ? '+' + (r.x - o[0].x).toFixed(3) : fmt(r.x).join(''); e.append(a, n, g); l.append(e); }); }
}
function ui() { root.dataset.st = G.st; root.classList.toggle('prac', G.practice); if (G.st === 'over') results(); }

// ---------- riding
const g0 = 9.81; let coach = '';
function rideMe(dt, live) {
  const k = kAt(P.s), L = limits(P.s), gr = gAt(P.s + 6), gas = live ? inp.gas : .5, br = live ? inp.brake : 0, off = Math.abs(P.n) > HALF + .15;
  const vv = P.v, top = 79, slip = riv.some(r => r.s - P.s > 3 && r.s - P.s < 26 && Math.abs(r.n - P.n) < .9) ? 1.6 : 0; P.slip = slip;
  let a = live ? gas * (10.5 + slip) * (1 - (vv / (top + slip * 1.6)) ** 2.2) - br * (11.6 + vv * .02) - (1 - gas) * 1.9 - vv * vv * .00018 - gr * g0 * .55 : (44 - vv); if (off) a -= 5 + vv * .06; P.v = Math.max(live ? 9 : 0, vv + a * dt); P.acc = lerp(P.acc || 0, a, 1 - Math.exp(-dt * 7));
  // the bike follows gentle road curves by itself; real corners are yours
  const mxl = .99 * (off ? .6 : 1) * (1 - .18 * br), st = live ? inp.steer : 0, fol = Math.atan(P.v * P.v * -k / g0), help = clamp(fol, -.54, .54) * (1 - .35 * Math.abs(st)), fix = clamp(-P.psi * 4.2 - (Math.abs(st) < .1 ? clamp(P.n - clamp(P.n, -2.5, 2.5), -1, 1) * .3 : 0), -.35, .35) * (1 - Math.abs(st) * .85);
  const eg = Math.max(0, Math.abs(P.n + P.v * P.psi * .45) - 2.7), save = P.psi * P.n > -.02 ? -Math.sign(P.n) * Math.min(.42, eg * .26) * (st * P.n > 0 ? .55 : 1) : 0;
  const want = clamp(help + fix + (live ? save : 0) + st * (.50 + .42 * smooth(75, 35, P.v)) + (live ? 0 : fol - help), -mxl, mxl); P.lr += ((want - P.lean) * 46 - P.lr * 11.5) * dt; P.lean += P.lr * dt;   // lean > 0 = right
  const lat = g0 * Math.tan(clamp(P.lean, -1.05, 1.05)); P.psi += (lat / Math.max(P.v, 12) + k * P.v) * dt; P.psi = clamp(P.psi, -.6, .6); P.wob *= Math.exp(-dt * 3);
  const vn = P.v * Math.sin(P.psi) + P.bump; P.bump *= Math.exp(-dt * 4); P.n += vn * dt; P.s += P.v * Math.cos(P.psi) / Math.max(.35, 1 + k * P.n * -1 * -1) * dt; P.vn = vn;
  // crest: goes light
  const drop = gAt(P.s + 3) - gAt(P.s - 3), li = clamp(-drop / 6 * P.v * P.v / g0, 0, 1.3); P.air = lerp(P.air, li, 1 - Math.exp(-dt * 8));
  if (live) {
    if (L.edge && P.n < -L.L) return crash('edge'); const lim = P.n > 0 ? L.R : L.L;
    if (Math.abs(P.n) > lim - .32) { const into = vn * Math.sign(P.n); if (into > 6.2 || (into > 4.4 && P.v > 64)) return crash('wall'); P.n = Math.sign(P.n) * (lim - .32); P.psi *= -.25; P.bump = -Math.sign(P.n) * (1 + into * .35); P.v *= .95; G.shake = Math.max(G.shake, .8); if (P.scrape <= 0) { snd.one('hit', .35, 1.5); buzz(14); } P.scrape = .3; } P.scrape -= dt;
    if (off) { G.shake = Math.max(G.shake, .35 * clamp(P.v / 50, 0, 1)); }
    for (const r of riv) { const ds = r.s - P.s, dn = r.n - P.n; if (Math.abs(ds) < 1.95 && Math.abs(dn) < .66) { const cl = ds > 0 ? P.v - r.v : r.v - P.v; if (ds > .9 && cl > 6.5 && Math.abs(dn) < .5) return crash('contact'); const d = Math.sign(dn) || 1; if (P.scrape <= 0) { snd.one('hit', .3, 1.7); buzz(12); } P.scrape = .4; P.bump -= d * 1.5; r.bump = (r.bump || 0) + d * 1.6; if (ds > .9) { P.v = Math.min(P.v, r.v - 1); } else if (ds < -.9) r.v = Math.min(r.v, P.v - 1); P.wob = .5; G.shake = Math.max(G.shake, .6); } }
  }
  if (live && br > .85 && P.v > 22 && Math.abs(P.lean) > .35 && !P.sk) { P.sk = 1; snd.one('skid', .22, 1.25); } if (br < .2) P.sk = 0;
  const og = P.gear; P.rpm = lerp(P.rpm, bikeRpm(P.v, P), 1 - Math.exp(-dt * 14)); if (og !== P.gear) P.shift = 1; P.shift = Math.max(0, (P.shift || 0) - dt * 7);
}
function rideRival(r, i, dt, live) {
  r.tick += dt; const ds = r.s - P.s, look = VMAX[clamp(Math.round(r.s + 2), 0, T.LEN)]; let sk = r.skill; if (live && !G.practice) sk *= 1 + clamp(-ds * .0016, -.10, .055); let tv = live ? Math.min(look, 76.5) * sk : 44; if (r.fin) tv = Math.min(tv, 52);
  r.v += clamp(tv - r.v, -11 * dt, 7.4 * dt); const k = kAt(r.s), ka = kAt(r.s + 45); let ln = r.line; if (live) { ln = clamp(-ka * 260, -2.3, 2.3) * .0 + (Math.abs(k) > .003 ? -Math.sign(k) * -1 * -2.1 : Math.abs(ka) > .004 ? Math.sign(ka) * 2.0 : r.line * .8 + Math.sin(r.tick * .31 + i * 2) * .5); }
  for (const q of [...riv, P]) { if (q === r) continue; const d = q.s - r.s, e = q.n - ln; if (d > -3.5 && d < (q === P ? 9 : 14) && Math.abs(q.n - r.n) < 1.5 && Math.abs(e) < 1.35) { ln = q.n + (q.n > 0 ? -1.55 : 1.55); if (d > 1 && d < 7 && Math.abs(q.n - r.n) < .8) r.v = Math.min(r.v, q.v + 1); } }
  ln = clamp(ln, -2.9, 2.9); const on = r.n; r.n += clamp((ln - r.n) * 1.5, -3.2, 3.2) * dt + (r.bump || 0) * dt; r.bump = (r.bump || 0) * Math.exp(-dt * 4); const vn = (r.n - on) / Math.max(dt, .001); r.vn = lerp(r.vn || 0, vn, 1 - Math.exp(-dt * 5)); const an = (r.vn - (r.ov || 0)) / Math.max(dt, .001); r.ov = r.vn;
  const wl = clamp(Math.atan((-k * r.v * r.v + clamp(an, -5, 5)) / g0) + r.vn * .06, -.98, .98); r.lean = lerp(r.lean, wl, 1 - Math.exp(-dt * 5.5)); r.psi = Math.atan2(r.vn, r.v); r.s += r.v * dt / Math.max(.4, 1 + k * r.n); r.rpm = bikeRpm(r.v, r); r.acc = tv - r.v; if (!r.fin && r.s >= T.FINISH && live) r.fin = G.time;
}

// ---------- cameras
const o3 = { x: 0, y: 0, z: 0 }, m4 = new THREE.Matrix4(), ghost = new THREE.Matrix4(), eul = new THREE.Euler(0, 0, 0, 'YXZ'), qt = new THREE.Quaternion(), rel = new THREE.Object3D(), look = { yaw: 0, y: 0, dive: 0, roll: 0 };
function camAt(s, n, psi, lean, extra, out) { const p = place(s, n, prof(s, clamp(n, -HALF, HALF)), o3), h = p.h - psi, ly = extra.yaw || 0; eul.set(Math.atan(gAt(s + 4)) * .85 + extra.pitch, h + ly, -lean * extra.kr + extra.roll); qt.setFromEuler(eul); const hx = Math.sin(lean) * 1.30 * .62 + extra.hx, hy = 1.36 - (1 - Math.cos(lean)) * .72 + extra.y; out.compose(new THREE.Vector3(p.x + Math.cos(h) * hx, p.y + hy, p.z - Math.sin(h) * hx), qt, new THREE.Vector3(1, 1, 1)); return out; }
function cameras(dt) {
  const t = G.t, sp = clamp(P.v / 78, 0, 1), sh = G.shake, wide = W / H; G.shake = Math.max(0, sh - dt * 1.6); look.yaw = lerp(look.yaw, clamp(hAt(P.s + 14 + P.v * .55) - hAt(P.s), -.42, .42) * .62 + P.psi * .45, 1 - Math.exp(-dt * 5)); look.dive = lerp(look.dive, clamp(P.acc || 0, -12, 10), 1 - Math.exp(-dt * 6));
  const nz = (a, b) => (noise(t * a, b) - .5) * 2, bz = .0016 + sp * sp * .0042 + sh * .02; let y = nz(17, 1) * bz * 1.4 + P.air * .05, pit = nz(13, 5) * bz * .8 + look.dive * .0022, rl = nz(9, 9) * bz * .9, hx = 0, kr = .60;
  if (G.st === 'crash' || (G.st === 'over' && G.why && !G.fin)) { const c = smooth(0, .75, G.crash), d = G.dir || 1; y -= c * .95; rl -= d * c * 1.15; pit += c * .10 + Math.sin(G.crash * 16) * .05 * Math.exp(-G.crash * 3); hx += d * c * .6; }
  const down = wide > 1.9 ? -.225 : wide > 1.6 ? -.22 : -.22, ex = { pitch: down + pit, yaw: look.yaw, roll: rl, hx, y, kr };
  camAt(P.s, P.n, P.psi, P.lean, ex, cam.matrixWorld); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); cam.matrixWorld.decompose(cam.position, cam.quaternion, cam.scale); cam.matrixAutoUpdate = false; cam.matrix.copy(cam.matrixWorld); cam.matrixWorldNeedsUpdate = false;
  // one shutter ago (1/42 s), for the blur
  const sv = G.st === 'menu' ? 46 : G.st === 'over' || G.st === 'pause' ? 0 : P.v, ds = sv * .024; camAt(P.s - ds, P.n - Math.sin(P.psi) * ds, P.psi, P.lean - P.lr * .012, ex, ghost).invert(); post.mat.uniforms.amt.value = 1;
  // cockpit hangs off the camera
  const l = P.lean, w = P.wob * Math.sin(t * 34) * .05; rel.position.set(-Math.sin(l) * .115 + nz(21, 3) * bz * .35, (wide > 1.9 ? -1.372 : -1.395) + Math.abs(l) * .035 - P.air * .035 + nz(23, 7) * bz * .4 - look.dive * .0008, (wide > 1.9 ? .012 : -.03) - look.dive * .0016); rel.rotation.set(-down * 2.04 + look.dive * .0018 + P.air * .02, -look.yaw * .55 + l * .05, -l * .36 + w, 'ZYX');
  // rotate about the eye, not the ground
  rel.updateMatrix(); const piv = new THREE.Matrix4().makeRotationFromEuler(rel.rotation), pos = rel.position.clone(); m4.copy(piv).setPosition(0, 0, 0); m4.multiply(new THREE.Matrix4().makeTranslation(pos.x, pos.y, pos.z)); me.g.matrixAutoUpdate = false; me.g.matrix.copy(cam.matrixWorld).multiply(m4); me.g.matrixWorldNeedsUpdate = true;
  camIn.matrixAutoUpdate = false; camIn.matrix.copy(cam.matrixWorld); camIn.matrixWorld.copy(cam.matrixWorld); camIn.matrixWorldInverse.copy(cam.matrixWorldInverse); camIn.position.copy(cam.position); camIn.quaternion.copy(cam.quaternion);
  // sun shadow box ahead of us, snapped to its own texels
  const f = place(clamp(P.s + 44, 0, T.LEN), 0, 0, {}), tx = 124 / sun.shadow.mapSize.x, S = new THREE.Vector3(f.x, f.y, f.z), z = sunDir, x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), yv = new THREE.Vector3().crossVectors(z, x); const a = Math.round(S.dot(x) / tx) * tx, b = Math.round(S.dot(yv) / tx) * tx, c = S.dot(z); S.set(0, 0, 0).addScaledVector(x, a).addScaledVector(yv, b).addScaledVector(z, c); sun.target.position.copy(S); sun.position.copy(S).addScaledVector(z, 130); sun.target.updateMatrixWorld(); sun.updateMatrixWorld();
  const cp = new THREE.Vector3(0, .98, -.40).applyMatrix4(me.g.matrix); sunIn.target.position.copy(cp); sunIn.position.copy(cp).addScaledVector(sunDir, 3); sunIn.target.updateMatrixWorld(); sunIn.updateMatrixWorld();
  // light flickers through the trees
  const sd = shade[clamp(P.s | 0, 0, T.LEN)], dap = noise(P.s * .42, P.n * .5) * .65 + noise(P.s * 1.7, 4) * .35, vis = 1 - sd * smooth(.36, .56, dap) * .92; cock.vis = lerp(cock.vis ?? 1, vis, 1 - Math.exp(-dt * 30)); sunIn.intensity = 3.3 * cock.vis; me.scr.material.uniforms.k.value = cock.vis; me.scr.material.uniforms.sun.value.copy(sunDir);
}
function poseRivals(dt) { riv.forEach(r => { const p = place(r.s, r.n, prof(r.s, clamp(r.n, -HALF, HALF)), {}); r.pose(p, p.h - r.psi, Math.atan(gAt(r.s)) + clamp(r.acc || 0, -8, 6) * .0035, -r.lean, dt, r.v, Math.abs(r.s - P.s) > (tier > 1 ? 34 : 20)); r.g.visible = r.s > P.s - 6 && r.s < P.s + 700; }); }

// ---------- hud
const T_ = (id, v) => { const e = $(id); if (e.textContent !== v) e.textContent = v; };
function drawHud() {
  const o = order(), i = o.findIndex(r => r.me); if (G.st === 'race') G.pos = i + 1; T_('pos', String(G.pos)); const a = o[i - 1], b = o[i + 1], x = a || b; if (x) { T_('who', `${x.t.no} ${x.t.name} ${a ? 'ahead' : 'behind'}`); T_('gap', (Math.abs(x.s - P.s) / Math.max(12, P.v)).toFixed(3)); $('who').style.setProperty('--c', x.t.col); }
  const [m, k] = fmt(G.st === 'done' || G.st === 'over' ? G.fin || G.time : G.time); T_('tm', m); T_('tk', k); const L = T.FINISH - T.START; $('meP').style.left = clamp((P.s - T.START) / L, 0, 1) * 100 + '%'; riv.forEach((r, j) => { $('rp' + j).style.left = clamp((r.s - T.START) / L, 0, 1) * 100 + '%'; });
  for (const [id, sg] of [['nearL', -1], ['nearR', 1]]) $(id).classList.toggle('on', G.st === 'race' && riv.some(r => r.s - P.s < 1.2 && r.s - P.s > -9 && (r.n - P.n) * sg > .3));
  let c = ''; if (G.st === 'race') { const v = VMAX[clamp(Math.round(P.s + 8), 0, T.LEN)]; if (P.v > v + 5) c = 'BRAKE'; else if (P.slip && (G.sl = (G.sl || 0) + 1) < 60) c = 'SLIPSTREAM'; if (!P.slip) G.sl = 0; } if (c !== coach) { coach = c; $('coach').textContent = c; $('coach').className = c ? 'on ' + c.toLowerCase() : ''; }
}
// ---------- loop
function step(dt) {
  G.t += dt; U.time.value = G.t; readInput(dt); const st = G.st;
  if (st === 'menu') { P.s += 2.2 * dt; if (P.s > 78) grid(false); riv.forEach((r, i) => { r.s = P.s + [4.4, 11.5, 25][i]; r.n = [-1.35, 1.7, -.2][i]; r.v = 44; }); P.v = 60.3; P.rpm = .8; P.gear = 5; P.lean = Math.sin(G.t * .5) * .02; }
  else if (st === 'count') { G.cd -= dt; const n = Math.ceil(G.cd - .2); if (n !== G.last && n > 0 && n < 4) { G.last = n; $('num').textContent = n; $('num').classList.remove('pop'); void $('num').offsetWidth; $('num').classList.add('pop'); $('lights').dataset.n = 4 - n; snd.one('beep', .5, 1); buzz(6); } rideMe(dt, false); P.n = lerp(P.n, G.practice ? .8 : 1.35, .1); riv.forEach((r, i) => rideRival(r, i, dt, false)); if (G.cd <= .2) { G.st = 'race'; G.go = 1.1; $('num').textContent = 'GO'; $('num').classList.remove('pop'); void $('num').offsetWidth; $('num').classList.add('pop'); $('lights').dataset.n = 'go'; snd.one('beep', .6, 1.6); buzz(14); ui(); } }
  else if (st === 'race') { G.time += dt; G.go -= dt; root.classList.toggle('green', G.go > 0); rideMe(dt, true); riv.forEach((r, i) => rideRival(r, i, dt, true)); if (G.st === 'race' && P.s >= (G.practice ? 1540 : T.FINISH)) finish(); }
  else if (st === 'crash') { const d = dt * lerp(.30, .8, smooth(0, 1.2, G.crash)); G.crash += dt; P.v = Math.max(0, P.v - 26 * d); P.s += P.v * d; if (G.why === 'edge') P.n -= 5 * d * Math.exp(-G.crash); else { P.n += (P.vn || 0) * d * .35 * Math.exp(-G.crash * 3); P.n = clamp(P.n, -3.9, 3.9); } G.shake = Math.max(0, .9 - G.crash); riv.forEach((r, i) => rideRival(r, i, d, true)); if (G.crash > 1.5) { G.fin = 0; G.st = 'over'; ui(); } }
  else if (st === 'done') { G.over += dt; G.time += dt; inp.gas = 0; inp.brake = 0; inp.steer = 0; P.v = Math.max(26, P.v - 9 * dt); const v = P.v; rideMe(dt, false); P.v = v; P.n = lerp(P.n, clamp(P.n, -2, 2), dt); riv.forEach((r, i) => rideRival(r, i, dt, true)); if (G.over > 1.7) { G.st = 'done'; G.time = G.fin; results(); G.st = 'over'; root.dataset.st = 'over'; root.classList.toggle('win', G.pos === 1 && !G.practice); } }
  if (st !== 'over' && st !== 'done') root.classList.remove('win');
}
function draw(dt) {
  poseRivals(dt); cameras(dt); updateChunks(P.s, [520, 760, 1100][tier]); for (const c of chunks) if (c.g.visible && c.s0 < P.s + 190) for (const m of c.g.children) if (m.userData.crowd) { const J = m.userData.jump; for (let i = 0; i < J.length; i++) { m4.copy(J[i]); m4.elements[13] += Math.abs(Math.sin(G.t * (5 + i % 4) + i * 1.7)) * .11 * (i % 3 ? 1 : 0); m.setMatrixAt(i, m4); } m.instanceMatrix.needsUpdate = true; }
  me.dash(P.v, P.gear, clamp(P.rpm - (P.shift || 0) * .25, .1, 1), G.pos, G.t); post.mat.uniforms.tm.value = G.t % 7; post.mat.uniforms.hit.value = lerp(post.mat.uniforms.hit.value, G.st === 'crash' || (G.st === 'over' && !G.fin) ? 1 : 0, .1);
  const sm = R.shadowMap, odd = tier < 1 && (fno++ & 1); sm.autoUpdate = tier > 0; sm.needsUpdate = !odd; R.clear(); post.render(scene, cam, ghost); R.clearDepth(); sm.needsUpdate = !!odd || tier > 0; R.render(inner, camIn); if (G.st !== 'menu') drawHud();
  const near = Math.min(...crowdS.map(s => Math.abs(s - P.s))), live = G.st === 'race' || G.st === 'count' ? 1 : G.st === 'done' ? .7 : G.st === 'crash' ? .4 : 0; snd.frame({ rpm: clamp(P.rpm - (P.shift || 0) * .22, .1, 1), thr: G.st === 'count' ? .5 : inp.gas, v: P.v, crowd: live ? Math.exp(-near / 26) * .9 * (G.st === 'crash' ? Math.max(0, 1 - G.crash) : 1) + (G.st === 'done' ? .5 : 0) : 0, quiet: !live, live, rivals: riv.map(r => ({ d: Math.hypot(r.s - P.s, r.n - P.n), x: r.n - P.n, dv: r.s > P.s ? r.v - P.v : P.v - r.v, rpm: r.rpm || .7 })) });
}
let fno = 0, lt = 0, acc = 0, fr = 0, ft = 0;
function loop(t) { requestAnimationFrame(loop); const dt = Math.min(.05, (t - lt) / 1000 || .016); lt = t; if (G.st === 'load' || document.hidden) return; if (G.st !== 'pause') { const n = Math.ceil(dt / .0085); for (let i = 0; i < n; i++) step(dt / n); } draw(G.st === 'pause' ? 0 : dt);
  // hold the frame rate by trading resolution, then quality
  ft += dt; if (++fr >= 50) { const f = fr / ft; fr = ft = 0; if (f < 43 && scale > .55) { scale = Math.max(.55, scale * (f < 30 ? .78 : .9)); if (scale < .7 && tier > 0) { tier--; scale = .85; } resize(); } else if (f > 57.5 && scale < 1) { scale = Math.min(1, scale * 1.04); if (G.st === 'menu' || G.st === 'over') resize(); } } }

// ---------- start up
let done = 0; const total = 18 + 6 + 1 + 9, bar = () => { done++; const p = Math.min(100, Math.round(done / total * 100)); $('pc').textContent = p; $('road').style.setProperty('--p', p / 100); };
const TIPS = ['Tuck in behind a rider to catch the slipstream', 'Brake first, then lean', 'The sea does not have a run-off', 'Lift for the crest, the front goes light', 'Pass on the straights, not in the walls']; let ti = 0; $('tip').textContent = TIPS[0]; const tipI = setInterval(() => { ti = (ti + 1) % TIPS.length; $('tip').textContent = TIPS[ti]; }, 2200);
const breathe = () => { bar(); return new Promise(r => setTimeout(r, 0)); };
(async () => {
  resize(); await Promise.all([document.fonts.load('italic 800 40px "Barlow Condensed"'), document.fonts.load('italic 800 40px Kanit')]).catch(() => { }); const [models] = await Promise.all([loadModels().then(m => (bar(), m)), loadTextures(R, bar), snd.load(bar)]);
  makeMaterials(); await sky(); await buildWorld(scene, models, breathe, tier); me = new Cockpit(models); inner.add(me.g); TEAM.forEach(t => { const r = new Rival(models, t); riv.push(r); scene.add(r.g); }); grid(false); await breathe();
  if (Q.has('film')) { G.st = 'menu'; ui(); clearInterval(tipI); window.FL = { G, P, riv, inp, key, step, draw, begin, grid, ui, R, scene, resize, T, cam, post, Rival, ME, models, THREE, updateChunks, sun, sunDir, set tier(v) { tier = v; } }; $('load').remove(); draw(.016); document.title = 'ready'; return; }
  updateChunks(P.s); R.compile(scene, cam); draw(.016); await breathe(); const least = rot ? 6900 : 3600, left = least - (performance.now() - window.bootAt); if (left > 0) await new Promise(r => setTimeout(r, left)); G.st = 'menu'; ui(); clearInterval(tipI); $('load').classList.add('out'); setTimeout(() => $('load').remove(), 700); requestAnimationFrame(loop);
})().catch(e => { console.error(e); $('tip').textContent = 'Could not start 3D on this device: ' + e.message; });
$('bGo').onclick = () => begin(false); $('bPr').onclick = () => begin(true); $('rGo').onclick = () => begin(G.practice); $('rPr').onclick = () => begin(!G.practice); $('bP').onclick = pause; $('pGo').onclick = pause; $('pRe').onclick = () => begin(G.practice); $('tHud').onclick = hud; $('tSnd').onclick = mute; $('tGfx').onclick = gfx; if (tier === 0) $('tGfx').textContent = 'Graphics: Low';
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (G.st === 'race' || G.st === 'count') pause(); snd.c?.suspend(); } else snd.c?.resume(); });
