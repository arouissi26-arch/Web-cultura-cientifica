import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { W } from '../core/world.js';
import { crono, sat, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  Els perytons: el senyal misteriós… i el microones de la cuina de l'observatori de Parkes. Primer només es veu el
//  senyal; després s'encén el llum, s'obre la porta i el senyal torna a saltar. Aparell genèric, fet amb codi.
// ─────────────────────────────────────────────────────────────
const OBRE = 2.3;
export function createMicroones(engine, hooks) {
  const T = engine.taller, g = new THREE.Group();
  g.position.copy(W.MW);
  const env = T.entorn('sala', { sala: true, base: 0x0b0d10 });
  const M = (o) => { const m = T.mats.mat(o); m.envMap = env; m.envMapIntensity = o.metalness > 0.5 ? 0.9 : 0.35; return m; };
  const blanc = M({ color: 0xd9d6cd, metalness: 0.05, roughness: 0.42 }), fosc = M({ color: 0x15171a, metalness: 0.1, roughness: 0.25 });
  const dins = M({ color: 0xc9c2b2, metalness: 0, roughness: 0.7, emissive: 0xffc27a, emissiveIntensity: 0 }), gris = M({ color: 0x8d9196, metalness: 0.85, roughness: 0.35 });
  const cuina = new THREE.Group();
  g.add(cuina);
  const box = (w, h, d, m, x, y, z, o = cuina, r = 0.05) => { const k = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 4, Math.min(r, w / 2.1, h / 2.1, d / 2.1)), m); k.position.set(x, y, z); k.castShadow = k.receiveShadow = true; o.add(k); return k; };
  // Caixa oberta per davant (5 de llarg × 2,9 d'alt × 3,6 de fons)
  box(5, 0.12, 3.6, blanc, 0, 1.39, 0); box(5, 0.12, 3.6, blanc, 0, -1.39, 0);
  box(0.12, 2.9, 3.6, blanc, -2.44, 0, 0); box(1.32, 2.9, 3.6, blanc, 1.84, 0, 0); box(5, 2.9, 0.12, blanc, 0, 0, -1.74);
  // Cavitat il·luminada
  const cav = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.5, 3.2), dins);
  cav.geometry.index.array.reverse(); // cares cap endins
  cav.geometry.attributes.normal.array.forEach((v, i, a) => { a[i] = -v; });
  { // sense la cara de davant
    const ix = [...cav.geometry.index.array], p = cav.geometry.attributes.position, k = [];
    for (let i = 0; i < ix.length; i += 3) if (!(p.getZ(ix[i]) > 1.5 && p.getZ(ix[i + 1]) > 1.5 && p.getZ(ix[i + 2]) > 1.5)) k.push(ix[i], ix[i + 1], ix[i + 2]);
    cav.geometry.setIndex(k);
  }
  cav.position.set(-0.62, 0, 0.13);
  cav.receiveShadow = true;
  cuina.add(cav);
  const plat = new THREE.Group();
  plat.position.set(-0.62, -1.17, 0.1);
  cuina.add(plat);
  const vidre = M({ color: 0xbfd4da, metalness: 0.1, roughness: 0.08, transparent: true, opacity: 0.55 });
  plat.add(new THREE.Mesh(new THREE.CylinderGeometry(1.36, 1.3, 0.06, 64), vidre));
  const tassa = M({ color: 0xb6452f, metalness: 0, roughness: 0.35, side: THREE.DoubleSide, emissive: 0xb6452f, emissiveIntensity: 0 });
  const tm = new THREE.Mesh(new THREE.LatheGeometry([[0, 0.04], [0.36, 0.04], [0.42, 0.12], [0.44, 0.95], [0.4, 0.95], [0.38, 0.16], [0, 0.14]].map(([a, b]) => new THREE.Vector2(a, b)), 48), tassa);
  tm.position.set(0.35, 0.03, 0.2);
  const nansa = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.055, 12, 32, Math.PI), tassa);
  nansa.rotation.z = -Math.PI / 2;
  nansa.position.set(0.43, 0.52, 0);
  tm.add(nansa);
  tm.castShadow = nansa.castShadow = true;
  plat.add(tm);
  // Tauler: rellotge, tecles i botó d'obrir
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 512;
  const c = cv.getContext('2d');
  c.fillStyle = '#121417'; c.fillRect(0, 0, 256, 512);
  c.fillStyle = '#7dfcc0'; c.font = '700 74px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText('0:07', 128, 96);
  for (let i = 0; i < 12; i++) { const x = 28 + (i % 3) * 70, y = 150 + ((i / 3) | 0) * 62; c.fillStyle = '#2b3036'; c.beginPath(); c.roundRect(x, y, 60, 46, 9); c.fill(); c.fillStyle = '#c9ced3'; c.font = '600 26px Archivo, sans-serif'; c.fillText('123456789C0▶'[i], x + 30, y + 33); }
  c.fillStyle = '#454c54'; c.beginPath(); c.roundRect(28, 424, 200, 60, 12); c.fill();
  const tt = new THREE.CanvasTexture(cv);
  tt.colorSpace = THREE.SRGBColorSpace; tt.anisotropy = 8;
  const tauler = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 2.5), M({ map: tt, metalness: 0, roughness: 0.3, emissive: 0xffffff, emissiveMap: tt, emissiveIntensity: 0.35 }));
  tauler.position.set(1.84, 0, 1.815);
  cuina.add(tauler);
  // Porta amb finestra de malla, amb la frontissa a l'esquerra
  const porta = new THREE.Group();
  porta.position.set(-2.46, 0, 1.86);
  cuina.add(porta);
  box(3.6, 0.42, 0.2, blanc, 1.82, 1.23, 0, porta, 0.06); box(3.6, 0.42, 0.2, blanc, 1.82, -1.23, 0, porta, 0.06);
  box(0.5, 2.88, 0.2, blanc, 0.27, 0, 0, porta, 0.06); box(0.5, 2.88, 0.2, blanc, 3.38, 0, 0, porta, 0.06);
  box(0.09, 1.7, 0.09, gris, 3.4, 0, 0.24, porta, 0.04);
  for (const y of [-0.72, 0.72]) box(0.08, 0.08, 0.2, gris, 3.4, y, 0.14, porta, 0.03);
  const mc = document.createElement('canvas');
  mc.width = mc.height = 64;
  const m2 = mc.getContext('2d');
  m2.fillStyle = '#000'; m2.fillRect(0, 0, 64, 64); m2.clearRect(0, 0, 0, 0);
  m2.globalCompositeOperation = 'destination-out';
  for (const [x, y] of [[16, 16], [48, 48], [48, 16], [16, 48]]) { m2.beginPath(); m2.arc(x, y, 10.5, 0, 7); m2.fill(); }
  const mt = new THREE.CanvasTexture(mc);
  mt.wrapS = mt.wrapT = THREE.RepeatWrapping; mt.repeat.set(26, 20); mt.anisotropy = 8;
  const malla = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1), new THREE.MeshBasicMaterial({ map: mt, transparent: true, side: THREE.DoubleSide, color: 0x060606 }));
  malla.position.set(1.82, 0, 0.02);
  porta.add(malla);
  const pv = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 2.1), M({ color: 0x20262b, metalness: 0.2, roughness: 0.06, transparent: true, opacity: 0.28 }));
  pv.position.set(1.82, 0, 0.08);
  porta.add(pv);
  for (const x of [-2, 2]) for (const z of [-1.3, 1.3]) box(0.4, 0.14, 0.4, fosc, x, -1.5, z);

  // Ones que s'escapen en obrir: closques primes
  const ones = Array.from({ length: 4 }, () => {
    const o = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uA: { value: 0 } },
      vertexShader: 'varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ vec4 m = modelViewMatrix * vec4(position, 1.0); vP = position; vN = normalMatrix * normal; vV = -m.xyz; gl_Position = projectionMatrix * m; }',
      fragmentShader: 'uniform float uA; varying vec3 vN; varying vec3 vV; varying vec3 vP; void main(){ float mu = abs(dot(normalize(vN), normalize(vV))); float f = pow(1.0 - mu, 5.0) + 0.03; gl_FragColor = vec4(vec3(1.0, 0.45, 0.42) * f * uA * smoothstep(-0.35, 0.35, vP.z), 1.0); }',
    }));
    o.position.set(-0.6, 0, 1.4);
    cuina.add(o);
    return o;
  });
  // El senyal del radiotelescopi
  const senyal = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.9), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, uniforms: { uS: { value: 0 }, uK: { value: 0 }, uP: { value: new THREE.Vector2(0.8, OBRE + 0.25) } },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform float uS; uniform float uK; uniform vec2 uP; varying vec2 vQ;
      float h(float x){ return fract(sin(x * 91.7) * 43758.5); }
      float pic(float t){ return t < 0.0 ? 0.0 : exp(-t * 7.0) * (1.0 + 0.15 * sin(t * 60.0)); }
      void main(){
        float t = uS - (1.0 - vQ.x) * 5.0;                       // el paper passa: a la dreta, ara
        float k = floor(t * 34.0), f = fract(t * 34.0);
        float y = 0.16 + 0.05 * mix(h(k), h(k + 1.0), f) + 0.66 * (pic(t - uP.x) + pic(t - uP.y) + pic(t - uP.y - 9.0) + pic(t - uP.y - 18.0) + pic(t - uP.y - 27.0));
        float d = (vQ.y - y) / max(length(vec2(dFdx(vQ.y - y), dFdy(vQ.y - y))), 1e-5);
        float l = smoothstep(1.9, 0.7, abs(d));
        float base = smoothstep(1.5, 0.5, abs(vQ.y - 0.1) / fwidth(vQ.y)) * 0.3;
        float e = smoothstep(0.0, 0.18, vQ.x);
        vec3 c = vec3(1.0, 0.62, 0.55) * l + vec3(0.7) * base;
        gl_FragColor = vec4(c, max(l, base)) * e * uK;
      }`,
  }));
  senyal.position.set(0.2, 3.05, 0);
  g.add(senyal);
  const rel = crono(engine), KEY = new THREE.Vector3(-0.45, 0.75, 0.75).normalize(), FILL = new THREE.Vector3(0.1, 0.15, 1).normalize();
  cuina.rotation.y = -0.42;
  let so = 0;
  const st = { group: g, anchors: [new THREE.Vector3(W.MW.x + 3.1, W.MW.y + 2.5, W.MW.z)] };
  st.update = (t, dt, P) => {
    g.visible = P.per > 0.01;
    let s = rel.pas(dt, P.per > 0.5);
    if (!g.visible) { so = 0; return; }
    if (s >= 60) s = OBRE + 1.25;
    // El brunzit, el «ding» (1,6 s) i la porta (2,36 s) són una sola mostra, al ritme d'aquesta animació
    if (!engine.quiet && P.per > 0.98 && so === 0) { so = 1; hooks.onPic?.(); }
    const llum = suau(OBRE - 1.3, OBRE - 0.5, s) * P.per;
    const ob = suau(OBRE, OBRE + 0.8, s) * (1 - suau(0.05, 0.75, P.fade)); // en marxar, la porta es tanca i tot queda negre
    porta.rotation.y = -1.95 * ob;
    plat.rotation.y = (Math.min(s, OBRE) * 0.8);
    dins.emissiveIntensity = 0.42 * llum;
    tassa.emissiveIntensity = 0.12 * llum;
    cuina.visible = llum > 0.002;
    tauler.material.emissiveIntensity = 0.35 * llum;
    malla.material.opacity = pv.material.opacity = 1;
    pv.material.opacity = 0.28;
    T.llums.posa(W.MW, 4.6, KEY, { k: 3.1 * llum * suau(0.3, 1, llum), fill: FILL, fk: 0.5 * llum, fcolor: 0xffe2c0 });
    ones.forEach((o, i) => {
      const a = (((s - OBRE - 0.2 - i * 0.35) % 4) + 4) % 4, on = s > OBRE + 0.2 + i * 0.35;
      o.visible = on && ob > 0.2;
      o.scale.setScalar(0.6 + a * 2.6);
      o.material.uniforms.uA.value = 0.55 * sat(a * 3) * (1 - a / 4) ** 1.6 * ob;
    });
    senyal.material.uniforms.uS.value = s;
    senyal.material.uniforms.uK.value = P.per;
  };
  return st;
}
