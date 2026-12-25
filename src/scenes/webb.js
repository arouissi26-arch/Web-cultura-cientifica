import * as THREE from 'three';
import { W } from '../core/world.js';
import { crono, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  El Webb es desplega (para-sol i ales del mirall) i li arriba una llum que va sortir blava i que l'espai ha anat
//  estirant pel camí fins a l'infraroig. Model de la NASA, separat per peces aquí. Desplegament esquemàtic: el real
//  va durar dues setmanes. L'ona no és a escala.
// ─────────────────────────────────────────────────────────────
// Separa una malla en peces soltes (triangles que es toquen) i les reparteix en grups segons la caixa de cadascuna
function peces(mesh, arrel, tria) {
  const geo = mesh.geometry, P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, I = geo.index;
  const M = new THREE.Matrix4().copy(arrel.matrixWorld).invert().multiply(mesh.matrixWorld), NM = new THREE.Matrix3().getNormalMatrix(M);
  const v = new THREE.Vector3(), n = P.count, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), clau = new Map(), id = new Int32Array(n);
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(P, i).applyMatrix4(M).toArray(pos, i * 3);
    const k = `${Math.round(v.x * 500)},${Math.round(v.y * 500)},${Math.round(v.z * 500)}`;
    if (!clau.has(k)) clau.set(k, clau.size);
    id[i] = clau.get(k);
    if (N) v.fromBufferAttribute(N, i).applyMatrix3(NM).normalize().toArray(nor, i * 3);
  }
  const p = Int32Array.from({ length: clau.size }, (_, i) => i);
  const f = (x) => { while (p[x] !== x) x = p[x] = p[p[x]]; return x; };
  for (let i = 0; i < I.count; i += 3) { const a = f(id[I.getX(i)]); p[f(id[I.getX(i + 1)])] = a; p[f(id[I.getX(i + 2)])] = f(a); }
  const caixa = new Map();
  for (let i = 0; i < I.count; i++) {
    const r = f(id[I.getX(i)]), o = I.getX(i) * 3;
    if (!caixa.has(r)) caixa.set(r, new THREE.Box3());
    caixa.get(r).expandByPoint(v.set(pos[o], pos[o + 1], pos[o + 2]));
  }
  const grups = {};
  for (let i = 0; i < I.count; i += 3) (grups[tria(caixa.get(f(id[I.getX(i)])))] ??= []).push(I.getX(i), I.getX(i + 1), I.getX(i + 2));
  return Object.entries(grups).map(([nom, ix]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    if (N) g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    if (U) g.setAttribute('uv', U);
    g.setIndex(ix);
    const m = new THREE.Mesh(g, mesh.material);
    m.castShadow = m.receiveShadow = true;
    return [nom, m];
  });
}
const FX = 1.62, FZ = 1.45; // frontissa de les ales del mirall

export function createWebb(engine) {
  const T = engine.taller, g = new THREE.Group();
  g.position.copy(W.WB);
  const nau = new THREE.Group(), part = {};
  g.add(nau);
  for (const n of ['cos', 'dreta', 'esquerra', 'sol', 'marc']) nau.add((part[n] = new THREE.Group()));
  part.dreta.position.set(FX, 0, FZ);
  part.esquerra.position.set(-FX, 0, FZ);
  const font = T.m.webb, veles = [];
  // Materials propis: a l'or s'hi reflecteix una llum càlida i ampla, com en les fotos del mirall
  const env = T.entorn('mirall', { sun: new THREE.Vector3(-0.5, 0.35, 0.85).normalize(), cos: new THREE.Vector3(-0.92, 0.06, 0.34).normalize(), cosColor: 0xfff2dc, cosK: 0.95, cosR: 0.62, base: 0x15171f }), propis = new Map();
  const meu = (m) => propis.get(m) || propis.set(m, Object.assign(m.clone(), { envMap: env, envMapIntensity: 1.25 })).get(m);
  font.updateMatrixWorld(true);
  font.traverse((o) => {
    if (!o.isMesh) return;
    const nom = o.userData.nom;
    if (/^vela/.test(nom)) {
      const [[, m]] = peces(o, font, () => 'x');
      veles.push([+nom.slice(4) - 3, m]);
      part.sol.add(m);
      m.material = meu(m.material);
      return;
    }
    for (const [on, m] of peces(o, font, (b) => {
      const c = (b.min.x + b.max.x) / 2;
      if (b.min.y > 0.2 && b.min.z > 0.9 && b.max.z < 2.3 && Math.abs(c) > 1.45) return c > 0 ? 'dreta' : 'esquerra';
      if (b.max.x > 2.9 && b.min.x < -2.9 && b.min.y > 0) return 'marc';
      if (Math.max(b.max.x, -b.min.x) > 2.9) return 'sol';
      return 'cos';
    })) {
      part[on].add(m);
      m.material = meu(m.material);
      if (on === 'dreta' || on === 'esquerra') m.position.set(on === 'dreta' ? -FX : FX, 0, -FZ);
    }
  });
  nau.position.set(5.0, -2.9, 0);
  nau.scale.setScalar(0.62);
  // L'ona, de lluny fins al mirall: la longitud d'ona creix i el color passa de blau a vermell i a infraroig
  const A = new THREE.Vector3(-1.4, 9.2, -5), B = new THREE.Vector3(4.05, -0.45, 1.3);
  const ona = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uS: { value: 0 }, uA: { value: 0 }, uK: { value: 0 } },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uS; uniform float uA; uniform float uK; varying vec2 vQ;
      void main(){
        float x = vQ.x, k = 2.6;                                       // λ(x) = λ0·e^(k·x): s'estira igual a cada tram
        float fase = 175.0 * (1.0 - exp(-k * x)) / k - uS * 5.0;
        float amp = 0.26 + 0.10 * x, y = 0.5 + amp * sin(fase);
        float gy = 175.0 * exp(-k * x) * amp * cos(fase);
        vec2 dx = vec2(dFdx(vQ.x), dFdy(vQ.x)), dy = vec2(dFdx(vQ.y), dFdy(vQ.y));
        float d = abs(vQ.y - y) / max(length(dy - gy * dx), 1e-5);     // gruix constant en píxels
        float l = smoothstep(3.0, 1.2, d) + 0.28 * exp(-d * 0.16);
        vec3 c = mix(vec3(0.25, 0.42, 1.0), vec3(0.35, 0.95, 0.75), smoothstep(0.05, 0.30, x));
        c = mix(c, vec3(1.0, 0.82, 0.30), smoothstep(0.28, 0.48, x)); c = mix(c, vec3(1.0, 0.22, 0.10), smoothstep(0.46, 0.66, x)); c = mix(c, vec3(0.62, 0.03, 0.06), smoothstep(0.70, 0.95, x));
        gl_FragColor = vec4(c * l * smoothstep(0.0, 0.10, x) * smoothstep(uA, uA - 0.03, x) * uK, 1.0);
      }`,
  }));
  ona.renderOrder = 3;
  g.add(ona);
  const dir = B.clone().sub(A), L = dir.length(), X = dir.normalize(), Z = new THREE.Vector3(0, 0, 1).addScaledVector(X, -X.z).normalize(), Y = new THREE.Vector3().crossVectors(Z, X);
  ona.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  ona.position.copy(A).add(B).multiplyScalar(0.5);
  ona.scale.set(L, 1.7, 1);
  const rel = crono(engine), KEY = new THREE.Vector3(-0.5, 0.35, 0.85).normalize(), FILL = new THREE.Vector3(0.7, -0.6, 0.2).normalize(), centre = new THREE.Vector3();
  const st = { group: g, anchors: [new THREE.Vector3(), new THREE.Vector3()], vist: [0, 0] };
  st.update = (t, dt, P) => {
    g.visible = P.web > 0.01;
    const s = rel.pas(dt, P.web > 0.5);
    if (!g.visible) return;
    const sol = suau(0.6, 4.2, s), ala = suau(3.6, 6.2, s);
    part.sol.scale.x = 0.13 + 0.87 * sol;
    for (const [k, m] of veles) m.position.y = k * 0.27 * (1 - suau(2.6, 5.2, s));
    part.dreta.rotation.y = 1.45 * (1 - ala);
    part.esquerra.rotation.y = -1.45 * (1 - ala);
    part.marc.scale.x = 0.55 + 0.45 * ala;
    nau.rotation.set(-0.12, -0.72 + Math.sin(t * 0.1) * 0.04, 0.06);
    ona.material.uniforms.uS.value = t;
    ona.material.uniforms.uA.value = 1.03 * suau(6, 9.5, s);
    ona.material.uniforms.uK.value = P.web;
    st.anchors[0].copy(A).lerp(B, 0.3).add(g.position);
    st.anchors[1].copy(A).lerp(B, 0.78).add(g.position);
    st.vist[0] = suau(7, 7.5, s);
    st.vist[1] = suau(8.8, 9.3, s);
    centre.copy(nau.position).add(g.position);
    T.llums.posa(centre, 6.4, KEY, { k: 4.2 * P.web, fill: FILL, fk: 0.5 * P.web, fcolor: 0xbfd0ff });
  };
  return st;
}
