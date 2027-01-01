// Mesura el so de cada beat mentre el presentador parla.
//   node scripts/silenci.cjs <html> <sortida.json> directe [de-a]  → hi entra com en directe (amb «següent»), apunta cada so amb el seu instant i en
//      calcula la barreja exacta; la finestra va dels segons d'espera del guió (`mut`) fins al final del beat (`sec`).
//   node scripts/silenci.cjs <html> <sortida.json> repos [de-a]    → escolta de debò la sortida de so amb el beat en repòs (per a versions antigues).
const fs = require('fs'), path = require('path');
(async () => {
  const [, , html, out, mode = 'directe', tros = ''] = process.argv, [A, B] = tros ? tros.split('-').map(Number) : [0, 1e9];
  const res = [];
  if (mode === 'directe') {
    const { obre } = require('./rellotge.cjs'), { b, p } = await obre(html, { w: 320, h: 180 });
    const n = await p.evaluate(async () => { const U = window.__ULTIMA; await U.audio.loaded; U.engine.render = () => {}; const pl = U.audio.play.bind(U.audio), st = U.audio.stopAll.bind(U.audio); window.__l = [];
      U.audio.play = (nom, o = {}) => { window.__l.push({ t: window.__rellotge.t / 1000, nom, o }); return pl(nom, o); };
      U.audio.stopAll = (f = 0.35) => { window.__l.push({ t: window.__rellotge.t / 1000, stop: f }); return st(f); };
      return U.director.count; });
    if (A > 1) { const { ves } = require('./rellotge.cjs'); await ves(p, await p.evaluate((i) => window.__ULTIMA.director.beats[i].id, A - 1)); await p.evaluate(() => window.__ULTIMA.audio.stopAll(0)); }
    for (let i = Math.max(1, A); i < Math.min(n, B + 1); i++) {
      res.push(await p.evaluate(async () => {
        const U = window.__ULTIMA, R = window.__rellotge, t0 = R.t / 1000, D = U.director;
        window.__l.length = 0; D.next();
        const bt = D.beats[D.index + 1].beat, S = Math.max(bt.sec || 3, 3), SR = 16000, C = new OfflineAudioContext(1, Math.ceil(S * SR), SR);
        for (let t = 0; t < S; t += 1 / 30) R.pas(1000 / 30);
        for (const [k, e] of window.__l.entries()) if (e.nom) {
          const o = e.o, s = C.createBufferSource(), g = C.createGain(), at = Math.max(0, e.t - t0 + (o.at || 0));
          s.buffer = U.audio.buf[e.nom]; g.gain.value = o.level ?? 1; s.connect(g).connect(C.destination);
          let f = o.fade ?? 0.6, fi = o.dur ? at + Math.max(o.ent || 0, o.dur - f) : 1e9; // com src/audio/engine.js
          const q = window.__l.slice(k + 1).find((x) => x.stop !== undefined); if (q && q.t - t0 < fi) { fi = q.t - t0; f = q.stop; }
          if (fi < S) { g.gain.setValueAtTime(o.level ?? 1, Math.max(at, fi)); g.gain.linearRampToValueAtTime(0, fi + Math.max(f, 0.005)); }
          s.start(at, o.offset || 0);
        }
        const d = (await C.startRendering()).getChannelData(0), db = (a, z) => { let m = 0; const w = SR * 0.1 | 0; for (let i = a; i < z; i += w) { let s = 0; for (let j = i; j < Math.min(i + w, z); j++) s += d[j] * d[j]; m = Math.max(m, s / w); } return m > 1e-12 ? 10 * Math.log10(m) : -120; };
        let fi = 0; for (let t = 0; t + SR / 20 < d.length; t += SR / 20) if (db(t, t + SR / 20) > -60) fi = (t + SR / 20) / SR;
        return { id: bt.id, fi, mut: bt.mut || 0, sec: bt.sec, parla: bt.say && !/^\([^)]*\)$/.test(bt.say) ? db(Math.round(Math.min(bt.mut || 0, S - 0.5) * SR), d.length) : -120, max: db(0, d.length), sons: window.__l.filter((e) => e.nom).map((e) => `${e.nom}@${(e.t - t0).toFixed(1)}`) };
      }));
    }
    await b.close();
  } else {
    const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] }), p = await b.newPage({ viewport: { width: 320, height: 180 } });
    await p.addInitScript(() => { const c = AudioNode.prototype.connect; AudioNode.prototype.connect = function (d, ...a) { if (d === this.context.destination && !(this.context instanceof OfflineAudioContext)) { const an = (window.__an ||= Object.assign(this.context.createAnalyser(), { fftSize: 32768 })); c.call(this, an); } return c.call(this, d, ...a); }; });
    await p.goto('file://' + path.resolve(html) + '?debug&nofs&nosafe&gamma=baixa');
    await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 });
    await p.keyboard.press('Enter');
    for (let k = 0; k < 150; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(300); await p.keyboard.press('x'); }
    const n = await p.evaluate(() => window.__ULTIMA.director.count);
    for (let i = Math.max(1, A); i < Math.min(n, B + 1); i++) {
      await p.evaluate((i) => window.__ULTIMA.director.goTo(i, 'jump'), i);
      await p.waitForTimeout(3800);
      res.push(await p.evaluate(async (i) => { const a = new Float32Array(window.__an.fftSize); let m = 0; for (let k = 0; k < 3; k++) { window.__an.getFloatTimeDomainData(a); let s = 0; for (const v of a) s += v * v; m = Math.max(m, s / a.length); await new Promise((r) => setTimeout(r, 350)); } const v = m > 1e-12 ? 10 * Math.log10(m) : -120; return { id: window.__ULTIMA.director.beats[i].id, parla: v, max: v }; }, i));
    }
    await b.close();
  }
  fs.writeFileSync(out, JSON.stringify(res, null, 1));
})();
