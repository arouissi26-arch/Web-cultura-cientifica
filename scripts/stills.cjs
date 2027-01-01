// ─────────────────────────────────────────────────────────────
//  Genera les imatges fixes del mode segur (src/assets/stills/*.webp)
//  i les posicions d'Europa, del forat negre i de les columnes de Sgr A*.
//
//  Ús:  npm run build && npm run stills && npm run build
//  Cal Playwright amb Chromium (require('playwright')).
//  Es fa amb la gamma alta per tenir la millor imatge; a 1280×720 i WebP 70 %.
// ─────────────────────────────────────────────────────────────
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'src/assets/stills');
const [FROM, TO] = (process.argv[2] || '').split('-').map(Number); // opcional: només un tros (0-15), per fer-ho en paral·lel
const W = 1280;
const H = 720;
const Q = 0.7;

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  page.on('pageerror', (e) => console.error('PAGEERROR', e.message));
  await page.goto('file://' + path.join(ROOT, 'dist/index.html') + '?debug&nofs&nosafe&gamma=alta');
  await page.waitForFunction(() => { const b = document.getElementById('pre-start'); return b && !b.disabled; }, null, { timeout: 180000 });
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => window.__ULTIMA && window.__ULTIMA.scenes, null, { timeout: 180000 });
  // Escenes amb animació d'arribada (escombrat de Tità): directament a l'estat final
  await page.evaluate(() => { window.__ULTIMA.scenes.ch1.quiet = window.__ULTIMA.engine.quiet = true; });
  // Només el 3D (i les etiquetes lligades al 3D): fora textos, fotos, HUD…
  await page.addStyleTag({ content: '#stage,#wipes,#photos,#kindtag,.hud-layer,#cursor,#chirp,#safe-toast,#flash,#sweep,#curtain{visibility:hidden!important}' });
  const n = await page.evaluate(() => window.__ULTIMA.director.count);
  const parcial = Number.isFinite(TO);
  if (!parcial) for (const f of fs.readdirSync(OUT)) if (f.endsWith('.webp')) fs.unlinkSync(path.join(OUT, f));
  const anchors = {};
  let bytes = 0;
  for (let i = parcial ? FROM : 0; i < (parcial ? Math.min(TO + 1, n) : n); i++) {
    // 'que-es': el moment de l'esclat explica més que l'anell que queda al final
    await page.evaluate((i) => { const U = window.__ULTIMA; U.engine.quiet = U.director.beats[i].id === 'que-es' ? 5 : true; }, i);
    await page.evaluate((i) => window.__ULTIMA.director.goTo(i, 'jump'), i);
    await page.waitForFunction((i) => { const d = window.__ULTIMA.director; return Math.abs(d.tl.time() - d.beats[i].time) < 0.01; }, i, { timeout: 120000 });
    await page.waitForTimeout(1200);
    // El forat negre sempre nítid (l'emborronat i la imatge real els fa el mode segur per sobre)
    await page.evaluate(() => { const m = window.__ULTIMA.scenes.ch3.mstate; m.blur = 0; m.real = 0; });
    await page.waitForTimeout(500);
    const id = await page.evaluate((i) => window.__ULTIMA.director.beats[i].id, i);
    const png = await page.screenshot({ type: 'png' });
    const webp = await page.evaluate(async ({ b64, q }) => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + b64;
      await img.decode();
      const c = new OffscreenCanvas(img.width, img.height);
      c.getContext('2d').drawImage(img, 0, 0);
      const blob = await c.convertToBlob({ type: 'image/webp', quality: q });
      const buf = new Uint8Array(await blob.arrayBuffer());
      let s = '';
      for (let k = 0; k < buf.length; k += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(k, k + 0x8000));
      return btoa(s);
    }, { b64: png.toString('base64'), q: Q });
    const file = path.join(OUT, `${String(i).padStart(2, '0')}-${id}.webp`);
    fs.writeFileSync(file, Buffer.from(webp, 'base64'));
    bytes += fs.statSync(file).size;
    anchors[i] = await page.evaluate(() => {
      const U = window.__ULTIMA;
      const w = innerWidth;
      const h = innerHeight;
      const r = {};
      const e = U.anchors.europa;
      if (U.scenes.ch1.group.visible && e) r.europa = { x: e.x / w, y: e.y / h, r: e.r / h };
      const h9 = U.anchors.tita;
      if (h9) r.tita = { x: h9.x / w, y: h9.y / h, r: h9.r / h };
      const b = U.scenes.ch3.screen;
      if (U.scenes.ch3.group.visible && b && b.on) r.bh = { x: b.x / w, y: b.y / h, r: b.r / h };
      const cc = U.compareCols[U.director.beats[U.director.index].id];
      if (cc) r.cols = cc.map((c) => ({ x: parseFloat(c.style.left) / w, y: parseFloat(c.style.top) / h }));
      return r;
    });
    process.stdout.write(`${i} ${id}  `);
  }
  fs.writeFileSync(path.join(OUT, parcial ? `anchors-${FROM}.json` : 'anchors.json'), JSON.stringify(anchors) + '\n');
  if (parcial) { // a trossos en paral·lel: l'últim que acaba ajunta les posicions
    const tot = {};
    for (const f of fs.readdirSync(OUT)) if (/^anchors-\d+\.json$/.test(f)) Object.assign(tot, JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')));
    if (Object.keys(tot).length === n) { fs.writeFileSync(path.join(OUT, 'anchors.json'), JSON.stringify(tot) + '\n'); for (const f of fs.readdirSync(OUT)) if (/^anchors-\d/.test(f)) fs.unlinkSync(path.join(OUT, f)); }
  }
  console.log(`\n${n} imatges, ${(bytes / 1024).toFixed(0)} kB en total`);
  await browser.close();
})();
