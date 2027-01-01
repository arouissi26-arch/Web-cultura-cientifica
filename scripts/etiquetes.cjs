// Etiquetes en moviment: cada transició en directe, capturada al 25, 45, 65 i 90 % del recorregut.
//   node scripts/etiquetes.cjs <html> <sortida.jpg> [de-a] [gamma]
const { obre, ves } = require('./rellotge.cjs'), sharp = require('sharp');
(async () => {
  const [, , html, out, tros = '1-45', gamma = 'baixa'] = process.argv, [A, B] = tros.split('-').map(Number), F = [0.25, 0.45, 0.65, 0.9];
  const { b, p } = await obre(html, { w: 480, h: 270, gamma });
  await ves(p, await p.evaluate((i) => window.__ULTIMA.director.beats[i].id, A - 1));
  const comp = [];
  for (let i = A; i <= B; i++) {
    const dur = await p.evaluate(() => { const D = window.__ULTIMA.director, d = D.beats[D.index + 1].story.dur; D.next(); return d; });
    let t = 0;
    for (const [k, f] of F.entries()) {
      await p.evaluate((ms) => { const R = window.__rellotge; for (let x = 0; x < ms; x += 50) R.pas(Math.min(50, ms - x)); }, (f - t) * dur * 1000); t = f;
      comp.push({ input: await sharp(await p.screenshot({ type: 'png' })).resize(480, 270).toBuffer(), left: k * 484, top: (i - A) * 274 });
    }
    await p.evaluate(() => { for (let k = 0; k < 20; k++) window.__rellotge.pas(100); });
  }
  await b.close();
  await sharp({ create: { width: 4 * 484, height: (B - A + 1) * 274, channels: 3, background: '#555' } }).composite(comp).jpeg({ quality: 86 }).toFile(out);
  console.log(tros, 'errors', p.errors);
})();
