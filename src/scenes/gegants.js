import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { GLOBUS_VS, LLUM, VEU, globus, loadMap } from './planeta.js';
import jupiterUrl from '../assets/tex/jupiter.webp';
import saturnUrl from '../assets/tex/saturn.webp';
import ringUrl from '../assets/tex/anells.webp';

// ─────────────────────────────────────────────────────────────
//  Júpiter i Saturn: gas en rotació, no boles pintades.
//  Mapes: Solar System Scope (CC BY 4.0), fets a partir d'imatges de la NASA.
//  Aplatament real (radi polar / equatorial): Júpiter 0,935 i Saturn 0,902.
// ─────────────────────────────────────────────────────────────

// Llum d'un gegant de gas: vora enfosquida i terminador suau (hi ha atmosfera)
const GAS = /* glsl */ `
  float gas(vec3 N, vec3 V, vec3 S){
    float mu0 = dot(N, S), mu = max(dot(N, V), 0.0);
    float l = pow(max(mu0 + 0.03, 0.0) / 1.03, 0.95) * smoothstep(-0.05, 0.12, mu0);
    return l * mix(0.42, 1.0, pow(mu, 0.55));
  }
`;

export function createJupiter(engine, SUN) {
  const low = engine.lowQuality;
  const mat = new THREE.ShaderMaterial({
    defines: low ? { BAIXA: 1 } : {},
    uniforms: {
      uSun: { value: SUN },
      uTime: { value: 0 },
      uTurn: { value: 0 },
      uK: { value: 1 },
      uMap: { value: loadMap(engine, jupiterUrl) },
      uOmb: { value: new THREE.Vector3() }, // centre de la lluna que fa ombra
      uOmbR: { value: 3.4 },
    },
    vertexShader: GLOBUS_VS,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${LLUM}
      ${VEU}
      ${GAS}
      uniform vec3 uSun; uniform float uTime; uniform float uTurn; uniform float uK;
      uniform sampler2D uMap; uniform vec3 uOmb; uniform float uOmbR;
      varying vec2 vUv; varying vec3 vO; varying vec3 vN; varying vec3 vE; varying vec3 vW;
      float g(float x, float s){ x /= s; return exp(-x * x); }
      // Vents per latitud (graus), de forma aproximada: corrent ràpid a l'equador i corrents alterns a la vora de les bandes
      float vent(float la){
        return 0.8 * g(la, 8.0) + 1.0 * g(la - 23.7, 2.6) - 0.4 * g(la - 17.0, 3.0) + 0.35 * g(la - 34.0, 3.0)
             - 0.6 * g(la + 19.0, 2.6) + 0.4 * g(la + 27.0, 3.0) - 0.25 * g(la + 32.0, 2.5) + 0.3 * g(la + 37.0, 3.0);
      }
      const vec2 GRM = vec2(0.369, -20.5); // Gran Taca Vermella: on és al mapa (u, latitud)
      vec2 corrent(vec2 uv){
        float la = (uv.y - 0.5) * 180.0;
        vec2 f = vec2(vent(la), 0.0) * 0.008;
        vec2 d = vec2((fract(uv.x - GRM.x + 0.5) - 0.5) * 360.0 * 0.94, la - GRM.y);
        vec2 e = d / vec2(9.5, 5.6);
        float w = exp(-dot(e, e) * 0.9);
        // La taca gira en sentit antihorari i és una illa dins del corrent
        f = f * (1.0 - w) + vec2(-e.y * 9.5, e.x * 5.6) * w * vec2(1.0 / 360.0, 1.0 / 180.0) * 0.55;
        #ifndef BAIXA
        // Remolins: més forts on el vent canvia de pressa (la vora de les bandes)
        float tall = abs(vent(la + 1.5) - vent(la - 1.5));
        vec3 q = vec3(uv.x * 60.0, la * 0.42, uTime * 0.015);
        float a = snoise(q), b = snoise(q + vec3(0.0, 0.25, 0.0)), c = snoise(q + vec3(0.25, 0.0, 0.0));
        f += vec2(b - a, -(c - a) * 1.4) * tall * 0.006 * (1.0 - w);
        #endif
        return f;
      }
      void main(){
        vec3 N = normalize(vN), V = normalize(cameraPosition - vW);
        vec2 uv = vec2(vUv.x, vUv.y);
        vec2 f = corrent(uv);
        // Dues còpies del mapa arrossegades pel corrent, desfasades mig cicle: el flux no s'atura ni es trenca
        float p = uTime / 26.0, p1 = fract(p), p2 = fract(p + 0.5);
        vec3 c1 = texture2D(uMap, uv - f * (p1 - 0.5)).rgb;
        vec3 c2 = texture2D(uMap, uv - f * (p2 - 0.5)).rgb;
        vec3 a = srgb(mix(c1, c2, abs(p1 - 0.5) * 2.0));
        float l = gas(N, V, uSun);
        // Ombra d'una lluna: el punt queda a l'ombra si la recta cap al Sol passa per dins de la lluna
        vec3 q = vW - uOmb; float al = dot(q, uSun);
        float r = length(q - uSun * al);
        l *= mix(1.0, smoothstep(uOmbR * 0.72, uOmbR * 1.12, r), step(al, 0.0));
        vec3 col = a * l * 1.0;
        // Boirina de la vora, on es mira l'atmosfera de costat
        float mu = max(dot(N, V), 0.0);
        col = mix(col, vec3(0.42, 0.40, 0.38) * l, pow(1.0 - mu, 5.0) * 0.5);
        gl_FragColor = vec4(veu(col * uK * vora(N, V)), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(globus(W.JUP_R, low ? 128 : 256), mat);
  mesh.scale.y = 0.935;
  mesh.position.copy(W.JUP);
  // La Gran Taca Vermella comença una mica a l'oest del centre, vista des de l'arribada (c1)
  const base = 0.8;
  const om = new THREE.Vector3(), v = new THREE.Vector3();
  let gir = 0;
  return {
    mesh,
    update(t, dt, P, camera) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uK.value = P.jup;
      mesh.visible = P.jup > 0.002;
      // Júpiter fa una volta cada 10 hores; aquí es veu girar a poc a poc
      gir = mesh.visible && P.dim < 0.9 ? gir + dt * 0.004 : 0;
      mesh.rotation.set(0, base + gir, 0.054);
      // Ombra d'una lluna que travessa el disc, sempre a la cara que es veu
      v.copy(camera.position).sub(W.JUP).normalize().lerp(SUN, 0.45).normalize();
      om.set(-v.z, 0, v.x).normalize();
      v.addScaledVector(om, 0.3 - gir * 0.7);
      v.y = 0.3;
      v.normalize();
      mat.uniforms.uOmb.value.copy(W.JUP).addScaledVector(v, W.JUP_R).addScaledVector(SUN, W.JUP_R * 3);
    },
  };
}

export function createSaturn(engine, SUN) {
  const low = engine.lowQuality;
  const R = W.SAT_R, F = 0.902;
  const IN = 1.24, OUT = 2.27; // vores dels anells C i A, en radis de Saturn
  const sys = new THREE.Group();
  sys.position.copy(W.SAT);
  // El Sol queda 22° per sobre dels anells (a Saturn no passa mai de 26,7°, la inclinació de l'eix) i la càmera, uns 7°:
  // així l'ombra dels anells cau a la part del planeta que veiem
  sys.rotation.set(0.247, 0, -0.032);
  sys.updateMatrixWorld();
  const solLocal = SUN.clone().applyQuaternion(sys.quaternion.clone().invert());
  const ringTex = loadMap(engine, ringUrl);
  const uK = { value: 1 }, uTime = { value: 0 };
  const comuns = { uSunL: { value: solLocal }, uRing: { value: ringTex }, uK, uTime };
  // Coordenades locals del sistema: el pla dels anells és y = 0 i el radi equatorial val 1
  const VS = /* glsl */ `
    uniform vec3 uCamL;
    varying vec3 vL; varying vec3 vN; varying vec2 vUv; varying vec3 vVis;
    void main(){
      vUv = uv;
      vL = (LOCAL * vec4(position, 1.0)).xyz / ${R.toFixed(1)};
      vN = normalize(vec3(vL.x, vL.y / ${(F * F).toFixed(4)}, vL.z));
      vVis = uCamL - vL;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `;
  const uCamL = { value: new THREE.Vector3() };
  const planet = new THREE.Mesh(
    globus(R, low ? 96 : 224),
    new THREE.ShaderMaterial({
      uniforms: { ...comuns, uCamL, uMap: { value: loadMap(engine, saturnUrl) } },
      vertexShader: VS.replace('LOCAL', `mat4(1.0,0.0,0.0,0.0, 0.0,${F},0.0,0.0, 0.0,0.0,1.0,0.0, 0.0,0.0,0.0,1.0)`),
      fragmentShader: /* glsl */ `
        ${LLUM}
        ${VEU}
        ${GAS}
        uniform vec3 uSunL; uniform sampler2D uRing; uniform sampler2D uMap; uniform float uK; uniform float uTime;
        varying vec3 vL; varying vec3 vN; varying vec2 vUv; varying vec3 vVis;
        void main(){
          vec3 N = normalize(vN), V = normalize(vVis);
          vec3 a = srgb(texture2D(uMap, vec2(vUv.x + uTime * 0.0004, vUv.y)).rgb);
          a = max(mix(vec3(dot(a, vec3(0.3, 0.59, 0.11))), a, 1.3), 0.0); // el mapa és més pàl·lid que les fotos de Cassini
          float l = gas(N, V, uSunL);
          // Ombra dels anells: es busca on talla el pla dels anells la recta que va cap al Sol
          float t = -vL.y / uSunL.y;
          float r = length(vL.xz + uSunL.xz * t);
          float x = (r - ${IN}) / ${(OUT - IN).toFixed(3)};
          float lod = clamp(log2(fwidth(x) * float(textureSize(uRing, 0).x)), 2.5, 9.0);
          float op = t > 0.0 && x > 0.0 && x < 1.0 ? textureLod(uRing, vec2(x, 0.5), lod).a : 0.0;
          l *= 1.0 - op * 0.93;
          // Llum que els anells reflecteixen a la cara fosca: molt feble
          vec3 col = a * l * 0.95;
          gl_FragColor = vec4(veu(col * uK * vora(N, V)), 1.0);
        }
      `,
    }),
  );
  planet.scale.y = F;
  sys.add(planet);

  const ringMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    blending: THREE.CustomBlending,
    blendSrc: THREE.OneFactor,
    blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { ...comuns, uCamL },
    vertexShader: VS.replace('LOCAL', 'mat4(1.0,0.0,0.0,0.0, 0.0,0.0,-1.0,0.0, 0.0,1.0,0.0,0.0, 0.0,0.0,0.0,1.0)'),
    fragmentShader: /* glsl */ `
      ${LLUM}
      ${VEU}
      uniform vec3 uSunL; uniform sampler2D uRing; uniform float uK; uniform vec3 uCamL; uniform float uTime;
      varying vec3 vL; varying vec3 vN; varying vec2 vUv; varying vec3 vVis;
      float h1(float n){ return fract(sin(n * 127.1) * 43758.5453); }
      float solc(float x){ float i = floor(x), f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
      float h2(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
      void main(){
        float r = length(vL.xz);
        float x = (r - ${IN}) / ${(OUT - IN).toFixed(3)};
        if (x < 0.0 || x > 1.0) discard;
        // Perfil real dels anells (amb la divisió de Cassini); els solcs més fins són inventats i s'esvaeixen abans de pampalluguejar
        // El nivell de detall es tria a mà: amb el filtre automàtic les vores fines surten a trossets
        float w = fwidth(x);
        vec4 t = textureLod(uRing, vec2(x, 0.5), max(log2(w * float(textureSize(uRing, 0).x)) - 0.2, 0.0));
        float s = 0.0;
        s += (solc(x * 420.0) - 0.5) * smoothstep(0.55, 0.12, w * 420.0);
        s += (solc(x * 1300.0 + 7.0) - 0.5) * 0.8 * smoothstep(0.55, 0.12, w * 1300.0);
        s += (solc(x * 4200.0 + 3.0) - 0.5) * 0.7 * smoothstep(0.55, 0.12, w * 4200.0);
        // De ben a prop, gra de gel
        vec2 gp = vec2(r * 9000.0, atan(vL.z, vL.x) * r * 9000.0);
        s += (h2(floor(gp)) - 0.5) * 0.9 * smoothstep(0.9, 0.2, w * 9000.0);
        float a = clamp(t.a * (1.0 + s * 0.45), 0.0, 0.985);
        a *= smoothstep(0.0, w * 1.5, x) * smoothstep(0.0, w * 1.5, 1.0 - x); // vores suavitzades
        float tau = -log(1.0 - a);
        vec3 V = normalize(vVis);
        float mu0 = max(abs(uSunL.y), 0.05), mu = max(abs(V.y), 0.05);
        // Cara il·luminada: reflex del gel. Cara fosca: la llum que passa entre els trossos (els anells densos queden foscos)
        bool dav = uSunL.y * V.y > 0.0;
        float refl = (1.0 - exp(-tau * (1.0 / mu0 + 1.0 / mu))) * mu0 / (mu0 + mu) * 1.75;
        float trans = abs(mu0 - mu) < 0.01 ? tau * exp(-tau / mu) : mu0 / (mu0 - mu) * (exp(-tau / mu0) - exp(-tau / mu));
        float l = dav ? refl : abs(trans) * 0.9;
        // Ombra del planeta: la recta cap al Sol passa per dins de l'el·lipsoide?
        vec3 q = vec3(vL.x, vL.y / ${F}, vL.z), d = normalize(vec3(uSunL.x, uSunL.y / ${F}, uSunL.z));
        float al = dot(q, d);
        float b = sqrt(max(dot(q, q) - al * al, 0.0));
        l *= al < 0.0 ? smoothstep(0.985, 1.01, b) : 1.0;
        float op = (1.0 - exp(-tau / mu)) * uK;
        // El mapa dona la claror; el to és el de les fotos de Cassini (a l'original, l'anell C surt violeta)
        vec3 gel = dot(t.rgb, vec3(0.3, 0.59, 0.11)) * mix(vec3(1.0), vec3(1.09, 1.0, 0.87), 0.9);
        vec3 col = srgb(gel) * l * 1.6;
        gl_FragColor = vec4(veu(col * uK), op);
      }
    `,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(R * IN, R * OUT, low ? 192 : 384, 1), ringMat);
  ring.rotation.x = -Math.PI / 2;
  sys.add(ring);
  return {
    sys,
    sol: solLocal,
    update(t, P, camera) {
      sys.position.lerpVectors(W.SAT, W.SAT_EN, P.satEn);
      sys.updateMatrixWorld();
      uTime.value = t;
      uK.value = P.sat;
      sys.visible = P.sat > 0.002;
      uCamL.value.copy(camera.position);
      sys.worldToLocal(uCamL.value).divideScalar(R);
    },
  };
}
