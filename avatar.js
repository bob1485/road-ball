// Road Ball – avatarer
// Tegner en avatar på et <canvas> ud fra en række valg (ét tal per kategori).
// En avatar gemmes som en kort kode: ét tegn (0-9, a-z) per kategori, fx "3a07152b4..."
(function () {
  'use strict';

  // ---------- Valgmuligheder ----------
  const COLORS = {
    bg: ['#ff6b6b', '#ffa94d', '#ffd43b', '#69db7c', '#38d9a9', '#4dabf7', '#748ffc', '#da77f2', '#f783ac', '#adb5bd', '#343a40', '#fff4e6'],
    skin: ['#ffe0c7', '#f9c9a0', '#e8b08a', '#d19a6a', '#b07b4f', '#8d5a3b', '#6b4029', '#4a2b1a', '#8fd694', '#7ab8f5', '#c9a7f5'],
    hairColor: ['#1b1b1b', '#4a2c17', '#7b4a24', '#e8c26a', '#d9622b', '#e9ecef', '#ff6fb5', '#3b82f6', '#22c55e', '#8b5cf6', '#dc2626', '#14b8a6'],
    shirt: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#073b4c', '#ffffff', '#1b1b1b', '#f77f00', '#9b5de5', '#00bbf9'],
  };
  const NAMES = {
    face: ['Round', 'Oval', 'Square', 'Wide'],
    eyes: ['Dots', 'Big', 'Happy', 'Wink', 'Sleepy', 'Angry', 'Stars', 'Hearts', 'Shocked', 'X'],
    brows: ['None', 'Normal', 'Thick', 'Angry', 'Raised'],
    mouth: ['Smile', 'Grin', 'Laugh', 'Tongue', 'Flat', 'Oh!', 'Smirk', 'Frown', 'Fangs'],
    hair: ['Bald', 'Buzz', 'Short', 'Spiky', 'Mohawk', 'Long', 'Afro', 'Bun', 'Swoop', 'Pigtails', 'Bob', 'Curly'],
    hat: ['None', 'Cap', 'Backwards cap', 'Beanie', 'Crown', 'Top hat', 'Headphones', 'Party hat', 'Horns', 'Halo', 'Cowboy'],
    glasses: ['None', 'Round', 'Square', 'Shades', 'Hearts', 'Eyepatch', 'Visor'],
    beard: ['None', 'Stubble', 'Mustache', 'Curly mustache', 'Goatee', 'Full beard'],
    extra: ['None', 'Freckles', 'Blush', 'Scar', 'Earrings', 'War paint', 'Star', 'Bandage'],
  };
  const ADJ = ['Swift', 'Lucky', 'Wild', 'Brave', 'Sneaky', 'Turbo', 'Cosmic', 'Fuzzy', 'Mighty', 'Silent', 'Spicy', 'Frosty',
    'Golden', 'Rapid', 'Crazy', 'Chill', 'Epic', 'Shiny', 'Rusty', 'Neon', 'Lazy', 'Jolly', 'Stormy', 'Sunny', 'Royal', 'Tiny',
    'Giant', 'Hyper', 'Mystic', 'Rocket', 'Sly', 'Funky'];
  const NOUN = ['Tiger', 'Panda', 'Falcon', 'Otter', 'Fox', 'Shark', 'Wolf', 'Koala', 'Dragon', 'Moose', 'Gecko', 'Rhino', 'Llama',
    'Raven', 'Bison', 'Lynx', 'Cobra', 'Yeti', 'Badger', 'Hawk', 'Beaver', 'Owl', 'Crab', 'Squid', 'Turtle', 'Bear', 'Lion', 'Eagle',
    'Mole', 'Frog', 'Pug', 'Moth'];

  // Rækkefølgen bestemmer koden – tilføj kun nye kategorier til SIDST, så gamle koder stadig virker
  const FIELDS = ['bg', 'skin', 'face', 'eyes', 'brows', 'mouth', 'hair', 'hairColor', 'hat', 'glasses', 'beard', 'extra', 'shirt', 'adj', 'noun'];
  const count = f => (COLORS[f] || NAMES[f] || (f === 'adj' ? ADJ : NOUN)).length;

  // ---------- Kode <-> avatar ----------
  function encode(a) { return FIELDS.map(f => (a[f] | 0).toString(36)).join(''); }
  function decode(code) {
    if (typeof code !== 'string' || !/^[0-9a-z]{1,32}$/.test(code)) return null;
    const a = {};
    FIELDS.forEach((f, i) => {
      const v = i < code.length ? parseInt(code[i], 36) : 0;
      a[f] = v < count(f) ? v : 0;
    });
    return a;
  }
  function random() {
    const a = {};
    for (const f of FIELDS) a[f] = Math.floor(Math.random() * count(f));
    // Lidt færre hatte/briller/skæg, så ikke alle ligner juletræer
    for (const f of ['hat', 'glasses', 'beard', 'extra']) if (Math.random() < 0.45) a[f] = 0;
    return a;
  }
  const nickname = a => ADJ[a.adj] + ' ' + NOUN[a.noun];

  // ---------- Små tegnehjælpere ----------
  const TAU = Math.PI * 2;
  function shade(hex, amt) { // amt < 0 = mørkere, > 0 = lysere
    const n = parseInt(hex.slice(1), 16);
    const mix = (c) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt);
    const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255);
    return '#' + ((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1);
  }
  function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
  function circle(c, x, y, r, color) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill(); }
  function line(c, x1, y1, x2, y2, color, w) {
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
    c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
  }
  function star(c, x, y, r, color) {
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const rad = i % 2 ? r * 0.45 : r, ang = -Math.PI / 2 + i * Math.PI / 5;
      c.lineTo(x + Math.cos(ang) * rad, y + Math.sin(ang) * rad);
    }
    c.closePath(); c.fillStyle = color; c.fill();
  }
  function heart(c, x, y, s, color) {
    c.beginPath();
    c.moveTo(x, y + s * 0.9);
    c.bezierCurveTo(x - s * 1.6, y - s * 0.2, x - s * 0.6, y - s * 1.3, x, y - s * 0.35);
    c.bezierCurveTo(x + s * 0.6, y - s * 1.3, x + s * 1.6, y - s * 0.2, x, y + s * 0.9);
    c.fillStyle = color; c.fill();
  }

  // Ansigtsform: top (hvor håret starter) og halv bredde
  const TOPS = [25, 24, 26, 29], HWS = [29, 26, 28, 33];
  function headPath(c, f) {
    c.beginPath();
    if (f === 0) c.ellipse(50, 56, 29, 31, 0, 0, TAU);
    else if (f === 1) c.ellipse(50, 57, 26, 33, 0, 0, TAU);
    else if (f === 2) c.roundRect(22, 26, 56, 60, 14);
    else c.ellipse(50, 57, 33, 28, 0, 0, TAU);
  }
  function inHead(c, face, fn) { c.save(); headPath(c, face); c.clip(); fn(); c.restore(); }

  // ---------- Hår ----------
  function hairBack(c, a, hc, top, hw) {
    c.fillStyle = hc;
    switch (a.hair) {
      case 5: rr(c, 50 - hw - 5, top - 2, 2 * hw + 10, 74, 20); c.fill(); break; // langt
      case 6: // afro
        circle(c, 50, top + 14, hw + 12, hc);
        for (let i = 0; i < 12; i++) { const t = i / 12 * TAU; circle(c, 50 + Math.cos(t) * (hw + 10), top + 14 + Math.sin(t) * (hw + 10), 8, hc); }
        break;
      case 7: circle(c, 50, top - 6, 11, hc); break; // knold
      case 9: // pigtails
        for (const s of [-1, 1]) {
          circle(c, 50 + s * (hw + 7), 60, 11, hc);
          circle(c, 50 + s * (hw + 1), 50, 4, '#ff6fb5');
        }
        break;
      case 10: rr(c, 50 - hw - 4, top - 1, 2 * hw + 8, 56, 16); c.fill(); break; // bob
    }
  }
  function hairFront(c, a, hc, top, hw) {
    const fillTop = (h) => inHead(c, a.face, () => { c.fillStyle = hc; c.fillRect(0, 0, 100, top + h); });
    switch (a.hair) {
      case 1: c.globalAlpha = 0.75; fillTop(9); c.globalAlpha = 1; break;
      case 2: // kort
        fillTop(11);
        inHead(c, a.face, () => { for (let x = 50 - hw; x < 50 + hw; x += 9) circle(c, x + 4, top + 11, 5, hc); });
        break;
      case 3: // spidst
        fillTop(10);
        c.fillStyle = hc; c.beginPath(); c.moveTo(50 - hw, top + 10);
        for (let i = 0; i <= 6; i++) {
          const x = 50 - hw + (i * 2 * hw) / 6;
          c.lineTo(x, top + 6); if (i < 6) c.lineTo(x + hw / 6, top - 12);
        }
        c.lineTo(50 + hw, top + 10); c.closePath(); c.fill();
        break;
      case 4: rr(c, 44, top - 16, 12, 32, 6); c.fillStyle = hc; c.fill(); break; // hanekam
      case 5: // langt: pande + sider
        fillTop(10);
        inHead(c, a.face, () => { c.fillStyle = hc; c.fillRect(0, 0, 50 - hw + 6, 100); c.fillRect(50 + hw - 6, 0, 50, 100); });
        break;
      case 6: fillTop(8); break;
      case 7: fillTop(11); break;
      case 8: // swoop
        fillTop(8);
        c.fillStyle = hc; c.beginPath();
        c.moveTo(50 - hw - 2, top + 22);
        c.quadraticCurveTo(40, top - 6, 50 + hw + 2, top + 12);
        c.lineTo(50 + hw, top); c.lineTo(50 - hw, top + 2); c.closePath(); c.fill();
        break;
      case 9: fillTop(11); line(c, 50, top - 1, 50, top + 10, shade(hc, -0.3), 1.5); break;
      case 10: fillTop(17); break;
      case 11: // krøllet
        fillTop(7);
        for (let i = 0; i <= 8; i++) {
          const t = Math.PI + (i / 8) * Math.PI;
          circle(c, 50 + Math.cos(t) * (hw - 1), top + 14 + Math.sin(t) * 16, 7, hc);
        }
        break;
    }
  }

  // ---------- Ansigt ----------
  const INK = '#222';
  const EY = 54, EL = 40, ER = 60;
  function eyes(c, a, p) {
    const k = (p && p.pulse) || 1;                                 // stjerne- og hjerteøjne pulserer i stedet for at blinke
    const sy = p && p.blink > 0 && ![2, 4, 6, 7, 9].includes(a.eyes) ? Math.max(0.1, 1 - p.blink) : 1; // glade/søvnige/X-øjne er lukkede i forvejen
    const lk = p ? p.look : 0, tf = sy < 1 || lk !== 0;           // lk = øjnene kigger lidt til siden
    if (tf) { c.save(); c.translate(lk, EY); c.scale(1, sy); c.translate(0, -EY); }
    switch (a.eyes) {
      case 0: circle(c, EL, EY, 3.2, INK); circle(c, ER, EY, 3.2, INK); break;
      case 1:
        for (const x of [EL, ER]) { circle(c, x, EY, 6, '#fff'); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); circle(c, x + 1, EY + 1, 3, INK); circle(c, x + 2, EY - 0.5, 1.1, '#fff'); }
        break;
      case 2:
        for (const x of [EL, ER]) { c.beginPath(); c.arc(x, EY + 2, 5, Math.PI * 1.1, Math.PI * 1.9); c.strokeStyle = INK; c.lineWidth = 2.5; c.lineCap = 'round'; c.stroke(); }
        break;
      case 3:
        circle(c, EL, EY, 3.5, INK);
        c.beginPath(); c.arc(ER, EY - 1, 5, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = INK; c.lineWidth = 2.5; c.lineCap = 'round'; c.stroke();
        break;
      case 4:
        for (const x of [EL, ER]) { c.beginPath(); c.arc(x, EY, 4, 0, Math.PI); c.fillStyle = INK; c.fill(); line(c, x - 6, EY, x + 6, EY, INK, 2); }
        break;
      case 5:
        circle(c, EL, EY + 1, 3.2, INK); circle(c, ER, EY + 1, 3.2, INK);
        line(c, EL - 6, EY - 6, EL + 5, EY - 2, INK, 2.5); line(c, ER + 6, EY - 6, ER - 5, EY - 2, INK, 2.5);
        break;
      case 6: star(c, EL, EY, 6 * k, '#ffd000'); star(c, ER, EY, 6 * k, '#ffd000'); break;
      case 7: heart(c, EL, EY, 5 * k, '#e8173a'); heart(c, ER, EY, 5 * k, '#e8173a'); break;
      case 8: for (const x of [EL, ER]) { circle(c, x, EY, 7, '#fff'); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); circle(c, x, EY, 2, INK); } break;
      case 9: for (const x of [EL, ER]) { line(c, x - 4, EY - 4, x + 4, EY + 4, INK, 2.5); line(c, x + 4, EY - 4, x - 4, EY + 4, INK, 2.5); } break;
    }
    if (tf) c.restore();
  }
  function brows(c, a, hc) {
    const col = shade(hc, -0.1);
    switch (a.brows) {
      case 1: line(c, EL - 5, 45, EL + 4, 44, col, 2); line(c, ER - 4, 44, ER + 5, 45, col, 2); break;
      case 2: line(c, EL - 6, 45, EL + 5, 44, col, 4.5); line(c, ER - 5, 44, ER + 6, 45, col, 4.5); break;
      case 3: line(c, EL - 6, 42, EL + 5, 46, col, 3); line(c, ER - 5, 46, ER + 6, 42, col, 3); break;
      case 4:
        for (const x of [EL, ER]) { c.beginPath(); c.arc(x, 45, 6, Math.PI * 1.2, Math.PI * 1.8); c.strokeStyle = col; c.lineWidth = 2.5; c.lineCap = 'round'; c.stroke(); }
        break;
    }
  }
  // p (fra animate) får munden til at leve: o = hvor åben den er (snak, grin, "YAY!"), tungen vipper, og munden kan slingre.
  // Når en mund åbner sig, er den ÉN solid sort form (ejerens ønske): smil/sur/hugtænder folder stregen ud til en sort mund
  // (hugtænderne hænger fra overlæben), flad og smirk bliver en tykkere sort streg, grinet bliver højere (tænderne bliver som de er).
  const SM = { cx: 50, cy: 67, r: 8 };                                         // smilets bue (også tunge og hugtænder)
  const SM_Y = SM.cy + SM.r * Math.sin(Math.PI * 0.15), SM_X = SM.r * Math.cos(Math.PI * 0.15);
  function smilePath(c, o) {                                                   // åbent smil: bunden = buen (lidt dybere), toppen = en kurve,
    const yc = 79.37 + (69.5 - 79.37) * o;                                     // der ved o = 0 ligger oven i buen og ved o = 1 er næsten lige
    c.beginPath();
    c.save(); c.translate(0, SM_Y); c.scale(1, 1 + 0.4 * o); c.translate(0, -SM_Y);
    c.arc(SM.cx, SM.cy, SM.r, Math.PI * 0.15, Math.PI * 0.85);
    c.restore();
    c.quadraticCurveTo(50, yc, 50 + SM_X, SM_Y); c.closePath();
    return x => { const s = (x - (50 - SM_X)) / (2 * SM_X); return (1 - s) * (1 - s) * SM_Y + 2 * s * (1 - s) * yc + s * s * SM_Y; }; // overlæbens højde ved x
  }
  function solid(c) { c.fillStyle = INK; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); }
  function mouth(c, a, p) {
    const y = 71, o = (p && p.open) || 0, k = (p && p.mpulse) || 1, OPEN = o > 0.03;
    const tf = p && (p.mrot || p.msx !== 1);
    if (tf) { c.save(); c.translate(50, y); c.rotate(p.mrot); c.scale(p.msx, 1); c.translate(-50, -y); }
    c.lineCap = 'round';
    switch (a.mouth) {
      case 0:
        if (OPEN) { smilePath(c, o); solid(c); break; }
        c.beginPath(); c.arc(50, y - 4, 8, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); break;
      case 1: {                                                                // grin: den sorte mund bliver højere, tænderne er de samme
        c.save(); c.translate(0, y - 2); c.scale(1, 1 + 0.45 * o); c.translate(0, -(y - 2));
        c.beginPath(); c.arc(50, y - 2, 9, 0, Math.PI); c.closePath(); c.restore(); c.fillStyle = INK; c.fill();
        c.fillStyle = '#fff'; c.fillRect(42, y - 2, 16, 3.5);
        break;
      }
      case 2:
        c.save(); c.translate(0, y - 3); c.scale(1, 1 + 0.55 * o); c.translate(0, -(y - 3));
        c.beginPath(); c.arc(50, y - 3, 10, 0, Math.PI); c.closePath(); c.fillStyle = '#5a1020'; c.fill();
        c.beginPath(); c.arc(50, y + 4, 5, Math.PI, 0); c.fillStyle = '#ff6b81'; c.fill();
        c.restore();
        break;
      case 3:
        c.beginPath(); c.arc(50, y - 4, 8, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke();
        c.save(); if (p) { c.translate(54.5, y + 1); c.rotate(p.tongue); c.translate(-54.5, -(y + 1)); } // tungen vipper
        rr(c, 51, y + 1, 7, 8, 3.5); c.fillStyle = '#ff6b81'; c.fill();
        c.restore();
        break;
      case 4: line(c, 43, y, 57, y, INK, 2.5 + 5 * o); break;                  // flad: en tykkere sort streg, når den "snakker"
      case 5: { const m = (1 + 0.3 * o) * (1 + (k - 1) * 0.8); c.beginPath(); c.ellipse(50, y, 4 * m, 5 * m, 0, 0, TAU); c.fillStyle = INK; c.fill(); break; }
      case 6: c.beginPath(); c.moveTo(43, y + 1); c.quadraticCurveTo(52, y + 3, 58, y - 3); c.strokeStyle = INK; c.lineWidth = 2.5 + 4 * o; c.stroke(); break;
      case 7: {                                                                // sur: toppen = buen (lidt højere), bunden folder sig ud
        const FY = y + 6 - 8 * Math.sin(Math.PI * 0.15);
        c.beginPath();
        if (OPEN) {
          c.save(); c.translate(0, FY); c.scale(1, 1 + 0.4 * o); c.translate(0, -FY);
          c.arc(50, y + 6, 8, Math.PI * 1.15, Math.PI * 1.85); c.restore();
          c.quadraticCurveTo(50, 64.63 + (74.5 - 64.63) * o, 50 - SM_X, FY); c.closePath(); solid(c); break;
        }
        c.arc(50, y + 6, 8, Math.PI * 1.15, Math.PI * 1.85); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); break;
      }
      case 8: {
        let top = null;
        if (OPEN) { top = smilePath(c, o); solid(c); }
        else { c.beginPath(); c.arc(50, y - 4, 8, Math.PI * 0.15, Math.PI * 0.85); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
        c.fillStyle = '#fff';                                                  // hugtænderne hænger fra overlæben
        for (const x of [45, 55]) { const ty = top ? top(x) + 0.3 : y + 2.5; c.beginPath(); c.moveTo(x - 2, ty); c.lineTo(x + 2, ty); c.lineTo(x, ty + 4.5); c.closePath(); c.fill(); }
        break;
      }
    }
    if (tf) c.restore();
  }
  function beard(c, a, hc) {
    c.fillStyle = hc;
    switch (a.beard) {
      case 1:
        inHead(c, a.face, () => {
          c.globalAlpha = 0.35;
          for (let y = 66; y < 92; y += 3) for (let x = 20; x < 82; x += 3) if ((x + y) % 2 === 0) circle(c, x + (y % 2), y, 0.9, hc);
          c.globalAlpha = 1;
        });
        break;
      case 2: rr(c, 41, 64, 18, 5, 3); c.fill(); break;
      case 3:
        for (const s of [-1, 1]) {
          c.beginPath(); c.moveTo(50, 65);
          c.quadraticCurveTo(50 + s * 9, 62, 50 + s * 11, 67);
          c.quadraticCurveTo(50 + s * 13, 71, 50 + s * 15, 66);
          c.quadraticCurveTo(50 + s * 12, 73, 50 + s * 6, 69);
          c.closePath(); c.fill();
        }
        break;
      case 4: c.beginPath(); c.moveTo(44, 77); c.lineTo(56, 77); c.lineTo(50, 90); c.closePath(); c.fill(); break;
      case 5:
        inHead(c, a.face, () => {
          c.beginPath(); c.moveTo(0, 58); c.lineTo(27, 58); c.quadraticCurveTo(50, 92, 73, 58); c.lineTo(100, 58); c.lineTo(100, 100); c.lineTo(0, 100); c.closePath();
          c.fillStyle = hc; c.fill();
        });
        c.beginPath(); c.ellipse(50, 71, 9, 6, 0, 0, TAU); c.fillStyle = hc; c.fill();
        break;
    }
  }
  function glasses(c, a) {
    switch (a.glasses) {
      case 1:
        for (const x of [EL, ER]) { c.beginPath(); c.arc(x, EY, 8, 0, TAU); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); }
        line(c, EL + 8, EY, ER - 8, EY, INK, 2);
        break;
      case 2:
        for (const x of [EL, ER]) { rr(c, x - 8, EY - 6, 16, 12, 2); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); }
        line(c, EL + 8, EY - 1, ER - 8, EY - 1, INK, 2.5);
        break;
      case 3:
        for (const x of [EL, ER]) { rr(c, x - 9, EY - 6, 18, 12, 5); c.fillStyle = '#111'; c.fill(); line(c, x - 5, EY - 3, x - 1, EY - 3, '#ffffff88', 1.5); }
        line(c, EL + 8, EY - 2, ER - 8, EY - 2, '#111', 2.5);
        break;
      case 4: heart(c, EL, EY, 7.5, '#ff2d6fcc'); heart(c, ER, EY, 7.5, '#ff2d6fcc'); line(c, EL + 7, EY - 2, ER - 7, EY - 2, '#c2185b', 2); break;
      case 5:
        line(c, 22, 44, 78, 40, '#111', 1.8);
        c.beginPath(); c.ellipse(ER, EY, 8, 7, 0, 0, TAU); c.fillStyle = '#111'; c.fill();
        break;
      case 6: rr(c, 26, EY - 6, 48, 12, 6); c.fillStyle = '#22d3eecc'; c.fill(); line(c, 30, EY - 3, 46, EY - 3, '#ffffffaa', 1.5); break;
    }
  }
  function extrasUnder(c, a) {
    switch (a.extra) {
      case 1: for (const [x, y] of [[34, 62], [37, 65], [31, 65], [66, 62], [63, 65], [69, 65]]) circle(c, x, y, 1.1, '#a0522d'); break;
      case 2: c.globalAlpha = 0.45; circle(c, 33, 64, 5, '#ff4d6d'); circle(c, 67, 64, 5, '#ff4d6d'); c.globalAlpha = 1; break;
      case 5: for (const s of [-1, 1]) { line(c, 50 + s * 13, 61, 50 + s * 22, 61, '#e63946', 2.5); line(c, 50 + s * 13, 65, 50 + s * 22, 65, '#1d3557', 2.5); } break;
    }
  }
  function extrasOver(c, a, top, hw) {
    switch (a.extra) {
      case 3:
        line(c, 35, 44, 43, 64, '#b5524a', 2);
        for (let i = 0; i < 3; i++) { const t = 0.25 + i * 0.25, x = 35 + 8 * t, y = 44 + 20 * t; line(c, x - 3, y + 1, x + 3, y - 1, '#b5524a', 1.2); }
        break;
      case 4: circle(c, 50 - hw - 1, 64, 2.6, '#ffd000'); circle(c, 50 + hw + 1, 64, 2.6, '#ffd000'); break;
      case 6: star(c, 68, 66, 5, '#ffd000'); break;
      case 7:
        c.save(); c.translate(36, top + 12); c.rotate(-0.5);
        rr(c, -9, -3.5, 18, 7, 3); c.fillStyle = '#f5c99b'; c.fill();
        c.fillStyle = '#e0a979'; c.fillRect(-3, -3.5, 6, 7);
        c.restore();
        break;
    }
  }

  // ---------- Hatte ----------
  function hat(c, a, top, hw) {
    switch (a.hat) {
      case 1: case 2: { // kasket (forlæns / baglæns)
        const col = '#e03131';
        c.beginPath(); c.ellipse(50, top + 9, hw + 3, 17, 0, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
        c.beginPath();
        if (a.hat === 1) c.ellipse(50 + hw * 0.55, top + 9, hw * 0.85, 4, 0, 0, TAU);
        else c.ellipse(50 - hw - 2, top + 7, 9, 3, -0.3, 0, TAU);
        c.fillStyle = shade(col, -0.25); c.fill();
        circle(c, 50, top - 8, 2.5, shade(col, -0.25));
        break;
      }
      case 3: { // hue
        const col = '#1971c2';
        c.beginPath(); c.ellipse(50, top + 12, hw + 3, 22, 0, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill();
        rr(c, 50 - hw - 4, top + 6, 2 * hw + 8, 9, 4); c.fillStyle = shade(col, -0.2); c.fill();
        circle(c, 50, top - 12, 6, '#fff');
        break;
      }
      case 4: { // krone
        c.beginPath(); c.moveTo(32, top + 8); c.lineTo(32, top - 10); c.lineTo(41, top - 2); c.lineTo(50, top - 15);
        c.lineTo(59, top - 2); c.lineTo(68, top - 10); c.lineTo(68, top + 8); c.closePath();
        c.fillStyle = '#ffc928'; c.fill(); c.strokeStyle = '#d99a00'; c.lineWidth = 1.5; c.stroke();
        circle(c, 50, top + 1, 2.8, '#e8173a'); circle(c, 40, top + 3, 2, '#3b82f6'); circle(c, 60, top + 3, 2, '#22c55e');
        break;
      }
      case 5: // høj hat
        rr(c, 50 - hw - 5, top, 2 * hw + 10, 5, 2); c.fillStyle = '#111'; c.fill();
        rr(c, 35, top - 28, 30, 30, 3); c.fill();
        c.fillStyle = '#c92a2a'; c.fillRect(35, top - 6, 30, 5);
        break;
      case 6: // høretelefoner
        c.beginPath(); c.arc(50, 56, hw + 4, Math.PI * 1.05, Math.PI * 1.95); c.strokeStyle = '#222'; c.lineWidth = 5; c.stroke();
        for (const s of [-1, 1]) { rr(c, 50 + s * (hw + 4) - 6, 47, 12, 20, 5); c.fillStyle = '#e03131'; c.fill(); }
        break;
      case 7: { // festhat
        c.save();
        c.beginPath(); c.moveTo(37, top + 6); c.lineTo(63, top + 6); c.lineTo(50, top - 26); c.closePath(); c.clip();
        for (let i = 0; i < 6; i++) { c.fillStyle = i % 2 ? '#ffd43b' : '#9b5de5'; c.fillRect(30, top - 26 + i * 6, 40, 6); }
        c.restore();
        circle(c, 50, top - 26, 4, '#ff6b6b');
        break;
      }
      case 8: // horn
        for (const s of [-1, 1]) {
          c.beginPath(); c.moveTo(50 + s * 10, top + 6); c.quadraticCurveTo(50 + s * 24, top - 2, 50 + s * 20, top - 16);
          c.quadraticCurveTo(50 + s * 18, top - 2, 50 + s * 20, top + 8); c.closePath(); c.fillStyle = '#d62828'; c.fill();
        }
        break;
      case 9: c.beginPath(); c.ellipse(50, top - 9, 18, 5, 0, 0, TAU); c.strokeStyle = '#ffd43b'; c.lineWidth = 3.5; c.stroke(); break;
      case 10: // cowboyhat
        c.beginPath(); c.ellipse(50, top + 5, hw + 15, 6, 0, 0, TAU); c.fillStyle = '#8b5a2b'; c.fill();
        rr(c, 34, top - 16, 32, 22, 8); c.fill();
        c.fillStyle = '#5c3a1a'; c.fillRect(34, top, 32, 4);
        break;
    }
  }

  // ---------- Tegn hele avataren ----------
  function draw(canvas, a, p) {
    if (api.render3d && api.render3d(canvas, a, p)) return;                     // 3D-avataren (avatar3d.js) – ellers den flade 2D-tegning herunder
    const c = canvas.getContext('2d');
    const top = TOPS[a.face], hw = HWS[a.face];
    const skin = COLORS.skin[a.skin], hc = COLORS.hairColor[a.hairColor];
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.scale(canvas.width / 100, canvas.height / 100);
    c.beginPath(); c.arc(50, 50, 50, 0, TAU); c.fillStyle = COLORS.bg[a.bg]; c.fill();
    c.clip();
    if (p) c.translate(0, p.hop);                                                // hele figuren hopper (baggrunden står stille)

    c.save(); if (p) c.translate(0, p.body);                                     // kroppen trækker vejret
    rr(c, 14, 86, 72, 40, 20); c.fillStyle = COLORS.shirt[a.shirt]; c.fill();   // trøje
    c.fillStyle = shade(skin, -0.12); c.fillRect(42, 76, 16, 13);                // hals
    c.restore();
    c.save();                                                                    // hovedet (med hår, ansigt og hat) vipper om halsen
    if (p) { c.translate(50 + p.x, 82 + p.y); c.rotate(p.rot); c.translate(-50, -82); }
    hairBack(c, a, hc, top, hw);
    circle(c, 50 - hw - 1, 57, 6, shade(skin, -0.05));                         // ører
    circle(c, 50 + hw + 1, 57, 6, shade(skin, -0.05));
    headPath(c, a.face); c.fillStyle = skin; c.fill();
    extrasUnder(c, a);
    hairFront(c, a, hc, top, hw);
    beard(c, a, hc);
    brows(c, a, hc);
    eyes(c, a, p);
    c.beginPath(); c.arc(50, 61, 3, Math.PI * 0.1, Math.PI * 0.9); c.strokeStyle = shade(skin, -0.3); c.lineWidth = 1.8; c.stroke(); // næse
    mouth(c, a, p);
    glasses(c, a);
    extrasOver(c, a, top, hw);
    hat(c, a, top, hw);
    c.restore();
    c.restore();
  }

  // ---------- Kun ansigtet – til 3D-avataren (avatar3d.js), der maler det på sit 3D-hoved som et billede ----------
  // Samme øjne, bryn, næse, mund, skæg, briller og pynt som i 2D (og samme bevægelser: blink, blik, munden, der følger lyden),
  // på en bund i hudfarven (lidt lysere, så 3D-lyset ikke gør huden for mørk). Hår, ører, hat og øreringe er 3D-former.
  function drawFace(canvas, a, p) {
    const c = canvas.getContext('2d'), skin = COLORS.skin[a.skin], hc = COLORS.hairColor[a.hairColor];
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = shade(skin, SKIN3D); c.fillRect(0, 0, canvas.width, canvas.height);
    c.scale(canvas.width / 100, canvas.height / 100);
    extrasUnder(c, a); beard(c, a, hc); brows(c, a, hc); eyes(c, a, p);
    c.beginPath(); c.arc(50, 61, 3, Math.PI * 0.1, Math.PI * 0.9); c.strokeStyle = shade(skin, -0.3); c.lineWidth = 1.8; c.stroke(); // næse
    mouth(c, a, p); glasses(c, a);
    if (a.extra !== 4) extrasOver(c, a, TOPS[a.face], HWS[a.face]);
    c.restore();
  }
  const SKIN3D = 0.07;                                                           // hvor meget lysere huden er i 3D

  // ---------- Levende avatarer (ejerens ønske) ----------
  // animate(canvas, a, mode) tegner avataren igen og igen med små bevægelser: kroppen trækker vejret, hovedet vipper blødt,
  // øjnene blinker og kigger af og til til siden (stjerne-/hjerteøjne pulserer), og munden snakker/griner (tungen vipper). mode: 'idle' = rolig, 'happy' = små glade hop (hall of fame),
  // 'dizzy' = hovedet slingrer rundt (dødsskærmen). Bruges kun dér, hvor ejeren har bedt om det – IKKE på knapperne i avatar-menuen.
  // Ydelse: kun lærreder, der faktisk er synlige (IntersectionObserver), tegnes – højst 30 gange i sekundet – og løkken står helt
  // stille, når ingen er synlige. Lærreder, der er fjernet fra siden, glemmes af sig selv. "Reducér bevægelse" = kun blink.
  const live = new Map(), seen = new Set(), FPS = 30;
  let fps = FPS, cost = 0;                                         // billedraten falder, hvis tegningen bliver tung (se tick)
  const calm = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  let io = null, raf = 0, lastT = 0;
  // Én taler ad gangen (ejerens ønske: der skal lyd til HVER gang en mund åbner sig). Vil en avatar tale, mens en anden synlig
  // avatar taler, venter den på tur med lukket mund. floor = hvornår den, der taler nu, er færdig + en lille pause (sekunder).
  let floor = 0, floorOwner = null;
  const PAUSE = 0.9;
  // MUNDEN FØLGER LYDEN (ejerens ønske): er det avatarens tur, vælger spillet klippene (api.onTalk) og giver et "spor" tilbage:
  // hvornår hvert klip spiller, hurtigheden og klippets lydstyrke-kurve. Munden åbner sig præcis så meget, som der lyder lige nu
  // (trackOpen), og står lukket i pauserne. Uden spillets lyd: de gamle, rolige åbninger (sineTrack).
  // o.prompt = spillet styrer selv rækkefølgen (Hall of fame-introen): venter kun, til den, der taler, er færdig – ikke pausen bagefter.
  // o.short = vælg et kort klip, hvis munden har et (så lyden passer ind i sekvensen).
  function speak(cv, e, now, n, yay, o = {}) {
    if (!cv || quietAll || now < floor - (o.prompt ? PAUSE : 0) || e.silent || !shown(cv)) return false;
    const tr = api.onTalk && api.onTalk({ mouth: e.a.mouth, mode: e.mode, n, yay, voice: voiceOf(e.a), canvas: cv, short: !!o.short });
    e.track = tr && tr.parts && tr.parts.length ? tr : sineTrack(now, n);
    floor = e.track.end + PAUSE; floorOwner = cv;
    return true;
  }
  // Avataren taler kun, når den rent faktisk SES (ejerens ønske): IntersectionObserver ser ikke gennemsigtighed, så fx Hall of
  // fame-podiets avatarer, der endnu ikke er faldet ned på podiet (opacity 0), må ikke sige noget. Hele vejen op gennem siden skal
  // den samlede gennemsigtighed være mindst 0,9 (= næsten helt fremme). Tjekkes kun, når den vil tale (ikke hvert billede).
  function shown(cv) {
    let o = 1;
    for (let el = cv; el && o >= 0.9; el = el.parentElement) {
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.display === 'none') return false;
      o *= +cs.opacity;
    }
    return o >= 0.9;
  }
  function sineTrack(now, n) { return { sine: now, n, parts: [], end: now + 1.5 * n }; }
  const envAt = (str, i) => i >= 0 && i < str.length ? parseInt(str[i], 36) / 35 : 0;
  function trackOpen(tr, now) {
    if (tr.sine !== undefined) { const m = (now - tr.sine) / (tr.end - tr.sine); return m >= 0 && m <= 1 ? Math.pow(Math.sin(m * Math.PI * tr.n), 2) : 0; }
    for (const q of tr.parts) {
      if (now < q.at || now > q.at + q.len) continue;
      const f = (now - q.at) * q.rate * tr.fps, i = Math.floor(f), a = envAt(q.env, i);   // klippets egen tid (hurtigere ved højere tone)
      return (a + (envAt(q.env, i + 1) - a) * (f - i)) * q.open;
    }
    return 0;
  }
  // Avataren vises ikke længere (scrollet væk, panel lukket, fjernet): spillet stopper dens stemme (api.onHush), den giver ordet
  // videre, og munden lukker – og den starter forfra næste gang den ses, så der aldrig er en åben mund uden lyd.
  function hush(cv) {
    const e = live.get(cv);
    if (e) { e.track = null; e.talkAt = null; e.sayN = 0; doneSay(e, false); }
    if (floorOwner === cv) { floor = 0; floorOwner = null; }
    if (api.onHush) api.onHush(cv);
  }
  // Avataren skal tie MED DET SAMME, selv om den stadig ses (ejerens ønske: når Hall of fame begynder at tone ud i sort):
  // stemmen stopper, og munden åbner sig ikke mere (så der aldrig er en åben mund uden lyd). Den bevæger sig ellers som før.
  // Spillet beder en avatar sige noget SNART (fx når den lander på Hall of fame-podiet – ejerens ønske: alle på podiet siger noget).
  // Den venter på sin tur og på at blive set, og siger så n lyde (glad = lidt lysere). Glemmes, hvis avataren ikke vises længere.
  // Giver et løfte, der opfyldes, når lyden er færdig (true) – eller false, hvis avataren blev stoppet/skjult, før den nåede at sige den.
  function say(canvas, n = 1, o = {}) {
    const e = live.get(canvas);
    if (!e || e.silent) return Promise.resolve(false);
    doneSay(e, false);
    e.sayN = n; e.sayOpt = o;
    return new Promise(r => { e.sayDone = r; });
  }
  function doneSay(e, ok) { const d = e.sayDone; e.sayDone = null; e.sayTrack = null; if (d) d(ok); }
  function silence(canvas) { const e = live.get(canvas); if (e) e.silent = true; hush(canvas); }
  // ALLE avatarer tier (ejerens ønske: fx mens den hemmelige nøgle-skærm er fremme – den dækker dem, men de er stadig "synlige"):
  // ingen nye lyde, og de, der taler, stopper med det samme. quiet(false) = de må tale igen (de starter forfra med lukket mund).
  let quietAll = false;
  function quiet(on) { quietAll = !!on; if (quietAll) for (const cv of live.keys()) hush(cv); }
  function pose(e, t, cv) {                                       // cv = lærredet, når det tegnes synligt (så må det sige lyd)
    const p = { x: 0, y: 0, rot: 0, body: 0, hop: 0, blink: 0, pulse: 1, look: 0, open: 0, mrot: 0, msx: 1, tongue: 0, mpulse: 1 };
    const now = t;                                                 // fælles ur for alle avatarer (til turen)
    t += e.ph;                                                     // hver avatar har sin egen takt, så de ikke bevæger sig i kor
    if (e.blinkAt === null) e.blinkAt = t + 0.4 + Math.random() * 2.5;
    const b = (t - e.blinkAt) / 0.17;                              // et blink varer 0,17 s
    if (b > 1) e.blinkAt = t + (Math.random() < 0.18 ? 0.25 : 2.2 + Math.random() * 3.2); // nogle gange et dobbelt-blink
    else if (b >= 0) p.blink = Math.sin(b * Math.PI);
    p.pulse = 1 + 0.09 * Math.sin(t * 5.5);
    if (calm.matches) return p;
    if (e.lookAt === null) { e.lookAt = t + 1 + Math.random() * 3; e.lookDir = Math.random() < 0.5 ? -1 : 1; }
    const l = (t - e.lookAt) / 1.2;                                // et blik til siden: 1,2 s, glider ud og ind igen
    if (l > 1) { e.lookAt = t + 2.5 + Math.random() * 4; e.lookDir = Math.random() < 0.5 ? -1 : 1; }
    else if (l >= 0) p.look = e.lookDir * 2.4 * Math.min(1, l / 0.15, (1 - l) / 0.15);
    if (e.talkAt === null) e.talkAt = t + 0.8 + Math.random() * 3;
    if (e.sayN && !e.track && speak(cv, e, now, e.sayN, e.mode === 'happy', e.sayOpt)) { e.sayN = 0; e.sayTrack = e.track; } // spillet bad den sige noget (say)
    // En gang imellem siger avataren noget (2 lyde, latter-munden 3 "ha") – kun på sin tur, ellers venter den lidt og prøver igen.
    // e.auto = false (animate(..., { talk: false })): avataren siger KUN noget, når spillet beder om det (say) – fx på Hall of fame-podiet.
    if (e.auto && !e.track && !e.sayN && t >= e.talkAt && !speak(cv, e, now, e.a.mouth === 2 ? 3 : 2, false))
      e.talkAt = t + (cv ? Math.max(0, floor - now) : 0) + 0.3 + Math.random() * 1.5;
    p.tongue = Math.sin(t * 2.2) * 0.25;                           // tungen vipper roligt (ca. hvert 3. sekund)
    p.mpulse = 1 + 0.09 * Math.sin(t * 1.8);                       // "Oh!"-munden pulserer roligt
    const br = Math.sin(t * Math.PI * 2 / 2.8), sw = Math.sin(t * Math.PI * 2 / 5.6);
    p.body = br * 0.7; p.y = br * 1.6; p.x = sw * 1.0; p.rot = sw * 0.07;
    if (e.mode === 'happy') {                                      // to små hop, så en pause
      const c = (t % 3) / 3, j = c < 0.14 ? Math.sin(c / 0.14 * Math.PI) : c < 0.28 ? 0.65 * Math.sin((c - 0.14) / 0.14 * Math.PI) : 0;
      p.hop = -j * 7; p.rot = sw * 0.08; p.y += j * 1.2;           // hovedet halter en anelse efter i hoppet
      // Glad lyd i hoppet (lidt lysere) – kun på avatarens tur; er en anden i gang, hopper den denne gang med lukket mund
      const cyc = Math.floor(t / 3);
      if (cv && e.auto && c < 0.6 && e.yayTry !== cyc) { e.yayTry = cyc; if (c < 0.06 && !e.track) speak(cv, e, now, 1, true); }
    } else if (e.mode === 'dizzy') {                               // hovedet slingrer rundt i små cirkler
      const w = t * Math.PI * 2 / 1.8;
      p.x = Math.cos(w) * 1.8; p.y = Math.sin(w) * 0.9 + br * 0.4; p.rot = Math.sin(w) * 0.1; p.body = 0;
      p.mrot = Math.sin(t * Math.PI * 2 / 3.6) * 0.14; p.msx = 1 + Math.sin(t * Math.PI * 2 / 2.9) * 0.08; // munden slingrer langsomt med
    }
    // Munden følger lyden: så åben, som sporet siger lige nu – blødt, så den ikke flimrer (åbner hurtigt, lukker lidt langsommere)
    let want = 0;
    if (e.track) {
      if (e.sayTrack === e.track && now >= e.track.end) doneSay(e, true); // det, spillet bad om, er sagt færdigt
      if (now > e.track.end + 0.25) { e.track = null; e.talkAt = t + 2.5 + Math.random() * 3; }
      else want = trackOpen(e.track, now);
    }
    const dt = Math.min(0.1, Math.max(0, now - (e.lastNow ?? now))); e.lastNow = now;
    e.mo = (e.mo || 0) + (want - (e.mo || 0)) * (1 - Math.exp(-(want > (e.mo || 0) ? 30 : 16) * dt));
    p.open = e.mo < 0.03 ? 0 : e.mo;
    return p;
  }
  // voice = avatarens egen stemmehøjde (0,9-1,12), altid den samme for den samme avatar, så de ikke lyder ens, når de taler på skift.
  function voiceOf(a) { let h = 7; for (const ch of encode(a)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return 0.9 + (h % 23) / 100; }
  function tidy(now) {                                             // glem lærreder, der ikke længere er på siden
    for (const [cv, e] of live) {
      if (cv.isConnected) e.was = true;
      else if (e.was || now - e.born > 10000) stopAnimate(cv);
    }
  }
  function tick(now) {
    raf = 0;
    tidy(now);
    if (!seen.size) return;                                        // intet synligt: løkken hviler, til noget bliver synligt
    if (now - lastT >= 1000 / fps - 2) {
      lastT = now;
      const t0 = performance.now();
      for (const cv of seen) { const e = live.get(cv); if (e) draw(cv, e.a, pose(e, now / 1000, cv)); }
      // Bliver det tungt at tegne alle de synlige avatarer (fx 3D på en langsom telefon), bevæger de sig lidt sjældnere, så resten forbliver glat
      cost += (performance.now() - t0 - cost) * 0.1;
      fps = cost > 9 ? 15 : cost > 6 ? 20 : FPS;
    }
    raf = requestAnimationFrame(tick);
  }
  function wake() { if (!raf && seen.size) raf = requestAnimationFrame(tick); }
  function animate(canvas, a, mode = 'idle', o = {}) {
    let e = live.get(canvas);
    if (e) { e.a = a; e.mode = mode; e.auto = o.talk !== false; }
    else {
      const now = performance.now();
      tidy(now);
      e = { a, mode, ph: Math.random() * 30, blinkAt: null, lookAt: null, lookDir: 1, talkAt: null, born: now, was: canvas.isConnected,
            auto: o.talk !== false };
      live.set(canvas, e);
      if (!io && window.IntersectionObserver) io = new IntersectionObserver(list => {
        for (const x of list) { if (x.isIntersecting && live.has(x.target)) seen.add(x.target); else if (seen.delete(x.target)) hush(x.target); }
        wake();
      });
      if (io) io.observe(canvas);
    }
    draw(canvas, a, pose(e, performance.now() / 1000));            // tegnes med det samme, også før den bliver synlig
  }
  function stopAnimate(canvas) { hush(canvas); live.delete(canvas); seen.delete(canvas); if (io) io.unobserve(canvas); }

  const api = { FIELDS, COLORS, NAMES, ADJ, NOUN, count, encode, decode, random, nickname, draw, animate, stopAnimate, silence, say, quiet,
    liveOnScreen: () => seen.size,                                 // til test: hvor mange levende avatarer der tegnes lige nu
    onTalk: null,                                                  // sættes af spillet: spiller lyden og giver sporet, munden følger
    onHush: null, // sættes af spillet: stop lyden, når avataren ikke vises længere
    render3d: null, _3d: { face: drawFace, shade, SKIN3D, TOPS, HWS } }; // render3d sættes af avatar3d.js (null = 2D, fx uden WebGL)
  window.RoadAvatar = api;
})();
