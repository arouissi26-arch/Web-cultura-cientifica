import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { VEU } from './planeta.js';
import { W } from '../core/world.js';
import { createFils } from '../core/fils.js';
import { crono, sat, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  Magnetar: el camp magnètic es va retorçant, l'escorça no ho aguanta i s'esquerda, i l'energia surt de cop.
//  És el model més acceptat dels esclats (Thompson i Duncan); la durada real és de mil·lisegons.
// ─────────────────────────────────────────────────────────────
const R = 2.6, NL = 22, PAS = 56, CICLE = 11, TX = 5.2;
export function createMagnetar(engine, hooks, reducedMotion) {
  const g = new THREE.Group();
  g.position.copy(W.MG);
  const eix = new THREE.Group();
  eix.rotation.set(0.25, 0, -0.32);
  g.add(eix);
  const u = { uT: { value: 0 }, uX: { value: 0 }, uE: { value: 0 }, uK: { value: 1 } };
  const estel = new THREE.Mesh(new THREE.SphereGeometry(R, 96, 64), new THREE.ShaderMaterial({
    uniforms: u,
    vertexShader: 'varying vec3 vP; varying vec3 vN; varying vec3 vV; void main(){ vP = normalize(position); vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }',
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${VEU}
      uniform float uT; uniform float uX; uniform float uE; uniform float uK; varying vec3 vP; varying vec3 vN; varying vec3 vV;
      vec3 h3(vec3 p){ p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return fract(sin(p) * 43758.5453); }
      float esquerda(vec3 p){ // distància a la vora de les plaques (Voronoi)
        vec3 n = floor(p), f = fract(p); float a = 8.0, b = 8.0;
        for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) { vec3 o = vec3(float(x), float(y), float(z)); vec3 r = o + h3(n + o) - f; float d = dot(r, r); if (d < a) { b = a; a = d; } else if (d < b) b = d; }
        return sqrt(b) - sqrt(a);
      }
      void main(){
        float mu = max(dot(normalize(vN), normalize(vV)), 0.0);

#ifdef LLEGIT
        float n = fbm3(vP * 3.4) * 1.14;
#else
        float n = snoise(vP * 3.0) * 0.5 + snoise(vP * 7.0) * 0.3 + snoise(vP * 17.0) * 0.2;
#endif
        vec3 c = mix(vec3(0.20, 0.25, 0.36), vec3(0.58, 0.70, 0.92), 0.5 + 0.5 * n) * (0.16 + 0.84 * pow(mu, 0.7));
        c += vec3(0.45, 0.62, 1.0) * pow(1.0 - mu, 3.0) * 0.45;
        float pol = pow(abs(vP.y), 6.0); c += vec3(0.75, 0.85, 1.0) * pol * 0.35;
        vec3 foc = normalize(vec3(-0.1, 0.35, 0.93));
        float ang = acos(clamp(dot(vP, foc), -1.0, 1.0)) + 0.13 * n;
        float e = esquerda(vP * 2.5 + 0.12 * vec3(snoise(vP * 9.0), snoise(vP * 9.0 + 5.0), snoise(vP * 9.0 + 9.0)));
        float zona = smoothstep(uX * 1.35, uX * 1.35 - 0.25, ang) * step(0.001, uX);
        float l = smoothstep(0.10, 0.03, e) * zona, h = exp(-e * 6.0) * zona;
        c *= 1.0 - 0.5 * zona * smoothstep(0.16, 0.05, e);
        c += (vec3(1.0, 0.93, 0.80) * l * 2.2 + vec3(1.0, 0.42, 0.12) * h * 0.8) * uE;
        gl_FragColor = vec4(veu(min(c, vec3(0.94))) * uK, 1.0);
      }`,
  }));
  eix.add(estel);
  const fils = createFils(NL, PAS, { gruix: 0.07, flux: 0.9 });
  eix.add(fils.mesh);
  const lin = Array.from({ length: NL }, (_, i) => ({ f: (i % 11) * ((Math.PI * 2) / 11) + (i > 10 ? 0.28 : 0), L: i > 10 ? 7.2 : 4.9 }));
  // Esclat: nucli que s'encén i closca que s'allunya
  const esclat = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uB: { value: 0 }, uR: { value: 0 } },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy * 60.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += vQ; gl_Position = projectionMatrix * c; }',
    fragmentShader: `uniform float uB; uniform float uR; varying vec2 vQ; void main(){ float r = length(vQ); vec2 q = vQ - vec2(0.55, 1.15);
      float n = exp(-dot(q, q) * 0.28) * 0.9 + exp(-dot(q, q) * 2.2) * 1.4; float c = exp(-pow((r - uR) / (0.12 + uR * 0.03), 2.0)) + 0.25 * smoothstep(uR * 0.55, uR, r) * step(r, uR);
      gl_FragColor = vec4(vec3(1.0, 0.88, 0.76) * n * uB + vec3(1.0, 0.55, 0.5) * c * uB * 0.42, 1.0); }`,
  }));
  esclat.frustumCulled = false;
  esclat.renderOrder = 5;
  g.add(esclat);
  const rel = crono(engine);
  let sonat = -1;
  const st = { group: g };
  st.update = (t, dt, P) => {
    g.visible = P.mag > 0.01;
    let s = rel.pas(dt, P.mag > 0.98);
    if (!g.visible) { sonat = -1; return; }
    const volta = Math.floor(s / CICLE);
    s = s >= 60 ? TX + 0.35 : s % CICLE;
    if (!engine.quiet && s > TX && s < TX + 0.4 && sonat !== volta) { sonat = volta; hooks.onEsclat?.(); }
    const tors = 1.15 * (suau(0, TX, s) - 0.85 * suau(TX, TX + 1.1, s));
    const x = s - TX;
    u.uT.value = t;
    u.uK.value = P.mag;
    u.uX.value = suau(TX - 1.7, TX + 0.25, s);
    u.uE.value = s < TX ? suau(TX - 1.7, TX, s) * 0.8 : 0.8 + 0.6 * Math.exp(-x * 2) - 1.0 * suau(1.2, 5, x);
    esclat.material.uniforms.uB.value = x > 0 ? sat(x / 0.12) * Math.exp(-x / 0.75) * (reducedMotion ? 0.45 : 1) * P.mag : 0;
    esclat.material.uniforms.uR.value = R + Math.max(x, 0) * 9;
    esclat.visible = esclat.material.uniforms.uB.value > 0.002;
    eix.rotation.y = 0.28 * Math.sin(t * 0.22);
    fils.mat.uniforms.uK.value = P.mag * 0.55;
    fils.mat.uniforms.uT.value = t;
    for (let i = 0; i < NL; i++) {
      const { f, L } = lin[i], th0 = Math.asin(Math.sqrt(R / L));
      for (let k = 0; k < PAS; k++) {
        const th = th0 + ((Math.PI - 2 * th0) * k) / (PAS - 1), r = L * Math.sin(th) ** 2;
        const fi = f + tors * (Math.cos(th) / Math.cos(th0)) * 0.9; // la torsió: un peu gira respecte de l'altre
        const o = (i * PAS + k) * 3, inf = 1 + 0.06 * tors * Math.sin(th) ** 2;
        fils.p[o] = r * inf * Math.sin(th) * Math.cos(fi);
        fils.p[o + 1] = r * inf * Math.cos(th);
        fils.p[o + 2] = r * inf * Math.sin(th) * Math.sin(fi);
      }
      const c = suau(0.3, 1.15, tors);
      fils.color[i].set(0.35 + 0.65 * c, 0.6 - 0.05 * c, 1 - 0.45 * c, i > 10 ? 0.55 : 1);
    }
    fils.puja();
  };
  return st;
}
