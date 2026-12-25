import * as THREE from 'three';
import { NOISE } from './glsl.js';

// ─────────────────────────────────────────────────────────────
//  El púlsar de Hulse i Taylor (PSR B1913+16): dues estrelles de neutrons, sense cap forat negre.
//  Real: les masses (1,44 i 1,39 sols), l'excentricitat (0,617), i per tant la forma de les dues
//  el·lipses i on van més de pressa.  Exagerat (ho diu l'etiqueta): la mida de les estrelles,
//  el ritme del far (17 voltes per segon) i l'encongiment (uns 3 mm per volta).
// ─────────────────────────────────────────────────────────────
const E = 0.617;
const M1 = 1.44;
const M2 = 1.39;
const A = 23; // semieix major relatiu, en unitats de l'escena
const T_ORB = 8; // segons per volta (reals: 7,75 hores)
const T_SPIN = 1.7; // segons per volta del far (reals: 0,059 s)
const SHRINK = 0.3; // fracció de l'òrbita que s'encongeix…
const T_SHRINK = 34; // …en aquests segons

function kepler(M) {
  let x = M + E * Math.sin(M);
  for (let i = 0; i < 7; i++) x -= (x - E * Math.sin(x) - M) / (1 - E * Math.cos(x));
  return x;
}

export function createPulsar(engine, { onPulse } = {}) {
  const group = new THREE.Group();
  const plane = new THREE.Group();
  plane.rotation.set(0.62, 0.25, 0.1); // inclinat perquè es vegi l'el·lipse
  group.add(plane);
  const K = { value: 0 };

  // Superfície: molt calenta (blanc blavós), amb vora més fosca i taques polars
  const starMat = (hot) =>
    new THREE.ShaderMaterial({
      uniforms: { uK: K, uTime: { value: 0 }, uHot: { value: new THREE.Color(hot) } },
      vertexShader: /* glsl */ `
        varying vec3 vO; varying vec3 vN; varying vec3 vV;
        void main(){ vO = normalize(position); vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform float uK; uniform float uTime; uniform vec3 uHot; varying vec3 vO; varying vec3 vN; varying vec3 vV;
        void main(){
          float mu = max(dot(vN, vV), 0.0);
          float n = fbm3(vO * 3.2 + 4.0) * 0.5 + fbm3(vO * 9.0) * 0.25;
          float cap = smoothstep(0.9, 0.995, abs(vO.y)); // pols magnètics
          vec3 col = uHot * (0.5 + 0.35 * n) * (0.35 + 0.75 * pow(mu, 0.6));
          col += vec3(0.8, 0.9, 1.0) * cap * 1.6;
          gl_FragColor = vec4(col * uK, 1.0);
        }`,
    });
  const R = 1.55;
  const geo = new THREE.SphereGeometry(R, 64, 48);
  const pulsar = new THREE.Group();
  const pulsarStar = new THREE.Mesh(geo, starMat('#9fc4ff'));
  pulsar.add(pulsarStar);
  const comp = new THREE.Mesh(geo, starMat('#8f9dc4'));
  plane.add(pulsar, comp);

  // Els dos feixos: cons que surten dels pols magnètics (no de l'eix de gir)
  const beamGeo = new THREE.CylinderGeometry(1.5, 0.1, 21, 40, 1, true);
  beamGeo.translate(0, 10.5 + R * 0.9, 0);
  const beamMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    uniforms: { uK: K },
    vertexShader: /* glsl */ `
      varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){ vH = uv.y; vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      uniform float uK; varying float vH; varying vec3 vN; varying vec3 vV;
      void main(){
        float body = pow(abs(dot(normalize(vN), normalize(vV))), 1.6); // vores suaus
        float a = body * pow(1.0 - vH, 1.7) * smoothstep(0.0, 0.03, vH);
        gl_FragColor = vec4(vec3(0.62, 0.8, 1.0) * a * 0.85 * uK, 1.0);
      }`,
  });
  const beams = new THREE.Group();
  const b1 = new THREE.Mesh(beamGeo, beamMat);
  const b2 = new THREE.Mesh(beamGeo, beamMat);
  b2.rotation.x = Math.PI;
  beams.add(b1, b2);
  group.add(beams);

  // Resplendor: creix quan el far ens apunta (és el pols que rep el radiotelescopi)
  const glowMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { uK: K, uP: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vQ; uniform float uP;
      void main(){ vQ = position.xy; vec4 mv = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); mv.xy += position.xy * 6.5; gl_Position = projectionMatrix * mv; }`,
    fragmentShader: /* glsl */ `
      varying vec2 vQ; uniform float uP; uniform float uK;
      void main(){ float d = length(vQ) * 2.0; float a = exp(-d * d * 9.0) * uP; gl_FragColor = vec4(vec3(0.8, 0.9, 1.0) * a * 1.5 * uK, 1.0); }`,
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), glowMat);
  glow.frustumCulled = false;
  group.add(glow);

  // Les òrbites: a traços, com eren; contínues, com són ara
  const N = 240;
  const orbit = (k, dashed) => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array((N + 1) * 3);
    for (let i = 0; i <= N; i++) {
      const x = (i / N) * Math.PI * 2;
      pos.set([k * (Math.cos(x) - E), 0, k * Math.sqrt(1 - E * E) * Math.sin(x)], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = dashed
      ? new THREE.LineDashedMaterial({ color: 0x6f7b8c, dashSize: 0.55, gapSize: 0.55, transparent: true })
      : new THREE.LineBasicMaterial({ color: 0xc6d4e6, transparent: true });
    const l = new THREE.Line(g, m);
    if (dashed) l.computeLineDistances();
    l.frustumCulled = false;
    plane.add(l);
    return l;
  };
  const k1 = (A * M2) / (M1 + M2);
  const k2 = (-A * M1) / (M1 + M2);
  const old = [orbit(k1, true), orbit(k2, true)];
  const now = [orbit(k1, false), orbit(k2, false)];

  const anchors = [new THREE.Vector3(), new THREE.Vector3()];
  const axis = new THREE.Vector3(0.28, 0.94, 0.2).normalize(); // eix de gir
  const e1 = new THREE.Vector3();
  const e2 = new THREE.Vector3();
  const dir = new THREE.Vector3();
  const toCam = new THREE.Vector3();
  const wp = new THREE.Vector3();
  const UP = new THREE.Vector3(0, 1, 0);
  let clock = 0;
  let turn = 0;
  let flash = 0;

  return {
    group,
    anchors,
    update(t, dt, P, camera) {
      const on = P.ns > 0.002;
      group.visible = on;
      if (!on) {
        clock = 0;
        turn = 0;
        return;
      }
      clock += dt;
      K.value = P.ns;
      const s = 1 - SHRINK * Math.min(1, clock / T_SHRINK);
      // El període baixa amb a^(3/2): es veu que cada volta és més curta
      const x = kepler(((clock / (T_ORB * Math.pow(s, 1.5))) * Math.PI * 2) % (Math.PI * 2));
      const cx = Math.cos(x) - E;
      const cz = Math.sqrt(1 - E * E) * Math.sin(x);
      pulsar.position.set(k1 * s * cx, 0, k1 * s * cz);
      comp.position.set(k2 * s * cx, 0, k2 * s * cz);
      now.forEach((l) => (l.scale.setScalar(s), (l.material.opacity = 0.75 * P.ns)));
      old.forEach((l) => (l.material.opacity = 0.6 * P.ns));

      // El far: el feix descriu un con al voltant de l'eix de gir i, un cop per volta, ens apunta
      plane.updateWorldMatrix(true, true);
      pulsar.getWorldPosition(wp);
      anchors[0].copy(wp);
      toCam.copy(camera.position).sub(wp).normalize();
      const alpha = Math.acos(THREE.MathUtils.clamp(axis.dot(toCam), -1, 1)); // l'angle just perquè ens toqui
      e1.copy(toCam).addScaledVector(axis, -axis.dot(toCam)).normalize();
      e2.crossVectors(axis, e1);
      turn += dt / T_SPIN;
      const ph = (turn + 0.5) * Math.PI * 2;
      dir.copy(axis).multiplyScalar(Math.cos(alpha)).addScaledVector(e1, Math.sin(alpha) * Math.cos(ph)).addScaledVector(e2, Math.sin(alpha) * Math.sin(ph));
      group.worldToLocal(beams.position.copy(wp));
      beams.quaternion.setFromUnitVectors(UP, dir);
      pulsarStar.quaternion.copy(plane.quaternion).invert().multiply(beams.quaternion);
      glow.position.copy(beams.position);
      if (Math.floor(turn + 0.5) > Math.floor(turn - dt / T_SPIN + 0.5)) {
        flash = 1;
        if (P.ns > 0.9) onPulse?.();
      }
      flash *= Math.exp(-dt * 7);
      glowMat.uniforms.uP.value = 0.22 + flash;
      comp.getWorldPosition(anchors[1]);
    },
  };
}
