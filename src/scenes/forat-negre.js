import * as THREE from 'three';
import viaLactiaUrl from '../assets/tex/via-lactia.webp';

// ─────────────────────────────────────────────────────────────
//  Forat negre de Schwarzschild. Unitats: rs = 1 (horitzó).
//
//  Abans cada píxel integrava la seva geodèsica (fins a 136 passos) a mitja resolució. Ara les trajectòries es
//  calculen UNA vegada per fotograma a la CPU, en una taula petita: u(φ) = 1/r per a cada angle de visió. Com que
//  Schwarzschild té simetria esfèrica, amb un sol observador n'hi ha prou amb una taula de dues dimensions; cada
//  píxel només la consulta. Per això es pot dibuixar a resolució completa fins i tot a la gamma baixa.
//  Idea de les taules: E. Bruneton, «Real-time High-Quality Rendering of Non-Rotating Black Holes» (2020). El codi és propi.
//
//   · FÍSICA: geodèsiques nul·les exactes (Binet: u'' = −u + 3/2·u²); disc pla a r ≥ 3 rs (ISCO) amb les imatges
//     n = 0, 1 i 2 (l'anell de fotons); Doppler i corriment gravitacional del gas en òrbita circular,
//     g = √(1 − 3M/r) / (1 − Ω·b); observador en caiguda lliure des de l'infinit (coordenades de Painlevé–Gullstrand),
//     vàlid també a dins de l'horitzó; cel desviat per la mateixa taula.
//   · APROXIMAT: temperatura de Novikov–Thorne en el límit newtonià, portada al visible; contrast comprimit
//     (si no, el costat que s'acosta seria 80 vegades més brillant que l'altre); gruix del disc amb tres capes.
//   · INVENTAT: la textura del gas, les estrelles del fons i les restes de la supernova. El forat no gira (no és Kerr).
// ─────────────────────────────────────────────────────────────
export const BH_SHADOW = 2.598; // 3√3/2: radi aparent de l'ombra vist de lluny
const R_IN = 3, R_OUT = 24;
const BC = 1.5 * Math.sqrt(3);
const NC = 321, NR = 200, FMAX = 3 * Math.PI + 0.3;

// ── Taula de trajectòries ────────────────────────────────────
// half float ràpid: taula per exponent (F. van Kortryk)
const HF = (() => {
  const b = new Uint16Array(512), s = new Uint8Array(512);
  for (let i = 0; i < 256; i++) {
    const e = i - 127;
    if (e < -27) { b[i] = 0; b[i | 256] = 0x8000; s[i] = s[i | 256] = 24; }
    else if (e < -14) { b[i] = 0x0400 >> (-e - 14); b[i | 256] = b[i] | 0x8000; s[i] = s[i | 256] = -e - 1; }
    else if (e <= 15) { b[i] = (e + 15) << 10; b[i | 256] = b[i] | 0x8000; s[i] = s[i | 256] = 13; }
    else { b[i] = 0x7c00; b[i | 256] = 0xfc00; s[i] = s[i | 256] = 24; }
  }
  return { b, s, f: new Float32Array(1) };
})();
const HFu = new Uint32Array(HF.f.buffer);
const half = (v) => { HF.f[0] = v; const x = HFu[0], e = (x >> 23) & 0x1ff; return HF.b[e] + ((x & 0x007fffff) >> HF.s[e]); };

export function createTaula() {
  const du = new Uint16Array(NC * NR), ds = new Uint16Array(NC);
  const mk = (d, h) => {
    const t = new THREE.DataTexture(d, NC, h, THREE.RedFormat, THREE.HalfFloatType);
    t.minFilter = t.magFilter = THREE.LinearFilter;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    t.generateMipmaps = false;
    return t;
  };
  const tu = mk(du, NR), ts = mk(ds, 1);
  const st = { u: tu, cel: ts, beta: 0, psiC: 0, eps: 1e-5, L0: 1, L1: 1, r: -1, n: 0 };
  // r: distància de l'observador (rs). L'angle ψ es mesura des de la direcció «cap enfora», en el sistema que cau
  st.calcula = (r) => {
    if (Math.abs(r - st.r) < r * 1.5e-4) return false;
    st.r = r;
    st.n++;
    const beta = (st.beta = Math.sqrt(1 / r));
    const R = Math.hypot(r, BC * beta), fi = Math.atan2(BC * beta, r);
    // Angle crític: el raig que queda voltant per sempre a r = 1,5 rs
    // (per sota de r = 1,5 la solució bona és l'altra branca: el raig crític ja va cap enfora)
    const as = Math.asin(Math.min(1, BC / R)), psiC = (st.psiC = r > 1.5 ? fi + Math.PI - as : fi + as);
    const ac = Math.PI - psiC;
    const eps = (st.eps = ac * 2.5e-4);
    st.L0 = Math.log(1 + ac / eps); // costat capturat
    st.L1 = Math.log(1 + psiC / eps); // costat que s'escapa
    const u0 = 1 / r, cap = Math.max(2, u0 * 1.6), h = FMAX / (NR - 1), m = (NC - 1) / 2;
    for (let i = 0; i < NC; i++) {
      const k = (i - m) / m;
      const d = eps * (Math.exp(Math.abs(k) * (k < 0 ? st.L0 : st.L1)) - 1);
      const psi = psiC - (k < 0 ? -d : d);
      const s = Math.max(Math.sin(psi), 1e-4), c = Math.cos(psi);
      let u = u0, v = Math.min(60, Math.max(-60, (-u0 * (c + beta)) / s)), finf = FMAX + 1.5, j = 0;
      const h2 = h / 2;
      for (; j < NR; j++) {
        du[j * NC + i] = half(u);
        const ua = u;
        // Dos passos de Verlet per fila
        for (let q = 0; q < 2; q++) {
          // Ja ha marxat cap a l'infinit: segueix recte (negatiu) perquè no torni a comptar com un disc fantasma
          if (u <= 0) { v = Math.min(v, -0.02); u += v * h2; continue; }
          const a = -u + 1.5 * u * u, un = u + v * h2 + 0.5 * a * h2 * h2;
          v += 0.5 * (a - un + 1.5 * un * un) * h2;
          u = un;
        }
        if (ua > 0 && u <= 0) finf = (j + ua / (ua - u)) * h;
        if (u > cap || u < -0.5) { j++; break; }
      }
      const fi1 = half(u > 0 ? cap : -0.5);
      for (; j < NR; j++) du[j * NC + i] = fi1;
      ds[i] = half(finf - psi); // desviació respecte de la línia recta: petita lluny del forat, i així no perd precisió
    }
    ds[m] = ds[m + 1];
    tu.needsUpdate = ts.needsUpdate = true;
    return true;
  };
  return st;
}

// ── Textura del gas (es cou un sol cop): R densitat · G filaments ────────────
// Files: log r entre la vora interior i l'exterior. Columnes: angle. Tot allargat en el sentit del gir.
function gasTex(NX = 1024, NY = 512) {
  const h01 = (i, s) => {
    let h = Math.imul(i + 1, 374761393) ^ Math.imul(s + 17, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  };
  // Soroll de valor periòdic en angle, amb una lleu espiral (cada anell de sota va una mica endarrerit)
  const capa = (seed, octs, out, esp) => {
    let amp = 0.5;
    for (const [cx, cy, a = 0.56] of octs) {
      const g = new Float32Array((cx + 1) * (cy + 2));
      for (let j = 0; j < cy + 2; j++) for (let i = 0; i <= cx; i++) g[j * (cx + 1) + i] = h01((j % cy) * cx + (i % cx), seed * 977 + cx * 31 + cy) - 0.5;
      for (let y = 0; y < NY; y++) {
        const fy = (y / NY) * cy, j = Math.floor(fy), ty = fy - j, sy = ty * ty * (3 - 2 * ty);
        const o = esp * (y / NY) * cx;
        for (let x = 0; x < NX; x++) {
          let fx = (x / NX) * cx + o; fx -= Math.floor(fx / cx) * cx;
          const i = Math.min(Math.floor(fx), cx - 1), tx = fx - i, sx = tx * tx * (3 - 2 * tx), p = j * (cx + 1) + i;
          const A = g[p] + (g[p + 1] - g[p]) * sx, B = g[p + cx + 1] + (g[p + cx + 2] - g[p + cx + 1]) * sx;
          out[y * NX + x] += (A + (B - A) * sy) * 2 * amp;
        }
      }
      amp *= a;
    }
    return out;
  };
  const n = NX * NY, F = () => new Float32Array(n);
  const grum = capa(3, [[5, 7], [11, 15], [23, 31], [47, 62]], F(), 0.35);
  const fil = capa(7, [[6, 44], [13, 90], [29, 180], [61, 256]], F(), 0.35);
  const fi = capa(13, [[17, 120, 0.7], [37, 200, 0.7], [90, 256]], F(), 0.35);
  const sol = capa(29, [[2, 13], [3, 29], [5, 60]], F(), 0.35);
  const d = new Uint8Array(n * 4), cl = (v) => Math.max(0, Math.min(255, v * 255));
  const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  for (let k = 0; k < n; k++) {
    const solc = ss(-0.3, 0.06, sol[k]); // anells foscos
    const dens = (0.5 + 0.75 * grum[k] + 0.62 * fil[k] + 0.3 * fi[k]) * (0.3 + 0.7 * solc);
    const rid = Math.pow(1 - Math.min(1, Math.abs(fil[k] * 1.5 + fi[k] * 0.7)), 5);
    d[k * 4] = cl(dens);
    d[k * 4 + 1] = cl(rid * (0.45 + 0.9 * (grum[k] + 0.35)));
    d[k * 4 + 2] = cl(0.5 + 0.8 * grum[k]);
    d[k * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(d, NX, NY, THREE.RGBAFormat);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.MirroredRepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

export function createForat(engine) {
  const low = engine.lowQuality;
  const taula = createTaula();
  const gas = gasTex(low ? 768 : 1024, 512);
  gas.anisotropy = Math.min(low ? 1 : 8, engine.renderer.capabilities.getMaxAnisotropy());
  const via = new THREE.TextureLoader().load(viaLactiaUrl);
  via.colorSpace = THREE.NoColorSpace;
  via.wrapS = THREE.RepeatWrapping;
  via.generateMipmaps = true;
  via.minFilter = THREE.LinearMipmapLinearFilter;
  const U = {
    uLut: { value: taula.u }, uCel: { value: taula.cel }, uGas: { value: gas }, uVia: { value: via },
    uCam: { value: new THREE.Vector3(0, 1, 40) }, uRay: { value: new THREE.Matrix3() }, uInvP: { value: new THREE.Vector4() },
    uRot: { value: new THREE.Matrix3() }, uTau: { value: new THREE.Vector4() }, uObs: { value: new THREE.Vector2() }, // (β, v)
    uPix: { value: 0.001 }, uClock: { value: 0 }, uDisk: { value: 0 }, uFace: { value: 0 }, uT0: { value: 4300 },
    uStar: { value: 0 }, uStarD: { value: new THREE.Vector3(0, -0.02, -1).normalize() }, uNeb: { value: new THREE.Vector2() }, uMw: { value: 1 }, uSt: { value: 1 }, uK: { value: 1 },
  };
  const mat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    defines: { CAPES: low ? 1 : 3, DENS: low ? '0.05' : '0.12', SUB: low ? 3 : 6, TMIN: low ? '0.03' : '0.004', ...(low && { BARAT: '0.7', MIDA: 'vec2(768.0, 512.0)' }) }, // gamma baixa: una sola capa de gas (20 % menys de feina, mateix aspecte)
    uniforms: U,
    // Triangle de pantalla completa: la direcció de cada raig surt de la càmera real (amb el seu desplaçament òptic)
    vertexShader: /* glsl */ `
      uniform mat3 uRay; uniform vec4 uInvP; varying vec3 vD;
      void main(){ vec2 p = position.xy; vD = uRay * vec3((p.x + uInvP.z) * uInvP.x, (p.y + uInvP.w) * uInvP.y, -1.0); gl_Position = vec4(p, 1.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      precision highp float;
      uniform sampler2D uLut; uniform sampler2D uCel; uniform sampler2D uGas; uniform sampler2D uVia;
      uniform vec3 uCam; uniform mat3 uRot; uniform vec4 uTau; uniform vec2 uObs;
      uniform float uPix; uniform float uClock; uniform float uDisk; uniform float uFace; uniform float uT0;
      uniform float uStar; uniform vec3 uStarD; uniform vec2 uNeb; uniform float uMw; uniform float uSt; uniform float uK;
      varying vec3 vD;
      const float PI = 3.14159265, TAU = 6.2831853;
      const float RIN = ${R_IN.toFixed(1)}, ROUT = ${R_OUT.toFixed(1)}, LIN = ${Math.log(R_IN).toFixed(5)}, LSP = ${Math.log(R_OUT / R_IN).toFixed(5)};

      // ── Consulta de la taula: δ = angle per sobre (+) o per sota (−) del raig crític
      float col(float d){
        float x = 0.5 + 0.5 * sign(d) * log(1.0 + abs(d) / uTau.y) / (d < 0.0 ? uTau.z : uTau.w);
        return (x * ${(NC - 1).toFixed(1)} + 0.5) / ${NC.toFixed(1)};
      }
      float traj(float x, float f){ return texture(uLut, vec2(x, (f * ${((NR - 1) / FMAX).toFixed(6)} + 0.5) / ${NR.toFixed(1)})).r; }

      vec3 cosNegre(float T){
        float t = clamp(T, 900.0, 30000.0) / 100.0; vec3 c;
        c.r = t <= 66.0 ? 1.0 : clamp(1.29293618 * pow(t - 60.0, -0.1332047592), 0.0, 1.0);
        c.g = t <= 66.0 ? clamp(0.39008157 * log(t) - 0.63184144, 0.0, 1.0) : clamp(1.12989086 * pow(t - 60.0, -0.0755148492), 0.0, 1.0);
        c.b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : clamp(0.54320678 * log(t - 10.0) - 1.19625408, 0.0, 1.0));
        return pow(c, vec3(2.2));
      }

      // ── Gas: flow-map de dues fases perquè la rotació de Kepler no l'enrotlli
      vec3 gas(float fi, float v, float w, vec2 gx, vec2 gy, float lod){
        const float T = 7.0;
        float a = uClock / T, p1 = fract(a), p2 = fract(a + 0.5), c1 = floor(a), c2 = floor(a + 0.5);
        vec2 u1 = vec2((fi + w * T * (p1 - 0.5)) / TAU + c1 * 0.371, v + c1 * 0.34), u2 = vec2((fi + w * T * (p2 - 0.5)) / TAU + c2 * 0.617 + 0.5, v + c2 * 0.34 + 0.17);
        // Capa del mig: filtre anisotròpic (els filaments es veuen molt de gairell). Les altres només porten grumolls grossos
        vec3 n1 = vec3(0.0), n2 = vec3(0.0);
        float k = abs(2.0 * p1 - 1.0); k = smoothstep(0.15, 0.85, k); // a estones només compta una de les dues fases
        #ifdef BARAT
        // Gamma baixa: una sola lectura amb el nivell triat a mà, en lloc del filtre anisotròpic (era més de la meitat del cost)
        if (lod < 0.0) {
          vec2 A = gx * MIDA, B = gy * MIDA; float s = dot(A, A) + dot(B, B), t = A.x * B.y - A.y * B.x;
          lod = max(0.5 * log2(0.5 * (s + sqrt(max(s * s - 4.0 * t * t, 0.0))) + 1e-9) - BARAT, 0.0);
        }
        if (k < 1.0) n1 = textureLod(uGas, u1, lod).rgb;
        if (k > 0.0) n2 = textureLod(uGas, u2, lod).rgb;
        #else
        if (lod < 0.0) { if (k < 1.0) n1 = textureGrad(uGas, u1, gx, gy).rgb; if (k > 0.0) n2 = textureGrad(uGas, u2, gx, gy).rgb; }
        else { n1 = textureLod(uGas, u1, lod).rgb; n2 = textureLod(uGas, u2, lod).rgb; }
        #endif
        return k <= 0.0 ? n1 : k >= 1.0 ? n2 : mix(n1, n2, k);
      }
      // Lluminositat i color del gas a r: temperatura × g
      float gDisc(float r, float bz){ return sqrt(max(1.0 - 1.5 / r, 0.0)) / max(1.0 - bz / sqrt(2.0 * r * r * r), 0.05); }
      vec3 llum(float r, float g){
        float F = (1.0 - sqrt(RIN * 0.965 / r)) / (r * r * r), Fm = ${((1 - Math.sqrt((R_IN * 0.965) / (R_IN * 49 / 36))) / Math.pow((R_IN * 49) / 36, 3)).toFixed(7)};
        float T = pow(max(F / Fm, 1e-4), 0.25) * g;
        vec3 k = cosNegre(min(uT0 * pow(T, 1.2), 5400.0)); float y = dot(k, vec3(0.3, 0.6, 0.1));
        return max(mix(vec3(y), k, 1.28), 0.0) * pow(T, 2.9) * mix(2.5, 1.7, uFace);
      }

      // ── Cel: Via Làctia i estrelles, en la direcció d on ve la llum de debò
      vec3 h3(vec3 p){ p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
      // Una capa d'estrelles: cel·les en una malla cúbica; com a molt una per cel·la. La petita mida angular fa que la lent
      // les estiri en arcs. C = covariància (estrella + píxel) al pla tangent
      vec3 capaE(vec3 d, vec3 dx, vec3 dy, float n, float prob, float s){
        vec3 a = abs(d); float m = max(a.x, max(a.y, a.z));
        float cara = m == a.x ? (d.x > 0.0 ? 0.0 : 1.0) : m == a.y ? (d.y > 0.0 ? 2.0 : 3.0) : (d.z > 0.0 ? 4.0 : 5.0);
        vec2 q = m == a.x ? d.yz : m == a.y ? d.xz : d.xy; q = q / m * n;
        vec2 c = floor(q); vec3 h = h3(vec3(c + 200.0, cara * 31.0 + n));
        if (h.z > prob) return vec3(0.0);
        vec2 s2 = (c + 0.22 + 0.56 * h.xy) / n;
        vec3 S = m == a.x ? vec3(sign(d.x), s2) : m == a.y ? vec3(s2.x, sign(d.y), s2.y) : vec3(s2, sign(d.z));
        S = normalize(S);
        vec3 t1 = normalize(cross(S, abs(S.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0))), t2 = cross(S, t1);
        vec2 e = vec2(dot(d, t1), dot(d, t2)), jx = vec2(dot(dx, t1), dot(dx, t2)), jy = vec2(dot(dy, t1), dot(dy, t2));
        const float K = 0.36;
        float A = s * s + K * (jx.x * jx.x + jy.x * jy.x), B = K * (jx.x * jx.y + jy.x * jy.y), D = s * s + K * (jx.y * jx.y + jy.y * jy.y);
        float det = max(A * D - B * B, 1e-16);
        float q2 = (D * e.x * e.x - 2.0 * B * e.x * e.y + A * e.y * e.y) / det;
        float f = pow(h.z / prob, 5.0) * 0.95 + 0.05;
        vec3 tint = mix(vec3(1.0, 0.72, 0.5), vec3(0.72, 0.84, 1.0), fract(h.x * 7.3 + h.y * 3.1));
        return tint * f * exp(-0.5 * q2) * (uPix * uPix * K + s * s) / sqrt(det);
      }
      vec3 cel(vec3 d, vec3 dx, vec3 dy){
        vec2 uv = vec2(atan(-d.z, d.x) / TAU, asin(clamp(d.y, -1.0, 1.0)) / PI + 0.5);
        float lod = log2(max(max(length(dx), length(dy)) * 163.0, 1.0));
        #ifdef BARAT
        vec3 v = textureLod(uVia, uv, max(lod, 0.9)).rgb; float l = dot(v, vec3(0.3, 0.5, 0.2)), det = v.g;
        #else
        vec3 v = textureLod(uVia, uv, max(lod, 1.6)).rgb; float l = dot(v, vec3(0.3, 0.5, 0.2));
        float det = textureLod(uVia, uv, max(lod, 0.4)).g;
        #endif
        float ml = smoothstep(0.16, 0.95, l) * (0.45 + 1.1 * det);
        vec3 mw = ml * ml * mix(vec3(0.34, 0.46, 0.78), vec3(1.0, 0.80, 0.60), smoothstep(0.25, 0.75, l)) * 0.085 + vec3(0.0007, 0.0010, 0.0020);
        vec3 st = capaE(d, dx, dy, 15.0, 0.5, 0.0007) * 2.6 + capaE(d, dx, dy, 46.0, 0.22 + 0.6 * l, 0.0005) * 0.7;
        return mw * uMw + st * uSt;
      }

      void main(){
        vec3 rd = normalize(vD);
        float r0 = length(uCam); vec3 e1 = uCam / r0;
        float c = dot(rd, e1); vec3 tg = rd - c * e1; float s = max(length(tg), 1e-6); vec3 e2 = tg / s;
        // De l'observador al sistema que cau (aberració)
        float q = 1.0 - uObs.y * c; float cr = (c - uObs.y) / q, sr = s * sqrt(1.0 - uObs.y * uObs.y) / q;
        float al = atan(sr, -cr), d = al - uTau.x; // uTau = (αc, ε, L0, L1)
        float px = max(length(vec2(dFdx(al), dFdy(al))), 1e-6);
        float x = col(d);
        float gobs = (1.0 + uObs.y * cr) / sqrt(1.0 - uObs.y * uObs.y) / max(1.0 + uObs.x * cr, 0.02);
        vec3 nn = cross(e1, e2);
        float bz = r0 * sr / max(1.0 + uObs.x * cr, 0.02) * nn.y; // moment angular del fotó en l'eix del gas

        // ── El fons (les derivades s'han de calcular fora de qualsevol branca)
        float fi = texture(uCel, vec2(x, 0.5)).r + PI - al;
        vec3 sd = uRot * (cos(fi) * e1 + sin(fi) * e2);
        vec3 sx = clamp(dFdx(sd), -0.4, 0.4), sy = clamp(dFdy(sd), -0.4, 0.4);
        float veu = smoothstep(-0.5 * px, 0.5 * px, d);
        vec3 fons = vec3(0.0);
        float gc = clamp(gobs, 0.0, 3.2), gs = gc * gc * gc;

        // ── El disc
        vec3 acc = vec3(0.0); float tr = 1.0;
        float M = max(length(vec2(e1.y, e2.y)), 1e-5), fm = atan(e2.y, e1.y), base = fm + 0.5 * PI;
        base += PI * (floor(-base / PI) + 1.0); // primer creuament, a (0, π]
        float u0 = traj(x, base), ra = 1.0 / max(u0, 0.02);
        vec2 hp = ra * vec2(cos(base) * e1.x + sin(base) * e2.x, cos(base) * e1.z + sin(base) * e2.z);
        vec2 hx = clamp(dFdx(hp), -40.0, 40.0), hy = clamp(dFdy(hp), -40.0, 40.0);
        if (uDisk > 0.001) {
          float r2 = max(dot(hp, hp), 1.0);
          vec2 gx = vec2((hp.x * hx.y - hp.y * hx.x) / r2 / TAU, dot(hp, hx) / r2 / LSP), gy = vec2((hp.x * hy.y - hp.y * hy.x) / r2 / TAU, dot(hp, hy) / r2 / LSP);
          for (int j = 0; j < CAPES; j++) {
            float h = float(CAPES / 2 - j);
            float f = base - asin(clamp(0.026 * h / M, -0.95, 0.95));
            if (f <= 0.0) continue;
            float u = traj(x, f);
            if (u <= 0.03 || u >= 0.345) continue;
            float r = 1.0 / u, v = (log(r) - LIN) / LSP;
            vec3 p = cos(f) * e1 + sin(f) * e2;
            vec3 n = gas(atan(p.z, p.x), v, 5.2 / (r * sqrt(r)), gx, gy, h == 0.0 ? -1.0 : 2.5);
            float vora = smoothstep(RIN - 0.03, RIN + 0.35, r) * (1.0 - smoothstep(mix(0.45, 0.18, uFace), 1.0, v + 0.16 * (n.b - 0.5)));
            float den = h == 0.0 ? n.r * 1.25 - DENS : (n.b - 0.47) * 1.9;
            float a = (1.0 - exp(-max(den, 0.0) * (h == 0.0 ? 4.2 : 1.6))) * vora;
            a *= mix(1.0, 0.93 - 0.3 * v, step(0.5, 1.0 - abs(h)));
            if (a < 0.002) continue;
            float g = gDisc(r, bz) * gobs;
            vec3 em = llum(r, g) * (0.07 + 0.75 * n.r * n.r * n.r + 1.9 * n.g * n.g + 0.25 * n.g) * (h == 0.0 ? 1.0 : 0.8);
            acc += tr * a * em * uDisk; tr *= 1.0 - a * uDisk;
          }
          // Imatges n = 1 i 2: la llum que ha fet mitja volta o una volta sencera. Són tan primes que dins d'un píxel
          // hi cap l'anell sencer: se'n calcula la fracció coberta amb unes quantes submostres
          if (d > -0.14 * uTau.x - 2.0 * px && d < uTau.x * 0.5 + 2.0 * px && tr > 0.01) {
            {
              float f = base + PI, ua = traj(col(d - 0.5 * px * 1.15), f); vec3 e = vec3(0.0); float cob = 0.0;
              for (int j = 1; j <= SUB; j++) {
                float ub = traj(col(d + px * 1.15 * (float(j) / float(SUB) - 0.5)), f);
                float lo = min(ua, ub), hi = max(ua, ub);
                float cv = clamp((min(hi, 1.0 / (RIN + 0.08)) - max(lo, 1.0 / 20.0)) / max(hi - lo, 1e-4), 0.0, 1.0);
                if (cv > 0.0) {
                  float r = 1.0 / clamp(0.5 * (ua + ub), 1.0 / 20.0, 1.0 / (RIN + 0.25)), v = (log(r) - LIN) / LSP;
                  vec3 p = cos(f) * e1 + sin(f) * e2; float n = 0.62;
                  n = textureLod(uGas, vec2((atan(p.z, p.x) + uClock * 0.35) / TAU, v), 3.0).r;
                  cv *= 1.0 - smoothstep(mix(0.5, 0.2, uFace), 1.0, v);
                  e += cv * llum(r, gDisc(r, bz) * gobs) * (0.3 + 0.9 * n); cob += cv;
                }
                ua = ub;
              }
              float a = cob / float(SUB) * 0.95;
              acc += tr * e / float(SUB) * uDisk * 1.2; tr *= 1.0 - a * uDisk;
            }
            // n = 2: més prima que un píxel (un 0,2 % de l'ombra). Es reparteix la seva llum entre els píxels que toca
            float am = uTau.x * 0.0026, z = d / max(px * 0.62, am);
            acc += tr * exp(-0.5 * z * z) * min(am / px, 1.0) * llum(4.2, gDisc(4.2, bz) * gobs) * uDisk * 1.5;
          }
          // Halo de l'òptica: només cap enfora, l'ombra queda negra
          if (d > 0.0) acc += vec3(1.0, 0.42, 0.13) * uDisk * 0.011 * exp(-d / uTau.x * 1.5) * tr * veu;
        }
        if (veu > 0.001 && tr > TMIN) {
          fons = cel(sd, sx, sy);
          if (uNeb.x > 0.001) { // restes de la supernova, desviades també per la lent
            vec2 w = sd.xy / (0.4 + uNeb.y * 0.5); vec3 n = texture(uGas, w * vec2(0.9, 0.55) + 0.31).rgb, m = texture(uGas, w.yx * vec2(1.3, 0.8) + n.b * 0.16).rgb;
            float R = length(sd.xy - vec2(0.0, 0.0)) / (0.16 + 0.17 * uNeb.y) + (n.b - 0.5) * 0.7, clo = smoothstep(1.25, 0.95, R) * smoothstep(0.25, 0.9, R) * step(sd.z, 0.0);
            vec3 cn = mix(vec3(0.95, 0.20, 0.06), vec3(0.16, 0.42, 0.85), smoothstep(0.35, 0.7, m.b));
            fons += cn * (0.03 + 0.75 * m.g * m.g * n.r + 0.12 * pow(m.r, 4.0)) * clo * uNeb.x;
          }
          if (uStar > 0.001) { // l'estrella de darrere del forat: vista directa, un punt; desviada, un anell
            vec3 e = sd - uStarD; float ds = dot(e, e);
            fons += (vec3(0.95, 0.97, 1.0) * exp(-ds / 0.000022) * 4.0 + vec3(0.42, 0.6, 1.0) * exp(-sqrt(ds) / 0.010) * 0.22) * uStar;
          }
          vec3 desp = gobs > 1.0 ? mix(vec3(1.0), vec3(0.72, 0.86, 1.25), clamp(gobs - 1.0, 0.0, 1.0)) : mix(vec3(1.25, 0.62, 0.3), vec3(1.0), clamp(gobs * 1.4 - 0.4, 0.0, 1.0));
          fons *= min(gs, 9.0) * desp;
        }
        vec3 res = acc + tr * veu * fons;
        if (!(res.r + res.g + res.b < 1e4)) res = vec3(0.0); // cap NaN: el bloom l'escamparia per tota la pantalla
        gl_FragColor = vec4(min(res, 14.0) * uK, 1.0);
      }`,
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const quad = new THREE.Mesh(g, mat);
  quad.frustumCulled = false;
  quad.renderOrder = -20;
  const quadC = new THREE.Vector3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), m4 = new THREE.Matrix4();
  const buf = new THREE.Vector2();
  return {
    mesh: quad, mat, U, taula,
    // centre i gir: posició i orientació del forat al món · cau: 0 observador quiet, 1 en caiguda lliure
    prepara(camera, centre, gir, cau) {
      camera.updateMatrixWorld();
      q0.copy(gir).invert();
      quadC.copy(camera.position).sub(centre).applyQuaternion(q0);
      const r = Math.max(quadC.length(), 0.02);
      U.uCam.value.copy(quadC);
      q1.copy(q0).multiply(camera.quaternion);
      U.uRay.value.setFromMatrix4(m4.makeRotationFromQuaternion(q1));
      U.uRot.value.setFromMatrix4(m4.makeRotationFromQuaternion(gir));
      const e = camera.projectionMatrix.elements;
      U.uInvP.value.set(1 / e[0], 1 / e[5], e[8], e[9]);
      taula.calcula(r);
      U.uTau.value.set(Math.PI - taula.psiC, taula.eps, taula.L0, taula.L1);
      U.uObs.value.set(taula.beta, (1 - cau) * Math.min(taula.beta, 0.995));
      engine.renderer.getDrawingBufferSize(buf);
      U.uPix.value = 2 / e[5] / buf.y;
      return r;
    },
  };
}
