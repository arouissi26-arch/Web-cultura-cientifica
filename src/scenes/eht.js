import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { W } from '../core/world.js';
import { mapesTerra } from './terra.js';
import { DEC, LLOCS, PARELLES, vista } from '../core/ull.js';

// ─────────────────────────────────────────────────────────────
//  La Terra vista des de M87*, la nit de l'observació (abril de 2017). El Sol era gairebé al darrere, i el dia
//  11 hi havia lluna plena al nostre costat: per això es veu de nit, amb llum de lluna i ciutats enceses.
//  Els observatoris són al seu lloc real i giren amb la Terra; les línies són les rectes que els uneixen.
// ─────────────────────────────────────────────────────────────
const R = W.EA_R;

export function createEht(engine, ull) {
  const group = new THREE.Group();
  group.position.copy(W.EH);
  const { dia, capes } = mapesTerra();
  const uK = { value: 0 };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uDia: { value: dia }, uCapes: { value: capes }, uK },
    vertexShader: `varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uDia; uniform sampler2D uCapes; uniform float uK; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 n = normalize(vN);
        float mu = max(dot(n, normalize(vV)), 0.0);
        vec3 d = pow(texture2D(uDia, vUv).rgb, vec3(2.2)); vec3 c = texture2D(uCapes, vUv).rgb;
        float ll = pow(max(dot(n, normalize(vec3(-0.35, 0.25, 0.9))), 0.0), 0.8);
        float g = dot(d, vec3(0.3, 0.59, 0.11));
        vec3 col = mix(vec3(g), d, 0.45) * vec3(0.75, 0.9, 1.25) * 1.05 + vec3(0.006, 0.014, 0.034);
        col = mix(col, vec3(0.30, 0.36, 0.48) * 0.5, smoothstep(0.15, 0.95, c.r) * 0.55);
        col *= ll;
        col += vec3(1.0, 0.62, 0.25) * pow(c.g, 1.3) * 1.5 * smoothstep(0.0, 0.3, mu);
        col += vec3(0.10, 0.26, 0.62) * pow(1.0 - mu, 3.2) * 0.75;
        gl_FragColor = vec4(col * uK, 1.0);
      }`,
  });
  const terra = new THREE.Mesh(new THREE.SphereGeometry(R, 128, 96), mat);
  const eix = new THREE.Group(); // el nord, inclinat cap a M87*
  eix.add(terra);
  group.add(eix);
  const aire = new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.035, 96, 64),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK },
      vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(m.xyz); gl_Position = projectionMatrix * m; }`,
      fragmentShader: `uniform float uK; varying vec3 vN; varying vec3 vV; void main(){ float f = max(dot(normalize(vN), normalize(vV)), 0.0); gl_FragColor = vec4(vec3(0.16, 0.42, 1.0) * pow(f * 3.0, 2.2) * 0.5 * uK, 1.0); }`,
    }),
  );
  group.add(aire);

  // ── Antenes (molt fora d'escala): totes apunten a M87*, és a dir, cap aquí ──
  const T = engine.taller;
  const perfil = [];
  for (let i = 0; i <= 12; i++) { const r = (i / 12) * 0.62; perfil.push(new THREE.Vector2(r, r * r * 0.55)); }
  const plat = new THREE.LatheGeometry(perfil, 40).rotateX(Math.PI / 2);
  const pots = [];
  for (let i = 0; i < 4; i++) {
    const a = Math.PI / 4 + (i * Math.PI) / 2;
    pots.push(new THREE.TubeGeometry(new THREE.LineCurve3(new THREE.Vector3(Math.cos(a) * 0.5, Math.sin(a) * 0.5, 0.14), new THREE.Vector3(0, 0, 0.56)), 1, 0.014, 6));
  }
  pots.push(new THREE.SphereGeometry(0.06, 16, 12).translate(0, 0, 0.56));
  const suport = new THREE.CylinderGeometry(0.1, 0.16, 0.5, 16).rotateX(Math.PI / 2).translate(0, 0, -0.25);
  const blanc = T.mats.mat({ color: 0xffffff, metalness: 0, roughness: 0.6, side: THREE.DoubleSide });
  const gris = T.mats.mat({ color: 0x8f969c, metalness: 0.4, roughness: 0.5 });
  const antenes = LLOCS.map((l) => {
    const g = new THREE.Group();
    for (const dx of l.dos ? [-0.62, 0.62] : [0]) {
      const a = new THREE.Group();
      a.position.x = dx;
      a.add(new THREE.Mesh(plat, blanc), new THREE.Mesh(mergeGeometries([...pots, suport].map((q) => q.toNonIndexed())), gris));
      g.add(a);
    }
    group.add(g);
    return g;
  });

  // ── Les línies que les uneixen ────────────────────────────
  const n = PARELLES.length;
  const A = PARELLES.map(() => new THREE.Vector3()), B = PARELLES.map(() => new THREE.Vector3()), O = new Float32Array(n);
  const pos = [], id = [], ix = [];
  for (let i = 0; i < n; i++) {
    pos.push(0, -1, 0, 0, 1, 0, 1, -1, 0, 1, 1, 0);
    id.push(i, i, i, i);
    ix.push(i * 4, i * 4 + 2, i * 4 + 1, i * 4 + 1, i * 4 + 2, i * 4 + 3);
  }
  const lg = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('aI', new THREE.Float32BufferAttribute(id, 1));
  lg.setIndex(ix);
  const lm = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uA: { value: A }, uB: { value: B }, uO: { value: O }, uK },
    vertexShader: /* glsl */ `
      attribute float aI; uniform vec3 uA[${n}]; uniform vec3 uB[${n}]; uniform float uO[${n}]; varying float vY; varying float vO;
      void main(){
        int i = int(aI + 0.5); vec4 a = modelViewMatrix * vec4(uA[i], 1.0), b = modelViewMatrix * vec4(uB[i], 1.0);
        vec3 p = mix(a.xyz, b.xyz, position.x), t = normalize(b.xyz - a.xyz + vec3(1e-5));
        p += normalize(cross(t, normalize(p))) * position.y * 0.14; vY = position.y; vO = uO[i];
        gl_Position = projectionMatrix * vec4(p, 1.0);
      }`,
    fragmentShader: `uniform float uK; varying float vY; varying float vO; void main(){ float d = abs(vY); gl_FragColor = vec4((vec3(1.0, 0.72, 0.36) * smoothstep(0.45, 0.2, d) + vec3(1.0, 0.45, 0.12) * pow(1.0 - d, 2.0) * 0.5) * vO * uK, 1.0); }`,
  });
  const linies = new THREE.Mesh(lg, lm);
  linies.frustumCulled = false;
  linies.renderOrder = 5;
  group.add(linies);

  const st = { group, anchors: LLOCS.map(() => new THREE.Vector3()), vist: LLOCS.map(() => 0) };
  const v = new THREE.Vector3(), KEY = new THREE.Vector3(-0.35, 0.35, 0.85).normalize();
  st.update = (dt, P) => {
    group.visible = P.eht > 0.01;
    if (!group.visible) return;
    if (typeof engine.quiet === 'number') ull.a(engine.quiet);
    else if (engine.quiet === true) ull.a(14);
    uK.value = P.eht;
    // El mapa té la longitud 0 a +X; la que mira a M87* (+Z) és ull.lam
    terra.rotation.y = -Math.PI / 2 - (ull.lam * Math.PI) / 180;
    eix.rotation.x = DEC;
    LLOCS.forEach((l, i) => {
      vista(l.lon, l.lat, ull.lam, v);
      const z = v.z;
      antenes[i].position.copy(v).multiplyScalar(R * 1.02);
      antenes[i].visible = z > -0.15;
      st.anchors[i].copy(v).multiplyScalar(R * 1.03).add(W.EH);
      st.vist[i] = Math.min(Math.max((z - 0.17) / 0.1, 0), 1);
    });
    PARELLES.forEach(([i, j], q) => {
      A[q].copy(antenes[i].position);
      B[q].copy(antenes[j].position);
      O[q] = st.vist[i] * st.vist[j] * 0.8;
    });
    T.llums.posa(W.EH, R * 1.1, KEY, { k: 5 * P.eht, color: 0xdfe8ff, fill: KEY, fk: 0 });
  };
  return st;
}
