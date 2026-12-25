import * as THREE from 'three';
import { W } from '../core/world.js';
import { STORY } from '../core/storyboard.js';
import { crono } from '../core/crono.js';
import { camQuat } from './planeta.js';

// ─────────────────────────────────────────────────────────────
//  Cassini travessa els dolls d'Encèlad (model de la NASA, no a escala).
//  Els grans de gel que troba pel camí s'encenen quan la toquen: aigua, sals, orgànics i fosfats.
// ─────────────────────────────────────────────────────────────
const TOCS = [4.6, 6.8, 9.0, 11.6]; // segons des que s'arriba al beat: quan s'encén cada substància

export function createCassini(engine, SOL, onGra) {
  const T = engine.taller;
  const group = new THREE.Group(); // coordenades de càmera del beat «gueisers»: x dreta, y amunt, −z endavant
  const off = new THREE.Vector3(...STORY.gueisers.cam.p).sub(W.EN);
  group.position.set(...STORY.gueisers.cam.p);
  group.quaternion.copy(camQuat(new THREE.Vector3(...STORY.gueisers.cam.p).sub(new THREE.Vector3(...STORY.gueisers.cam.l))));
  const inv = group.quaternion.clone().invert();
  const solL = SOL.clone().applyQuaternion(inv);

  const nau = new THREE.Group();
  const cos = T.m.cassini;
  const ESC = 0.155;
  cos.scale.setScalar(ESC);
  cos.position.set(0, 0.35 * ESC, 0);
  nau.add(cos);
  group.add(nau);
  // Encèlad, blanquíssima, fa de reflector des de dalt
  const cap = off.clone().negate().normalize();
  T.ambient(cos, T.entorn('encelad', { sun: SOL, cos: cap.clone().add(new THREE.Vector3(0, 0.7, 0)).normalize(), cosColor: 0xc9d6e6, cosK: 0.9, cosR: 0.75, base: 0x030407 }), 1.15);

  // ── Grans de gel ──────────────────────────────────────────
  const N = engine.lowQuality ? 260 : 700;
  const seed = new Float32Array(N * 4);
  for (let i = 0; i < N * 4; i++) seed[i] = Math.random();
  const gG = new THREE.InstancedBufferGeometry();
  gG.setAttribute('position', new THREE.BufferAttribute(new Float32Array([0, -1, 0, 0, 1, 0, 1, 1, 0, 1, -1, 0]), 3));
  gG.setIndex([0, 2, 1, 0, 3, 2]);
  gG.setAttribute('aS', new THREE.InstancedBufferAttribute(seed, 4));
  gG.instanceCount = N;
  // Direcció dels grans vista des de la nau: surten d'Encèlad cap avall i la nau els ve de cara
  const VEL = new THREE.Vector3(0.62, -0.72, 0.3).normalize();
  const gM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uT: { value: 0 }, uK: { value: 0 }, uV: { value: VEL }, uC: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      attribute vec4 aS; uniform float uT; uniform vec3 uV; uniform vec3 uC;
      varying vec2 vQ; varying float vA;
      void main(){
        float a = fract(aS.w + uT * (0.10 + 0.05 * aS.z));
        vec3 l = (aS.xyz - 0.5) * vec3(5.4, 5.0, 3.2);
        l -= uV * dot(l, uV);                    // repartits en un feix al voltant de la nau
        vec3 p = uC + l + uV * (a * 8.0 - 4.0);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        vec3 d = normalize(mat3(modelViewMatrix) * uV);
        vec3 s = normalize(cross(d, normalize(mv.xyz)));
        float g = 0.0016 + 0.0032 * aS.x * aS.x;
        mv.xyz += d * position.x * (0.02 + 0.07 * aS.y) + s * position.y * g;
        vQ = position.xy;
        vA = smoothstep(0.0, 0.15, a) * smoothstep(1.0, 0.8, a) * (0.25 + 0.75 * aS.y) * exp(-dot(l, l) * 0.8);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; varying vec2 vQ; varying float vA;
      void main(){ float c = max(1.0 - vQ.y * vQ.y, 0.0) * smoothstep(0.0, 1.0, vQ.x); gl_FragColor = vec4(vec3(0.82, 0.91, 1.0) * c * vA * uK * 0.9, 1.0); }`,
  });
  const grans = new THREE.Mesh(gG, gM);
  grans.frustumCulled = false;
  group.add(grans);

  // Punt on toquen: una espurna petita i curta al detector de pols
  const spM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: { value: 0 } },
    vertexShader: `varying vec2 vQ; void main(){ vQ = uv * 2.0 - 1.0; vec4 m = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); m.xy += position.xy; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4(vec3(1.0, 0.93, 0.8) * (exp(-r * r * 60.0) * 2.0 + exp(-r * r * 9.0) * 0.35) * smoothstep(1.0, 0.7, r) * uK, 1.0); }`,
  });
  const espurna = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), spM);
  espurna.position.set(-1.35 * ESC, -1.55 * ESC, 1.0 * ESC);
  espurna.frustumCulled = false;
  nau.add(espurna);

  const A = new THREE.Vector3(4.6, 1.0, -13.5); // entra per darrere, a la dreta, petita
  const M = new THREE.Vector3(1.3, -1.25, -8.6);
  const B = new THREE.Vector3(-0.05, -1.02, -5.7); // i s'acosta fins a primer terme
  const cv = new THREE.QuadraticBezierCurve3(A, M, B);
  const centre = new THREE.Vector3(), eix = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), gir = new THREE.Quaternion();
  // La llum que torna Encèlad, des de dalt i una mica des de la càmera
  const vist = cap.clone().multiplyScalar(0.7).add(new THREE.Vector3(-0.15, 0.75, 0.75).applyQuaternion(group.quaternion)).normalize();
  const GIR = 2.1; // el braç i la manta daurada, cap a la llum
  const rel = crono(engine);
  const api = {
    group, cos, nau, n: 4, solL,
    update(t, dt, P) {
      const on = P.geyser > 0.02 && P.enSud > 0.5 && P.dim < 0.5;
      group.visible = on;
      const seg = rel.pas(dt, on);
      if (!on) { api.n = 4; return; }
      const c = Math.max(0, seg - 1.2);
      const u = 1 - Math.pow(1 - Math.min(c / 8.5, 1), 2.4);
      cv.getPoint(u, nau.position);
      nau.position.x -= Math.min(30, Math.max(0, c - 7)) * 0.0022; // segueix avançant, gairebé quieta
      // L'antena mira cap al Sol (i cap a la Terra, que des de Saturn queda gairebé al mateix lloc)
      eix.set(0.85 - (1 - u) * 0.3, -0.12, 0.5 + (1 - u) * 0.2).normalize();
      nau.quaternion.setFromUnitVectors(Y, eix).multiply(gir.setFromAxisAngle(Y, GIR + (1 - u) * 0.5 + Math.sin(t * 0.11) * 0.02));
      const n = TOCS.filter((x) => seg >= x).length;
      if (n > api.n && !engine.quiet) onGra?.(n);
      api.n = n;
      const ult = TOCS[n - 1] ?? -9;
      spM.uniforms.uK.value = Math.exp(-Math.max(0, seg - ult) * 2.2) + 0.16 * Math.pow(Math.max(0, Math.sin(seg * 7.3) * Math.sin(seg * 3.1)), 6);
      gM.uniforms.uT.value = t;
      gM.uniforms.uK.value = Math.min(1, c / 3) * P.geyser;
      gM.uniforms.uC.value.copy(nau.position);
      nau.getWorldPosition(centre);
      T.llums.posa(centre, 2.0, SOL, { k: 8, color: 0xfff3e2, fill: vist, fk: 1.3, fcolor: 0xbfd0e4 });
    },
  };
  return api;
}
