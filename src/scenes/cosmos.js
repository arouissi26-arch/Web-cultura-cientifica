import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';

// Paleta per capítol (lineal): gel, boira de Tità, violeta, incandescent, vermell profund.
export const PALETTE = ['#8fd3ff', '#e59a45', '#9b7bff', '#ff8a2a', '#d3243b'].map((h) => new THREE.Color(h));
const tmp = new THREE.Color();
export function paletteAt(x, out = tmp) {
  const i = Math.max(0, Math.min(PALETTE.length - 1.0001, x));
  const a = Math.floor(i);
  return out.copy(PALETTE[a]).lerp(PALETTE[a + 1], i - a);
}

// ── Cel: nebulosa molt fosca que canvia de color ─────────────
export function createSky() {
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uColor: { value: new THREE.Color() },
      uIntensity: { value: 1 },
      uTime: { value: 0 },
    },
    // El soroll es calcula per vèrtex (la nebulosa és de baixa freqüència): molt més barat
    vertexShader: /* glsl */ `
      ${NOISE}
      uniform float uTime;
      varying float vNeb;
      varying float vBand;
      void main(){
        vec3 d = normalize(position);
        float n = fbm3(d * 2.4 + vec3(0.0, 0.0, uTime * 0.004));
        float m = fbm3(d * 5.0 - 7.0);
        vNeb = smoothstep(-0.15, 0.85, n) * (0.55 + 0.45 * m);
        vBand = exp(-pow(d.y * 3.2 + 0.4 * n, 2.0));
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uIntensity;
      varying float vNeb;
      varying float vBand;
      void main(){
        vec3 col = uColor * (vNeb * 0.06 + vBand * 0.035) * uIntensity;
        col += vec3(0.004, 0.006, 0.01) * uIntensity;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(5000, 160, 80), mat);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return {
    mesh,
    update(t, P, camera) {
      mesh.position.copy(camera.position);
      mat.uniforms.uTime.value = t;
      paletteAt(P.pal, mat.uniforms.uColor.value);
      mat.uniforms.uIntensity.value = P.skyI;
    },
  };
}

// ── Estrelles al llarg de tot el recorregut ──────────────────
export function createStars(count = 9000, { zMin = -4600, zMax = 500 } = {}) {
  const pos = new Float32Array(count * 3);
  const seed = new Float32Array(count);
  const size = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    const r = 160 + Math.pow(Math.random(), 0.6) * 1400;
    const a = Math.random() * Math.PI * 2;
    pos[i * 3] = Math.cos(a) * r;
    pos[i * 3 + 1] = Math.sin(a) * r * 0.8;
    pos[i * 3 + 2] = zMin + Math.random() * (zMax - zMin);
    seed[i] = Math.random();
    size[i] = Math.random() < 0.02 ? 3.2 + Math.random() * 2 : 0.7 + Math.pow(Math.random(), 3) * 2.2;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
  geo.setAttribute('aSize', new THREE.BufferAttribute(size, 1));

  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uTime: { value: 0 },
      uPixel: { value: 1 },
      uTint: { value: new THREE.Color() },
      uAlpha: { value: 1 },
      uCollapse: { value: 0 },
      uCenter: { value: W.D.clone() },
    },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      attribute float aSize;
      uniform float uTime;
      uniform float uPixel;
      uniform float uCollapse;
      uniform vec3 uCenter;
      varying float vTw;
      varying float vSeed;
      void main(){
        vec3 p = mix(position, uCenter, uCollapse * (0.86 + 0.14 * aSeed));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        // Centelleig suau i lent (abans: ±35 % a 0,6–3 Hz, semblava un parpelleig)
        vTw = 0.9 + 0.1 * sin(uTime * (0.3 + aSeed * 0.9) + aSeed * 40.0);
        vSeed = aSeed;
        float s = aSize * uPixel * (1.0 - uCollapse * 0.6) * (300.0 / -mv.z);
        // Antialiàsing: cap punt per sota d'1,5 px (un píxel sol «salta» quan es mou). Si hauria de
        // ser més petit, es dibuixa a 1,5 px i més tènue (la mateixa energia), sense parpelleig.
        float m = 1.5 * uPixel;
        vTw *= min(1.0, (s * s) / (m * m));
        gl_PointSize = max(s, m);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uTint;
      uniform float uAlpha;
      varying float vTw;
      varying float vSeed;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float d = length(c);
        float core = smoothstep(0.5, 0.0, d);
        core *= core;
        vec3 warm = vec3(1.0, 0.86, 0.7);
        vec3 cold = vec3(0.75, 0.86, 1.0);
        vec3 col = mix(cold, warm, step(0.6, vSeed));
        col = mix(col, uTint, 0.25);
        gl_FragColor = vec4(col * core * vTw * uAlpha * 1.4, 1.0);
      }
    `,
  });
  const points = new THREE.Points(geo, mat);
  points.frustumCulled = false;
  return {
    mesh: points,
    material: mat,
    update(t, P, ratio) {
      mat.uniforms.uTime.value = t;
      mat.uniforms.uPixel.value = ratio;
      paletteAt(P.pal, mat.uniforms.uTint.value);
      mat.uniforms.uAlpha.value = P.stars;
      mat.uniforms.uCollapse.value = P.collapse;
    },
  };
}
