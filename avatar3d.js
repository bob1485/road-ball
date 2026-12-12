// Road Ball – 3D-avatarer (ejerens ønske, dec. 2026: "samme look som resten af spillets grafik")
// Avataren er en lille buste bygget af bløde 3D-former og lyst som spillet. Ansigtet (øjne, bryn, næse, mund, skæg, briller, pynt)
// er avatar.js' egen 2D-tegning, malet på 3D-hovedet som et billede forfra – så blink, blik og munden, der følger lyden, virker som før.
// Hår, ører, hatte og øreringe er rigtige 3D-former. avatar.js tegner stadig alt i 2D, hvis der ikke er WebGL (eller noget går galt).
//
// Koordinater = avatar-enheder: 2D-billedet er 100×100 med (50, 56) = (0, 0, 0); X = x - 50, Y = 56 - y, Z peger mod kameraet.
// Hattene sidder på det, de har under sig: hovedet – eller håret, fx en stor afro (hullOf). Højt hår (pigge, hanekam, knold, swoop)
// gemmes under hatte, der dækker toppen af hovedet, så det aldrig stikker ud gennem hatten.
// Ydelse: ÉN fælles WebGL-tegneflade; former og materialer genbruges (cache), hver avatar er ~10-15 tegninger, og ansigtsbilledet
// tegnes kun igen, når ansigtet faktisk ændrer sig (blink, mund ...). De sidste 20 avatarer huskes; ældre ryddes op. Er enheden
// meget langsom, skifter avatarerne selv til 2D (nødbremse i render); avatar.js sænker også billedraten, hvis tegningen bliver tung.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const AV = window.RoadAvatar, X = AV && AV._3d;
const ELEV = 0.17, TURN = 0.1;                                    // kameraet ser lidt oppefra (ca. 10°); busten og hovedet drejer en anelse
const COVER = new Set([1, 2, 3, 5, 7, 10]);                       // hatte, der dækker toppen af hovedet (kasket, baglæns kasket, hue, høj hat, festhat, cowboyhat)
const SHELL = new Set([1, 2, 3]);                                 // hatte, der sidder helt ned over håret (kasketter, hue)

// ---------- Former og materialer (genbruges) ----------
const geoC = new Map(), matC = new Map();
const geo = (k, f) => { let g = geoC.get(k); if (!g) { g = f(); geoC.set(k, g); } return g; };
const mat = (k, f) => { let m = matC.get(k); if (!m) { m = f(); matC.set(k, m); } return m; };
const std = (color, o = {}) => mat('s' + color + JSON.stringify(o), () => new THREE.MeshStandardMaterial(Object.assign({ color, roughness: 0.6 }, o)));
// En ellipsoide (evt. lidt firkantet) med radier rx, ry, rz og midten i 0
function ell(rx, ry, rz, sq = false, seg = 32) {
  const g = new THREE.SphereGeometry(1, seg, Math.max(8, Math.round(seg * 0.75))), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (sq) { x = Math.sign(x) * Math.abs(x) ** 0.6; y = Math.sign(y) * Math.abs(y) ** 0.6; const L = Math.hypot(x, y, z) || 1; x /= L ** 0.25; y /= L ** 0.25; }
    p.setXYZ(i, x * rx, y * ry, z * rz);
  }
  g.computeVertexNormals(); return g;
}
// En kopi af formen g, flyttet/drejet/skaleret – til at smelte mange små dele sammen til én form (ét tegnekald)
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), UP = new THREE.Vector3(0, 1, 0);
function at(g, pos, rot, scl, dir) {
  if (dir) _q.setFromUnitVectors(UP, dir); else _q.setFromEuler(_e.set(rot ? rot[0] : 0, rot ? rot[1] : 0, rot ? rot[2] : 0));
  _m.compose(new THREE.Vector3(...pos), _q, scl ? new THREE.Vector3(...scl) : new THREE.Vector3(1, 1, 1));
  return g.clone().applyMatrix4(_m);
}
const merge = parts => mergeGeometries(parts);
// Hår- og hatteskal: ellipsoiden skåret til ved et skråt snit (hårgrænsen / hattens kant). Snittet laves i selve formen (ikke i
// shaderen), så kanten bliver glat og kantudjævnet som alt andet. n = snittets retning, d = afstand (det, der er over, beholdes)
function clip(src, n, d) {
  const g = src.index ? src.toNonIndexed() : src, P = g.attributes.position.array, Nm = g.attributes.normal.array, oP = [], oN = [];
  const put = (i, j, t) => { for (let k = 0; k < 3; k++) { oP.push(P[i * 3 + k] + (j < 0 ? 0 : (P[j * 3 + k] - P[i * 3 + k]) * t)); oN.push(Nm[i * 3 + k] + (j < 0 ? 0 : (Nm[j * 3 + k] - Nm[i * 3 + k]) * t)); } };
  for (let t = 0; t < P.length / 9; t++) {
    const id = [t * 3, t * 3 + 1, t * 3 + 2], sd = id.map(i => P[i * 3] * n.x + P[i * 3 + 1] * n.y + P[i * 3 + 2] * n.z - d), poly = [];
    for (let k = 0; k < 3; k++) {                                  // trekanten skæres af snittet (Sutherland–Hodgman)
      const a = id[k], b = id[(k + 1) % 3], sa = sd[k], sb = sd[(k + 1) % 3];
      if (sa >= 0) poly.push([a, -1, 0]);
      if ((sa >= 0) !== (sb >= 0)) poly.push([a, b, sa / (sa - sb)]);
    }
    for (let k = 1; k + 1 < poly.length; k++) { put(...poly[0]); put(...poly[k]); put(...poly[k + 1]); }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(oP, 3)); out.setAttribute('normal', new THREE.Float32BufferAttribute(oN, 3));
  return out;
}
// Skallen: ellipsoiden (A, B, C) med midten i (0, y, z), skåret til ved et snit, der går gennem fronten i højden yF (verdens-Y) og hælder t
function shell(color, A, B, C, y, z, yF, t, sq, o = {}) {
  const yl = yF - y, zf = C * Math.sqrt(Math.max(0, 1 - (yl / B) ** 2)), L = Math.hypot(1, t), n = new THREE.Vector3(0, 1 / L, -t / L), d = (yl - t * zf) / L;
  const g = geo(`sh${A.toFixed(1)},${B.toFixed(1)},${C.toFixed(1)},${sq},${t.toFixed(2)},${d.toFixed(2)}`, () => clip(ell(A, B, C, sq, 48), n, d));
  const m = new THREE.Mesh(g, std(color, Object.assign({ roughness: 0.8, side: THREE.DoubleSide }, o)));
  m.position.set(0, y, z);
  return { m, yl, zf, W: A * Math.sqrt(Math.max(0, 1 - (yl / B) ** 2)) };
}
let stripeTex = null;
function stripes() {                                               // festhattens striber (deles af alle festhatte)
  if (stripeTex) return stripeTex;
  const cv = document.createElement('canvas'); cv.width = 8; cv.height = 64; const g = cv.getContext('2d');
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffd43b' : '#9b5de5'; g.fillRect(0, i * 8, 8, 8); }
  stripeTex = new THREE.CanvasTexture(cv); stripeTex.colorSpace = THREE.SRGBColorSpace;
  return stripeTex;
}

// ---------- Hovedets mål per ansigtsform (passer til 2D-tegningen) ----------
const FACES = [{ cy: 56, hw: 29, hh: 31 }, { cy: 57, hw: 26, hh: 33 }, { cy: 56, hw: 28, hh: 30, sq: true }, { cy: 57, hw: 33, hh: 28 }]
  .map(f => Object.assign(f, { rz: Math.min(f.hw, f.hh) * 0.92, Yc: 56 - f.cy, Yt: 56 - f.cy + f.hh }));
function headGeo(fi) {                                             // hovedet med ansigtsbilledet lagt på forfra (plan projektion)
  return geo('head' + fi, () => {
    const f = FACES[fi], g = ell(f.hw, f.hh, f.rz, f.sq, 64), uv = g.attributes.uv, p = g.attributes.position;
    g.translate(0, f.Yc, 0);
    for (let i = 0; i < p.count; i++) uv.setXY(i, (p.getX(i) + 50) / 100, (p.getY(i) + 44) / 100);
    return g;
  });
}
// Afroen er så stor, at en hat oven på den ville sidde uden for billedet – med en hat på (undtagen høretelefoner) puster den i stedet ud
// under hatten, ligesom rigtigt hår gør
const afroFull = a => a.hat === 0 || a.hat === 6;
// Hårets yderside, som hatte sidder på: { y, z (midten), a, b, c (radier) }
function hullOf(a) {
  let f = FACES[a.face], k = [1, 1.03, 1.07, 1.07, 1, 1.07, 1, 1.07, 1.07, 1.07, 1.08, 1][a.hair] || 1;
  if (a.hair === 6 && afroFull(a)) return { y: f.Yt - 14, z: -12, a: f.hw + 16, b: f.hw + 14, c: f.rz + 8 };   // afro
  if (a.hair === 6) k = 1.07;                                      // afro under en hat: hatten sidder på hovedet, og afroen puster ud under den
  if (a.hair === 11) return { y: f.Yc, z: 0, a: f.hw * 1.04 + 5, b: f.hh * 1.04 + 5, c: f.rz * 1.04 + 5 };  // krøller
  return { y: f.Yc, z: 0, a: f.hw * k, b: f.hh * k, c: f.rz * k };
}
// Et punkt på en ellipsoide (vinkel th fra toppen, ph rundt om, 0 = forfra) og retningen ud fra den
function onHull(H, th, ph, out = 0) {
  const d = new THREE.Vector3(Math.sin(th) * Math.sin(ph), Math.cos(th), Math.sin(th) * Math.cos(ph));
  const n = new THREE.Vector3(d.x / H.a, d.y / H.b, d.z / H.c).normalize();
  return { p: new THREE.Vector3(d.x * H.a, H.y + d.y * H.b, H.z + d.z * H.c).addScaledVector(n, out), n };
}
// Højden, hvor huens/hattens bund (radius r) passer rundt om håret
const seatY = (H, r) => H.y + H.b * Math.sqrt(Math.max(0, 1 - (r / H.a) ** 2));

// ---------- Hår ----------
function buildHair(a, head, hide) {
  const f = FACES[a.face], hc = AV.COLORS.hairColor[a.hairColor], hw = f.hw, top = 56 - f.Yt, Yt = f.Yt;
  const hm = std(hc, { roughness: 0.8 }), tall = !hide;           // tall = højt hår må vises (ingen hat dækker toppen)
  const add = (g, m = hm) => { const x = new THREE.Mesh(g, m); head.add(x); return x; };
  const cap = (h, k = 1.07, t = 0.75) => { const s = shell(hc, f.hw * k, f.hh * k, f.rz * k, f.Yc, 0, 56 - (top + h), t, f.sq); head.add(s.m); return s; };
  const K = `${a.face}`;
  const H = hullOf(a);
  switch (a.hair) {
    case 1: cap(9, 1.03); break;
    case 2: cap(11); if (!SHELL.has(a.hat)) add(geo('hShort' + K, () => {                 // kort: lokker langs hårgrænsen
      const parts = [], b = ell(5.2, 5.2, 5.2, false, 16);
      for (let i = 0; i < 7; i++) { const ph = -1.05 + i * 0.35, q = onHull({ y: f.Yc, z: 0, a: hw * 1.04, b: f.hh * 1.04, c: f.rz * 1.04 }, 0.86 + Math.abs(ph) * 0.12, ph, -1.5); parts.push(at(b, [q.p.x, q.p.y, q.p.z])); }
      return merge(parts);
    })); break;
    case 3: cap(10); if (tall && a.hat !== 4) add(geo('hSpiky' + K, () => {   // pigget: to rækker pigge, der peger ud og op
      const parts = [], c = new THREE.ConeGeometry(4.8, 15, 10); c.translate(0, 7.5, 0);
      const rows = [[0.62, [-1.1, -0.66, -0.22, 0.22, 0.66, 1.1]], [0.2, [-0.9, -0.3, 0.3, 0.9]], [-0.25, [-0.6, 0, 0.6]]];
      for (const [th, phs] of rows) for (const ph of phs) {
        const q = onHull(H, th, ph, -3), dir = q.n.clone().add(new THREE.Vector3(0, 0.7, 0)).normalize();
        parts.push(at(c, [q.p.x, q.p.y, q.p.z], null, null, dir));
      }
      return merge(parts);
    })); break;
    case 4: if (tall) add(geo('hMohawk' + K, () => {                 // hanekam: en kam af hår fra panden og bagud over hovedet
      const parts = [], b = ell(5.5, 8.5, 6.5, false, 16);
      for (let i = 0; i < 12; i++) { const th = 0.95 - i * 0.24, q = onHull({ y: f.Yc, z: 0, a: hw, b: f.hh, c: f.rz }, th, 0, 3 + 4 * Math.sin(Math.min(Math.PI, (i + 1) / 12 * Math.PI))); parts.push(at(b, [0, q.p.y, q.p.z], [th, 0, 0])); }
      return merge(parts);
    })); break;
    case 5: cap(10); add(geo('hLong' + K, () => merge([             // langt: hår ned bagpå + lokker ved kinderne
      at(ell(hw + 5, 36, 12, false, 32), [0, Yt - 38, -15]),
      at(ell(5, 20, 11, false, 16), [-(hw - 1), f.Yc - 8, 2]), at(ell(5, 20, 11, false, 16), [hw - 1, f.Yc - 8, 2]),
    ]))); break;
    case 6: cap(8); if (afroFull(a)) add(geo('hAfro' + K, () => {     // afro: en stor, blød sky af krøller (skubbet bagud, så panden ses)
      const B = { y: H.y, z: H.z, a: H.a - 7, b: H.b - 7, c: H.c - 6 }, parts = [at(ell(B.a, B.b, B.c, false, 40), [0, B.y, B.z])], b = ell(7.5, 7.5, 7.5, false, 14);
      for (let i = 0; i < 30; i++) {                                   // krøller jævnt fordelt på overfladen (spiral), ikke foran ansigtet
        const yy = 1 - (i + 0.5) / 30 * 1.55, r = Math.sqrt(Math.max(0, 1 - yy * yy)), ph = i * 2.39996;
        const d = new THREE.Vector3(r * Math.sin(ph), yy, r * Math.cos(ph));
        if (d.z > 0.5 && d.y < 0.3) continue;
        parts.push(at(b, [d.x * B.a, B.y + d.y * B.b, B.z + d.z * B.c]));
      }
      return merge(parts);
    })); else add(geo('hPuff' + K, () => {                             // afro under en hat: puster ud i siderne og bagpå
      const B = { y: f.Yc + 5, z: -9, a: hw + 8, b: 21, c: f.rz + 2 }, parts = [at(ell(B.a, B.b, B.c, false, 36), [0, B.y, B.z])], b = ell(7, 7, 7, false, 14);
      for (let i = 0; i < 26; i++) {
        const yy = 1 - (i + 0.5) / 26 * 1.7, r = Math.sqrt(Math.max(0, 1 - yy * yy)), ph = i * 2.39996;
        const d = new THREE.Vector3(r * Math.sin(ph), yy, r * Math.cos(ph));
        if ((d.z > 0.45 && d.y < 0.5) || d.y > 0.6) continue;
        parts.push(at(b, [d.x * B.a, B.y + d.y * B.b, B.z + d.z * B.c]));
      }
      return merge(parts);
    })); break;
    case 7: cap(11); if (tall) { const q = onHull(H, -0.3, 0, 7); add(geo('hBun' + K, () => at(ell(11, 10, 10, false, 24), [q.p.x, q.p.y, q.p.z]))); } break;
    case 8: cap(8); if (tall) add(geo('hSwoop' + K, () => at(ell(hw + 3, 7, 10, false, 28), [3, 56 - (top + 6), f.rz * 0.55], [0, 0, 0.32]))); break;
    case 9: { cap(11);                                                  // pigtails (lidt lavere, når der er høretelefoner på)
      const lo = a.hat === 6 ? 1 : 0;
      add(geo('hPig' + K + lo, () => merge([-1, 1].map(s => at(ell(11, 12, 11, false, 20), [s * (hw + 8), lo ? -13 : -4, lo ? -8 : -5])))));
      add(geo('hTie' + K + lo, () => merge([-1, 1].map(s => at(new THREE.SphereGeometry(4, 12, 8), [s * (hw + 2), lo ? -5 : 6, lo ? -5 : -1])))), std('#ff6fb5', { roughness: 0.4 }));
      break; }
    case 10: cap(17, 1.08, 0.35); add(geo('hBob' + K, () => at(ell(hw + 4, 27, f.rz * 0.85, false, 32), [0, 56 - (top + 30), -9]))); break;
    case 11: cap(7); add(geo('hCurly' + K, () => {                    // krøllet: krøller over hele håret (over hårgrænsen)
      const parts = [], b = ell(6.5, 6.5, 6.5, false, 14), Hh = { y: f.Yc, z: 0, a: hw * 1.04, b: f.hh * 1.04, c: f.rz * 1.04 };
      const yF = 56 - (top + 7), t = 0.75;
      for (let i = 0; i < 40; i++) {
        const yy = 1 - (i + 0.5) / 40 * 1.6, r = Math.sqrt(Math.max(0, 1 - yy * yy)), ph = i * 2.39996;
        const p = new THREE.Vector3(r * Math.sin(ph) * Hh.a, Hh.y + yy * Hh.b, r * Math.cos(ph) * Hh.c);
        if (p.y - t * p.z < yF - t * f.rz * 0.6 + 2) continue;        // kun over hårgrænsen
        parts.push(at(b, [p.x, p.y, p.z]));
      }
      return merge(parts);
    })); break;
  }
}

// ---------- Hatte ----------
function buildHat(a, head, topY) {
  const f = FACES[a.face], H = hullOf(a), add = (g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); head.add(o); return o; };
  const K = `${a.face},${a.hair}`, sh = X.shade;
  switch (a.hat) {
    case 1: case 2: {                                                  // kasket: skærmen skråt frem til højre som i 2D (baglæns: bagud til venstre)
      const col = '#e03131', A = H.a * 1.05 + 1, B = H.b * 1.05 + 1, C = H.c * 1.05 + 1, back = a.hat === 2, yaw = back ? Math.PI + 0.8 : 0.55;
      const s = shell(col, A, B, C, H.y, H.z, H.y + H.b - 15, 0, f.sq, { roughness: 0.55 }); head.add(s.m); // kuplen følger hovedet; kun skærmen drejes
      const rim = ph => 1 / Math.hypot(Math.sin(ph) / s.W, Math.cos(ph) / s.zf);  // kantens radius i retningen ph
      const zf = rim(yaw), Wd = rim(yaw + Math.PI / 2), R = zf + 15, W = Wd * 0.97;
      const g = new THREE.Group(); g.position.set(0, H.y + s.yl, H.z); g.rotation.y = yaw; head.add(g);
      g.add(new THREE.Mesh(geo(`bill${K},${back}`, () => {               // skærmen: en halv ellipse, der går fint ud fra kanten og bøjer ned
        const c = new THREE.CylinderGeometry(1, 1, 1, 28, 1, false, -Math.PI / 2, Math.PI), p = c.attributes.position;
        for (let i = 0; i < p.count; i++) {
          const x = p.getX(i) * W, z = p.getZ(i) * R, out = Math.max(0, z - zf * Math.sqrt(Math.max(0, 1 - (x / Wd) ** 2)));
          p.setXYZ(i, x, p.getY(i) * 1.8 - 0.02 * out * out, z);
        }
        c.computeVertexNormals(); return c;
      }), std(sh(col, -0.3), { roughness: 0.55 })));
      add(geo('btn', () => new THREE.SphereGeometry(2.4, 12, 8)), std(sh(col, -0.25), { roughness: 0.55 }), 0, H.y + B - 0.4, H.z);
      { // åbningen med remmen (bag på kasketten – ses forfra, når den sidder baglæns)
        const zb = rim(yaw + Math.PI) + (f.sq ? 1.6 : 0.35), nl = new THREE.Vector3(0, s.yl / (B * B), -zb / (C * C)).normalize();
        const o = new THREE.Mesh(geo('gap', () => new THREE.CircleGeometry(4.6, 18, 0, Math.PI)), std(sh(col, -0.5), { roughness: 0.8 }));
        o.position.set(0, 0.2, -zb); o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), nl); g.add(o);
      }
      break;
    }
    case 3: {                                                          // hue: blød top, ombuk forneden og en hvid kvast
      const col = '#1971c2', A = H.a * 1.08 + 1, B = H.b * 1.08 + 1, C = H.c * 1.08 + 1, yR = H.y + H.b - 14;
      const s = shell(col, A, B, C, H.y, H.z, yR, 0, f.sq, { roughness: 0.95 }); head.add(s.m);
      const wB = A * Math.sqrt(Math.max(0, 1 - ((yR - H.y - 2) / B) ** 2)) + 1.3, wT = A * Math.sqrt(Math.max(0, 1 - ((yR - H.y + 7) / B) ** 2)) + 1.5;
      const cuff = add(geo(`cuff${K}`, () => new THREE.CylinderGeometry(wT, wB, 9, 40, 1, true)), std(sh(col, -0.18), { roughness: 0.95, side: THREE.DoubleSide }), 0, yR + 2.5, H.z);
      cuff.scale.z = C / A;
      add(geo('pom', () => ell(6.5, 6, 6.5, false, 18)), std('#ffffff', { roughness: 1 }), 0, H.y + B + 4.5, H.z);
      break;
    }
    case 4: {                                                          // krone: guldring med takker hele vejen rundt, ædelsten foran
      const r = 16.5, zs = Math.min(1, Math.max(0.78, H.c / H.a)), y0 = seatY(H, r) - 2.5;
      const gold = std('#ffc928', { metalness: 0.25, roughness: 0.32, emissive: '#7a4b00', emissiveIntensity: 0.35, side: THREE.DoubleSide });
      const ring = add(geo('crown', () => {
        const N = 16, g = new THREE.CylinderGeometry(r + 0.8, r, 9, N, 1, true), p = g.attributes.position;
        for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { const k = Math.round(Math.atan2(p.getX(i), p.getZ(i)) / (Math.PI * 2) * N + N) % 2; if (!k) p.setY(i, p.getY(i) + 8); }
        g.computeVertexNormals();
        const tips = []; for (let i = 0; i < N; i += 2) { const t = i / N * Math.PI * 2; tips.push(at(new THREE.SphereGeometry(1.6, 10, 6), [Math.sin(t) * (r + 0.8), 12.5, Math.cos(t) * (r + 0.8)])); }
        return merge([g.toNonIndexed(), ...tips.map(x => x.toNonIndexed())]);
      }), gold, 0, y0 + 4.5, H.z);
      ring.scale.z = zs;
      [['#e8173a', 0, 2.8], ['#3b82f6', -0.62, 2.1], ['#22c55e', 0.62, 2.1]].forEach(([c, t, s]) =>
        add(geo('gem' + s, () => new THREE.SphereGeometry(s, 12, 8)), std(c, { roughness: 0.15, metalness: 0.1 }), Math.sin(t) * (r + 1), y0 + 4, H.z + Math.cos(t) * (r + 1) * zs));
      break;
    }
    case 5: {                                                          // høj hat: sort cylinder med rødt bånd på en skrå skygge
      const r = 14, zs = Math.min(1, Math.max(0.8, H.c / H.a)), y0 = seatY(H, r + 1);
      const blk = std('#1d1d22', { roughness: 0.45 }), g = new THREE.Group(); g.position.set(0, y0, H.z); head.add(g);
      const tube = new THREE.Mesh(geo('thTube', () => new THREE.CylinderGeometry(r, r + 0.6, 25, 32)), blk); tube.position.y = 10.5; tube.scale.z = zs; g.add(tube);
      const brim = new THREE.Mesh(geo('thBrim', () => { const R = r + 8, c = new THREE.CylinderGeometry(R, R, 2, 40, 1), p = c.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 4 * (p.getX(i) / R) ** 4); c.computeVertexNormals(); return c; }), blk);
      brim.scale.z = zs; g.add(brim);
      const band = new THREE.Mesh(geo('thBand', () => new THREE.CylinderGeometry(r + 0.75, r + 0.8, 5, 32, 1, true)), std('#c92a2a', { roughness: 0.5 })); band.position.y = 3.8; band.scale.z = zs; g.add(band);
      break;
    }
    case 6: {                                                          // høretelefoner: bøjle over hovedet/håret, ørekopper på ørerne
      const ye = -1, side = a.hair === 6 ? H.a * Math.sqrt(Math.max(0, 1 - ((ye - H.y) / H.b) ** 2)) + 2 : f.hw + ([5, 10].includes(a.hair) ? 5.5 : 4);
      const up = Math.max(f.Yt, H.y + H.b) + 2.5 - ye;
      add(geo(`band${K}`, () => {
        const c = new THREE.Curve(); c.getPoint = (t, v = new THREE.Vector3()) => v.set(-Math.cos(t * Math.PI) * side, ye + Math.sin(t * Math.PI) * up, 0);
        return new THREE.TubeGeometry(c, 48, 2.4, 8, false);
      }), std('#26262c', { roughness: 0.4 }), 0, 0, H.z * 0.4);
      add(geo(`cups${side.toFixed(1)}`, () => merge([-1, 1].map(s => at(new THREE.CylinderGeometry(7, 7, 6, 24), [s * side, ye, 0], [0, 0, Math.PI / 2], [1.35, 1, 1])))), std('#e03131', { roughness: 0.4 }), 0, 0, H.z * 0.4);
      add(geo(`pads${side.toFixed(1)}`, () => merge([-1, 1].map(s => at(new THREE.CylinderGeometry(5, 5, 6.6, 20), [s * side, ye, 0], [0, 0, Math.PI / 2], [1.35, 1, 1])))), std('#26262c', { roughness: 0.6 }), 0, 0, H.z * 0.4);
      break;
    }
    case 7: {                                                          // festhat: stribet kegle, lidt på skrå, med en kvast i toppen
      const g = new THREE.Group(); g.position.set(0, seatY(H, 10.5) - 1.5, H.z); g.rotation.z = 0.14; head.add(g);
      g.add(new THREE.Mesh(geo('party', () => { const c = new THREE.ConeGeometry(11.5, 27, 32, 1, true); c.translate(0, 13.5, 0); return c; }), mat('partyM', () => new THREE.MeshStandardMaterial({ map: stripes(), roughness: 0.5, side: THREE.DoubleSide }))));
      const pom = new THREE.Mesh(geo('ppom', () => ell(4.5, 4.5, 4.5, false, 14)), std('#ff6b6b', { roughness: 0.9 })); pom.position.y = 27.5; g.add(pom);
      break;
    }
    case 8: {                                                          // djævlehorn: buede horn, der vokser ud af hovedet/håret
      for (const s of [-1, 1]) {
        const q = onHull(H, 0.55, s * 0.95, -2.5), dir = q.n.clone().add(new THREE.Vector3(0, 0.9, 0)).normalize();
        add(geo('horn' + s, () => {
          const c = new THREE.ConeGeometry(4.6, 19, 14, 8); c.translate(0, 9.5, 0); const p = c.attributes.position;
          for (let i = 0; i < p.count; i++) { const t = p.getY(i) / 19; p.setX(i, p.getX(i) - s * 6 * t * t); }
          c.computeVertexNormals(); return c;
        }), std('#d62828', { roughness: 0.35 }), q.p.x, q.p.y, q.p.z).quaternion.setFromUnitVectors(UP, dir);
      }
      break;
    }
    case 9: {                                                          // glorie: lysende ring over toppen (højt hår går op gennem den, så den bliver i billedet)
      const o = add(geo('halo', () => new THREE.TorusGeometry(15, 1.9, 10, 48)), std('#ffd43b', { emissive: '#ffd43b', emissiveIntensity: 0.9, roughness: 0.3 }), 0, Math.min(topY + 7, f.Yt + 14), H.z * 0.5);
      o.rotation.x = Math.PI / 2 + 0.18;                               // forkanten lidt ned, så ringen ses som en ellipse (som i 2D)
      break;
    }
    case 10: {                                                         // cowboyhat: kroneform med fold i toppen, skygge der bøjer op i siderne
      const r = 16, zs = Math.min(1, Math.max(0.8, H.c / H.a)), y0 = seatY(H, r - 1.5), br = std('#8b5a2b', { roughness: 0.7 });
      const g = new THREE.Group(); g.position.set(0, y0, H.z); head.add(g);
      const crown = new THREE.Mesh(geo('cbCrown', () => new THREE.LatheGeometry([[r, -3], [r, 5], [r * 0.96, 10], [r * 0.82, 14], [r * 0.55, 15.2], [r * 0.3, 13], [0, 12.4]].map(([x, y]) => new THREE.Vector2(x, y)), 32)), br);
      crown.scale.z = zs; g.add(crown);
      const brim = new THREE.Mesh(geo('cbBrim', () => {
        const Rw = r + 19, c = new THREE.CylinderGeometry(1, 1, 2.2, 48, 1), p = c.attributes.position;
        for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i); p.setXYZ(i, x * Rw, p.getY(i) + 9 * Math.abs(x) ** 3 - 2.5 * Math.max(0, z) ** 2 - 1.2 * Math.max(0, -z) ** 2, z * Rw * 0.88); }
        c.computeVertexNormals(); return c;
      }), br); brim.scale.z = zs; g.add(brim);
      const band = new THREE.Mesh(geo('cbBand', () => new THREE.CylinderGeometry(r + 0.4, r + 0.4, 3.6, 32, 1, true)), std('#5c3a1a', { roughness: 0.7 })); band.position.y = 3; band.scale.z = zs; g.add(band);
      break;
    }
  }
}

// Ansigtsbilledet: ÉT fælles lærred per størrelse (avatar.js tegner ansigtet på det); hver avatar har kun sin egen kopi på grafikkortet,
// som kun opdateres, når dens ansigt ændrer sig. 256 er skarpt nok til avatarer op til ~260 px; større avatarer får 512.
const faceCv = {};
function faceTex(T) {
  const cv = faceCv[T] || (faceCv[T] = Object.assign(document.createElement('canvas'), { width: T, height: T }));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  return t;
}

// ---------- En hel buste ----------
function build(a) {
  const f = FACES[a.face], skin = AV.COLORS.skin[a.skin], skin3 = X.shade(skin, X.SKIN3D), shirt = AV.COLORS.shirt[a.shirt];
  const root = new THREE.Group(), body = new THREE.Group(), pivot = new THREE.Group(), head = new THREE.Group();
  root.add(body, pivot); pivot.position.set(0, -26, 0); pivot.add(head); head.position.set(0, 26, 0); // hovedet vipper om halsen (50, 82)
  const torso = new THREE.Mesh(geo('torso', () => ell(36, 24, 21, false, 40)), std(shirt, { roughness: 0.75 })); torso.position.set(0, -52, -6); body.add(torso);
  const col = new THREE.Mesh(geo('collar', () => { const t = new THREE.TorusGeometry(9.5, 2.2, 10, 28); t.rotateX(Math.PI / 2 - 0.25); t.scale(1, 0.85, 1); return t; }), std(X.shade(shirt, -0.15), { roughness: 0.75 }));
  col.position.set(0, -29.5, -4); body.add(col);
  const neck = new THREE.Mesh(geo('neck', () => new THREE.CylinderGeometry(7.5, 8.5, 18, 20)), std(X.shade(skin3, -0.14))); neck.position.set(0, -24, -4); body.add(neck);
  // hovedet med ansigtsbilledet (lærredet tegnes af avatar.js)
  const ftex = faceTex(256), fmat = new THREE.MeshStandardMaterial({ map: ftex, roughness: 0.55 });
  head.add(new THREE.Mesh(headGeo(a.face), fmat));
  head.add(new THREE.Mesh(geo('ears' + a.face, () => merge([-1, 1].map(s => at(ell(4.2, 6.2, 5.5, false, 16), [s * (f.hw - 1.5), -1, -1], [0, s * 0.35, 0])))), std(X.shade(skin3, -0.05))));
  const hide = COVER.has(a.hat);
  buildHair(a, head, hide);
  if (a.extra === 4) head.add(new THREE.Mesh(geo('rings' + a.face, () => merge([-1, 1].map(s => at(new THREE.SphereGeometry(2.6, 14, 10), [s * (f.hw + 0.5), -9, 1])))), std('#ffd000', { metalness: 0.4, roughness: 0.3, emissive: '#6b4a00', emissiveIntensity: 0.3 })));
  // toppen af hår + hoved (til glorien, der svæver over alt)
  let topY = f.Yt;
  for (const o of head.children) { o.updateMatrix(); if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); topY = Math.max(topY, o.geometry.boundingBox.clone().applyMatrix4(o.matrix).max.y); }
  buildHat(a, head, topY);
  root.rotation.y = TURN;
  return { root, body, pivot, ftex, fmat, T: 256, fk: null };
}

// ---------- Tegning: én fælles WebGL-flade; busten kopieres ind i avatarens 2D-lærred ----------
let E = null, dead = false, cost = 0, count = 0;
const busts = new Map(), KEEP = 20;
function engine() {
  if (E || dead) return E;
  const r = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  r.setClearColor(0, 0); r.setPixelRatio(1); r.outputColorSpace = THREE.SRGBColorSpace;
  const sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-50, 50, 56, -44, -400, 400);
  cam.position.set(0, Math.sin(ELEV) * 200, Math.cos(ELEV) * 200); cam.lookAt(0, 0, 0);
  sc.add(new THREE.HemisphereLight(0xffffff, 0x6b7790, 1.75));
  const key = new THREE.DirectionalLight(0xfff4e6, 2.1); key.position.set(-45, 70, 90); sc.add(key);
  const rim = new THREE.DirectionalLight(0xbfd4ff, 0.9); rim.position.set(60, 30, -60); sc.add(rim);
  r.domElement.addEventListener('webglcontextlost', ev => { ev.preventDefault(); dead = true; AV.render3d = null; }); // 2D herefter
  E = { r, sc, cam, N: 0 };
  return E;
}
function bustFor(a) {
  const code = AV.encode(a);
  let b = busts.get(code);
  if (b) { busts.delete(code); busts.set(code, b); return b; }      // senest brugt sidst
  b = build(a); busts.set(code, b);
  if (busts.size > KEEP) { const [k, old] = busts.entries().next().value; busts.delete(k); old.ftex.dispose(); old.fmat.dispose(); }
  return b;
}
const q2 = v => Math.round((v || 0) * 50);
function faceKey(a, p, T) {
  if (!p) return 'still' + T;
  return [T, q2(p.blink), Math.round((p.look || 0) * 5), q2(p.open), q2(p.mrot), q2(p.msx), a.eyes === 6 || a.eyes === 7 ? q2(p.pulse) : 0,
    a.mouth === 3 ? q2(p.tongue) : 0, a.mouth === 5 ? q2(p.mpulse) : 0].join();
}
function render(canvas, a, p) {
  if (dead) return false;
  try {
    const S = Math.min(512, canvas.width | 0); if (!S) return true;
    const en = engine(); if (!en) return false;
    if (en.N < S) { en.N = S <= 128 ? 128 : S <= 256 ? 256 : 512; en.r.setSize(en.N, en.N, false); }
    const t0 = performance.now(), b = bustFor(a), T = S > 260 ? 512 : 256;
    if (b.T !== T) { b.T = T; b.ftex.dispose(); b.ftex = b.fmat.map = faceTex(T); b.fk = null; }
    const fk = faceKey(a, p, T);
    if (fk !== b.fk) { b.fk = fk; X.face(b.ftex.image, a, p); b.ftex.needsUpdate = true; }
    b.root.position.y = p ? -p.hop : 0; b.body.position.y = p ? -p.body : 0;
    b.pivot.position.set(p ? p.x : 0, -26 - (p ? p.y : 0), 0); b.pivot.rotation.set(0, TURN + (p ? p.look * 0.03 : 0), p ? -p.rot : 0);
    const r = en.r;
    r.setViewport(0, 0, S, S); r.setScissor(0, 0, S, S); r.setScissorTest(true);
    en.sc.add(b.root); r.render(en.sc, en.cam); en.sc.remove(b.root);
    const W = canvas.width, c = canvas.getContext('2d'), bg = AV.COLORS.bg[a.bg];
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, canvas.height);
    c.beginPath(); c.arc(W / 2, W / 2, W / 2, 0, Math.PI * 2); c.clip();
    const g = c.createRadialGradient(W * 0.38, W * 0.3, W * 0.05, W / 2, W / 2, W * 0.72);  // baggrunden: en blød, lys/mørk kugle i avatarens farve
    g.addColorStop(0, X.shade(bg, 0.28)); g.addColorStop(0.55, bg); g.addColorStop(1, X.shade(bg, -0.32));
    c.fillStyle = g; c.fillRect(0, 0, W, W);
    c.drawImage(r.domElement, 0, en.N - S, S, S, 0, 0, W, W);
    c.restore();
    // Nødbremse for meget langsomme enheder: tager 3D-tegningen i længden over 12 ms per avatar, tegnes de i 2D herefter
    if (++count > 12) { cost += (performance.now() - t0 - cost) * 0.1; if (count > 40 && cost > 12) { dead = true; AV.render3d = null; } }
    return true;
  } catch (err) {                                                  // noget gik galt: avatarerne tegnes i 2D resten af tiden
    console.warn('3D avatars off:', err); dead = true; AV.render3d = null; return false;
  }
}
if (AV && X) AV.render3d = render;
