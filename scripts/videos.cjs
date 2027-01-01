// Vídeos del pla B (mode segur): es graven fotograma a fotograma, amb rellotge virtual i la gamma alta, 1280×720 a 30 fps, VP9.
// Ús: node scripts/videos.cjs <html> grava <id,id…>   → desa el màster i els esdeveniments (sons) a la carpeta temporal
//     node scripts/videos.cjs <html> sons             → només els sons de les escenes sense vídeo
//     node scripts/videos.cjs - comprimeix            → VP9 a src/assets/video i esdeveniments.json
const { obre, ves } = require('./rellotge.cjs'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const TMP = process.env.VIDEOS_TMP || path.join(require('os').tmpdir(), 'videos'), OUT = path.join(__dirname, '../src/assets/video');
// Segons de repòs gravats després d'arribar al beat
const REPOS = { gueisers: 10, fusio: 9.4, c3: 0.8, 'que-es': 12, disc: 1.4, caiguda: 0.6, silenci: 0.2, vora: 0.8, tornada: 0, terra: 4.8 };
const SONS = { gw170817: 9, peryton: 6, caiguda: 0.6 };
const FF = process.env.FFMPEG || 'ffmpeg';
fs.mkdirSync(TMP, { recursive: true });
(async () => {
  const [, , html, que, ids = ''] = process.argv;
  if (que === 'comprimeix') {
    fs.mkdirSync(OUT, { recursive: true });
    const ev = {};
    for (const id of [...Object.keys(REPOS), ...Object.keys(SONS)]) if (fs.existsSync(`${TMP}/${id}.json`)) ev[id] = JSON.parse(fs.readFileSync(`${TMP}/${id}.json`, 'utf8'));
    fs.writeFileSync(`${OUT}/esdeveniments.json`, JSON.stringify(ev) + '\n');
    const CRF = process.env.CRF || '43';
    await Promise.all(Object.keys(REPOS).filter((id) => fs.existsSync(`${TMP}/${id}.mkv`)).map((id) => new Promise((ok) => {
      const args = (p) => ['-v', 'error', '-y', '-i', `${TMP}/${id}.mkv`, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', CRF, '-row-mt', '1', '-g', '240', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-deadline', 'good', '-cpu-used', p === 1 ? '4' : '1', '-pass', String(p), '-passlogfile', `${TMP}/${id}`, '-an', ...(p === 1 ? ['-f', 'null', '-'] : [`${OUT}/${id}.webm`])];
      spawn(FF, args(1), { stdio: 'inherit' }).on('close', () => spawn(FF, args(2), { stdio: 'inherit' }).on('close', ok));
    })));
    for (const f of fs.readdirSync(OUT)) console.log(f, (fs.statSync(`${OUT}/${f}`).size / 1024).toFixed(0), 'kB');
    return;
  }
  const llista = que === 'sons' ? Object.keys(SONS) : ids.split(',');
  const { b, p } = await obre(html, { w: que === 'sons' ? 320 : +(process.env.AMPLE || 1280), h: que === 'sons' ? 180 : +(process.env.AMPLE || 1280) * 0.5625, gamma: que === 'sons' ? 'baixa' : process.env.GAMMA || 'alta' });
  await p.evaluate(() => {
    const U = window.__ULTIMA;
    if (U.engine.grain) U.engine.grain.blendMode.opacity.value = 0;
    Object.defineProperty(U.P, 'grain', { get: () => 0, set: () => {} });
    window.__ev = [];
    const pl = U.audio.play.bind(U.audio);
    U.audio.play = (n, o) => { window.__ev.push([window.__rellotge.t, n]); return pl(n, o); };
    const hc = U.audio.hardCut.bind(U.audio);
    U.audio.hardCut = () => { window.__ev.push([window.__rellotge.t, 'TALL']); return hc(); };
    const r = U.engine.render; window.__dibuixa = true;
    U.engine.render = (dt) => { if (window.__dibuixa) r(dt); };
  });
  for (const id of llista) {
    const t0 = Date.now();
    const { ant, dur } = await p.evaluate((id) => { const B = window.__ULTIMA.director.beats, i = B.findIndex((x) => x.id === id); return { ant: B[i - 1].id, dur: B[i].story.dur }; }, id);
    await p.evaluate(() => { window.__dibuixa = false; });
    await ves(p, ant, 14); // el beat anterior, acabat i en repòs
    await p.evaluate((v) => { window.__dibuixa = v; window.__rellotge.pas(33); window.__ev.length = 0; window.__t0 = window.__rellotge.t; window.__ULTIMA.director.next(); }, que !== 'sons');
    const n = Math.round((dur + (REPOS[id] ?? SONS[id] ?? 8)) * 30);
    const ff = que === 'sons' ? null : spawn(FF, ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', '30', '-i', '-', '-c:v', 'copy', `${TMP}/${id}.mkv`], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let k = 0; k < n; k++) {
      const d = await p.evaluate((g) => { window.__rellotge.pas(1000 / 30); return g ? document.getElementById('gl').toDataURL('image/jpeg', 0.96).slice(23) : ''; }, !!ff);
      if (ff && !ff.stdin.write(Buffer.from(d, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r));
      if (k % 60 === 0) console.log(id, k, '/', n, ((Date.now() - t0) / 1000).toFixed(0), 's');
    }
    if (ff) { ff.stdin.end(); await new Promise((r) => ff.on('close', r)); }
    const ev = await p.evaluate(() => window.__ev.map(([t, n]) => [+((t - window.__t0) / 1000).toFixed(2), n]));
    fs.writeFileSync(`${TMP}/${id}.json`, JSON.stringify({ dur, ev: ev.filter(([, n]) => /^(gra-|xirp|neutrons|gamma|microones|TALL)/.test(n)) }));
    console.log(id, 'fet', n, 'fotogrames', JSON.stringify(ev), 'errors', p.errors);
  }
  await b.close();
})();
