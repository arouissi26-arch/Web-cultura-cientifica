// Busca píxels amb valors impossibles (NaN o infinit): el filtre de brillantor els escampa i la pantalla queda negra a blocs.
// Les targetes gràfiques reals donen NaN en pow(negatiu), sqrt(negatiu), acos(>1)…; l'emulador d'aquí és massa tolerant i no ho ensenya.
// Per això se substitueixen per versions estrictes, com les de la pitjor targeta.
// Ús: node scripts/valors.cjs <camí absolut a l'html> <alta|mitja|baixa> <id,id… | 1/4> [segons per beat]
const { chromium } = require('playwright');
(async () => { const [, , h, gamma, ids, seg = '6'] = process.argv;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] }), p = await b.newPage({ viewport: { width: 480, height: 270 } });
  await p.addInitScript(() => { const P = WebGL2RenderingContext.prototype, o = P.shaderSource, T = ['float', 'vec2', 'vec3', 'vec4'];
    const any = (t, c) => (t === 'float' ? c('x') : `any(${c('x')})`), F = [];
    for (const t of T) { const z = t === 'float' ? '0.0' : `${t}(0.0)`, u = t === 'float' ? '1.0' : `${t}(1.0)`, lt = (a, b) => (t === 'float' ? `(${a} < ${b})` : `any(lessThan(${a}, ${b}))`), N = `${t}(uintBitsToFloat(0x7fc00000u))`;
      F.push(`${t} zpow(${t} x, ${t} y){ return ${lt('x', z)} ? ${N} : pow(x, y); }`, `${t} zsqrt(${t} x){ return ${lt('x', z)} ? ${N} : sqrt(x); }`, `${t} zlog(${t} x){ return ${lt('x', z)} ? ${N} : log(x); }`, `${t} zlog2(${t} x){ return ${lt('x', z)} ? ${N} : log2(x); }`, `${t} zacos(${t} x){ return ${lt(u, 'abs(x)')} ? ${N} : acos(x); }`, `${t} zasin(${t} x){ return ${lt(u, 'abs(x)')} ? ${N} : asin(x); }`);
      if (t !== 'float') F.push(`${t} znormalize(${t} x){ return dot(x, x) == 0.0 ? ${N} : normalize(x); }`); }
    F.push('float znormalize(float x){ return sign(x); }'); const M = F.join('\n') + '\n' + ['pow', 'sqrt', 'log', 'log2', 'acos', 'asin', 'normalize'].map((n) => `#define ${n} z${n}`).join('\n') + '\n';
    P.shaderSource = function (s, c) { const i = c.indexOf('precision highp float;'); if (c.startsWith('#version 300') && i > 0) c = c.slice(0, i + 22) + '\nprecision highp int;\n' + M + c.slice(i + 22); return o.call(this, s, c); }; });
  let errors = 0; p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|GL Driver|KHR/.test(m.text())) { errors++; console.log('ERR', m.text().slice(0, 300)); } }); p.on('pageerror', (e) => { errors++; console.log('ERR', e.message); });
  await p.goto('file://' + h + '?debug&nofs&nosafe&noshake&gamma=' + gamma); await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 180000 }); await p.keyboard.press('Enter');
  for (let k = 0; k < 150; k++) { if (await p.evaluate(() => !!window.__ULTIMA?.scenes)) break; await p.waitForTimeout(200); await p.keyboard.press('x'); }
  const l = await p.evaluate(() => { const U = window.__ULTIMA, e = U.engine; e.lockQuality(true); e.quiet = true; const q = e.composer.passes[0], r = q.render.bind(q); window.__v = { fotos: 0, dolents: 0, px: 0, max: 0 };
    q.render = (R, a, o, ...z) => { r(R, a, o, ...z); const t = a, n = t.width * t.height * 4, d = new Uint16Array(n); R.readRenderTargetPixels(t, 0, 0, t.width, t.height, d); let c = 0, mx = 0; for (let i = 0; i < n; i++) if ((d[i] & 0x7c00) === 0x7c00) c++; else if (d[i] < 0x8000 && d[i] > mx) mx = d[i]; const V = window.__v; V.fotos++; V.max = Math.max(V.max, mx); if (c) { V.dolents++; V.px = Math.max(V.px, c); } };
    return U.director.beats.map((x) => x.id); });
  const m = ids.match(/^(\d+)\/(\d+)$/), L = m ? l.filter((_, i) => Math.floor(i * +m[2] / l.length) === +m[1] - 1) : ids.split(','); let mal = 0, topM = 0, topId = '';
  await p.evaluate((id) => { const D = window.__ULTIMA.director; D.goTo(Math.max(0, D.beats.findIndex((x) => x.id === id) - 1), 'jump'); }, L[0]); await p.waitForFunction(() => !window.__ULTIMA.director.navigating, null, { timeout: 60000 });
  for (const id of L) { // s'hi arriba caminant: així es mira també la transició
    await p.evaluate((id) => { window.__v = { fotos: 0, dolents: 0, px: 0, max: 0 }; const D = window.__ULTIMA.director; D.goTo(D.beats.findIndex((x) => x.id === id), 'step'); }, id); await p.waitForTimeout(300); await p.waitForFunction(() => !window.__ULTIMA.director.navigating, null, { timeout: 90000 }); await p.waitForTimeout(+seg * 1000);
    const v = await p.evaluate(() => window.__v); const e = v.max >> 10, f = v.max & 1023, M = e ? 2 ** (e - 15) * (1 + f / 1024) : f / 2 ** 24; if (M > topM) { topM = M; topId = id; } if (v.dolents) { mal++; console.log(gamma, id, `${v.dolents} de ${v.fotos} fotogrames, fins a ${v.px} valors`); } }
  console.log(gamma, ids, 'beats amb valors impossibles:', mal, '· valor més alt', topM.toFixed(1), topId, '· errors', errors); await b.close(); })();
