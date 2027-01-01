import * as THREE from 'three';
import {
  EffectComposer,
  RenderPass,
  EffectPass,
  BloomEffect,
  VignetteEffect,
  NoiseEffect,
  ToneMappingEffect,
  ToneMappingMode,
  DepthOfFieldEffect,
  BlendFunction,
  SMAAEffect,
  SMAAPreset,
  FXAAEffect,
} from 'postprocessing';
import { CinemaEffect, FosaEffect, NetejaEffect } from '../fx/CinemaEffect.js';
import { NET } from './segur.js';

// Motor de render: un únic renderer, una única càmera, una única escena.
// Soroll de valor 1D suau (interpolació quíntica): el temblor sense salts ni freqüències altes
function vnoise(x, seed) {
  const i = Math.floor(x);
  const f = x - i;
  const h = (n) => {
    const v = Math.sin((n + seed * 157.31) * 127.1) * 43758.5453;
    return (v - Math.floor(v)) * 2 - 1;
  };
  const u = f * f * f * (f * (f * 6 - 15) + 10);
  return h(i) + (h(i + 1) - h(i)) * u;
}

export function createEngine(canvas, { reducedMotion = false, tier, noShake = false }) {
  // tier: configuració de src/core/tier.js (resolució, efectes, límit de fps)
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: false, // el compositor treballa en buffers propis; l'antialiàsing no hi arribaria
    stencil: false,
    depth: true,
    powerPreference: 'high-performance',
  });
  // Resolució interna: per sota d'1 es dibuixa a menys píxels i el navegador ho escala
  // Sempre amb un sostre de píxels: un projector pot demanar 1920 × 1080 encara que la gràfica sigui petita.
  // (Els textos són HTML: van sempre a la resolució nativa.)
  const topall = () => Math.min(window.devicePixelRatio || 1, tier.maxRatio, Math.sqrt((tier.mpx * 1e6) / Math.max(1, window.innerWidth * window.innerHeight)));
  let maxRatio = topall(), minRatio = maxRatio * 0.62;
  let ratio = maxRatio;
  renderer.setPixelRatio(ratio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.NoToneMapping; // el to el fa ToneMappingEffect

  const scene = new THREE.Scene();
  // Fins a 20000: a «vora» la càmera és a 12000 de l'esfera de l'univers; amb 9000 el límit de dibuix li mossegava el contorn
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 20000);

  // ── Postprocessat ─────────────────────────────────────────
  // Antialiàsing: 4 mostres per píxel a la gamma alta, SMAA (un filtre d'imatge, més barat) a la
  // mitjana i res a la baixa. Sense això, les vores dels planetes i dels anells surten dentades.
  const msaa = tier.aa === 'msaa' ? Math.min(4, renderer.capabilities.maxSamples || 0) : 0;
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType, multisampling: msaa });
  composer.addPass(new RenderPass(scene, camera));

  const dof = new DepthOfFieldEffect(camera, { focusDistance: 18, focusRange: 6, bokehScale: 0, resolutionScale: 0.5 });
  const dofPass = new EffectPass(camera, dof);
  dofPass.enabled = false;
  if (tier.dof) composer.addPass(dofPass);

  const cinema = new CinemaEffect();
  const cinemaPass = new EffectPass(camera, cinema);
  composer.addPass(cinemaPass);
  const fosa = new FosaEffect();

  const bloom = new BloomEffect({
    luminanceThreshold: 0.55,
    luminanceSmoothing: 0.35,
    mipmapBlur: true,
    intensity: 1.1,
    radius: 0.78,
    levels: tier.bloomLevels,
  });
  // El filtre de claror és el que escampa un píxel sense valor (NaN) per mitja pantalla: se'l treu abans d'entrar-hi
  const lum = bloom.luminancePass.fullscreenMaterial;
  lum.fragmentShader = lum.fragmentShader.replace('varying vec2 vUv;', NET + 'varying vec2 vUv;').replace('vec4 texel=texture2D(inputBuffer,vUv);', '$&texel.rgb=valorNet(texel.rgb);');
  if (!lum.fragmentShader.includes('texel.rgb=valorNet')) console.error('El filtre de claror ha canviat: falta la neteja de valors');
  lum.needsUpdate = true;
  if (tier.low) {
    // Gamma baixa: la claror es calcula a la meitat de resolució, i amb un nivell menys perquè tingui la mateixa amplada.
    // És una taca difusa: no es nota, i era la meitat del cost dels filtres
    bloom.setSize = (w, h) => {
      w = Math.ceil(w / 2); h = Math.ceil(h / 2);
      bloom.luminancePass.setSize(w, h);
      bloom.mipmapBlurPass.setSize(w, h);
    };
  }
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
  const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.72 });
  const grain = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false });
  grain.blendMode.opacity.value = 0.14;
  // Gamma baixa: FXAA, el filtre més barat (una lectura a les zones llises, unes quantes a les vores)
  const smaa = tier.aa === 'smaa' ? new SMAAEffect({ preset: SMAAPreset.MEDIUM }) : tier.aa === 'fxaa' ? new FXAAEffect() : null;
  const neteja = new NetejaEffect();
  // El filtre necessita la imatge ja comprimida a 0–1: va en una passada pròpia, després del to
  if (smaa) composer.addPass(new EffectPass(camera, neteja, bloom, fosa, tone, vignette));
  const last = smaa ? [smaa] : [neteja, bloom, fosa, tone, vignette];
  if (tier.grain) last.push(grain);
  const finalPass = new EffectPass(camera, ...last);
  // Tramat (dithering) a la sortida de 8 bits: sense franges als degradats foscos del forat negre
  finalPass.dithering = true;
  composer.addPass(finalPass);

  // ── Rig de càmera ─────────────────────────────────────────
  // El timeline anima aquest objecte; cada frame se li suma una respiració (molt) suau.
  // trauma (0–1): el temblor ∝ trauma², soroll suau de 2–12 Hz, sobretot rotació.
  const rig = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, fov: 40, sx: 0, sy: 0, roll: 0, shake: 0, trauma: 0, sceneTrauma: 0, breathe: 1, dolly: 0, ox: 0, oy: 0 }; // ox, oy: desplaçament òptic extra, en temps real
  const shakeOff = reducedMotion || noShake;
  let copK = 0; // força del cop (0–1): engine.kick() el dispara i s'apaga sol. No depèn de l'àudio
  const look = new THREE.Vector3();
  const prev = new THREE.Vector3();
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  let speed = 0;

  window.addEventListener('pointermove', (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  });

  function updateCamera(t, dt) {
    const b = reducedMotion ? 0 : rig.breathe;
    copK *= Math.exp(-dt * 2.4);
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 1.2);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 1.2);
    const dist = Math.hypot(rig.x - rig.tx, rig.y - rig.ty, rig.z - rig.tz);
    // Respiració: molt lenta i petita (abans fins a 1,2 unitats; ara ≤ 0,35 i més lenta)
    const amp = Math.min(dist * 0.0045, 0.35) * b;
    camera.position.set(
      rig.x + Math.sin(t * 0.13) * amp + pointer.sx * amp * 0.5,
      rig.y + Math.sin(t * 0.11 + 1.3) * amp * 0.6 - pointer.sy * amp * 0.3,
      rig.z + Math.cos(t * 0.09) * amp * 0.5,
    );
    look.set(rig.tx, rig.ty, rig.tz);
    if (rig.dolly > 0.0005) camera.position.lerp(look, rig.dolly); // acostament en temps real (escenes que duren tot el guió)
    camera.lookAt(look);
    if (rig.roll) camera.rotateZ(rig.roll);
    // Temblor «de càmera a l'espatlla»: trauma² × soroll suau (4 i 9 Hz), en rotació
    const tr = shakeOff ? 0 : Math.min(1, Math.max(rig.trauma, rig.sceneTrauma, rig.shake * 4));
    if (tr > 0.001) {
      const s = tr * tr * (0.8 + 0.65 * copK);
      const n = (k, seed) => vnoise(t * 4.1 + k, seed) * 0.7 + vnoise(t * 9.3 + k, seed + 7) * 0.3;
      camera.rotateY(s * 0.016 * n(0, 1)); // ±0,9°
      camera.rotateX(s * 0.012 * n(3, 2)); // ±0,7°
      camera.rotateZ(s * 0.028 * n(6, 3)); // ±1,6°
    }
    // Pantalla completa a qualsevol proporció: per sota de 16:9 (16:10, 4:3 de projector)
    // s'obre el FOV vertical perquè l'enquadrament horitzontal sigui el mateix que a 16:9.
    const fov = fitFov(rig.fov, camera.aspect);
    // Desplaçament òptic (com un objectiu descentrable): el que mirem surt a (sx, sy) de la
    // pantalla en lloc del centre, sense girar la càmera. Així el text té sempre la seva meitat.
    const sx = rig.sx + rig.ox, sy = rig.sy + rig.oy;
    if (Math.abs(camera.fov - fov) > 0.001 || shifted.x !== sx || shifted.y !== sy) {
      camera.fov = fov;
      shifted.x = sx;
      shifted.y = sy;
      project();
    }
    // Velocitat suavitzada: alimenta el desenfocament radial
    let v = dt > 0 ? camera.position.distanceTo(prev) / dt : 0;
    if (v > 4000) {
      // Salt instantani (no és un moviment): no ha de disparar el desenfocament de velocitat
      v = 0;
      speed = 0;
    }
    speed += (v - speed) * (1 - Math.exp(-dt * 6));
    prev.copy(camera.position);
  }

  const shifted = { x: 0, y: 0 };
  function project() {
    camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = -shifted.x;
    camera.projectionMatrix.elements[9] = -shifted.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  function fitFov(fov, aspect) {
    const REF = 16 / 9;
    if (aspect >= REF) return fov;
    const half = THREE.MathUtils.degToRad(fov / 2);
    return THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(half) * (REF / aspect)));
  }

  // ── Mida i qualitat adaptativa ───────────────────────────
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    project();
    const m = topall();
    if (Math.abs(m - maxRatio) > 1e-4) { // ha canviat la pantalla: mateixa fracció del nou sostre
      ratio *= m / maxRatio;
      maxRatio = m;
      minRatio = m * 0.62;
      sostre = Infinity;
    }
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setSize(w, h, false);
  }
  window.addEventListener('resize', resize);

  // ── Ritme real i resolució adaptativa ─────────────────────
  // Es mesura amb performance.now() (el dt de l'animació va retallat i no serveix per saber si va lent).
  // Mediana dels últims fotogrames: un entrebanc de càrrega no compta. Només es canvia la resolució en repòs
  // (o amb la pantalla negra), a passos petits, i torna a pujar quan hi ha marge.
  const OBJ = tier.fpsCap ? 1000 / tier.fpsCap : 1000 / 60;
  const mostres = new Float32Array(48), ord = new Float32Array(48);
  let nM = 0, kM = 0, ultim = 0, mediana = OBJ, desDe = 0, espera = 3000, be = 0, sostre = Infinity, sostreFins = 0;
  let qualityLocked = false;
  const buida = (t = 0) => { nM = kM = 0; desDe = 0; be = 0; espera = t; };
  document.addEventListener('visibilitychange', () => { ultim = 0; buida(2500); });
  // Es crida un cop per fotograma. quiet: no hi ha cap transició en marxa. Torna els segons reals des de l'anterior
  function mesura(quiet) {
    const ara = performance.now();
    const ms = ultim ? ara - ultim : 0;
    ultim = ara;
    if (!ms) return 0;
    if (espera > 0) { espera -= ms; return ms / 1000; }
    mostres[kM] = ms;
    kM = (kM + 1) % mostres.length;
    nM = Math.min(nM + 1, mostres.length);
    desDe += ms;
    // Com a mínim mig segon i 5 fotogrames; si va molt lent, s'espera menys fotogrames que temps
    if (nM >= 5 && desDe > 500) {
      desDe = 0;
      ord.set(mostres);
      const s = ord.subarray(0, nM).sort();
      mediana = s[nM >> 1];
      if (!qualityLocked && quiet && (nM >= 24 || mediana > 80)) {
        if (mediana > OBJ * 1.18 && ratio > minRatio + 0.005) {
          sostre = ratio; // amb aquesta no hi arribava: no s'hi torna fins d'aquí a una estona
          sostreFins = ara + 90000;
          posa(Math.max(minRatio, ratio * Math.max(0.84, Math.sqrt(OBJ / mediana))));
        } else if (mediana < OBJ * 1.07) {
          be += 500;
          if (ara > sostreFins) sostre = Infinity;
          const puja = Math.min(maxRatio, ratio * 1.1);
          if (be > 8000 && ratio < maxRatio - 0.005 && puja < sostre - 0.005) posa(puja);
        } else be = 0;
      }
    }
    return ms / 1000;
  }
  function posa(r) {
    ratio = r;
    resize();
    buida(1200);
  }

  let drawn = 0; // fotogrames dibuixats (per a les mesures)
  function render(dt) {
    drawn++;
    dofPass.enabled = tier.dof && dof.bokehScale > 0.01;
    // Passada de lent, xoc, boira i desenfocament: només quan hi ha alguna cosa a fer
    const u = (n) => cinema.u(n).value;
    cinemaPass.enabled = u('uLens') > 0.001 || u('uLens2') > 0.001 || u('uShockAmp') > 0.001 || Math.abs(u('uSqueeze')) > 1e-4 || u('uWarp') > 0.01 || u('uChroma') > 0.002 || u('uHaze') > 0.001;
    composer.render(dt);
  }

  // Abans de començar: dibuixa un cop cada escena, sencera i en petit, també el que està amagat. Així la gràfica ja té
  // els programes, les textures i la geometria, i cap beat fa l'entrebanc de la primera vegada.
  async function escalfa(grups, pas) {
    const r0 = ratio, cam2 = new THREE.PerspectiveCamera(60, 16 / 9, 0.05, 1e6), rt = new THREE.WebGLRenderTarget(32, 18, { type: THREE.HalfFloatType });
    const abans = [];
    scene.traverse((o) => { abans.push([o, o.visible, o.frustumCulled]); });
    for (const g of grups) {
      const fills = g.children.length ? [...g.children] : [g];
      for (const f of fills) {
        for (const x of abans) x[0].visible = x[0].isLight ? x[1] : false;
        scene.visible = true;
        for (let p = f; p; p = p.parent) p.visible = true;
        f.traverse((o) => { o.visible = true; o.frustumCulled = false; });
        try { renderer.setRenderTarget(rt); renderer.render(scene, cam2); } catch (e) { console.warn('escalfa', e); }
        pas?.();
        await new Promise((r) => setTimeout(r, 0));
      }
    }
    renderer.setRenderTarget(null);
    for (const [o, v, f] of abans) { o.visible = v; o.frustumCulled = f; }
    cinemaPass.enabled = true;
    composer.render(0.016);
    rt.dispose();
    ratio = r0;
    ultim = 0;
    buida(2500);
  }

  return {
    renderer,
    scene,
    camera,
    composer,
    rig,
    cinema,
    fosa,
    mesura,
    escalfa,
    bloom,
    dof,
    grain,
    vignette,
    updateCamera,
    render,
    resize,
    get speed() {
      return speed;
    },
    get ratio() {
      return ratio;
    },
    get fps() {
      return 1000 / mediana;
    },
    get frames() {
      return drawn;
    },
    tier,
    kick(k = 1) {
      copK = k;
    },
    lockQuality(v = true) {
      qualityLocked = v;
    },
    get maxRatio() {
      return maxRatio;
    },
    get alMinim() {
      return ratio <= minRatio + 0.006;
    },
  };
}
