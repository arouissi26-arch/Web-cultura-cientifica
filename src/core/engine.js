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
} from 'postprocessing';
import { CinemaEffect } from '../fx/CinemaEffect.js';

// Motor de render: un únic renderer, una única càmera, una única escena.
export function createEngine(canvas, { reducedMotion = false, tier }) {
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
  const composer = new EffectComposer(renderer, { frameBufferType: THREE.HalfFloatType });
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
  composer.addPass(tier.grain ? new EffectPass(camera, bloom, tone, vignette, grain) : new EffectPass(camera, bloom, tone, vignette));

  // ── Rig de càmera ─────────────────────────────────────────
  // El timeline anima aquest objecte; cada frame se li suma una respiració suau.
  const rig = { x: 0, y: 0, z: 0, tx: 0, ty: 0, tz: -1, fov: 40, roll: 0, shake: 0, breathe: 1 };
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
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 2);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 2);
    const dist = Math.hypot(rig.x - rig.tx, rig.y - rig.ty, rig.z - rig.tz);
    const amp = Math.min(dist * 0.012, 1.2) * b;
    const sh = reducedMotion ? 0 : rig.shake;
    // Vibració amb soroll suau (suma de sinus incommensurables), no salts aleatoris
    const nx = Math.sin(t * 37.1) * 0.5 + Math.sin(t * 23.3 + 1.7) * 0.32 + Math.sin(t * 61.7 + 0.3) * 0.18;
    const ny = Math.sin(t * 31.7 + 2.1) * 0.5 + Math.sin(t * 19.9 + 0.4) * 0.32 + Math.sin(t * 53.3 + 1.1) * 0.18;
    camera.position.set(
      rig.x + Math.sin(t * 0.21) * amp + pointer.sx * amp * 0.9 + nx * sh * 0.5,
      rig.y + Math.sin(t * 0.17 + 1.3) * amp * 0.6 - pointer.sy * amp * 0.5 + ny * sh * 0.5,
      rig.z + Math.cos(t * 0.13) * amp * 0.5,
    );
    look.set(rig.tx, rig.ty, rig.tz);
    camera.lookAt(look);
    if (rig.roll) camera.rotateZ(rig.roll);
    // Pantalla completa a qualsevol proporció: per sota de 16:9 (16:10, 4:3 de projector)
    // s'obre el FOV vertical perquè l'enquadrament horitzontal sigui el mateix que a 16:9.
    const fov = fitFov(rig.fov, camera.aspect);
    if (Math.abs(camera.fov - fov) > 0.001) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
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
    camera.updateProjectionMatrix();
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
