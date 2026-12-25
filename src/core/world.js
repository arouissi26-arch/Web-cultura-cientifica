import { Vector3 } from 'three';

// Mapa del món: on és cada cosa al llarg del pla seqüència (unitats arbitràries, no a escala).
export const W = {
  EU: new Vector3(0, 0, 0),
  EU_R: 6,
  JUP: new Vector3(-170, 28, -360),
  JUP_R: 84,

  IO: new Vector3(-9.6, 10.3, -22.7), // només a «marees»: entre Europa i Júpiter
  IO_R: 7, // 1.821 km davant dels 1.561 d'Europa

  EN: new Vector3(120, 8, -560),
  EN_R: 2.5,
  SAT: new Vector3(-50, -50, -790),
  SAT_R: 58,
  SAT_EN: new Vector3(281, 64, -1060), // el mateix Saturn, col·locat darrere d'Encèlad (beat «encelad»)
  TI: new Vector3(36, 30, -700),
  TI_R: 9,

  HU: new Vector3(2400, 0, -700), // el terra de Tità, on va baixar la Huygens (1 = 1 metre)

  // Lluny de tot: a l'escena de Clipper només hi ha la Terra (ni Saturn ni Tità al darrere)
  EA: new Vector3(900, 0, -700),
  EA_R: 12,

  G: new Vector3(0, -12, -1650), // malla de l'espai-temps
  LI: new Vector3(1500, 0, -1650), // LIGO, en una sala a part
  EH: new Vector3(-1600, 0, -2650), // la Terra amb els observatoris de l'EHT
  KN: new Vector3(-1500, 0, -1650), // kilonova GW170817
  B: new Vector3(0, 0, -2650),   // forat negre amb disc
  R: new Vector3(0, 0, -3000),   // anells de M87* i Sgr A*
  D: new Vector3(0, 0, -3900),   // camp profund
};

export const at = (base, x, y, z) => [base.x + x, base.y + y, base.z + z];
