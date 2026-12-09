// Laver kortets øer (map/<bane>.webp): hver bane som en lille svævende 3D-ø, bygget af spillets egne modeller.
// Kør fra repoets rod:  node .claude/skills/road-ball/scripts/map-bake.mjs [bane,bane,…]   (også kortets særlige øer: shop, fame)
// Kræver playwright-core (npm i playwright-core et sted, hvor node kan finde den) og Chrome (eller sæt CHROME=sti).
// Øernes indhold (ting, farver, kamera) står i map-bake-hook.js. Øerne bygges ens hver gang (faste tilfældige tal per bane) – kun små
// detaljer i spillets egne teksturer (fx hvilke vinduer der lyser) kan skifte fra gang til gang.
import { chromium } from 'playwright-core';
import http from 'http';
import fs from 'fs';
import path from 'path';
const ROOT = process.cwd(), HERE = path.dirname(new URL(import.meta.url).pathname);
const LVLS = (process.argv[2] || 'city,jungle,ice,candy,desert,sea,spooky,circus,psych').split(',');
const SIZE = +(process.env.SIZE || 1024); // 1024 px: kortets valgte ø kan blive op til 560 px bred (skarp på 2x-skærme) – før 512
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe'
  : process.platform === 'darwin' ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' : '/usr/bin/google-chrome');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const k = html.lastIndexOf('</script>');
html = html.slice(0, k) + fs.readFileSync(path.join(HERE, 'map-bake-hook.js'), 'utf8') + html.slice(k);
const TYPES = { '.js': 'text/javascript', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.mp3': 'audio/mpeg' };
const server = http.createServer((q, r) => { // lille lokal server: den ændrede index.html + repoets andre filer
  const u = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (u === '/' || u === '/index.html') { r.writeHead(200, { 'content-type': 'text/html' }); return r.end(html); }
  const f = path.join(ROOT, u); if (!f.startsWith(ROOT) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await chromium.launch({ executablePath: CHROME, headless: true });
const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
page.on('pageerror', e => console.log('fejl:', e.message));
await page.route(u => u.pathname.includes('/rest/v1/'), r => r.fulfill({ status: 200, contentType: 'application/json', body: '[]' })); // aldrig den rigtige online-liste
await page.goto(`http://127.0.0.1:${server.address().port}/index.html`, { waitUntil: 'load' });
await page.waitForFunction(() => window.__mapBake, null, { timeout: 30000 });
fs.mkdirSync(path.join(ROOT, 'map'), { recursive: true });
for (const l of LVLS) {
  const r = await page.evaluate(([l, S]) => window.__mapBake.bake(l, S, { q: 0.85 }), [l, SIZE]);
  const out = path.join(ROOT, 'map', l + '.webp');
  fs.writeFileSync(out, Buffer.from(r.webp.split(',')[1], 'base64'));
  const cut = Object.entries(r.edge).filter(([, n]) => n).map(([s]) => s);
  console.log(`${l}: ${Math.round(fs.statSync(out).size / 1024)} KB${cut.length ? '  ADVARSEL: rører kanten (' + cut.join(', ') + ') – flyt/skalér tingene' : ''}${r.spots.length ? '  podiets trin (% af billedet, til FAME_SPOTS): ' + JSON.stringify(r.spots) : ''}`);
}
await browser.close(); server.close();
