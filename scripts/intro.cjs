// Fotogrames de la introducció amb rellotge virtual, 30 per segon. Ús: node scripts/intro.cjs <html absolut> <carpeta> <des de (s)> <fins a (s)>
const { injecta } = require('./rellotge.cjs'); const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [, , html, out, de, a] = process.argv; fs.mkdirSync(out, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } }); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.addInitScript(injecta); await p.goto('file://' + html + '?debug&nofs&safe');
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 90000 });
  await p.evaluate(() => window.__rellotge.engega()); await p.keyboard.press('Enter'); await p.waitForTimeout(500);
  let n = 0; for (let k = 0; k < a * 30; k++) { await p.evaluate(() => window.__rellotge.pas(1000 / 30)); if (k >= de * 30) fs.writeFileSync(`${out}/${String(n++).padStart(4, '0')}.jpg`, await p.screenshot({ type: 'jpeg', quality: 80 })); }
  await b.close(); })();
