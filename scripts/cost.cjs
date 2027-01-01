// Cost de cada beat (ms per fotograma, gamma baixa, 1366×768), SEMPRE a la mateixa resolució interna: si no, la resolució
// automàtica falseja la comparació. Un sol html per execució: amb dues o tres pàgines obertes alhora, es destorben.
// Ús: node scripts/cost.cjs <camí absolut a l'html> <id,id… | 1/4> [espera en ms] [carpeta de captures]
// El primer beat surt dues vegades: la primera és per escalfar i no compta. Sense targeta gràfica, els ms només serveixen per comparar.
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [, , hs, ids, esp = '2600', dir] = process.argv; if (dir) fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), P = [];
  const vis = (p, v) => p.evaluate((v) => { const e = window.__ULTIMA.engine; window.__r ||= e.render; e.render = v ? window.__r : () => {}; document.documentElement.style.display = v ? '' : 'none'; }, v);
  for (const h of hs.split(',')) { const p = await (await b.newContext({ viewport: { width: 1366, height: 768 } })).newPage(), n = h.split('/').pop().replace('.html', '');
    p.on('console', (m) => { if (m.type() === 'error' || /THREE\.(?!WebGLRenderer: KHR)/.test(m.text())) console.log('!!', n, m.text().slice(0, 400)); }); p.on('pageerror', (e) => console.log('!!', n, e.message));
    await p.goto('file://' + h + '?debug&nofs&nosafe&noshake&gamma=baixa');
    await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 60000 }); await p.keyboard.press('Enter');
    for (let k = 0; k < 120; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(200); await p.keyboard.press('x'); }
    await p.evaluate(() => { const e = window.__ULTIMA.engine; e.lockQuality(true); e.quiet = true; }); await vis(p, false); P.push([p, n]); }
  const l = await P[0][0].evaluate(() => window.__ULTIMA.director.beats.map((x) => x.id)); let L = ids.split(','); const m = ids.match(/^(\d+)\/(\d+)$/); if (m) L = l.filter((_, i) => i % +m[2] === +m[1] - 1); L.unshift(L[1]);
  for (const id of L) { const o = [], px = [];
    for (const [p, n] of P) { await p.bringToFront();
      await vis(p, true); await p.evaluate(() => { const e = window.__ULTIMA.engine, w = innerWidth, h = innerHeight, R = Math.min(1, Math.sqrt(0.72e6 / (w * h))); e.renderer.setPixelRatio(R); e.renderer.setSize(w, h, false); e.composer.setSize(w, h, false); });
      await vis(p, true);
      await p.evaluate((id) => { const D = window.__ULTIMA.director; D.goTo(D.beats.findIndex((x) => x.id === id), 'jump'); }, id); await p.waitForTimeout(+esp);
      const [ms, r] = await p.evaluate(() => { const e = window.__ULTIMA.engine, g = e.renderer.getContext(), px = new Uint8Array(4), a = [];
        for (let k = 0; k < 9; k++) { const t = performance.now(); e.render(0.0001); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); a.push(performance.now() - t); } return [a.sort((x, y) => x - y)[3], g.drawingBufferWidth + 'x' + g.drawingBufferHeight + '/' + e.composer.inputBuffer.width]; });
      o.push(ms); px.push(r); if (dir) await p.screenshot({ path: `${dir}/${id}-${n}.jpg`, type: 'jpeg', quality: 85 }); await vis(p, false); }
    console.log(id.padEnd(12), o.map((x) => x.toFixed(0)).join(' '), new Set(px).size > 1 ? 'DIFERENT ' + px.join(' ') : px[0]); }
  await b.close(); })();
