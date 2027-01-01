import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { VEU } from './planeta.js';
import { W } from '../core/world.js';

// ─────────────────────────────────────────────────────────────
//  Què podria ser un Little Red Dot: un forat negre dins d'una bola de gas tan densa que per fora sembla una estrella
//  (Naidu et al.; de Graaff et al., 2025). És una HIPÒTESI: tall imaginat, mides no a escala.
// ─────────────────────────────────────────────────────────────
export function createPuntVermell(engine) {
  const g = new THREE.Group();
  g.position.copy(W.LR);
  const u = { uT: { value: 0 }, uK: { value: 0 }, uO: { value: new THREE.Vector3() }, uG: { value: 0 } };
  const bola = new THREE.Mesh(new THREE.SphereGeometry(1.32, 48, 32), new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${VEU}
      uniform float uT; uniform float uK; uniform vec3 uO; varying vec3 vP;

#ifdef LLEGIT
      float fb(vec3 p){ return fbm3(p) * 1.08; }
#else
      float fb(vec3 p){ return snoise(p) * 0.52 + snoise(p * 2.1) * 0.27 + snoise(p * 4.3) * 0.14 + snoise(p * 8.7) * 0.07; }
#endif
      vec2 toca(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.0) return vec2(1e5, -1e5); h = sqrt(h); return vec2(-b - h, -b + h); }
      vec3 interior(vec3 p){ // color del gas a dins: més calent com més a prop del forat
        float r = length(p), n = fb(p * 4.2 + vec3(0.0, uT * 0.05, 0.0));
        float x = r + 0.10 * n;
        vec3 c = mix(vec3(1.0, 0.86, 0.60), vec3(1.0, 0.46, 0.13), smoothstep(0.12, 0.42, x));
        c = mix(c, vec3(0.72, 0.13, 0.05), smoothstep(0.38, 0.86, x));
        return c * (0.62 + 0.42 * n) * mix(1.25, 0.72, smoothstep(0.1, 0.9, r));
      }
      void main(){
        vec3 d = normalize(vP - uO), o = uO;
        vec2 s = toca(o, d, 1.0);
        vec3 c = vec3(0.0); float a = 0.0;
        if (s.y > 0.0 && s.x < 1e4) {
          vec3 p = o + d * s.x; bool tall = p.x > 0.0 && p.z > 0.0;     // quart obert cap a la càmera
          if (!tall) {
            float mu = max(dot(p, -d), 0.0), n = fb(p * 3.0 + uT * 0.03), n2 = snoise(p * 13.0 + uT * 0.1);
            c = mix(vec3(0.46, 0.04, 0.03), vec3(1.0, 0.24, 0.10), 0.5 + 0.55 * n) * (0.25 + 0.75 * pow(mu, 0.6)) * (1.0 + 0.10 * n2);
            a = 1.0;
          } else {
            float tx = -o.x / d.x, tz = -o.z / d.z, t = 1e5;             // les dues cares del tall
            vec3 px = o + d * tx, pz = o + d * tz;
            if (tx > s.x && px.z > 0.0 && dot(px, px) < 1.0) t = tx;
            if (tz > s.x && pz.x > 0.0 && dot(pz, pz) < 1.0 && tz < t) t = tz;
            vec2 h = toca(o, d, 0.105);                                   // el forat negre
            vec2 e = toca(o, d, 0.20);
            if (t < 1e4) { vec3 q = o + d * t; float r = length(q); c = interior(q) * (t == tx ? 0.86 : 1.0); c *= 1.0 - 0.8 * smoothstep(0.24, 0.12, r); c += vec3(1.0, 0.72, 0.42) * smoothstep(0.985, 1.0, r) * 0.2; a = 1.0; }
            float td = -o.y / d.y; vec3 pd = o + d * td; float rd = length(pd); // disc finet al voltant
            float disc = smoothstep(0.30, 0.27, rd) * smoothstep(0.125, 0.15, rd) * step(td, t) * (0.75 + 0.35 * snoise(vec3(rd * 40.0, 0.0, atan(pd.z, pd.x) * 2.0 - uT * 0.8)));
            bool dav = h.x < 1e4 && h.x < t; 
            if (dav) c = vec3(0.0);
            if (disc > 0.0 && (!dav || td < h.x)) c = mix(c, vec3(1.0, 0.95, 0.86), disc);
            float b = length(o + d * -dot(o, d)); c += vec3(1.0, 0.85, 0.62) * exp(-pow((b - 0.113) / 0.007, 2.0)) * 0.9; // llum doblegada al voltant
            if (t > 1e4 && a < 0.5 && s.y > 0.0) { vec3 q = o + d * s.y; if (!(q.x > 0.0 && q.z > 0.0)) { c = interior(q) * 0.6; a = 1.0; } }
          }
        }
        float b = length(o + d * -dot(o, d));
        float halo = exp(-max(b - 1.0, 0.0) * 9.0) * step(1.0, b) * smoothstep(1.3, 1.12, b);
        c += vec3(1.0, 0.16, 0.08) * halo * 0.35;
        gl_FragColor = vec4(veu(min(c, vec3(0.93))) * uK, max(a, halo * 0.2) * uK);
      }`,
  }));
  bola.scale.setScalar(4.4);
  g.add(bola);
  const cam = new THREE.Vector3();
  const st = { group: g, anchors: [new THREE.Vector3(), new THREE.Vector3()], vist: [0, 0], obert: () => false };
  st.update = (t, P, camera) => {
    g.visible = P.lrdb > 0.01;
    if (!g.visible) return;
    bola.rotation.set(0.2, -0.78 + 0.22 * Math.sin(t * 0.16), 0);
    bola.updateMatrixWorld();
    u.uO.value.copy(bola.worldToLocal(cam.copy(camera.position)));
    u.uT.value = t;
    u.uK.value = P.lrdb;
    st.anchors[0].set(0.03, 0, 0.08).applyMatrix4(bola.matrixWorld);
    st.anchors[1].set(0, 0.52, 0.3).applyMatrix4(bola.matrixWorld);
    const o = st.obert() ? 1 : 0;
    st.vist[0] = o; st.vist[1] = o;
  };
  return st;
}
