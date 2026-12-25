// ─────────────────────────────────────────────────────────────
//  Prova de qualitat dels planetes: cada astre amb el mateix angle i la mateixa llum que una foto real.
//  Ús:  npm run build && node scripts/planetes.cjs <carpeta de sortida> [id,id]
//  Escriu <id>.png: el disc sencer, sobre negre, a 1280×720 (centre i radi a la consola).
//  Els angles surten de scripts/tex/registra.py (foto contra mapa) o, si es diu, s'han ajustat a ull.
// ─────────────────────────────────────────────────────────────
const { chromium } = require('playwright');
const path = require('path');
const [, , OUT, ids] = process.argv;
// lon: longitud est respecte de la vora esquerra del mapa · sol: direcció del Sol vista des de la càmera
const VISTES = {
  europa: {},
  io: { lon: 222.26 + 180, lat: 0.26, roll: 0, sol: [-0.12, 0.1, 0.98], r: 7, P: { io: 1 } },
  encelad: { lon: 38.85, lat: 2.0, roll: 22, sol: [0.7, 0.08, 0.7], r: 2.5, P: {} },
  saturn: { lon: 180, lat: 5.2, roll: 1, sol: [0.3, -0.33, 0.9], solLat: 0.02, r: 58 * 1.9, P: { sat: 1 } },
  jupiter: { lon: 150, lat: 0, roll: 0, sol: [-0.3, 0.0, 0.95], r: 84, P: { jup: 1 } },
  // La foto de l'Apollo 17: el Sol gairebé darrere de la càmera. Els núvols són d'un altre dia
  terra: { lon: 180 + 38, lat: -29, roll: 0, sol: [-0.12, -0.02, 0.99], r: 12, P: { earth: 1 } },
  tita: { lon: 180, lat: 0, roll: 0, sol: [0.75, 0.1, 0.65], r: 9, P: { ti: 1 } },
};
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  p.on('pageerror', (e) => console.error('PAGEERROR', e.message));
  await p.goto('file://' + path.resolve(__dirname, '..', 'dist/index.html') + '?debug&nofs&nosafe&noshake&gamma=alta');
  await p.waitForFunction(() => { const x = document.getElementById('pre-start'); return x && !x.disabled; }, null, { timeout: 90000 });
  await p.keyboard.press('Enter');
  await p.waitForFunction(() => window.__ULTIMA && window.__ULTIMA.scenes, null, { timeout: 60000 });
  await p.addStyleTag({ content: 'body>*:not(canvas):not(:has(canvas)){visibility:hidden!important}#stage,#wipes,#photos,#kindtag,.hud-layer,#cursor,#chirp,#safe-toast,#flash,#sweep,#curtain,#callouts{visibility:hidden!important}' });
  await p.evaluate(() => {
    const U = window.__ULTIMA, c = U.scenes.ch1, terra = c.terra, orig = c.update.bind(c), pr = c.prova;
    U.engine.lockQuality(true);
    const sol0 = pr.sol.clone();
    window.__vista = null;
    c.update = (t, dt, P, cam) => {
      const v = window.__vista;
      if (!v || !v.r) { pr.sol.copy(sol0); return orig(t, dt, P, cam); }
      const Q = { ...P, jup: 0, sat: 0, ti: 0, io: 0, earth: 0, enSud: 0, geyser: 0, satEn: 0, ...v.P };
      const Qc = cam.quaternion.constructor, V3 = pr.sol.constructor, D = Math.PI / 180;
      pr.sol.set(...v.sol).normalize().applyQuaternion(cam.quaternion);
      orig(t, dt, Q, cam);
      pr.europa.visible = v.id === 'europa';
      pr.encelad.visible = v.id === 'encelad';
      const g = pr[v.id];
      const view = new Qc().setFromAxisAngle(new V3(0, 1, 0), (v.lon - 180) * D)
        .multiply(new Qc().setFromAxisAngle(new V3(1, 0, 0), -v.lat * D))
        .multiply(new Qc().setFromAxisAngle(new V3(0, 0, 1), v.roll * D));
      g.position.set(0, 0, 0);
      if (v.id === 'terra') { terra.tilt.rotation.z = 0; terra.earth.rotation.y = -Math.PI / 2; }
      const f = g.scale.y / g.scale.x;
      g.scale.set(1, f, 1).multiplyScalar(6 / v.r);
      g.quaternion.copy(cam.quaternion).multiply(view.invert());
      if (v.id === 'saturn') { pr.solSaturn.copy(pr.sol).applyQuaternion(g.quaternion.clone().invert()); if (v.solLat != null) { pr.solSaturn.y = v.solLat; pr.solSaturn.normalize(); } }
      g.updateMatrixWorld(true);
    };
    const d = U.director;
    d.goTo(d.beats.findIndex((x) => x.id === 'europa'), 'jump');
  });
  await p.waitForTimeout(7000);
  for (const id of (ids || Object.keys(VISTES).join(',')).split(',')) {
    await p.evaluate((v) => { window.__vista = v; }, { ...VISTES[id], id });
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `${OUT}/${id}.png` });
  }
  console.log(JSON.stringify(await p.evaluate(() => window.__ULTIMA.anchors.europa)));
  await b.close();
})();
