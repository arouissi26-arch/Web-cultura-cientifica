import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ─────────────────────────────────────────────────────────────
//  Europa Clipper, modelada amb codi a partir de fotos reals (PIA26064 i vistes de la JPL): no hi ha cap
//  model de la NASA que es pugui fer servir. 1 unitat = 1 metre. Amb els panells oberts fa 30,5 m.
//  És una recreació: les mides grans són les publicades; els detalls petits, aproximats.
// ─────────────────────────────────────────────────────────────
function celles() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 768;
  const g = c.getContext('2d');
  g.fillStyle = '#0a0d1c';
  g.fillRect(0, 0, 512, 768);
  const nx = 12, ny = 22, w = 512 / nx, h = 768 / ny;
  for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
    const k = ((x * 37 + y * 71) % 17) / 17;
    g.fillStyle = `rgb(${14 + k * 8}, ${20 + k * 10}, ${58 + k * 22})`;
    g.fillRect(x * w + 1.5, y * h + 1.5, w - 3, h - 3);
    g.fillStyle = 'rgba(190,200,225,0.28)';
    g.fillRect(x * w + w / 2 - 0.5, y * h + 2, 1, h - 4);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export function createClipper(engine) {
  const T = engine.taller, mats = T.mats;
  const g = new THREE.Group();
  const plata = mats.manta({ k: 1.1, color: 0xc9ccd2, relleu: 1.25 });
  const daurat = mats.manta({ k: 1.6, color: 0xc98a3a });
  const blanc = mats.pinturaBlanca();
  const gris = mats.alumini({ color: 0xb4b8bd, r: 0.45 });
  const cel = mats.mat({ map: celles(), metalness: 0.55, roughness: 0.28, color: 0xffffff });
  const dors = mats.mat({ color: 0x8b8274, metalness: 0.1, roughness: 0.8 });
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => {
    const o = new THREE.Mesh(geo, m);
    o.position.set(x, y, z);
    o.rotation.set(rx, ry, rz);
    o.castShadow = o.receiveShadow = true;
    g.add(o);
    return o;
  };
  const box = (a, b, c) => new THREE.BoxGeometry(a, b, c, 3, 3, 3);
  const cil = (r0, r1, h, s = 40) => new THREE.CylinderGeometry(r0, r1, h, s, 4);
  // Cos: el mòdul de propulsió (cilindre) amb la volta d'electrònica a dalt, tot embolicat en manta platejada
  add(cil(0.82, 0.82, 2.7, 24), plata);
  add(box(1.75, 1.1, 1.5), plata, 0, 1.55, 0);
  add(box(0.7, 1.7, 0.9), plata, 0.9, -0.1, 0.25);
  add(box(0.6, 1.2, 1.0), plata, -0.95, 0.2, 0.1);
  add(cil(0.86, 0.86, 0.12), gris, 0, -1.4, 0);
  add(cil(0.35, 0.62, 0.5), plata, 0, -1.7, 0);
  // Motors: quatre grups amb toveres petites
  const tov = [];
  for (const [x, z] of [[0.75, 0.75], [-0.75, 0.75], [0.75, -0.75], [-0.75, -0.75]]) {
    add(box(0.42, 0.42, 0.42), daurat, x, -1.15, z);
    for (let i = 0; i < 4; i++) tov.push(new THREE.CylinderGeometry(0.045, 0.085, 0.2, 16, 1, true).translate(x + (i % 2 ? 0.1 : -0.1), -1.48, z + (i < 2 ? 0.1 : -0.1)));
  }
  add(mergeGeometries(tov), mats.mat({ color: 0x9a9184, metalness: 0.9, roughness: 0.4, side: THREE.DoubleSide }));
  // Antena gran de 3 m, de costat: blanca per davant i amb manta fosca per darrere
  const plat = [], cul = [];
  for (let i = 0; i <= 18; i++) { const r = (i / 18) * 1.5; plat.push(new THREE.Vector2(r, 0.24 * r * r)); }
  for (const [r, y] of [[0.42, -0.42], [0.8, -0.3], [1.5, 0.5]]) cul.push(new THREE.Vector2(r, y));
  const ant = new THREE.Group();
  ant.position.set(0, 0.75, 1.35);
  ant.rotation.x = Math.PI / 2;
  g.add(ant);
  const m1 = new THREE.Mesh(new THREE.LatheGeometry(plat, 72), blanc.clone());
  m1.material.side = THREE.DoubleSide;
  const m2 = new THREE.Mesh(new THREE.LatheGeometry(cul, 48), mats.manta({ k: 2, color: 0x83868e, relleu: 0.8 }));
  m2.material.side = THREE.DoubleSide;
  const m3 = new THREE.Mesh(cil(0.09, 0.13, 0.55), blanc);
  m3.position.y = 0.62;
  const m4 = new THREE.Mesh(cil(0.24, 0.24, 0.05), blanc);
  m4.position.y = 0.95;
  const pots = [];
  for (let i = 0; i < 3; i++) { const a = (i * Math.PI * 2) / 3; pots.push(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(Math.cos(a) * 1.0, 0.24, Math.sin(a) * 1.0), new THREE.Vector3(Math.cos(a) * 0.2, 0.95, Math.sin(a) * 0.2)), 1, 0.022, 8)); }
  const m5 = new THREE.Mesh(mergeGeometries(pots), blanc);
  for (const m of [m1, m2, m3, m4, m5]) { m.castShadow = m.receiveShadow = true; ant.add(m); }
  // Instruments a la banda que mirarà Europa
  add(cil(0.17, 0.17, 0.55, 28), blanc, 0.45, 2.3, 0.35);
  add(cil(0.13, 0.13, 0.4, 28), mats.negre(), 0.05, 2.25, 0.5);
  add(box(0.5, 0.35, 0.4), daurat, -0.5, 2.25, 0.2);
  add(box(0.7, 0.06, 0.5), blanc, 0.2, 2.62, -0.35, 0.3);
  // Pèrtiga del magnetòmetre: 8,5 m
  add(cil(0.045, 0.045, 8.5, 12), daurat, 0, 1.2, -4.9, Math.PI / 2);
  for (const z of [-4.5, -6.6, -9.1]) add(box(0.16, 0.16, 0.2), blanc, 0, 1.2, z);
  // Panells solars: dues ales de cinc panells i, a sobre, les antenes del radar
  const PW = 2.72, PH = 4.1;
  for (const s of [-1, 1]) {
    add(cil(0.07, 0.07, 1.7, 14), gris, s * 1.35, -0.2, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 5; i++) {
      const x = s * (2.05 + PW / 2 + i * (PW + 0.07));
      const p = add(new THREE.BoxGeometry(PW, PH, 0.05), [gris, gris, gris, gris, cel, dors], x, -0.2, 0);
      p.receiveShadow = true;
      if (i < 4) for (const y of [-1.4, 1.4]) add(box(0.14, 0.12, 0.1), gris, x + s * (PW / 2 + 0.035), -0.2 + y, -0.02);
    }
    // Radar REASON: dues antenes llargues (HF, 17,6 m) i les curtes (VHF, 2,8 m)
    add(cil(0.035, 0.035, 17.6, 10), gris, s * 7.6, -0.2, -0.35);
    for (const x of [4.9, 10.4]) for (const y of [-1.5, 1.1]) add(cil(0.025, 0.025, 2.8, 8), gris, s * x, y, -0.5, Math.PI / 2);
  }
  return g;
}
