import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { crono, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  ORC: una bola buida de gas que brilla en ràdio, no un anell pla. A la vora es mira més tros de closca i per això
//  brilla més: aquí s'obre un tros perquè es vegi. Colors falsos (ones de ràdio).
// ─────────────────────────────────────────────────────────────
export function createOrc(engine) {
  const g = new THREE.Group();
  g.position.copy(W.OR);
  const u = { uT: { value: 0 }, uK: { value: 0 }, uC: { value: 0 }, uR: { value: 1 }, uO: { value: new THREE.Vector3() } };
  const bola = new THREE.Mesh(new THREE.SphereGeometry(1.12, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: u, defines: { PASSOS: engine.lowQuality ? 10 : engine.tier.aa === 'msaa' ? 22 : 16 },
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uT; uniform float uK; uniform float uC; uniform float uR; uniform vec3 uO; varying vec3 vP;
      void main(){
        vec3 d = normalize(vP - uO), o = uO;
        // Només es recorren els trams que travessen la closca (entre els radis 0,79 i 1,02), no el buit de dins
        float b = dot(o, d), oo = dot(o, o), h = b * b - oo + 1.0404; if (h < 0.0) discard; h = sqrt(h);
        float hi = b * b - oo + 0.6241, k = hi > 0.0 ? sqrt(hi) : 0.0;
        float t0 = max(-b - h, 0.0), llarg = hi > 0.0 ? h - k : h, st = 2.0 * llarg / float(PASSOS);
        float az = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        vec3 col = vec3(0.0);
        for (int i = 0; i < PASSOS; i++) {
          float q = (float(i) + az) * st, t = t0 + q + (q > llarg ? 2.0 * k : 0.0);
          vec3 p = o + d * t; float r = length(p);
          if (abs(r - 0.9 * uR) > 0.125) continue;
          vec3 n = p / r; float s = snoise(n * 2.6 + 3.0);
          float R = uR * (0.90 + 0.035 * s), x = (r - R) / 0.036;
          if (abs(x) > 2.1) continue;
          float s2 = snoise(p * 6.5 + uT * 0.02);
          float e = exp(-x * x) * (0.62 + 0.38 * s2) * (0.75 + 0.35 * s);
          float a = atan(p.x, p.z) - 0.75;                                       // tros obert (uC: 0 tancat → 1 obert)
          float ob = 1.0 - smoothstep(uC * 0.95 - 0.02, uC * 0.95 + 0.02, abs(a)) * 1.0;
          float dins = step(0.001, uC) * ob * smoothstep(-0.62, -0.58, p.y);
          e *= 1.0 - 0.94 * dins;
          float tallat = step(0.001, uC) * exp(-pow((abs(a) - uC * 0.95) / 0.035, 2.0)) * smoothstep(-0.62, -0.55, p.y);
          col += mix(vec3(0.95, 0.24, 0.32), vec3(1.0, 0.66, 0.56), clamp(e, 0.0, 1.0)) * e * st * (1.9 + 7.0 * tallat);
        }
        gl_FragColor = vec4(col * (0.45 + 1.1 * smoothstep(0.1, 0.8, col.r)) * uK, 1.0);
      }`,
  }));
  bola.scale.setScalar(9.6);
  g.add(bola);
  // Galàxia del mig (el·líptica) i veïnes
  const gal = (x, y, z, s, k) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
      vertexShader: `varying vec2 vQ; void main(){ vQ = position.xy * 2.0; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy * ${s.toFixed(2)}; gl_Position = projectionMatrix * c; }`,
      fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ vec2 q = mat2(0.8, 0.6, -0.6, 0.8) * vQ * vec2(1.0, 1.45); float r = length(q); float i = exp(-5.2 * pow(r * 1.6, 0.42)) * 26.0 * smoothstep(1.0, 0.5, r); gl_FragColor = vec4(vec3(1.0, 0.82, 0.62) * min(i, 1.6) * uK, 1.0); }`,
    }));
    m.position.set(x, y, z);
    m.userData.k = k;
    g.add(m);
    return m;
  };
  const gals = [gal(0, 0, 0, 5.2, 1), gal(-3.1, 3.4, -2, 1.9, 0.7), gal(4.3, -2.2, 3, 1.6, 0.6)];
  const rel = crono(engine), cam = new THREE.Vector3();
  const st = { group: g };
  st.update = (t, dt, P, camera) => {
    g.visible = P.orc > 0.01;
    const s = rel.pas(dt, P.orc > 0.02);
    if (!g.visible) return;
    u.uT.value = t;
    u.uK.value = P.orc;
    u.uC.value = suau(6, 9, s);
    bola.rotation.set(0.38, 0.5 + 0.35 * Math.sin(Math.min(s, 60) * 0.22 - 0.6), 0.1);
    bola.updateMatrixWorld();
    u.uO.value.copy(bola.worldToLocal(cam.copy(camera.position)));
    for (const m of gals) m.material.uniforms.uK.value = m.userData.k * P.orc;
  };
  return st;
}
