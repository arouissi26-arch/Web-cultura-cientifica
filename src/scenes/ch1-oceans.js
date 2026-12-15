import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import jupiterUrl from '../assets/tex/jupiter.jpg';
import saturnUrl from '../assets/tex/saturn.jpg';
import ringUrl from '../assets/tex/saturn_ring_alpha.png';

// Textures reals (Solar System Scope, CC BY 4.0, a partir de dades de NASA)
const TL = new THREE.TextureLoader();
function realTex(url) {
  const t = TL.load(url);
  t.colorSpace = THREE.NoColorSpace; // es linealitza al shader
  t.anisotropy = 8;
  return t;
}

// Capítol 1: Llunes amb oceans (Júpiter + Europa, Saturn + Encèlad + Tità)
const SUN = new THREE.Vector3(1, 0.28, 0.55).normalize();

const SRGB = /* glsl */ `vec3 srgb(vec3 c){ return pow(c, vec3(2.2)); }`;

const PLANET_VS = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vObj;
  varying vec3 vWorld;
  void main(){
    vUv = uv;
    vObj = normalize(position);
    vN = normalize(mat3(modelMatrix) * normal);
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

function lit(extra = '') {
  return /* glsl */ `
  uniform vec3 uSun;
  float light(vec3 n){ float d = dot(n, uSun); return smoothstep(-0.12, 0.55, d) * (0.25 + 0.75 * max(d, 0.0)) + 0.012; }
  float rim(vec3 n, vec3 wpos){ vec3 v = normalize(cameraPosition - wpos); return pow(1.0 - max(dot(v, n), 0.0), 3.0); }
  ${extra}`;
}

function gasGiant({ radius, colors, spot = false, contrast = 1, map = null }) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uTime: { value: 0 }, uMap: { value: map } },
    vertexShader: PLANET_VS,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${SRGB}
      ${lit()}
      uniform float uTime;
      uniform sampler2D uMap;
      varying vec2 vUv;
      varying vec3 vN; varying vec3 vObj; varying vec3 vWorld;
      void main(){
        vec3 o = vObj;
        float lat = o.y;
        float warp = fbm5(vec3(o.x * 4.0, lat * 22.0, o.z * 4.0 + uTime * 0.01)) * 0.05;
        // Bandes de gruix irregular: suma de freqüències incommensurables
        float bl = lat + warp;
        float b = 0.5 + 0.28 * sin(bl * 23.0) + 0.16 * sin(bl * 51.0 + 1.3) + 0.12 * sin(bl * 9.0 + 0.4);
        b += fbm3(vec3(o.x * 9.0, bl * 60.0, o.z * 9.0)) * 0.12;
        float b2 = 0.5 + 0.5 * sin(bl * 97.0 + fbm3(o * 12.0) * 2.0);
        vec3 c1 = srgb(${colors[0]}); vec3 c2 = srgb(${colors[1]}); vec3 c3 = srgb(${colors[2]});
        vec3 col = mix(c1, c2, smoothstep(0.2, 0.8, b) * ${contrast.toFixed(2)});
        col = mix(col, c3, smoothstep(0.65, 1.0, b2) * 0.45 * ${contrast.toFixed(2)});
        ${spot ? `
        vec2 sp = vec2(atan(o.z, o.x) - 0.9, (lat + 0.37) * 3.2);
        float s = smoothstep(0.32, 0.12, length(sp * vec2(1.0, 1.6)));
        col = mix(col, srgb(vec3(0.72, 0.36, 0.24)), s * 0.85);` : ''}
        ${map ? `
        // Mapa real del planeta, amb una deriva lleugera de les bandes
        vec2 tuv = vec2(vUv.x + uTime * 0.0015, vUv.y);
        tuv.x += fbm3(vec3(o.x * 6.0, o.y * 40.0, o.z * 6.0 + uTime * 0.02)) * 0.0025;
        col = srgb(texture2D(uMap, tuv).rgb);` : ''}
        float l = light(vN);
        col *= l;
        col += srgb(vec3(0.9, 0.8, 0.65)) * rim(vN, vWorld) * 0.12 * smoothstep(-0.3, 0.4, dot(vN, uSun));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 96, 64), mat);
}


// Precalcula un color procedural en un mapa equirectangular (un sol cop, a la GPU).
// body: GLSL que rep vec3 o (direcció unitària) i ha d'assignar vec3 col (lineal).
function bakeEquirect(renderer, body, w = 2048, h = 1024) {
  const rt = new THREE.WebGLRenderTarget(w, h, { generateMipmaps: false, depthBuffer: false });
  rt.texture.wrapS = THREE.RepeatWrapping;
  const mat = new THREE.ShaderMaterial({
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${SRGB}
      varying vec2 vUv;
      void main(){
        float lon = (vUv.x - 0.5) * 6.2831853;
        float lat = (vUv.y - 0.5) * 3.14159265;
        vec3 o = vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat));
        vec3 col = vec3(0.0);
        ${body}
        gl_FragColor = vec4(sqrt(max(col, 0.0)), 1.0); // en arrel: més precisió als foscos
      }
    `,
  });
  const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  const prev = renderer.getRenderTarget();
  renderer.setRenderTarget(rt);
  renderer.render(quad, new THREE.Camera());
  renderer.setRenderTarget(prev);
  mat.dispose();
  quad.geometry.dispose();
  return rt.texture;
}
// GLSL: llegeix un mapa de bakeEquirect a partir d'una direcció
const EQUI = /* glsl */ `
vec3 equi(sampler2D m, vec3 o){
  vec2 uv = vec2(atan(o.x, o.z) / 6.2831853 + 0.5, asin(clamp(o.y, -1.0, 1.0)) / 3.14159265 + 0.5);
  vec3 c = texture2D(m, uv).rgb;
  return c * c;
}`;

export function createOceans(engine) {
  const group = new THREE.Group();

  // ── Júpiter ───────────────────────────────────────────────
  const jupiter = gasGiant({
    radius: W.JUP_R,
    colors: ['vec3(0.91, 0.86, 0.77)', 'vec3(0.74, 0.58, 0.42)', 'vec3(0.52, 0.35, 0.25)'],
    map: realTex(jupiterUrl),
  });
  jupiter.position.copy(W.JUP);
  jupiter.rotation.z = 0.05;
  group.add(jupiter);

  // ── Europa ────────────────────────────────────────────────
  const europa = new THREE.Group();
  europa.position.copy(W.EU);
  group.add(europa);

  const CUT_CENTER = 0.62;
  const cutU = { uCut: { value: 0 }, uCenter: { value: CUT_CENTER } };
  // Superfície d'Europa: el soroll (7 simplex per píxel) es precalcula un sol cop en un mapa
  // equirectangular; cada frame només se'n llegeix un texel. Mateix aspecte, molt més barat.
  const EU_MAP = { w: 2048, h: 1024 };
  const euRT = new THREE.WebGLRenderTarget(EU_MAP.w, EU_MAP.h, { generateMipmaps: false, depthBuffer: false });
  euRT.texture.wrapS = THREE.RepeatWrapping;
  {
    const bakeMat = new THREE.ShaderMaterial({
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        ${SRGB}
        varying vec2 vUv;
        void main(){
          float lon = (vUv.x - 0.5) * 6.2831853;
          float lat = (vUv.y - 0.5) * 3.14159265;
          vec3 o = vec3(sin(lon) * cos(lat), sin(lat), cos(lon) * cos(lat));
          float base = fbm5(o * 3.0);
          // Lineae: esquerdes vermelloses (soroll "ridged")
          float r1 = 1.0 - abs(snoise(o * vec3(2.2, 5.0, 2.2) + 3.1));
          float r2 = 1.0 - abs(snoise(o * vec3(5.0, 2.4, 4.0) - 1.7));
          float lines = pow(max(r1, 0.0), 14.0) + pow(max(r2, 0.0), 22.0) * 0.8;
          vec3 ice = mix(srgb(vec3(0.86, 0.84, 0.8)), srgb(vec3(0.72, 0.66, 0.58)), smoothstep(-0.4, 0.6, base));
          vec3 col = mix(ice, srgb(vec3(0.55, 0.27, 0.16)), clamp(lines, 0.0, 1.0) * 0.85);
          gl_FragColor = vec4(sqrt(col), 1.0); // es guarda en arrel per no perdre precisió als foscos
        }
      `,
    });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bakeMat);
    const cam = new THREE.Camera();
    const prev = engine.renderer.getRenderTarget();
    engine.renderer.setRenderTarget(euRT);
    engine.renderer.render(quad, cam);
    engine.renderer.setRenderTarget(prev);
    bakeMat.dispose();
    quad.geometry.dispose();
  }
  const europaMat = new THREE.ShaderMaterial({
    uniforms: { uSun: { value: SUN }, uSpin: { value: 0 }, uTime: { value: 0 }, uMap: { value: euRT.texture }, ...cutU },
    vertexShader: PLANET_VS,
    fragmentShader: /* glsl */ `
      ${SRGB}
      ${lit()}
      uniform float uSpin; uniform float uCut; uniform float uCenter; uniform sampler2D uMap;
      varying vec3 vN; varying vec3 vObj; varying vec3 vWorld;
      void main(){
        // Tall en falca: es descarta la superfície dins l'angle obert
        float a = atan(vObj.x, vObj.z);
        float d = abs(mod(a - uCenter + 3.14159265, 6.2831853) - 3.14159265);
        if (d < uCut) discard;
        float c = cos(uSpin), s = sin(uSpin);
        vec3 o = vec3(c * vObj.x - s * vObj.z, vObj.y, s * vObj.x + c * vObj.z);
        vec2 uv = vec2(atan(o.x, o.z) / 6.2831853 + 0.5, asin(clamp(o.y, -1.0, 1.0)) / 3.14159265 + 0.5);
        vec3 col = texture2D(uMap, uv).rgb;
        col *= col;
        col *= light(vN);
        col += srgb(vec3(0.6, 0.85, 1.0)) * rim(vN, vWorld) * 0.25 * smoothstep(-0.2, 0.5, dot(vN, uSun));
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const europaSphere = new THREE.Mesh(new THREE.SphereGeometry(W.EU_R, 128, 96), europaMat);
  europa.add(europaSphere);

  // Cares del tall: dos semidiscos amb les capes (gel, oceà, mantell, nucli)
  const capMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uOpen: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vP;
      void main(){ vP = position.xy / ${W.EU_R.toFixed(2)}; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${SRGB}
      uniform float uTime; uniform float uOpen;
      varying vec2 vP;
      void main(){
        float r = length(vP);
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
  const capGeo = new THREE.CircleGeometry(W.EU_R, 96, -Math.PI / 2, Math.PI);
  const capA = new THREE.Mesh(capGeo, capMat);
  const capB = new THREE.Mesh(capGeo, capMat);
  europa.add(capA, capB);

  // Ancoratges de les etiquetes (en el pla de la cara A)
  const LAYERS = [
    { f: 0.95, phi: 0.78 },
    { f: 0.82, phi: 0.4 },
    { f: 0.55, phi: -0.72 },
    { f: 0.18, phi: -0.1 },
  ];
  const anchors = LAYERS.map(() => new THREE.Vector3());

  // ── Saturn i anells ───────────────────────────────────────
  const saturnSys = new THREE.Group();
  saturnSys.position.copy(W.SAT);
  saturnSys.rotation.set(0.38, 0, -0.32);
  group.add(saturnSys);
  const saturn = gasGiant({
    radius: W.SAT_R,
    colors: ['vec3(0.9, 0.82, 0.62)', 'vec3(0.78, 0.66, 0.45)', 'vec3(0.62, 0.52, 0.38)'],
    contrast: 0.6,
    map: realTex(saturnUrl),
  });
  saturnSys.add(saturn);
  const ringMat = new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    transparent: true,
    depthWrite: false,
    uniforms: { uSun: { value: SUN }, uInner: { value: W.SAT_R * 1.24 }, uOuter: { value: W.SAT_R * 2.27 }, uPlanetR: { value: W.SAT_R }, uRing: { value: realTex(ringUrl) } },
    vertexShader: /* glsl */ `
      varying vec3 vLocal; varying vec3 vWorld;
      void main(){ vLocal = position; vec4 w = modelMatrix * vec4(position,1.0); vWorld = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE}
      ${SRGB}
      uniform float uInner; uniform float uOuter; uniform vec3 uSun; uniform float uPlanetR;
      uniform sampler2D uRing;
      varying vec3 vLocal; varying vec3 vWorld;
      void main(){
        float r = length(vLocal.xy);
        float x = (r - uInner) / (uOuter - uInner);
        if (x < 0.0 || x > 1.0) discard;
        float bands = 0.55 + 0.45 * sin(x * 140.0) * sin(x * 37.0 + 1.0);
        float dens = smoothstep(0.0, 0.08, x) * (1.0 - smoothstep(0.92, 1.0, x));
        dens *= 1.0 - smoothstep(0.52, 0.545, x) * (1.0 - smoothstep(0.565, 0.59, x)) * 0.92; // divisió de Cassini
        dens *= mix(0.45, 1.0, smoothstep(0.1, 0.3, x));
        dens *= bands;
        // Perfil real dels anells (inclosa la divisió de Cassini), de la textura
        vec4 rt = texture2D(uRing, vec2(x, 0.5));
        dens = rt.a;
        vec3 col = srgb(rt.rgb);
        gl_FragColor = vec4(col * dens * 1.1, dens * 0.92);
      }
    `,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(W.SAT_R * 1.24, W.SAT_R * 2.27, 256, 1), ringMat);
  ring.rotation.x = -Math.PI / 2;
  saturnSys.add(ring);

  // ── Encèlad ───────────────────────────────────────────────
  const enceladus = new THREE.Mesh(
    new THREE.SphereGeometry(W.EN_R, 96, 64),
    new THREE.ShaderMaterial({
      uniforms: { uSun: { value: SUN } },
      vertexShader: PLANET_VS,
      fragmentShader: /* glsl */ `
        ${NOISE}
        ${SRGB}
        ${lit()}
        varying vec3 vN; varying vec3 vObj; varying vec3 vWorld;
        void main(){
          vec3 o = vObj;
          float n = fbm5(o * 6.0);
          vec3 col = mix(srgb(vec3(0.93, 0.96, 1.0)), srgb(vec3(0.78, 0.83, 0.88)), smoothstep(-0.2, 0.6, n));
          // "Ratlles de tigre" del pol sud
          float south = smoothstep(-0.55, -0.85, o.y);
          float stripes = smoothstep(0.82, 1.0, sin(o.z * 34.0 + snoise(o * 8.0) * 0.8)) * south;
          col = mix(col, srgb(vec3(0.35, 0.62, 0.78)), stripes * 0.85);
          col *= light(vN) * 1.05;
          col += srgb(vec3(0.55, 0.8, 1.0)) * stripes * 0.4;
          col += srgb(vec3(0.7, 0.88, 1.0)) * rim(vN, vWorld) * 0.35;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  enceladus.position.copy(W.EN);
  group.add(enceladus);

  // Guèisers: partícules animades del tot a la GPU
  const GN = engine.lowQuality ? 7000 : 14000;
  const gPos = new Float32Array(GN * 3);
  const gDir = new Float32Array(GN * 3);
  const gSeed = new Float32Array(GN);
  for (let i = 0; i < GN; i++) {
    const stripe = Math.floor(Math.random() * 4);
    const x = (Math.random() - 0.5) * 1.5;
    const z = (stripe - 1.5) * 0.28 + (Math.random() - 0.5) * 0.05;
    const p = new THREE.Vector3(x, -W.EN_R, z).normalize().multiplyScalar(W.EN_R * 0.99);
    gPos.set([p.x, p.y, p.z], i * 3);
    const d = p.clone().normalize().add(new THREE.Vector3((Math.random() - 0.5) * 0.3, -0.2, (Math.random() - 0.5) * 0.3)).normalize();
    gDir.set([d.x, d.y, d.z], i * 3);
    gSeed[i] = Math.random();
  }
  const gGeo = new THREE.BufferGeometry();
  gGeo.setAttribute('position', new THREE.BufferAttribute(gPos, 3));
  gGeo.setAttribute('aDir', new THREE.BufferAttribute(gDir, 3));
  gGeo.setAttribute('aSeed', new THREE.BufferAttribute(gSeed, 1));
  const gMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uTime: { value: 0 }, uAmount: { value: 0 }, uPixel: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute vec3 aDir; attribute float aSeed;
      uniform float uTime; uniform float uAmount; uniform float uPixel;
      varying float vA;
      void main(){
        float life = 3.4;
        float age = fract(uTime / life + aSeed);
        float sp = 2.6 + aSeed * 3.2;
        vec3 p = position + aDir * age * sp * life + aDir * age * age * 2.5;
        // El raig s'eixampla amb la distància
        p.xz += (vec2(fract(aSeed * 91.7), fract(aSeed * 47.3)) - 0.5) * age * age * 3.2;
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vA = uAmount * smoothstep(0.0, 0.06, age) * (1.0 - age) * (0.5 + 0.5 * fract(aSeed * 13.1));
        gl_PointSize = max((0.35 + age * 1.4) * uPixel * (34.0 / -mv.z), 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.0, d);
        gl_FragColor = vec4(vec3(0.72, 0.88, 1.0) * a * vA * 1.1, 1.0);
      }
    `,
  });
  const geysers = new THREE.Points(gGeo, gMat);
  geysers.position.copy(W.EN);
  geysers.frustumCulled = false;
  group.add(geysers);

  // ── Tità ──────────────────────────────────────────────────
  const titan = new THREE.Group();
  titan.position.copy(W.TI);
  group.add(titan);
  const titanSurf = new THREE.Mesh(
    new THREE.SphereGeometry(W.TI_R, 96, 64),
    new THREE.ShaderMaterial({
      // boira de Tità precalculada (abans: 5 octaves de soroll per píxel i per frame)
      uniforms: {
        uSun: { value: SUN },
        uTime: { value: 0 },
        uMap: { value: bakeEquirect(engine.renderer, `
          float n = fbm5(o * 2.5);
          col = mix(srgb(vec3(0.82, 0.52, 0.2)), srgb(vec3(0.55, 0.32, 0.13)), smoothstep(-0.3, 0.5, n));`, 1024, 512) },
      },
      vertexShader: PLANET_VS,
      fragmentShader: /* glsl */ `
        ${SRGB}
        ${lit()}
        ${EQUI}
        uniform float uTime; uniform sampler2D uMap;
        varying vec3 vN; varying vec3 vObj; varying vec3 vWorld;
        void main(){
          vec3 col = equi(uMap, vObj);
          col *= light(vN);
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  titan.add(titanSurf);
  const atmo = new THREE.Mesh(
    new THREE.SphereGeometry(W.TI_R * 1.12, 64, 48),
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uSun: { value: SUN } },
      vertexShader: PLANET_VS,
      fragmentShader: /* glsl */ `
        ${SRGB}
        uniform vec3 uSun;
        varying vec3 vN; varying vec3 vObj; varying vec3 vWorld;
        void main(){
          vec3 v = normalize(cameraPosition - vWorld);
          float f = pow(1.0 - max(dot(v, vN), 0.0), 2.2);
          float day = smoothstep(-0.45, 0.5, dot(vN, uSun));
          vec3 col = mix(srgb(vec3(0.95, 0.55, 0.18)), srgb(vec3(0.55, 0.7, 0.95)), smoothstep(0.75, 1.0, f) * 0.6);
          gl_FragColor = vec4(col * f * day * 1.6, 1.0);
        }
      `,
    }),
  );
  titan.add(atmo);

  const mats = [jupiter.material, europaMat, capMat, saturn.material, titanSurf.material];
  const camDir = new THREE.Vector3();

  return {
    group,
    anchors,
    update(t, dt, P, camera) {
      for (const m of mats) if (m.uniforms.uTime) m.uniforms.uTime.value = t;
      gMat.uniforms.uTime.value = t;
      gMat.uniforms.uPixel.value = engine.ratio;
      gMat.uniforms.uAmount.value = P.geyser;
      geysers.visible = P.geyser > 0.001;

      europaMat.uniforms.uSpin.value += dt * 0.03 * P.europaSpin;
      const hw = P.europaCut * 0.64;
      europaMat.uniforms.uCut.value = hw;
      capMat.uniforms.uOpen.value = P.europaCut;
      const show = hw > 0.002;
      capA.visible = capB.visible = show;
      // Semidisc a l'angle a: el +X local apunta a (sin a, 0, cos a)
      capA.rotation.y = CUT_CENTER - hw - Math.PI / 2;
      capB.rotation.y = CUT_CENTER + hw - Math.PI / 2;

      const a = CUT_CENTER + hw;
      LAYERS.forEach((L, i) => {
        const rr = L.f * W.EU_R * Math.cos(L.phi);
        anchors[i].set(Math.sin(a) * rr, L.f * W.EU_R * Math.sin(L.phi), Math.cos(a) * rr).add(europa.position);
      });

      camera.getWorldDirection(camDir);
      titan.rotation.y = t * 0.01;
    },
  };
}
