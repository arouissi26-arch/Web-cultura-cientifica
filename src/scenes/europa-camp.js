import * as THREE from 'three';
import { createFils } from '../core/fils.js';
import { W } from '../core/world.js';
import { STORY } from '../core/storyboard.js';
import { camQuat } from './planeta.js';

// ─────────────────────────────────────────────────────────────
//  La pista de la Galileo: el camp magnètic de Júpiter va d'un costat a l'altre en passar per Europa (cada 11,2 h)
//  i l'oceà salat, que condueix, hi respon amb un camp propi, en sentit contrari: el dipol induït. La forma de les
//  línies és la d'un dipol; els angles són més grans que els reals.
// ─────────────────────────────────────────────────────────────
export function createCamp(engine) {
  const NJ = engine.lowQuality ? 9 : 13, NL = 12, N = NJ + NL, K = 60, R = W.EU_R;
  const f = createFils(N, K, { gruix: 0.065, flux: 0.8 });
  const g = new THREE.Group();
  g.add(f.mesh);
  g.quaternion.copy(camQuat(new THREE.Vector3(...STORY['europa-tall'].cam.p))); // el pla de les línies és el de la pantalla
  const p = new THREE.Vector3(), e = new THREE.Vector3(), X = new THREE.Vector3(1, 0, 0);
  const st = { group: g };
  st.update = (t, P) => {
    const k = Math.max(0, (P.europaCut - 0.6) / 0.4) * (1 - P.tide);
    g.visible = k > 0.01;
    if (!g.visible) return;
    const s = Math.sin(t * 0.9);
    f.mat.uniforms.uK.value = k;
    f.mat.uniforms.uT.value = t;
    // Júpiter: línies gairebé paral·leles, per darrere d'Europa, que s'inclinen a un costat i a l'altre
    const a = 0.42 * s;
    for (let i = 0; i < NJ; i++) {
      const x = -5 + (i / (NJ - 1)) * 17, z = -7.5 - ((i * 5) % 4);
      for (let j = 0; j < K; j++) {
        const u = (j / (K - 1) - 0.5) * 24;
        f.p.set([x + Math.sin(a) * u, Math.cos(a) * u, z], (i * K + j) * 3);
      }
      f.color[i].set(0.44, 0.36, 0.95, 0.5 * Math.min(1, (x + 6) / 5));
    }
    // L'oceà: el dipol induït, amb l'eix horitzontal i el sentit contrari (r = L·sin²θ). Creix i s'apaga amb el camp de Júpiter
    for (let i = 0; i < NL; i++) {
      const L = R * [1.28, 1.62, 2.1][i % 3], az = Math.floor(i / 3) * (Math.PI / 2) + Math.PI / 4;
      const t0 = Math.asin(Math.sqrt((R * 1.005) / L));
      for (let j = 0; j < K; j++) {
        const th = t0 + (Math.PI - 2 * t0) * (s > 0 ? j / (K - 1) : 1 - j / (K - 1)), r = L * Math.sin(th) ** 2;
        e.set(0, Math.cos(az), Math.sin(az));
        p.copy(X).multiplyScalar(Math.cos(th) * r).addScaledVector(e, Math.sin(th) * r);
        f.p.set([p.x, p.y, p.z], ((NJ + i) * K + j) * 3);
      }
      f.color[NJ + i].set(0.12, 0.78, 1.0, 1.25 * Math.abs(s));
    }
    f.puja();
  };
  return st;
}
