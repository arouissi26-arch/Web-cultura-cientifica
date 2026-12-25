import * as THREE from 'three';
import { W } from '../core/world.js';
import { VEU, camQuat } from './planeta.js';
import { STORY } from '../core/storyboard.js';
import { ndc } from '../core/ndc.js';
import { createClipper } from './clipper.js';
import diaUrl from '../assets/tex/terra-dia.webp';
import capesUrl from '../assets/tex/terra-capes.webp';

// ─────────────────────────────────────────────────────────────
//  La Terra i el pas d'Europa Clipper (3 de desembre de 2026).
//  La corba és una hipèrbola de Kepler amb la Terra al focus: el periàpside surt de l'altura
//  real del pas (uns 3.200 km, és a dir 1,5 radis); l'excentricitat és il·lustrativa, i per
//  això l'etiqueta diu «trajectòria esquemàtica».
// ─────────────────────────────────────────────────────────────
const TL = new THREE.TextureLoader();
function tex(url) {
  const t = TL.load(url);
  t.colorSpace = THREE.NoColorSpace; // es linealitza al shader
  t.anisotropy = 8;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}
let mapes;
export const mapesTerra = () => (mapes ||= { dia: tex(diaUrl), capes: tex(capesUrl) });

const VS = /* glsl */ `
  varying vec2 vUv; varying vec3 vN; varying vec3 vWorld;
  void main(){
    vUv = uv;
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

const ECC = 3;
const RP = 1.5 * W.EA_R;
const PASS = 9; // segons que dura el pas a la pantalla
const F_IN = -1.25; // anomalia hiperbòlica inicial i final
const F_OUT = 0.55;
const F_JUP = 0.84; // on es dibuixa Júpiter: en la direcció de sortida, no a escala

export function createTerra(engine, SUN) {
  const group = new THREE.Group();
  group.position.copy(W.EA);
  const low = engine.lowQuality;

  const tilt = new THREE.Group();
  tilt.rotation.z = THREE.MathUtils.degToRad(-23.4);
  group.add(tilt);
  const mat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uDia: { value: mapesTerra().dia }, uCapes: { value: mapesTerra().capes }, uCloud: { value: 0 }, uK: { value: 0 } },
    vertexShader: VS,
    fragmentShader: /* glsl */ `
      ${VEU}
      uniform vec3 uSun; uniform sampler2D uDia; uniform sampler2D uCapes; uniform float uCloud; uniform float uK;
      varying vec2 vUv; varying vec3 vN; varying vec3 vWorld;
      void main(){
        vec3 n = normalize(vN);
        vec3 v = normalize(cameraPosition - vWorld);
        float d = dot(n, uSun);
        vec3 dia = pow(texture2D(uDia, vUv).rgb, vec3(2.2));
        vec2 capes = texture2D(uCapes, vUv).gb;
        float cloud = texture2D(uCapes, vUv + vec2(uCloud, 0.0)).r;
        // Ombra dels núvols: el mateix mapa, llegit una mica cap al Sol
        vec3 east = normalize(cross(vec3(0.0, 1.0, 0.0), n));
        vec3 north = cross(n, east);
        vec2 off = vec2(dot(uSun, east), dot(uSun, north)) * 0.0022 / max(d, 0.25);
        float shade = texture2D(uCapes, vUv + vec2(uCloud, 0.0) + off).r;
        float day = smoothstep(-0.08, 0.16, d); // terminador suau: hi ha aire
        vec3 col = dia * 1.15 * (1.0 - 0.6 * shade);
        // Reflex del Sol a l'oceà (només on hi ha aigua i no hi ha núvols)
        vec3 h = normalize(uSun + v);
        float spec = pow(max(dot(n, h), 0.0), 260.0) * 0.25 + pow(max(dot(n, h), 0.0), 40.0) * 0.02;
        col += vec3(1.0, 0.92, 0.78) * spec * smoothstep(0.4, 0.9, capes.y) * (1.0 - cloud);
        col = mix(col, vec3(0.86, 0.89, 0.93), smoothstep(0.05, 0.8, cloud) * 0.95);
        col += vec3(0.018, 0.031, 0.066); // l'aire escampa llum blava per tot el disc: des de l'espai, el mar mai no és negre
        col *= max(d, 0.0) * 1.3 * day;
        // Dispersió: vora blava de dia i ataronjada al terminador
        float rim = pow(1.0 - max(dot(n, v), 0.0), 2.6);
        col += mix(vec3(0.4, 0.17, 0.07), vec3(0.13, 0.26, 0.55), smoothstep(0.0, 0.3, d)) * rim * day * 0.75;
        // Llums de nit
        col += vec3(1.0, 0.72, 0.38) * capes.x * (1.0 - smoothstep(-0.14, 0.02, d)) * 0.5 * (1.0 - cloud * 0.8);
        gl_FragColor = vec4(veu(col * uK), 1.0);
      }
    `,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(W.EA_R, low ? 96 : 160, low ? 64 : 112), mat);
  earth.rotation.y = 2.2;
  tilt.add(earth);

  // Atmosfera: una closca fina que només es veu a la vora
  const airMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.BackSide,
    uniforms: { uSun: { value: SUN }, uK: mat.uniforms.uK },
    vertexShader: VS,
    fragmentShader: /* glsl */ `
      uniform vec3 uSun; uniform float uK; varying vec3 vN; varying vec3 vWorld;
      void main(){
        vec3 n = normalize(vN);
        float f = max(dot(n, normalize(vWorld - cameraPosition)), 0.0); // 0 a la vora exterior
        float a = pow(f * 3.0, 2.2);
        float day = smoothstep(-0.2, 0.35, dot(n, uSun));
        gl_FragColor = vec4(vec3(0.2, 0.48, 1.0) * a * day * 0.9 * uK, 1.0);
      }
    `,
  });
  group.add(new THREE.Mesh(new THREE.SphereGeometry(W.EA_R * 1.028, 96, 64), airMat));

  // ── La trajectòria ───────────────────────────────────────
  // Base del pla: la dreta i el dalt de la pantalla d'aquest beat (càmera a l'azimut 10°)
  const AZ = THREE.MathUtils.degToRad(10);
  const U = new THREE.Vector3(Math.cos(AZ), 0, -Math.sin(AZ));
  const V = new THREE.Vector3(0, 1, 0);
  const PHI = THREE.MathUtils.degToRad(160);
  const a = RP / (ECC - 1);
  const b = a * Math.sqrt(ECC * ECC - 1);
  function at(F, out) {
    // Focus a l'origen; x cap al periàpside
    const x = a * (ECC - Math.cosh(F));
    const y = -b * Math.sinh(F); // horari: puja per l'esquerra i surt cap a la dreta
    const c = Math.cos(PHI), s = Math.sin(PHI);
    return out.set(0, 0, 0).addScaledVector(U, x * c - y * s).addScaledVector(V, x * s + y * c);
  }
  // Temps ↔ anomalia (equació de Kepler hiperbòlica): va més de pressa a prop de la Terra
  const meanOf = (F) => ECC * Math.sinh(F) - F;
  function solve(M) {
    let F = Math.asinh(M / ECC);
    for (let i = 0; i < 6; i++) F -= (ECC * Math.sinh(F) - F - M) / (ECC * Math.cosh(F) - 1);
    return F;
  }
  const M0 = meanOf(F_IN);
  const M1 = meanOf(F_OUT);

  class Path extends THREE.Curve {
    getPoint(u, out = new THREE.Vector3()) { return at(F_IN + (F_JUP - 0.03 - F_IN) * u, out); }
  }
  const lineMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false,
    uniforms: { uDone: { value: 0 }, uK: mat.uniforms.uK },
    vertexShader: `varying float vU; void main(){ vU = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uDone; uniform float uK; varying float vU;
      void main(){
        float done = step(vU, uDone);
        // Fet: línia contínua. Per fer: a traços
        float dash = step(0.5, fract(vU * 30.0));
        float a = mix(0.34 * dash, 0.95, done) * smoothstep(0.0, 0.12, vU) * smoothstep(1.0, 0.93, vU);
        gl_FragColor = vec4(vec3(0.62, 0.86, 1.0) * uK, a * uK);
      }
    `,
  });
  group.add(new THREE.Mesh(new THREE.TubeGeometry(new Path(), 220, 0.11, 8), lineMat));

  const dotMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const ship = new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 16), dotMat);
  group.add(ship);
  // La nau, en primer terme: s'allunya de la Terra cap a Júpiter
  const nau = createClipper(engine);
  const cC = STORY.clipper.cam, cOff = new THREE.Vector3(...cC.p).sub(W.EA), cQ = camQuat(cOff);
  const T = engine.taller;
  T.ambient(nau, T.entorn('clipper', { sun: SUN, cos: cOff.clone().negate().normalize(), cosColor: 0x3a6cc8, cosK: 0.5, cosR: 0.35, base: 0x04050a }), 1.1);
  nau.scale.setScalar(0.42);
  group.add(nau);
  const nC = new THREE.Vector3(), QB = new THREE.Quaternion();
  // Júpiter: només un punt brillant, com es veu des d'aquí
  const jup = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe2b8 }));
  at(F_JUP, jup.position);
  group.add(jup);

  const anchors = [new THREE.Vector3(), new THREE.Vector3()];
  let clock = 0;
  return {
    group,
    earth,
    tilt,
    anchors,
    update(dt, P, camera) {
      const on = P.earth > 0.002;
      group.visible = on;
      if (!on) {
        clock = 0;
        return;
      }
      clock += dt;
      mat.uniforms.uK.value = P.earth;
      mat.uniforms.uCloud.value = clock * 0.0004;
      earth.rotation.y = 2.2 + clock * 0.006;
      // Surt quan el text ja hi és, passa arran de la Terra i es queda camí de Júpiter
      const u = Math.min(1, Math.max(0, (clock - 2.2) / PASS));
      const F = solve(M0 + (M1 - M0) * u);
      at(F, ship.position);
      lineMat.uniforms.uDone.value = (F - F_IN) / (F_JUP - 0.03 - F_IN);
      ship.visible = false;
      const av = engine.quiet === true ? 1 : 1 - Math.exp(-clock / 9);
      ndc(camera, 0.16 + 0.12 * av, -0.52 + 0.1 * av, 21 + 7 * av, nC).sub(W.EA);
      nau.position.copy(nC);
      QB.setFromEuler(new THREE.Euler(0.5, 0.5 + clock * 0.004, 0.22));
      nau.quaternion.copy(cQ).multiply(QB);
      T.llums.posa(nC.clone().add(W.EA), 8, SUN, { k: 5.5 * P.earth, fill: cOff.clone().negate().normalize(), fk: 0.35 * P.earth, fcolor: 0x6fa0ff });
      anchors[0].set(1.6, 0.9, 0).applyQuaternion(nau.quaternion).multiplyScalar(0.42).add(nC).add(W.EA);
      anchors[1].copy(jup.position).add(W.EA);
      dotMat.color.setScalar(P.earth * 1.6);
      jup.material.color.setRGB(1.5 * P.earth, 1.3 * P.earth, 1.0 * P.earth);
    },
  };
}
