import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { VEU } from './planeta.js';
import { W } from '../core/world.js';
import { crono, sat, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  Com neix un forat negre estel·lar: una estrella enorme, oberta per veure-hi el nucli. El nucli s'enfonsa de cop, el
//  que queda a sobre hi rebota i surt disparat (supernova), i al mig queda un forat. Esquemàtic: el nucli real és
//  milers de vegades més petit, l'enfonsament dura menys d'un segon i no totes esclaten.
// ─────────────────────────────────────────────────────────────
const R = 17;
export function createCollapse(engine, hooks) {
  const m = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uT: { value: 0 }, uK: { value: 0 }, uCau: { value: 0 }, uX: { value: 0 }, uFora: { value: 0 } },
    vertexShader: `varying vec2 vQ; void main(){ vQ = position.xy; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy; gl_Position = projectionMatrix * c; }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${VEU}
      uniform float uT; uniform float uK; uniform float uCau; uniform float uX; uniform float uFora; varying vec2 vQ;

#ifdef LLEGIT
      float fb(vec3 p){ return fbm3(p) * 1.12; }
#else
      float fb(vec3 p){ return snoise(p) * 0.55 + snoise(p * 2.1) * 0.28 + snoise(p * 4.3) * 0.15; }
#endif
      void main(){
        vec2 p = vQ / ${R.toFixed(1)}; float r = length(p);
        vec3 col = vec3(0.0); float al = 0.0;
        float radi = 1.0 - 0.10 * uCau;
        float px = fwidth(r);
        // ── L'estrella, amb una finestra que deixa veure l'interior
        if (uFora < 0.999 && r < radi) {
          vec3 n = vec3(p / radi, sqrt(max(1.0 - r * r / (radi * radi), 0.0)));
          float g = fb(n * 3.2 + vec3(0.0, uT * 0.05, uT * 0.03)), g2 = snoise(n * 11.0 + uT * 0.12);
          vec3 sup = mix(vec3(0.42, 0.045, 0.01), vec3(0.95, 0.30, 0.055), smoothstep(-0.6, 0.8, g)) * (0.35 + 0.85 * pow(n.z, 0.55)) * (1.0 + 0.16 * g2);
          // Finestra: un sector obert cap a la dreta i amunt
          float ang = atan(p.y, p.x) - 0.55;
          float ob = smoothstep(0.80, 0.78, abs(ang)) * smoothstep(0.93 * radi + px, 0.93 * radi, r);
          float nr = mix(0.17, 0.018, uCau);                                   // radi del nucli
          float x = r / radi; float f = 0.06 * snoise(vec3(p * 9.0, uT * 0.2 - uCau * 3.0));
          vec3 cap = mix(vec3(1.0, 0.72, 0.30), vec3(0.62, 0.16, 0.03), smoothstep(0.2, 0.9, x + f));
          cap *= 0.75 + 0.18 * cos((x + f + uCau * 0.4) * 34.0);               // capes, com una ceba
          cap *= 1.0 - 0.75 * uCau * smoothstep(0.35, nr, r);                  // buit que deixa el nucli en caure
          vec3 nuc = vec3(1.0, 0.95, 0.88) * (1.35 + 2.2 * uCau);
          vec3 dins = mix(cap, nuc, smoothstep(nr + 0.012, nr - 0.004, r)) + vec3(1.0, 0.85, 0.6) * exp(-max(r - nr, 0.0) * 16.0) * 0.8;
          vec3 c = mix(sup, dins, ob);
          c *= 1.0 - 0.5 * smoothstep(0.03, 0.0, abs(abs(ang) - 0.79)) * step(r, 0.93 * radi);
          float a = smoothstep(radi, radi - px * 1.5, r) * (1.0 - uFora);
          col = c * a; al = a;
        }
        // ── L'ona de xoc i les restes
        if (uX > 0.001) {
          float a = atan(p.y, p.x); vec3 d = vec3(p / max(r, 1e-3), 0.3);
          float front = 0.05 + uX * 2.6;
          vec3 q = vec3(p / front, 0.35 + uX * 0.4);                    // coordenades que s'expandeixen amb la matèria
          float n = fb(q * 2.0 + 5.0), n2 = fb(q * 5.2 + n * 0.8);
          float vora = front * (1.0 + 0.10 * n + 0.05 * n2);
          float fil = pow(1.0 - abs(n2), 6.0);
          float clo = smoothstep(vora, vora * 0.93, r) * smoothstep(vora * mix(0.0, 0.34, sat3(uX)), vora * mix(0.05, 1.0, sat3(uX)), r);
          float apaga = pow(1.0 - uX, 1.35);
          vec3 c = mix(vec3(1.0, 0.90, 0.78), mix(vec3(0.95, 0.24, 0.06), vec3(0.20, 0.42, 0.85), smoothstep(-0.2, 0.7, n)), smoothstep(0.02, 0.4, uX));
          col = col * (1.0 - clo * apaga) + c * clo * (0.35 + 1.5 * fil) * apaga * mix(2.4, 1.0, smoothstep(0.0, 0.25, uX));
          al = max(al * (1.0 - clo * apaga), clo * apaga * 0.6);
          col += vec3(1.0, 0.86, 0.7) * exp(-r * r / (0.02 + uX * 0.5)) * exp(-uX * 16.0) * 1.8;
        }
        gl_FragColor = vec4(veu(min(col, vec3(0.9)) * uK), al * uK);
      }`.replace('void main(){', 'float sat3(float x){ return clamp(x * 2.2, 0.0, 1.0); }\n      void main(){'),
  });
  const o = new THREE.Mesh(new THREE.PlaneGeometry(R * 7.5, R * 7.5), m);
  o.position.copy(W.B);
  o.frustumCulled = false;
  o.renderOrder = 4;
  const rel = crono(engine);
  let fet = 0;
  const st = { group: o, fons: 0, resta: 0, edat: 0, acosta: 0 };
  st.update = (t, dt, P) => {
    o.visible = P.estel > 0.01;
    const s = rel.pas(dt, P.estel > 0.97);
    if (!o.visible) { fet = 0; st.fons = st.resta = st.acosta = 0; return; }
    if (s < 0.1) fet = 0;
    if (!engine.quiet) {
      if (fet === 0 && s >= 3) { fet = 1; hooks.onCau?.(); }
      if (fet === 1 && s >= 3.75) { fet = 2; hooks.onEsclat?.(); }
    }
    const u = m.uniforms;
    u.uT.value = t;
    u.uK.value = P.estel;
    u.uCau.value = sat((s - 3) / 0.7) ** 2.2;
    u.uX.value = sat(1 - Math.exp(-Math.max(s - 3.7, 0) / 2.6));
    if (s > 12) u.uX.value = 1;
    u.uFora.value = suau(3.8, 4.3, s);
    st.fons = suau(5.5, 9, s) * P.estel; // el forat que queda, amb la llum d'una estrella del fons desviada
    // Les restes continuen obrint-se i la càmera s'hi acosta mentre dura tot el guió: mai queda un cercle quiet
    st.resta = suau(4.2, 8, s) * P.estel;
    st.edat = 1 - Math.exp(-Math.max(s - 3.7, 0) / 22);
    st.acosta = 0.56 * suau(5, 30, s) * P.estel;
  };
  return st;
}
