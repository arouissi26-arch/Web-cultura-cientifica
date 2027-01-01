import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { createTerra } from './terra.js';
import { createEuropa } from './europa.js';
import { createJupiter, createSaturn } from './gegants.js';
import { createHuygens } from './huygens.js';
import { createCamp } from './europa-camp.js';
import { createEspectre } from './espectre.js';
import { createFils } from '../core/fils.js';
import { createCassini } from './cassini.js';
import { createEncelad, createIo, createTita } from './llunes.js';

// Capítol 1: Llunes amb oceans. Cada astre té el seu fitxer; aquí hi ha el tall d'Europa i la marea.
const SUN = new THREE.Vector3(1, 0.28, 0.55).normalize();

const SRGB = /* glsl */ `vec3 srgb(vec3 c){ return pow(c, vec3(2.2)); }`;

export function createOceans(engine, { onGra } = {}) {
  const group = new THREE.Group();

  const jupiter = createJupiter(engine, SUN);
  group.add(jupiter.mesh);

  // ── Europa ────────────────────────────────────────────────
  const europa = new THREE.Group();
  europa.position.copy(W.EU);
  group.add(europa);

  // Tall pla (com tallar una taronja): la cara del tall mostra les capes com a cercles concèntrics
  const CUT_N = new THREE.Vector3(0.62, 0.16, 0.77).normalize();
  const cutU = { uPlane: { value: 1.01 }, uCutN: { value: CUT_N } };
  const eu = createEuropa(engine, SUN, cutU);
  const europaMat = eu.mesh.material;
  const europaSphere = eu.mesh;
  // Marea (metàfora): l'eix +X apunta a Júpiter i l'esfera s'hi estira i s'hi arronsa
  const tideG = new THREE.Group();
  tideG.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), W.JUP.clone().sub(W.EU).normalize());
  const tideQ = tideG.quaternion.clone().invert();
  europa.add(tideG);
  tideG.add(europaSphere);

  // Cares del tall: dos semidiscos amb les capes (gel, oceà, mantell, nucli)
  const capMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOpen: { value: 0 }, uCenterW: { value: new THREE.Vector3() } },
    vertexShader: /* glsl */ `
      uniform vec3 uCenterW;
      varying vec2 vP; varying float vR;
      void main(){
        vP = position.xy / ${W.EU_R.toFixed(2)};
        vec4 w = modelMatrix * vec4(position, 1.0);
        vR = length(w.xyz - uCenterW) / ${W.EU_R.toFixed(2)};
        gl_Position = projectionMatrix * viewMatrix * w;
      }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${SRGB}
      uniform float uTime; uniform float uOpen;
      varying vec2 vP; varying float vR;
      void main(){
        float r = vR;
        if (r > 1.0) discard;
        vec3 col;
        float n = snoise(vec3(vP * 9.0, uTime * 0.05));
        if (r > 0.9) {
          // Escorça de gel, amb grietes
          float cr = pow(1.0 - abs(snoise(vec3(vP * 14.0, 1.0))), 10.0);
          col = mix(srgb(vec3(0.78, 0.9, 1.0)), srgb(vec3(0.95, 0.98, 1.0)), (r - 0.9) * 10.0) * 0.9;
          col = mix(col, srgb(vec3(0.4, 0.62, 0.8)), cr * 0.6);
        } else if (r > 0.74) {
          // Oceà: brilla des de dins, amb càustiques que es mouen
          float cau = pow(abs(snoise(vec3(vP * 18.0, uTime * 0.35))), 0.6);
          float depth = (r - 0.74) / 0.16;
          col = mix(srgb(vec3(0.02, 0.18, 0.5)), srgb(vec3(0.18, 0.7, 1.0)), depth);
          col *= 1.2 + 1.6 * (1.0 - cau);
          col *= 0.6 + 0.9 * uOpen;
        } else if (r > 0.34) {
          col = srgb(vec3(0.33, 0.27, 0.22)) * (0.75 + 0.25 * n);
          col = mix(col, srgb(vec3(0.5, 0.36, 0.25)), smoothstep(0.34, 0.74, r) * 0.4);
        } else {
          col = srgb(vec3(0.75, 0.42, 0.18)) * (1.0 + 0.6 * (1.0 - r / 0.34)) * (0.9 + 0.1 * n);
        }
        // Línia fina entre capes
        float e = 0.0;
        e += smoothstep(0.006, 0.0, abs(r - 0.9));
        e += smoothstep(0.006, 0.0, abs(r - 0.74));
        e += smoothstep(0.006, 0.0, abs(r - 0.34));
        col += vec3(0.9, 0.97, 1.0) * e * 0.35;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const capGeo = new THREE.CircleGeometry(W.EU_R, 160);
  const cap = new THREE.Mesh(capGeo, capMat);
  cap.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), CUT_N);
  europa.add(cap);
  // Base del pla del tall (per col·locar les etiquetes)
  const cutU1 = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), CUT_N).normalize();
  const cutV1 = new THREE.Vector3().crossVectors(CUT_N, cutU1).normalize();

  // Ancoratges de les etiquetes (radi relatiu i angle dins la cara del tall)
  const LAYERS = [
    { f: 0.95, phi: 0.95 },
    { f: 0.82, phi: 0.35 },
    { f: 0.55, phi: -0.6 },
    { f: 0.15, phi: -0.2 },
  ];
  const anchors = LAYERS.map(() => new THREE.Vector3());

  // ── Els altres mons ───────────────────────────────────────
  const io = createIo(engine, SUN);
  const saturn = createSaturn(engine, SUN);
  const encelad = createEncelad(engine, SUN);
  const tita = createTita(engine, SUN);
  const nau = createCassini(engine, encelad.solSud, onGra);
  const huygens = createHuygens(engine);
  group.add(huygens.group, huygens.capsula);
  group.add(io.group, saturn.sys, encelad.group, tita.group, nau.group);

  // ── Camp magnètic, òrbita ovalada i espectre ──────────────
  const camp = createCamp(engine);
  group.add(camp.group);
  // Òrbita d'Europa vista des d'un punt que gira amb ella: una el·lipse petita (epicicle). Excentricitat, molt exagerada
  const EXC = 3;
  const aJ = W.JUP.clone().sub(W.EU).normalize(), deC = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), aJ).normalize().add(new THREE.Vector3(0, 0.55, 0)).normalize(); // inclinada, perquè es vegi l'oval
  const orb = createFils(1, 97, { gruix: 0.09 });
  orb.mat.uniforms.uK.value = 0;
  for (let i = 0; i < 97; i++) {
    const a = (i / 96) * Math.PI * 2;
    const v = new THREE.Vector3().addScaledVector(aJ, EXC * Math.cos(a)).addScaledVector(deC, 2 * EXC * Math.sin(a));
    orb.p.set([v.x, v.y, v.z], i * 3);
  }
  orb.puja();
  orb.color[0].set(0.6, 0.85, 1, 1);
  group.add(orb.mesh);
  const espectre = createEspectre(engine, engine.taller.m.webb);
  group.add(espectre.group);

  // ── La Terra i el pas d'Europa Clipper ────────────────────
  const terra = createTerra(engine, SUN);
  group.add(terra.group);

  return {
    group,
    anchors,
    terra,
    nau,
    encelad,
    espectre,
    huygens,
    // quiet: imatge final sense animació (captures del mode segur)
    quiet: false,
    // per a scripts/planetes.cjs: cada astre amb l'angle i la llum d'una foto real
    prova: { sol: SUN, europa: europaSphere, io: io.group, encelad: encelad.lluna, saturn: saturn.sys, solSaturn: saturn.sol, jupiter: jupiter.mesh, tita: tita.group, terra: terra.group },
    update(t, dt, P, camera) {
      terra.update(dt, P, camera);
      jupiter.update(t, dt, P, camera);
      saturn.update(t, P, camera);
      io.update(t, P);
      encelad.update(t, P, camera);
      camp.update(t, P);
      espectre.update(t, dt, P, camera);
      nau.update(t, dt, P);
      huygens.update(t, P, camera);
      tita.update(t, dt, P, camera, this.quiet);
      capMat.uniforms.uTime.value = t;

      eu.update(P);
      europaSphere.quaternion.premultiply(tideQ); // la superfície no gira amb l'eix de la marea
      // Estirament exagerat: fins al 18 % del radi (el real serien desenes de metres en 1.561 km)
      // S'estira més quan és a prop de Júpiter (perigeu de l'el·lipse) i menys quan n'és lluny
      const M = t * 0.85;
      europa.position.copy(W.EU).addScaledVector(aJ, P.tide * EXC * Math.cos(M)).addScaledVector(deC, P.tide * 2 * EXC * Math.sin(M));
      orb.mesh.visible = P.tide > 0.02;
      orb.mat.uniforms.uK.value = P.tide * 1.3;
      const st = 1 + P.tide * 0.2 * (0.5 + 0.5 * Math.cos(M));
      tideG.scale.set(st, 1 / Math.sqrt(st), 1 / Math.sqrt(st));
      // El pla avança des de fora (d = 1) fins al centre (d = 0)
      const d = 1.01 - P.europaCut * 1.01;
      europaMat.uniforms.uPlane.value = d;
      capMat.uniforms.uOpen.value = P.europaCut;
      capMat.uniforms.uCenterW.value.copy(europa.position);
      europaMat.uniforms.uC.value = europa.position; // el tall va amb la lluna quan es mou per l'òrbita
      cap.visible = P.europaCut > 0.002;
      cap.position.copy(CUT_N).multiplyScalar(d * W.EU_R);
      cap.scale.setScalar(Math.sqrt(Math.max(1 - d * d, 1e-4)));
      LAYERS.forEach((L, i) => {
        anchors[i]
          .copy(CUT_N)
          .multiplyScalar(d * W.EU_R)
          .addScaledVector(cutU1, Math.cos(L.phi) * L.f * W.EU_R)
          .addScaledVector(cutV1, Math.sin(L.phi) * L.f * W.EU_R)
          .add(europa.position);
      });
    },
  };
}
