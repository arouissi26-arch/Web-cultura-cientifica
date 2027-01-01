// Tres proves: node scripts/prova-eines.cjs <html> prova → fa servir la tecla T i desa la taula; … segur → un ordinador massa lent ha de passar sol al mode segur; … no-segur → un de ràpid,
// amb tres entrebancs d'un segon i mig, NO hi ha de passar
const { chromium } = require('playwright'), path = require('path');
(async () => {
  const [, , html, que, out = '/tmp/prova.jpg'] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  p.on('pageerror', (e) => console.log('ERR', e.message));
  p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 500)));
  await p.goto('file://' + path.resolve(html) + '?debug&nofs&gamma=baixa');
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 });
  if (que === 'prova') {
    await p.keyboard.press('ArrowUp'); // una tecla qualsevol no ha de començar
    await p.keyboard.press('t');
    const t0 = Date.now();
    await p.waitForTimeout(9000);
    await p.screenshot({ path: out.replace('.jpg', '-durant.jpg'), type: 'jpeg', quality: 85 });
    await p.waitForFunction(() => window.__PROVA, null, { timeout: 400000, polling: 500 });
    console.log('segons', Math.round((Date.now() - t0) / 1000));
    console.log(JSON.stringify(await p.evaluate(() => window.__PROVA), null, 1).slice(0, 2600));
    await p.screenshot({ path: out, type: 'jpeg', quality: 90 });
  } else {
    await p.keyboard.press('Enter');
    for (let k = 0; k < 150; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(300); await p.keyboard.press('x'); }
    if (que === 'no-segur') {
      await p.evaluate(() => { const U = window.__ULTIMA; window.__n = 0; U.engine.render = () => { if (window.__frena) { const t = performance.now(); while (performance.now() - t < 1500); window.__frena = 0; window.__n++; } }; });
      const n = await p.evaluate(() => window.__ULTIMA.director.beats.length);
      for (let i = 1; i < n; i++) {
        if (i % 12 === 0) await p.evaluate(() => { window.__frena = 1; });
        await p.keyboard.press('ArrowRight'); await p.waitForTimeout(1200); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(900);
        if (await p.evaluate(() => window.__ULTIMA.safe.on)) { console.log('MAL: ha saltat al beat', i); break; }
        if (await p.evaluate((n) => window.__ULTIMA.director.index >= n - 1, n)) break;
      }
      console.log('mode segur:', await p.evaluate(() => window.__ULTIMA.safe.on), '· entrebancs', await p.evaluate(() => window.__n), '· últim beat', await p.evaluate(() => window.__ULTIMA.director.index));
      return b.close();
    }
    await p.evaluate(() => { const U = window.__ULTIMA, r = U.engine.render; U.engine.render = (dt) => { r(dt); const t = performance.now(); while (performance.now() - t < 180); }; }); // ordinador que no pot
    const t0 = Date.now();
    await p.keyboard.press('ArrowRight');
    await p.waitForFunction(() => window.__ULTIMA.safe.on, null, { timeout: 60000 }).then(() => console.log('Mode segur automàtic als', ((Date.now() - t0) / 1000).toFixed(1), 's'), () => console.log('NO HA SALTAT'));
    await p.waitForTimeout(1500);
    console.log(await p.evaluate(() => document.getElementById('safe-toast').textContent));
    await p.screenshot({ path: out, type: 'jpeg', quality: 88 });
  }
  await b.close();
})();
