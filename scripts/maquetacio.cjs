// ─────────────────────────────────────────────────────────────
//  Comprova la maquetació de tots els beats en les mides de projector:
//  res tallat, res encavalcat, res per sota de la mida mínima i cap text sobre un fons clar.
//
//  Ús:  npm run build && npm run maquetacio            (totes les mides, en paral·lel)
//       node scripts/maquetacio.cjs 1024x768 [id,id]   (una mida)
//  Cal Playwright amb Chromium. Surt amb error si troba cap problema.
// ─────────────────────────────────────────────────────────────
const path = require('path');
const { spawn } = require('child_process');
const SIZES = ['1280x720', '1920x1080', '1280x800', '1024x768', '1120x630'];
const HTML = process.env.HTML || path.resolve(__dirname, '..', 'dist/index.html');

if (!process.argv[2]) {
  // Quatre processos alhora com a màxim; cada un fa mitja presentació
  const { readFileSync } = require('fs');
  const ids = [...readFileSync(path.resolve(__dirname, '../src/content/ca.js'), 'utf8').matchAll(/^    id: '([^']+)'/gm)].map((m) => m[1]);
  const jobs = SIZES.flatMap((s) => [[s, ids.slice(0, 23)], [s, ids.slice(23)]]);
  let bad = 0;
  const next = () => {
    const j = jobs.shift();
    if (!j) return;
    const p = spawn(process.execPath, [__filename, j[0], j[1].join(',')], { stdio: ['ignore', 'inherit', 'inherit'] });
    p.on('exit', (c) => {
      bad ||= c;
      process.exitCode = bad ? 1 : 0;
      next();
    });
  };
  for (let i = 0; i < 4; i++) next();
} else run(process.argv[2], process.argv[3]?.split(','));

async function run(size, only) {
  const { chromium } = require('playwright');
  const [w, h] = size.split('x').map(Number);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: w, height: h } });
  const out = [];
  p.on('pageerror', (e) => out.push(`ERROR JS: ${e.message}`));
  await p.goto(`file://${HTML}?debug&nofs&nosafe&gamma=baixa`);
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 });
  await p.keyboard.press('Enter');
  for (let k = 0; k < 120 && !(await p.evaluate(() => !!window.__ULTIMA?.scenes)); k++) {
    await p.waitForTimeout(500);
    if (k > 8) await p.keyboard.press('x');
  }
  const ids = await p.evaluate(() => window.__ULTIMA.director.beats.map((x) => x.id));
  for (const id of ids) {
    if (only && !only.includes(id)) continue;
    const i = ids.indexOf(id);
    await p.evaluate((i) => window.__ULTIMA.director.goTo(i, 'jump'), i);
    await p.waitForFunction((i) => { const d = window.__ULTIMA.director; return Math.abs(d.tl.time() - d.beats[i].time) < 0.01; }, i, { timeout: 120000 });
    await p.waitForTimeout(id === 'outro' ? 2200 : 700);
    const res = await p.evaluate(() => {
      const W = innerWidth, H = innerHeight, u = Math.min(W * 0.0112, H * 0.01778);
      const vis = (e) => {
        for (let x = e; x && x !== document.body; x = x.parentElement) {
          const c = getComputedStyle(x);
          if (c.visibility === 'hidden' || c.display === 'none' || +c.opacity < 0.05) return false;
        }
        return true;
      };
      // [selector, és text que el públic ha de llegir?]
      const SEL = [['.t-kicker', 1], ['.t-line', 1], ['.claim', 1], ['.t-src', 0], ['.t-title', 1], ['.t-sub', 1], ['.credits__names li', 1], ['.card__title', 1], ['.card__by', 1], ['.card__num', 1],
        ['.myth__kicker', 1], ['.myth__quote', 1], ['.compare__name', 1], ['.compare__line', 1], ['.legend__title', 1], ['.legend__col .seal', 1], ['.legend__col .kind', 1], ['.legend__col li > span:last-child', 1], ['.legend__head', 1],
        ['.outro__q', 1], ['#kindtag .kind', 1], ['#kindtag .kind__t', 1], ['.callout__text', 1], ['.photo__frame', 0], ['.photo figcaption', 0], ['.frbplot', 0], ['.frbchime', 0], ['.wipe__lab .kind', 1], ['.wipe__lab .kind__t', 1], ['.wipe__marklab', 1], ['.pale__box', 0], ['.pale figcaption', 0], ['#ifo', 0], ['#chirp', 0]];
      const box = [];
      const bad = [];
      for (const [s, must] of SEL)
        for (const e of document.querySelectorAll(s)) {
          if (!vis(e)) continue;
          // El rectangle del text de debò (no el de la caixa)
          let r = e.getBoundingClientRect();
          if (e.textContent.trim() && !e.querySelector('img,canvas')) {
            const g = document.createRange();
            g.selectNodeContents(e);
            const q = g.getBoundingClientRect();
            if (q.width) r = q;
          }
          if (r.width < 2) continue;
          const t = e.textContent.trim().slice(0, 32) || s;
          box.push({ s, t, l: r.left, r: r.right, t0: r.top, b: r.bottom, must, e });
          if (r.left < -1 || r.right > W + 1 || r.top < -1 || r.bottom > H + 1) if (s !== '.pale__box') bad.push(`TALLAT ${s} «${t}» [${[r.left, r.top, r.right, r.bottom].map(Math.round)}]`);
          const fs = parseFloat(getComputedStyle(e).fontSize);
          if (must && e.textContent.trim() && fs < 1.7 * u) bad.push(`PETIT ${s} «${t}» ${fs.toFixed(1)} px (mínim ${(1.7 * u).toFixed(1)})`);
        }
      for (let i = 0; i < box.length; i++)
        for (let j = i + 1; j < box.length; j++) {
          const A = box[i], B = box[j];
          if (A.e.contains(B.e) || B.e.contains(A.e)) continue;
          const x = Math.min(A.r, B.r) - Math.max(A.l, B.l), y = Math.min(A.b, B.b) - Math.max(A.t0, B.t0);
          if (x > 2 && y > 4) bad.push(`ENCAVALCAT ${A.s} «${A.t}» amb ${B.s} «${B.t}» (${Math.round(x)}×${Math.round(y)})`);
        }
      return { bad, txt: box.filter((x) => x.must && !x.s.startsWith('.legend__col .') && x.s !== '.wipe__marklab' && !x.s.includes('callout') /* fons propi opac i es mouen amb l'astre */ && !/kind$/.test(x.s)).map((x) => ({ t: x.t, l: x.l, t0: x.t0, r: x.r, b: x.b })) };
    });
    // Fons darrere del text: es torna a mirar amb els textos amagats
    await p.addStyleTag({ content: 'body.sense-text #stage *, body.sense-text #kindtag *, body.sense-text #callouts *, body.sense-text .wipe__lab * { transition: none !important; background-image: none !important; color: transparent !important; border-color: transparent !important; text-shadow: none !important } body.sense-text .seal, body.sense-text .kind, body.sense-text .t-title { visibility: hidden !important }' });
    await p.evaluate(() => document.body.classList.add('sense-text'));
    const png = (await p.screenshot({ type: 'png' })).toString('base64');
    await p.evaluate(() => document.body.classList.remove('sense-text'));
    const lum = await p.evaluate(async ({ png, txt }) => {
      const im = new Image();
      im.src = 'data:image/png;base64,' + png;
      await im.decode();
      const c = new OffscreenCanvas(im.width, im.height), x = c.getContext('2d', { willReadFrequently: true });
      x.drawImage(im, 0, 0);
      const f = (v) => (v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
      return txt.map((t) => {
        const w = Math.max(1, Math.round(t.r - t.l)), h = Math.max(1, Math.round(t.b - t.t0));
        const d = x.getImageData(Math.round(t.l), Math.round(t.t0), w, h).data;
        const L = [];
        for (let i = 0; i < d.length; i += 28) L.push(0.2126 * f(d[i]) + 0.7152 * f(d[i + 1]) + 0.0722 * f(d[i + 2]));
        L.sort((a, b) => a - b);
        const hi = L[Math.floor(L.length * 0.95)] || 0;
        return { t: t.t, c: 1.05 / (hi + 0.05) };
      });
    }, { png, txt: res.txt });
    for (const l of lum) if (l.c < 7) res.bad.push(`CONTRAST «${l.t}» ${l.c.toFixed(1)}:1 (mínim 7:1 amb blanc)`);
    for (const x of res.bad) out.push(`${id}: ${x}`);
  }
  console.log(`${size} (${only ? only.length : ids.length} beats): ${out.length ? '\n  ' + out.join('\n  ') : 'cap problema'}`);
  await b.close();
  process.exitCode = out.length ? 1 : 0;
}
