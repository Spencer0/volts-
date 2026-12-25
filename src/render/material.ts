/** The one material family used by (almost) everything: soft-ramp cartoon lighting, surface codes in vertex alpha, sky reflections, wetness, lamps, headlights, aerial fog. */
import { MeshLambertMaterial, Vector3, Color, Vector4, DataTexture, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, DoubleSide, FrontSide, Texture } from 'three';
import { hash2 } from '../core/math';
export const LAMPS = 6;
function noiseTex() { const n = 128, d = new Uint8Array(n * n * 4); const layer = (f: number, x: number, y: number, o: number) => { const u = x / n * f, v = y / n * f, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, s = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), h = (p: number, q: number) => hash2((p + f) % f + o * 91, (q + f) % f + o * 37); return (h(i, j) * (1 - s) + h(i + 1, j) * s) * (1 - t) + (h(i, j + 1) * (1 - s) + h(i + 1, j + 1) * s) * t; }; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const k = (y * n + x) * 4; const a = layer(4, x, y, 1) * .5 + layer(8, x, y, 2) * .27 + layer(16, x, y, 3) * .15 + layer(32, x, y, 4) * .08; d[k] = a * 255; d[k + 1] = (layer(16, x, y, 5) * .6 + layer(64, x, y, 6) * .4) * 255; d[k + 2] = layer(8, x, y, 7) * 255; d[k + 3] = 255; } const t = new DataTexture(d, n, n, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
/** Shared uniforms. One set for the whole game; Sky updates them every frame. */
export const G = {
  uTime: { value: 0 }, uNoise: { value: noiseTex() as Texture }, uSunDir: { value: new Vector3(.4, .8, .3) }, uSunCol: { value: new Color(1, .95, .8) }, uSky: { value: new Color(.35, .62, 1) }, uHor: { value: new Color(.8, .9, 1) }, uGnd: { value: new Color(.4, .38, .3) },
  uFogCol: { value: new Color(.75, .87, 1) }, uFog: { value: .0009 }, uFogH: { value: .012 }, uNight: { value: 0 }, uWet: { value: 0 }, uWind: { value: new Vector3(1, 0, .4) }, uGust: { value: .5 },
  uHeadP: { value: new Vector3() }, uHeadD: { value: new Vector3(0, 0, -1) }, uHeadI: { value: 0 }, uHeadC: { value: new Color(1, .93, .75) }, uBrakeI: { value: 0 },
  uLampP: { value: Array.from({ length: LAMPS }, () => new Vector4(0, -999, 0, 1)) }, uLampC: { value: Array.from({ length: LAMPS }, () => new Color(0, 0, 0)) }, uLampN: { value: 0 }, uTint: { value: new Color(1, 1, 1) }, uCloudShade: { value: .35 }, uSunVis: { value: 1 },
  /** how surfaces take light: shadow edge start and end, bands, shine | rim, saturation, lift */ uRamp: { value: new Vector4(-.12, .62, 0, 1) }, uSkin: { value: new Vector4(1, 1, 0, 0) },
};
export const ENV_GLSL = /* glsl */`
uniform float uTime,uFog,uFogH,uNight,uWet,uHeadI,uLampN,uCloudShade,uSunVis,uBrakeI;uniform sampler2D uNoise;uniform vec3 uWind,uSunDir,uSunCol,uSky,uHor,uGnd,uFogCol,uHeadP,uHeadD,uHeadC,uTint;uniform vec4 uRamp,uSkin;uniform vec4 uLampP[${LAMPS}];uniform vec3 uLampC[${LAMPS}];
vec3 skyEnv(vec3 r){vec3 c=r.y>0.?mix(uHor,uSky,smoothstep(0.,.55,r.y)):mix(uHor,uGnd,smoothstep(0.,-.25,r.y));return c+uSunCol*pow(max(dot(r,uSunDir),0.),24.)*.35*uSunVis;}
vec3 applyFog(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);d/=L;float h=max(0.,exp(-max(wp.y-6.,0.)*uFogH));float f=1.-exp(-pow(L*uFog*(.45+.55*h),1.35));float s=pow(max(dot(d,uSunDir),0.),6.);return mix(c,uFogCol+uSunCol*s*.35*uSunVis,clamp(f,0.,.96));}
vec3 lampLight(vec3 p,vec3 n){vec3 o=vec3(0.);
 if(uLampN>0.)for(int i=0;i<${LAMPS};i++){vec3 d=uLampP[i].xyz-p;float r=uLampP[i].w,q=dot(d,d);if(q<r*r){float a=1.-q/(r*r);o+=uLampC[i]*a*a*(.35+.65*max(dot(n,d)/(sqrt(q)+.01),0.));}}
 if(uHeadI>0.){vec3 d=p-uHeadP;float L=length(d);vec3 e=d/(L+.001);float c=dot(e,uHeadD);float k=smoothstep(.72,.97,c)*max(0.,1.-L/75.)*(L/(L+4.));vec3 sd=normalize(cross(uHeadD,vec3(0.,1.,0.)));float lat=dot(e,sd);k*=.55+.45*smoothstep(.0,.09,abs(lat))+.25*smoothstep(.95,1.,c);o+=uHeadC*k*uHeadI*(.3+.7*max(dot(n,-e),0.))*2.2;
  float b=max(0.,1.-length(d+uHeadD*3.5)/9.)*max(-dot(normalize(d+uHeadD*2.),uHeadD),0.);o+=vec3(1.,.08,.03)*b*uBrakeI;}
 return o;}
`;
export interface MatOpts { double?: boolean; transparent?: boolean; map?: Texture; sway?: boolean; detail?: number; depthWrite?: boolean; polygonOffset?: number; opacity?: number; vertexHead?: string; vertexBody?: string; normalBody?: string; fragBody?: string; uniforms?: Record<string, any>; key?: string; mapNight?: number; }
/** Make a material. Geometry must have GB-style `color` (rgb + surface code in alpha). */
export function uber(o: MatOpts = {}) {
  const m = new MeshLambertMaterial({ vertexColors: true, side: o.double ? DoubleSide : FrontSide, transparent: !!o.transparent, map: o.map ?? null, depthWrite: o.depthWrite ?? !o.transparent, opacity: o.opacity ?? 1 });
  if (o.polygonOffset) { m.polygonOffset = true; m.polygonOffsetFactor = -o.polygonOffset; m.polygonOffsetUnits = -o.polygonOffset; }
  m.customProgramCacheKey = () => 'uber' + (o.key ?? '') + (o.map ? 1 : 0) + (o.sway === false ? 0 : 1) + (o.detail ?? 1) + (o.mapNight ?? 0);
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, o.uniforms ?? {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uTime,uGust;uniform vec3 uWind;varying vec3 vW,vL,vWN;varying float vCode;\n${o.vertexHead ?? ''}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvCode=floor(color.a*255./16.+.5);${o.normalBody ?? ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvL=position;${o.vertexBody ?? ''}`)
      .replace('#include <project_vertex>', `vec4 wP=vec4(transformed,1.);vec3 wN=objectNormal;
#ifdef USE_INSTANCING
wP=instanceMatrix*wP;wN=mat3(instanceMatrix)*wN;
#endif
wP=modelMatrix*wP;wN=normalize(mat3(modelMatrix)*wN);
${o.sway === false ? '' : `if(vCode>9.5&&vCode<10.5){float ph=dot(wP.xz,vec2(.13,.17));float k=clamp(vL.y*.035,0.,.6)*uGust;wP.xyz+=uWind*(sin(uTime*1.7+ph)+.5*sin(uTime*3.9+ph*2.7))*k*.35;wP.y+=sin(uTime*2.9+ph*3.)*k*.08;}`}
vW=wP.xyz;vWN=wN;vec4 mvPosition=viewMatrix*wP;gl_Position=projectionMatrix*mvPosition;`)
      .replace('#include <worldpos_vertex>', `#if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)\nvec4 worldPosition=wP;\n#endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW,vL,vWN;varying float vCode;\n${ENV_GLSL}`)
      .replace('#include <color_fragment>', `
float code0=floor(vCode+.5);vec3 vc=vColor.rgb;vc=vc*vc*(.3*vc+.7);if(code0<13.5){vc=max(mix(vec3(dot(vc,vec3(.3,.59,.11))),vc,uSkin.y),0.);vc=mix(vc,vec3(1.),uSkin.z*(1.-.4*vc));}diffuseColor.rgb*=vc;float code=code0;
vec3 an=abs(vWN);${(o.detail ?? 1) ? `vec2 duv=(an.y>an.x&&an.y>an.z)?vL.xz:(an.x>an.z?vL.zy:vL.xy);vec3 nz=texture2D(uNoise,duv*.11).rgb;float ns=nz.r+nz.g*.5-.75;diffuseColor.rgb*=1.+ns*.32*${(o.detail ?? 1).toFixed(2)};` : 'vec3 nz=vec3(.5);'}`)
      .replace('#include <lights_lambert_pars_fragment>', `varying vec3 vViewPosition;struct LambertMaterial{vec3 diffuseColor;float specularStrength;};
void RE_Direct_Lambert(const in IncidentLight directLight,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in LambertMaterial material,inout ReflectedLight rl){float d=dot(gn,directLight.direction);float t=smoothstep(uRamp.x,uRamp.y,d);if(uRamp.z>.5)t=.80*t+.20*smoothstep(.62,.66,d);rl.directDiffuse+=t*directLight.color*BRDF_Lambert(material.diffuseColor);}
void RE_IndirectDiffuse_Lambert(const in vec3 irradiance,const in vec3 gp,const in vec3 gn,const in vec3 gv,const in vec3 gc,const in LambertMaterial material,inout ReflectedLight rl){rl.indirectDiffuse+=irradiance*BRDF_Lambert(material.diffuseColor);}
#define RE_Direct RE_Direct_Lambert
#define RE_IndirectDiffuse RE_IndirectDiffuse_Lambert`)
      .replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;', `
vec3 N=normalize(vWN)*(gl_FrontFacing?1.:-1.),V=normalize(cameraPosition-vW);
float cl=texture2D(uNoise,vW.xz*.0011+uWind.xz*uTime*.0016).r;float shade=1.-uCloudShade*smoothstep(.45,.62,cl);
vec3 alb=diffuseColor.rgb;float up=max(N.y,0.);
float gl=.12,sh=18.,met=0.,emi=0.;
if(code==1.){gl=.35;sh=40.;}else if(code==2.){gl=.55;sh=30.;met=.55;}else if(code==3.){gl=1.;sh=90.;met=.9;}else if(code==4.){gl=.1;sh=8.;}else if(code==5.){gl=1.;sh=120.;met=.45;}else if(code==6.){emi=1.;}else if(code==7.||code==13.){gl=.6;sh=70.;}else if(code==8.){gl=.08;}else if(code==9.||code==10.){gl=.04;sh=6.;}else if(code==11.){gl=.7;sh=60.;met=.3;emi=uNight;}
gl*=uRamp.w;
float wet=uWet*up*(code==12.?1.:.5);float pud=code==12.?wet*smoothstep(.5,.62,texture2D(uNoise,vW.xz*.021).r+up*.02)*(1.-smoothstep(.01,.07,alb.g-max(alb.r,alb.b))):0.;
alb*=1.-wet*.38;gl=mix(gl,1.,max(pud,wet*.35));sh=mix(sh,110.,wet);
float vis=1.;vec3 dd=reflectedLight.directDiffuse;
vec3 col=(dd*shade+reflectedLight.indirectDiffuse)*(1.-met*.55)*(1.-wet*.38);
bool coat=code==7.||code==13.;float nv=max(dot(N,V),0.);float fr=pow(1.-nv,4.);vec3 R=reflect(-V,N);
vec3 env=skyEnv(R);float litf=clamp(dot(dd,vec3(.4))/(dot(alb,vec3(.4))+.001),0.,1.);
col+=env*mix(vec3(1.),alb*1.6,met)*(met*.42+gl*(.05+fr*.55)+pud*(.25+.5*fr));
vec3 H=normalize(uSunDir+V);col+=uSunCol*pow(max(dot(N,H),0.),sh)*gl*litf*shade*(sh*.012+.2)*mix(vec3(1.),alb*1.6,met);if(coat)col+=uSunCol*pow(max(dot(N,H),0.),420.)*2.2*litf*shade+env*fr*.22;
col+=alb*fr*(uHor*.35+uSunCol*.12*uSunVis)*(1.-met)*uSkin.x;
if(uLampN+uHeadI>0.)col+=(alb+pud*.25)*lampLight(vW,N);
col+=diffuseColor.rgb*emi*1.9${o.map && o.mapNight ? `+diffuseColor.rgb*uNight*${o.mapNight.toFixed(2)}` : ''};
if(code==5.)diffuseColor.a*=mix(.55,.95,fr);
${o.fragBody ?? ''}
vec3 outgoingLight=applyFog(col*uTint,vW);`)
      .replace('#include <tonemapping_fragment>', '').replace('#include <colorspace_fragment>', '').replace('#include <fog_fragment>', '');
  };
  return m;
}
