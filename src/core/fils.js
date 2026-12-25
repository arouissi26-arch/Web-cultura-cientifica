import * as THREE from 'three';

// Línies de camp: cintes que sempre miren la càmera, amb gruix en unitats de l'escena i color per línia.
// fils.p és un Float32Array [línia][pas][xyz]; després de canviar-lo cal cridar fils.puja().
export function createFils(n, passos, { gruix = 0.05, flux = 0 } = {}) {
  const V = n * passos * 2;
  const p = new Float32Array(n * passos * 3);
  const a = new Float32Array(V * 3), b = new Float32Array(V * 3), c = new Float32Array(V * 3), q = new Float32Array(V * 3);
  const ix = [];
  for (let i = 0; i < n; i++) for (let k = 0; k < passos; k++) {
    const o = (i * passos + k) * 2;
    q.set([-1, k / (passos - 1), i, 1, k / (passos - 1), i], o * 3);
    if (k < passos - 1) ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3);
  }
  const g = new THREE.BufferGeometry();
  const A = (arr) => new THREE.BufferAttribute(arr, 3).setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('position', A(b));
  g.setAttribute('aA', A(a));
  g.setAttribute('aC', A(c));
  g.setAttribute('aQ', new THREE.BufferAttribute(q, 3));
  g.setIndex(ix);
  const color = Array.from({ length: n }, () => new THREE.Vector4(1, 1, 1, 1));
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uCol: { value: color }, uK: { value: 1 }, uW: { value: gruix }, uT: { value: 0 }, uFlux: { value: flux } },
    vertexShader: /* glsl */ `
      attribute vec3 aA; attribute vec3 aC; attribute vec3 aQ; uniform vec4 uCol[${n}]; uniform float uW;
      varying vec4 vC; varying float vX; varying float vU; varying float vI;
      void main(){
        vec4 m = modelViewMatrix * vec4(position, 1.0);
        vec3 t = mat3(modelViewMatrix) * (aC - aA);
        vec3 s = cross(normalize(t + vec3(1e-6)), normalize(m.xyz));
        m.xyz += normalize(s + vec3(1e-6)) * aQ.x * uW;
        vC = uCol[int(aQ.z + 0.5)]; vX = aQ.x; vU = aQ.y; vI = aQ.z;
        gl_Position = projectionMatrix * m;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; uniform float uT; uniform float uFlux; varying vec4 vC; varying float vX; varying float vU; varying float vI;
      void main(){
        float d = abs(vX), f = 1.0 + uFlux * pow(0.5 + 0.5 * cos(6.2831853 * (vU * 4.0 - uT * 0.35 + vI * 0.37)), 8.0);
        float e = smoothstep(0.0, 0.12, vU) * smoothstep(1.0, 0.88, vU);
        gl_FragColor = vec4(vC.rgb * (smoothstep(0.42, 0.18, d) + 0.35 * pow(1.0 - d, 2.0)) * f * e * vC.a * uK, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(g, m);
  mesh.frustumCulled = false;
  return {
    mesh, mat: m, p, color, n, passos,
    puja() {
      for (let i = 0; i < n; i++) for (let k = 0; k < passos; k++) {
        const o = (i * passos + k) * 2, s = (i * passos + k) * 3, s0 = (i * passos + Math.max(k - 1, 0)) * 3, s1 = (i * passos + Math.min(k + 1, passos - 1)) * 3;
        for (let e = 0; e < 2; e++) for (let x = 0; x < 3; x++) {
          b[(o + e) * 3 + x] = p[s + x];
          a[(o + e) * 3 + x] = p[s0 + x];
          c[(o + e) * 3 + x] = p[s1 + x];
        }
      }
      g.attributes.position.needsUpdate = g.attributes.aA.needsUpdate = g.attributes.aC.needsUpdate = true;
    },
  };
}
