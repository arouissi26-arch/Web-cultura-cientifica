import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { NOISE } from './glsl.js';
import { LLUM, VEU } from './planeta.js';
import { W } from '../core/world.js';
import { FOTO, H, HU_CAM, PITCH } from '../core/huygens-cam.js';
import { suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  La Huygens baixa a Tità (14 de gener de 2005): es deixa anar, travessa la boira amb el paracaigudes
//  i toca terra. L'últim enquadrament és el de la foto real PIA07232: el mateix camp de visió (50,7° d'alt,
//  càmera SLI del DISR), el mateix horitzó i les pedres grosses al mateix lloc.
//  Unitats: 1 = 1 metre. P.hu (0 → 1) és el temps de tot el descens.
// ─────────────────────────────────────────────────────────────
// Pedres mesurades sobre la foto: centre x, y i amplada, alçada (píxels de 316 × 628)
const PEDRES = [
  [95, 390, 125, 46], [187, 405, 66, 76], [117, 453, 90, 54], [38, 495, 74, 46], [22, 455, 92, 48], [110, 560, 112, 72], [228, 552, 92, 52],
  [62, 330, 36, 27], [242, 330, 44, 31], [302, 322, 38, 40], [300, 407, 34, 27], [299, 468, 40, 28], [267, 300, 26, 15], [270, 352, 44, 15],
  [200, 308, 32, 15], [205, 343, 26, 13], [75, 247, 32, 9], [45, 268, 42, 11], [125, 194, 42, 9], [197, 215, 26, 9], [55, 292, 32, 9], [150, 480, 18, 10],
];

export function createHuygens(engine) {
  const T = engine.taller, low = engine.lowQuality;
  const group = new THREE.Group();
  group.position.copy(W.HU);

  // ── De píxel de la foto a punt del terra ──────────────────
  const cp = Math.cos(PITCH), sp = Math.sin(PITCH);
  const terra = (px, py) => {
    const x = (px / FOTO.w - 0.5) * 2 * FOTO.tan * (FOTO.w / FOTO.h), y = (0.5 - py / FOTO.h) * 2 * FOTO.tan;
    const dy = y * cp - sp, dz = -(cp + y * sp); // gir cap avall
    const k = -H / Math.min(dy, -0.004);
    return { x: x * k, z: dz * k, k };
  };
  const heroi = PEDRES.map(([x, y, w, h]) => {
    const b = terra(x, y + h * 0.42);
    const m = 2 * FOTO.tan / FOTO.h * b.k; // metres per píxel en aquell punt
    const rx = (w / 2) * m, ry = Math.max((h / 2) * m * 0.92, rx * 0.22);
    return { x: b.x, z: b.z - rx * 0.55, rx, ry, rz: rx * 0.8 };
  });

  // ── Cel i boira ───────────────────────────────────────────
  const U = { uAlt: { value: 0 }, uFall: { value: 0 }, uT: { value: 0 } };
  const CEL = /* glsl */ `
    // Colors presos de la foto (aproximats: la foto també ho és)
    vec3 cel(float e, float alt){
      vec3 baix = mix(vec3(0.84, 0.60, 0.34), vec3(0.97, 0.74, 0.46), smoothstep(-0.01, 0.10, e));
      baix = mix(baix, vec3(0.86, 0.62, 0.35), smoothstep(0.2, 0.9, e));
      vec3 dalt = mix(vec3(0.44, 0.24, 0.08), vec3(0.72, 0.46, 0.19), smoothstep(-0.7, 0.6, e));
      return mix(baix, dalt, alt);
    }`;
  const dom = new THREE.Mesh(
    new THREE.SphereGeometry(700, 32, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, uniforms: U,
      vertexShader: `varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE} ${LLUM} ${VEU} ${CEL}
        uniform float uAlt; uniform float uFall; varying vec3 vD;
        void main(){
          vec3 d = normalize(vD);
          float an = atan(d.x, -d.z);
          float b = 0.0;
          if (uAlt > 0.001) b = snoise(vec3(an * 1.3, d.y * 5.0 - uFall * 1.0, 1.0)) * 0.6 + snoise(vec3(an * 3.1, d.y * 11.0 - uFall * 2.2, 4.0)) * 0.3;
          vec3 c = cel(d.y, uAlt) * (1.0 + b * 0.16 * uAlt);
          // El Sol, darrere la boira: només una claror ampla
          float s = max(dot(d, normalize(vec3(0.55, 0.62, -0.55))), 0.0);
          c += vec3(0.30, 0.20, 0.09) * (pow(s, 6.0) * 0.5 + pow(s, 60.0) * 0.45) * uAlt;
          gl_FragColor = vec4(veu(srgb(min(c, 0.97))), 1.0);
        }`,
    }),
  );
  dom.frustumCulled = false;
  dom.renderOrder = 1; // després del terra: així no es calcula el cel que queda tapat
  group.add(dom);

  // ── Terra ─────────────────────────────────────────────────
  const NH = low ? 10 : heroi.length;
  const terraM = new THREE.ShaderMaterial({
    defines: { NH }, uniforms: { ...U, uH: { value: heroi.slice(0, NH).map((s) => new THREE.Vector4(s.x, s.z, s.rx, s.rz)) } },
    vertexShader: `varying vec3 vL; varying vec3 vW; void main(){ vL = position; vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE} ${LLUM} ${VEU} ${CEL}
      uniform float uAlt; uniform vec4 uH[NH]; varying vec3 vL; varying vec3 vW;
      void main(){
        vec2 p = vL.xz; float d = length(vW - cameraPosition); float px = fwidth(p.x) + fwidth(p.y);
        // De lluny i de dalt: terres clares amb lleres fosques, com al mosaic de la Huygens
        float gran = fbm3(vec3(p * 0.012, 2.0)) + 0.35 * fbm3(vec3(p * 0.05, 7.0));
        float llera = 0.0;
        if (d > 6.0) llera = pow(1.0 - abs(snoise(vec3(p * 0.018 + 0.4 * gran, 9.0))), 7.0) + 0.6 * pow(1.0 - abs(snoise(vec3(p * 0.05 + 0.5 * gran, 5.0))), 9.0);
        vec3 c = mix(vec3(0.60, 0.40, 0.20), vec3(0.78, 0.55, 0.30), smoothstep(-0.4, 0.6, gran));
        c = mix(c, vec3(0.44, 0.28, 0.13), clamp(llera, 0.0, 1.0) * 0.75 * smoothstep(6.0, 40.0, d));
        // De prop: sorra de gel humida, amb una franja més fosca i llisa on va córrer líquid
        float prop = 1.0 - smoothstep(4.0, 22.0, d);
        float franja = 0.0;
        if (prop > 0.0) franja = smoothstep(0.9, 0.0, abs(p.y + 3.1 + 0.5 * snoise(vec3(p * 0.7, 3.0))) / 1.5);
        c = mix(c, vec3(0.80, 0.56, 0.31) * (1.0 - 0.15 * franja), prop);
        float g = 0.0;
        if (px < 0.3) g += snoise(vec3(p * 5.0, 1.0)) * 0.05 * smoothstep(0.3, 0.05, px);
        if (px < 0.1) g += snoise(vec3(p * 17.0, 2.0)) * 0.045 * smoothstep(0.1, 0.015, px);
        if (px < 0.03) g += snoise(vec3(p * 60.0, 3.0)) * 0.04 * smoothstep(0.03, 0.004, px);
        c *= 1.0 + g * (0.4 + 0.6 * (1.0 - franja));
        // Els palets petits, al fons: taques clares amb l'ombra a sota
        float pal = 0.0;
        if (d > 3.5 && d < 60.0) pal = smoothstep(0.45, 0.8, snoise(vec3(p.x * 1.6, p.y * 1.0, 11.0)));
        c *= 1.0 + 0.13 * pal * smoothstep(3.5, 7.0, d) * smoothstep(60.0, 12.0, d);
        // Ombra de contacte de les pedres grosses (llum difusa: ombra tova)
        float ao = 1.0;
        if (prop > 0.0) for (int i = 0; i < NH; i++) {
          vec2 q = (p - uH[i].xy) / uH[i].zw; float r = length(q);
          ao *= 1.0 - 0.5 * exp(-pow(max(r - 0.72, 0.0) * 3.2, 1.4));
        }
        c *= mix(1.0, ao, prop);
        float f = 1.0 - exp(-pow(d / mix(95.0, 60.0, smoothstep(0.0, 1.0, uAlt)), 1.25));
        c = mix(c, cel(-0.012, uAlt) * 0.97, f);
        gl_FragColor = vec4(veu(srgb(c)), 1.0);
      }`,
  });
  // Malla polar, més fina a prop: amb dos triangles gegants, la interpolació fallava uns centímetres als peus de la càmera
  const NA = 48, NR = 40, vs = [0, 0, 0], idx = [];
  for (let r = 0; r <= NR; r++) for (let a = 0; a < NA; a++) {
    const R = 0.15 * Math.pow(6000, r / NR), k = (a / NA) * Math.PI * 2;
    vs.push(Math.cos(k) * R, 0, Math.sin(k) * R);
  }
  for (let a = 0; a < NA; a++) {
    idx.push(0, 1 + ((a + 1) % NA), 1 + a);
    for (let r = 0; r < NR; r++) {
      const i = 1 + r * NA + a, j = 1 + r * NA + ((a + 1) % NA);
      idx.push(i, j, i + NA, j, j + NA, i + NA);
    }
  }
  const sG = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(vs, 3));
  sG.setIndex(idx);
  const sol = new THREE.Mesh(sG, terraM);
  sol.frustumCulled = false;
  group.add(sol);

  // ── Pedres de gel d'aigua, arrodonides com palets de riu ──
  const pedraM = new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: /* glsl */ `
      attribute float aTo; varying vec3 vN; varying vec3 vL; varying float vH; varying float vTo; varying vec3 vW;
      void main(){ mat3 m = mat3(instanceMatrix); vN = normalize(inverse(transpose(m)) * normal); vL = position; vH = position.y; vTo = aTo;
        vec4 l = instanceMatrix * vec4(position, 1.0); vW = (modelMatrix * l).xyz; gl_Position = projectionMatrix * modelViewMatrix * l; }`,
    fragmentShader: /* glsl */ `
      ${NOISE} ${LLUM} ${VEU} ${CEL}
      uniform float uAlt; varying vec3 vN; varying vec3 vL; varying float vH; varying float vTo; varying vec3 vW;
      void main(){
        vec3 n = normalize(vN); float d = length(vW - cameraPosition);
        float g = snoise(vL * 5.0 + vTo * 40.0) * 0.5 + snoise(vL * 16.0) * 0.3;
        float l = 0.60 + 0.36 * n.y + 0.10 * n.x;             // cel difús: claror des de dalt
        l *= mix(0.62, 1.0, smoothstep(-0.55, 0.15, vH));      // el peu, enfonsat i fosc
        vec3 c = mix(vec3(0.84, 0.60, 0.33), vec3(1.08, 0.82, 0.49), vTo) * l * (1.0 + g * 0.09);
        float f = 1.0 - exp(-pow(d / 95.0, 1.25));
        c = mix(c, cel(-0.012, uAlt) * 0.97, f);
        gl_FragColor = vec4(veu(srgb(min(c, 0.96))), 1.0);
      }`,
  });
  let s0 = 11;
  const rnd = () => ((s0 = (s0 * 16807) % 2147483647) / 2147483647);
  const VAR = 5;
  const totes = heroi.map((p, i) => ({ ...p, v: i % VAR, to: 0.35 + 0.5 * rnd(), r: rnd() * 6.28 * 0 + (rnd() - 0.5) * 0.5 }));
  const NP = low ? 260 : 900;
  for (let i = 0; i < NP; i++) {
    const z = -1.6 - Math.pow(rnd(), 1.8) * 34, x = (rnd() - 0.5) * (2.4 + -z * 2.6);
    if (z > -4.4 && z < -2.3 && rnd() < 0.85) continue; // la franja llisa
    if (heroi.some((h) => Math.hypot(h.x - x, h.z - z) < h.rx * 1.3 + 0.04)) continue;
    const r = 0.012 + Math.pow(rnd(), 3) * (0.05 + -z * 0.007);
    totes.push({ x, z, rx: r * (1 + rnd() * 0.6), ry: r * (0.55 + rnd() * 0.3), rz: r, v: i % VAR, to: rnd() * 0.8, r: rnd() * 6.28 });
  }
  // Fora del camp de la foto també n'hi ha de grosses: la pantalla és molt més ampla
  for (let i = 0; i < 26; i++) {
    const z = -0.95 - rnd() * 1.9, side = rnd() < 0.62 ? 1 : -1, x = side * (0.42 * -z + 0.2 + rnd() * 1.7), r = 0.035 + rnd() * 0.075;
    if (totes.some((h) => Math.hypot(h.x - x, h.z - z) < h.rx + r)) continue;
    totes.push({ x, z, rx: r * 1.3, ry: r * 0.7, rz: r, v: i % VAR, to: 0.3 + rnd() * 0.5, r: rnd() * 6.28 });
  }
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0);
  for (let v = 0; v < VAR; v++) {
    const geo = mergeVertices(new THREE.IcosahedronGeometry(1, low ? 3 : 5).deleteAttribute('uv').deleteAttribute('normal'));
    const p = geo.attributes.position, a = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      a.fromBufferAttribute(p, i);
      const k = 1 + 0.10 * Math.sin(a.x * 2.3 + v * 1.7) * Math.cos(a.z * 2.9 + v) + 0.07 * Math.sin(a.y * 4.1 + a.x * 3.0 + v * 2.2) + 0.025 * Math.sin(a.z * 9 + v * 3) * Math.sin(a.x * 8 + v);
      // Palet: les cares de dalt, una mica aplanades
      p.setXYZ(i, a.x * k, Math.sign(a.y) * Math.pow(Math.abs(a.y), 0.85) * k, a.z * k);
    }
    geo.computeVertexNormals();
    const l = totes.filter((o) => o.v === v);
    const im = new THREE.InstancedMesh(geo, pedraM, l.length);
    geo.setAttribute('aTo', new THREE.InstancedBufferAttribute(Float32Array.from(l, (o) => o.to), 1));
    l.forEach((o, i) => im.setMatrixAt(i, m4.compose(new THREE.Vector3(o.x, o.ry * 0.42, o.z), q.setFromAxisAngle(Y, o.r), new THREE.Vector3(o.rx, o.ry, o.rz))));
    im.frustumCulled = false;
    group.add(im);
  }

  // ── La sonda amb el paracaigudes (mòdul de descens: 1,3 m; paracaigudes principal: 8,3 m) ──
  const penjoll = new THREE.Group();
  const env = T.entorn('boira', { sun: new THREE.Vector3(0.5, 0.75, -0.3).normalize(), cos: new THREE.Vector3(0, 1, 0), cosColor: 0xd08a3c, cosK: 1.6, cosR: 0.95, base: 0x6a3a12 });
  const capa = (o) => { const m = T.mats.mat(o); m.envMap = env; m.envMapIntensity = 1; return m; };
  const or = capa({ color: 0xd6b07a, metalness: 0.55, roughness: 0.5, normalMap: T.mats.foilX(1.5), normalScale: new THREE.Vector2(0.7, 0.7) });
  const alum = capa({ color: 0xd9d4c8, metalness: 0.7, roughness: 0.4 });
  const V2 = (x, y) => new THREE.Vector2(x, y);
  const cosS = new THREE.Mesh(new THREE.LatheGeometry([V2(0, -0.24), V2(0.3, -0.225), V2(0.52, -0.16), V2(0.63, -0.05), V2(0.655, 0.05), V2(0.64, 0.12), V2(0.6, 0.15), V2(0, 0.17)], 64), or);
  const anell = new THREE.Mesh(new THREE.TorusGeometry(0.655, 0.022, 10, 64).rotateX(Math.PI / 2), alum);
  penjoll.add(cosS, anell);
  for (let i = 0; i < 36; i++) { // 36 aletes que la fan girar
    const a = (i / 36) * Math.PI * 2;
    const al = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.05, 0.006), alum);
    al.position.set(Math.cos(a) * 0.69, 0, Math.sin(a) * 0.69);
    al.rotation.set(0.25, -a, 0);
    penjoll.add(al);
  }
  for (const [x, z, r, h] of [[0.2, 0.1, 0.13, 0.12], [-0.24, 0.16, 0.09, 0.16], [0.0, -0.3, 0.1, 0.1], [0.36, -0.2, 0.05, 0.2]]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 24), alum);
    c.position.set(x, 0.17 + h / 2, z);
    penjoll.add(c);
  }
  const Lp = 9.4, Rp = 4.15; // línies i radi (escurçades: la distància real sonda–paracaigudes és més gran)
  const telaM = new THREE.ShaderMaterial({
    side: THREE.DoubleSide, uniforms: U,
    vertexShader: `varying vec3 vN; varying vec3 vP; varying vec3 vV; void main(){ vP = position; vN = normalize(mat3(modelMatrix) * normal); vec4 m = modelViewMatrix * vec4(position,1.0); vV = m.xyz; gl_Position = projectionMatrix * m; }`,
    fragmentShader: /* glsl */ `
      ${LLUM} ${VEU} varying vec3 vN; varying vec3 vP;
      void main(){
        float a = atan(vP.z, vP.x) / 6.2831853 * 24.0;
        float cost = smoothstep(0.06, 0.0, abs(fract(a) - 0.5) - 0.44);
        float r = length(vP.xz) / ${Rp.toFixed(2)};
        float plec = 0.94 + 0.06 * cos(a * 6.2831853);
        vec3 c = vec3(1.0, 0.76, 0.46) * (0.70 + 0.30 * smoothstep(1.0, 0.0, r)) * plec; // la llum del cel travessa la tela
        c = mix(vec3(0.66, 0.42, 0.18), c, 0.3 + 0.7 * cost);
        gl_FragColor = vec4(veu(srgb(c)), 1.0);
      }`,
  });
  const perfil = [];
  for (let i = 0; i <= 14; i++) { const r = i / 14; perfil.push(V2(0.35 + r * (Rp * 0.8 - 0.35), 1.15 * Math.sqrt(1 - r * r * 0.72))); }
  const disc = new THREE.Mesh(new THREE.LatheGeometry(perfil, 96), telaM);
  const banda = new THREE.Mesh(new THREE.LatheGeometry([V2(Rp * 0.875, 0.32), V2(Rp * 0.93, -0.25), V2(Rp * 0.94, -0.85)], 96), telaM);
  const vela = new THREE.Group();
  vela.add(disc, banda);
  vela.position.y = Lp;
  penjoll.add(vela);
  const ln = [];
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    ln.push(c * Rp * 0.94, Lp - 0.85, s * Rp * 0.94, 0, 1.9, 0, c * Rp * 0.8, Lp + 0.6, s * Rp * 0.8, c * Rp * 0.875, Lp + 0.32, s * Rp * 0.875);
  }
  for (const a of [0, 2.09, 4.19]) ln.push(0, 1.9, 0, Math.cos(a) * 0.55, 0.16, Math.sin(a) * 0.55);
  penjoll.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(ln, 3)), new THREE.LineBasicMaterial({ color: 0x9c6a34, transparent: true, opacity: 0.75 })));
  penjoll.position.set(0, 300, 0);
  group.add(penjoll);

  // ── La càpsula, acabada de deixar anar per Cassini ────────
  const capsula = new THREE.Group();
  const huy = T.m.huygens;
  T.ambient(huy, T.entorn('tita', { sun: new THREE.Vector3(1, 0.28, 0.55).normalize(), cos: new THREE.Vector3(0, -0.1, -1), cosColor: 0xc98a3a, cosK: 0.35, cosR: 0.7, base: 0x0c0a08 }), 1.1);
  capsula.add(huy);
  capsula.visible = false;

  const centre = new THREE.Vector3(), DALT = new THREE.Vector3(0.45, 0.8, -0.2).normalize(), SUN = new THREE.Vector3(1, 0.28, 0.55).normalize();
  return {
    group, capsula, penjoll,
    ancora: new THREE.Vector3(...HU_CAM.l), // centre de la foto
    update(t, P, camera) {
      const u = P.hu;
      const alla = P.huOn > 0.5;
      group.visible = alla;
      capsula.visible = !alla && u > 0.0005;
      if (capsula.visible) {
        // S'allunya cap a Tità girant sobre ella mateixa (7 voltes per minut)
        const k = Math.min(u / 0.3, 1);
        capsula.position.set(W.TI.x + 1.1 - 0.5 * k, W.TI.y + 2.1 - 0.95 * k, W.TI.z + 28.6 - 15 * k);
        capsula.scale.setScalar(0.42);
        capsula.rotation.set(0, Math.PI / 2 - 0.35, 0);
        huy.rotation.x = t * 0.73;
        T.llums.posa(capsula.position, 1.0, SUN, { k: 6.5, color: 0xfff3e2, fill: DALT, fk: 0.35, fcolor: 0xd8a060 });
      }
      if (!alla) return;
      dom.position.copy(camera.position).sub(W.HU);
      const h = Math.max(camera.position.y, 0);
      U.uAlt.value = suau(30, 140, h);
      U.uFall.value = u * 26;
      penjoll.visible = h > 200;
      if (penjoll.visible) {
        penjoll.rotation.set(Math.sin(t * 0.9) * 0.05, t * 0.5, Math.cos(t * 0.7) * 0.06);
        penjoll.getWorldPosition(centre);
        T.llums.posa(centre, 1.4, DALT, { k: 1.8, color: 0xffc27a, fill: new THREE.Vector3(-0.5, -0.4, 0.7), fk: 0.7, fcolor: 0xd08a48 });
      }
    },
  };
}
