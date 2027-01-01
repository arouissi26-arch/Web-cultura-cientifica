import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';

// ─────────────────────────────────────────────────────────────
//  Dues vegades que es van anunciar ones gravitacionals i no ho eren: el cilindre d'alumini de Joseph Weber
//  (uns 2 m de llarg i 1 de diàmetre, penjat d'un cable, amb cristalls piezoelèctrics al voltant de la cintura)
//  i, al fons, la pols de la galàxia que va enganyar BICEP2. Recreació a partir de les descripcions publicades.
// ─────────────────────────────────────────────────────────────
export function createMites(engine) {
  const T = engine.taller, g = new THREE.Group();
  g.position.copy(W.MT);
  const env = T.entorn('sala', { sala: true, base: 0x0b0d10 });
  const M = (o) => { const m = T.mats.mat(o); m.envMap = env; return m; };
  const ratlles = document.createElement('canvas'); // marques del torn: anells finíssims
  ratlles.width = 1024;
  ratlles.height = 8;
  const c = ratlles.getContext('2d');
  for (let x = 0; x < 1024; x++) { const v = 118 + ((x * 7919) % 53) + ((x * 104729) % 37); c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(x, 0, 1, 8); }
  const rt = new THREE.CanvasTexture(ratlles);
  rt.anisotropy = 8;
  rt.rotation = Math.PI / 2;
  const alu = M({ color: 0xc3c7cb, metalness: 0.95, roughness: 0.52, roughnessMap: rt });
  const acer = M({ color: 0x5b6168, metalness: 0.9, roughness: 0.45 });
  const pint = M({ color: 0x39424c, metalness: 0.2, roughness: 0.6 });
  const mesh = (geo, m, x, y, z, o = g) => { const k = new THREE.Mesh(geo, m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; o.add(k); return k; };
  const barra = new THREE.Group();
  g.add(barra);
  // Perfil tornejat, amb els cantells matats
  const pr = [[0, -1], [0.46, -1], [0.5, -0.96], [0.5, 0.96], [0.46, 1], [0, 1]].map(([r, y]) => new THREE.Vector2(r, y));
  mesh(new THREE.LatheGeometry(pr, 96).rotateZ(Math.PI / 2), alu, 0, 0, 0, barra);
  // Cristalls piezoelèctrics enganxats a la cintura, amb els cables
  const piezo = M({ color: 0xe8dcc0, metalness: 0, roughness: 0.5 }), fil = M({ color: 0xb23a22, metalness: 0, roughness: 0.6 });
  for (let i = 0; i < 9; i++) {
    const a = -0.9 + i * 0.3;
    for (const x of [-0.16, 0.16]) {
      const k = mesh(new RoundedBoxGeometry(0.17, 0.035, 0.1, 2, 0.01), piezo, x, Math.cos(a) * 0.515, Math.sin(a) * 0.515, barra);
      k.rotation.x = a;
    }
    if (i < 8) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 0.5, 1].map((u) => { const b = a + u * 0.3, r = 0.53 + 0.05 * Math.sin(u * Math.PI); return new THREE.Vector3(0.16, Math.cos(b) * r, Math.sin(b) * r); })), 12, 0.007, 6), fil, 0, 0, 0, barra);
  }
  // Cable d'acer que l'abraça i el penja d'una biga
  mesh(new THREE.TorusGeometry(0.512, 0.012, 8, 64, Math.PI).rotateZ(Math.PI).rotateY(Math.PI / 2), acer, 0, 0, 0, barra);
  for (const z of [-0.512, 0.512]) mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.35, 8), acer, 0, 0.675, z, barra);
  mesh(new RoundedBoxGeometry(0.34, 0.2, 1.5, 3, 0.02), pint, 0, 1.42, 0);
  mesh(new RoundedBoxGeometry(3.1, 0.18, 0.24, 3, 0.02), pint, 0, 1.6, 0);
  for (const x of [-1.45, 1.45]) {
    for (const z of [-0.62, 0.62]) { const p = mesh(new RoundedBoxGeometry(0.12, 2.72, 0.12, 2, 0.015), pint, x, 0.2, z); p.rotation.x = z > 0 ? -0.2 : 0.2; }
    mesh(new RoundedBoxGeometry(0.14, 0.1, 1.9, 2, 0.02), pint, x, -1.12, 0);
  }

  // Pols de la galàxia: filaments freds, alineats amb el camp magnètic, il·luminats per darrere per les estrelles
  const polsM = new THREE.ShaderMaterial({
    depthWrite: false, transparent: true, uniforms: { uT: { value: 0 }, uK: { value: 0 } },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uT; uniform float uK; varying vec2 vQ;

#ifdef LLEGIT
      float f(vec2 p){ return fbm3(vec3(p, uT * 0.006)) * 1.03 + 0.14 * fbm3(vec3(mat2(6.4, 4.8, -4.8, 6.4) * p, uT * 0.006 + 3.0)); }
#else
      float f(vec2 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 6; i++) { s += a * snoise(vec3(p, uT * 0.006 + float(i))); p = mat2(1.6, 1.2, -1.2, 1.6) * p; a *= 0.52; } return s; }
#endif
      void main(){
        vec2 p = vec2(vQ.x * 2.4, vQ.y * 1.35);
        vec2 q = p * vec2(0.75, 1.7) * mat2(0.92, 0.38, -0.38, 0.92);     // estirats en una direcció
        float w = f(q * 0.9 + 3.0);
        float d = f(q * 1.1 + vec2(w * 1.3, w * 0.7));
        float fil = pow(1.0 - abs(d), 4.0);
        float dens = smoothstep(-0.35, 0.75, d + 0.35 * w);
        vec3 c = mix(vec3(0.030, 0.016, 0.012), vec3(0.34, 0.15, 0.065), dens) * (0.35 + 0.9 * fil);
        c += vec3(0.85, 0.42, 0.18) * pow(fil, 5.0) * dens * 0.22;
        float e = smoothstep(1.0, 0.35, abs(vQ.y)) * smoothstep(1.0, 0.6, abs(vQ.x)) * smoothstep(-0.75, 0.25, vQ.x);
        gl_FragColor = vec4(c * e * uK, e * uK);
      }`,
  });
  const pols = new THREE.Mesh(new THREE.PlaneGeometry(26, 14.6), polsM);
  pols.position.set(2, 0.5, -9);
  g.add(pols);
  const KEY = new THREE.Vector3(-0.55, 0.75, 0.6).normalize(), FILL = new THREE.Vector3(0.9, 0.2, -0.35).normalize();
  return {
    group: g,
    update(t, P) {
      g.visible = P.mites > 0.01;
      if (!g.visible) return;
      polsM.uniforms.uT.value = t;
      polsM.uniforms.uK.value = P.mites;
      barra.rotation.y = Math.sin(t * 0.35) * 0.02; // penja, gairebé quieta
      T.llums.posa(W.MT, 2.4, KEY, { k: 3.2 * P.mites, fill: FILL, fk: 1.4 * P.mites, fcolor: 0xffa060 });
    },
  };
}
