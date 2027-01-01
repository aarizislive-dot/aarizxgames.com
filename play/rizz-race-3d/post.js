import * as THREE from './three.module.min.js';
// World goes to a float target, then one pass does shutter blur (from depth), grade and tone map.
// Alpha 0 marks the rival bikes: they move with us, so they stay sharp.
export class Post {
  constructor(r) {
    this.r = r; const gl2 = r.capabilities; this.rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(4, 4, THREE.UnsignedIntType) });
    this.mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: { t: { value: this.rt.texture }, d: { value: this.rt.depthTexture }, inv: { value: new THREE.Matrix4() }, prev: { value: new THREE.Matrix4() }, amt: { value: 1 }, tm: { value: 0 }, hit: { value: 0 }, asp: { value: 1 } },
      vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
      fragmentShader: `varying vec2 v;uniform sampler2D t,d;uniform mat4 inv,prev;uniform float amt,tm,hit,asp;
      float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
      void main(){vec4 c=texture2D(t,v);float z=texture2D(d,v).x;vec3 col=c.rgb;
        if(c.a>.5&&amt>.01){vec4 w=inv*vec4(v*2.-1.,z*2.-1.,1.);w/=w.w;vec4 q=prev*w;vec2 pv=q.xy/q.w*.5+.5;vec2 dl=(v-pv)*amt;float L=length(dl);dl*=min(1.,.10/max(L,1e-5));
          if(L>.0008){float j=ign(gl_FragCoord.xy)-.5,sw=1.;for(int i=1;i<=TAPS;i++){float k=(float(i)+j)/float(TAPS);vec2 u=v+dl*(k-.5);vec4 s=texture2D(t,u);float ww=step(.5,s.a);col+=s.rgb*ww;sw+=ww;}col/=sw;}}
        vec2 e=(v-.5)*vec2(asp>1.?1.:asp,1.);float vg=smoothstep(.95,.30,length(e));col*=mix(.70,1.,vg);
        float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,1.10);col=mix(col,vec3(l)*.7,hit*.7);
        col+=(ign(gl_FragCoord.xy+tm*61.)-.5)*.012*(.3+l);gl_FragColor=vec4(max(col,0.),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`, defines: { TAPS: 8 } });
    this.s = new THREE.Scene(); this.c = new THREE.Camera(); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat); m.frustumCulled = false; this.s.add(m); this.vp = new THREE.Matrix4();
  }
  size(w, h, taps, samples) { this.rt.samples = samples; this.rt.setSize(w, h); if (this.mat.defines.TAPS !== taps) { this.mat.defines.TAPS = taps; this.mat.needsUpdate = true; } this.mat.uniforms.asp.value = w / h; }
  // ghost: where the camera was one shutter ago
  render(scene, cam, ghost) {
    const u = this.mat.uniforms; this.r.setRenderTarget(this.rt); this.r.clear(); this.r.render(scene, cam); this.r.setRenderTarget(null);
    u.inv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert(); u.prev.value.copy(cam.projectionMatrix).multiply(ghost); this.r.render(this.s, this.c);
  }
}
