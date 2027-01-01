import { sorollLlegit } from './core/soroll3.js';
import { materialsSegurs } from './core/segur.js';
import { createUll } from './core/ull.js';
import './styles/main.css';
import gsap from 'gsap';
import { FOTO } from './core/huygens-cam.js';
import { createTaller } from './core/models.js';
import * as THREE from 'three';
import archivoUrl from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
import newsUrl from '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2?url';
import newsItalicUrl from '@fontsource-variable/newsreader/files/newsreader-latin-opsz-italic.woff2?url';

import { META, BEATS } from './content/ca.js';
import { MEDIA } from './content/media.js';
import { createEngine } from './core/engine.js';
import { detectTier, TIERS } from './core/tier.js';
import { createSafeMode } from './ui/safe.js';
import { createPlanB } from './ui/planb.js';
import { createGwPlot } from './ui/gwplot.js';
import { createDirector } from './core/director.js';
import { P0 } from './core/storyboard.js';
import { AudioEngine } from './audio/engine.js';
import { createSky, createStars, paletteAt } from './scenes/cosmos.js';
import { createOceans } from './scenes/ch1-oceans.js';
import { createWaves } from './scenes/ch2-waves.js';
import { createBlackHole } from './scenes/ch3-blackhole.js';
import { createMysteries } from './scenes/ch4-mysteries.js';
import { createEdge } from './scenes/edge.js';
import { W } from './core/world.js';
import { createPhotos } from './ui/photos.js';
import { createPresenter } from './ui/presenter.js';
import { buildOverlay, splitAll, buildHud, createKindTag } from './ui/overlay.js';
import { createMoments } from './ui/moments.js';
import { createPreloader } from './ui/preloader.js';
import { createIntro } from './ui/intro.js';
import { initCursor } from './ui/cursor.js';
import { provaOrdinador } from './ui/prova.js';
import { createReciclatge, memoria } from './core/memoria.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const query = new URLSearchParams(location.search);

async function loadFonts() {
  const faces = [
    new FontFace('Archivo', `url(${archivoUrl}) format('woff2')`, { weight: '100 900', stretch: '62% 125%' }),
    new FontFace('Newsreader', `url(${newsUrl}) format('woff2')`, { weight: '200 800' }),
    new FontFace('Newsreader', `url(${newsItalicUrl}) format('woff2')`, { weight: '200 800', style: 'italic' }),
  ];
  await Promise.all(
    faces.map((f) =>
      f.load().then(
        (ff) => document.fonts.add(ff),
        () => null, // si una font falla, es fa servir la de reserva i la presentació continua
      ),
    ),
  );
}

async function boot() {
  window.__ULTIMA_BOOT = true;
  const pre = createPreloader({ reducedMotion });
  pre.setProgress(0.06);
  await loadFonts();
  pre.setProgress(0.22);

  const stage = document.getElementById('stage');
  const calloutLayer = document.getElementById('callouts');
  const items = buildOverlay(stage, calloutLayer);
  splitAll(items);

  // ── Gamma de l'ordinador: alta, mitjana, baixa o mode segur (imatges fixes) ──
  const det = detectTier(query);
  const tier = TIERS[det.tier];
  pre.setTier(tier.label, det.reason);
  const canvas = document.getElementById('gl');
  let engine = null;
  try {
    // En mode segur també s'intenta crear el 3D (amb la configuració baixa) per poder-hi tornar amb S
    engine = createEngine(canvas, { reducedMotion, tier: tier.safe ? TIERS.baixa : tier, noShake: query.has('noshake') });
    engine.lowQuality = engine.tier.low;
  } catch (err) {
    console.warn('Sense WebGL: mode segur', err);
    engine = null;
  }
  const has3D = !!engine;
  const lowQuality = has3D ? engine.lowQuality : true;
  const safe = createSafeMode({ on: tier.safe || !has3D, locked: !has3D, auto: !query.has('nosafe') });
  if (!has3D) {
    // Sense 3D el director només necessita el rig de la càmera (objecte pla)
    engine = { rig: { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, fov: 40, sx: 0, sy: 0, roll: 0, shake: 0, breathe: 1 }, ratio: 1, fps: 60 };
  }
  const audio = new AudioEngine();
  const P = { ...P0 };
  const ull = createUll();

  // ── Efectes puntuals (temps real) ─────────────────────────
  const FX = { shockR: 0, shockAmp: 0, squeeze: 0, chroma: 0, bloom: 0 };
  const flashEl = document.getElementById('flash');
  const fx = {
    flash(i = 1) {
      gsap.fromTo(flashEl, { opacity: 0.95 * i }, { opacity: 0, duration: 1.9, ease: 'power2.out', overwrite: true });
      gsap.fromTo(FX, { bloom: 2.6 * i }, { bloom: 0, duration: 2.8, ease: 'power2.out', overwrite: 'auto' });
    },
    shock(x, y) {
      engine.cinema.u('uShockCenter').value.set(x, y);
      gsap.fromTo(FX, { shockR: 0, shockAmp: 1 }, { shockR: 1.9, shockAmp: 0, duration: 2.8, ease: 'power1.out', overwrite: 'auto' });
    },
    // L'ona gravitacional travessa la sala: estira en un sentit i encongeix en l'altre
    squeeze() {
      const o = { p: 0 };
      gsap.to(o, {
        p: 1,
        duration: 3.2,
        ease: 'none',
        onUpdate: () => (FX.squeeze = Math.sin(o.p * Math.PI * 14) * (reducedMotion ? 0.006 : 0.024) * (1 - o.p)),
        onComplete: () => (FX.squeeze = 0),
      });
    },
    kick(k = 1) {
      gsap.fromTo(FX, { chroma: (reducedMotion ? 0.6 : 2.2) * k }, { chroma: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
    },
  };

  // ── Escenes ──────────────────────────────────────────────
  const chirpCanvas = document.getElementById('chirp');
  let sky = null;
  let stars = null;
  let scenes = null;
  if (has3D) {
    sky = createSky();
    stars = createStars(lowQuality ? 5000 : undefined);
    engine.scene.add(sky.mesh, stars.mesh);
    document.body.classList.add('fa-3d');
    engine.taller = await createTaller(engine).prepara();
    scenes = {
      ch1: createOceans(engine, { onGra: (i) => audio.play(`gra-${i}`, { pan: 0.25 }) }),
      ch2: createWaves(engine, { audio, fx, chirpCanvas, reducedMotion }),
      ch3: createBlackHole(engine, { ull }),
      ch4: createMysteries(engine, { audio, reducedMotion }),
      edge: createEdge(),
    };
    // Horitzó de successos: tall sec a silenci (el shader ja ho fa tot negre)
    scenes.ch3.hooks.onHorizon = () => {
      audio.hardCut();
      document.body.classList.add('bh-inside');
    };
    scenes.ch3.hooks.onExit = () => document.body.classList.remove('bh-inside');
    for (const s of Object.values(scenes)) engine.scene.add(s.group);
    if (lowQuality && !query.has('calculat')) sorollLlegit(engine.scene); // ?calculat: el soroll es calcula com a les altres gammes (per comparar)
    materialsSegurs(engine.scene); // després del soroll: cap shader pot donar un píxel sense valor
  }
  // Fotos reals i moments en temps real (barrids, zoom del Webb, EHT, FRB, Pale Blue Dot)
  const photos = createPhotos(BEATS);
  const bhState = has3D ? scenes.ch3.mstate : { blur: 0, real: 0 };
  const gwPlot = has3D ? scenes.ch2.plot : createGwPlot(chirpCanvas);
  const moments = createMoments({ BEATS, items, audio, bh: bhState, gwPlot, reducedMotion, ull });
  if (has3D) {
    scenes.ch4.punt.obert = () => moments.obert();
    scenes.ch4.voyager.foto = () => moments.seqFor('terra') === 1;
  }
  // Al mode segur, els moments grans són vídeos. El xirp el fa sonar l'escena si hi ha 3D; si no, el pla B
  const planB = createPlanB({ audio, plot: gwPlot, sonaSol: (n) => n !== 'xirp' || !has3D });
  moments.extra.fusio = () => (safe.on ? planB.seqFusio : has3D ? scenes.ch2.moment.seq : 1);
  const kindTag = createKindTag();
  const avisa = safe.say;
  pre.setProgress(0.45);

  // Compila tots els shaders i puja textures i geometria ara (també el que està amagat), i no a mig espectacle
  if (has3D) {
    try {
      // Si la gràfica triga massa, no ens quedem penjats: la resta es compila sobre la marxa
      await Promise.race([engine.renderer.compileAsync(engine.scene, engine.camera), new Promise((r) => setTimeout(r, 8000))]);
    } catch {
      engine.renderer.compile(engine.scene, engine.camera);
    }
    if (!tier.safe) {
      const grups = Object.values(scenes).map((s) => s.group), n = grups.reduce((a, g) => a + (g.children.length || 1), 0);
      let k = 0;
      await engine.escalfa(grups, () => pre.setProgress(0.5 + (0.48 * ++k) / n));
    }
    // Si la gràfica es perd (controlador, memòria), no es queda la pantalla negra
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      safe.set(true, 'auto');
    });
  }

  // Portades amb foto real a sang: surten del negre de la portada i marxen amb la fosa del beat següent
  const capa = document.getElementById('wipes');
  let cartellObert = null;
  function cartells(tl, { b, start, dur }) {
    // El feix del púlsar escombra la pantalla i, en passar, ja és el làser de LIGO
    if (b.id === 'ligo' && !reducedMotion) {
      const f = document.createElement('div');
      f.className = 'feix';
      capa.append(f);
      tl.fromTo(f, { autoAlpha: 0, rotation: -96, yPercent: -50, xPercent: -50, x: '-22vw', scaleY: 0.5 }, { autoAlpha: 1, rotation: -14, x: 0, scaleY: 3.2, duration: 0.5, ease: 'power2.in' }, start);
      tl.to(f, { autoAlpha: 0, rotation: 0, scaleY: 0.12, duration: 0.7, ease: 'power3.out' }, start + 0.5);
    }
    if (cartellObert) {
      tl.to(cartellObert, { autoAlpha: 0, duration: dur * 0.3, ease: 'power2.in' }, start);
      cartellObert = null;
    }
    // Tornada: el camp profund és la foto real del Webb, que passa volant
    if (b.id === 'tornada') {
      const el = document.createElement('div');
      el.className = 'cartell cartell--pla';
      el.innerHTML = `<img src="${MEDIA['jades-0'].src}" alt="" draggable="false"><span class="cartell__cred">${MEDIA['jades-0'].credit}</span>`;
      capa.prepend(el);
      tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'none' }, start + dur * 0.15);
      tl.fromTo(el.firstChild, { scale: 1.02 }, { scale: 2.1, duration: dur * 0.17, ease: 'power2.in' }, start + dur * 0.15);
      tl.set(el, { autoAlpha: 0 }, start + dur * 0.32);
    }
    if (!b.cartell) return;
    const M = MEDIA[b.cartell], el = document.createElement('div');
    el.className = 'cartell';
    el.innerHTML = `<img src="${M.src}" alt="${M.caption}" draggable="false"><span class="cartell__cred">${M.credit} · ${M.id}</span>`;
    capa.prepend(el);
    tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: dur * 0.3, ease: 'power2.out' }, start + dur * 0.56);
    tl.fromTo(el.firstChild, { scale: 1.28 }, { scale: 1.04, duration: dur * 0.44, ease: 'power2.out' }, start + dur * 0.56);
    cartellObert = el;
  }

  const director = createDirector({
    engine,
    P,
    items,
    audio,
    reducedMotion,
    moments: has3D ? [{ beat: 'fusio', ctrl: scenes.ch2.moment }] : [],
    hooks: [photos.schedule, cartells],
    onSegStart,
    onDepart: (i) => moments.depart(i),
    onFast: () => { fiEspera(); planB.acaba(); },
    onCall,
  });
  const hud = buildHud((c) => director.chapter(c));

  const presenter = createPresenter({ onKey: (e) => handleKey(e) });
  const root = document.documentElement;
  const sweepEl = document.getElementById('sweep');
  const countEl = document.getElementById('hud-count');
  const total = String(director.count).padStart(2, '0');
  let lastCount = -1;

  // ── So: els sons que pengen d'un punt exacte de la transició (storyboard: calls) ──
  const SOUND_BEATS = ['c3'];
  // «Primer la imatge»: en directe, el text d'alguns beats espera uns segons després d'arribar-hi (beat.sola)
  let esperaEl = null, esperaT = null;
  function fiEspera() {
    clearTimeout(esperaT);
    esperaEl?.classList.remove('espera');
    delete document.body.dataset.espera;
    esperaEl = esperaT = null;
  }
  function onSegStart(b, live) {
    fiEspera();
    if (safe.on && live) planB.comenca(b.id);
    else planB.para();
    if (live && b.beat.sola) {
      esperaEl = items.get(b.id).el;
      esperaEl.classList.add('espera');
      document.body.dataset.espera = b.id;
    }
    if (!live) audio.stopAll(0.3);
    else if (b.story.seg === 'fall') audio.play('caiguda');
  }
  // Cues curtes: cada so s'acaba abans que el presentador comenci a parlar (es mesura amb scripts/silenci.cjs)
  const COLES = { 'portada-1': { dur: 1.7, fade: 1 }, 'portada-2': { dur: 1.6, fade: 1 }, 'portada-4': { dur: 1.6, fade: 1 }, contacte: { dur: 1.1, fade: 0.7 }, vora: { dur: 4.8, fade: 2.6 } };
  function onCall(name) {
    if (name === 'tall') audio.hardCut();
    // Sonificació real de Perseu: s'apaga sola abans que ningú parli
    else if (name === 'perseus') audio.play('perseus', { level: 0.62, ent: 0.9, dur: 6.7, fade: 2.2 });
    else audio.play(name, COLES[name]);
  }

  // ── Tecla O: el presentador fa girar el forat negre amb el ratolí ──
  const ORBIT_BEATS = ['disc', 'm87'];
  const orbit = { on: false, k: 0, az: 0, el: 0.2, dist: 40, drag: false, px: 0, py: 0 };
  const orbitCam = new THREE.Vector3();
  function toggleOrbit() {
    if (!has3D) return;
    const id = director.beats[director.index].id;
    if (!orbit.on && !ORBIT_BEATS.includes(id)) return;
    if (!orbit.on) {
      const o = engine.camera.position.clone().sub(W.B);
      orbit.dist = THREE.MathUtils.clamp(o.length(), 9, 120);
      orbit.az = Math.atan2(o.x, o.z);
      orbit.el = Math.asin(THREE.MathUtils.clamp(o.y / o.length(), -1, 1));
      orbit.on = true;
      gsap.to(orbit, { k: 1, duration: reducedMotion ? 0.01 : 0.9, ease: 'power2.inOut', overwrite: true });
      document.body.classList.add('is-orbit');
    } else stopOrbit();
  }
  function stopOrbit() {
    if (!orbit.on) return;
    orbit.on = false;
    document.body.classList.remove('is-orbit');
    gsap.to(orbit, { k: 0, duration: reducedMotion ? 0.01 : 1.2, ease: 'power2.inOut', overwrite: true });
  }
  window.addEventListener('pointerdown', (e) => {
    if (!orbit.on) return;
    orbit.drag = true;
    orbit.px = e.clientX;
    orbit.py = e.clientY;
  });
  window.addEventListener('pointerup', () => (orbit.drag = false));
  window.addEventListener('pointermove', (e) => {
    if (!orbit.on || !orbit.drag) return;
    orbit.az -= ((e.clientX - orbit.px) / window.innerWidth) * 3.2;
    orbit.el = THREE.MathUtils.clamp(orbit.el + ((e.clientY - orbit.py) / window.innerHeight) * 2.2, -1.45, 1.45);
    orbit.px = e.clientX;
    orbit.py = e.clientY;
  });
  window.addEventListener(
    'wheel',
    (e) => {
      if (!orbit.on) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      orbit.dist = THREE.MathUtils.clamp(orbit.dist * Math.exp(e.deltaY * 0.0012), 6, 140);
    },
    { capture: true, passive: false },
  );
  function applyOrbit() {
    if (orbit.k <= 0.0005) return;
    const c = engine.camera;
    orbitCam.set(Math.sin(orbit.az) * Math.cos(orbit.el), Math.sin(orbit.el), Math.cos(orbit.az) * Math.cos(orbit.el)).multiplyScalar(orbit.dist).add(W.B);
    const k = orbit.k;
    c.position.lerp(orbitCam, k);
    // Mira cap al forat negre (barrejant amb la mirada del rig)
    const fwd = new THREE.Vector3(0, 0, -1).applyQuaternion(c.quaternion).multiplyScalar(30).add(c.position);
    fwd.lerp(W.B, k);
    c.lookAt(fwd);
    c.updateMatrixWorld();
  }

  // Crèdits: un sol full estàtic que s'ajusta a la pantalla (sempre llegible, sense desplaçament)
  function fitRoll() {
    const it = items.get('roll');
    if (!it) return;
    const inner = it.parts.inner;
    // Mida base proporcional a l'amplada; es redueix fins que tot hi cap (92 % de l'alçada)
    let fs = Math.max(11, Math.min(22, window.innerWidth / 88));
    inner.style.fontSize = `${fs}px`;
    for (let k = 0; k < 30 && inner.scrollHeight > window.innerHeight * 0.92 && fs > 8; k++) {
      fs *= 0.96;
      inner.style.fontSize = `${fs}px`;
    }
  }
  window.addEventListener('resize', fitRoll);
  fitRoll();

  // ── Bucle de frame ────────────────────────────────────────
  const hazeA = new THREE.Vector3(0.9, 0.52, 0.2);
  const hazeB = new THREE.Vector3(0.32, 0.2, 0.9);
  const accent = new THREE.Color();
  let lastAccent = '';
  const v = new THREE.Vector3();
  const euC = new THREE.Vector3();
  // Etiquetes ancorades a objectes 3D: [beat, punts del món, visible?, en columna fora de l'esfera?]
  const calloutSets = has3D
    ? [
        ['europa-tall', scenes.ch1.anchors, () => P.europaCut > 0.02, true],
        ['clipper', scenes.ch1.terra.anchors, () => P.earth > 0.02],
        ['europa-co2', scenes.ch1.espectre.anchors, () => P.co2 > 0.5, false, scenes.ch1.espectre.vist],
        ['encelad', scenes.ch1.encelad.anchors, () => P.enDos > 0.5],
        ['hulse', scenes.ch2.pulsar.anchors, () => P.ns > 0.02],
        ['ligo', scenes.ch2.ligo.anchors, () => P.ifo > 0.02],
        ['ones-avui', scenes.ch2.cataleg.anchors, () => P.cat > 0.5, false, scenes.ch2.cataleg.vist],
        ['frb', scenes.ch4.frb.anchors, () => P.frb > 0.5],
        ['webb', scenes.ch4.webb.anchors, () => P.web > 0.5, false, scenes.ch4.webb.vist],
        ['lrd', scenes.ch4.punt.anchors, () => P.lrdb > 0.5, false, scenes.ch4.punt.vist],
        ['eht', scenes.ch3.eht.anchors, () => P.eht > 0.02, false, scenes.ch3.eht.vist],
      ].map(([id, pts, on, column, vist]) => ({ pts, on, column, vist, eht: id === 'eht', aparta: id === 'hulse', off: 0, ant: {}, w: [], h: [], els: items.get(id).parts.callouts || [] }))
    : [];
  const anchors = { europa: null, bh: null, tita: null };
  // Mides de les etiquetes: es llegeixen un sol cop (i en canviar la finestra), mai a cada fotograma
  const mida = (c, i, el) => {
    if (!c.w[i]) { c.w[i] = el.offsetWidth; c.h[i] = el.offsetHeight; }
    return c.w[i];
  };
  window.addEventListener('resize', () => calloutSets.forEach((c) => (c.w.length = 0)));
  let introOn = true;
  const compareCols = { 'eht-avui': items.get('eht-avui').parts.cols, sgra: items.get('sgra').parts.cols };
  const cin = has3D ? engine.cinema : null;
  let frame = 0;
  // Gamma baixa: tot (3D, textos i introducció) a 30 fps: ritme constant i menys calor
  if (has3D && engine.tier.fpsCap) gsap.ticker.fps(engine.tier.fpsCap);

  // Llistes que s'encenen amb l'escena: el que toca el detector de Cassini, el que arriba de GW170817
  const detectors = [['gueisers', () => (safe.on ? planB.n('gueisers') : scenes.ch1.group.visible ? scenes.ch1.nau.n : 9)], ['gw170817', () => (safe.on ? planB.n('gw170817') : scenes.ch2.group.visible ? scenes.ch2.kilo.n : 9)]].map(([id, n]) => ({ els: items.get(id).parts.detector || [], n }));
  function detector() {
    for (const d of detectors) {
      const n = d.n();
      d.els.forEach((el, i) => el.classList.toggle('is-off', i >= n));
    }
  }

  let enProva = false;
  const reciclatge = has3D ? createReciclatge({ renderer: engine.renderer, scenes, ranges: director.ranges, tot: director.beats.findIndex((b) => b.id === 'lrd') }) : null;
  let rellotge = performance.now();
  function onFrame(time) {
    const ara = performance.now(), dt = Math.min((ara - rellotge) / 1000, 0.1); // temps real; 0,1 s com a molt (un parón no fa saltar l'animació)
    rellotge = ara;
    const st = director.tick();
    if (!has3D || safe.on) {
      safeFrame(st, dt);
      return;
    }
    const real = engine.mesura(!introOn && (!director.navigating || P.fade > 0.985 || P.cardDip > 0.985));
    if (!director.navigating) reciclatge?.pas();
    if (!introOn && !enProva) safe.watch(engine.fps, real, engine.alMinim);
    // Temblor: només on toca (fusió, caiguda, clímax final). Dins de l'horitzó, quietud total
    engine.rig.trauma = scenes.ch3.camR < 1 ? 0 : P.trauma;
    if (!scenes.ch2.group.visible) engine.rig.sceneTrauma = 0;
    engine.updateCamera(time, dt);
    applyOrbit();
    const cam = engine.camera;
    if (engine.grain) engine.grain.blendMode.opacity.value = 0.09 * P.grain;

    sky.update(time, P, cam);
    stars.update(time, P, engine.ratio, cam);
    // PREGUNTES?: el camp d'estrelles batega molt suaument (0,13 Hz)
    if (P.pulse > 0.001) stars.material.uniforms.uAlpha.value = P.stars * (1 - 0.22 * P.pulse + 0.22 * P.pulse * Math.sin(time * 0.8));
    engine.rig.dolly = engine.rig.ox = engine.rig.oy = 0; // cada escena els torna a posar si els necessita
    for (const [name, s] of Object.entries(scenes)) {
      const vis = director.sceneVisible(name, st.segment);
      // En sortir de rang, l'escena apaga el que té fora del 3D (canvas del DOM)
      if (!vis && s.group.visible) s.off?.();
      s.group.visible = vis;
      if (vis) s.update(time, dt, P, cam);
    }

    engine.taller.llums.frame();
    detector();
    // Amb el forat negre a pantalla, el cel el dibuixa ell (desviat): el normal no cal
    // (i dins de la boira de Tità, tampoc: la cúpula ho tapa tot)
    const tapat = (scenes.ch3.group.visible && scenes.ch3.cobreix) || (scenes.ch1.group.visible && scenes.ch1.huygens.group.visible);
    sky.mesh.visible = !tapat && P.skyI > 0.001;
    stars.mesh.visible = !tapat && P.stars > 0.001;

    // Postprocessat
    // Velocitat relativa a la distància al que mirem: a escala còsmica (final) 800 u/s no és «ràpid»
    const rg = engine.rig;
    const camD = Math.hypot(rg.x - rg.tx, rg.y - rg.ty, rg.z - rg.tz);
    const relSpeed = engine.speed * Math.min(1, 120 / Math.max(camD, 1));
    const warp = Math.min(Math.max(relSpeed / 170 - 0.12, 0), 1) * (reducedMotion ? 0.25 : 1);
    cin.u('uWarp').value = warp;
    cin.u('uChroma').value = (P.chroma + FX.chroma + warp * 0.9) * engine.tier.chroma;
    // Lent gravitacional: el forat negre del capítol 3, o la parella del capítol 2 (sense anell)
    const l2 = scenes.ch2.lens;
    if (scenes.ch2.group.visible && l2.on > 0) {
      cin.u('uLens').value = l2.on;
      cin.u('uLensCenter').value.set(l2.a.cx, l2.a.cy);
      cin.u('uShadowR').value = l2.a.rS;
      cin.u('uLensR').value = l2.a.rS * 1.5;
      cin.u('uRingK').value = 0.16; // vora de llum de les estrelles
      cin.u('uLens2').value = l2.b.on;
      cin.u('uLens2Center').value.set(l2.b.cx, l2.b.cy);
      cin.u('uShadow2R').value = l2.b.rS;
      cin.u('uLens2R').value = l2.b.rS * 1.5;
    } else {
      cin.u('uLens').value = 0;
      cin.u('uLens2').value = 0;
    }
    cin.u('uHaze').value = P.haze;
    cin.u('uHazeColor').value.lerpVectors(hazeA, hazeB, P.hazeHue);
    engine.fosa.value = 1 - (1 - P.fade) * (1 - P.cardDip) * (1 - P.dim);
    cin.u('uShockRadius').value = FX.shockR;
    cin.u('uShockAmp').value = FX.shockAmp;
    cin.u('uSqueeze').value = FX.squeeze;
    engine.bloom.intensity = P.bloom + FX.bloom;
    engine.dof.bokehScale = reducedMotion ? 0 : P.dof;
    engine.dof.cocMaterial.focusDistance = P.focus;

    // Imatges reals alineades amb l'objecte 3D (Europa, forat negre)
    if (scenes.ch1.group.visible) {
      euC.set(0, 0, 0).project(cam);
      v.set(0, 1, 0).applyQuaternion(cam.quaternion).multiplyScalar(6).project(cam);
      anchors.europa = {
        x: ((euC.x + 1) / 2) * window.innerWidth,
        y: ((1 - euC.y) / 2) * window.innerHeight,
        r: (Math.abs(v.y - euC.y) / 2) * window.innerHeight,
      };
    }
    anchors.tita = null;
    if (P.huOn > 0.5) {
      const h = scenes.ch1.huygens;
      euC.copy(h.ancora).project(cam);
      anchors.tita = { x: ((euC.x + 1) / 2) * window.innerWidth, y: ((1 - euC.y) / 2) * window.innerHeight, r: (FOTO.tan / Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) / 2) * window.innerHeight };
    }
    // Etiquetes ancorades (tall d'Europa, Clipper, púlsar)
    for (const c of calloutSets) {
      if (!c.on()) { // encara (o ja) no té lloc: res a la cantonada
        for (const el of c.els) if (el.style.visibility !== 'hidden') el.style.visibility = 'hidden';
        continue;
      }
      c.els.forEach((el, i) => {
        v.copy(c.pts[i]).project(cam);
        const x = ((v.x + 1) / 2) * window.innerWidth;
        let y = ((1 - v.y) / 2) * window.innerHeight;
        // EHT: si el nom hauria de tapar la imatge del costat, va a l'esquerra de l'antena
        const w = mida(c, i, el);
        const flip = !!c.eht && x + w > window.innerWidth * 0.74;
        if (c.eht) el.classList.toggle('is-flip', flip);
        // Dues etiquetes que es creuen (les estrelles del púlsar): la segona s'aparta cap avall, a poc a poc
        if (c.aparta) {
          const a = c.ant, h = c.h[i] * 1.35, xoca = i > 0 && Math.abs(x - a.x) < Math.max(w, a.w) && Math.abs(y - a.y) < h;
          c.off += ((xoca ? a.y + h * (y >= a.y ? 1 : 1) - y : 0) - c.off) * Math.min(1, dt * 7);
          if (i > 0) y += c.off;
          else Object.assign(a, { x, y, w });
        }
        el.style.transform = `translate(${x}px, ${y}px) translate(${flip ? '-100%' : c.eht ? '0' : '-4.5px'}, -50%)`;
        // Fora de la pantalla no hi ha etiqueta (mai un text tallat a la vora)
        el.style.visibility = (c.vist && c.vist[i] < 0.5) || x < 0 || x > window.innerWidth - w || y < 20 || y > window.innerHeight - 20 ? 'hidden' : '';
        // Tall d'Europa: la línia surt de l'esfera i el text queda sobre negre
        if (c.column && anchors.europa) el.children[1].style.width = `${Math.max(20, anchors.europa.x + anchors.europa.r * 1.06 - x)}px`;
      });
    }
    // Columnes de la comparació M87* / Sgr A*
    if (P.ring > 0.02) {
      scenes.ch3.ringAnchors.forEach((a, i) => {
        v.copy(a).project(cam);
        for (const c of Object.values(compareCols)) {
          c[i].style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
          c[i].style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
        }
      });
    }

    anchors.bh = scenes.ch3.screen.on ? scenes.ch3.screen : null;
    anchors.quiet = engine?.quiet === true;
    moments.frame(anchors);
    domFrame(st);
    engine.render(dt);
  }

  // Part del frame que no depèn del 3D (textos, etiquetes, HUD): també corre en mode segur
  function domFrame(st) {
    // Escombrada de llum de les title cards
    if (P.sweep > 0.001 && P.sweep < 0.999) {
      sweepEl.style.opacity = (Math.sin(P.sweep * Math.PI) * 0.85).toFixed(3);
      sweepEl.style.transform = `translateX(${(-50 + P.sweep * 200).toFixed(2)}vw) skewX(-8deg)`;
    } else if (sweepEl.style.opacity !== '0') {
      sweepEl.style.opacity = '0';
    }

    // Accent que muta per capítol
    const hex = `#${paletteAt(P.pal, accent).getHexString()}`;
    if (hex !== lastAccent) {
      root.style.setProperty('--accent', hex);
      lastAccent = hex;
    }

    chirpCanvas.style.opacity = P.chirp.toFixed(3);


    const idx = director.index;
    if (idx !== lastCount) {
      lastCount = idx;
      if (esperaEl && esperaEl === items.get(director.beats[idx].id).el && !director.fast) esperaT = setTimeout(fiEspera, director.beats[idx].beat.sola * 1000);
      else fiEspera();
      photos.onBeat();
      reciclatge?.beat(idx);
      if (safe.on) planB.prepara(director.beats[idx + 1]?.id);
      presenter.update(idx);
      if (!ORBIT_BEATS.includes(director.beats[idx].id)) stopOrbit();
      if (director.beats[idx].id === 'roll') fitRoll();
      moments.update(idx, director.fast);
      countEl.innerHTML = `<b>${String(idx + 1).padStart(2, '0')}</b> / ${total}`;
    }
    // Etiqueta del tipus d'imatge: la del beat que ja mostra el seu text
    {
      const bs = director.beats;
      let k = st.segment;
      // Arribada, caiguda i tornada: l'etiqueta canvia tan bon punt comença el tram (ja es veu una altra cosa)
      if (k > 0 && st.time < bs[k].tagAt && !bs[k].story?.seg) k = st.index;
      const b = bs[k].beat;
      const seq = b.imgSeq ? b.imgSeq[Math.min(moments.seqFor(b.id), b.imgSeq.length - 1)] : b.img;
      if (introOn) kindTag.hide();
      else if (seq && seq.t !== '') {
        const extra = b.id === 'vora' ? { k: 'fant', t: 'Fantasia: no hi ha un «fora»' } : null;
        const snd = SOUND_BEATS.includes(b.id) && audio.playing('perseus') ? BEATS.find((x) => x.id === 'c3').sound : '';
        kindTag.set(seq.k, seq.t, extra, snd);
      }
      else kindTag.hide();
    }
    if (frame++ % 3 === 0) hud.update(director.currentChapter, director.chapterProgress());
  }

  // Mode segur: cap render 3D; una imatge fixa per beat i tota la resta igual
  function safeFrame(st, dt) {
    planB.frame(dt);
    detector();
    safe.show(st.segment);
    const a = safe.anchors(st.segment);
    moments.frame(a);
    if (a.cols && P.ring > 0.02) {
      a.cols.forEach((c, i) => {
        for (const k of Object.values(compareCols)) {
          k[i].style.left = `${c.x}px`;
          k[i].style.top = `${c.y}px`;
        }
      });
    }
    domFrame(st);
  }
  gsap.ticker.add(onFrame);
  gsap.ticker.lagSmoothing(500, 33);
  pre.setProgress(1);

  // Primer frame negre: el títol encara s'ha de descodificar
  const title = items.get('titol').parts;
  gsap.set(title.split.chars, { autoAlpha: 0 });
  gsap.set(title.small, { autoAlpha: 0 });
  P.cardDip = 1;

  // ── Botons ───────────────────────────────────────────────
  const btnSound = document.getElementById('btn-sound');
  const btnFs = document.getElementById('btn-fs');
  const toggleSound = () => {
    const muted = !audio.muted;
    audio.setMuted(muted);
    btnSound.setAttribute('aria-pressed', String(!muted));
    btnSound.setAttribute('aria-label', muted ? META.soundOff : META.soundOn);
    avisa(muted ? 'So desactivat (M)' : 'So activat (M)', 1.6);
  };
  // Volum en directe (+ i −): es nota als sons que encara sonen i queda fixat per als següents
  const volum = (d) => {
    const v = audio.nudge(d);
    btnSound.setAttribute('aria-pressed', String(!audio.muted));
    avisa(`Volum: ${Math.round(v * 100)} %`, 1.6);
  };
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  };
  btnSound.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleSound();
  });
  btnFs.addEventListener('click', (e) => {
    e.stopPropagation();
    toggleFs();
  });
  btnFs.setAttribute('title', META.fullscreen);
  document.getElementById('btn-next').addEventListener('click', (e) => {
    e.stopPropagation();
    director.next();
  });
  document.getElementById('btn-prev').addEventListener('click', (e) => {
    e.stopPropagation();
    director.prev();
  });
  initCursor({ reducedMotion });

  // ── Teclat, clic i comandament de presentació (actius des del principi) ──
  let introTl = null;
  let introDone = null;
  const intro = createIntro({ audio, reducedMotion, title: items.get('titol').parts, P });
  // Saltar: sense disparar els sons pendents (suppressEvents) i deixant l'estat final
  function skipIntro() {
    introTl.progress(1, true);
    introTl.kill();
    intro.finish();
    introDone && introDone();
  }
  let presentMode = query.has('presentacio');
  function handleKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'p' || k === 'P') {
      if (!presenter.open(director.index)) avisa('El navegador ha bloquejat la finestra del presentador. Permet les finestres emergents d\'aquesta pàgina o feu servir el guió imprès (GUIO.md).', 9);
      return;
    }
    if (k === 'f' || k === 'F') return toggleFs();
    if (k === 'm' || k === 'M') return toggleSound();
    if (k === '+' || k === '=' || k === '-' || k === '_') return volum(k === '+' || k === '=' ? 1 : -1);
    if (k === 's' || k === 'S') return safe.toggle();
    if ((k === 'o' || k === 'O') && !introOn) return toggleOrbit();
    // Durant la introducció: qualsevol tecla la salta (excepte en mode presentació)
    if (introOn) {
      if (introTl && !presentMode && !['Shift', 'Tab'].includes(k)) {
        e.preventDefault();
        skipIntro();
      }
      return;
    }
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'ArrowDown' || k === 'Enter') {
      e.preventDefault();
      stopOrbit();
      director.next();
    } else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') {
      e.preventDefault();
      stopOrbit();
      director.prev();
    } else if (k >= '1' && k <= '4') {
      director.chapter(Number(k) - 1);
    } else if (k === 'Home' || k === '0') { // els Chromebooks no tenen Inici ni Fi: 0 i 9 fan el mateix
      e.preventDefault();
      director.goTo(0, 'jump');
    } else if (k === 'End' || k === '9') {
      e.preventDefault();
      director.goTo(director.beats.findIndex((b) => b.id === 'outro'), 'jump');
    } else if (k === 'r' || k === 'R') {
      photos.toggleZoom(director.beats[director.index].id);
    } else if (k === 'Escape') {
      photos.onBeat();
    }
  }

  // ── Inici ────────────────────────────────────────────────
  // Amb ?gamma=… a l'adreça es torna a carregar amb una altra gamma (funciona també obrint el fitxer amb doble clic)
  const recarrega = (c) => {
    const q = new URLSearchParams(location.search);
    for (const [k, v] of Object.entries(c)) v === null ? q.delete(k) : q.set(k, v);
    const s = q.toString().replace(/=(?=&|$)/g, '');
    location.href = location.href.split(/[?#]/)[0] + (s ? `?${s}` : '');
  };
  const tria = query.has('prova') ? 'prova' : await pre.waitForStart({
    onSafe: () => safe.toggle(),
    onSound: toggleSound,
    onFs: toggleFs,
    onLow: () => recarrega({ gamma: 'baixa', safe: null, prova: null }),
    onPresenter: () => {
      presentMode = true;
      return presenter.open(0);
    },
  });
  if (tria === 'prova') {
    enProva = true;
    introOn = false;
    document.body.classList.add('en-prova');
    document.getElementById('preloader').style.display = 'none';
    intro.destroy();
    P.cardDip = 0;
    director.enable();
    const r = await provaOrdinador({ director, engine, scene: engine.scene, safe, audio, det, has3D, reinicia: () => recarrega({ prova: null }) });
    if (query.has('debug')) window.__PROVA = r;
    return;
  }
  // La pantalla no s'ha d'apagar mentre parlen (si el navegador ho permet)
  const desperta = () => document.visibilityState === 'visible' && navigator.wakeLock?.request('screen').catch(() => {});
  desperta();
  document.addEventListener('visibilitychange', desperta);
  window.addEventListener('keydown', handleKey);
  canvas.addEventListener('click', () => !introOn && !orbit.on && director.next());
  document.getElementById('safe').addEventListener('click', () => !introOn && director.next());
  // Pantalla completa dins del mateix gest de l'usuari (si el navegador ho permet)
  if (!document.fullscreenElement && !query.has('nofs')) {
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  }
  await audio.init();
  if (query.has('debug')) window.__ULTIMA = { director, P, engine, audio, moments, intro: true };
  await pre.countdown(audio);

  // Introducció (≈43 s): teletip, flaixos, col·lapse, silenci i títol (src/ui/intro.js)
  await new Promise((resolve) => {
    introTl = intro.build();
    introTl.eventCallback('onComplete', resolve);
    introDone = resolve;
    introTl.play();
  });
  introOn = false;
  intro.destroy();
  director.enable();

  // Per a proves: window.__ULTIMA = { director, P }
  if (query.has('debug')) window.__ULTIMA = { director, P, engine, audio, scenes, moments, anchors, safe, planB, tier: det, compareCols, reciclatge, memoria: () => memoria(engine, engine.scene) };
}

boot().catch((err) => {
  console.error(err);
  const pre = document.getElementById('preloader');
  if (pre) {
    pre.innerHTML = `<p style="max-width:40ch;padding:2rem;font:1.2rem/1.4 sans-serif;color:#eaf1f5">No s'ha pogut iniciar la presentació. Cal un navegador amb WebGL 2 (Chrome, Edge o Firefox actualitzats).<br><br><small style="color:#7d8792">${String(err && err.message ? err.message : err)}</small></p>`;
  }
});
