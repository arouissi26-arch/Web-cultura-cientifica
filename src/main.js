import './styles/main.css';
import gsap from 'gsap';
import * as THREE from 'three';
import archivoUrl from '@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2?url';
import newsUrl from '@fontsource-variable/newsreader/files/newsreader-latin-opsz-normal.woff2?url';
import newsItalicUrl from '@fontsource-variable/newsreader/files/newsreader-latin-opsz-italic.woff2?url';

import { META, BEATS } from './content/ca.js';
import { createEngine } from './core/engine.js';
import { createDirector } from './core/director.js';
import { P0 } from './core/storyboard.js';
import { AudioEngine } from './audio/engine.js';
import { createSky, createStars, paletteAt } from './scenes/cosmos.js';
import { createOceans } from './scenes/ch1-oceans.js';
import { createWaves } from './scenes/ch2-waves.js';
import { createBlackHole } from './scenes/ch3-blackhole.js';
import { createMysteries } from './scenes/ch4-mysteries.js';
import { createPhotos } from './ui/photos.js';
import { createPresenter } from './ui/presenter.js';
import { buildOverlay, splitAll, buildHud, createKindTag } from './ui/overlay.js';
import { createMoments } from './ui/moments.js';
import { createPreloader } from './ui/preloader.js';
import { initCursor } from './ui/cursor.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const query = new URLSearchParams(location.search);
const lowQuality = query.has('low');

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

  const canvas = document.getElementById('gl');
  const engine = createEngine(canvas, { reducedMotion, lowQuality });
  engine.lowQuality = lowQuality;
  const audio = new AudioEngine();
  const P = { ...P0 };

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
      const o = { p: 0 };
      gsap.to(o, {
        p: 1,
        duration: 3.2,
        ease: 'none',
        onUpdate: () => (FX.squeeze = Math.sin(o.p * Math.PI * 14) * 0.02 * (1 - o.p)),
        onComplete: () => (FX.squeeze = 0),
      });
    },
    kick(k = 1) {
      gsap.fromTo(FX, { chroma: (reducedMotion ? 0.6 : 2.2) * k }, { chroma: 0, duration: 0.6, ease: 'power2.out', overwrite: 'auto' });
    },
  };

  // ── Escenes ──────────────────────────────────────────────
  const sky = createSky();
  const stars = createStars(lowQuality ? 5000 : 9000);
  engine.scene.add(sky.mesh, stars.mesh);
  sky.mesh.layers.enable(1); // capa 1: el que veu la captura del cel del forat negre
  stars.mesh.layers.enable(1);
  const chirpCanvas = document.getElementById('chirp');
  const scenes = {
    ch1: createOceans(engine),
    ch2: createWaves(engine, { audio, fx, chirpCanvas, reducedMotion }),
    ch3: createBlackHole(engine),
    ch4: createMysteries(engine, { audio, fx, reducedMotion }),
  };
  for (const s of Object.values(scenes)) engine.scene.add(s.group);
  // Fotos reals i moments en temps real (barrids, zoom del Webb, EHT, FRB, Pale Blue Dot)
  const photos = createPhotos(BEATS);
  const moments = createMoments({ BEATS, audio, bh: scenes.ch3.mstate, gwPlot: scenes.ch2.plot, reducedMotion });
  moments.extra.fusio = () => scenes.ch2.moment.seq;
  const kindTag = createKindTag();
  pre.setProgress(0.45);

  // Compila tots els shaders ara, i no a mig espectacle
  try {
    // Si la gràfica triga massa, no ens quedem penjats: la resta es compila sobre la marxa
    await Promise.race([engine.renderer.compileAsync(engine.scene, engine.camera), new Promise((r) => setTimeout(r, 8000))]);
  } catch {
    engine.renderer.compile(engine.scene, engine.camera);
  }
  pre.setProgress(0.8);

  const director = createDirector({
    engine,
    P,
    items,
    audio,
    reducedMotion,
    moments: [{ beat: 'fusio', ctrl: scenes.ch2.moment }],
    hooks: [photos.schedule],
  });
  const hud = buildHud((c) => director.chapter(c));

  const presenter = createPresenter({ onKey: (e) => handleKey(e) });
  const root = document.documentElement;
  const sweepEl = document.getElementById('sweep');
  const countEl = document.getElementById('hud-count');
  const total = String(director.count).padStart(2, '0');
  let lastCount = -1;

  // ── Bucle de frame ────────────────────────────────────────
  const hazeA = new THREE.Vector3(0.9, 0.52, 0.2);
  const hazeB = new THREE.Vector3(0.32, 0.2, 0.9);
  const accent = new THREE.Color();
  let lastAccent = '';
  const v = new THREE.Vector3();
  const euC = new THREE.Vector3();
  const callouts = items.get('europa-tall').parts.callouts;
  const anchors = { europa: null, bh: null };
  let introOn = true;
  const compareCols = items.get('sgra').parts.cols;
  const cin = engine.cinema;
  let frame = 0;

  function onFrame(time, deltaMs) {
    const dt = Math.min(deltaMs / 1000, 0.05);
    const st = director.tick();
    engine.updateCamera(time, dt);
    const cam = engine.camera;

    sky.update(time, P, cam);
    stars.update(time, P, engine.ratio);
    for (const [name, s] of Object.entries(scenes)) {
      const vis = director.sceneVisible(name, st.segment);
      s.group.visible = vis;
      if (vis) s.update(time, dt, P, cam);
    }

    if (scenes.ch3.group.visible) scenes.ch3.captureSky(engine.renderer, engine.scene, cam, [], stars);

    // Postprocessat
    const warp = Math.min(Math.max(engine.speed / 170 - 0.12, 0), 1) * (reducedMotion ? 0.25 : 1);
    cin.u('uWarp').value = warp;
    cin.u('uChroma').value = P.chroma + FX.chroma + warp * 0.9;
    // Lent gravitacional: el forat negre del capítol 3, o la parella del capítol 2 (sense anell)
    const lens = scenes.ch3.lens;
    const l2 = scenes.ch2.lens;
    if (scenes.ch3.group.visible && lens.on > 0) {
      cin.u('uLens').value = lens.on;
      cin.u('uLensCenter').value.set(lens.cx, lens.cy);
      cin.u('uShadowR').value = lens.rS;
      cin.u('uLensR').value = lens.rS * 1.34;
      cin.u('uRingK').value = 1;
      cin.u('uLens2').value = 0;
    } else if (scenes.ch2.group.visible && l2.on > 0) {
      cin.u('uLens').value = l2.on;
      cin.u('uLensCenter').value.set(l2.a.cx, l2.a.cy);
      cin.u('uShadowR').value = l2.a.rS;
      cin.u('uLensR').value = l2.a.rS * 1.5;
      cin.u('uRingK').value = 0;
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
    cin.u('uFade').value = 1 - (1 - P.fade) * (1 - P.cardDip) * (1 - P.dim);
    cin.u('uShockRadius').value = FX.shockR;
    cin.u('uShockAmp').value = FX.shockAmp;
    cin.u('uSqueeze').value = FX.squeeze;
    engine.bloom.intensity = P.bloom + FX.bloom;
    engine.dof.bokehScale = reducedMotion ? 0 : P.dof;
    engine.dof.cocMaterial.focusDistance = P.focus;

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

    // Etiquetes de la secció d'Europa
    if (P.europaCut > 0.02 && scenes.ch1.group.visible) {
      euC.set(0, 0, 0).project(cam);
      const cx = ((euC.x + 1) / 2) * window.innerWidth;
      scenes.ch1.anchors.forEach((a, i) => {
        v.copy(a).project(cam);
        const x = ((v.x + 1) / 2) * window.innerWidth;
        const y = ((1 - v.y) / 2) * window.innerHeight;
        const flip = x < cx;
        const el = callouts[i];
        el.style.flexDirection = flip ? 'row-reverse' : 'row';
        el.style.transform = `translate(${x}px, ${y}px) translate(${flip ? 'calc(-100% + 4.5px)' : '-4.5px'}, -50%)`;
      });
    }
    // Columnes de la comparació M87* / Sgr A*
    if (P.sgra > 0.02) {
      scenes.ch3.ringAnchors.forEach((a, i) => {
        v.copy(a).project(cam);
        compareCols[i].style.left = `${((v.x + 1) / 2) * window.innerWidth}px`;
        compareCols[i].style.top = `${((1 - v.y) / 2) * window.innerHeight}px`;
      });
    }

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
    anchors.bh = scenes.ch3.screen.on ? scenes.ch3.screen : null;
    moments.frame(anchors);

    const idx = director.index;
    if (idx !== lastCount) {
      lastCount = idx;
      photos.onBeat();
      presenter.update(idx);
      moments.update(idx, director.fast);
      countEl.innerHTML = `<b>${String(idx + 1).padStart(2, '0')}</b> / ${total}`;
    }
    // Etiqueta del tipus d'imatge: la del beat que ja mostra el seu text
    {
      const bs = director.beats;
      let k = st.segment;
      if (k > 0 && st.time < bs[k].textAt) k = st.index;
      const b = bs[k].beat;
      const seq = b.imgSeq ? b.imgSeq[Math.min(moments.seqFor(b.id), b.imgSeq.length - 1)] : b.img;
      if (introOn) kindTag.hide();
      else if (seq && seq.t !== '') kindTag.set(seq.k, seq.t);
      else kindTag.hide();
    }
    if (frame++ % 3 === 0) hud.update(director.currentChapter, director.chapterProgress());
    engine.render(dt);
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
  let presentMode = query.has('presentacio');
  function handleKey(e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    if (k === 'p' || k === 'P') {
      presenter.open(director.index);
      return;
    }
    if (k === 'f' || k === 'F') return toggleFs();
    if (k === 'm' || k === 'M') return toggleSound();
    // Durant la introducció: qualsevol tecla la salta (excepte en mode presentació)
    if (introOn) {
      if (introTl && !presentMode && !['Shift', 'Tab'].includes(k)) {
        e.preventDefault();
        introTl.progress(1);
      }
      return;
    }
    if (k === 'ArrowRight' || k === ' ' || k === 'PageDown' || k === 'ArrowDown' || k === 'Enter') {
      e.preventDefault();
      director.next();
    } else if (k === 'ArrowLeft' || k === 'PageUp' || k === 'ArrowUp' || k === 'Backspace') {
      e.preventDefault();
      director.prev();
    } else if (k >= '1' && k <= '4') {
      director.chapter(Number(k) - 1);
    } else if (k === 'Home') {
      e.preventDefault();
      director.goTo(0, 'jump');
    } else if (k === 'End') {
      e.preventDefault();
      director.goTo(director.beats.length - 1, 'jump');
    } else if (k === 'r' || k === 'R') {
      photos.toggleZoom(director.beats[director.index].id);
    } else if (k === 'Escape') {
      photos.onBeat();
    }
  }

  // ── Inici ────────────────────────────────────────────────
  await pre.waitForStart({
    onPresenter: () => {
      presentMode = true;
      presenter.open(0);
    },
  });
  window.addEventListener('keydown', handleKey);
  canvas.addEventListener('click', () => !introOn && director.next());
  // Pantalla completa dins del mateix gest de l'usuari (si el navegador ho permet)
  if (!document.fullscreenElement && !query.has('nofs')) {
    document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).catch(() => {});
  }
  await audio.init();
  audio.setScene('title', 6);
  if (query.has('debug')) window.__ULTIMA = { director, P, engine, audio, moments, intro: true };
  await pre.countdown(audio);

  // Títol: les lletres es descodifiquen i el tracking es tanca
  introTl = gsap.timeline();
  introTl.call(() => audio.impact({ intensity: 1.1 }));
  introTl.to(P, { cardDip: 0, duration: 2.0, ease: 'expo.inOut' }, 0);
  introTl.fromTo(title.big, { letterSpacing: '0.7em' }, { letterSpacing: '0.06em', duration: 3.2, ease: 'expo.out' }, 0);
  introTl.to(title.split.chars, { autoAlpha: 1, duration: 0.08, stagger: { each: 0.07, from: 'random' }, ease: 'none' }, 0.1);
  introTl.fromTo(title.small, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 1.2, ease: 'power3.out' }, 1.6);
  await introTl;
  introOn = false;
  director.enable();

  // Per a proves: window.__ULTIMA = { director, P }
  if (query.has('debug')) window.__ULTIMA = { director, P, engine, audio, scenes, moments };
}

boot().catch((err) => {
  console.error(err);
  const pre = document.getElementById('preloader');
  if (pre) {
    pre.innerHTML = `<p style="max-width:40ch;padding:2rem;font:1.2rem/1.4 sans-serif;color:#eaf1f5">No s'ha pogut iniciar la presentació. Cal un navegador amb WebGL 2 (Chrome, Edge o Firefox actualitzats).<br><br><small style="color:#7d8792">${String(err && err.message ? err.message : err)}</small></p>`;
  }
});
