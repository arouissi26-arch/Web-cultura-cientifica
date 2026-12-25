import * as THREE from 'three';
import { W } from '../core/world.js';
import { createGwPlot } from '../ui/gwplot.js';
import { createPulsar } from './pulsar.js';
import { createLigo } from './ligo.js';
import { createMites } from './mites-ones.js';
import { createCataleg } from './cataleg.js';
import { createKilonova } from './kilonova.js';

// Capítol 2: Ones gravitacionals. Malla de l'espai-temps, dos forats negres i la fusió.
//
// L'inspiral segueix la llei newtoniana: separació s(t) = s0·(1 − t/Tc)^(1/4)
// i freqüència orbital ω ∝ s^(−3/2), és a dir ω ∝ (1 − t/Tc)^(−3/8): la mateixa
// corba que fa servir el xirp sonor. Així imatge, dibuix i so van sincronitzats.
const S0 = 22;
const S_MIN = 2.6;
const OMEGA0 = 1.05;
export const INSPIRAL = 5.2; // segons
const TC = INSPIRAL / (1 - Math.pow(S_MIN / S0, 4));
const M1 = 36;
const M2 = 29;

// Taula precalculada de fase i amplitud per a tot l'inspiral
const STEPS = 2400;
const TABLE = (() => {
  const phase = new Float32Array(STEPS + 1);
  const sep = new Float32Array(STEPS + 1);
  let ph = 0;
  const dt = INSPIRAL / STEPS;
  for (let i = 0; i <= STEPS; i++) {
    const t = i * dt;
    const s = S0 * Math.pow(Math.max(1 - t / TC, 1e-6), 0.25);
    sep[i] = s;
    phase[i] = ph;
    ph += OMEGA0 * Math.pow(S0 / s, 1.5) * dt;
  }
  return { phase, sep, dt };
})();
function lookup(arr, t) {
  const x = Math.min(Math.max(t / TABLE.dt, 0), STEPS);
  const i = Math.floor(x);
  const f = x - i;
  return i >= STEPS ? arr[STEPS] : arr[i] * (1 - f) + arr[i + 1] * f;
}

export function createWaves(engine, { audio, fx, chirpCanvas, reducedMotion }) {
  const group = new THREE.Group();
  group.position.copy(W.G);

  // ── Malla ────────────────────────────────────────────────
  const SIZE = 280;
  const SEG = engine.lowQuality ? 160 : 230;
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
  geo.rotateX(-Math.PI / 2);
  const gridMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uBH1: { value: new THREE.Vector3() },
      uBH2: { value: new THREE.Vector3() },
      uWaveAmp: { value: 0 },
      uPhase: { value: 0 },
      uOmega: { value: OMEGA0 },
      uSep: { value: S0 },
      uRingT: { value: -1 },
      uRingAmp: { value: 0 },
      uAlpha: { value: 0 },
      uColor: { value: new THREE.Color('#6d7590') },
      uHot: { value: new THREE.Color('#c9cbe0') },
    },
    vertexShader: /* glsl */ `
      uniform vec3 uBH1; uniform vec3 uBH2;
      uniform float uWaveAmp; uniform float uPhase; uniform float uOmega; uniform float uSep;
      uniform float uRingT; uniform float uRingAmp;
      varying vec2 vXZ; varying float vH; varying float vR;
      float well(vec2 p, vec3 bh){ vec2 d = p - bh.xy; return bh.z * 0.55 / sqrt(dot(d, d) + 9.0); }
      void main(){
        vec3 p = position;
        float h = -(well(p.xz, uBH1) + well(p.xz, uBH2));
        float r = length(p.xz);
        float th = atan(p.z, p.x);
        // Ones quadrupolars de l'inspiral: dos braços en espiral
        float c = 26.0;
        float spiral = cos(2.0 * (th - uPhase) + 2.0 * uOmega * r / c);
        h += uWaveAmp * spiral * smoothstep(uSep * 0.6, uSep * 1.6, r) / (1.0 + r * 0.03);
        // Ringdown: un front que s'allunya després de la fusió
        if (uRingT >= 0.0) {
          float front = uRingT * 42.0;
          float x = r - front;
          float behind = step(x, 0.0);
          h += uRingAmp * behind * exp(x / 34.0) * sin(x * 0.33) * 2.4 / (1.0 + r * 0.025);
        }
        p.y += h;
        vXZ = p.xz; vH = h; vR = r;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAlpha; uniform vec3 uColor; uniform vec3 uHot;
      varying vec2 vXZ; varying float vH; varying float vR;
      void main(){
        vec2 g = vXZ / 4.0;
        vec2 w = abs(fract(g - 0.5) - 0.5) / fwidth(g);
        float line = 1.0 - min(min(w.x, w.y), 1.0);
        vec2 g2 = vXZ / 20.0;
        vec2 w2 = abs(fract(g2 - 0.5) - 0.5) / fwidth(g2);
        float major = 1.0 - min(min(w2.x, w2.y), 1.0);
        float depth = clamp(-vH / 5.0, 0.0, 1.0);
        vec3 col = mix(uColor, uHot, depth * 0.6 + clamp(abs(vH) * 0.05, 0.0, 0.25));
        float fade = 1.0 - smoothstep(60.0, 138.0, vR);
        float a = (line * 0.22 + major * 0.3) * fade * uAlpha * (0.4 + depth * 0.7);
        gl_FragColor = vec4(col * a, 1.0);
      }
    `,
  });
  const grid = new THREE.Mesh(geo, gridMat);
  grid.frustumCulled = false;
  group.add(grid);

  // ── Forats negres ─────────────────────────────────────────
  function makeBH(r) {
    const g = new THREE.Group();
    const core = new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshBasicMaterial({ color: 0x000000 }));
    g.add(core);
    g.userData.r = r;
    return g;
  }
  const bh1 = makeBH(1.5);
  const bh2 = makeBH(1.32);
  const bhF = makeBH(2.0);
  bhF.visible = false;
  group.add(bh1, bh2, bhF);

  // ── Hulse i Taylor: dues estrelles de neutrons (cap forat negre, cap malla) ──
  const pulsar = createPulsar(engine, { onPulse: () => audio.ping({ pan: 0.35, intensity: 0.12 }) });
  group.add(pulsar.group);

  // ── Estat del moment "fusió" ─────────────────────────────
  const M = { state: 'idle', t: 0, ringT: -1, phase: 0 };
  const shockDur = reducedMotion ? 0 : 1;

  function placeBHs(s, ph) {
    const r1 = (s * M2) / (M1 + M2);
    const r2 = (s * M1) / (M1 + M2);
    const c = Math.cos(ph);
    const sn = Math.sin(ph);
    bh1.position.set(c * r1, 0, sn * r1);
    bh2.position.set(-c * r2, 0, -sn * r2);
    gridMat.uniforms.uBH1.value.set(bh1.position.x, bh1.position.z, M1 * 0.4);
    gridMat.uniforms.uBH2.value.set(bh2.position.x, bh2.position.z, M2 * 0.4);
    // Els forats negres seuen al fons del seu pou
    const depthAt = (x, z) => {
      const w = (bx, bz, m) => (m * 0.55) / Math.sqrt((x - bx) ** 2 + (z - bz) ** 2 + 9);
      return -(w(bh1.position.x, bh1.position.z, M1 * 0.4) + w(bh2.position.x, bh2.position.z, M2 * 0.4));
    };
    bh1.position.y = depthAt(bh1.position.x, bh1.position.z) + 1.2;
    bh2.position.y = depthAt(bh2.position.x, bh2.position.z) + 1.1;
  }

  const projV = new THREE.Vector3();
  function merge() {
    M.state = 'ring';
    M.ringT = 0;
    bh1.visible = bh2.visible = false;
    bhF.visible = true;
    gridMat.uniforms.uBH1.value.set(0, 0, (M1 + M2 - 3) * 0.4);
    gridMat.uniforms.uBH2.value.set(0, 0, 0);
    bhF.position.set(0, -((M1 + M2 - 3) * 0.4 * 0.55) / 3 + 1.4, 0);
    audio.impact({ intensity: 1.2 });
    // Ona de xoc centrada on és el forat negre a la pantalla
    projV.copy(W.G).project(engine.camera);
    fx.flash(reducedMotion ? 0.35 : 1);
    if (shockDur) fx.shock((projV.x + 1) / 2, (projV.y + 1) / 2);
  }

  function play() {
    M.state = 'inspiral';
    M.t = 0;
    M.ringT = -1;
    audio.chirp({ duration: INSPIRAL, f0: 36, f1: 300 });
  }
  function finish() {
    if (M.state === 'ring' || M.state === 'done') return;
    M.state = 'done';
    M.t = INSPIRAL;
    M.ringT = 30;
    bh1.visible = bh2.visible = false;
    bhF.visible = true;
    gridMat.uniforms.uBH1.value.set(0, 0, (M1 + M2 - 3) * 0.4);
    gridMat.uniforms.uBH2.value.set(0, 0, 0);
    bhF.position.set(0, -((M1 + M2 - 3) * 0.4 * 0.55) / 3 + 1.4, 0);
    drawChirp(INSPIRAL + 3);
  }
  function reset() {
    M.state = 'idle';
    M.t = 0;
    M.ringT = -1;
    bh1.visible = bh2.visible = true;
    bhF.visible = false;
    drawChirp(0);
  }

  // ── El senyal, gran i centrat (simulació → dades reals de GWOSC) ──
  const plot = createGwPlot(chirpCanvas);
  function drawChirp(tt) {
    if (tt <= 0) plot.draw({ mode: 'fusio', u: 0, real: 0 });
    else if (tt < INSPIRAL) plot.draw({ mode: 'fusio', u: tt / INSPIRAL, real: 0 });
    else plot.draw({ mode: 'fusio', u: 1, real: Math.min(1, Math.max(0, (tt - INSPIRAL - 0.6) / 1.4)) });
  }
  drawChirp(0);

  // ── LIGO en 3D ───────────────────────────────────────────
  const ligo = createLigo(engine);
  ligo.group.position.sub(W.G); // (el grup del capítol és a W.G)
  group.add(ligo.group);
  // ── GW170817 ─────────────────────────────────────────────
  const kilo = createKilonova(engine, {
    onInici: (d) => audio.chirp({ duration: d, f0: 40, f1: 520 }),
    onXoc: () => audio.impact({ intensity: 0.9 }),
    onGamma: () => { audio.ping({ pan: 0.3, intensity: 1.3 }); fx.flash(reducedMotion ? 0.15 : 0.4); },
  });
  const mites = createMites(engine), cataleg = createCataleg(engine);
  for (const o of [kilo, mites, cataleg]) {
    o.group.position.sub(W.G);
    group.add(o.group);
  }

  // ── Lent gravitacional dels forats negres (ombres, no boles brillants) ──
  const lens = { on: 0, a: { cx: 0.5, cy: 0.5, rS: 0.02 }, b: { cx: 0.5, cy: 0.5, rS: 0.02, on: 0 } };
  const lp = new THREE.Vector3();
  const lu = new THREE.Vector3();
  function project(obj, out, camera) {
    obj.getWorldPosition(lp);
    const r = obj.userData.r * obj.scale.x;
    lu.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(r).add(lp);
    lp.project(camera);
    lu.project(camera);
    out.cx = (lp.x + 1) / 2;
    out.cy = (lp.y + 1) / 2;
    out.rS = (Math.abs(lu.y - lp.y) / 2) * 1.15;
    return lp.z < 1;
  }

  return {
    group,
    moment: { play, finish, reset, get state() { return M.state; }, get seq() { return M.state === 'ring' || M.state === 'done' ? 1 : 0; } },
    plot,
    lens,
    pulsar,
    ligo,
    kilo,
    cataleg,
    get seq() {
      return M.state === 'ring' || M.state === 'done' ? 1 : 0;
    },
    update(t, dt, P, camera) {
      gridMat.uniforms.uAlpha.value = P.grid;
      pulsar.update(t, dt, P, camera);
      const holes = P.grid > 0.02; // sense malla no hi ha forats negres
      bh1.visible = bh2.visible = holes && (M.state === 'idle' || M.state === 'inspiral');
      bhF.visible = holes && (M.state === 'ring' || M.state === 'done');
      ligo.update(t, dt, P, camera);
      kilo.update(t, dt, P, camera);
      mites.update(t, P);
      cataleg.update(t, dt, P);
      // Lents: un forat (després de la fusió) o dos (abans)
      lens.on = 0;
      lens.b.on = 0;
      if (P.grid > 0.05 && camera) {
        if (bhF.visible) {
          if (project(bhF, lens.a, camera)) lens.on = Math.min(1, P.grid);
        } else {
          if (project(bh1, lens.a, camera)) lens.on = Math.min(1, P.grid);
          if (project(bh2, lens.b, camera)) lens.b.on = Math.min(1, P.grid);
        }
      }

      if (M.state === 'idle') {
        engine.rig.sceneTrauma = 0;
        M.phase += OMEGA0 * dt;
        placeBHs(S0, M.phase);
        gridMat.uniforms.uWaveAmp.value = 0.35;
        gridMat.uniforms.uOmega.value = OMEGA0;
        gridMat.uniforms.uSep.value = S0;
        gridMat.uniforms.uPhase.value = M.phase;
      } else if (M.state === 'inspiral') {
        M.t += dt;
        const tt = Math.min(M.t, INSPIRAL);
        const s = lookup(TABLE.sep, tt);
        const ph = M.phase + lookup(TABLE.phase, tt);
        placeBHs(s, ph);
        const omega = OMEGA0 * Math.pow(S0 / s, 1.5);
        gridMat.uniforms.uWaveAmp.value = 0.35 + Math.pow(S0 / s, 0.9) * 0.25;
        gridMat.uniforms.uOmega.value = omega;
        gridMat.uniforms.uSep.value = s;
        gridMat.uniforms.uPhase.value = ph;
        // Trauma creixent al final de l'espiral (el temblor ∝ trauma²: només es nota al final)
        engine.rig.sceneTrauma = Math.pow(tt / INSPIRAL, 3) * 0.75;
        drawChirp(tt);
        if (M.t >= INSPIRAL) {
          engine.rig.sceneTrauma = 1;
          merge();
        }
      } else {
        M.ringT += dt;
        // Després de la fusió el temblor s'apaga en 1,8 s
        engine.rig.sceneTrauma = M.ringT >= 0 && M.ringT < 1.8 ? Math.pow(1 - M.ringT / 1.8, 1.5) : 0;
        gridMat.uniforms.uWaveAmp.value = 0;
        if (M.state === 'ring' && M.ringT < 2.4) drawChirp(INSPIRAL + M.ringT);
      }
      gridMat.uniforms.uRingT.value = M.ringT;
      gridMat.uniforms.uRingAmp.value = M.ringT >= 0 ? Math.exp(-M.ringT * 0.12) : 0;
      bhF.rotation.y += dt;
    },
  };
}

