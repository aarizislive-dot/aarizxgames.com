import * as THREE from './three.module.min.js';
export const U = { time: { value: 0 }, sun: { value: new THREE.Vector3() }, fogC: { value: new THREE.Color(.50, .66, .86) } };
export const tex = {};
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+1.),f.x),f.y);}
float fb(vec2 p){return vn(p)*.55+vn(p*2.13+3.)*.28+vn(p*4.7)*.17;}`;
export async function loadTextures(renderer, onStep) {
  const L = new THREE.TextureLoader(), an = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const list = ['road_d', 'road_n', 'wall_d', 'wall_n', 'plaster_d', 'house_d', 'house_n', 'roof_d', 'roof_n', 'grass_d', 'verge_d', 'rock_d', 'rock_n', 'pave_d', 'leather_n', 'water_n', 'veg', 'sky'];
  await Promise.all(list.map(async n => { const t = await L.loadAsync(`./${n}.webp`); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = n === 'road_d' ? an : Math.min(4, an); if (/_d$|veg/.test(n)) t.colorSpace = THREE.SRGBColorSpace; if (n === 'sky') { t.wrapT = THREE.ClampToEdgeWrapping; t.generateMipmaps = false; t.minFilter = THREE.LinearFilter; } if (n === 'veg') { t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; } tex[n] = t; onStep(); }));
}
const std = (o, patch) => { const m = new THREE.MeshStandardMaterial(o); if (patch) { m.onBeforeCompile = patch; m.customProgramCacheKey = () => patch.key || patch.toString().slice(0, 80) + (o.key || ''); } return m; };
export const M = {};
export function makeMaterials() {
  // ---- road : tarmac, paint, patches, cracks all from (n,s)
  M.road = std({ map: tex.road_d, normalMap: tex.road_n, roughness: .86, normalScale: new THREE.Vector2(.9, .9) }, Object.assign(sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 rd;varying vec3 vRd;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvRd=rd;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRd;float gPaint;' + NOISE)
      .replace('#include <map_fragment>', `#include <map_fragment>
      float n=vRd.x,s=vRd.y,v=vRd.z,an=abs(n);vec3 tx=diffuseColor.rgb;float lum=dot(tx,vec3(.33));
      float mac=fb(vec2(n*.35,s*.05));diffuseColor.rgb=mix(vec3(lum),tx,.35)*vec3(.80,.775,.755)*(1.0+mac*.75);
      diffuseColor.rgb*=1.-.20*(exp(-pow((an-1.75)/.55,2.)))*(.5+.5*vn(vec2(n,s*.02)));          // polished lines
      vec2 pc=vec2(floor((n+3.7)/1.85),floor(s/19.));float ph=h21(pc+3.);if(ph>.80){vec2 pf=vec2(fract((n+3.7)/1.85),fract(s/19.));float w=.04*(vn(vec2(s*1.7,n*3.))-.5);float e=smoothstep(.02,.035,min(min(pf.x,1.-pf.x)*1.2+w,(min(pf.y-.12,.12+ph*.6-pf.y))*9.+w));diffuseColor.rgb*=mix(1.,.66,e);float rim=e*(1.-smoothstep(.035,.09,min(min(pf.x,1.-pf.x)*1.2+w,(min(pf.y-.12,.12+ph*.6-pf.y))*9.+w)));diffuseColor.rgb*=1.-.45*rim;}
      float cx=.55*(fb(vec2(s*.09,4.))-.5)*2.+.16*(vn(vec2(s*1.3,9.))-.5)+.05*(vn(vec2(s*6.,2.))-.5)+.35;float cr=smoothstep(.028+fwidth(n),.006,abs(n-cx))*step(.45,vn(vec2(s*.035,1.)));
      float cy=.10*(vn(vec2(n*2.,floor(s/31.)))-.5)+.03*vn(vec2(n*9.,s));float tc=smoothstep(.035+fwidth(s)*.7,.008,abs(fract(s/31.)*31.-9.-cy*4.))*step(.5,h21(vec2(floor(s/31.),7.)));
      diffuseColor.rgb*=1.-.62*max(cr,tc);
      float fw=fwidth(n)*.8,fs=fwidth(s);float wear=smoothstep(.18,.52,lum*1.6+fb(vec2(n*3.,s*.9))*.55-.10);
      float ds=fract(s/9.)*9.;float dash=smoothstep(.065+fw,.065-fw,abs(n))*smoothstep(0.,.05+fs,ds)*smoothstep(3.6,3.55-fs,ds);
      float edge=smoothstep(.055+fw,.055-fw,abs(an-3.38))*(1.-v);
      float yel=(smoothstep(.045+fw,.045-fw,abs(an-3.30))+smoothstep(.045+fw,.045-fw,abs(an-3.50)))*v;
      float st=smoothstep(.0,.03,s-130.)*smoothstep(.0,.03,130.6-s);
      gPaint=clamp(max(max(dash,edge),st),0.,1.)*wear;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.78,.78,.74),gPaint*.92);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.80,.52,.05),clamp(yel,0.,1.)*wear*.92);
      float fl=smoothstep(.0,.03,s-2210.)*smoothstep(.0,.03,2212.4-s);if(fl>0.){float c=mod(floor(n/.6)+floor((s-2210.)/.6),2.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(c*.8+.02),fl*wear);}
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.095,.05)*(.6+lum*2.),smoothstep(3.42,3.72,an+.25*(fb(vec2(s*.8,n))-.5))*(1.-v)*.7);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.6,gPaint);');
  }, { key: 'road' }));
  // ---- ground : grass / verge / rock by slope and distance
  M.ground = std({ map: tex.verge_d, roughness: .95, vertexColors: true }, Object.assign(sh => {
    sh.uniforms.gr = { value: tex.grass_d }; sh.uniforms.rk = { value: tex.rock_d }; sh.uniforms.pv = { value: tex.pave_d };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=position;vWn=normal;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;varying vec3 vWn;uniform sampler2D gr,rk,pv;' + NOISE)
      .replace('#include <map_fragment>', `vec2 w=vW.xz;float d=length(vViewPosition);
      vec3 a=texture2D(map,w*.42).rgb,b=texture2D(gr,w*.055).rgb,b2=texture2D(gr,w*.013+.3).rgb;float m=fb(w*.045);
      vec3 g=mix(a*1.15,b*1.25,smoothstep(12.,60.,d)*.85)*(.62+.75*b2.g*1.6);g=mix(g,g*vec3(1.18,1.04,.8),smoothstep(.45,.75,m)*.6);
      float cliff=smoothstep(.80,.60,vWn.y+.12*(fb(w*.4)-.5));float RS=d<160.?.09:.022;vec3 rv=abs(vWn);vec3 r=(texture2D(rk,vW.xy*RS).rgb*rv.z+texture2D(rk,vW.zy*RS).rgb*rv.x+texture2D(rk,w*RS).rgb*rv.y)/(rv.x+rv.y+rv.z);r*=.8+.6*texture2D(rk,vW.zy*.017).g;r=mix(r,r*vec3(.55,.60,.42),smoothstep(5.,1.,vW.y)*.8);
      vec3 pvc=texture2D(pv,w*.45).rgb*.95;
      g=mix(vec3(dot(g,vec3(.33))),g,.82)*vec3(.80,.98,.86);vec3 c=mix(g,r*1.05,cliff);c=mix(c,vec3(.33,.27,.19)*(.5+a.g*1.6),vColor.g);c=mix(c,pvc*(.8+.4*m),vColor.r);diffuseColor.rgb*=c*vColor.b;`).replace('#include <color_fragment>', '');
  }, { key: 'ground' }));
  const tri = (o, key, extra = '') => std(o, Object.assign(sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + NOISE).replace('#include <color_fragment>', '#include <color_fragment>\n' + extra); }, { key }));
  M.wall = tri({ map: tex.wall_d, normalMap: tex.wall_n, roughness: .93, vertexColors: true, normalScale: new THREE.Vector2(1.7, 1.7) }, 'wall', 'diffuseColor.rgb*=.86+.45*fb(vMapUv*1.3);');
  M.house = tri({ map: tex.house_d, normalMap: tex.house_n, roughness: .92, vertexColors: true, normalScale: new THREE.Vector2(1.3, 1.3) }, 'house', 'diffuseColor.rgb*=.84+.3*fb(vMapUv*.9);');
  M.plaster = tri({ map: tex.plaster_d, normalMap: tex.house_n, roughness: .9, vertexColors: true, normalScale: new THREE.Vector2(.28, .28) }, 'plaster', 'diffuseColor.rgb=mix(diffuseColor.rgb,vColor*.86,.55);diffuseColor.rgb*=.80+.35*fb(vMapUv*vec2(1.6,.5));');
  M.roof = tri({ map: tex.roof_d, normalMap: tex.roof_n, roughness: .78, vertexColors: true }, 'roof', 'diffuseColor.rgb*=.85+.4*fb(vMapUv*.7);');
  M.plain = std({ roughness: .72, vertexColors: true }); M.metal = std({ roughness: .42, metalness: .55, vertexColors: true }); M.metal.key = 'metal';
  M.glass = std({ color: 0x0b1016, roughness: .07, metalness: .35, envMapIntensity: 1.5 });
  // ---- foliage cards
  const leaf = (key, inst) => std({ map: tex.veg, alphaTest: .42, side: THREE.DoubleSide, roughness: .82, vertexColors: !inst }, Object.assign(sh => {
    sh.uniforms.uT = U.time; sh.uniforms.uSun = U.sun;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nuniform float uT;varying vec3 vWp;${inst ? 'attribute vec4 iuv;' : ''}`)
      .replace('#include <uv_vertex>', `#include <uv_vertex>\n${inst ? 'vMapUv=iuv.xy+uv*iuv.zw;' : ''}`)
      .replace('#include <beginnormal_vertex>', inst ? 'vec3 objectNormal=vec3(0.,1.,.0);' : '#include <beginnormal_vertex>')
      .replace('#include <project_vertex>', `vec4 wp=vec4(transformed,1.);
        #ifdef USE_INSTANCING
        wp=instanceMatrix*wp;
        #endif
        wp=modelMatrix*wp;float sw=${inst ? 'position.y*.10' : '.09'};wp.x+=sin(uT*1.7+wp.x*.35+wp.z*.5)*sw;wp.z+=cos(uT*2.1+wp.z*.4+wp.y)*sw*.6;vWp=wp.xyz;vec4 mvPosition=viewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWp;uniform vec3 uSun;')
      .replace('#include <map_fragment>', `vec4 t=texture2D(map,vMapUv);float md=length(vViewPosition);t.a*=1.+smoothstep(10.,120.,md)*1.1;diffuseColor*=t;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.33))),diffuseColor.rgb,.86);`)
      .replace('#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        vec3 Vw=normalize(cameraPosition-vWp);float bk=pow(clamp(dot(-Vw,uSun),0.,1.),2.)*.55+.16;
        #if NUM_DIR_LIGHTS > 0
        reflectedLight.directDiffuse+=directLight.color*material.diffuseColor*vec3(1.0,1.02,.5)*bk*.30;
        #endif`);
  }, { key }));
  M.leaf = leaf('leaf', false); M.cards = leaf('cards', true);
  M.sign = std({ map: signAtlas(), roughness: .6, side: THREE.DoubleSide });
  // ---- sea
  M.sea = std({ color: 0x052538, roughness: .13, metalness: 0, normalMap: tex.water_n, envMapIntensity: 1.15 }, Object.assign(sh => {
    sh.uniforms.uT = U.time; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uT;varying vec3 vW;')
      .replace('#include <normal_fragment_maps>', `vec2 q=vW.xz;float dd=length(vViewPosition);vec3 a=texture2D(normalMap,q*.018+vec2(uT*.010,uT*.006)).xyz+texture2D(normalMap,q*.047-vec2(uT*.016,-uT*.009)).xyz+texture2D(normalMap,q*.0043+vec2(-uT*.002,uT*.003)).xyz-1.5;a.xy*=mix(.62,.20,smoothstep(80.,900.,dd));normal=normalize((viewMatrix*vec4(a.x,max(a.z,.4)*1.,a.y,0.)).xyz);`)
      .replace('#include <color_fragment>', '#include <color_fragment>\nfloat sw=texture2D(normalMap,vW.xz*.006+uT*.002).x;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.02,.12,.16),smoothstep(.45,.65,sw)*.45);');
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
  }, { key: 'sea' }));
}
// ---------- palette material for bikes, riders and people
export function palMat(pal, o = {}) {
  const m = new THREE[o.coat ? 'MeshPhysicalMaterial' : 'MeshStandardMaterial'](Object.assign({ envMapIntensity: 1 }, o.coat ? { clearcoat: 1, clearcoatRoughness: .05 } : {}, o.mat || {}));
  const P = { value: pal.map(c => new THREE.Color(c)) }; while (P.value.length < 16) P.value.push(new THREE.Color(0x888888)); m.userData.pal = P;
  m.onBeforeCompile = sh => {
    sh.uniforms.pal = P; if (o.leather) sh.uniforms.lt = { value: tex.leather_n }; if (o.decal) sh.uniforms.dc = { value: o.decal };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>\nattribute vec4 mp;varying vec4 vMp;varying vec3 vPc;varying vec3 vO;varying vec3 vOn;uniform vec3 pal[16];${o.inst ? 'attribute vec3 ic0;attribute vec3 ic1;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvMp=mp;int pid=int(mp.x*255.+.5);vPc=pal[pid];vO=position;vOn=normal;${o.inst ? 'if(pid==0)vPc=ic0;else if(pid==1)vPc=ic1;' : ''}`);
    let f = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vMp;varying vec3 vPc;varying vec3 vO;varying vec3 vOn;${o.leather ? 'uniform sampler2D lt;' : ''}${o.decal ? 'uniform sampler2D dc;' : ''}`)
      .replace('#include <color_fragment>', `float pi_=vMp.x*255.;diffuseColor.rgb=vPc;${o.decal ? `if(vOn.y>.15&&vO.y>1.05){vec2 q=vec2(vO.x/.25+.5,(-vO.z+.245)/.20);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){vec4 t=texture2D(dc,q);diffuseColor.rgb=mix(diffuseColor.rgb,t.rgb,t.a);}}` : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vMp.y;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vMp.z;')
      .replace('#include <aomap_fragment>', `float ao=vMp.w*vMp.w*.85+.15;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao;reflectedLight.directDiffuse*=mix(ao,1.,.55);${o.coat ? '\n#ifdef USE_CLEARCOAT\nclearcoatSpecularIndirect*=ao;\n#endif' : ''}`);
    if (o.coat) f = f.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=(pi_<2.5||(pi_>12.5&&pi_<13.5))?1.:0.;');
    if (o.leather) f = f.replace('#include <normal_fragment_maps>', `if(pi_>7.5&&pi_<10.5){vec3 w=pow(abs(vOn),vec3(4.));w/=w.x+w.y+w.z;float S=${(o.leatherScale || 5).toFixed(1)};vec3 lx=texture2D(lt,vO.zy*S).xyz*2.-1.,ly=texture2D(lt,vO.xz*S).xyz*2.-1.,lz=texture2D(lt,vO.xy*S).xyz*2.-1.;vec3 b=vec3(0.,lx.y,lx.x)*w.x+vec3(ly.x,0.,ly.y)*w.y+vec3(lz.x,lz.y,0.)*w.z;normal=normalize(normal+(viewMatrix*vec4(b,0.)).xyz*${(o.leatherAmt || .55).toFixed(2)});roughnessFactor=clamp(roughnessFactor+(lx.x*w.x+ly.x*w.y)*.25,.25,1.);}`);
    if (o.mask) f = f.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.a=0.;');
    sh.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'pal' + ['coat', 'inst', 'leather', 'decal', 'mask', 'leatherScale', 'leatherAmt'].map(k => k + (o[k] ? (typeof o[k] === 'number' ? o[k] : 1) : 0)).join();
  return m;
}
// ---------- models.bin
export async function loadModels() {
  const q0 = atob((await import('./models-data.js')).default), u0 = new Uint8Array(q0.length); for (let i = 0; i < q0.length; i++) u0[i] = q0.charCodeAt(i); const b = u0.buffer, n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, out = {};
  for (const m of J) {
    const g = new THREE.BufferGeometry(), q = new Uint16Array(b, o + m.p, m.nv * 4), P = new Float32Array(m.nv * 3); for (let i = 0; i < m.nv; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = q[i * 4 + k] / 65535 * m.s + m.min[k];
    g.setAttribute('position', new THREE.BufferAttribute(P, 3));
    const nq = new Int8Array(b, o + m.n, m.nv * 4), NN = new Int8Array(m.nv * 3); for (let i = 0; i < m.nv; i++) for (let k = 0; k < 3; k++) NN[i * 3 + k] = nq[i * 4 + k]; g.setAttribute('normal', new THREE.BufferAttribute(NN, 3, true));
    g.setAttribute('mp', new THREE.BufferAttribute(new Uint8Array(b, o + m.m, m.nv * 4), 4, true)); if (m.uv !== undefined) { const u = new Uint16Array(b, o + m.uv, m.nv * 2), uv = new Float32Array(m.nv * 2); for (let i = 0; i < u.length; i++) uv[i] = u[i] / 65535; g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); }
    g.setIndex(new THREE.BufferAttribute(m.w === 2 ? new Uint16Array(b, o + m.i, m.ni) : new Uint32Array(b, o + m.i, m.ni), 1)); g.computeBoundingSphere(); g.computeBoundingBox(); out[m.name] = g;
  } return out;
}
// ---------- one canvas for every sign and banner:  name -> [x,y,w,h] in px of 1024
export const SIGN = { b150: [0, 0, 256, 160], b100: [256, 0, 256, 160], b50: [512, 0, 256, 160], chevR: [768, 0, 256, 160], chevL: [768, 160, 256, 160], fin: [0, 320, 1024, 128], start: [0, 448, 1024, 128], brand: [0, 576, 1024, 96], chk: [0, 672, 512, 96], pub: [0, 160, 192, 160], shop: [192, 160, 576, 80], cafe: [192, 240, 576, 80], ad1: [512, 672, 512, 96], ad2: [0, 768, 512, 96], ad3: [512, 768, 512, 96], red: [0, 864, 64, 64], white: [64, 864, 64, 64] };
function signAtlas() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), F = (s, w = 800, it = 'italic ') => `${it}${w} ${s}px "Barlow Condensed",sans-serif`;
  const R = (k, bg) => { const [x, y, w, h] = SIGN[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = bg; g.fillRect(x, y, w, h); g.translate(x, y); g.textAlign = 'center'; g.textBaseline = 'middle'; return [w, h]; };
  for (const [k, t] of [['b150', '150'], ['b100', '100'], ['b50', '50']]) { const [w, h] = R(k, '#101216'); g.strokeStyle = '#fff'; g.lineWidth = 8; g.strokeRect(12, 12, w - 24, h - 24); g.fillStyle = '#fff'; g.font = F(130, 700, ''); g.fillText(t, w / 2, h / 2 + 8); g.restore(); }
  for (const [k, d] of [['chevR', 1], ['chevL', -1]]) { const [w, h] = R(k, '#f4c20d'); g.fillStyle = '#111'; for (let i = -1; i < 4; i++) { const x = i * 86 + 20; g.beginPath(); const X = v => d > 0 ? v : w - v; g.moveTo(X(x), 0); g.lineTo(X(x + 42), 0); g.lineTo(X(x + 92), h / 2); g.lineTo(X(x + 42), h); g.lineTo(X(x), h); g.lineTo(X(x + 50), h / 2); g.fill(); } g.restore(); }
  const chk = (w, h, n, x0 = 0, x1 = w) => { const s = h / n; for (let i = 0; i * s < x1 - x0; i++) for (let j = 0; j < n; j++) { g.fillStyle = (i + j) % 2 ? '#111' : '#f5f5f5'; g.fillRect(x0 + i * s, j * s, s + 1, s + 1); } };
  { const [w, h] = R('fin', '#e6231b'); chk(w, h, 4, 0, 192); chk(w, h, 4, w - 192, w); g.fillStyle = '#fff'; g.font = F(118); g.fillText('FINISH', w / 2, h / 2 + 8); g.restore(); }
  { const [w, h] = R('start', '#111419'); g.fillStyle = '#e6231b'; g.fillRect(0, h - 14, w, 14); g.fillStyle = '#fff'; g.font = F(104); g.fillText('START', w / 2, h / 2); g.restore(); }
  { const [w, h] = R('brand', '#f7f7f4'); g.fillStyle = '#e6231b'; g.fillRect(0, 0, 40, h); g.fillRect(w - 40, 0, 40, h); g.fillStyle = '#14171c'; g.font = F(84); g.fillText('AARIZXVIII', w / 2, h / 2 + 5); g.restore(); }
  { const [w, h] = R('chk', '#fff'); chk(w, h, 3); g.restore(); }
  { const [w, h] = R('pub', '#143b2c'); g.strokeStyle = '#d8b45a'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16); g.fillStyle = '#d8b45a'; g.font = F(40, 700, ''); g.fillText('THE', w / 2, 46); g.fillText('OLD PIER', w / 2, 86); g.font = F(28, 600, ''); g.fillText('INN', w / 2, 124); g.restore(); }
  { const [w, h] = R('shop', '#7c1c1c'); g.fillStyle = '#f3e3b8'; g.font = F(54, 700, ''); g.fillText('VILLAGE STORES', w / 2, h / 2 + 4); g.restore(); }
  { const [w, h] = R('cafe', '#1d3f5c'); g.fillStyle = '#fff'; g.font = F(54, 700, ''); g.fillText('HARBOUR CAFE', w / 2, h / 2 + 4); g.restore(); }
  for (const [k, bg, fg, t] of [['ad1', '#1550c8', '#fff', 'TORQ OIL'], ['ad2', '#f4c20d', '#111', 'GRIPLINE TYRES'], ['ad3', '#111', '#fff', 'REDLINE GARAGE']]) { const [w, h] = R(k, bg); g.fillStyle = fg; g.font = F(72); g.fillText(t, w / 2, h / 2 + 5); g.restore(); }
  for (const [k, bg] of [['red', '#d8231a'], ['white', '#efefec']]) { R(k, bg); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
