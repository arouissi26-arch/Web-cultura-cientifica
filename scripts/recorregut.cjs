// Arriba a cada beat de tres maneres —endavant amb la tecla, saltant-hi i enrere amb la tecla— i les posa de costat: han de ser iguals.
// (Una captura que només hi arriba saltant no veu els errors del pas normal, i al revés.) També compta errors i sons que es queden penjats.
// Ús: node scripts/recorregut.cjs <html> <out.jpg> [des de-fins a] [segons d'espera endavant] [segur]
const { chromium } = require('playwright'), path = require('path'), sharp = require('sharp');
(async () => {
  const [, , html, out, rang = '0-99', seg = '12', mode = ''] = process.argv, [a, z0] = rang.split('-').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 640, height: 360 } });
  let errors = 0;
  p.on('pageerror', (e) => { errors++; console.log('ERR', e.message); });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|KHR/.test(m.text())) { errors++; console.log(m.type(), m.text().slice(0, 300)); } });
  await p.goto('file://' + path.resolve(html) + '?debug&nofs&noshake&gamma=baixa' + (mode === 'segur' ? '&safe' : '&nosafe'));
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 });
  await p.keyboard.press('Enter');
  for (let k = 0; k < 150; k++) { if (await p.evaluate(() => window.__ULTIMA?.director?.index >= 0 && !!window.__ULTIMA.scenes)) break; await p.waitForTimeout(300); await p.keyboard.press('x'); }
  const ids = await p.evaluate(() => { const U = window.__ULTIMA; U.engine.lockQuality?.(true); U.engine.quiet = true; return U.director.beats.map((x) => x.id); });
  const z = Math.min(z0, ids.length - 1);
  const quiet = (i) => p.waitForFunction((i) => { const d = window.__ULTIMA.director; return Math.abs(d.tl.time() - d.beats[i].time) < 0.01; }, i, { timeout: 100000 });
  const salta = async (i) => { await p.evaluate((i) => window.__ULTIMA.director.goTo(i, 'jump'), i); await quiet(i); };
  const foto = async () => sharp(await p.screenshot()).resize(480).toBuffer();
  const F = {};
  for (let i = a; i <= z; i++) F[i] = [];
  await salta(Math.max(0, a - 1));
  await p.waitForTimeout(2000);
  for (let i = a; i <= z; i++) { if (i > 0) await p.keyboard.press('ArrowRight'); await quiet(i); await p.waitForTimeout(+seg * 1000); F[i].push(await foto()); }
  if (z < ids.length - 1) { await p.keyboard.press('ArrowRight'); await quiet(z + 1); await p.waitForTimeout(1500); }
  for (let i = z; i >= a; i--) { if (i < ids.length - 1) await p.keyboard.press('ArrowLeft'); await quiet(i); await p.waitForTimeout(2200); F[i].push(await foto()); }
  const ordre = []; // salts llargs: la meitat del rang endavant i enrere
  const n = z - a + 1, pas = Math.max(1, (n >> 1) | 1);
  for (let k = 0, i = 0; k < n; k++) { while (ordre.includes(i)) i = (i + 1) % n; ordre.push(i); i = (i + pas) % n; }
  for (const k of ordre) { await salta(a + k); await p.waitForTimeout(2200); F[a + k].push(await foto()); }
  await b.close();
  const comp = [];
  for (let i = a; i <= z; i++) F[i].forEach((input, c) => comp.push({ input, left: c * 484 + ((i - a) % 2) * 1464, top: Math.floor((i - a) / 2) * 274 }));
  await sharp({ create: { width: 2920, height: Math.ceil(n / 2) * 274, channels: 3, background: '#777' } }).composite(comp).jpeg({ quality: 84 }).toFile(out);
  console.log(`beats ${a}-${z}: endavant, enrere i saltant · errors ${errors}`);
})();
