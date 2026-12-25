// Captura beats congelats en un instant: node scripts/instant.cjs <html> <prefix> id@segon[,id%fracció de la transició] [WxH] [gamma] [ui]
// Sense GPU l'animació va a càmera lenta: congelar el rellotge de l'escena és l'única manera de veure cada moment.
const { chromium } = require('playwright');
(async () => {
  const [, , html, out, list, size = '1280x720', gamma = 'alta', ui = '', js = ''] = process.argv;
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|KHR/.test(m.text())) console.log(m.type(), m.text().slice(0, 700)); });
  await p.goto('file://' + html + '?debug&nofs&nosafe&noshake&gamma=' + gamma);
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 90000 });
  await p.keyboard.press('Enter');
  for (let k = 0; k < 60; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(400); await p.keyboard.press('x'); }
  await p.evaluate(() => { const U = window.__ULTIMA; U.engine.lockQuality(true); U.audio.setMuted?.(true); });
  if (!ui) await p.addStyleTag({ content: '#stage,#wipes,#photos,#kindtag,.hud-layer,#cursor,#chirp,#safe-toast,#flash,#sweep,#curtain{visibility:hidden!important}' });
  if (js) await p.evaluate(js);
  let last = '';
  for (const it of list.split(',')) {
    const [id, t] = it.split(/[@%]/);
    const mig = it.includes('%');
    await p.evaluate(([id, t, same]) => {
      const U = window.__ULTIMA, d = U.director;
      U.engine.quiet = t === undefined || t === null ? true : +t;
      if (!same || Math.abs(d.tl.time() - d.beats.find((x) => x.id === id).time) > 0.01) d.goTo(d.beats.findIndex((x) => x.id === id), 'jump');
    }, [id, t ?? null, id === last]);
    await p.waitForFunction((id) => { const d = window.__ULTIMA.director; return Math.abs(d.tl.time() - d.beats.find((x) => x.id === id).time) < 0.01; }, id, { timeout: 60000 });
    if (mig) await p.waitForTimeout(300);
    if (mig) await p.evaluate(([id, t]) => { const U = window.__ULTIMA, d = U.director, b = d.beats.find((x) => x.id === id); U.engine.quiet = true; d.tl.time(b.start + (b.time - b.start) * t); }, [id, +t]);
    const f0 = await p.evaluate(() => window.__ULTIMA.engine.frames);
    await p.waitForFunction((f) => window.__ULTIMA.engine.frames > f + 3, f0, { timeout: 60000 });
    if (ui) await p.waitForTimeout(id === last ? 700 : 1800);
    last = id;
    await p.screenshot({ path: `${out}-${it.replace(/[@%]/, '-')}.jpg`, type: 'jpeg', quality: 90 });
  }
  await b.close();
})();
