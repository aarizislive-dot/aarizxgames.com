import * as THREE from './three.module.min.js';
import { palMat } from './mats.js';
const BASE = { plastic: '#15161a', rubber: '#0e0e10', steel: '#b9bdc4', gold: '#c8892b', anod: '#1c62d8', leather: '#111114', amber: '#b98544', satin: '#3b3e44', lens: '#04060a', red: '#e0231a', stitch: '#cfc6b2' };
const pal = (main, second, dark, suit, suit2) => [main, second, dark, BASE.plastic, BASE.rubber, BASE.steel, BASE.gold, BASE.anod, BASE.leather, suit, suit2, BASE.amber, BASE.satin, BASE.lens, BASE.red, BASE.stitch];
export const TEAM = [
  { no: '71', name: 'COBALT', col: '#1c5cff', pal: pal('#0b3fd0', '#f1f3f5', '#0a0c12', '#0b3fd0', '#eef0f2') },
  { no: '19', name: 'HORNET', col: '#ffc400', pal: pal('#f2b400', '#101114', '#0c0c0e', '#f0b000', '#141518') },
  { no: '5', name: 'JADE', col: '#19c98b', pal: pal('#07906a', '#f3f4f0', '#0b1210', '#0a8f6b', '#f0f1ec') }];
export const ME = { no: '18', name: 'YOU', col: '#ff3a24', pal: pal('#c80f12', '#f3f3ef', '#0a0b0e', '#c21214', '#efeee8') };
function decal(t) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 205; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = t.pal[9]; g.beginPath(); g.roundRect(20, 4, 216, 197, 30); g.fill(); g.fillStyle = t.pal[10]; g.font = 'italic 800 190px "Barlow Condensed",sans-serif'; g.fillText(t.no, 122, 112);
  const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x;
}
function plate(t) { const c = document.createElement('canvas'); c.width = 128; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#f5f5f2'; g.fillRect(0, 0, 128, 96); g.fillStyle = '#111'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = 'italic 800 92px "Barlow Condensed",sans-serif'; g.fillText(t.no, 62, 54); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return x; }
export class Rival {
  constructor(m, t) {
    this.t = t; const g = this.g = new THREE.Group(); this.roll = new THREE.Group(); g.add(this.roll);
    const bm = palMat(t.pal, { coat: true, mask: true }), rm = palMat(t.pal, { coat: true, mask: true, leather: true, leatherScale: 5, leatherAmt: .35, decal: decal(t) });
    const add = (geo, mat, p = this.roll) => { const q = new THREE.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; p.add(q); return q; };
    this.rider = new THREE.Group(); this.roll.add(this.rider); const ghost = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
    this.hi = [add(m.bike, bm), add(m.rider, rm, this.rider)]; this.lo = [add(m.bikeL, bm), add(m.riderL, rm, this.rider)]; const cast = [add(m.bikeL, ghost), add(m.riderL, ghost, this.rider)]; for (const q of [...this.hi, ...this.lo]) q.castShadow = false; for (const q of cast) q.receiveShadow = false;
    this.wf = add(m.wheelF, bm); this.wr = add(m.wheelR, bm); this.wf.position.set(0, .302, -.735); this.wr.position.set(0, .325, .70); this.wr.rotation.order = this.wf.rotation.order = 'YXZ';
    const mm = (o) => { const q = new THREE.MeshStandardMaterial(o); q.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=0.;'); }; return q; };
    const pl = add(new THREE.PlaneGeometry(.17, .125), mm({ map: plate(t), roughness: .4 })); pl.position.set(0, .985, .868); pl.rotation.x = -.42; pl.castShadow = false;
    const sc = add(m.screenR, mm({ color: 0x0a0d12, roughness: .06, metalness: .4, side: THREE.DoubleSide })); sc.castShadow = false;
  }
  pose(p, h, pitch, lean, dt, v, far) {
    this.hi.forEach(q => q.visible = !far); this.lo.forEach(q => q.visible = far);
    this.g.position.set(p.x, p.y, p.z); this.g.rotation.set(0, h, 0); this.roll.rotation.set(pitch, 0, lean, 'XZY');
    const k = lean / .9; this.rider.position.set(-k * .10, -Math.abs(k) * .03, 0); this.rider.rotation.z = k * .13; this.wf.rotation.x -= v / .302 * dt; this.wr.rotation.x -= v / .325 * dt;
  }
}
// ---------- first person cockpit
export class Cockpit {
  constructor(m) {
    const g = this.g = new THREE.Group(), add = (geo, mat) => { const q = new THREE.Mesh(geo, mat); q.castShadow = q.receiveShadow = true; g.add(q); q.frustumCulled = false; return q; };
    const main = palMat(ME.pal, { coat: true }), arms = palMat(ME.pal, { leather: true, leatherScale: 9, leatherAmt: .75 });
    add(m.cockpit, main); this.aR = add(m.armR, arms); this.aL = add(m.armL, arms);
    const rim = add(m.rim, new THREE.MeshStandardMaterial({ color: 0xaeb9c6, roughness: .12, metalness: .3, transparent: true, opacity: .75 })); rim.castShadow = false; rim.renderOrder = 6;
    this.scr = add(m.screen, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { sun: { value: new THREE.Vector3(.4, .7, -.5) }, k: { value: 1 } },
      vertexShader: 'varying vec3 n,p,o;void main(){n=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);p=w.xyz;o=position;gl_Position=projectionMatrix*viewMatrix*w;}',
      fragmentShader: `varying vec3 n,p,o;uniform vec3 sun;uniform float k;float h(vec2 q){return fract(sin(dot(q,vec2(12.98,78.23)))*43758.5);}
      void main(){vec3 V=normalize(cameraPosition-p),N=normalize(n);if(dot(N,V)<0.)N=-N;float f=pow(1.-clamp(dot(N,V),0.,1.),2.6);vec3 r=reflect(-V,N);float s=pow(max(dot(r,sun),0.),50.)*k;vec3 c=mix(vec3(.42,.56,.72),vec3(.80,.88,.96),clamp(r.y,0.,1.));
      vec2 q=vec2(o.x*46.,o.y*46.),id=floor(q);float rn=h(id),bug=step(.965,rn)*smoothstep(.20*fract(rn*91.)+.05,.02,length(fract(q)-.5+(vec2(h(id+3.),h(id+9.))-.5)*.5));
      float a=.05+f*.42;vec3 col=c*(.55+.45*k);col=mix(col,vec3(.62,.58,.40),bug*.8);gl_FragColor=vec4(col+s*1.4,clamp(a+s*.6+bug*.45,0.,.85));
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }` })); this.scr.castShadow = false; this.scr.renderOrder = 5;
    const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g: c.getContext('2d'), t }; };
    { const n = cv(1024, 344), c = n.g; let z = 340; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#fff'; do { c.font = `italic 800 ${z}px "Barlow Condensed",sans-serif`; z -= 4; } while (c.measureText('AARIZXVIII').width > 1000); c.setTransform(1, 0, 0, 1.3, 0, 0); c.fillText('AARIZXVIII', 506, 344 / 1.3 / 2 + 10); n.t.needsUpdate = true; n.t.anisotropy = 8;
      const q = add(m.tag, new THREE.MeshPhysicalMaterial({ map: n.t, transparent: true, roughness: .3, clearcoat: 1, clearcoatRoughness: .05, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); q.castShadow = false; q.renderOrder = 1; }
    this.lcd = cv(384, 192); this.led = cv(256, 28); const lm = add(m.lcd, new THREE.MeshStandardMaterial({ color: 0xb4b4b4, map: this.lcd.t, roughness: .28, emissiveMap: this.lcd.t, emissive: 0xffffff, emissiveIntensity: .10 })), em = add(m.leds, new THREE.MeshBasicMaterial({ map: this.led.t, toneMapped: false })); lm.castShadow = em.castShadow = false; this.last = '';
  }
  dash(v, gear, rpm, pos, tm) {
    const kmh = Math.round(v * 3.6), key = kmh + '|' + gear + '|' + pos + '|' + Math.round(rpm * 24) + '|' + ((tm * 12 | 0) % 2 && rpm > .95 ? 1 : 0); if (key === this.last) return; this.last = key;
    const { g, t } = this.lcd, W = 384, H = 192, ink = '#141a16'; g.fillStyle = '#b9c4b4'; g.fillRect(0, 0, W, H); const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, 'rgba(255,255,255,.28)'); gr.addColorStop(.5, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 24; i++) { g.fillStyle = i / 24 < rpm ? ink : 'rgba(20,26,22,.13)'; const h = 16 + i * .9; g.fillRect(16 + i * 14.8, 46 - h, 11, h); }
    g.fillStyle = ink; g.textBaseline = 'alphabetic'; g.textAlign = 'right'; g.font = 'italic 800 142px "Barlow Condensed",sans-serif'; g.fillText(kmh, 226, 168); g.textAlign = 'left'; g.font = '600 27px "Barlow Condensed",sans-serif'; g.fillText('km/h', 236, 168); g.font = 'italic 800 46px "Barlow Condensed",sans-serif'; g.fillText('P' + pos, 236, 106);
    g.fillRect(298, 62, 70, 108); g.fillStyle = '#b9c4b4'; g.textAlign = 'center'; g.font = '700 104px "Barlow Condensed",sans-serif'; g.fillText(gear, 333, 152); t.needsUpdate = true;
    const l = this.led.g; l.fillStyle = '#07080a'; l.fillRect(0, 0, 256, 28); const n = 10, on = Math.floor((rpm - .55) / .45 * (n + .6)), fl = rpm > .95 && (tm * 12 | 0) % 2; for (let i = 0; i < n; i++) { const c = i < 4 ? '#2bff62' : i < 7 ? '#ffd21c' : '#ff2a1c'; l.fillStyle = i < on && !fl ? c : '#1b1d20'; l.beginPath(); l.arc(17 + i * 24.6, 14, 8, 0, 7); l.fill(); } this.led.t.needsUpdate = true;
  }
}
