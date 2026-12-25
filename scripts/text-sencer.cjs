// Comprova que a cada beat el text ha acabat d'aparèixer quan el timeline s'hi atura (opacitat 1, sense retalls).
// Ús: node scripts/text-sencer.cjs [html] [des de-fins a]
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const html = path.resolve(process.argv[2] || 'dist/index.html');
  const [a, z] = (process.argv[3] || '0-99').split('-').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const p = await b.newPage({ viewport: { width: 960, height: 540 } });
  await p.goto(`file://${html}?debug&nofs&safe`); // el text és el mateix i no cal dibuixar el 3D
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 90000 });
  await p.keyboard.press('Enter');
  for (let k = 0; k < 60 && !(await p.evaluate(() => !!window.__ULTIMA?.anchors)); k++) { await p.waitForTimeout(300); await p.keyboard.press('x'); }
  const mal = await p.evaluate(([a, z]) => {
    const d = window.__ULTIMA.director, r = [];
    d.beats.forEach((q, i) => {
      if (i < a || i > z) return;
      d.tl.time(q.time);
      const el = document.querySelector(`.beat-${q.id}`);
      if (!el) return;
      for (const e of el.querySelectorAll('.kicker, .myth__kicker, .big, .myth__quote, .claims > *, .t-src, .callout, .cols > *')) {
        const o = +getComputedStyle(e).opacity;
        if (o < 0.99) r.push(`${q.id}: ${e.className || e.tagName} ${o.toFixed(2)} «${e.textContent.trim().slice(0, 40)}»`);
      }
    });
    return r;
  }, [a, z]);
  console.log(mal.length ? mal.join('\n') : 'text sencer a tots els beats');
  await b.close();
  process.exitCode = mal.length ? 1 : 0;
})();
