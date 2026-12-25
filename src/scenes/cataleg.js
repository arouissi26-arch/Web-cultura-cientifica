import * as THREE from 'three';
import { W } from '../core/world.js';
import { FUSIONS } from '../content/fusions.js';
import { crono, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  Totes les fusions amb masses publicades (GWOSC, GWTC-1 a GWTC-6.0). Cada parella és una fusió de debò: el
//  diàmetre de cada bola és proporcional a la massa (el d'un forat negre també ho és). Al centre, GW150914, la
//  primera; la resta, per ordre de data cap enfora. Les distàncies entre parelles no volen dir res.
// ─────────────────────────────────────────────────────────────
const N = FUSIONS.length / 2, K = 0.0115;

export function createCataleg(engine) {
  const g = new THREE.Group();
  g.position.copy(W.CT);
  g.rotation.x = 0.5;
  const mat = new THREE.ShaderMaterial({
    uniforms: { uT: { value: 0 }, uFins: { value: 0 }, uK: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute vec4 aP; attribute vec4 aO; uniform float uT; uniform float uFins; varying vec3 vN; varying vec3 vV; varying float vM; varying float vF;
      void main(){
        float k = smoothstep(aP.w, aP.w + 3.0, uFins);
        float a = aO.z + uT * aO.w;                                 // òrbita: com més massa, més lenta (f ∝ 1/M)
        vec3 c = aP.xyz + vec3(cos(a), 0.0, sin(a)) * aO.y;
        vec4 m = modelViewMatrix * vec4(c + position * aO.x * k, 1.0);
        vN = normalize(normalMatrix * position); vV = normalize(-m.xyz); vM = aO.x; vF = 1.0 - smoothstep(aP.w, aP.w + 26.0, uFins);
        gl_Position = projectionMatrix * m;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; varying vec3 vN; varying vec3 vV; varying float vM; varying float vF;
      void main(){
        float mu = max(dot(normalize(vN), normalize(vV)), 0.0);
        float estel = step(vM, ${(3.2 * K).toFixed(4)});             // per sota d'unes 3 masses solars: estrella de neutrons
        vec3 vora = mix(vec3(0.42, 0.36, 1.0), vec3(1.0, 0.62, 0.36), smoothstep(${(25 * K).toFixed(3)}, ${(95 * K).toFixed(3)}, vM));
        vec3 bh = vora * (pow(1.0 - mu, 2.6) * 1.7 + 0.035) * (1.0 + vF * 1.6);
        gl_FragColor = vec4(mix(bh, vec3(0.75, 0.88, 1.0) * (0.5 + mu), estel) * uK, 1.0);
      }`,
  });
  const base = new THREE.SphereGeometry(1, engine.lowQuality ? 16 : 32, engine.lowQuality ? 12 : 22);
  const geo = new THREE.InstancedBufferGeometry();
  geo.setAttribute('position', base.attributes.position);
  geo.setIndex(base.index);
  const P = new Float32Array(N * 8), O = new Float32Array(N * 8);
  let gran = 0;
  for (let i = 0; i < N; i++) {
    const a = FUSIONS[i * 2], b = FUSIONS[i * 2 + 1];
    if (a + b > FUSIONS[gran * 2] + FUSIONS[gran * 2 + 1]) gran = i;
    const r = 1.22 * Math.sqrt(i) + (i ? 0.9 : 0), th = i * 2.399963, sep = (a + b) * K * 1.25;
    const x = Math.cos(th) * r, z = Math.sin(th) * r, y = i ? (a + b) * K * 1.1 : 0;
    [[a, b / (a + b), 0], [b, a / (a + b), Math.PI]].forEach(([m, f, fase], j) => {
      P.set([x, y, z, i], (i * 2 + j) * 4);
      O.set([m * K, sep * f, fase + i * 1.7, 34 / (a + b)], (i * 2 + j) * 4);
    });
  }
  geo.setAttribute('aP', new THREE.InstancedBufferAttribute(P, 4));
  geo.setAttribute('aO', new THREE.InstancedBufferAttribute(O, 4));
  geo.instanceCount = N * 2;
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  g.add(mesh);
  const rel = crono(engine);
  const st = { group: g, anchors: [new THREE.Vector3(), new THREE.Vector3()], vist: [0, 0] };
  const loc = [new THREE.Vector3(0.75, 0, 0), new THREE.Vector3(P[gran * 8] + 1.9, P[gran * 8 + 1], P[gran * 8 + 2])];
  st.update = (t, dt, Q) => {
    g.visible = Q.cat > 0.01;
    const s = rel.pas(dt, Q.cat > 0.6);
    if (!g.visible) return;
    mat.uniforms.uK.value = Q.cat;
    mat.uniforms.uT.value = t;
    // Primer una, sola; després, de pressa, tota la resta
    mat.uniforms.uFins.value = 3 + (N + 26) * suau(0.4, 7.5, s) ** 1.6;
    g.rotation.y = t * 0.012;
    g.updateMatrixWorld();
    st.anchors.forEach((a, i) => a.copy(loc[i]).applyMatrix4(g.matrixWorld));
    st.vist[0] = 1;
    st.vist[1] = mat.uniforms.uFins.value > gran + 4 ? 1 : 0;
  };
  return st;
}
