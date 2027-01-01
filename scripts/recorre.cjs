// Captura i mesura tots els beats: node scripts/recorre.cjs <html> <carpeta> [WxH] [gamma] [ids separats per comes | tots] [segon d'escena | final] [sense]
// Deixa un .jpg per beat, els fulls de contactes (full-N.jpg) i mesures.json (ms per fotograma, mediana, sense GPU).
//   segon d'escena: congela el rellotge de cada escena (i els moments) en aquell segon; «final» = estat final.
//   sense: amaga textos i etiquetes (només el 3D).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const sharp = require('sharp');
(async () => {
  const [, , html, out, size = '1366x768', gamma = 'baixa', ids = 'tots', quan = 'final', sense = ''] = process.argv;
  const [w, h] = size.split('x').map(Number);
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  let errors = 0;
  p.on('pageerror', (e) => { errors++; console.log('ERR', e.message); });
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|KHR/.test(m.text())) { errors++; console.log(m.type(), m.text().slice(0, 900)); } });
  await p.goto('file://' + path.resolve(html) + '?debug&nofs&nosafe&noshake&gamma=' + gamma);
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 });
  await p.keyboard.press('Enter');
  for (let k = 0; k < 120; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(400); await p.keyboard.press('x'); }
  await p.evaluate((q) => { const U = window.__ULTIMA; U.engine.lockQuality(true); U.audio.setMuted?.(true); U.engine.quiet = q === 'final' ? true : +q; }, quan);
  if (sense) await p.addStyleTag({ content: '#stage,#wipes,#photos,#kindtag,#callouts,.hud-layer,#cursor,#chirp,#safe-toast,#flash,#sweep,#curtain{visibility:hidden!important}' });
  else await p.addStyleTag({ content: '#cursor{display:none!important}' });
  const all = await p.evaluate(() => window.__ULTIMA.director.beats.map((x) => x.id));
  const llista = ids === 'tots' ? all : ids.split(',');
  const mes = {}, fitxers = [];
  for (const id of llista) {
    const i = all.indexOf(id);
    if (i < 0) { console.log('no existeix', id); continue; }
    await p.evaluate((i) => window.__ULTIMA.director.goTo(i, 'jump'), i);
    await p.waitForFunction((i) => { const d = window.__ULTIMA.director; return Math.abs(d.tl.time() - d.beats[i].time) < 0.01; }, i, { timeout: 120000 });
    await p.waitForTimeout(700);
    mes[id] = await p.evaluate(() => new Promise((ok) => {
      const E = window.__ULTIMA.engine, t = []; let f = E.frames, a = performance.now(); const t0 = a;
      (function k() { const n = performance.now(); if (E.frames !== f) { t.push((n - a) / (E.frames - f)); f = E.frames; a = n; }
        if (n - t0 > 1600 && t.length > 4) { t.sort((x, y) => x - y); ok(+t[t.length >> 1].toFixed(1)); } else requestAnimationFrame(k); })();
    }));
    const file = path.join(out, `${String(i).padStart(2, '0')}-${id}.jpg`);
    await p.screenshot({ path: file, type: 'jpeg', quality: 92 });
    fitxers.push(file);
  }
  await b.close();
  fs.writeFileSync(path.join(out, 'mesures.json'), JSON.stringify(mes, null, 1));
  const C = 3, F = 4, tw = 640, th = Math.round((640 * h) / w);
  for (let k = 0; k * C * F < fitxers.length; k++) {
    const part = fitxers.slice(k * C * F, (k + 1) * C * F);
    const comp = await Promise.all(part.map(async (f, j) => ({ input: await sharp(f).resize(tw, th).toBuffer(), left: (j % C) * (tw + 6), top: Math.floor(j / C) * (th + 6) })));
    await sharp({ create: { width: C * (tw + 6), height: Math.ceil(part.length / C) * (th + 6), channels: 3, background: '#444' } }).composite(comp).jpeg({ quality: 85 }).toFile(path.join(out, `full-${k}.jpg`));
  }
  console.log('errors', errors, JSON.stringify(mes));
})();
