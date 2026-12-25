import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { STORY } from '../core/storyboard.js';
import { GLOBUS_VS, LLUM, VEU, camQuat, faceQuat, globus, loadMap, lonLat } from './planeta.js';
import ioUrl from '../assets/tex/io.webp';
import enceladUrl from '../assets/tex/encelad.webp';
import titaUrl from '../assets/tex/tita-ir.webp';

const offset = (id, base) => new THREE.Vector3(...STORY[id].cam.p).sub(base);

// ─────────────────────────────────────────────────────────────
//  Io: mapa real de la Galileo (USGS) i plomalls al lloc dels volcans de debò.
//  L'alçada dels plomalls és la mesurada, sense exagerar: Tvashtar 290 km (New Horizons, 2007), Pele
//  fins a 300 km i Prometheus uns 80 km (NASA/JPL, USGS), en una lluna de 1.821 km de radi.
// ─────────────────────────────────────────────────────────────
export function createIo(engine, SUN) {
  const R = W.IO_R, LON0 = -180;
  const g = new THREE.Group();
  g.position.copy(W.IO);
  g.quaternion.copy(faceQuat(offset('marees', W.IO), 128, -6, 0, LON0));
  const map = loadMap(engine, ioUrl);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uMap: { value: map }, uK: { value: 0 } },
    vertexShader: GLOBUS_VS,
    fragmentShader: /* glsl */ `
      ${LLUM}
      ${VEU}
      uniform vec3 uSun; uniform sampler2D uMap; uniform float uK;
      varying vec2 vUv; varying vec3 vO; varying vec3 vN; varying vec3 vE; varying vec3 vW;
      void main(){
        vec3 N = normalize(vN), E = normalize(vE), B = cross(N, E), V = normalize(cameraPosition - vW);
        vec3 a = srgb(texture2D(uMap, vUv).rgb);
        vec2 p = pendent(uMap, vUv, vec2(1.0 / 2048.0, 1.0 / 1024.0), length(vO.xz)) * 0.0025;
        vec3 n = normalize(N - p.x * E - p.y * B);
        vec3 col = a * pow(sec(N, n, V, uSun, 0.3), 1.1) * 1.08;
        gl_FragColor = vec4(veu(col * uK * vora(N, V)), 1.0);
      }
    `,
  });
  g.add(new THREE.Mesh(globus(R, engine.lowQuality ? 96 : 192), mat));
  // Plomalls: el gas puja, s'obre com un paraigua i cau
  const pMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uK: mat.uniforms.uK, uTime: { value: 0 }, uSun: { value: SUN } },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec3 vNv; varying vec3 vV; varying float vCara;
      void main(){ vP = position; vNv = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.0); vV = normalize(-m.xyz); vCara = abs(dot(normalize(normalMatrix * vec3(0.0, 1.0, 0.0)), vV)); gl_Position = projectionMatrix * m; }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uK; uniform float uTime; varying float vCara;
      varying vec3 vP; varying vec3 vNv; varying vec3 vV;
      void main(){
        float h = vP.y; // 0 a terra, 1 al capdamunt
        float vora = pow(1.0 - abs(dot(normalize(vNv), normalize(vV))), 1.6);
        float n = 0.75 + 0.45 * snoise(vec3(vP.xz * 4.0, vP.y * 3.0 - uTime * 0.35));
        float a = (vora * 0.9 + 0.12) * n * smoothstep(0.0, 0.25, h + 0.12);
        a *= smoothstep(0.42, 0.1, vCara); // contra el terra gairebé no es veu; a la vora, sí
        gl_FragColor = vec4(vec3(0.55, 0.68, 1.0) * a * 0.62 * uK, 1.0);
      }
    `,
  });
  const cupula = new THREE.SphereGeometry(1, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const [lon, lat, km, ample] of [[-123, 63, 290, 1.5], [105, -18.7, 300, 1.6], [-153, -1.5, 80, 1.5]]) {
    const n = lonLat(lon, lat, LON0);
    const m = new THREE.Mesh(cupula, pMat);
    const h = (km / 1821) * R;
    m.position.copy(n).multiplyScalar(R * 0.992);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), n);
    m.scale.set(h * ample * 0.75, h, h * ample * 0.75);
    g.add(m);
  }
  return {
    group: g,
    update(t, P) {
      g.visible = P.io > 0.002;
      mat.uniforms.uK.value = P.io;
      pMat.uniforms.uTime.value = t;
    },
  };
}

// ─────────────────────────────────────────────────────────────
//  Encèlad: mapa global de Cassini (PIA18435). El mapa és una foto amb llum de l'oest: la brillantor diu cap on
//  fa pendent el terreny. Se'n treu el relleu (estimat) i la llum la posa l'escena.
//  Les quatre «ratlles de tigre» s'han calcat del mateix mapa, en projecció polar (x, y en graus des del pol sud;
//  y cap a la vora esquerra del mapa).
// ─────────────────────────────────────────────────────────────
const RATLLES = [
  [[-18.6, -1.2], [-11.8, -7.9], [-6.3, -14.6], [-2.8, -21.3]],
  [[-14.2, 5.5], [-10.7, 0.8], [-6.3, -3.9], [-2.8, -8.7], [0.4, -12.2]],
  [[-7.1, 11.1], [-3.2, 6.3], [0.4, 1.2], [4.7, -3.2], [9.5, -8.7], [13.4, -14.2]],
  [[5.5, 9.5], [7.9, 3.9], [11.1, -0.4], [15.0, -3.9], [17.0, -6.7]],
];
const polar = ([x, y]) => {
  const co = (Math.hypot(x, y) * Math.PI) / 180, a = Math.atan2(x, y) - Math.PI;
  return new THREE.Vector3(Math.sin(a) * Math.sin(co), -Math.cos(co), Math.cos(a) * Math.sin(co));
};

const SEG = RATLLES.flatMap((r) => r.slice(1).map((q, i) => new THREE.Vector4(...r[i], ...q)));

export function createEncelad(engine, SUN) {
  const R = W.EN_R;
  const g = new THREE.Group(); // la lluna i els dolls
  const tot = new THREE.Group();
  g.position.copy(W.EN);
  tot.add(g);
  // De cara (encelad): el nord amb cràters i el sud llis al mateix cop d'ull
  const qCara = faceQuat(offset('encelad', W.EN), 168, -14);
  // Des del sud (gueisers): les quatre ratlles, escorçades, i els dolls contra el negre
  const oSud = offset('gueisers', W.EN);
  const qSud = faceQuat(oSud, 200, -62, 0);
  // A contrallum, com van veure els dolls les càmeres de Cassini
  const solSud = new THREE.Vector3(0.6, -0.78, 0.04).normalize().applyQuaternion(camQuat(oSud));
  const sun = SUN.clone();
  const mat = new THREE.ShaderMaterial({
    defines: { NSEG: SEG.length },
    uniforms: { uSun: { value: sun }, uMap: { value: loadMap(engine, enceladUrl) }, uSeg: { value: SEG }, uC: { value: new THREE.Vector4(0, 0, 0, 1) }, uTall: { value: 1 }, uQ: { value: new THREE.Matrix3() }, uMarca: { value: 0 } },
    vertexShader: GLOBUS_VS,
    fragmentShader: /* glsl */ `
      ${LLUM}
      ${VEU}
      uniform vec3 uSun; uniform sampler2D uMap; uniform vec4 uSeg[NSEG]; uniform vec4 uC; uniform float uTall; uniform mat3 uQ; uniform float uMarca;
      varying vec2 vUv; varying vec3 vO; varying vec3 vN; varying vec3 vE; varying vec3 vW;
      void main(){
        vec3 q3 = uQ * (vW - uC.xyz) / uC.w;            // un vuitè obert, sempre al mateix lloc de la pantalla
        if (min(q3.x, min(q3.y, q3.z)) > uTall) discard;
        vec3 N = normalize(vN), E = normalize(vE), B = cross(N, E), V = normalize(cameraPosition - vW);
        float m = texture2D(uMap, vUv).r;
        float loc = texture2D(uMap, vUv, 5.0).r;
        float s = (m - loc);                       // pendent cap a l'oest
        vec2 p = pendent(uMap, vUv, vec2(1.0 / 4096.0, 1.0 / 2048.0), length(vO.xz)) * 0.0014;
        vec3 n = normalize(N - E * s * 2.0 - B * p.y);
        // Neu gairebé blanca (és el cos més reflector del sistema solar); el color queda pla
        vec3 a = vec3(0.80, 0.83, 0.85) * (1.0 + abs(s) * 0.25);
        // Ratlles de tigre, remarcades una mica (als filtres de Cassini es veuen blavoses: gel de gra gruixut)
        if (vO.y < -0.85) {
          vec2 q = normalize(vec2(-vO.x, -vO.z)) * degrees(acos(clamp(-vO.y, -1.0, 1.0)));
          float d = 99.0;
          for (int i = 0; i < NSEG; i++) { vec2 A = uSeg[i].xy, D = uSeg[i].zw - A; d = min(d, length(q - A - D * clamp(dot(q - A, D) / dot(D, D), 0.0, 1.0))); }
          a = mix(a, vec3(0.42, 0.56, 0.62), 0.6 * smoothstep(1.1, 0.2, d));
        }
        float l = sec(N, n, V, uSun, 0.08);
        vec3 col = a * pow(l, 1.2) * 0.82;
        float fr = pow(1.0 - max(dot(N, V), 0.0), 3.0);
        col += vec3(0.8, 0.9, 1.0) * fr * max(dot(N, uSun), 0.0) * 0.12;
        // Reflex de Saturn a la nit d'Encèlad: molt feble, però es distingeix el globus
        col += a * 0.003 * (0.4 + 0.6 * max(dot(n, V), 0.0));
        // Un meridià pintat al gel: es veu quant es mou
        float lo = abs(vUv.x - 0.421) * 6.2831853 * length(vO.xz);
        col = mix(col, vec3(1.0, 0.30, 0.02) * (0.35 + 0.65 * l), uMarca * smoothstep(0.022, 0.014, lo) * smoothstep(0.93, 0.88, abs(vO.y)));
        gl_FragColor = vec4(veu(col * vora(N, V)), 1.0);
      }
    `,
  });
  const geoL = globus(R, engine.lowQuality ? 128 : 256);
  const mesh = new THREE.Mesh(geoL, mat);
  g.add(mesh);

  // ── Dues llunes obertes: una amb el gel enganxat a la roca i l'altra amb oceà ──
  const mat2 = mat.clone();
  mat2.uniforms.uMap = mat.uniforms.uMap;
  mat2.uniforms.uSun.value = SUN;
  const bessona = new THREE.Mesh(geoL, mat2);
  tot.add(bessona);
  // Cares del tall: gel, oceà (o més gel) i roca. Gruixos aproximats (Thomas et al., 2016: 21–26 km de gel)
  const cares = (mar) => {
    const gr = new THREE.Group();
    const cm = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: { uTall: { value: 1 }, uTime: { value: 0 }, uMar: { value: mar ? 1 : 0 }, uE: { value: 0 } },
      vertexShader: 'attribute float aE; varying vec3 vP; varying float vE; uniform float uTall; void main(){ vP = position; if (aE < 0.5) vP.x += uTall; else if (aE < 1.5) vP.y += uTall; else vP.z += uTall; vE = aE; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: /* glsl */ `
        ${NOISE}
        ${LLUM}
        ${VEU}
        uniform float uTall; uniform float uTime; uniform float uMar; varying vec3 vP; varying float vE;
        void main(){
          if (min(vP.x, min(vP.y, vP.z)) < uTall - 0.002 || length(vP) > 1.0) discard;
          float r = length(vP);
          float n = snoise(vP * 7.0), n2 = snoise(vP * 22.0);
          vec3 gel = vec3(0.80, 0.90, 0.97) * (0.92 + 0.08 * n2);
          vec3 mar = mix(vec3(0.02, 0.16, 0.42), vec3(0.10, 0.52, 0.86), smoothstep(0.79, 0.9, r)) * (1.0 + 0.35 * pow(abs(snoise(vec3(vP.xy * 14.0, vP.z * 14.0 + uTime * 0.4))), 0.6));
          vec3 roca = vec3(0.33, 0.27, 0.22) * (0.82 + 0.22 * n + 0.12 * n2);
          float w = fwidth(r) * 1.2;
          float fons = mix(0.79, 0.79, uMar);
          vec3 c = mix(roca, mix(gel, mar, uMar), smoothstep(fons - w, fons + w, r));
          c = mix(c, gel, smoothstep(0.9 - w, 0.9 + w, r));
          c *= vE < 0.5 ? 0.62 : vE < 1.5 ? 0.86 : 1.0;                 // cada cara, una mica diferent: es llegeix el volum
          c *= 0.55 + 0.45 * smoothstep(0.0, 0.45, length(vP) );
          gl_FragColor = vec4(veu(c * c * 0.95), 1.0);
        }`,
    });
    for (let e = 0; e < 3; e++) {
      const cg = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
      if (e === 0) cg.rotateY(-Math.PI / 2);
      if (e === 1) cg.rotateX(Math.PI / 2);
      cg.setAttribute('aE', new THREE.BufferAttribute(new Float32Array(4).fill(e), 1));
      const c = new THREE.Mesh(cg, cm);
      c.userData.e = e;
      gr.add(c);
    }
    tot.add(gr);
    return { gr, cm };
  };
  const caraA = cares(false), caraB = cares(true);
  const anchorsE = [new THREE.Vector3(), new THREE.Vector3()];
  // Base del tall: girada una mica respecte de la càmera perquè es vegin les tres cares
  const qTall = camQuat(offset('encelad', W.EN)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.42, -0.62, 0, 'YXZ')));
  const dretaE = new THREE.Vector3(1, 0, 0).applyQuaternion(camQuat(offset('encelad', W.EN)));
  const amuntE = new THREE.Vector3(0, 1, 0).applyQuaternion(camQuat(offset('encelad', W.EN)));

  // Dolls: surten de punts repartits per les quatre ratlles
  const N = engine.lowQuality ? 4000 : 9000;
  const pos = new Float32Array(N * 3), dir = new Float32Array(N * 3), seed = new Float32Array(N * 2);
  const punts = [];
  const NR = engine.lowQuality ? 5 : 9; // boques per ratlla: a la gamma baixa, menys i més intenses
  RATLLES.forEach((r) => {
    for (let i = 0; i < NR; i++) {
      const u = (i + 0.5) / NR * (r.length - 1), k = Math.min(Math.floor(u), r.length - 2), f = u - k;
      punts.push({ p: polar([r[k][0] + (r[k + 1][0] - r[k][0]) * f, r[k][1] + (r[k + 1][1] - r[k][1]) * f]), w: (0.35 + ((i * 7919 + r.length * 31) % 10) / 10) * (9 / NR), tx: ((i * 37) % 9) / 9 - 0.5, tz: ((i * 53) % 7) / 7 - 0.5 });
    }
  });
  const total = punts.reduce((s, q) => s + q.w, 0);
  const v = new THREE.Vector3();
  let k = 0, acc = punts[0].w;
  for (let i = 0; i < N; i++) {
    while ((i / N) * total > acc && k < punts.length - 1) acc += punts[++k].w;
    const q = punts[k];
    pos.set([q.p.x * R, q.p.y * R, q.p.z * R], i * 3);
    const ob = Math.pow(Math.random(), 2) * 0.34, an = Math.random() * 6.283;
    v.copy(q.p).add(new THREE.Vector3(q.tx * 0.34 + Math.cos(an) * ob, -0.55, q.tz * 0.34 + Math.sin(an) * ob)).normalize();
    dir.set([v.x, v.y, v.z], i * 3);
    seed.set([Math.random(), Math.random()], i * 2);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aDir', new THREE.BufferAttribute(dir, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 2));
  const gMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uPixel: { value: 1 }, uSunL: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      attribute vec3 aDir; attribute vec2 aSeed;
      uniform float uTime; uniform float uAmount; uniform float uPixel; uniform vec3 uSunL;
      varying float vA;
      void main(){
        float age = fract(uTime / 7.0 + aSeed.x);
        float alt = (0.35 + 1.5 * aSeed.y * aSeed.y) * ${(R * 1.35).toFixed(2)};
        vec3 p = position + aDir * alt * (1.0 - pow(1.0 - age, 1.7));
        // A l'ombra de la lluna el doll no es veu: s'encén quan li toca el Sol
        float al = dot(p, uSunL);
        float b = sqrt(max(dot(p, p) - al * al, 0.0));
        float sol = al < 0.0 ? smoothstep(${(R * 0.96).toFixed(3)}, ${(R * 1.03).toFixed(3)}, b) : 1.0;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vA = uAmount * smoothstep(0.0, 0.03, age) * pow(1.0 - age, 1.6) * (0.12 + 0.88 * sol);
        float mida = (0.05 + age * 0.12) * uPixel * (62.0 / -mv.z);
        vA *= min(1.0, mida * mida / 1.44) * smoothstep(30.0, 14.0, -mv.z); // de lluny, el gra es fon amb el vel
        gl_PointSize = max(mida, 1.2);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        gl_FragColor = vec4(vec3(0.74, 0.86, 1.0) * smoothstep(0.5, 0.0, d) * vA * 0.5, 1.0);
      }
    `,
  });
  const jets = new THREE.Points(geo, gMat);
  jets.frustumCulled = false;
  g.add(jets);

  // Velos: cada boca és un raig suau i continu que s'eixampla amb l'alçada, com a les fotos de Cassini
  const NB = punts.length;
  const vG = new THREE.InstancedBufferGeometry();
  const tira = new THREE.PlaneGeometry(2, 1, 6, 14).translate(0, 0.5, 0); // prou trossos perquè el ventall no es doblegui
  vG.setAttribute('position', tira.attributes.position);
  vG.setIndex(tira.index);
  const iP = new Float32Array(NB * 3), iD = new Float32Array(NB * 3), iS = new Float32Array(NB * 2);
  punts.forEach((b, i) => {
    iP.set([b.p.x * R * 0.995, b.p.y * R * 0.995, b.p.z * R * 0.995], i * 3);
    v.copy(b.p).add(new THREE.Vector3(b.tx * 0.34, -0.55, b.tz * 0.34)).normalize();
    iD.set([v.x, v.y, v.z], i * 3);
    iS.set([b.w, i * 1.7], i * 2);
  });
  vG.setAttribute('iP', new THREE.InstancedBufferAttribute(iP, 3));
  vG.setAttribute('iD', new THREE.InstancedBufferAttribute(iD, 3));
  vG.setAttribute('iS', new THREE.InstancedBufferAttribute(iS, 2));
  const vMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uTime: gMat.uniforms.uTime, uAmount: gMat.uniforms.uAmount, uSunL: gMat.uniforms.uSunL },
    vertexShader: /* glsl */ `
      attribute vec3 iP; attribute vec3 iD; attribute vec2 iS;
      varying vec2 vQ; varying vec2 vS; varying vec3 vP;
      void main(){
        float L = ${(R * 1.7).toFixed(2)} * (0.45 + 0.55 * iS.x);
        vec3 p = iP + iD * position.y * L;
        vec3 c = (inverse(modelViewMatrix) * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
        vec3 l = normalize(cross(iD, c - p));       // el pla sempre mira la càmera
        p += l * position.x * (0.035 + position.y * 0.62 * (0.5 + 0.5 * iS.x)) * ${R.toFixed(2)} * 0.62;
        vQ = position.xy; vS = iS; vP = p;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uAmount; uniform vec3 uSunL;
      varying vec2 vQ; varying vec2 vS; varying vec3 vP;
      void main(){
        float h = vQ.y;
        float nucli = exp(-vQ.x * vQ.x * 22.0) * 0.6 + exp(-vQ.x * vQ.x * 6.0) * 0.45;
        nucli *= 1.0 - smoothstep(0.55, 1.0, abs(vQ.x));
        float n = 0.8 + 0.35 * snoise(vec3(vQ.x * 2.5 + vS.y, h * 3.2 - uTime * 0.22, vS.y));
        float al = dot(vP, uSunL);
        float b = sqrt(max(dot(vP, vP) - al * al, 0.0));
        float sol = al < 0.0 ? smoothstep(${(R * 0.95).toFixed(3)}, ${(R * 1.04).toFixed(3)}, b) : 1.0;
        float a = nucli * n * (exp(-h * 4.2) * 0.9 + 0.1 * (1.0 - h)) * (1.0 - smoothstep(0.6, 1.0, h));
        gl_FragColor = vec4(vec3(0.72, 0.85, 1.0) * a * vS.x * (0.1 + 0.9 * sol) * uAmount * 0.42, 1.0);
      }
    `,
  });
  const vels = new THREE.Mesh(vG, vMat);
  vels.frustumCulled = false;
  g.add(vels);

  const q = new THREE.Quaternion(), bal = new THREE.Quaternion(), EIX = new THREE.Vector3(0, 1, 0);
  const M4 = new THREE.Matrix4();
  M4.makeRotationFromQuaternion(qTall.clone().invert());
  for (const m of [mat, mat2]) m.uniforms.uQ.value.setFromMatrix4(M4);
  return {
    group: tot,
    lluna: g,
    anchors: anchorsE,
    solSud,
    update(t, P, camera) {
      q.slerpQuaternions(qCara, qSud, P.enSud);
      // Balanceig: ±0,120° mesurats; amb el gel enganxat a la roca serien ±0,032° (Thomas et al., 2016).
      // Exagerat 60 vegades: ±7,2° i ±1,9°
      const gir = Math.sin(t * 0.8) * (Math.PI / 180) * (1 - P.enSud);
      bal.setFromAxisAngle(EIX, gir * 7.2);
      g.quaternion.copy(q).multiply(bal);
      const dos = P.enDos;
      const obert = Math.min(Math.max((dos - 0.35) / 0.65, 0), 1);
      const o = 1.001 - obert * obert * (3 - 2 * obert) * 0.999;
      const esc = 1 - dos * Math.max(0, 1 - camera.aspect / 1.72);
      g.scale.setScalar(esc);
      bessona.visible = caraA.gr.visible = caraB.gr.visible = dos > 0.02;
      mat.uniforms.uTall.value = dos > 0.02 ? o : 2;
      mat.uniforms.uMarca.value = mat2.uniforms.uMarca.value = obert;
      mat.uniforms.uC.value.set(W.EN.x, W.EN.y, W.EN.z, R * esc);
      if (bessona.visible) {
        const ample = 5.35 * Math.min(camera.aspect / 1.778, 1) * (1 + (1 - dos) * 1.6);
        bessona.position.copy(W.EN).addScaledVector(dretaE, -ample);
        bessona.scale.setScalar(esc);
        bal.setFromAxisAngle(EIX, gir * 1.9);
        bessona.quaternion.copy(q).multiply(bal);
        mat2.uniforms.uTall.value = o;
        mat2.uniforms.uC.value.set(bessona.position.x, bessona.position.y, bessona.position.z, R * esc);
        for (const [c, p] of [[caraA, bessona.position], [caraB, W.EN]]) {
          c.gr.position.copy(p);
          c.gr.quaternion.copy(qTall);
          c.gr.scale.setScalar(R * esc);
          c.cm.uniforms.uTall.value = o;
          c.cm.uniforms.uTime.value = t;
          c.gr.children.forEach((m) => m.position.set(m.userData.e === 0 ? o : 0, m.userData.e === 1 ? o : 0, m.userData.e === 2 ? o : 0));
        }
        anchorsE[0].copy(bessona.position).addScaledVector(amuntE, -R * esc * 1.22);
        anchorsE[1].copy(W.EN).addScaledVector(amuntE, -R * esc * 1.22);
      }
      sun.copy(SUN).lerp(solSud, P.enSud).normalize();
      gMat.uniforms.uSunL.value.copy(sun).applyQuaternion(q.copy(g.quaternion).invert());
      gMat.uniforms.uTime.value = t;
      gMat.uniforms.uPixel.value = engine.ratio;
      gMat.uniforms.uAmount.value = P.geyser;
      jets.visible = vels.visible = P.geyser > 0.001;
    },
  };
}

// ─────────────────────────────────────────────────────────────
//  Tità. Es calcula raig a raig sobre una esfera més gran que ella:
//    boira taronja fins a uns 300 km i una capa prima, blavosa i separada, cap als 500 km (Cassini);
//    escombrat de llum visible → infraroig, que destapa el mapa real (Cassini ISS, 938 nm, PIA19658).
// ─────────────────────────────────────────────────────────────
export function createTita(engine, SUN) {
  const R = W.TI_R; // radi on la boira es torna opaca (2.575 + 300 km)
  const g = new THREE.Group();
  g.position.copy(W.TI);
  const qMapa = faceQuat(offset('tita', W.TI), 185, -4); // Shangri-La i Adiri, prop d'on va baixar la Huygens
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: {
      uSun: { value: SUN }, uMap: { value: loadMap(engine, titaUrl) }, uC: { value: W.TI },
      uIR: { value: 0 }, uInv: { value: new THREE.Matrix3() }, uDreta: { value: new THREE.Vector3(1, 0, 0) },
    },
    vertexShader: /* glsl */ `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
    fragmentShader: /* glsl */ `
      ${LLUM}
      ${VEU}
      uniform vec3 uSun; uniform vec3 uC; uniform sampler2D uMap; uniform float uIR; uniform mat3 uInv; uniform vec3 uDreta;
      varying vec3 vW;
      const float R = ${R.toFixed(2)};
      void main(){
        vec3 ro = (cameraPosition - uC) / R, rd = normalize(vW - cameraPosition);
        float tc = -dot(ro, rd);
        vec3 pm = ro + rd * tc;            // punt més proper al centre
        float b = length(pm);
        vec3 V = -rd;
        // ── Llum visible: boira taronja sense detall
        float h = sqrt(max(1.0 - b * b, 0.0));
        vec3 N = normalize(b < 1.0 ? pm - rd * h : pm);
        float mu0 = dot(N, uSun), mu = max(dot(N, V), 0.0);
        float dia = smoothstep(-0.22, 0.75, mu0) * (0.35 + 0.65 * max(mu0, 0.0)); // la boira escampa la llum més enllà del terminador
        float cos_ = smoothstep(1.004, 0.985, b);
        vec3 tar = mix(vec3(0.70, 0.40, 0.11), vec3(0.80, 0.54, 0.20), pow(mu, 0.6));
        tar *= 1.0 - 0.10 * smoothstep(-0.2, 0.5, N.y); // l'hemisferi nord, una mica més fosc
        vec3 vis = tar * dia * mix(0.5, 1.0, pow(mu, 0.5)) * 1.02;
        // ── Infraroig (938 nm): la boira gairebé no hi és i es veu el terra (radi real: 2.575 km)
        const float RS = 0.896;
        vec3 ir = vec3(0.0); float cosI = smoothstep(RS + 0.003, RS - 0.004, b);
        if (b < RS + 0.004) {
          vec3 Ns = normalize(pm - rd * sqrt(max(RS * RS - b * b, 0.0)));
          vec3 o = uInv * Ns;
          vec2 uv = vec2(atan(o.x, o.z) / 6.2831853 + 0.5, asin(clamp(o.y, -1.0, 1.0)) / 3.14159265 + 0.5);
          float m = textureLod(uMap, uv, 0.0).r;
          m = pow(smoothstep(0.08, 0.80, m), 1.25);
          float ms = max(dot(Ns, uSun), 0.0), mv = max(dot(Ns, V), 0.0);
          ir = mix(vec3(0.12, 0.10, 0.09), vec3(0.78, 0.74, 0.68), m) * pow(ms, 0.85) * mix(0.75, 1.0, mv);
        }
        // ── Vora: la boira de dalt i la capa separada, blavoses perquè escampen més el blau
        float dv = smoothstep(-0.55, 0.45, dot(normalize(pm), uSun));
        float alta = exp(-max(b - 1.0, 0.0) / 0.013) * smoothstep(0.95, 1.0, b);
        float capa = exp(-pow((b - 1.062) / 0.0065, 2.0)) * 0.42 + exp(-pow((b - 1.05) / 0.016, 2.0)) * 0.10;
        vec3 aire = (mix(vec3(0.72, 0.46, 0.20), vec3(0.36, 0.46, 0.86), smoothstep(0.996, 1.022, b)) * alta * 0.42 + vec3(0.34, 0.42, 0.85) * capa * 0.6) * dv;
        // ── Escombrat: una línia vertical que travessa el disc d'esquerra a dreta
        float x = dot(pm, uDreta);
        float lim = mix(-1.25, 1.25, uIR);
        float k = 1.0 - smoothstep(lim - 0.012, lim + 0.012, x);
        vec3 col = mix(vis * cos_ + aire, ir * cosI + aire * 0.35, k);
        float ln = exp(-pow((x - lim) / 0.008, 2.0)) * step(b, 1.0) * smoothstep(0.0, 0.02, uIR) * smoothstep(1.0, 0.98, uIR);
        col += vec3(1.0, 0.86, 0.7) * ln * 0.5;
        float al = mix(cos_, cosI, k);
        gl_FragColor = vec4(veu(col), clamp(al, 0.0, 1.0));
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R * 1.14, 64, 48), mat);
  g.add(mesh);
  const inv = new THREE.Matrix4();
  let clock = 0;
  const st = { t: 0 };
  return {
    group: g,
    state: st,
    update(t, dt, P, camera, quiet) {
      g.visible = P.ti > 0.5;
      inv.makeRotationFromQuaternion(qMapa).transpose();
      mat.uniforms.uInv.value.setFromMatrix4(inv);
      mat.uniforms.uDreta.value.set(1, 0, 0).applyQuaternion(camera.quaternion);
      // L'escombrat comença quan la càmera ja s'ha aturat i s'atura abans del final: queden les dues mirades de costat
      clock = P.tiIR > 0.99 ? clock + dt : 0;
      st.t = clock;
      const a = quiet ? 1 : Math.min(Math.max((clock - 2.5) / 4.5, 0), 1);
      mat.uniforms.uIR.value = a * a * (3 - 2 * a) * 0.7;
    },
  };
}
