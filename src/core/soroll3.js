import * as THREE from 'three';
import { SNOISE } from '../scenes/glsl.js';

// ─────────────────────────────────────────────────────────────
//  Gamma baixa: el soroll es llegeix d'una textura en lloc de calcular-lo.
//
//  El soroll simplex val un centenar d'operacions, i hi ha escenes que el demanen desenes de vegades per píxel (el núvol
//  de la kilonova, 80). Aquí es cou UN sol cop un cub de 128³ amb soroll de gradient periòdic i, al costat, la suma de tres octaves (2 bytes per punt: 4 MB) i tots els
//  materials el comparteixen. Mateixa mida de taca i mateixa amplitud que el simplex; el dibuix concret de cada taca és un altre.
// ─────────────────────────────────────────────────────────────
const N = 128, P = 16, K = N / P; // 16 cel·les de període, 8 punts per cel·la
const GUANY = 2; // iguala la desviació típica amb la del simplex

function cou() {
  let s = 20150914;
  const rnd = () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) ^ Math.imul(s ^ (s >>> 13), 3266489917)) >>> 0) / 4294967296;
  const G = new Float32Array(P * P * P * 3);
  for (let i = 0; i < G.length; i += 3) { // direccions uniformes a l'esfera
    s = (s + 0x9e3779b9) | 0;
    const z = rnd() * 2 - 1; s = (s + 0x9e3779b9) | 0;
    const a = rnd() * 6.283185307, r = Math.sqrt(1 - z * z);
    G[i] = r * Math.cos(a); G[i + 1] = r * Math.sin(a); G[i + 2] = z;
  }
  const f = new Float32Array(K), w = new Float32Array(K);
  for (let i = 0; i < K; i++) { const t = (i + 0.5) / K; f[i] = t; w[i] = t * t * t * (t * (t * 6 - 15) + 10); }
  const d = new Uint8Array(N * N * N), g = (x, y, z) => (((z & 15) * P + (y & 15)) * P + (x & 15)) * 3;
  for (let cz = 0; cz < P; cz++) for (let cy = 0; cy < P; cy++) for (let cx = 0; cx < P; cx++) {
    const a = g(cx, cy, cz), b = g(cx + 1, cy, cz), c = g(cx, cy + 1, cz), e = g(cx + 1, cy + 1, cz);
    const a1 = g(cx, cy, cz + 1), b1 = g(cx + 1, cy, cz + 1), c1 = g(cx, cy + 1, cz + 1), e1 = g(cx + 1, cy + 1, cz + 1);
    for (let k = 0; k < K; k++) for (let j = 0; j < K; j++) {
      const z = f[k], y = f[j], wy = w[j], wz = w[k];
      const q = (i) => G[i + 1] * y + G[i + 2] * z, qy = (i) => G[i + 1] * (y - 1) + G[i + 2] * z, qz = (i) => G[i + 1] * y + G[i + 2] * (z - 1), qq = (i) => G[i + 1] * (y - 1) + G[i + 2] * (z - 1);
      const A = q(a), B = q(b), C = qy(c), E = qy(e), A1 = qz(a1), B1 = qz(b1), C1 = qq(c1), E1 = qq(e1);
      let o = ((cz * K + k) * N + cy * K + j) * N + cx * K;
      for (let i = 0; i < K; i++) {
        const x = f[i], X = x - 1, wx = w[i];
        const p0 = A + G[a] * x, p1 = C + G[c] * x, p2 = A1 + G[a1] * x, p3 = C1 + G[c1] * x;
        const r0 = p0 + (B + G[b] * X - p0) * wx, r1 = p1 + (E + G[e] * X - p1) * wx, r2 = p2 + (B1 + G[b1] * X - p2) * wx, r3 = p3 + (E1 + G[e1] * X - p3) * wx;
        const u = r0 + (r1 - r0) * wy, v = r2 + (r3 - r2) * wy;
        d[o++] = Math.max(0, Math.min(255, Math.round(127.5 + 127.5 * GUANY * (u + (v - u) * wz))));
      }
    }
  }
  // G: tres octaves sumades (fbm3). Com que el cub és periòdic, l'octava següent és el mateix cub llegit el doble de ràpid
  const rg = new Uint8Array(N * N * N * 2), M = N - 1;
  for (let z = 0, o = 0; z < N; z++) for (let y = 0; y < N; y++) {
    const f1 = ((2 * z + 37) & M) * N * N + ((2 * y + 11) & M) * N, f2 = ((4 * z + 5) & M) * N * N + ((4 * y + 71) & M) * N;
    for (let x = 0; x < N; x++, o++) {
      rg[o * 2] = d[o];
      rg[o * 2 + 1] = 0.5 * d[o] + 0.25 * d[f1 + ((2 * x + 53) & M)] + 0.125 * d[f2 + ((4 * x + 29) & M)] + 0.125 * 127.5 + 0.5;
    }
  }
  const t = new THREE.Data3DTexture(rg, N, N, N);
  t.format = THREE.RGFormat;
  t.type = THREE.UnsignedByteType;
  t.minFilter = t.magFilter = THREE.LinearFilter;
  t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping;
  t.unpackAlignment = 1;
  t.needsUpdate = true;
  return t;
}

// El cub, girat: així els talls plans (z entera) no ensenyen la quadrícula
const LLEGIT = /* glsl */ `
#define LLEGIT
uniform mediump sampler3D uSoroll3;
vec2 soroll2(vec3 v){
  v = vec3(dot(v, vec3(0.6667, 0.6667, 0.3333)), dot(v, vec3(-0.7071, 0.7071, 0.0)), dot(v, vec3(-0.2357, -0.2357, 0.9428))) + vec3(3.17, 7.53, 1.29);
  return textureLod(uSoroll3, v * ${(1 / P).toFixed(4)}, 0.0).rg * 2.0 - 1.0;
}
float snoise(vec3 v){ return soroll2(v).r; }
float fbm3(vec3 v){ return soroll2(v).g; }
`;

// Canvia el soroll calculat pel llegit a tots els materials de l'arbre que en fan servir
export function sorollLlegit(arrel) {
  const u = { value: null }, vistos = new Set();
  arrel.traverse((o) => {
    for (const m of [].concat(o.material || [])) {
      if (vistos.has(m) || !m.isShaderMaterial) continue;
      vistos.add(m);
      let n = 0;
      for (const k of ['vertexShader', 'fragmentShader']) if (m[k].includes(SNOISE)) { m[k] = m[k].replace(SNOISE, LLEGIT); n++; }
      if (!n) continue;
      u.value ||= cou();
      m.uniforms.uSoroll3 = u;
      m.needsUpdate = true;
    }
  });
  return u.value;
}
