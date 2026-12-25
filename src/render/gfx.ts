/** Renderer, sky, time of day, weather, colour script and post-processing. */
import * as T from 'three';
import { G, ENV_GLSL, LAMPS } from './material';
import type { Knobs } from './governor'; import { clamp, lerp, damp, smooth, noise2 } from '../core/math';
type C3 = [number, number, number];
interface Key { h: number; sun: C3; si: number; sky: C3; hor: C3; hemi: C3; gnd: C3; hi: number; fog: number; exp: number; night: number; grade: C3; sat: number }
const c = (h: number): C3 => { const k = new T.Color(h); return [k.r, k.g, k.b]; };
/** Colour script of a Standstill day. */
const KEYS: Key[] = [
  { h: 0, sun: c(0x7d9bff), si: .9, sky: c(0x0c1440), hor: c(0x2a3270), hemi: c(0x7080e0), gnd: c(0x3a3068), hi: 1.6, fog: 1.25, exp: 1.12, night: 1, grade: [.96, .98, 1.1], sat: .97 },
  { h: 4.6, sun: c(0x7d9bff), si: .5, sky: c(0x101a4c), hor: c(0x3c3f80), hemi: c(0x7080dc), gnd: c(0x40346a), hi: 1.5, fog: 1.35, exp: 1.12, night: 1, grade: [.97, .98, 1.08], sat: .97 },
  { h: 6, sun: c(0xff9a5c), si: 1.7, sky: c(0x4a6cc4), hor: c(0xffb08a), hemi: c(0x9a9be0), gnd: c(0x7a5044), hi: 1.1, fog: 1.8, exp: 1.05, night: .45, grade: [1.05, 1, .96], sat: .97 },
  { h: 7.6, sun: c(0xffc476), si: 2.9, sky: c(0x4f92e6), hor: c(0xffe0ae), hemi: c(0xb4c4f0), gnd: c(0x9a7448), hi: 1.35, fog: 1.5, exp: 1, night: 0, grade: [1.05, 1.01, .94], sat: .97 },
  { h: 10.5, sun: c(0xffeabc), si: 3.75, sky: c(0x2f86ee), hor: c(0xbfe4ff), hemi: c(0xb8d8ff), gnd: c(0x9a8a5a), hi: 1.28, fog: .9, exp: .98, night: 0, grade: [1.01, 1.01, .99], sat: .97 },
  { h: 13.5, sun: c(0xfff0cc), si: 4.0, sky: c(0x3f94f0), hor: c(0xd8eefc), hemi: c(0xc6dcf8), gnd: c(0xb09c6c), hi: 1.25, fog: 1.0, exp: .98, night: 0, grade: [1.04, 1.01, .96], sat: .99 },
  { h: 16.8, sun: c(0xffd890), si: 3.4, sky: c(0x4488e0), hor: c(0xffe4b4), hemi: c(0xb8c8f4), gnd: c(0xa47c48), hi: 1.35, fog: 1.1, exp: .98, night: 0, grade: [1.05, 1.0, .94], sat: .97 },
  { h: 18.7, sun: c(0xff8a3c), si: 3.0, sky: c(0x4866c0), hor: c(0xffac66), hemi: c(0xa89ae8), gnd: c(0x8c4c40), hi: 1.1, fog: 1.4, exp: 1.02, night: .25, grade: [1.08, .98, .95], sat: 1.03 },
  { h: 20, sun: c(0xc070c8), si: .9, sky: c(0x24307c), hor: c(0xc0628c), hemi: c(0x7a72d8), gnd: c(0x4c2c5c), hi: 1.05, fog: 1.4, exp: 1.08, night: .85, grade: [1.02, .96, 1.07], sat: 1.03 },
  { h: 21.5, sun: c(0x7d9bff), si: .9, sky: c(0x0f184a), hor: c(0x343a80), hemi: c(0x7080e0), gnd: c(0x3c3068), hi: 1.55, fog: 1.25, exp: 1.12, night: 1, grade: [.97, .98, 1.1], sat: .97 },
];
const mix3 = (a: C3, b: C3, t: number): C3 => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export type Quality = 0 | 1 | 2 | 3;
export type Weather = 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'heat';
const FS_VS = `varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const FV = new T.Vector3();
export class Gfx {
  /** 0 in the open, 1 under a roof: eyes open up */ eye = 0; /** nothing between the camera and the sun */ sunSeen = 1;
  r: T.WebGLRenderer; scene = new T.Scene(); cam = new T.PerspectiveCamera(60, 1, .15, 3200); sun = new T.DirectionalLight(0xffffff, 3); hemi = new T.HemisphereLight(0xffffff, 0x888888, 1.4);
  hour = 9; dayLen = 24 * 60; timeFlow = true; weather: Weather = 'clear'; rain = 0; cloud = 0; mist = 0; heat = 0; flash = 0; exposure = 1; bloom = .55; vig = .28; speed = 0; hurt = 0; slow = 0; uw = 0;
  quality: Quality = 2; scale = 1; w = 1; h = 1; focus = new T.Vector3(); lost = false; mood = { tint: new T.Color(1, 1, 1), sat: 1, haze: 1 }; shadowR = 60;
  private rt!: T.WebGLRenderTarget; private b: T.WebGLRenderTarget[] = []; private qs = new T.Scene(); private qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); private quad: T.Mesh; private mDown: T.ShaderMaterial; private mUp: T.ShaderMaterial; private mFin: T.ShaderMaterial; dome: T.Mesh;
  lamps: { p: T.Vector3; c: T.Color; r: number; t: number; T: number }[] = [];
  constructor(canvas: HTMLCanvasElement) {
    this.r = new T.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false }); this.r.outputColorSpace = T.LinearSRGBColorSpace; this.r.toneMapping = T.NoToneMapping; this.r.shadowMap.enabled = true; this.r.shadowMap.type = T.PCFShadowMap; this.r.info.autoReset = false;
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; }); canvas.addEventListener('webglcontextrestored', () => { this.lost = false; this.resize(true); });
    const s = this.sun; s.castShadow = true; s.shadow.mapSize.set(2048, 2048); s.shadow.bias = -.0004; s.shadow.normalBias = .06; this.scene.add(s, s.target, this.hemi);
    this.scene.fog = null; this.dome = this.makeDome(); this.scene.add(this.dome);
    this.quad = new T.Mesh(new T.PlaneGeometry(2, 2)); this.quad.frustumCulled = false; this.qs.add(this.quad);
    const mk = (u: any, fs: string) => new T.ShaderMaterial({ uniforms: u, vertexShader: FS_VS, fragmentShader: fs, depthTest: false, depthWrite: false });
    this.mDown = mk({ t: { value: null }, px: { value: new T.Vector2() }, th: { value: 0 } }, `varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float th;void main(){vec3 c=vec3(0.);c+=texture2D(t,vUv+px*vec2(-.5,-.5)).rgb;c+=texture2D(t,vUv+px*vec2(.5,-.5)).rgb;c+=texture2D(t,vUv+px*vec2(-.5,.5)).rgb;c+=texture2D(t,vUv+px*vec2(.5,.5)).rgb;c*=.25;if(th>0.){float l=max(c.r,max(c.g,c.b));c=min(c,vec3(6.))*smoothstep(th,th+.8,l);}gl_FragColor=vec4(c,1.);}`);
    this.mUp = mk({ t: { value: null }, px: { value: new T.Vector2() }, k: { value: 1 } }, `varying vec2 vUv;uniform sampler2D t;uniform vec2 px;uniform float k;void main(){vec3 c=texture2D(t,vUv).rgb*4.;c+=texture2D(t,vUv+px*vec2(-1.,0.)).rgb*2.+texture2D(t,vUv+px*vec2(1.,0.)).rgb*2.+texture2D(t,vUv+px*vec2(0.,1.)).rgb*2.+texture2D(t,vUv+px*vec2(0.,-1.)).rgb*2.;c+=texture2D(t,vUv+px).rgb+texture2D(t,vUv-px).rgb+texture2D(t,vUv+px*vec2(1.,-1.)).rgb+texture2D(t,vUv+px*vec2(-1.,1.)).rgb;gl_FragColor=vec4(c/16.*k,1.);}`); this.mUp.blending = T.AdditiveBlending; this.mUp.transparent = true;
    this.mFin = mk({ t: { value: null }, b: { value: null }, px: { value: new T.Vector2() }, uExp: { value: 1 }, uBloom: { value: .5 }, uGrade: { value: new T.Vector3(1, 1, 1) }, uSat: { value: 1 }, uVig: { value: .3 }, uTime: G.uTime, uSpeed: { value: 0 }, uHurt: { value: 0 }, uAA: { value: 1 }, uUw: { value: 0 }, uHeat: { value: 0 }, uCB: { value: 0 }, uFl: { value: new T.Vector4() } }, `varying vec2 vUv;uniform sampler2D t,b;uniform vec2 px;uniform float uExp,uBloom,uSat,uVig,uTime,uSpeed,uHurt,uAA,uUw,uHeat,uCB;uniform vec3 uGrade;uniform vec4 uFl;
vec3 tm(vec3 x){return (x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);}
vec3 S(vec2 u){vec3 c=texture2D(t,u).rgb;return c/(1.+max(c.r,max(c.g,c.b)));}
float L(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 u=vUv;if(uUw>0.)u+=vec2(sin(u.y*22.+uTime*2.),cos(u.x*19.+uTime*1.7))*.0025*uUw;if(uHeat>0.)u.y+=sin(u.y*140.-uTime*9.+sin(u.x*30.)*2.)*.0009*uHeat*smoothstep(.65,.45,u.y)*smoothstep(.2,.45,u.y);
vec3 c;if(uAA>.5){vec3 m=S(u),nw=S(u+px*vec2(-1.,-1.)),ne=S(u+px*vec2(1.,-1.)),sw=S(u+px*vec2(-1.,1.)),se=S(u+px*vec2(1.,1.));float lm=L(m),a=L(nw),d=L(ne),e=L(sw),f=L(se);float mn=min(lm,min(min(a,d),min(e,f))),mx=max(lm,max(max(a,d),max(e,f)));vec2 dir=vec2(-((a+d)-(e+f)),((a+e)-(d+f)));float r=1./(min(abs(dir.x),abs(dir.y))+max((a+d+e+f)*.03125,.0078));dir=clamp(dir*r,-8.,8.)*px;vec3 A=.5*(S(u+dir*(1./3.-.5))+S(u+dir*(2./3.-.5)));vec3 B=A*.5+.25*(S(u-dir*.5)+S(u+dir*.5));float lb=L(B);c=(lb<mn||lb>mx)?A:B;c=c/(1.-min(.98,max(c.r,max(c.g,c.b))));}else c=texture2D(t,u).rgb;
vec2 q=vUv-.5;float rr=dot(q,q);
c+=texture2D(b,u).rgb*uBloom;if(uFl.z>.005){vec2 as=vec2(uFl.w,1.);for(int i=0;i<4;i++){float k=float(i);vec2 pp=mix(uFl.xy,vec2(.5)-(uFl.xy-.5)*.9,.38+k*.27);float dd=length((vUv-pp)*as)/(.03+.028*mod(k*2.,3.));c+=uFl.z*vec3(.10,.075+.02*k,.05+.03*k)*(smoothstep(1.,.2,dd)*.26+smoothstep(1.,.9,dd)*smoothstep(.72,1.,dd)*.14);}c+=uFl.z*.10*vec3(1.,.8,.5)*exp(-length((vUv-uFl.xy)*as)*4.5);}c*=uExp*uGrade;if(uUw>0.)c=mix(c,c*vec3(.35,.85,1.05),uUw);
c=tm(c*.82);float l=L(c);c=max(mix(vec3(l),c,uSat),0.);c=mix(c,c*c*(3.-2.*c),.1);
c*=1.-uVig*smoothstep(.12,.75,rr*1.6);
if(uSpeed>0.){float an=atan(q.y,q.x);float s=fract(sin(floor(an*46.)*91.7+floor(uTime*18.)*13.1)*437.5);float ln=smoothstep(.93,1.,s)*smoothstep(.13,.32,rr);c+=ln*uSpeed*.22;}
c=mix(c,vec3(c.r*1.1+.12,c.g*.7,c.b*.6),uHurt*smoothstep(.1,.5,rr));
c=mix(12.92*c,1.055*pow(c,vec3(1./2.4))-.055,step(.0031308,c));
if(uCB>.5){if(uCB<1.5){vec3 q=vec3(.625*c.r+.375*c.g,.7*c.r+.3*c.g,.3*c.g+.7*c.b),e=c-q;c+=vec3(0.,.35*e.r+e.g*.2,.7*e.r+.5*e.g);}else if(uCB<2.5){vec3 q=vec3(.95*c.r+.05*c.g,.433*c.g+.567*c.b,.475*c.g+.525*c.b),e=c-q;c+=vec3(.7*e.b,.4*e.b,0.);}else{float y=dot(c,vec3(.3,.59,.11));c=mix(c,smoothstep(.04,.94,c),.7);c=mix(vec3(y),c,1.2);}c=clamp(c,0.,1.);}
c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)-.5)/255.;gl_FragColor=vec4(c,1.);}`);
    this.resize(true);
  }
  /** set by the picture controller; null = the old fixed steps */ private K: Knobs | null = null;
  /** take what the controller asks for. Costly things (targets, shadow map) are only rebuilt when they really change. */
  apply(k: Knobs) { const o = this.K; this.K = { ...k }; this.shadowR = k.shadowR; this.quality = k.res < .8 ? 1 : 2; if (!o || o.shadowMap !== k.shadowMap) { const sm = Math.min(k.shadowMap, this.r.capabilities.maxTextureSize); this.sun.shadow.mapSize.set(sm, sm); this.sun.shadow.map?.dispose(); (this.sun.shadow as any).map = null; } this.scale = k.res; if (!o || o.res !== k.res) this.resize(); }
  private tq: any = null; private qs2: any[] = []; private qi = 0; private qb = false; /** milliseconds the graphics card spent on a recent frame, -1 when the browser will not say */ gpuMs = -1; gpuNew = false;
  private timeStart() { const gl = this.r.getContext() as WebGL2RenderingContext; if (this.tq === null) this.tq = gl.getExtension('EXT_disjoint_timer_query_webgl2') ?? false; if (!this.tq) return; for (let i = this.qs2.length - 1; i >= 0; i--) { const q = this.qs2[i]; if (!gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) continue; if (!gl.getParameter(this.tq.GPU_DISJOINT_EXT)) { this.gpuMs = gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6; this.gpuNew = true; } gl.deleteQuery(q); this.qs2.splice(i, 1); } if (this.qs2.length > 4 || this.qi++ % 3) return; const q = gl.createQuery(); gl.beginQuery(this.tq.TIME_ELAPSED_EXT, q!); this.qs2.push(q); this.qb = true; }
  private timeEnd() { if (!this.qb) return; this.qb = false; (this.r.getContext() as WebGL2RenderingContext).endQuery(this.tq.TIME_ELAPSED_EXT); }
  setQuality(q: Quality) { this.quality = q; const sm = [1024, 1536, 2048, 2048][q]; this.sun.shadow.mapSize.set(sm, sm); this.sun.shadow.map?.dispose(); (this.sun.shadow as any).map = null; this.shadowR = [42, 52, 62, 75][q]; this.resize(true); }
  resize(force = false) {
    const W = innerWidth, H = innerHeight, base = this.K ? 1 : [.6, .8, 1, Math.min(devicePixelRatio, 1.5)][this.quality]; const w = Math.max(320, Math.round(W * base * this.scale) & ~1), h = Math.max(180, Math.round(H * base * this.scale) & ~1); if (!force && w === this.w && h === this.h) return;
    this.w = w; this.h = h; this.r.setPixelRatio(1); this.r.setSize(w, h, false); const el = this.r.domElement; el.style.width = W + 'px'; el.style.height = H + 'px'; this.cam.aspect = W / H; this.cam.updateProjectionMatrix();
    this.rt?.dispose(); this.b.forEach(x => x.dispose()); this.b = []; const opt = { type: T.HalfFloatType, minFilter: T.LinearFilter, magFilter: T.LinearFilter } as const; this.rt = new T.WebGLRenderTarget(w, h, { ...opt, depthBuffer: true, samples: this.quality >= 3 ? 4 : 0 });
    let a = w >> 1, d = h >> 1; for (let i = 0; i < 4; i++) { this.b.push(new T.WebGLRenderTarget(Math.max(2, a), Math.max(2, d), { ...opt, depthBuffer: false })); a >>= 1; d >>= 1; }
  }
  private makeDome() {
    const m = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { ...G, uCloud: { value: 0 }, uFlash: { value: 0 } }, vertexShader: `varying vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, fragmentShader: `varying vec3 vD;uniform float uCloud,uFlash;${ENV_GLSL}
void main(){vec3 d=normalize(vD);float y=d.y;vec3 c=mix(uHor,uSky,pow(smoothstep(-.02,.42,y),.6));float s=max(dot(d,uSunDir),0.);
c+=uSunCol*(pow(s,6.)*.16+pow(s,90.)*.4)*uSunVis;c=mix(c,uSunCol*3.2,smoothstep(.9986,.9992,s)*(uSunVis*.9+.1)*(1.-uCloud*.8));
if(uNight>0.){vec2 g=d.xz/(abs(y)+.35)*34.;vec2 i=floor(g);float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5);vec2 f=fract(g)-.5-(vec2(h,fract(h*17.))-.5)*.7;c+=smoothstep(.09,.0,length(f))*step(.86,h)*uNight*(.6+.4*sin(uTime*2.+h*90.))*smoothstep(.02,.25,y)*(1.-uCloud);
 vec3 md=normalize(vec3(-uSunDir.x,uSunDir.y,uSunDir.z));}
if(y>0.){vec2 u=d.xz/(y+.22)*.22;float n=texture2D(uNoise,u+uTime*.0009).r*.7+texture2D(uNoise,u*2.7-uTime*.0012).r*.3;float lo=mix(.6,.28,uCloud);float k=smoothstep(lo,lo+.14,n);float e=smoothstep(lo+.02,lo+.3,n);vec3 cc=mix(uHor*1.12+uSunCol*.22*uSunVis,mix(uHor,uSky,.35)*.86,e);cc=mix(cc,cc*vec3(.5,.54,.62),uCloud*.7);c=mix(c,cc,k*smoothstep(.0,.16,y)*(.75+.25*uCloud));}
c=mix(uFogCol,c,smoothstep(-.03,.11,y));c+=uFlash;gl_FragColor=vec4(c,1.);}` });
    const d = new T.Mesh(new T.SphereGeometry(10, 32, 20), m); d.frustumCulled = false; d.renderOrder = -10; return d;
  }
  /** short-lived light: explosions, muzzle flashes */
  pulse(p: T.Vector3, col: number, r: number, sec: number) { if (this.lamps.length > 10) this.lamps.shift(); this.lamps.push({ p: p.clone(), c: new T.Color(col), r, t: sec, T: sec }); }
  /** static lamps near the camera, sorted nearest first; provided by the world each few frames */
  practical: { p: T.Vector3; c: T.Color; r: number }[] = []; private world: { nearLamps(p: T.Vector3, out: any[], n: number): any } | null = null; private lampT = 0;
  /** 0 outside, 1 in the workshop: warm strip lights instead of sky */ indoor = 0; interior: { p: T.Vector3; c: T.Color; r: number }[] = [];
  near(w: any, p: T.Vector3) { if (this.lampT++ % 8) return; w.nearLamps(p, this.practical, 5); }
  head: { p: T.Vector3; c: T.Color; r: number } | null = null;
  colourBlind(k: number) { this.mFin.uniforms.uCB.value = k; }
  sunDir(h = this.hour, out = new T.Vector3()) { let a = (h - 6.1) / 13.2 * Math.PI; if (h < 5.6 || h > 19.8) a = ((h + (h < 12 ? 24 : 0)) - 19.8) / 9.8 * Math.PI; return out.set(Math.cos(a) * .85, Math.max(.16, Math.sin(a) * .82), .42 + .3 * Math.max(0, Math.sin(a))).normalize(); }
  updateEnv(dt: number) {
    if (this.timeFlow) this.hour = (this.hour + dt * 24 / this.dayLen) % 24;
    const wk = { clear: [0, .12, 0, 0], cloudy: [0, .65, .15, 0], rain: [.7, .9, .4, 0], storm: [1, 1, .55, 0], fog: [0, .5, 1, 0], heat: [0, 0, 0, 1] }[this.weather]; this.rain = damp(this.rain, wk[0], .5, dt); this.cloud = damp(this.cloud, wk[1], .4, dt); this.mist = damp(this.mist, wk[2], .4, dt); this.heat = damp(this.heat, wk[3], .4, dt);
    const h = this.hour; let i = KEYS.length - 1; while (i > 0 && KEYS[i].h > h) i--; const a = KEYS[i], b = KEYS[(i + 1) % KEYS.length], t = smooth(0, 1, (h - a.h) / (((b.h - a.h) + 24) % 24)); const cl = this.cloud; const gray = (k: C3, q: number): C3 => { const l = k[0] * .3 + k[1] * .55 + k[2] * .15; return mix3(k, [l * .92, l * .97, l * 1.06], q); };
    const sunC = mix3(a.sun, b.sun, t), si = lerp(a.si, b.si, t) * (1 - cl * .72), sky = gray(mix3(a.sky, b.sky, t), cl * .7), hor = gray(mix3(a.hor, b.hor, t), cl * .6), hem = gray(mix3(a.hemi, b.hemi, t), cl * .4), gnd = mix3(a.gnd, b.gnd, t), night = lerp(a.night, b.night, t); const dim = 1 - cl * .28 * (1 - night);
    // sun/moon hand-over: fade the key light out while it jumps from sun to moon
    const swap = Math.min(1, Math.abs(h - 5.6) / .35, Math.abs(h - 19.8) / .35);
    this.sunDir(h, G.uSunDir.value); this.sun.color.setRGB(...sunC); this.sun.intensity = si * swap; G.uSunCol.value.setRGB(...sunC).multiplyScalar(si / 3.2 * swap); G.uSunVis.value = (1 - cl * .85) * swap; G.uSky.value.setRGB(...sky).multiplyScalar(dim); G.uHor.value.setRGB(...hor).multiplyScalar(dim); G.uGnd.value.setRGB(...gnd); G.uFogCol.value.setRGB(...mix3(hor, sky, .22)).multiplyScalar(dim);
    this.hemi.color.setRGB(...hem); this.hemi.groundColor.setRGB(...gnd); this.hemi.intensity = lerp(a.hi, b.hi, t) * dim * 1.15; G.uFog.value = .00085 * lerp(a.fog, b.fog, t) * (1 + this.mist * 3.2) * this.mood.haze; G.uNight.value = Math.max(night, cl * .35 * this.rain); G.uWet.value = damp(G.uWet.value, this.rain, this.rain > G.uWet.value ? .35 : .05, dt); G.uGust.value = .5 + this.rain * 1.2 + cl * .3; G.uCloudShade.value = .3 * (1 - cl); G.uTint.value.copy(this.mood.tint);
    if (this.weather === 'storm' && Math.random() < dt * .12) this.flash = 1; this.flash = Math.max(0, this.flash - dt * 3.2); (this.dome.material as T.ShaderMaterial).uniforms.uCloud.value = cl; (this.dome.material as T.ShaderMaterial).uniforms.uFlash.value = this.flash * .7; this.hemi.intensity += this.flash * 2; if (this.indoor > .01) { const q = this.indoor; this.hemi.color.lerp(new T.Color(1, .9, .76), q * .75); this.hemi.groundColor.lerp(new T.Color(.62, .5, .42), q * .8); this.hemi.intensity = lerp(this.hemi.intensity, 1.5, q); }
    const f = this.mFin.uniforms; this.exposure = lerp(a.exp, b.exp, t) * (1 + this.eye * .55); f.uExp.value = this.exposure; { const p = FV.copy(this.cam.position).addScaledVector(G.uSunDir.value, 900).project(this.cam), on = p.z < 1 && Math.abs(p.x) < 1.15 && Math.abs(p.y) < 1.15 && night < .3 && this.uw < .1 && this.indoor < .2 ? this.sunSeen * G.uSunVis.value : 0; f.uFl.value.set(p.x * .5 + .5, p.y * .5 + .5, damp(f.uFl.value.z, on * (this.quality ? 1 : 0), 9, dt), this.cam.aspect); } f.uGrade.value.set(...mix3(a.grade, b.grade, t)); f.uSat.value = lerp(a.sat, b.sat, t) * this.mood.sat * (1 - this.slow * .35); f.uBloom.value = (this.bloom + night * .28); f.uVig.value = this.vig + this.slow * .25; f.uSpeed.value = this.speed; f.uHurt.value = this.hurt; f.uUw.value = this.uw; f.uHeat.value = this.heat;
    if (this.uw > 0) { G.uFog.value = lerp(G.uFog.value, .02, this.uw); G.uFogCol.value.lerp(new T.Color(.03, .3, .38).multiplyScalar(1 - night * .7), this.uw); }
    // lamps
    for (const l of this.lamps) l.t -= dt; this.lamps = this.lamps.filter(l => l.t > 0); let n = 0; const P = G.uLampP.value, C = G.uLampC.value; for (const l of this.lamps) { if (n >= LAMPS) break; const k = l.t / l.T; P[n].set(l.p.x, l.p.y, l.p.z, l.r); C[n++].copy(l.c).multiplyScalar(k * k * 3); } if (this.head && G.uNight.value > .1 && n < LAMPS) { P[n].set(this.head.p.x, this.head.p.y, this.head.p.z, this.head.r); C[n++].copy(this.head.c).multiplyScalar(G.uNight.value); } if (this.indoor > .05) for (const l of this.interior) { if (n >= LAMPS) break; P[n].set(l.p.x, l.p.y, l.p.z, l.r); C[n++].copy(l.c).multiplyScalar(this.indoor); } else if (G.uNight.value > .1) for (const l of this.practical) { if (n >= LAMPS) break; P[n].set(l.p.x, l.p.y, l.p.z, l.r); C[n++].copy(l.c).multiplyScalar(G.uNight.value); } G.uLampN.value = n; for (; n < LAMPS; n++) P[n].set(0, -9999, 0, 1);
    // shadow frustum follows focus, snapped to texels
    const R = this.shadowR, s = this.sun, cs = s.shadow.camera; if (cs.right !== R) { cs.left = cs.bottom = -R; cs.right = cs.top = R; cs.near = 1; cs.far = 420; cs.updateProjectionMatrix(); } const tx = 2 * R / s.shadow.mapSize.x, D = G.uSunDir.value, up = new T.Vector3(0, 1, 0), X = new T.Vector3().crossVectors(up, D).normalize(), Y = new T.Vector3().crossVectors(D, X); const fx = Math.round(this.focus.dot(X) / tx) * tx, fy = Math.round(this.focus.dot(Y) / tx) * tx, fz = this.focus.dot(D); s.target.position.set(0, 0, 0).addScaledVector(X, fx).addScaledVector(Y, fy).addScaledVector(D, fz); s.position.copy(s.target.position).addScaledVector(D, 200); s.target.updateMatrixWorld();
  }
  private pass(m: T.ShaderMaterial, to: T.WebGLRenderTarget | null) { this.quad.material = m; this.r.setRenderTarget(to); this.r.render(this.qs, this.qc); }
  render() {
    if (this.lost) return; const r = this.r; this.timeStart(); r.info.reset(); r.autoClear = true; r.setRenderTarget(this.rt); r.render(this.scene, this.cam); r.shadowMap.autoUpdate = false; r.autoClear = false;
    let src = this.rt; this.b.forEach((b, i) => { this.mDown.uniforms.t.value = src.texture; this.mDown.uniforms.px.value.set(1 / b.width, 1 / b.height); this.mDown.uniforms.th.value = i ? 0 : .95; this.pass(this.mDown, b); src = b; });
    for (let i = this.b.length - 1; i > 0; i--) { this.mUp.uniforms.t.value = this.b[i].texture; this.mUp.uniforms.px.value.set(1 / this.b[i].width, 1 / this.b[i].height); this.mUp.uniforms.k.value = .85; this.pass(this.mUp, this.b[i - 1]); }
    const f = this.mFin.uniforms; f.t.value = this.rt.texture; f.b.value = this.b[0].texture; f.px.value.set(1 / this.w, 1 / this.h); f.uAA.value = this.quality >= 3 ? 0 : 1; this.pass(this.mFin, null); r.shadowMap.autoUpdate = true; this.timeEnd();
  }
}
