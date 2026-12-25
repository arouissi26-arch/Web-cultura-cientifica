import * as THREE from 'three';
import { W } from '../core/world.js';
import { STORY } from '../core/storyboard.js';
import { camQuat } from './planeta.js';
import { ndc } from '../core/ndc.js';
import { crono, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  La llum d'Europa entra al Webb i s'obre en colors. A l'infraroig, cap als 4,25 i 4,27 micròmetres hi falta
//  llum: són les dues ratlles del CO₂ que hi van veure Villanueva et al. i Trumbo i Brown (2023).
//  L'espectre és esquemàtic (forma i lloc de les ratlles; la fondària, exagerada): l'etiqueta ho diu.
// ─────────────────────────────────────────────────────────────
export function createEspectre(engine, webb) {
  const g = new THREE.Group();
  const c = STORY['europa-co2'].cam;
  const cp = new THREE.Vector3(...c.p);
  g.position.copy(cp);
  g.quaternion.copy(camQuat(cp.clone().sub(new THREE.Vector3(...c.l))));
  const T = engine.taller;
  const nau = new THREE.Group();
  nau.add(webb);
  T.ambient(webb, T.entorn('webb', { sun: new THREE.Vector3(0.7, 0.45, 0.8).normalize(), cos: new THREE.Vector3(0.9, 0.1, 0.4).normalize(), cosColor: 0xd9d2c4, cosK: 0.8, cosR: 0.6, base: 0x0b0d14 }), 1.2);
  g.add(nau);
  const quad = (w, h, frag, u) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: u,
      vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: frag,
    }));
    m.renderOrder = 4;
    g.add(m);
    return m;
  };
  const uK = { value: 0 }, uA = { value: 0 }, uB = { value: 0 }, uC = { value: 0 }, uT = { value: 0 };
  // Feix d'Europa al mirall
  const raig = quad(1, 0.2, `uniform float uK; uniform float uA; uniform float uT; varying vec2 vQ;
    void main(){ float d = abs(vQ.y * 2.0 - 1.0); float a = smoothstep(1.0, 0.0, d); float p = pow(0.5 + 0.5 * cos(6.2832 * (vQ.x * 5.0 - uT * 1.3)), 6.0);
      gl_FragColor = vec4(vec3(1.0, 0.94, 0.84) * (a * a * 0.35 + smoothstep(0.35, 0.0, d) * (0.35 + 0.7 * p)) * smoothstep(0.0, 0.08, vQ.x) * step(vQ.x, uA) * uK, 1.0); }`, { uK, uA, uT });
  // Ventall: la llum s'obre
  const FALSOS = `vec3 fals(float x){ return mix(mix(vec3(1.0, 0.75, 0.25), vec3(1.0, 0.22, 0.08), smoothstep(0.0, 0.5, x)), vec3(0.45, 0.03, 0.12), smoothstep(0.5, 1.0, x)); }
    float falta(float x){ float l = 4.10 + x * 0.32; return 0.80 * exp(-pow((l - 4.249) / 0.0075, 2.0)) + 0.88 * exp(-pow((l - 4.270) / 0.0085, 2.0)); }`;
  const W0 = 3.6;
  const ventallG = new THREE.BufferGeometry();
  ventallG.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], 3));
  ventallG.setAttribute('aQ', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2));
  ventallG.setIndex([0, 1, 2, 2, 1, 3]);
  const banda = quad(W0, 0.62, `${FALSOS} uniform float uK; uniform float uB; uniform float uC; varying vec2 vQ;
    void main(){ float x = vQ.x; float f = 1.0 - falta(x) * uC; float a = smoothstep(uB, uB - 0.04, abs(x - 0.5) * 2.0);
      gl_FragColor = vec4(fals(x) * f * a * 1.15 * uK, 1.0); }`, { uK, uB, uC });
  const corba = quad(W0, 1.25, `${FALSOS} uniform float uK; uniform float uC; varying vec2 vQ;
    void main(){ float x = vQ.x; float y = 0.78 - 0.62 * falta(x) + 0.03 * sin(x * 9.0); float dy = abs(vQ.y - y) / max(length(vec2(dFdx(vQ.y - y), dFdy(vQ.y - y))), 1e-5);
      float l = smoothstep(2.4, 1.0, dy) * step(x, uC * 1.02);
      float eix = smoothstep(1.6, 0.6, vQ.y / fwidth(vQ.y)) * 0.5;
      gl_FragColor = vec4((vec3(1.0) * l + vec3(0.6) * eix * step(0.01, uC)) * uK, 1.0); }`, { uK, uC });
  const ventM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { uK, uB },
    vertexShader: 'attribute vec2 aQ; varying vec2 vQ; void main(){ vQ = aQ; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `${FALSOS} uniform float uK; uniform float uB; varying vec2 vQ; void main(){ gl_FragColor = vec4(fals(vQ.x) * 0.13 * (0.4 + 0.6 * vQ.y) * uB * uK, 1.0); }`,
  });
  const ventall = new THREE.Mesh(ventallG, ventM);
  ventall.frustumCulled = false;
  ventall.renderOrder = 3;
  g.add(ventall);

  const rel = crono(engine), pt = new THREE.Vector3(), eu = new THREE.Vector3(), up = new THREE.Vector3();
  const st = { group: g, anchors: [new THREE.Vector3(), new THREE.Vector3()], vist: [0, 0] };
  const inv = g.quaternion.clone().invert();
  const KEY = new THREE.Vector3();
  const DZ = 9;
  // Punt de la pantalla (NDC) a la profunditat z del grup
  const pos = (camera, x, y, z, out) => ndc(camera, x, y, z, out).sub(g.position).applyQuaternion(inv);
  st.update = (t, dt, P, camera) => {
    const k = P.co2;
    g.visible = k > 0.01;
    const s = rel.pas(dt, k > 0.98);
    if (!g.visible) return;
    uK.value = k;
    uT.value = t;
    const ample = camera.aspect < 1.5 ? 0.86 : 1;
    pos(camera, 0.02, 0.34, DZ, pt);
    nau.position.copy(pt);
    webb.scale.setScalar(0.125 * ample);
    webb.rotation.set(0.3, WR, 0.0);
    // Europa, a les coordenades del grup
    eu.set(0, 0, 0).sub(g.position).applyQuaternion(inv);
    const f = eu.z / -DZ; // el mateix punt de la pantalla, portat a la profunditat DZ
    eu.multiplyScalar(1 / f);
    const dx = pt.x - eu.x, dy = pt.y - eu.y, L = Math.hypot(dx, dy);
    raig.position.set((pt.x + eu.x) / 2, (pt.y + eu.y) / 2, -DZ);
    raig.rotation.z = Math.atan2(dy, dx);
    raig.scale.set(L, 1, 1);
    uA.value = suau(0.8, 2.4, s);
    uB.value = suau(2.4, 4.2, s);
    uC.value = suau(4.4, 6.6, s);
    const by = pos(camera, 0.5, -0.66, DZ, up);
    const w = W0 * ample;
    banda.scale.setScalar(ample);
    corba.scale.setScalar(ample);
    banda.position.set(by.x, by.y, -DZ);
    corba.position.set(by.x, by.y + 0.98 * ample, -DZ);
    const a = ventallG.attributes.position;
    a.setXYZ(0, pt.x, pt.y, -DZ);
    a.setXYZ(1, pt.x, pt.y, -DZ);
    a.setXYZ(2, by.x - (w / 2) * uB.value, by.y + 0.31, -DZ);
    a.setXYZ(3, by.x + (w / 2) * uB.value, by.y + 0.31, -DZ);
    a.needsUpdate = true;
    st.anchors[0].set(pt.x + 0.25, pt.y - 0.75, -DZ).applyQuaternion(g.quaternion).add(g.position);
    st.anchors[1].set(by.x + 0.10 * w, by.y + 1.72 * ample, -DZ).applyQuaternion(g.quaternion).add(g.position);
    st.vist[0] = 1;
    st.vist[1] = uC.value;
    centre.copy(nau.position).applyQuaternion(g.quaternion).add(g.position);
    KEY.set(0.7, 0.45, 0.8).normalize().applyQuaternion(g.quaternion);
    T.llums.posa(centre, 1.6, KEY, { k: 4.5 * k, fill: KEY, fk: 0 });
  };
  const centre = new THREE.Vector3();
  const WR = 0.75; // el mirall, girat cap a Europa i una mica cap a nosaltres
  return st;
}
