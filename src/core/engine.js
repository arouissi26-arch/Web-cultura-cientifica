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
} from 'postprocessing';
import { CinemaEffect } from '../fx/CinemaEffect.js';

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
  const maxRatio = Math.min(window.devicePixelRatio || 1, tier.maxRatio) * tier.scale;
  const minRatio = tier.low ? 0.6 : 0.75;
  let ratio = maxRatio;
  renderer.setPixelRatio(ratio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.NoToneMapping; // el to el fa ToneMappingEffect

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, window.innerWidth / window.innerHeight, 0.05, 9000);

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
  composer.addPass(new EffectPass(camera, cinema));

  const bloom = new BloomEffect({
    luminanceThreshold: 0.55,
    luminanceSmoothing: 0.35,
    mipmapBlur: true,
    intensity: 1.1,
    radius: 0.78,
    levels: tier.bloomLevels,
  });
  const tone = new ToneMappingEffect({ mode: ToneMappingMode.AGX });
  const vignette = new VignetteEffect({ offset: 0.28, darkness: 0.72 });
  const grain = new NoiseEffect({ blendFunction: BlendFunction.OVERLAY, premultiply: false });
  grain.blendMode.opacity.value = 0.14;
  const smaa = tier.aa === 'smaa' ? new SMAAEffect({ preset: SMAAPreset.MEDIUM }) : null;
  // L'SMAA necessita la imatge ja comprimida a 0–1: va en una passada pròpia, després del to
  if (smaa) composer.addPass(new EffectPass(camera, bloom, tone, vignette));
  const last = smaa ? [smaa] : [bloom, tone, vignette];
  if (tier.grain) last.push(grain);
  const finalPass = new EffectPass(camera, ...last);
  // Tramat (dithering) a la sortida de 8 bits: sense franges als degradats foscos del forat negre
  finalPass.dithering = true;
  composer.addPass(finalPass);

  // ── Rig de càmera ─────────────────────────────────────────
  // El timeline anima aquest objecte; cada frame se li suma una respiració (molt) suau.
  // trauma (0–1): el temblor ∝ trauma², soroll suau de 2–12 Hz, sobretot rotació.
  const rig = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, fov: 40, sx: 0, sy: 0, roll: 0, shake: 0, trauma: 0, sceneTrauma: 0, breathe: 1 };
  const shakeOff = reducedMotion || noShake;
  let bassFn = null; // nivell de sub-greus de l'àudio (0–1): el temblor hi va sincronitzat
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
    camera.lookAt(look);
    if (rig.roll) camera.rotateZ(rig.roll);
    // Temblor «de càmera a l'espatlla»: trauma² × soroll suau (4 i 9 Hz), en rotació
    const tr = shakeOff ? 0 : Math.min(1, Math.max(rig.trauma, rig.sceneTrauma, rig.shake * 4));
    if (tr > 0.001) {
      const bass = bassFn ? bassFn() : 0.5;
      const s = tr * tr * (0.55 + 0.9 * bass);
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
    if (Math.abs(camera.fov - fov) > 0.001 || shifted.x !== rig.sx || shifted.y !== rig.sy) {
      camera.fov = fov;
      shifted.x = rig.sx;
      shifted.y = rig.sy;
      project();
    }
    // Velocitat suavitzada: alimenta el desenfocament radial
    let v = dt > 0 ? camera.position.distanceTo(prev) / dt : 0;
    if (v > 4000) {
      // Salt instantani (no és un moviment): no ha de disparar el desenfocament de velocitat
      v = 0;
      speed = 0;
    }
    speed += (v - speed) * Math.min(1, dt * 4);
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
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    composer.setSize(w, h, false);
  }
  window.addEventListener('resize', resize);

  // Si l'ordinador no arriba al ritme objectiu, es baixa la resolució interna pas a pas.
  // (Objectiu: ~52 fps; en gama baixa, amb el límit de 30 fps, ~27 fps.)
  const slow = tier.fpsCap ? 1 / (tier.fpsCap - 3) : 1 / 52;
  let acc = 0;
  let frames = 0;
  let cooldown = 3;
  let qualityLocked = false;
  // Mitjana mòbil de fps (la fa servir el mode segur automàtic)
  let fpsAvg = 60;
  let mAcc = 0;
  let mFrames = 0;
  function measure(dt) {
    mAcc += dt;
    mFrames++;
    if (mAcc > 1) {
      fpsAvg = mFrames / mAcc;
      mAcc = 0;
      mFrames = 0;
    }
  }
  function adapt(dt) {
    if (qualityLocked || dt <= 0) return;
    if (cooldown > 0) {
      cooldown -= dt;
      return;
    }
    acc += dt;
    frames++;
    if (acc > 1.5) {
      const avg = acc / frames;
      if (avg > slow && ratio > minRatio) {
        ratio = Math.max(minRatio, +(ratio - 0.25).toFixed(2));
        resize();
        cooldown = 2;
      }
      acc = 0;
      frames = 0;
    }
  }

  let drawn = 0; // fotogrames dibuixats (per a les mesures)
  function render(dt) {
    drawn++;
    dofPass.enabled = tier.dof && dof.bokehScale > 0.01;
    composer.render(dt);
    measure(dt);
    adapt(dt);
  }

  return {
    renderer,
    scene,
    camera,
    composer,
    rig,
    cinema,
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
      return fpsAvg;
    },
    get frames() {
      return drawn;
    },
    tier,
    setBass(fn) {
      bassFn = fn;
    },
    lockQuality(v = true) {
      qualityLocked = v;
    },
    resetAdapt() {
      cooldown = 2.5;
      acc = 0;
      frames = 0;
    },
  };
}
