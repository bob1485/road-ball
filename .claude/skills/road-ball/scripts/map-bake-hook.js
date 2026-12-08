// Kortets øer: hver bane som en lille svævende 3D-ø, bygget af spillets egne modeller. Bruges KUN af map-bake.mjs (lægges ind i en
// kopi af index.html sidst i modulet, så den kan bruge spillets funktioner og materialer) – den er ikke en del af spillet.
window.__mapBake = (() => {
  const R = 6.6, ROAD = 2.2, SIDE = 3.7, ROAD_Y = 0.7, PS = 1.35;
  const rrect = (w, d, r) => { const s = new THREE.Shape(), x = -w / 2, y = -d / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + d - r); s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d); s.quadraticCurveTo(x, y + d, x, y + d - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s; };
  const slab = (w, d, r, t, y, mats) => { // afrundet plade: top i y
    const g = new THREE.ExtrudeGeometry(rrect(w, d, r), { depth: t, bevelEnabled: true, bevelThickness: 0.12, bevelSize: 0.18, bevelSegments: 2, curveSegments: 8 });
    g.rotateX(-Math.PI / 2); g.translate(0, y - t - 0.12, 0); return new THREE.Mesh(g, mats);
  };
  const uvScale = (geo, su, sv) => { const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv); return geo; };
  const box = (w, h, d, mat, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); return m; };
  const col = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 });
  const LOOK = {
    city:   { top: groundMat, road: roadMat, curb: curbMat, side: lavaMat, sideU: 0.1, layers: [0x8a8d90, 0x7a5a3e, 0x5b6170], rock: [0x7a8090, 0x3a3e4c] },
    jungle: { top: jungleGroundMat, road: pathMat, curb: logMat, side: lavaMat, sideU: 0.1, layers: [0x2c5a2c, 0x6a4326, 0x4a2e1b], rock: [0x7a5536, 0x3a2616] },
    ice:    { top: snowGroundMat, road: iceMat, curb: snowMat, side: waterMat, sideU: 0.1, layers: [0xf4f9ff, 0xbfe2ff, 0x7fb6e6], rock: [0x7fb2e6, 0x355f9e] },
    candy:  { top: candyGroundMat, road: frostMat, curb: caneCurbMat, side: chocoMat, sideU: 0.1, layers: [0xfff2f8, 0xff9cc9, 0x8a4a2a], rock: [0x9a5430, 0x52281a] },
    desert: { top: duneGroundMat, road: sandRoadMat, curb: sandstoneMat, side: quickMat, sideU: 0.1, layers: [0xe6bd78, 0xd18f4a, 0xa8602c], rock: [0xb8703a, 0x6a3418] },
    sea:    { top: seaGroundMat, road: seabedMat, curb: coralCurbMat, side: abyssMat, sideU: 0.1, layers: [0xead9a6, 0x3fa7c0, 0x1f6f9e], rock: [0x3a86b8, 0x174070] },
    spooky: { top: spookyGroundMat, road: spookyRoadMat, curb: spookyCurbMat, side: swampMat, sideU: 0.1, layers: [0x2c3124, 0x4a3a52, 0x30243c], rock: [0x574470, 0x2a1f3a] },
    circus: { top: circusGroundMat, road: circusRoadMat, curb: circusCurbMat, side: punchMat, sideU: 0.1, layers: [0x7cc94f, 0xe63946, 0xffffff], rock: [0xd94452, 0x7a1e2a] },
    psych:  { top: psyGroundMat, road: psyRoadMat, curb: psyCurbMat, side: voidMat, sideU: 0.1, layers: [0x5a1a8f, 0xff4fb8, 0x3bd5ff], rock: [0x8f5bff, 0x3a1a8a] },
  };
  function base(lvl) {
    const L = LOOK[lvl], g = new THREE.Group();
    // lagene (top = banens jord, så to jord-/klippelag)
    g.add(slab(2 * R, 2 * R, 2.2, 0.45, 0, [L.top, col(L.layers[0])]));
    g.add(slab(2 * R - 0.1, 2 * R - 0.1, 2.2, 0.9, -0.6, [col(L.layers[1]), col(L.layers[1])]));
    g.add(slab(2 * R - 0.3, 2 * R - 0.3, 2.2, 0.8, -1.65, [col(L.layers[2]), col(L.layers[2])]));
    g.add(rockCone(L.rock));
    return roadOn(g, L, lvl);
  }
  function rockCone(rock) { // klippen, der hænger under øen
    const cone = new THREE.ConeGeometry(1, 1, 12, 5); cone.rotateX(Math.PI); cone.translate(0, -0.5, 0);
    const pp = cone.attributes.position, seen = new Map();
    for (let i = 0; i < pp.count; i++) { const vy = pp.getY(i); if (vy > -0.05) continue;
      const key = pp.getX(i).toFixed(3) + ',' + vy.toFixed(3) + ',' + pp.getZ(i).toFixed(3);
      let off = seen.get(key); if (!off) { off = [rand(-0.16, 0.16), rand(-0.06, 0.06), rand(-0.16, 0.16)]; seen.set(key, off); }
      pp.setXYZ(i, pp.getX(i) + off[0], vy + off[1], pp.getZ(i) + off[2]); }
    cone.scale(R * 0.98, 8.5, R * 0.98); cone.rotateY(0.26); cone.translate(0, -2.3, 0);
    const rockGeo = tintGeo(cone.toNonIndexed(), rock[0], rock[1], -2.3, -10.8, 0.1); rockGeo.computeVertexNormals();
    return new THREE.Mesh(rockGeo, isleRockMat);
  }
  function roadOn(g, L, lvl) { // vejen (hævet), kanter og "lavaen" på hver side
    const road = new THREE.Mesh(uvScale(new THREE.BoxGeometry(2 * ROAD, ROAD_Y + 0.3, 2 * R), 1, 2 * R / 8), [L.curb, L.curb, L.road, L.curb, L.curb, L.curb]);
    road.position.set(0, (ROAD_Y - 0.3) / 2, 0); g.add(road);
    for (const s of [-1, 1]) {
      g.add(box(0.4, ROAD_Y + 0.42, 2 * R, L.curb, s * (ROAD + 0.2), (ROAD_Y + 0.12) / 2 - 0.15, 0));
      const lv = new THREE.Mesh(uvScale(new THREE.BoxGeometry(SIDE - ROAD - 0.4, 0.3, 2 * R), L.sideU * 4, 2 * R / 8), L.side);
      lv.position.set(s * (ROAD + 0.4 + (SIDE - ROAD - 0.4) / 2), -0.08, 0); g.add(lv);
    }
    if (lvl === 'city') for (let z = -R + 1.5; z < R; z += 4.5) g.add(box(0.15, 0.03, 2.2, dashMat, 0, ROAD_Y + 0.01, z));
    return g;
  }

  // ---- tingene på øerne ----
  const shTex = canvasTex(64, g => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.6, 'rgba(0,0,0,.25)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); });
  const shMat = new THREE.MeshBasicMaterial({ map: shTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const shGeo = new THREE.PlaneGeometry(1, 1); shGeo.rotateX(-Math.PI / 2);
  const surf = x => Math.abs(x) < ROAD + 0.4 ? ROAD_Y : Math.abs(x) < SIDE ? -0.05 : 0;
  function put(g, obj, x, z, s = 1, ry = 0, lift = 0, shadow = 1) {
    if (Math.abs(x) >= 4.2) x = Math.sign(x) * (SIDE + 0.25 + (Math.abs(x) - 4.2) * 0.62); else if (Math.abs(x) > 1) x *= 0.8;
    z *= 0.8; s *= PS;
    obj.scale.multiplyScalar(s); obj.rotation.y += ry; obj.position.set(x, surf(x) + lift, z); g.add(obj);
    if (shadow) { obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj), sz = b.getSize(new THREE.Vector3());
      const sh = new THREE.Mesh(shGeo, shMat); sh.scale.set(sz.x * 1.05 * shadow, 1, sz.z * 1.05 * shadow); sh.position.set((b.min.x + b.max.x) / 2, surf(x) + 0.02, (b.min.z + b.max.z) / 2); g.add(sh); }
    return obj;
  }
  const bld = (k, w, h, d) => { const m = new THREE.Mesh(buildingGeos[k], buildingMat); m.scale.set(w, h, d); m.position.y = h / 2; const g = new THREE.Group(); g.add(m); return g; };
  const coins = (g, x, z0, n = 3) => { for (let i = 0; i < n; i++) { const m = new THREE.Mesh(coinGeo, coinMat); m.scale.setScalar(1.9); m.position.set(x, ROAD_Y + 0.9, z0 * 0.8 + i * 1.7); g.add(m);
      const sh = new THREE.Mesh(shGeo, shMat); sh.scale.set(0.9, 1, 0.5); sh.position.set(x, ROAD_Y + 0.02, z0 * 0.8 + i * 1.7); g.add(sh); } };
  const ufo = () => { const g = new THREE.Group(); const op = m => { const c = m.clone(); c.opacity = 1; c.transparent = false; return c; };
    g.add(new THREE.Mesh(ufoBodyGeo, op(ufoBodyMat)), new THREE.Mesh(ufoDomeGeo, op(ufoDomeMat)), new THREE.Mesh(ufoLightGeo, op(ufoLightMat))); return g; };
  const pyr = H => { const g = new THREE.Group(); addPyramid(g, H, 0, 0); return g; };
  const PROPS = {
    city: g => {
      put(g, bld(0, 2.6, 5.2, 2.6), -6.2, -4.6); put(g, bld(2, 2.8, 7.4, 3), -6.1, -0.6); put(g, bld(4, 2.4, 4, 2.6), -6.3, 3.6); put(g, bld(1, 2.4, 5.8, 2.6), 6.1, -5.4);
      put(g, makeLamp(1), -4.7, -2.5, 0.8); put(g, makeLamp(1), -4.7, 5.6, 0.8); put(g, makeLamp(-1), 4.7, 1.2, 0.8);
      put(g, makeTree(), 6, 2.6, 0.95); put(g, makeTree(), 6.6, 6.2, 0.8); put(g, makeCar(), 6.1, -1.4, 0.85, 0.1);
      put(g, makeCar(), 0.9, -3.6, 0.9, Math.PI); coins(g, -0.8, 2.2);
    },
    jungle: g => {
      put(g, makePalm(), -6.1, -3.8, 0.55); put(g, makePalm(), -6.4, 2.8, 0.5, 1.4); put(g, makeJungleTree(), 6, -5, 0.45);
      put(g, makeFlowerBush(), 6.1, 0.8, 0.75); put(g, makeBush(), 6.4, 5.4, 0.8); put(g, makeMushrooms(), 5.3, 3.4, 1.2);
      put(g, makeAlien(), 0.8, 1.2, 1.15, 0.5); put(g, makeWorm(), -0.7, -3.4, 1.1, 0.3); coins(g, -0.9, 3.2);
      put(g, ufo(), 2.5, -6.5, 0.7, 0, 7.5, 0);
    },
    ice: g => {
      put(g, makeMountain(), -5.4, -5.2, 0.085); put(g, makeSnowPine(), -6.2, 0.2, 0.75); put(g, makeSnowPine(), -6.5, 4.4, 0.6); put(g, makeSnowPine(), 6.3, -5, 0.7);
      put(g, makeSnowman(), 0.6, 1.4, 1.2, -0.4); put(g, makeIceCrystal(), 5.8, 1.8, 0.9); put(g, makeIceCrystal(), 6.4, 5.6, 0.7, 1); put(g, makeIceCrystal(), -0.8, -3.8, 0.8);
      coins(g, -0.9, 3.4);
    },
    candy: g => {
      put(g, makeLollipop(), -6, -3.4, 0.6); put(g, makeCupcake(), -6, 2.6, 0.42); put(g, makeCandyCane(), 5.6, -4.6, 0.9); put(g, makeCandyCane(), 6.6, -2.6, 0.75, 1.2);
      put(g, makeGumdrop(), 6, 1.6, 0.85); put(g, makeGumdrop(), 6.6, 5, 0.65); put(g, makeCandyFlower(), 5.2, 3.6, 0.9);
      put(g, makeDonut(), 0.5, 1.2, 1.1, 0.25); put(g, makeWrappedCandy(), -0.6, -3.4, 1.1, 0.4); coins(g, -0.9, 3.6);
    },
    desert: g => {
      put(g, pyr(5.6), -5.8, -3.2); put(g, makeCactus(), -6.2, 3, 0.75); put(g, makeCactus(), 6.1, -4.6, 0.65, 1.2); put(g, makeAloe(), 5.6, 1.4, 1);
      put(g, makeDesertRock(), 6.5, 5, 0.85); put(g, makeMelonPatch(), -5.6, 6.2, 0.7);
      put(g, makeLobster(), 0.5, 1.4, 0.75, 0.3); put(g, makePharaoh(), -0.8, -3.6, 0.95, 0.4); coins(g, -0.9, 3.8, 2);
    },
    sea: g => {
      put(g, makeKelp(), -6.5, -4.2, 0.8); put(g, makeKelp(), -5.5, -2.4, 0.6, 1); put(g, makeChessPiece(), -6, 2, 0.7); put(g, makeKelp(), -6.4, 5.4, 0.65);
      put(g, makeChest(), 6, -4.2, 1.3, -0.5); put(g, makeCoral(), 5.6, 0.4, 1.1); put(g, makeCoral(), 6.4, 4.8, 0.9, 1.5); put(g, makeSeaRock(), 6.6, 2.4, 0.6);
      put(g, makeCrab(), 0.5, 1.4, 0.9, 0.4); put(g, makeJellyfish(), -0.6, -3.4, 1.1, 0, 1.2, 0.6); put(g, makeFish(), 4.6, -1.2, 0.9, 2.2, 3.4, 0.4); put(g, makeSeahorse(), 6.2, 6.6, 0.8, -0.6, 0.2);
      coins(g, -0.9, 3.4);
    },
    spooky: g => {
      put(g, makeHauntedHouse(), -5.8, -3.2, 0.22, 0.4); put(g, makeDeadTree(), -6.3, 3.6, 0.8); put(g, makeDeadTree(), 6.2, -5.2, 0.7, 1);
      put(g, makeGrave(), 5.6, 0.6, 1, Math.PI / 2); put(g, makeTombstone(1, 1), 6.6, 2.4, 1); put(g, makePumpkin(1.2, 1), 5.8, 4.6, 1); put(g, makePumpkin(0.8, 2), 6.8, 6, 1);
      put(g, makeZombie(), 0.6, 1.2, 1.15, -0.3); put(g, makeGhost(), -0.6, -3.4, 1.1, 0.3, 0.4, 0.6); coins(g, -0.9, 3.4);
    },
    circus: g => {
      put(g, makeTent(), -5.6, -3, 0.32); put(g, makeBalloons(), -6.2, 3.6, 0.95); put(g, makeFruitPile(), 5.6, 1.2, 1.1); put(g, makePineapple(1), 6.5, 4.8, 1);
      put(g, makeStrawberry(1), 5.4, 6.4, 1); { const c = new THREE.Group(); const b = makeCarouselBase(), t = makeCarousel(); b.position.y = 2.1; t.position.y = 2.1; c.add(b, t); put(g, c, 5.8, -4.4, 0.34); }
      put(g, makeClown(), -0.6, -3.2, 1.1, 0.3); put(g, makeRollingOrange(), 0.8, 1.2, 1); coins(g, -0.9, 3.6);
    },
    psych: g => {
      put(g, makeMegaShroom(), -5.8, -3.4, 0.38); put(g, makeGiantShroom(), -6.2, 3.4, 1.2); put(g, makeEyePlant(), 6, -4.4, 0.7, 2.4); put(g, makeFlower(), 5.6, 1.4, 1.2); put(g, makeFlower(), 6.5, 3.4, 1, 1);
      { const r = makeRainbow(); r.rotation.y = Math.PI / 2; put(g, r, 0, -6.4, 0.5, 0, -0.4, 0); }
      put(g, makeEyeball(), 0.5, 1.4, 0.55, 0.4); put(g, makeDiscoBall(), 5.6, 5.6, 1.3, 0, 2.6, 0.5); coins(g, -0.9, 3.6);
    },
  };
  // ---- kortets særlige øer (ejerens ønske, dec. 2026): Shop (en lille markedsbod) og Hall of fame (et podie på en scene) ----
  // Ingen vej – bare en plads. Hall of fame giver også punkterne midt på podiets trin (spots), hvor spillet lægger de 3 bedste spilleres avatarer.
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7, ...o });
  const gold = mat(0xffc83d, { metalness: 0.35, roughness: 0.32, emissive: 0x3a2600 });
  const stripes = (a, b, n = 8) => new THREE.MeshStandardMaterial({ roughness: 0.75, map: canvasTex(64, (g, S) => { for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? b : a; g.fillRect(i * S / n, 0, S / n + 1, S); } }) });
  const dots = (bg, fg) => new THREE.MeshStandardMaterial({ roughness: 0.5, map: canvasTex(64, (g, S) => { g.fillStyle = bg; g.fillRect(0, 0, S, S); g.fillStyle = fg;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.beginPath(); g.arc((x + (y % 2) * 0.5) * S / 4 + 4, y * S / 4 + 8, 5, 0, 7); g.fill(); } }) });
  const numMat = (n, bg, fg) => new THREE.MeshStandardMaterial({ roughness: 0.6, map: canvasTex(128, (g, S) => { g.fillStyle = bg; g.fillRect(0, 0, S, S);
    g.fillStyle = fg; g.font = '400 92px "Luckiest Guy", system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, S / 2, S / 2 + 8); }) });
  function place(g, obj, x, z, s = 1, ry = 0, y = 0, shadow = 1) {
    obj.scale.multiplyScalar(s); obj.rotation.y += ry; obj.position.set(x, y, z); g.add(obj);
    if (shadow) { obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj), sz = b.getSize(new THREE.Vector3());
      const sh = new THREE.Mesh(shGeo, shMat); sh.scale.set(sz.x * 1.05 * shadow, 1, sz.z * 1.05 * shadow); sh.position.set((b.min.x + b.max.x) / 2, 0.02, (b.min.z + b.max.z) / 2); g.add(sh); }
    return obj;
  }
  const coinStack = n => { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 0.15, 20), gold); c.position.set(rand(-0.06, 0.06), 0.08 + i * 0.16, rand(-0.06, 0.06)); g.add(c); } return g; };
  const bag = (body, handle) => { const g = new THREE.Group(); g.add(box(1.3, 1.5, 0.8, body, 0, 0.75, 0));
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.06, 8, 16, Math.PI), handle); h.position.y = 1.5; g.add(h); return g; };
  const trophy = () => { const g = new THREE.Group(), pts = [[0, 0], [0.55, 0], [0.55, 0.12], [0.18, 0.3], [0.14, 0.9], [0.32, 1.05], [0.62, 1.4], [0.66, 2.0], [0.58, 2.02], [0.52, 1.46], [0, 1.2]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts, 20), gold));
    for (const s of [-1, 1]) { const h = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.06, 8, 16, Math.PI), gold); h.rotation.z = s * Math.PI / 2; h.position.set(s * 0.66, 1.62, 0); g.add(h); }
    return g; };
  function plainBase(top, layers, rock) {
    const g = new THREE.Group();
    g.add(slab(2 * R, 2 * R, 2.2, 0.45, 0, [top, col(layers[0])]));
    g.add(slab(2 * R - 0.1, 2 * R - 0.1, 2.2, 0.9, -0.6, [col(layers[1]), col(layers[1])]));
    g.add(slab(2 * R - 0.3, 2 * R - 0.3, 2.2, 0.8, -1.65, [col(layers[2]), col(layers[2])]));
    g.add(rockCone(rock));
    return g;
  }
  const SPECIAL = {
    shop: () => { // markedsbod med stribet markise, bolde på disken, indkøbsposer, en skattekiste og mønter – og en stor guldmønt som skilt
      const g = plainBase(mat(0xf3dfb0), [0xffd36b, 0xe89a2c, 0xa8581c], [0xb8703a, 0x5a2a12]), P = new THREE.Group();
      const wood = mat(0xb5793f), dark = mat(0x7a4a22), awn = stripes('#ff4f6d', '#fff4e0', 10);
      P.add(box(8.2, 0.08, 2.4, mat(0xe9cf98), 0, 0.04, 0.6)); // stenene foran boden
      place(P, box(7.4, 1.8, 2.4, wood, 0, 0.9, 0), 0, -2.6, 1, 0, 0.9, 1.1);
      P.add(box(7.7, 0.2, 2.7, mat(0xfff1d6), 0, 1.9, -2.6));
      for (const x of [-3.6, 3.6]) for (const z of [-1.4, -3.8]) P.add(box(0.32, 4.7, 0.32, dark, x, 2.35, z));
      const roof = box(8.6, 0.22, 3.6, awn, 0, 4.85, -2.6); roof.rotation.x = 0.26; P.add(roof);
      P.add(box(8.6, 0.7, 0.14, awn, 0, 4.25, -0.78));
      const sign = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.28, 32), gold); sign.rotation.x = Math.PI / 2; sign.position.set(0, 6.5, -2.9); P.add(sign);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.78, 0.09, 8, 28), mat(0xd99a14, { metalness: 0.3, roughness: 0.4 })); ring.position.set(0, 6.5, -2.75); P.add(ring);
      const balls = [stripes('#ffd23f', '#ff4f8b', 6), dots('#3bd5ff', '#ffffff'), stripes('#9b5bff', '#3cff9e', 6)];
      balls.forEach((m, i) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.8, 24, 16), m); b.rotation.set(0.4, i, 0.9); b.position.set(-2.4 + i * 2.4, 2.8, -2.5); P.add(b); });
      place(P, bag(mat(0xff5fa8), gold), -3.3, 2.2, 1.25, 0.35);
      place(P, bag(stripes('#ffd23f', '#ffffff', 6), mat(0xff5fa8)), -1.7, 3.5, 1.05, -0.25);
      place(P, makeChest(), 3.2, 2.2, 1.7, -0.5);
      place(P, coinStack(5), 1.3, 3.8, 1.1); place(P, coinStack(3), 2.4, 4.6, 1.1); place(P, coinStack(7), 4.6, 4.2, 1.1);
      P.scale.setScalar(1.12); g.add(P);
      return [g, []];
    },
    fame: () => { // en scene: rødt tæppe op til et podie (2 · 1 · 3) foran et teatertæppe, guldpokaler og guldstolper.
      // Scenen er drejet ind mod kameraet (az), så podiets trin står side om side på billedet – der skal være plads til avatarerne.
      const g = plainBase(mat(0x5b2d8e), [0xffd23f, 0x7b3fc4, 0x3d1d6e], [0x6a4aa0, 0x241040]), st = new THREE.Group(), spots = [];
      st.rotation.y = 0.62; g.add(st);
      const curtain = mat(0xb3123c, { roughness: 0.85 }), side = mat(0xf6f2ea);
      st.add(box(2.6, 0.06, 4.6, mat(0xd62839), 0, 0.03, 2.7)); for (const s of [-1, 1]) st.add(box(0.14, 0.08, 4.6, gold, s * 1.37, 0.04, 2.7));
      st.add(box(10.2, 5, 0.4, curtain, 0, 2.5, -3.7)); st.add(box(10.5, 0.5, 0.6, gold, 0, 5.15, -3.7));
      for (let x = -4.6; x <= 4.7; x += 1.15) st.add(box(0.12, 4.9, 0.12, mat(0x8a0b2a), x, 2.5, -3.46)); // folder i tæppet
      const STEPS = [{ x: -3.4, h: 1.8, top: mat(0xd8dee8, { metalness: 0.4, roughness: 0.3 }), n: '2', c: '#8a96a8' },
                     { x: 0, h: 2.6, top: gold, n: '1', c: '#e0a100' },
                     { x: 3.4, h: 1.2, top: mat(0xd08a4c, { metalness: 0.35, roughness: 0.35 }), n: '3', c: '#b5652a' }];
      const sh = new THREE.Mesh(shGeo, shMat); sh.scale.set(11.5, 1, 4); sh.position.set(0, 0.02, -1.1); st.add(sh);
      for (const s of STEPS) {
        const body = new THREE.Mesh(new THREE.BoxGeometry(3.3, s.h, 2.6), [side, side, side, side, numMat(s.n, '#f6f2ea', s.c), side]);
        body.position.set(s.x, s.h / 2, -1.2); st.add(body);
        st.add(box(3.44, 0.22, 2.74, s.top, s.x, s.h + 0.11, -1.2));
        spots.push(new THREE.Vector3(s.x, s.h + 0.22, -1.2));
      }
      for (const x of [-1.75, 1.75]) for (const z of [1.6, 3.6]) { // guldstolper langs tæppet
        st.add(box(0.18, 1.1, 0.18, gold, x, 0.55, z)); const k = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 8), gold); k.position.set(x, 1.15, z); st.add(k); }
      const t1 = trophy(); t1.position.set(-5.4, 0, -2.1); t1.scale.setScalar(1.15); st.add(t1);
      const t2 = trophy(); t2.position.set(5.4, 0, -2.1); t2.scale.setScalar(1.15); st.add(t2);
      st.updateMatrixWorld(true); for (const v of spots) v.applyMatrix4(st.matrixWorld);
      place(g, coinStack(4), -5, 3, 0.9); place(g, coinStack(6), 4.4, 3.4, 0.9); place(g, coinStack(3), 1.2, 5.4, 0.9);
      return [g, spots];
    },
  };
  function scene(lvl) {
    const sc = new THREE.Scene();
    sc.add(new THREE.HemisphereLight(0xffffff, 0x445566, 1.4));
    const sun = new THREE.DirectionalLight(0xfff2dd, 1.6); sun.position.set(-5, 10, 7); sc.add(sun);
    let g, spots = [];
    if (SPECIAL[lvl]) [g, spots] = SPECIAL[lvl](); else { g = base(lvl); PROPS[lvl](g); }
    sc.add(g);
    return [sc, spots];
  }
  function bake(lvl, S = 480, opts = {}) {
    let seed = [...lvl].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0; const rnd = Math.random;
    Math.random = () => { seed = (seed + 0x6D2B79F5) >>> 0; let t = seed; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    let sc, spots; try { [sc, spots] = scene(lvl); } finally { Math.random = rnd; }
    const SS = S * 2;
    const cam = new THREE.PerspectiveCamera(opts.fov ?? 26, 1, 1, 400);
    const az = opts.az ?? 0.62, el = opts.el ?? 0.52, d = opts.d ?? 49;
    cam.position.set(Math.sin(az) * Math.cos(el) * d, Math.sin(el) * d + (opts.ty ?? 1.6), Math.cos(az) * Math.cos(el) * d);
    cam.lookAt(0, opts.ty ?? 1.6, 0); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const at = spots.map(v => { const p = v.clone().project(cam); return [+((p.x + 1) * 50).toFixed(1), +((1 - p.y) * 50).toFixed(1)]; }); // i % af billedet
    const rt = new THREE.WebGLRenderTarget(SS, SS, { samples: 4, colorSpace: THREE.SRGBColorSpace });
    const oc = renderer.getClearColor(new THREE.Color()), oa = renderer.getClearAlpha();
    renderer.setRenderTarget(rt); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(sc, cam);
    const buf = new Uint8Array(SS * SS * 4); renderer.readRenderTargetPixels(rt, 0, 0, SS, SS, buf);
    renderer.setRenderTarget(null); renderer.setClearColor(oc, oa); rt.dispose();
    const big = document.createElement('canvas'); big.width = big.height = SS;
    const img = big.getContext('2d').createImageData(SS, SS);
    for (let y = 0; y < SS; y++) for (let x = 0; x < SS; x++) { // vend op/ned, og fjern den sorte kant (forfaldet alfa)
      const i = ((SS - 1 - y) * SS + x) * 4, o = (y * SS + x) * 4, a = buf[i + 3];
      if (a === 0) continue;
      const k = a < 255 ? 255 / a : 1;
      img.data[o] = Math.min(255, buf[i] * k); img.data[o + 1] = Math.min(255, buf[i + 1] * k); img.data[o + 2] = Math.min(255, buf[i + 2] * k); img.data[o + 3] = a;
    }
    big.getContext('2d').putImageData(img, 0, 0);
    const out = document.createElement('canvas'); out.width = out.height = S;
    const og = out.getContext('2d'); og.imageSmoothingQuality = 'high'; og.drawImage(big, 0, 0, S, S);
    const od = og.getImageData(0, 0, S, S).data, edge = { top: 0, bottom: 0, left: 0, right: 0 };
    for (let i = 0; i < S; i++) { if (od[(i) * 4 + 3] > 8) edge.top++; if (od[((S - 1) * S + i) * 4 + 3] > 8) edge.bottom++; if (od[(i * S) * 4 + 3] > 8) edge.left++; if (od[(i * S + S - 1) * 4 + 3] > 8) edge.right++; }
    return { edge, spots: at, png: out.toDataURL('image/png'), webp: out.toDataURL('image/webp', opts.q ?? 0.86) };
  }
  return { bake, LOOK };
})();
