import * as THREE from 'three';
import { W } from '../core/world.js';
import { crono, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  La Voyager 1 gira cap a casa i dispara. Després, la foto de debò (ui/moments.js). Model de la NASA.
// ─────────────────────────────────────────────────────────────
export const DISPAR = 3.9; // segons des que s'arriba al beat
export function createVoyager(engine) {
  const T = engine.taller, g = new THREE.Group(), nau = new THREE.Group(), v = T.m.voyager;
  g.position.copy(W.VY);
  g.add(nau);
  nau.add(v);
  T.ambient(v, T.entorn('buit', { sun: new THREE.Vector3(-0.8, 0.35, 0.5).normalize(), base: 0x0a0b10 }), 1);
  // El cos i l'antena (no els pals llargs) han de quedar al centre
  v.updateMatrixWorld(true);
  const b = new THREE.Box3().setFromObject(v), R = b.getSize(new THREE.Vector3()).length() / 2;
  v.scale.multiplyScalar(6.2 / R);
  const rel = crono(engine), KEY = new THREE.Vector3(-0.45, 0.45, 0.8).normalize(), FILL = new THREE.Vector3(0.6, -0.2, 0.6).normalize();
  const st = { group: g, foto: () => false };
  st.update = (t, dt, P) => {
    g.visible = P.voy > 0.01 && engine.quiet !== true;
    const s = rel.pas(dt, P.voy > 0.98);
    if (!g.visible) return;
    nau.visible = !(s > DISPAR + 0.55 || st.foto()); // després del tret, la foto
    const k = suau(0.2, DISPAR - 0.3, s);
    nau.rotation.set(0.25 - 0.1 * k, -2.0 + 1.75 * k, 0.12);
    T.llums.posa(W.VY, 6.5, KEY, { k: 6 * P.voy, fill: FILL, fk: 0.35 * P.voy });
  };
  return st;
}
