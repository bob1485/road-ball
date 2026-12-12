// Road Ball – de organiske bolde (ejerens ønske, dec. 2026): bløde, levende bolde, der bobler og vrikker, og som kan købes i shoppen.
// Bolden er en almindelig kugle, som bøjes på grafikkortet (3D-støj i vertex-shaderen) og farves per style i fragment-shaderen –
// stadig ÉN tegning (ét tegnekald), og støjen regnes kun én gang per pixel. Bruges af spillet (bolden på vejen), af logoets og
// "Style your ball"-forhåndsvisningens lille 3D-visning og af scriptet, der laver shoppens billeder (balls/<navn>.webp).
// Stjerne-tilstanden er uændret (ejerens ønske): under stjernen bliver bolden den sædvanlige regnbuebold.
import * as THREE from 'three';

// Navn (i spillet), pris (mønter), en flad farve (kun en nødløsning i de gamle 2D-tegninger) og glødens farve (Glow-tilvalget –
// farvevælgerne er skjult for en organisk bold, så den gløder i sin egen farve)
export const ORG = {
  Slime:     { name: 'Toxic Slime',  price: 0,    flat: '#5fcf1a', glow: '#8dff3a' }, // gratis (standardbolden 11.–12. dec. 2026)
  Jelly:     { name: 'Gummy Jelly',  price: 500,  flat: '#e0457a', glow: '#ff5fa2' },
  Cell:      { name: 'Living Cell',  price: 600,  flat: '#3fc7c0', glow: '#45ffe6' },
  Lava:      { name: 'Molten Lava',  price: 750,  flat: '#3a1d14', glow: '#ff7a1a' },
  Plasma:    { name: 'Plasma Core',  price: 900,  flat: '#3a1680', glow: '#a46bff' },
  GalaxyGoo: { name: 'Galaxy Goo',   price: 0,    flat: '#141a4a', glow: '#7f9bff' }, // gratis – standardbolden MED glød (ejerens ønske, 12. dec. 2026)
  Metal:     { name: 'Liquid Metal', price: 1500, flat: '#b9bfd6', glow: '#d8e6ff' },
  // Den sjældne, episke bold (ejerens ønske, 12. dec. 2026 – afløser 💎 Pure til 10.000): rare = gyldent kort og 💎 RARE-mærke,
  // og den hemmelige nøgle låser den aldrig op
  Opal:      { name: 'Mystic Opal',  price: 10000, flat: '#141a3a', glow: '#ffd36b', rare: true },
};
export const isOrg = id => Object.prototype.hasOwnProperty.call(ORG, id);

const NOISE = `
vec3 mod289(vec3 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 mod289(vec4 x){return x-floor(x*(1.0/289.0))*289.0;}
vec4 permute(vec4 x){return mod289(((x*34.0)+1.0)*x);}
vec4 taylorInvSqrt(vec4 r){return 1.79284291400159-0.85373472095314*r;}
float snoise(vec3 v){
  const vec2 C=vec2(1.0/6.0,1.0/3.0); const vec4 D=vec4(0.0,0.5,1.0,2.0);
  vec3 i=floor(v+dot(v,C.yyy)); vec3 x0=v-i+dot(i,C.xxx);
  vec3 g=step(x0.yzx,x0.xyz); vec3 l=1.0-g; vec3 i1=min(g.xyz,l.zxy); vec3 i2=max(g.xyz,l.zxy);
  vec3 x1=x0-i1+C.xxx; vec3 x2=x0-i2+C.yyy; vec3 x3=x0-D.yyy;
  i=mod289(i);
  vec4 p=permute(permute(permute(i.z+vec4(0.0,i1.z,i2.z,1.0))+i.y+vec4(0.0,i1.y,i2.y,1.0))+i.x+vec4(0.0,i1.x,i2.x,1.0));
  float n_=0.142857142857; vec3 ns=n_*D.wyz-D.xzx;
  vec4 j=p-49.0*floor(p*ns.z*ns.z); vec4 x_=floor(j*ns.z); vec4 y_=floor(j-7.0*x_);
  vec4 x=x_*ns.x+ns.yyyy; vec4 y=y_*ns.x+ns.yyyy; vec4 h=1.0-abs(x)-abs(y);
  vec4 b0=vec4(x.xy,y.xy); vec4 b1=vec4(x.zw,y.zw);
  vec4 s0=floor(b0)*2.0+1.0; vec4 s1=floor(b1)*2.0+1.0; vec4 sh=-step(h,vec4(0.0));
  vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy; vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;
  vec3 p0=vec3(a0.xy,h.x); vec3 p1=vec3(a0.zw,h.y); vec3 p2=vec3(a1.xy,h.z); vec3 p3=vec3(a1.zw,h.w);
  vec4 norm=taylorInvSqrt(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));
  p0*=norm.x; p1*=norm.y; p2*=norm.z; p3*=norm.w;
  vec4 m=max(0.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.0); m=m*m;
  return 42.0*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));
}
float hash3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float jig(vec3 p){return uJig*0.075*sin(p.y*7.0-uTime*17.0+p.x*2.0);}  // rystelsen efter en landing (uJig 0..1)
// Formen (ejerens valg, 11. dec. 2026 – "D · Extra lopsided blob"): FÅ, STORE, skæve buler, der langsomt ændrer sig
// (lav frekvens, stor udsving: radius ca. ±18 %). Hver style lægger kun lidt af sin egen overflade ovenpå.
float lump(vec3 p){return 0.23*(0.75*snoise(p*0.5+vec3(uTime*0.16,uTime*0.22,-uTime*0.12))+0.25*snoise(p*0.9-vec3(uTime*0.1,0.0,uTime*0.27)));}
`;

// Hver style: disp(p) = hvor langt overfladen buler ud (p = punkt på enhedskuglen); sPrep() sætter farve (sCol), ruhed (sRgh)
// og glød (sE0 + sE1 · kant^sEp) – regnet én gang per pixel. mat = materialets faste værdier.
const STYLES = {
  Jelly: {
    mat: { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, sheen: 1, sheenColor: 0xff9ad0, sheenRoughness: 0.4, transparent: true, opacity: 0.84 },
    bubbles: 0xffd6ec,
    disp: `float disp(vec3 p){return lump(p)+jig(p)*1.25;}`,
    prep: `void sPrep(){float n=snoise(vObj*2.0+uTime*0.25);sCol=mix(vec3(0.62,0.01,0.16),vec3(0.95,0.18,0.42),0.5+0.5*n);sRgh=0.12;
      vec3 A=vec3(0.55,0.03,0.18),B=vec3(1.0,0.55,0.78);sE0=A*0.9;sE1=B*0.45-A*0.55;sEp=1.0;}`,
  },
  Slime: {
    mat: { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.03 },
    disp: `float disp(vec3 p){float b=max(snoise(p*2.2-vec3(0.0,uTime*0.8,uTime*0.4)),0.0);return lump(p)+0.0132*b*b+jig(p);}`,
    prep: `void sPrep(){float t=smoothstep(-0.127,0.207,vDisp);vec3 c=mix(vec3(0.02,0.16,0.01),vec3(0.22,0.85,0.02),t);
      c=mix(c,vec3(0.7,1.0,0.25),smoothstep(0.143,0.219,vDisp)*0.8);
      float bits=smoothstep(0.55,0.72,snoise(vObj*6.0+vec3(0.0,uTime*0.3,0.0)));sCol=mix(c,vec3(0.01,0.08,0.0),bits*0.8);
      sRgh=0.06;sE0=vec3(0.12,0.5,0.0)*0.12;sE1=vec3(0.12,0.5,0.0)*0.55;sEp=1.0;}`,
  },
  Lava: {
    mat: { roughness: 0.8 },
    disp: `float crack(vec3 p){return 1.0-abs(snoise(p*2.1+vec3(0.0,uTime*0.12,0.0)));}
      float disp(vec3 p){float c=crack(p);float bub=max(snoise(p*4.0+vec3(0.0,uTime*1.1,0.0)),0.0);
      return lump(p)-0.05*pow(c,7.0)+0.006*bub*bub+jig(p)*0.6;}`,
    prep: `void sPrep(){float m=clamp(pow(crack(vObj),10.0)+0.7*pow(1.0-abs(snoise(vObj*5.5-vec3(uTime*0.1,0.0,0.0))),16.0),0.0,1.0);
      float v=0.5+0.5*snoise(vObj*7.0);sCol=mix(mix(vec3(0.03,0.018,0.016),vec3(0.09,0.05,0.04),v),vec3(0.9,0.25,0.02),m);
      sRgh=mix(0.9,0.35,m);float pulse=0.8+0.2*sin(uTime*3.0+vObj.x*5.0);
      sE0=(vec3(1.0,0.28,0.02)*m*1.1+vec3(1.0,0.75,0.25)*pow(m,4.0)*0.6)*pulse+vec3(0.25,0.03,0.0)*0.08;sE1=vec3(0.25,0.03,0.0)*0.3;sEp=1.0;}`,
  },
  Cell: {
    mat: { roughness: 0.25, clearcoat: 0.9, clearcoatRoughness: 0.1, sheen: 1, sheenColor: 0x7ffff0, sheenRoughness: 0.5, transparent: true, opacity: 0.92 },
    disp: `float disp(vec3 p){return lump(p)+0.02*sin(uTime*2.4)+jig(p)*1.1;}`,
    prep: `void sPrep(){vec3 c=vec3(0.05,0.55,0.5);
      float vein=pow(1.0-abs(snoise(vObj*4.0+uTime*0.1)),12.0);c=mix(c,vec3(0.5,1.0,0.9),vein*0.6);
      float nuc=smoothstep(0.38,0.6,snoise(vObj*2.3+vec3(0.0,uTime*0.22,uTime*0.1)));c=mix(c,vec3(0.3,0.03,0.4),nuc);
      float dots=smoothstep(0.72,0.82,snoise(vObj*10.0+uTime*0.4));sCol=mix(c,vec3(0.9,1.0,0.7),dots*0.8);
      sRgh=0.25;sE0=vec3(0.0,0.12,0.11);sE1=vec3(0.25,1.0,0.9)*0.75;sEp=1.4;}`,
  },
  Plasma: {
    mat: { roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.08 },
    disp: `float disp(vec3 p){return lump(p)+jig(p)*1.25;}`,
    prep: `void sPrep(){float f1=1.0-abs(snoise(vObj*2.0+vec3(uTime*0.6,-uTime*0.4,uTime*0.3)));
      float f2=1.0-abs(snoise(vObj*3.7-vec3(0.0,uTime*0.9,uTime*0.5)));float L=pow(f1,16.0)+0.7*pow(f2,20.0);
      sCol=vec3(0.03,0.005,0.09);sRgh=0.2;
      sE0=mix(vec3(0.45,0.2,1.0),vec3(0.2,0.85,1.0),f2)*L*1.2+vec3(1.0)*pow(f1,70.0)*0.8+vec3(0.16,0.02,0.42)*0.25;
      sE1=vec3(0.16,0.02,0.42)*0.9;sEp=1.0;}`,
  },
  GalaxyGoo: {
    mat: { roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.03 },
    disp: `float disp(vec3 p){return lump(p)+jig(p)*1.25;}`,
    prep: `void sPrep(){float n1=snoise(vObj*1.7+vec3(0.0,uTime*0.12,0.0));float n2=snoise(vObj*3.1-uTime*0.08);
      vec3 neb=mix(vec3(0.32,0.02,0.5),vec3(0.02,0.35,0.8),0.5+0.5*n2)*smoothstep(-0.2,0.9,n1)*0.75;
      neb+=vec3(0.9,0.2,0.6)*pow(max(n2,0.0),3.0)*0.5;
      vec3 sp=vObj*26.0;vec3 id=floor(sp);float h=hash3(id);vec3 f=fract(sp)-0.5;
      float star=smoothstep(0.24,0.0,length(f))*step(0.9,h)*(0.55+0.45*sin(uTime*3.0+h*40.0));
      sCol=vec3(0.004,0.004,0.025);sRgh=0.1;sE0=neb+vec3(1.0)*star*1.3;sE1=vec3(0.35,0.45,1.0)*0.6;sEp=2.0;}`,
  },
  Metal: {
    mat: { roughness: 0.04, metalness: 1 },
    disp: `float disp(vec3 p){float r=0.022*sin(dot(p,vec3(0.8,0.3,0.5))*11.0-uTime*5.0)+0.018*sin(dot(p,vec3(-0.4,0.9,0.2))*13.0-uTime*6.3);
      return lump(p)+0.12*r+jig(p)*1.3;}`,
    prep: `void sPrep(){sCol=vec3(0.95,0.96,1.0);sRgh=0.04;sE0=vec3(0.0);sE1=vec3(0.0);sEp=1.0;}`,
  },
  // Mystic Opal (den sjældne bold – ejerens ønske, dec. 2026): en sort opal – mørkeblåt glas med opalens lysende "ild": pletter i alle
  // regnbuens farver, der glider, skifter farve og blinker, mens bolden ruller, små funklende glimt, en regnbueskinnende hinde
  // (iridescence) og en svag guldglød i kanten. (Valgt frem for en hvid perlemor-opal, som lignede krymmel.)
  Opal: {
    mat: { roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 1, iridescenceIOR: 1.4, iridescenceThicknessRange: [200, 600] },
    disp: `float disp(vec3 p){return lump(p)+jig(p)*1.2;}`,
    prep: `vec3 rbw(float h){return clamp(abs(mod(h*6.0+vec3(0.0,4.0,2.0),6.0)-3.0)-1.0,0.0,1.0);}
      void sPrep(){float n1=snoise(vObj*1.6+vec3(0.0,uTime*0.05,0.0));float n2=snoise(vObj*3.0-vec3(uTime*0.07,0.0,uTime*0.05));
      float n3=snoise(vObj*7.0+vec3(uTime*0.1));
      vec3 fire=rbw(fract(n1*0.9+n3*0.12+uTime*0.04));float pat=smoothstep(-0.15,0.45,n2)*(0.65+0.35*sin(uTime*1.5+n1*7.0));
      pat*=0.7+0.3*smoothstep(-0.3,0.4,n3);
      vec3 sp=vObj*24.0;vec3 id=floor(sp);float h=hash3(id);vec3 f=fract(sp)-0.5;
      float glint=smoothstep(0.22,0.0,length(f))*step(0.92,h)*(0.5+0.5*sin(uTime*4.0+h*50.0));
      sCol=mix(vec3(0.02,0.03,0.09),fire*0.6,pat*0.9);sRgh=0.06;
      sE0=fire*pat+vec3(1.0,0.95,0.8)*glint*1.6;sE1=vec3(1.0,0.8,0.4)*0.55;sEp=2.0;}`,
  },
};

// Fælles værdier, som spillet (eller 3D-visningen) sætter hvert billede: tid, rystelse, glød (Glow-tilvalget) og jorden:
// uGround = 1 → bolden står på noget; uDown = "nedad" i boldens egne koordinater (orgSetDown). Så flyttes hele bolden, så punktet nederst
// rører jorden – en skæv bold synker ikke ned i vejen og svæver ikke, men vipper op og ned, mens den ruller hen over sine buler.
export const orgUniforms = () => ({ uTime: { value: 0 }, uJig: { value: 0 }, uGlow: { value: new THREE.Color(0) },
  uDown: { value: new THREE.Vector3(0, -1, 0) }, uGround: { value: 0 } });
const _dq = new THREE.Quaternion();
export function orgSetDown(U, worldQuat) { U.uDown.value.set(0, -1, 0).applyQuaternion(_dq.copy(worldQuat).invert()); }

export function orgMaterial(key, envTex, U) {
  const st = STYLES[key];
  const mat = new THREE.MeshPhysicalMaterial(Object.assign({ color: 0xffffff, metalness: 0, envMap: envTex || null, envMapIntensity: 1 }, st.mat));
  mat.onBeforeCompile = sh => {
    sh.uniforms.uTime = U.uTime; sh.uniforms.uJig = U.uJig; sh.uniforms.uGlow = U.uGlow; sh.uniforms.uDown = U.uDown; sh.uniforms.uGround = U.uGround;
    const head = `\nuniform float uTime; uniform float uJig; uniform vec3 uGlow; uniform vec3 uDown; uniform float uGround; varying vec3 vObj; varying float vDisp;\n${NOISE}\n${st.disp}\n`;
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>' + head)
      .replace('#include <beginnormal_vertex>', `
        float sR = length(position); vec3 sp0 = position / sR;
        vec3 sT = normalize(cross(sp0, abs(sp0.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
        vec3 sB = normalize(cross(sp0, sT));
        vec3 spA = normalize(sp0 + sT * 0.015); vec3 spB = normalize(sp0 + sB * 0.015);
        float sd0 = disp(sp0);
        vec3 sP0 = sp0 * (1.0 + sd0); vec3 sPA = spA * (1.0 + disp(spA)); vec3 sPB = spB * (1.0 + disp(spB));
        vec3 objectNormal = normalize(cross(sPA - sP0, sPB - sP0));
        if (dot(objectNormal, sp0) < 0.0) objectNormal = -objectNormal;
        vObj = sp0; vDisp = sd0;
        float sdG = uGround > 0.5 ? disp(normalize(uDown)) : 0.0; // hvor meget bolden buler ud lige nedad (jorden)`)
      .replace('#include <begin_vertex>', 'vec3 transformed = (sP0 - uDown * sdG) * sR;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>${head}\nvec3 sCol; float sRgh; vec3 sE0; vec3 sE1; float sEp;\n${st.prep}\n`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n sPrep(); diffuseColor.rgb = sCol;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = sRgh;')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        { float sFr = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 2.5);
          totalEmissiveRadiance += sE0 + sE1 * pow(sFr, sEp) + uGlow * (0.35 + 0.65 * sFr); }`);
  };
  mat.customProgramCacheKey = () => 'rbOrg-' + key;
  return mat;
}

// Små luftbobler inde i geléen (fast i boldens egne koordinater, så de ruller med) – ét ekstra tegnekald, kun for Gummy Jelly
export function orgBubbles(key, radius) {
  const st = STYLES[key]; if (!st || !st.bubbles) return null;
  const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), new THREE.MeshBasicMaterial({ color: st.bubbles }), 22);
  const o = new THREE.Object3D();
  for (let i = 0; i < 22; i++) {
    const u = Math.random() * 2 - 1, a = Math.random() * 6.283, r = (0.25 + Math.random() * 0.5) * radius, c = Math.sqrt(1 - u * u);
    o.position.set(Math.cos(a) * c * r, u * r, Math.sin(a) * c * r); o.scale.setScalar((0.025 + Math.random() * 0.05) * radius);
    o.updateMatrix(); im.setMatrixAt(i, o.matrix);
  }
  return im;
}

// En blød nattehimmel at spejle: violet top, mørk bund, et par lyspaneler og en tynd guldkant i horisonten (spillets guld).
// Laves én gang per tegneflade (PMREM) – kun når en organisk bold er valgt.
export function orgEnv(renderer) {
  const s = new THREE.Scene(), geo = new THREE.SphereGeometry(10, 96, 64), col = [], p = geo.attributes.position, c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / 10, x = p.getX(i) / 10;
    if (y > 0) c.setRGB(0.08 + 0.3 * y + 0.1 * x, 0.07 + 0.22 * y, 0.3 + 0.55 * y); else c.setRGB(0.05 - 0.04 * y, 0.04, 0.09 + 0.05 * x);
    const band = Math.exp(-Math.pow(y / 0.035, 2));
    c.r += 0.9 * band; c.g += 0.5 * band; c.b += 0.08 * band;
    col.push(c.r, c.g, c.b);
  }
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  const sky = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide });
  s.add(new THREE.Mesh(geo, sky));
  const parts = [];
  const panel = (x, y, z, w, h, r, g, b) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); parts.push(m);
  };
  panel(-5, 6, 4, 5, 3, 3, 3, 3.2); panel(6, 3, -3, 2, 4, 1.2, 1.5, 3); panel(0, 8, -6, 6, 1.5, 2, 1.6, 1);
  panel(-6, -1, -5, 3, 2, 1.4, 0.4, 1.2); panel(5, 7, 5, 1.2, 5, 2.5, 2.5, 2.5); panel(0, -6, 4, 6, 3, 0.25, 0.2, 0.5);
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, 0.02);
  pm.dispose(); geo.dispose(); sky.dispose();
  for (const m of parts) { m.geometry.dispose(); m.material.dispose(); }
  return rt;
}
