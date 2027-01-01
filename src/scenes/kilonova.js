import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { crono, sat, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  GW170817: dues estrelles de neutrons es deformen per marea, xoquen i, 1,7 s després, surt l'esclat
//  de raigs gamma pel raig. El núvol que en queda (la kilonova) comença blau i es torna vermell: a la
//  realitat, en uns dies; aquí, en uns segons. Tot es calcula raig a raig dins d'una bola.
// ─────────────────────────────────────────────────────────────
const S0 = 6.6, S1 = 1.75, TF = 5.6; // separació inicial i final (en radis d'estrella) i segons fins al xoc
const TC = TF / (1 - Math.pow(S1 / S0, 4));
export const GAMMA = 1.7; // Abbott et al., ApJL 848, L13 (2017): 1,74 ± 0,05 s
const RB = 15;

export function createKilonova(engine, { onXoc, onGamma, onInici } = {}) {
  const low = engine.lowQuality;
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    defines: { PASSOS: low ? 20 : engine.tier.aa === 'msaa' ? 52 : 36 },
    uniforms: {
      uO: { value: new THREE.Vector3() }, uSep: { value: S0 }, uFi: { value: 0 }, uUnio: { value: 0 }, uEstr: { value: 1 },
      uR: { value: 0 }, uEdat: { value: 0 }, uNuvol: { value: 0 }, uJet: { value: 0 }, uJetL: { value: 0 }, uT: { value: 0 }, uK: { value: 1 }, uCua: { value: 0 }, uGir: { value: new THREE.Vector4() }, uDef: { value: new THREE.Vector3(1, 1, 1) },
    },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform vec3 uO; uniform float uSep; uniform float uFi; uniform float uUnio; uniform float uEstr; uniform float uR; uniform float uEdat;
      uniform vec4 uGir; uniform vec3 uDef; uniform float uNuvol; uniform float uJet; uniform float uJetL; uniform float uT; uniform float uK; uniform float uCua;
      varying vec3 vP;
      vec2 toca(vec3 o, vec3 d, float r){ float b = dot(o, d), c = dot(o, o) - r * r, h = b * b - c; if (h < 0.0) return vec2(1.0, -1.0); h = sqrt(h); return vec2(-b - h, -b + h); }
      // Dues estrelles estirades l'una cap a l'altra; quan es toquen, es fonen en una de sola, aplanada
      // (el que és igual per a tots els píxels arriba fet: uGir = cos φ, sin φ, mitja separació, radi de la fusió · uDef = deformació)
      float forma(vec3 p){
        vec3 q = vec3(uGir.x * p.x + uGir.y * p.z, p.y, -uGir.y * p.x + uGir.x * p.z), k = uDef.xyy;
        float a = length((q - vec3(uGir.z, 0.0, 0.0)) * k) - 1.0, b = length((q + vec3(uGir.z, 0.0, 0.0)) * k) - 1.0;
        float m = clamp(0.5 + 0.5 * (b - a) / uGir.w, 0.0, 1.0);
        float d = mix(b, a, m) - uGir.w * m * (1.0 - m);
        if (uUnio > 0.0) d = mix(d, length(q * vec3(0.72, 1.12, 0.92)) - 1.0, uUnio); // la fusió: gira i encara no és rodona
        return d * 0.8;
      }
      void main(){
        vec3 d = normalize(vP - uO);
        vec2 T = toca(uO, d, ${RB.toFixed(1)});
        if (T.y < 0.0) discard;
        T.x = max(T.x, 0.0);
        vec3 col = vec3(0.0); float al = 0.0;
        float soroll = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
        // ── Estrelles
        float ts = 1e5;
        if (uEstr > 0.001) {
          // Només els raigs que passen per una bola al voltant d'alguna de les dues estrelles
          vec3 h = vec3(uGir.x, 0.0, uGir.y) * uGir.z;
          vec2 ta = toca(uO - h, d, uDef.z), tb = toca(uO + h, d, uDef.z), t2 = vec2(1.0, -1.0);
          if (ta.y > 0.0) t2 = ta;
          if (tb.y > 0.0) t2 = t2.y > 0.0 ? vec2(min(t2.x, tb.x), max(t2.y, tb.y)) : tb;
          if (t2.y > 0.0) {
            float t = max(t2.x, 0.0);
            for (int i = 0; i < 56; i++) {
              float h = forma(uO + d * t);
              if (h < 0.004 || t > t2.y) break;
              t += h;
            }
            if (t < t2.y) {
              ts = t;
              vec3 p = uO + d * t; vec2 e = vec2(0.01, -0.01);
              vec3 n = normalize(e.xyy * forma(p + e.xyy) + e.yyx * forma(p + e.yyx) + e.yxy * forma(p + e.yxy) + e.xxx * forma(p + e.xxx));
              float mu = max(dot(n, -d), 0.0);
              float gran = snoise(p * 5.0 + uT * 0.6) * 0.5 + snoise(p * 12.0 - uT) * 0.25;
              float xoc = exp(-dot(p, p) * 0.9) * smoothstep(3.0, 1.75, uSep);
              vec3 c = mix(vec3(0.05, 0.13, 0.48), vec3(0.42, 0.62, 1.0), pow(mu, 0.9)) * (0.18 + 0.95 * mu) * (1.0 + gran * 0.45);
              c += vec3(1.0, 0.85, 0.7) * (xoc * 1.6 + uUnio * 1.1 * mu);
              col = c * uEstr; al = uEstr;
            }
          }
        }
        // ── Cues de marea: matèria arrencada, al pla de l'òrbita
        if (uCua > 0.001 && abs(d.y) > 1e-4) {
          float t = -uO.y / d.y; vec3 p = uO + d * t; float r = length(p.xz);
          if (t > 0.0 && t < ts && r < 9.0) {
            float a = atan(p.z, p.x) - uFi + 2.1 * log(max(r, 0.6));
            float br = pow(0.5 + 0.5 * cos(2.0 * a), 9.0);
            float m = br * smoothstep(0.9, 1.6, r) * smoothstep(1.5 + 7.0 * uCua, 1.0 + 4.0 * uCua, r) / (0.5 + r * 0.6);
            m *= 0.8 + 0.35 * snoise(vec3(a * 2.0, r * 2.2, uT * 0.3)) + 0.2 * snoise(vec3(a * 5.0, r * 5.0, uT * 0.5));
            col += vec3(0.34, 0.52, 1.0) * max(m, 0.0) * uCua * 1.7 * (1.0 - uNuvol * 0.8);
          }
        }
        // ── Núvol i raig
        if (uNuvol > 0.001 || uJet > 0.001) {
          vec3 cn = vec3(0.0); float tr = 1.0;
          float dt = (T.y - T.x) / float(PASSOS), t = T.x + dt * soroll;
          vec2 V = toca(uO, d, max(uR, 0.01));
          float dv = V.y > V.x ? (V.y - max(V.x, 0.0)) / float(PASSOS) : 0.0;
          if (uNuvol > 0.001 && dv > 0.0) {
            float s = max(V.x, 0.0) + dv * soroll;
            for (int i = 0; i < PASSOS; i++) {
              if (s > ts || tr < 0.03) break;
              vec3 q = (uO + d * s) / uR; float r = length(q), pol = abs(q.y) / max(r, 1e-3);

#ifdef LLEGIT
              float n = fbm3(q * 3.4 + 3.0 - uT * 0.005) * 1.22;
#else
              float n = snoise(q * 2.6 + 3.0) * 0.6 + snoise(q * 6.1 - uT * 0.02) * 0.32 + snoise(q * 13.0) * 0.16;
#endif
              float vora = 0.86 + 0.16 * n;
              if (r > vora) { s += dv; continue; } // aquí no hi ha gas
              float fil = 1.0 - abs(snoise(q * 3.7 + 9.0 + 0.5 * n));                 // filaments
              float ro = smoothstep(vora, vora - 0.4, r) * (0.10 + 0.55 * smoothstep(0.2, 0.8, r));
              ro *= 0.25 + 1.5 * fil * fil * smoothstep(-0.5, 0.6, n);
              float blau = smoothstep(0.35, 0.95, pol) ;
              vec3 cb = mix(vec3(0.06, 0.26, 1.0), vec3(0.50, 0.16, 0.62), uEdat), cr = mix(vec3(0.22, 0.34, 1.0), vec3(1.0, 0.10, 0.015), smoothstep(0.0, 0.75, uEdat));
              vec3 c = mix(cr, cb, blau * (1.0 - 0.45 * uEdat));
              c *= (0.22 + 3.2 * exp(-r * r * 4.5) + 0.9 * pow(fil, 4.0)) * mix(1.25, 0.95, uEdat); // escalfat des de dins
              float a = 1.0 - exp(-ro * dv / uR * 5.0);
              cn += tr * a * c; tr *= 1.0 - a * 0.85;
              s += dv;
            }
          }
          if (uJet > 0.001) {
            vec3 cj = vec3(0.0);
            // Raig: dos feixos estrets per l'eix de gir; distància mínima entre el raig de visió i l'eix
            float a = d.y, b = dot(uO, d); float den = 1.0 - a * a;
            float s = (a * uO.y - b) / max(den, 1e-3); vec3 p = uO + d * s; float y = p.y;
            float w = 0.10 + 0.05 * abs(y), rr = length(p.xz) / w;
            float cap = smoothstep(uJetL, uJetL * 0.82, abs(y)) * smoothstep(0.4, 1.4, abs(y));
            cj = (vec3(0.42, 0.62, 1.0) * exp(-rr * rr * 1.2) * 1.5 + vec3(0.10, 0.22, 1.0) * exp(-rr * 0.9) * 0.45) * cap / (0.6 + abs(y) * 0.12);
            cj *= 0.9 + 0.18 * snoise(vec3(0.0, y * 0.7 - uT * 5.0, 1.0));
            cn += cj * uJet * (0.25 + 0.75 * tr);
          }
          col = col * tr + cn * mix(uNuvol, 1.0, step(uNuvol, 0.001)); al = 1.0 - (1.0 - al) * mix(1.0, tr, uNuvol);
        }
        gl_FragColor = vec4(col * uK, al * uK);
      }`,
  });
  const bola = new THREE.Mesh(new THREE.SphereGeometry(RB, 48, 32), mat);
  const group = new THREE.Group();
  group.position.copy(W.KN);
  group.rotation.set(0.32, 0, -0.38); // l'eix del raig, inclinat
  group.add(bola);

  const rel = crono(engine), inv = new THREE.Matrix4();
  let fet = 0;
  const st = { group, n: 2 };
  st.update = (t, dt, P, camera) => {
    const on = P.kn > 0.01;
    group.visible = on;
    const s = rel.pas(dt, P.kn > 0.95 && P.dim < 0.3);
    if (!on || s === 0) fet = 0;
    if (!on) { st.n = 2; return; }
    const viu = !engine.quiet;
    if (viu && fet === 0 && s > 0.05) { fet = 1; onInici?.(TF); }
    if (viu && fet === 1 && s >= TF) { fet = 2; onXoc?.(); }
    if (viu && fet === 2 && s >= TF + GAMMA) { fet = 3; onGamma?.(); }
    st.n = s < TF ? 0 : s < TF + GAMMA ? 1 : 2;
    const u = mat.uniforms;
    // Òrbita: la mateixa llei que la fusió de forats negres (separació ∝ (1 − t/T)^¼)
    const x = Math.min(s, TF) / TC;
    const sep = S0 * Math.pow(1 - x, 0.25);
    const w0 = 0.95; // rad/s al començament
    u.uFi.value = ((w0 * TC * 8) / 5) * (1 - Math.pow(1 - x, 5 / 8)) + (s > TF ? (s - TF) * 7 : 0);
    const d = s - TF; // segons des del xoc
    u.uSep.value = Math.max(sep, 0.01) * (d > 0 ? Math.exp(-d * 4) : 1);
    u.uUnio.value = suau(0.05, 0.5, d);
    const sp = u.uSep.value, fi = u.uFi.value, e = 0.42 * Math.pow(S1 / Math.max(sp, S1), 2.6) /* un cop es toquen, ja no s'estiren més */, kk = 0.05 + 0.75 * suau(-3.4, -1.8, -sp);
    u.uGir.value.set(Math.cos(fi), Math.sin(fi), sp / 2, kk);
    u.uDef.value.set(1 / (1 + e), 1 / (1 - e * 0.3), Math.max(1 + e + kk * 0.3, u.uUnio.value > 0 ? 1.45 : 0) + 0.03);
    u.uEstr.value = 1 - suau(0.8, 2.2, d);
    u.uCua.value = suau(-1.6, 0.4, d) * (1 - suau(1.2, 3.5, d));
    u.uR.value = 0.9 + 5.3 * (1 - Math.exp(-Math.max(d, 0) / 5.5));
    u.uNuvol.value = suau(0.1, 1.2, d) * (1 - 0.18 * suau(10, 26, d));
    u.uEdat.value = suau(3.2, 15, d);
    const j = suau(0.6, GAMMA, d);
    u.uJetL.value = 1 + 12.5 * j;
    u.uJet.value = j * (1.0 + 2.2 * Math.exp(-Math.pow((d - GAMMA) / 0.35, 2))) * (1 - suau(4, 10, d));
    u.uT.value = t;
    u.uK.value = sat(P.kn);
    group.updateWorldMatrix(true, false);
    u.uO.value.copy(camera.position).applyMatrix4(inv.copy(group.matrixWorld).invert());
  };
  return st;
}
