import { Vector3 } from 'three';
// Punt del món que surt al lloc (x, y) de la pantalla (−1…1), a la profunditat z de la càmera. Compta amb el desplaçament òptic.
const f = new Vector3();
export function ndc(camera, x, y, z, out) {
  out.set(x, y, 0.5).unproject(camera).sub(camera.position);
  camera.getWorldDirection(f);
  return out.multiplyScalar(z / out.dot(f)).add(camera.position);
}
