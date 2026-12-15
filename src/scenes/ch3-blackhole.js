import * as THREE from 'three';
import { NOISE, AFMHOT } from './glsl.js';
import { W } from '../core/world.js';

// Capítol 3: Les primeres fotos de forats negres.
export const BH_SHADOW = 2.6;
const R_IN = 4.0;
const R_OUT = 26;

export function createBlackHole(engine) {
  const group = new THREE.Group();

  // ── Disc d'acreció: partícules en òrbita kepleriana ──────
  const N = engine.lowQuality ? 22000 : 44000;
  const aR = new Float32Array(N);
  const aA = new Float32Array(N);
  const aY = new Float32Array(N);
  const aS = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = R_IN + (R_OUT - R_IN) * Math.pow(Math.random(), 1.7);
    aR[i] = r;
    aA[i] = Math.random() * Math.PI * 2;
    // Gruix gaussià que creix cap enfora
    const g = (Math.random() + Math.random() + Math.random() - 1.5) * 0.6;
    aY[i] = g * (0.06 + 0.025 * r);
    aS[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
  geo.setAttribute('aA', new THREE.BufferAttribute(aA, 1));
  geo.setAttribute('aY', new THREE.BufferAttribute(aY, 1));
  geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  const diskMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uClock: { value: 0 }, uPixel: { value: 1 }, uAlpha: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aR; attribute float aA; attribute float aY; attribute float aS;
      uniform float uClock; uniform float uPixel; uniform float uAlpha;
      varying vec3 vCol; varying float vA;
      void main(){
        float w = 9.0 * pow(aR, -1.5);
        float ang = aA + uClock * w;
        // Petites turbulències: grumolls que giren amb el gas
        float clump = 0.6 + 0.4 * sin(ang * 3.0 + aR * 1.7 + aS * 6.0);
        vec3 p = vec3(cos(ang) * aR, aY, sin(ang) * aR);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        // Efecte Doppler: el costat que s'acosta brilla més
        vec3 vel = normalize(mat3(modelMatrix) * vec3(-sin(ang), 0.0, cos(ang)));
        vec3 toCam = normalize(cameraPosition - wp.xyz);
        float beam = pow(1.0 + 0.62 * dot(vel, toCam), 3.0);
        float t = smoothstep(${R_IN.toFixed(1)}, ${R_OUT.toFixed(1)}, aR);
        vec3 hot = vec3(1.0, 0.9, 0.72) * 3.2;
        vec3 mid = vec3(1.0, 0.45, 0.12) * 1.3;
        vec3 cold = vec3(0.4, 0.06, 0.02) * 0.55;
        vCol = mix(mix(hot, mid, smoothstep(0.0, 0.35, t)), cold, smoothstep(0.35, 1.0, t));
        vA = uAlpha * beam * clump * (0.35 + 0.65 * aS);
        gl_PointSize = max((0.55 + aS * 1.3) * uPixel * (90.0 / -mv.z), 0.75 * uPixel);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vCol * a * vA * 0.42, 1.0);
      }
    `,
  });
  const disk = new THREE.Points(geo, diskMat);
  disk.frustumCulled = false;

  // Resplendor difús del disc, sota les partícules
  const hazeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uAlpha; uniform float uTime;
      varying vec2 vP;
      void main(){
        float r = length(vP);
        float a = atan(vP.y, vP.x);
        float t = (r - ${R_IN.toFixed(1)}) / ${(R_OUT - R_IN).toFixed(1)};
        if (t < 0.0 || t > 1.0) discard;
        float n = snoise(vec3(a * 2.0 - uTime * 0.6 / (0.3 + t), r * 0.4, uTime * 0.05));
        float i = pow(1.0 - t, 2.2) * (0.75 + 0.25 * n) * smoothstep(0.0, 0.05, t);
        vec3 col = mix(vec3(1.0, 0.7, 0.35), vec3(0.6, 0.12, 0.03), t) * i;
        gl_FragColor = vec4(col * uAlpha * 0.55, 1.0);
      }
    `,
  });
  const haze = new THREE.Mesh(new THREE.RingGeometry(R_IN, R_OUT, 160, 8), hazeMat);
  haze.rotation.x = -Math.PI / 2;

  const diskGroup = new THREE.Group();
  diskGroup.position.copy(W.B);
  diskGroup.rotation.set(0.04, 0, 0.1);
  diskGroup.add(haze, disk);
  group.add(diskGroup);

  // ── Anells tipus EHT (recreació, no és la foto) ─────────
  function ringMat(kind) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        ${AFMHOT}
        uniform float uAlpha; uniform float uTime;
        varying vec2 vUv;
        float knot(float a, float c, float w){ float d = abs(mod(a - c + 3.14159, 6.28318) - 3.14159); return exp(-d * d / w); }
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = atan(p.y, p.x);
          float ring = exp(-pow((r - 0.5) / 0.14, 2.0));
          ${kind === 'm87'
            ? 'float bright = 0.42 + 0.58 * pow(0.5 + 0.5 * cos(a + 1.75), 1.5);'
            : 'float bright = 0.4 + 0.75 * (knot(a, 0.55, 0.22) + knot(a, 2.75, 0.18) + knot(a, -1.9, 0.25));'}
          float n = snoise(vec3(p * 5.0, uTime * 0.04)) * 0.14 + snoise(vec3(p * 13.0, 3.0)) * 0.06;
          float v = ring * bright * (1.0 + n) + 0.05 * exp(-r * r / 0.12);
          v *= smoothstep(1.0, 0.82, r);
          vec3 col = afmhot(v * 0.95) * 1.05;
          gl_FragColor = vec4(col * uAlpha, 1.0);
        }
      `,
    });
  }
  const m87 = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringMat('m87'));
  const sgra = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringMat('sgra'));
  m87.position.copy(W.R);
  sgra.position.copy(W.R);
  group.add(m87, sgra);

  // ── Estat de la lent per al shader de postprocessat ──────
  const lens = { on: 0, cx: 0.5, cy: 0.5, rS: 0.05 };
  const c0 = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  const up = new THREE.Vector3();
  const ringAnchors = [new THREE.Vector3(), new THREE.Vector3()];
  let clock = 0;

  return {
    group,
    lens,
    ringAnchors,
    update(t, dt, P, camera) {
      clock += dt * (0.6 + P.fall * 2.4);
      diskMat.uniforms.uClock.value = clock;
      diskMat.uniforms.uPixel.value = engine.ratio;
      const dim = P.disk * (1 - 0.78 * P.fall);
      diskMat.uniforms.uAlpha.value = dim;
      hazeMat.uniforms.uAlpha.value = dim;
      hazeMat.uniforms.uTime.value = clock;
      diskGroup.visible = P.disk > 0.001;

      // M87* sol al centre; a la comparació es desplaça i apareix Sgr A*
      const k = P.sgra;
      m87.position.set(W.R.x + 6 * (1 - k) - 9 * k, W.R.y - 2.6 * k, W.R.z);
      sgra.position.set(W.R.x + 9 * k, W.R.y - 2.6 * k, W.R.z);
      m87.scale.setScalar(0.8 - 0.3 * k);
      sgra.scale.setScalar(0.8 - 0.3 * k);
      m87.material.uniforms.uAlpha.value = P.ring;
      sgra.material.uniforms.uAlpha.value = P.ring * k;
      m87.material.uniforms.uTime.value = t;
      sgra.material.uniforms.uTime.value = t;
      m87.visible = P.ring > 0.001;
      sgra.visible = P.ring * k > 0.001;
      // Sota de cada anell: on van les dades de la comparació
      ringAnchors[0].set(m87.position.x, m87.position.y - 9.6 * m87.scale.x, W.R.z);
      ringAnchors[1].set(sgra.position.x, sgra.position.y - 9.6 * sgra.scale.x, W.R.z);

      // Projecció del centre i del radi de l'ombra a la pantalla
      lens.on = 0;
      if (P.lens > 0.001) {
        c0.copy(W.B).project(camera);
        if (c0.z < 1 && c0.z > -1) {
          up.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(BH_SHADOW);
          c1.copy(W.B).add(up).project(camera);
          lens.cx = (c0.x + 1) / 2;
          lens.cy = (c0.y + 1) / 2;
          lens.rS = Math.abs(c1.y - c0.y) / 2;
          lens.on = P.lens;
        }
      }
    },
  };
}
