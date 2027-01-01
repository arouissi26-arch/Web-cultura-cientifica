import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { crono } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  Un esclat ràpid de ràdio travessa el gas de l'espai: hi entra blanc (totes les freqüències juntes) i en surt
//  separat. El retard de cada freqüència és el de FRB 20200428 (DM = 332,7), el mateix del gràfic i del so.
//  Colors falsos: blau = 800 MHz, vermell = 400 MHz. Distàncies no a escala.
// ─────────────────────────────────────────────────────────────
export const T_ARRIBA = 1.2; // segon del «moment» en què arriba la freqüència més alta (vegeu ui/moments.js)
const NF = 15, retard = (f) => 4.149e-3 * 332.7 * (1 / (f * f) - 1 / 0.64);
const X0 = -4.2, X1 = 4.6, XD = 13.6, XS = -15, TE = 1.05, TC = 0.85, VOLTA = 13.5;

export function createFrb(engine) {
  const g = new THREE.Group();
  g.position.copy(W.FR);
  const uT = { value: 0 }, uK = { value: 0 }, uX = { value: new Float32Array(NF) }, uD = { value: new Float32Array(NF) };
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uT, uK, uX, uD },
    defines: { NF, OCT: engine.lowQuality ? 3 : 5 },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uT; uniform float uK; uniform float uX[NF]; uniform float uD[NF]; varying vec2 vP;
      vec3 fals(float x){ return x < 0.5 ? mix(vec3(0.10, 0.26, 1.0), vec3(0.20, 0.90, 0.30), x * 2.0) : mix(mix(vec3(0.20, 0.90, 0.30), vec3(1.0, 0.62, 0.05), min(x * 4.0 - 2.0, 1.0)), vec3(1.0, 0.05, 0.03), max(x * 4.0 - 3.0, 0.0)); }

#ifdef LLEGIT
      float fb(vec3 p){ return fbm3(p); }
#else
      float fb(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < OCT; i++) { s += a * snoise(p); p = p * 2.03 + 7.1; a *= 0.5; } return s; }
#endif
      void main(){
        // Núvol de gas (plasma), enorme i finíssim
        vec2 q = vec2((vP.x - 0.2) / 5.6, vP.y / 2.35);
        float w = fb(vec3(vP * 0.28, uT * 0.02));
        float n = fb(vec3(vP * 0.42 + w * 0.9, uT * 0.03 + 4.0));
        float dens = smoothstep(1.0, 0.15, length(q) + 0.34 * n) * (0.45 + 0.75 * smoothstep(-0.3, 0.7, n + 0.5 * w));
        float llum = 0.5 + 0.5 * fb(vec3(vP * 0.42 + vec2(0.35, 0.35) + w * 0.9, uT * 0.03 + 4.0)) - 0.35 * n;
        vec3 c = mix(vec3(0.10, 0.05, 0.16), vec3(0.36, 0.17, 0.24), llum) * dens * 0.62;
        // Un front per a cada freqüència: discos vistos de biaix
        for (int i = 0; i < NF; i++) {
          vec2 d = vec2((vP.x - uX[i]) * 1.0 - vP.y * 0.10, vP.y);
          float x = float(i) / float(NF - 1);
          float r = length(vec2(d.x / 0.30, d.y / 1.35));
          float vora = exp(-pow((r - 0.86) * 7.0, 2.0)) * 0.55, cos_ = smoothstep(1.0, 0.0, r) * 0.42;
          float halo = exp(-dot(d * vec2(1.7, 0.8), d * vec2(1.7, 0.8))) * 0.10;
          c += fals(x) * (vora + cos_ + halo) * uD[i] * 0.62 * (1.0 + dens * 0.8);
        }
        gl_FragColor = vec4(c * uK * smoothstep(3.4, 2.6, abs(vP.y)), 1.0);
      }`,
  });
  const pla = new THREE.Mesh(new THREE.PlaneGeometry(32, 6.8), mat);
  pla.position.y = -4.35;
  g.add(pla);
  const rel = crono(engine);
  const st = { group: g, anchors: [new THREE.Vector3(W.FR.x + 0.2, W.FR.y - 6.55, W.FR.z)] };
  st.update = (t, dt, P) => {
    g.visible = P.frb > 0.01;
    let s = rel.pas(dt, P.frb > 0.98);
    if (!g.visible) return;
    s = s >= 60 ? 5.4 : s % VOLTA; // el pols torna a passar mentre s'explica
    uT.value = t;
    uK.value = Math.min(1, P.frb * 2);
    const s0 = T_ARRIBA - TE - TC - (XD - X1) / 13; // surt de la font una mica després d'arribar al beat
    for (let i = 0; i < NF; i++) {
      const f = 0.8 - (0.4 * i) / (NF - 1), d = retard(f), a = s - Math.max(s0, 0);
      let x;
      if (a < TE) x = XS + ((X0 - XS) * a) / TE;
      else if (a < TE + TC + d) x = X0 + ((X1 - X0) * (a - TE)) / (TC + d); // dins del gas, les baixes van més a poc a poc
      else x = X1 + 13 * (a - TE - TC - d);
      uX.value[i] = x;
      uD.value[i] = a < 0 || x > 17 ? 0 : 1;
    }
  };
  return st;
}
