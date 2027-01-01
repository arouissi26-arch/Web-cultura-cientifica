// Rellotge virtual per a Playwright: el temps de la pàgina només avança quan se li diu. Serveix per veure una transició
// fotograma a fotograma (i gravar-la) encara que aquí no hi hagi gràfica. S'engega amb __rellotge.engega().
module.exports.injecta = () => {
  const R = { on: false, t: 0, raf: [], tm: [], id: 1 };
  const pn = performance.now.bind(performance), dn = Date.now.bind(Date), rq = window.requestAnimationFrame.bind(window), st = window.setTimeout.bind(window), ct = window.clearTimeout.bind(window);
  let d0 = 0;
  performance.now = () => (R.on ? R.t : pn());
  Date.now = () => (R.on ? d0 + R.t : dn());
  window.requestAnimationFrame = (f) => (R.on ? (R.raf.push(f), R.id++) : rq((t) => (R.on ? R.raf.push(f) : f(t))));
  window.setTimeout = (f, ms = 0, ...a) => { if (!R.on || typeof f !== 'function') return st(f, ms, ...a); const id = 1e9 + R.id++; R.tm.push({ id, t: R.t + ms, f, a }); return id; };
  window.clearTimeout = (id) => { if (id >= 1e9) R.tm = R.tm.filter((x) => x.id !== id); else ct(id); };
  window.__rellotge = {
    engega() { if (R.on) return; R.t = pn(); d0 = dn() - R.t; R.on = true; },
    pas(ms) {
      R.t += ms;
      const ara = R.tm.filter((x) => x.t <= R.t); R.tm = R.tm.filter((x) => x.t > R.t);
      for (const x of ara) x.f(...x.a);
      const q = R.raf; R.raf = [];
      for (const f of q) f(R.t);
      return R.t;
    },
    get t() { return R.t; },
  };
};
// Obre el fitxer, se salta la introducció i deixa el rellotge engegat
module.exports.obre = async (html, { w = 1280, h = 720, gamma = 'baixa', escala = 1, extra = '' } = {}) => {
  const { chromium } = require('playwright'), path = require('path');
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: escala });
  p.errors = 0;
  p.on('pageerror', (e) => { p.errors++; console.log('ERR', e.message); });
  p.on('console', (m) => { if (m.type() === 'error') { p.errors++; console.log(m.text().slice(0, 900)); } });
  await p.addInitScript(module.exports.injecta);
  await p.goto('file://' + path.resolve(html) + `?debug&nofs&nosafe&gamma=${gamma}${extra}`);
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 });
  await p.keyboard.press('Enter');
  for (let k = 0; k < 150; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(300); await p.keyboard.press('x'); }
  await p.evaluate(() => { window.__ULTIMA.engine.lockQuality(true); window.__rellotge.engega(); });
  await p.addStyleTag({ content: '#cursor,.hud-layer{display:none!important}' });
  return { b, p };
};
// Va (de cop) fins al final d'un beat i hi reposa uns segons
module.exports.ves = async (p, id, rep = 3) => {
  await p.evaluate(({ id, rep }) => {
    const U = window.__ULTIMA, R = window.__rellotge, i = U.director.beats.findIndex((x) => x.id === id);
    const r = U.engine.render; if (!U.__r) { U.__r = r; } U.__mut = true;
    U.director.goTo(i, 'jump');
    for (let t = 0; t < 3.4 + rep; t += 0.05) R.pas(50);
  }, { id, rep });
};
