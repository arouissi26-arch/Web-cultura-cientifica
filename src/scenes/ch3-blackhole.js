import * as THREE from 'three';
import m87Url from '../assets/media/eht-m87-square.jpg';
import sgraUrl from '../assets/media/eht-sgra-square.jpg';
import { NOISE } from './glsl.js';
import { createCollapse } from './collapse.js';
import { createEht } from './eht.js';
import { W } from '../core/world.js';

// ─────────────────────────────────────────────────────────────
//  Capítol 3: el forat negre.
//  Unitats: radi de Schwarzschild rs = 1 (horitzó). L'ombra (vista de lluny) fa 3√3/2 ≈ 2,6 rs:
//  unes 2,6 vegades el radi de l'horitzó. El disc comença a l'última òrbita estable (ISCO = 3 rs).
//  Què és física i què no (també a INVESTIGACION-AGUJERO-NEGRO.md):
//   · FÍSICA: geodèsiques de Schwarzschild (cada píxel), imatges secundàries del disc (n = 1, 2),
//     Doppler relativista + corriment gravitacional (g), intensitat bolomètrica ∝ g⁴, color de cos
//     negre a la temperatura observada g·T, perfil de temperatura de Novikov–Thorne en l'aproximació
//     newtoniana (parell nul a l'ISCO), aberració i Doppler d'un observador que cau (caiguda).
//   · APROXIMAT: la temperatura absoluta s'escala perquè caigui al visible (un disc real al voltant
//     d'un forat negre supermassiu emet sobretot en ultraviolat); la imatge passa per un estirament
//     de contrast (I^0,6), com les imatges astronòmiques, perquè la vora exterior no desaparegui.
//   · INVENTAT: la textura turbulenta del gas i el raig (jet).
// ─────────────────────────────────────────────────────────────
export const BH_SHADOW = 2.6;
const R_IN = 3.0; // ISCO de Schwarzschild: 6GM/c² = 3 rs
const R_OUT = 24;

// Soroll periòdic en (φ, log r) per a la turbulència del disc: filaments allargats en la direcció
// de la rotació. Es calcula un sol cop (amb mipmaps: sense parpelleig quan es veu lluny).
function diskNoise(NX = 512, NY = 256) {
  const data = new Uint8Array(NX * NY * 4);
  const layer = (seed, octs) => {
    const out = new Float32Array(NX * NY);
    let amp = 0.5;
    for (const [cx, cy] of octs) {
      const g = new Float32Array(cx * cy);
      for (let i = 0; i < g.length; i++) {
        let h = Math.imul(i + 1, 374761393) ^ Math.imul(seed * 977 + cx * 31 + cy, 668265263);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        g[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      }
      const at = (i, j) => g[(j % cy) * cx + (i % cx)];
      for (let y = 0; y < NY; y++) {
        const fy = (y / NY) * cy, j = Math.floor(fy), ty = fy - j, sy = ty * ty * (3 - 2 * ty);
        for (let x = 0; x < NX; x++) {
          const fx = (x / NX) * cx, i = Math.floor(fx), tx = fx - i, sx = tx * tx * (3 - 2 * tx);
          const a = at(i, j) + (at(i + 1, j) - at(i, j)) * sx;
          const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * sx;
          out[y * NX + x] += (a + (b - a) * sy - 0.5) * 2 * amp;
        }
      }
      amp *= 0.55;
    }
    return out;
  };
  // R: grumolls (escala gran) · G: filaments prims (molt més fins en radi que en angle)
  const A = layer(3, [[5, 6], [10, 12], [20, 24], [40, 48]]);
  const B = layer(7, [[8, 40], [16, 80], [32, 160], [64, 256]]);
  for (let k = 0; k < NX * NY; k++) {
    data[k * 4] = Math.max(0, Math.min(255, (A[k] * 0.5 + 0.5) * 255));
    data[k * 4 + 1] = Math.max(0, Math.min(255, (B[k] * 0.5 + 0.5) * 255));
    data[k * 4 + 3] = 255;
  }
  const t = new THREE.DataTexture(data, NX, NY, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.LinearFilter;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}

// Halton (2, 3): desplaçaments subpíxel per a l'antialiàsing temporal
const HALTON = Array.from({ length: 8 }, (_, i) => {
  const h = (b, n) => {
    let f = 1, r = 0;
    for (let k = n; k > 0; k = Math.floor(k / b)) {
      f /= b;
      r += f * (k % b);
    }
    return r;
  };
  return [h(2, i + 1) - 0.5, h(3, i + 1) - 0.5];
});

const FULLSCREEN_VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`;

export function createBlackHole(engine, { reducedMotion = false, ull } = {}) {
  const group = new THREE.Group();
  const low = engine.lowQuality;

  // ── Disc de partícules: NOMÉS sense traçat de raigs (?nobh) ─────
  // Amb el traçat, el disc el dibuixa el mateix shader (un sol disc: res dins de l'ombra).
  const N = low ? 22000 : 44000;
  const aR = new Float32Array(N);
  const aA = new Float32Array(N);
  const aY = new Float32Array(N);
  const aS = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = R_IN + (R_OUT - R_IN) * Math.pow(Math.random(), 1.7);
    aR[i] = r;
    aA[i] = Math.random() * Math.PI * 2;
    const g = (Math.random() + Math.random() + Math.random() - 1.5) * 0.6;
    aY[i] = g * (0.06 + 0.025 * r);
    aS[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
  geo.setAttribute('aA', new THREE.BufferAttribute(aA, 1));
  geo.setAttribute('aY', new THREE.BufferAttribute(aY, 1));
  geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  const diskMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uClock: { value: 0 }, uPixel: { value: 1 }, uAlpha: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aR; attribute float aA; attribute float aY; attribute float aS;
      uniform float uClock; uniform float uPixel; uniform float uAlpha;
      varying vec3 vCol; varying float vA;
      void main(){
        float w = 9.0 * pow(aR, -1.5);
        float ang = aA + uClock * w;
        vec3 p = vec3(cos(ang) * aR, aY, sin(ang) * aR);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        vec3 vel = normalize(mat3(modelMatrix) * vec3(-sin(ang), 0.0, cos(ang)));
        vec3 toCam = normalize(cameraPosition - wp.xyz);
        float beam = pow(1.0 + 0.62 * dot(vel, toCam), 3.0);
        float t = smoothstep(${R_IN.toFixed(1)}, ${R_OUT.toFixed(1)}, aR);
        vCol = mix(mix(vec3(1.0, 0.9, 0.72) * 3.2, vec3(1.0, 0.45, 0.12) * 1.3, smoothstep(0.0, 0.35, t)), vec3(0.4, 0.06, 0.02) * 0.55, smoothstep(0.35, 1.0, t));
        vA = uAlpha * beam * (0.35 + 0.65 * aS);
        float s = (0.55 + aS * 1.3) * uPixel * (90.0 / -mv.z);
        float m = 1.5 * uPixel;
        vA *= min(1.0, s * s / (m * m));
        gl_PointSize = max(s, m);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vCol * smoothstep(0.5, 0.05, d) * vA * 0.42, 1.0);
      }
    `,
  });
  const disk = new THREE.Points(geo, diskMat);
  disk.frustumCulled = false;

  const diskGroup = new THREE.Group();
  diskGroup.position.copy(W.B);
  diskGroup.rotation.set(0.04, 0, 0.1);
  diskGroup.add(disk);
  group.add(diskGroup);

  // ── Raig (jet): plasma que surt pels pols ──────────────
  // M87* en té un de real (uns 5.000 anys llum). Aquesta forma i aquest color són INVENTATS.
  const jetMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){
        vP = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uAlpha;
      varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){
        float h = abs(vP.y) / 110.0;
        float core = pow(abs(dot(normalize(vN), vV)), 3.5);
        float n = snoise(vec3(vP.x * 0.35, abs(vP.y) * 0.07 - uTime * 1.6, vP.z * 0.35)) * 0.5 + 0.5;
        float knots = snoise(vec3(0.0, abs(vP.y) * 0.025 - uTime * 0.5, 3.0)) * 0.5 + 0.5;
        float a = core * (0.1 + 0.9 * n * n) * (0.5 + knots) * smoothstep(0.03, 0.3, h) * pow(1.0 - h, 1.3) * uAlpha;
        vec3 col = mix(vec3(0.62, 0.72, 1.0), vec3(0.42, 0.38, 1.0), h);
        gl_FragColor = vec4(col * a * 0.32, 1.0);
      }`,
  });
  const jetGeo = new THREE.CylinderGeometry(3.4, 0.5, 110, 48, 32, true);
  jetGeo.translate(0, 55 + 2.5, 0);
  const jetUp = new THREE.Mesh(jetGeo, jetMat);
  const jetDown = new THREE.Mesh(jetGeo, jetMat);
  jetDown.rotation.x = Math.PI;
  jetUp.renderOrder = jetDown.renderOrder = 2;
  jetUp.frustumCulled = jetDown.frustumCulled = false;
  const jet = new THREE.Group();
  jet.add(jetUp, jetDown);
  jet.visible = false;
  diskGroup.add(jet);

  // ── Estrella de fons darrere del forat (arribada: es veu deformada abans que el disc) ──
  // Només a la capa 1: no es dibuixa directament, només a través de la lent (cubemap).
  const starMat = new THREE.SpriteMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const g = c.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.18, 'rgba(210,225,255,0.85)');
    gr.addColorStop(0.5, 'rgba(120,150,255,0.15)');
    gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
    starMat.map = new THREE.CanvasTexture(c);
  }
  const bgStar = new THREE.Sprite(starMat);
  bgStar.scale.setScalar(26);
  bgStar.position.set(W.B.x, W.B.y - 15, W.B.z - 700);
  bgStar.layers.set(1);
  group.add(bgStar);

  // ── Forat negre de Schwarzschild amb traçat de raigs ─────
  // Cada píxel llança un fotó cap enrere i n'integra la geodèsica (a = −1,5·h²·r/|r|⁵, exacta per
  // a Schwarzschild en coordenades on la trajectòria és una corba plana). Si creua el disc (fins a
  // 3 cops: imatge directa i subanells n = 1 i 2) hi suma l'emissió; si escapa, mostra el cel real
  // capturat en un cubemap: la lent gravitacional és autèntica, no un efecte de pantalla.
  const RB = 64;
  const useRay = !/[?&]nobh\b/.test(location.search);
  const cubeRT = new THREE.WebGLCubeRenderTarget(low ? 384 : 768, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cubeCam = new THREE.CubeCamera(1, 12000, cubeRT);
  cubeCam.children.forEach((c) => c.layers.set(1));
  const noiseTex = diskNoise();
  const rayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    defines: { STEPS: low ? 96 : 136, DPHI: low ? '0.095' : '0.07', UESC: '0.025' },
    uniforms: {
      uCamL: { value: new THREE.Vector3() },
      uRot: { value: new THREE.Matrix3() },
      uSky: { value: cubeRT.texture },
      uNoise: { value: noiseTex },
      uClock: { value: 0 },
      uDisk: { value: 0 },
      uAlpha: { value: 0 },
      uFace: { value: 0 },
      uT0: { value: 7000 },
      uPixAng: { value: 0.002 },
      uObsB: { value: 0 },  // velocitat de caiguda de l'observador (β), cap al forat
      uObsG: { value: 1 },  // blueshift gravitacional per a un observador estàtic a la seva posició
    },
    vertexShader: /* glsl */ `
      varying vec3 vPosL;
      void main(){ vPosL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uCamL; uniform mat3 uRot; uniform samplerCube uSky; uniform sampler2D uNoise;
      uniform float uClock; uniform float uDisk; uniform float uAlpha; uniform float uFace;
      uniform float uT0; uniform float uPixAng; uniform float uObsB; uniform float uObsG;
      varying vec3 vPosL;
      const float RIN = ${R_IN.toFixed(1)};
      const float ROUT = ${R_OUT.toFixed(1)};
      const float RB = ${RB.toFixed(1)};
      const float TAU = 6.2831853;

      // Color d'un cos negre (aproximació de T. Helland a la corba de Planck, sRGB → lineal),
      // normalitzat a luminància 1: el color; la brillantor va a part.
      vec3 blackbody(float T){
        float t = clamp(T, 1000.0, 40000.0) / 100.0;
        vec3 c;
        c.r = t <= 66.0 ? 1.0 : clamp(1.29293618 * pow(t - 60.0, -0.1332047592), 0.0, 1.0);
        c.g = t <= 66.0 ? clamp(0.39008157 * log(t) - 0.63184144, 0.0, 1.0) : clamp(1.12989086 * pow(t - 60.0, -0.0755148492), 0.0, 1.0);
        c.b = t >= 66.0 ? 1.0 : (t <= 19.0 ? 0.0 : clamp(0.54320678 * log(t - 10.0) - 1.19625408, 0.0, 1.0));
        c = pow(c, vec3(2.2));
        return c / max(dot(c, vec3(0.2126, 0.7152, 0.0722)), 1e-3);
      }

      // Perfil de Novikov–Thorne (aproximació newtoniana, parell nul a l'ISCO):
      // F(r) ∝ r⁻³ (1 − √(r_in/r)), T ∝ F^¼. Màxim a r = 49/36 · r_in.
      float tempProfile(float r){
        float F = (1.0 - sqrt(RIN / r)) / (r * r * r);
        float rm = RIN * 49.0 / 36.0;
        float Fm = (1.0 - sqrt(RIN / rm)) / (rm * rm * rm);
        return pow(max(F / Fm, 0.0), 0.25);
      }

      // Turbulència que gira amb el gas (Kepler: més ràpid a dins) sense «enrotllar-se»:
      // flow-map amb dues fases desfasades mig cicle (cada una es reinicia quan el seu pes és 0).
      vec2 turb(float phi, float rr, float lod){
        float w = 9.0 * pow(rr, -1.5);
        const float T = 2.6;
        float p1 = fract(uClock / T), p2 = fract(uClock / T + 0.5);
        float c1 = floor(uClock / T), c2 = floor(uClock / T + 0.5);
        float y = log(rr) * 0.9;
        vec2 uv1 = vec2((phi - w * T * p1) / TAU + c1 * 0.371, y + c1 * 0.193);
        vec2 uv2 = vec2((phi - w * T * p2) / TAU + c2 * 0.371 + 0.5, y + c2 * 0.193 + 0.5);
        vec2 n1 = textureLod(uNoise, uv1, lod).rg;
        vec2 n2 = textureLod(uNoise, uv2, lod).rg;
        float k = abs(2.0 * p1 - 1.0); // pes de la fase 2 (la fase 1 val 0 quan es reinicia)
        return mix(n1, n2, k);
      }

      vec4 diskAt(vec3 hp, float rr, vec3 dir, float dist){
        float phi = atan(hp.z, hp.x);
        // Nivell de detall: quants texels hi ha en un píxel (evita l'aliàsing dels filaments)
        float texPerUnit = max(256.0 * 0.9 / rr, 512.0 / (TAU * rr));
        float lod = log2(max(texPerUnit * uPixAng * dist, 1.0));
        vec2 n = turb(phi, rr, lod);
        float dens = smoothstep(RIN, RIN + 0.5, rr) * (1.0 - smoothstep(ROUT * 0.55, ROUT, rr));
        dens *= clamp(0.35 + 0.9 * (n.x - 0.5) + 0.75 * (n.y - 0.5) + 0.45, 0.0, 1.25);
        dens *= mix(1.0, exp(-(rr - RIN) * 0.32), uFace);
        // Relativitat: gas en òrbita circular. β = √(rs / 2(r − rs)) respecte d'un observador estàtic
        vec3 vdir = normalize(vec3(-hp.z, 0.0, hp.x));
        float beta = sqrt(0.5 / (rr - 1.0));
        float gam = inversesqrt(1.0 - beta * beta);
        float D = 1.0 / (gam * (1.0 - beta * dot(vdir, -dir)));
        // g = Doppler × corriment gravitacional (cap a l'infinit) × efecte de l'observador
        float g = D * sqrt(1.0 - 1.0 / rr) * uObsG;
        float Tn = tempProfile(rr);
        // Cos negre desplaçat = cos negre a g·T: color a g·T i intensitat bolomètrica ∝ (g·T)⁴
        float I = pow(Tn * g, 4.0);
        vec3 col = blackbody(uT0 * Tn * g) * pow(I, 0.8) * 1.6; // I^0,8: lleuger estirament de contrast
        return vec4(col * dens, clamp(dens * 1.25, 0.0, 0.97));
      }

      void main(){
        vec3 ro = uCamL;
        vec3 rd = normalize(vPosL - uCamL);
        // Observador que cau (caiguda): aberració + Doppler respecte de l'observador estàtic
        float Dobs = 1.0;
        if (uObsB > 0.001) {
          vec3 u = -normalize(uCamL);
          float co = dot(rd, u);
          float cs = (co - uObsB) / (1.0 - uObsB * co);
          vec3 pp = rd - u * co;
          float pl = length(pp);
          vec3 perp = pl > 1e-5 ? pp / pl : vec3(0.0);
          rd = normalize(u * cs + perp * sqrt(max(1.0 - cs * cs, 0.0)));
          Dobs = 1.0 / (inversesqrt(1.0 - uObsB * uObsB) * (1.0 - uObsB * co));
        }
        float bq = dot(ro, rd);
        float cq = dot(ro, ro) - RB * RB;
        if (cq > 0.0) {
          float h = bq * bq - cq;
          if (h < 0.0) discard;
          ro += rd * max(-bq - sqrt(h), 0.0);
        }
        float impact = length(cross(uCamL, rd));
        float a = (1.0 - smoothstep(RB * 0.45, RB * 0.92, impact)) * uAlpha;
        if (a < 0.002) discard;
        // Geodèsica nul·la de Schwarzschild dins el pla de l'òrbita (equació de Binet):
        // u = 1/r, d²u/dφ² = −u + 3/2·u² (rs = 1). Integrada en l'angle φ amb Verlet: pas fix en angle,
        // així els rajos que volten la esfera de fotons (anells n = 1, 2) no esgoten el pressupost de passos.
        float r0 = length(ro);
        vec3 e1 = ro / r0;
        vec3 tg = rd - dot(rd, e1) * e1;
        float tl = length(tg);
        vec3 e2 = tl > 1e-5 ? tg / tl : normalize(cross(e1, vec3(0.31, 1.0, 0.17)));
        float u = 1.0 / r0;
        float du = -u * dot(rd, e1) / max(tl, 1e-4);
        float phi = 0.0, yp = e1.y;
        vec4 hit0 = vec4(0.0), hit1 = vec4(0.0), hit2 = vec4(0.0);
        vec3 dir0 = vec3(0.0), dir1 = vec3(0.0), dir2 = vec3(0.0);
        float len0 = 0.0, len1 = 0.0, len2 = 0.0, path = length(ro - uCamL);
        int hits = 0;
        float captured = 0.0;
        float tEst = 1.0;
        for (int i = 0; i < STEPS; i++) {
          if (u > 1.0) { captured = 1.0; break; }
          if (u < UESC && du < 0.0) break;
          float ac = -u + 1.5 * u * u;
          float un = u + du * DPHI + 0.5 * ac * DPHI * DPHI;
          float an = -un + 1.5 * un * un;
          float dun = du + 0.5 * (ac + an) * DPHI;
          float pn = phi + DPHI;
          float yn = cos(pn) * e1.y + sin(pn) * e2.y;
          float rA = 1.0 / max(u, 1e-4), rB = 1.0 / max(un, 1e-4);
          path += length(vec2(rB - rA, 0.5 * (rA + rB) * DPHI));
          if (yp * yn < 0.0 && un > 0.0) {
            float f = yp / (yp - yn);
            float uc = mix(u, un, f);
            float pc = phi + DPHI * f;
            float rr = 1.0 / uc;
            if (rr > RIN && rr < ROUT) {
              vec3 radial = cos(pc) * e1 + sin(pc) * e2;
              vec3 hp = rr * radial;
              vec3 dv = normalize(-mix(du, dun, f) * radial + uc * (-sin(pc) * e1 + cos(pc) * e2));
              if (hits == 0) { hit0 = vec4(hp, rr); dir0 = dv; len0 = path; }
              else if (hits == 1) { hit1 = vec4(hp, rr); dir1 = dv; len1 = path; }
              else { hit2 = vec4(hp, rr); dir2 = dv; len2 = path; }
              hits++;
              float tq = (rr - RIN) / (ROUT - RIN);
              tEst *= 1.0 - clamp(smoothstep(0.0, 0.02, tq) * (1.0 - smoothstep(0.55, 1.0, tq)) * 0.55 * uDisk, 0.0, 0.95);
              if (hits == 3 || tEst < 0.05) break;
            }
          }
          u = un; du = dun; phi = pn; yp = yn;
          if (u <= 0.0) break;
        }
        vec3 vel = normalize(-du * (cos(phi) * e1 + sin(phi) * e2) + max(u, 0.0) * (-sin(phi) * e1 + cos(phi) * e2));
        vec3 col = vec3(0.0);
        float trans = 1.0;
        if (uDisk > 0.001) {
          if (hits > 0) { vec4 e = diskAt(hit0.xyz, hit0.w, normalize(dir0), len0); col += trans * e.rgb * Dobs * Dobs * uDisk; trans *= 1.0 - e.a * uDisk; }
          if (hits > 1) { vec4 e = diskAt(hit1.xyz, hit1.w, normalize(dir1), len1); col += trans * e.rgb * Dobs * Dobs * uDisk; trans *= 1.0 - e.a * uDisk; }
          if (hits > 2) { vec4 e = diskAt(hit2.xyz, hit2.w, normalize(dir2), len2); col += trans * e.rgb * Dobs * Dobs * uDisk; trans *= 1.0 - e.a * uDisk; }
        }
        if (captured < 0.5 && hits < 3 && tEst >= 0.05) {
          vec3 sky = texture(uSky, normalize(uRot * vel)).rgb;
          // Cel vist per l'observador: g = (blueshift gravitacional) × Doppler. Brillantor ∝ g⁴
          // (limitada) i to desplaçat com un cos negre de ~5.800 K (aproximació).
          float gs = uObsG * Dobs;
          if (abs(gs - 1.0) > 0.01) sky *= clamp(pow(gs, 4.0), 0.0, 24.0) * blackbody(5800.0 * gs) / blackbody(5800.0);
          col += trans * sky;
        }
        gl_FragColor = vec4(col, a);
      }
    `,
  });
  rayMat.blending = THREE.NoBlending;
  // Resolució del traçat (es reescala amb un filtre bicúbic i s'estabilitza en el temps)
  const BH_SCALE = low ? 0.42 : 0.6;
  const rtOpts = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const bhRT = new THREE.WebGLRenderTarget(4, 4, rtOpts);
  const histA = new THREE.WebGLRenderTarget(4, 4, rtOpts);
  const histB = new THREE.WebGLRenderTarget(4, 4, rtOpts);
  let hist = [histA, histB];
  const bhScene = new THREE.Scene();
  const rayCore = new THREE.Mesh(new THREE.SphereGeometry(RB, 64, 32), rayMat);
  rayCore.frustumCulled = false;
  rayCore.matrixAutoUpdate = false;
  bhScene.add(rayCore);
  const jcam = new THREE.PerspectiveCamera();
  jcam.matrixAutoUpdate = false;
  jcam.matrixWorldAutoUpdate = false;

  // ── Antialiàsing temporal (TAA) a la resolució del traçat ─────
  // Cada frame el traçat es desplaça una fracció de píxel (Halton) i es barreja amb l'historial.
  // L'historial es limita al rang de colors dels veïns del frame actual: sense estela fantasma.
  const taaMat = new THREE.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: { uCur: { value: bhRT.texture }, uHist: { value: histA.texture }, uTexel: { value: new THREE.Vector2() }, uBlend: { value: 1 } },
    vertexShader: FULLSCREEN_VS,
    fragmentShader: /* glsl */ `
      uniform sampler2D uCur; uniform sampler2D uHist; uniform vec2 uTexel; uniform float uBlend;
      varying vec2 vUv;
      void main(){
        vec4 c = texture(uCur, vUv);
        vec4 mn = c, mx = c;
        for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
          if (i == 0 && j == 0) continue;
          vec4 s = texture(uCur, vUv + vec2(float(i), float(j)) * uTexel);
          mn = min(mn, s); mx = max(mx, s);
        }
        vec4 h = clamp(texture(uHist, vUv), mn, mx);
        gl_FragColor = mix(h, c, uBlend);
      }`,
  });
  const quadScene = new THREE.Scene();
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), taaMat);
  quad.frustumCulled = false;
  quadScene.add(quad);
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

  const bufSize = new THREE.Vector2();
  const compMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uTex: { value: histA.texture },
      uInv: { value: new THREE.Vector2(1, 1) },
      uTexSize: { value: new THREE.Vector2(4, 4) },
      uBlurR: { value: 0 },
      uKeep: { value: 1 },
    },
    vertexShader: /* glsl */ `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform vec2 uInv; uniform vec2 uTexSize; uniform float uBlurR; uniform float uKeep;
      // Reescalat bicúbic Catmull-Rom (9 mostres bilineals): vores nítides sense esglaons
      vec4 bicubic(vec2 uv){
        vec2 sp = uv * uTexSize;
        vec2 t1 = floor(sp - 0.5) + 0.5;
        vec2 f = sp - t1;
        vec2 w0 = f * (-0.5 + f * (1.0 - 0.5 * f));
        vec2 w1 = 1.0 + f * f * (-2.5 + 1.5 * f);
        vec2 w2 = f * (0.5 + f * (2.0 - 1.5 * f));
        vec2 w3 = f * f * (-0.5 + 0.5 * f);
        vec2 w12 = w1 + w2;
        vec2 t0 = (t1 - 1.0) / uTexSize;
        vec2 t3 = (t1 + 2.0) / uTexSize;
        vec2 t12 = (t1 + w2 / w12) / uTexSize;
        vec4 r = vec4(0.0);
        r += texture(uTex, vec2(t0.x, t0.y)) * w0.x * w0.y;
        r += texture(uTex, vec2(t12.x, t0.y)) * w12.x * w0.y;
        r += texture(uTex, vec2(t3.x, t0.y)) * w3.x * w0.y;
        r += texture(uTex, vec2(t0.x, t12.y)) * w0.x * w12.y;
        r += texture(uTex, vec2(t12.x, t12.y)) * w12.x * w12.y;
        r += texture(uTex, vec2(t3.x, t12.y)) * w3.x * w12.y;
        r += texture(uTex, vec2(t0.x, t3.y)) * w0.x * w3.y;
        r += texture(uTex, vec2(t12.x, t3.y)) * w12.x * w3.y;
        r += texture(uTex, vec2(t3.x, t3.y)) * w3.x * w3.y;
        return max(r, vec4(0.0));
      }
      void main(){
        vec2 uv = gl_FragCoord.xy * uInv;
        vec4 c;
        // Resolució de l'EHT: desenfocament gaussià (espiral daurada de 24 mostres)
        if (uBlurR > 0.5) {
          vec4 acc = texture(uTex, uv); float wsum = 1.0;
          for (int i = 1; i <= 24; i++) {
            float fi = float(i);
            float r = sqrt(fi / 24.0) * uBlurR * 2.2;
            float a = fi * 2.39996;
            float w = exp(-0.5 * (r * r) / (uBlurR * uBlurR));
            acc += texture(uTex, uv + vec2(cos(a), sin(a)) * r * uInv) * w;
            wsum += w;
          }
          c = acc / wsum;
          c.a = 1.0;
        } else {
          c = bicubic(uv);
          c.a = clamp(c.a, 0.0, 1.0);
        }
        c.rgb *= uKeep;
        if (c.a < 0.002) discard;
        gl_FragColor = c;
      }
    `,
  });
  const rayMesh = new THREE.Mesh(new THREE.SphereGeometry(RB, 64, 32), compMat);
  rayMesh.frustumCulled = false;
  rayMesh.renderOrder = 1;
  rayMesh.visible = false;
  diskGroup.add(rayMesh);
  const prevClear = new THREE.Color();
  let frameN = 0;
  let taaReset = true;
  const lastCamPos = new THREE.Vector3(1e9, 0, 0);
  function renderRay(camera, dt) {
    const r = engine.renderer;
    r.getDrawingBufferSize(bufSize);
    const sc = BH_SCALE * (1 - 0.6 * mstate.blur);
    const w = Math.max(4, Math.round(bufSize.x * sc));
    const h = Math.max(4, Math.round(bufSize.y * sc));
    if (bhRT.width !== w || bhRT.height !== h) {
      bhRT.setSize(w, h);
      histA.setSize(w, h);
      histB.setSize(w, h);
      taaReset = true;
    }
    compMat.uniforms.uInv.value.set(1 / bufSize.x, 1 / bufSize.y);
    compMat.uniforms.uTexSize.value.set(w, h);
    rayCore.matrix.copy(diskGroup.matrixWorld);
    rayCore.matrixWorld.copy(diskGroup.matrixWorld);
    // Càmera amb desplaçament subpíxel
    // Matrius de la càmera d'aquest mateix frame (l'òrbita amb la tecla O la mou després del rig)
    camera.updateMatrixWorld();
    jcam.matrixWorld.copy(camera.matrixWorld);
    jcam.matrixWorldInverse.copy(camera.matrixWorld).invert();
    jcam.projectionMatrix.copy(camera.projectionMatrix);
    const jit = HALTON[frameN++ % HALTON.length];
    jcam.projectionMatrix.elements[8] += (jit[0] * 2) / w;
    jcam.projectionMatrix.elements[9] += (jit[1] * 2) / h;
    jcam.projectionMatrixInverse.copy(jcam.projectionMatrix).invert();
    rayMat.uniforms.uPixAng.value = (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))) / h;

    const prevRT = r.getRenderTarget();
    const prevA = r.getClearAlpha();
    r.getClearColor(prevClear);
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(bhRT);
    r.clear(true, false, false);
    r.render(bhScene, jcam);
    // Barreja temporal: menys historial com més es mou la càmera (en unitats de rs per frame)
    const moved = lastCamPos.distanceTo(camera.position) / Math.max(1, camera.position.distanceTo(W.B) * 0.02);
    lastCamPos.copy(camera.position);
    const blend = taaReset || moved > 4 ? 1 : THREE.MathUtils.clamp(0.22 + moved * 0.12, 0.22, 0.6);
    taaReset = false;
    taaMat.uniforms.uTexel.value.set(1 / w, 1 / h);
    taaMat.uniforms.uHist.value = hist[0].texture;
    taaMat.uniforms.uBlend.value = blend;
    r.setRenderTarget(hist[1]);
    r.render(quadScene, quadCam);
    compMat.uniforms.uTex.value = hist[1].texture;
    hist = [hist[1], hist[0]];
    r.setRenderTarget(prevRT);
    r.setClearColor(prevClear, prevA);
  }
  const invM = new THREE.Matrix4();
  const lastCap = new THREE.Vector3(1e9, 0, 0);
  let capAge = 99;

  // ── Fotos REALS de l'EHT (M87* 2019, Sgr A* 2022), no recreacions ─────
  const loader = new THREE.TextureLoader();
  function ringMat(kind) {
    const map = loader.load(kind === 'm87' ? m87Url : sgraUrl);
    map.colorSpace = THREE.NoColorSpace;
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 }, uMap: { value: map } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uAlpha; uniform float uTime; uniform sampler2D uMap;
        varying vec2 vUv;
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          vec3 c = texture2D(uMap, vUv).rgb;
          c = pow(c, vec3(2.2)) * 1.25;
          c *= smoothstep(1.0, 0.8, r);
          gl_FragColor = vec4(c * uAlpha, 1.0);
        }
      `,
    });
  }
  const m87 = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringMat('m87'));
  const sgra = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringMat('sgra'));
  m87.position.copy(W.R);
  sgra.position.copy(W.R);
  group.add(m87, sgra);

  const lens = { on: 0, cx: 0.5, cy: 0.5, rS: 0.05 };
  const mstate = { blur: 0, real: 0 };
  const screen = { x: 0, y: 0, r: 0, on: false };
  const c0 = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  const up = new THREE.Vector3();
  const ringAnchors = [new THREE.Vector3(), new THREE.Vector3()];
  const camL = new THREE.Vector3();
  let clock = 0;
  let inside = false;
  const hooks = { onHorizon: null, onExit: null };

  // Captura el cel (sense el forat ni les naus) des de la càmera: és el que el forat desvia.
  function captureSky(renderer, scene, camera, hide, stars) {
    if (!rayMesh.visible) return;
    capAge++;
    const moved = lastCap.distanceTo(camera.position);
    if (!(moved > 1.5 && capAge > 6) && !(moved > 0.2 && capAge > 40)) return;
    capAge = 0;
    lastCap.copy(camera.position);
    const px = stars.material.uniforms.uPixel.value;
    stars.material.uniforms.uPixel.value = px * 0.3;
    cubeCam.position.copy(camera.position);
    cubeCam.update(renderer, scene);
    stars.material.uniforms.uPixel.value = px;
  }

  const eht = createEht(engine, ull);
  const collapse = createCollapse(engine, hooks);
  group.add(eht.group, collapse.group);

  return {
    group,
    eht,
    lens,
    mstate,
    screen,
    ringAnchors,
    captureSky,
    hooks,
    get camR() {
      return camL.length();
    },
    resetTAA() {
      taaReset = true;
    },
    debug: { rayMesh, rayMat, cubeCam, bhRT, compMat },
    update(t, dt, P, camera) {
      eht.update(dt, P);
      collapse.update(t, dt, P);
      const fons = Math.max(P.bgStar, collapse.fons);
      clock += dt * (0.6 + P.fall * 1.2);
      diskMat.uniforms.uClock.value = clock;
      diskMat.uniforms.uPixel.value = engine.ratio;
      const dim = P.disk;
      diskMat.uniforms.uAlpha.value = dim;
      diskGroup.visible = P.disk > 0.001 || fons > 0.001;
      jet.visible = P.jet > 0.001 && diskGroup.visible;
      jetMat.uniforms.uAlpha.value = P.jet * dim;
      jetMat.uniforms.uTime.value = clock;
      bgStar.visible = fons > 0.001;
      starMat.opacity = fons;
      rayMesh.visible = useRay && diskGroup.visible && P.fade < 0.985;
      disk.visible = !useRay && P.disk > 0.001;
      diskGroup.updateMatrixWorld();
      invM.copy(diskGroup.matrixWorld).invert();
      camL.copy(camera.position).applyMatrix4(invM);
      const rc = camL.length();
      // Horitzó: quan la càmera el creua, tall sec (el shader ja ho fa tot negre)
      if (rc < 1 && !inside && diskGroup.visible) {
        inside = true;
        hooks.onHorizon?.();
      } else if (rc > 1.05 && inside) {
        inside = false;
        hooks.onExit?.();
      }
      if (rayMesh.visible) {
        rayMat.uniforms.uCamL.value.copy(camL);
        rayMat.uniforms.uRot.value.setFromMatrix4(diskGroup.matrixWorld);
        rayMat.uniforms.uClock.value = clock;
        rayMat.uniforms.uDisk.value = dim;
        rayMat.uniforms.uAlpha.value = Math.min(1, Math.max(P.disk, fons) * 1.2);
        rayMat.uniforms.uFace.value = P.face;
        // Observador que cau des del repòs a l'infinit: β = √(rs/r) respecte de l'estàtic
        const rr = Math.max(rc, 1.0005);
        const beta = P.fall > 0.001 ? Math.min(0.995, Math.sqrt(1 / rr)) * P.fall : 0;
        rayMat.uniforms.uObsB.value = beta;
        rayMat.uniforms.uObsG.value = P.fall > 0.001 ? 1 + (1 / Math.sqrt(1 - 1 / rr) - 1) * P.fall : 1;
        renderRay(camera, dt);
      } else {
        taaReset = true;
      }

      const k = P.sgra;
      m87.position.set(W.R.x + 6 * (1 - k) - 9 * k, W.R.y - 1.3 * k, W.R.z);
      sgra.position.set(W.R.x + 9 * k, W.R.y - 1.3 * k, W.R.z);
      m87.scale.setScalar(0.8 - 0.34 * k);
      sgra.scale.setScalar(0.8 - 0.34 * k);
      m87.material.uniforms.uAlpha.value = P.ring;
      sgra.material.uniforms.uAlpha.value = P.ring * k;
      m87.visible = P.ring > 0.001;
      sgra.visible = P.ring * k > 0.001;
      ringAnchors[0].set(m87.position.x, m87.position.y - 9.8 * m87.scale.x, W.R.z);
      ringAnchors[1].set(sgra.position.x, sgra.position.y - 9.8 * sgra.scale.x, W.R.z);

      screen.on = false;
      if (diskGroup.visible) {
        c0.copy(W.B).project(camera);
        up.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(BH_SHADOW);
        c1.copy(W.B).add(up).project(camera);
        screen.x = ((c0.x + 1) / 2) * window.innerWidth;
        screen.y = ((1 - c0.y) / 2) * window.innerHeight;
        screen.r = (Math.abs(c1.y - c0.y) / 2) * window.innerHeight;
        screen.on = c0.z < 1;
        const bufH = engine.renderer.getDrawingBufferSize(bufSize).y;
        // Resolució de l'EHT: feix de ~20 µas (FWHM) per a un anell de ~42 µas de diàmetre
        // (EHT, ApJL 875, L4, 2019) → σ = 20/2,355 µas ≈ 0,42 del radi de l'anell.
        compMat.uniforms.uBlurR.value = mstate.blur * screen.r * 0.42 * (bufH / window.innerHeight);
        compMat.uniforms.uKeep.value = 1 - mstate.real;
      }
      lens.on = 0;
      if (P.lens > 0.001 && !rayMesh.visible && P.disk > 0.001) {
        c0.copy(W.B).project(camera);
        if (c0.z < 1 && c0.z > -1) {
          up.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(BH_SHADOW);
          c1.copy(W.B).add(up).project(camera);
          lens.cx = (c0.x + 1) / 2;
          lens.cy = (c0.y + 1) / 2;
          lens.rS = Math.abs(c1.y - c0.y) / 2;
          lens.on = P.lens;
        }
      }
    },
  };
}
