import * as THREE from 'three';
import { N, DATA } from '../content/estrelles.js';
import viaLactiaUrl from '../assets/tex/via-lactia.webp';

// Paleta per capítol (lineal): gel, boira de Tità, violeta, incandescent, vermell profund.
export const PALETTE = ['#8fd3ff', '#e59a45', '#9b7bff', '#ff8a2a', '#d3243b'].map((h) => new THREE.Color(h));
const tmp = new THREE.Color();
export function paletteAt(x, out = tmp) {
  const i = Math.max(0, Math.min(PALETTE.length - 1.0001, x));
  const a = Math.floor(i);
  return out.copy(PALETTE[a]).lerp(PALETTE[a + 1], i - a);
}

// ── Cel: negre de debò, amb la Via Làctia i les estrelles reals ──
// Coordenades equatorials (x cap a l'ascensió recta 0, y cap al pol nord celeste) i un gir fix
// perquè la Via Làctia creui el fons en diagonal sense quedar darrere dels textos.
const SKY_Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.55, 2.25, 0.35));

export function createSky() {
  const map = new THREE.TextureLoader().load(viaLactiaUrl);
  map.colorSpace = THREE.NoColorSpace;
  map.wrapS = THREE.RepeatWrapping;
  map.generateMipmaps = false;
  map.minFilter = THREE.LinearFilter;
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    depthTest: false,
    uniforms: { uMap: { value: map }, uIntensity: { value: 1 } },
    vertexShader: /* glsl */ `
      varying vec3 vD;
      void main(){ vD = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uIntensity;
      varying vec3 vD;
      void main(){
        vec3 d = normalize(vD);
        vec2 uv = vec2(atan(-d.z, d.x) / 6.2831853, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);
        vec3 c = textureLod(uMap, uv, 0.0).rgb;
        // Corba amb contrast: el fons entre estrelles continua negre, la Via Làctia es veu en un projector
        float l = dot(c, vec3(0.3, 0.5, 0.2)), m = smoothstep(0.10, 0.90, l);
        vec3 col = mix(vec3(0.42, 0.55, 0.95), vec3(1.0, 0.86, 0.70), smoothstep(0.22, 0.7, l)) * m * m * 0.085 + vec3(0.0010, 0.0014, 0.0028);
        gl_FragColor = vec4(col * uIntensity, 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(5000, 48, 32), mat);
  mesh.quaternion.copy(SKY_Q);
  mesh.renderOrder = -10;
  mesh.frustumCulled = false;
  return {
    mesh,
    update(t, P, camera) {
      mesh.position.copy(camera.position);
      mat.uniforms.uIntensity.value = P.skyI;
    },
  };
}

// Estrelles reals (Hipparcos): posició, brillantor i color del catàleg, a l'infinit (sense paral·laxi)
export function createStars(count = N) {
  count = Math.min(count, N); // el catàleg va ordenat de més a menys brillant
  const bin = Uint8Array.from(atob(DATA), (c) => c.charCodeAt(0));
  const dv = new DataView(bin.buffer);
  const pos = new Float32Array(count * 3);
  const mag = new Float32Array(count);
  const col = new Float32Array(count * 3);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const ra = (dv.getUint16(i * 6, true) / 65535) * Math.PI * 2;
    const de = (dv.getUint16(i * 6 + 2, true) / 65535) * Math.PI - Math.PI / 2;
    pos.set([Math.cos(de) * Math.cos(ra), Math.sin(de), -Math.cos(de) * Math.sin(ra)], i * 3);
    mag[i] = dv.getUint8(i * 6 + 4) / 25 - 2;
    // Índex de color B−V → temperatura (Ballesteros, 2012) → color de cos negre, suavitzat
    const bv = Math.min(1.9, Math.max(-0.35, dv.getUint8(i * 6 + 5) / 90 - 0.5));
    const T = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62));
    const k = Math.min(1, Math.max(0, (T - 3500) / 9000));
    c.setRGB(1 - 0.42 * k, 0.72 + 0.12 * k, 0.45 + 0.55 * k);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('aMag', new THREE.BufferAttribute(mag, 1));
  geo.setAttribute('aCol', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uPixel: { value: 1 }, uAlpha: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aMag; attribute vec3 aCol;
      uniform float uPixel;
      varying vec3 vC; varying float vS;
      void main(){
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position * 4800.0, 1.0);
        // Flux relatiu a la magnitud 3, comprimit perquè les febles no desapareguin al projector
        float f = pow(10.0, -0.4 * (aMag - 3.0) * 0.72);
        // Cap punt per sota d'1,6 px: les febles es veuen més tènues, no més petites (no parpellegen)
        float s = clamp(1.5 + 0.55 * sqrt(f), 1.6, 5.0);
        gl_PointSize = s * uPixel;
        vC = aCol * min(f * 5.0 / (s * s), 2.2);
        vS = s;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uAlpha;
      varying vec3 vC; varying float vS;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float k = smoothstep(0.5, 0.08, d);
        gl_FragColor = vec4(vC * k * uAlpha, 1.0);
      }
    `,
  });
  const points = new THREE.Points(geo, mat);
  points.quaternion.copy(SKY_Q);
  points.frustumCulled = false;
  points.renderOrder = -9;
  return {
    mesh: points,
    material: mat,
    update(t, P, ratio, camera) {
      points.position.copy(camera.position);
      mat.uniforms.uPixel.value = ratio;
      mat.uniforms.uAlpha.value = P.stars;
    },
  };
}
