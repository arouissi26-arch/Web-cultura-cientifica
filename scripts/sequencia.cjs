// Una transició, en directe, a uns segons concrets: node scripts/sequencia.cjs <html> <sortida.jpg> <beat> "0.5,1,2.5,…" [WxH] [gamma] [sense]
// Arrenca del beat anterior, prem «següent» i captura als segons indicats (comptats des que es prem).
const { obre, ves } = require('./rellotge.cjs'), sharp = require('sharp');
(async () => {
  const [, , html, out, beat, segs, mida = '1280x720', gamma = 'baixa', sense = ''] = process.argv;
  const [w, h] = mida.split('x').map(Number), T = segs.split(',').map(Number);
  const { b, p } = await obre(html, { w, h, gamma });
  if (sense) await p.addStyleTag({ content: '#stage,#kindtag,#callouts,#safe-toast{visibility:hidden!important}' });
  const ant = await p.evaluate((id) => { const B = window.__ULTIMA.director.beats, i = B.findIndex((x) => x.id === id); return B[i - 1].id; }, beat);
  await ves(p, ant);
  await p.evaluate(() => window.__ULTIMA.director.next());
  const ims = []; let t = 0;
  for (const s of T) {
    await p.evaluate(({ n }) => { for (let i = 0; i < n; i++) window.__rellotge.pas(1000 / 30 + 0.05); }, { n: Math.max(1, Math.round((s - t) * 30)) });
    t = s;
    ims.push(await p.screenshot({ type: 'jpeg', quality: 90 }));
  }
  console.log(beat, 'errors', p.errors);
  await b.close();
  const C = Math.min(3, T.length), tw = 660, th = Math.round((tw * h) / w);
  const comp = await Promise.all(ims.map(async (f, j) => ({ input: await sharp(f).resize(tw, th).toBuffer(), left: (j % C) * (tw + 5), top: Math.floor(j / C) * (th + 5) })));
  await sharp({ create: { width: C * (tw + 5), height: Math.ceil(ims.length / C) * (th + 5), channels: 3, background: '#555' } }).composite(comp).jpeg({ quality: 88 }).toFile(out);
})();
