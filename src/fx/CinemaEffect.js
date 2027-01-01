import { Effect, EffectAttribute } from 'postprocessing';
import { Uniform, Vector2, Vector3, DataTexture, RGBAFormat, RepeatWrapping, LinearFilter } from 'three';
import { NET } from '../core/segur.js';

// Soroll fBm periòdic (es repeteix sense costures) precalculat un sol cop: la boira el mostreja
// en lloc de calcular 6 sorolls simplex per píxel cada frame.
function tileNoise(size = 256) {
  const data = new Uint8Array(size * size * 4);
  const layer = (seed) => {
    const out = new Float32Array(size * size);
    let amp = 0.5;
    for (const cells of [4, 8, 16, 32]) {
      const g = new Float32Array(cells * cells);
      for (let i = 0; i < g.length; i++) {
        let h = Math.imul(i + 1, 374761393) ^ Math.imul(seed * 977 + cells, 668265263);
        h = Math.imul(h ^ (h >>> 13), 1274126177);
        g[i] = ((h ^ (h >>> 16)) >>> 0) / 4294967296;
      }
      const at = (i, j) => g[((j % cells) * cells) + (i % cells)];
      for (let y = 0; y < size; y++) {
        const fy = (y / size) * cells, j = Math.floor(fy), ty = fy - j, sy = ty * ty * (3 - 2 * ty);
        for (let xx = 0; xx < size; xx++) {
          const fx = (xx / size) * cells, i = Math.floor(fx), tx = fx - i, sx = tx * tx * (3 - 2 * tx);
          const a = at(i, j) + (at(i + 1, j) - at(i, j)) * sx;
          const b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * sx;
          out[y * size + xx] += (a + (b - a) * sy - 0.5) * 2 * amp;
        }
      }
      amp *= 0.5;
    }
    return out;
  };
  const r = layer(1), gch = layer(2);
  for (let k = 0; k < size * size; k++) {
    data[k * 4] = Math.max(0, Math.min(255, (r[k] * 0.5 + 0.5) * 255));
    data[k * 4 + 1] = Math.max(0, Math.min(255, (gch[k] * 0.5 + 0.5) * 255));
    data[k * 4 + 3] = 255;
  }
  const t = new DataTexture(data, size, size, RGBAFormat);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.magFilter = t.minFilter = LinearFilter;
  t.needsUpdate = true;
  return t;
}

// Un sol pas de pantalla completa que fa tota la "física de la imatge":
//  · lent gravitacional (equació de la lent puntual: β = θ − θE²/θ) i ombra del forat negre
//  · ona de xoc anul·lar (fusió de forats negres)
//  · compressió/estirament de l'ona gravitacional que travessa la pantalla
//  · desenfocament radial de velocitat (travelling ràpid)
//  · boira volumètrica de Tità
//  · aberració cromàtica
const fragmentShader = /* glsl */ `
uniform sampler2D uNoise;
uniform vec2 uLensCenter;
uniform float uLensR;
uniform float uShadowR;
uniform float uLens;
uniform vec3 uRingColor;
uniform float uRingK;
uniform vec2 uLens2Center;
uniform float uLens2R;
uniform float uShadow2R;
uniform float uLens2;

uniform vec2 uShockCenter;
uniform float uShockRadius;
uniform float uShockAmp;
uniform float uShockWidth;
uniform float uSqueeze;

uniform float uWarp;
uniform float uChroma;
uniform float uHaze;
uniform vec3 uHazeColor;

${NET}
vec3 sampleScene(vec2 st, float ca){
  if (ca < 1e-5) return valorNet(texture2D(inputBuffer, st).rgb); // sense aberració: una lectura en lloc de tres
  vec2 d = st - 0.5;
  float r = texture2D(inputBuffer, 0.5 + d * (1.0 + ca)).r;
  float g = texture2D(inputBuffer, st).g;
  float b = texture2D(inputBuffer, 0.5 + d * (1.0 - ca)).b;
  return valorNet(vec3(r, g, b));
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec2 asp = vec2(aspect, 1.0);
  vec2 st = uv;
  float shadow = 0.0;
  float ring = 0.0;

  // Lent gravitacional (un o dos forats negres: el segon, per a la parella del capítol 2)
  if (uLens > 0.001) {
    vec2 d = (uv - uLensCenter) * asp;
    float r = max(length(d), 1e-4);
    float rE = uLensR;
    vec2 n = d / r;
    vec2 src = d - n * (rE * rE / r) * uLens;
    st = uLensCenter + src / asp;
    shadow = (1.0 - smoothstep(uShadowR * 0.97, uShadowR * 1.03, r)) * uLens;
    float w = max(uShadowR * 0.035, 0.0015);
    float x = (r - uShadowR * 1.04) / w;
    ring = exp(-x * x) * uLens * uRingK;
  }
  if (uLens2 > 0.001) {
    vec2 d = (uv - uLens2Center) * asp;
    float r = max(length(d), 1e-4);
    vec2 n = d / r;
    st -= n * (uLens2R * uLens2R / r) * uLens2 / asp;
    shadow = max(shadow, (1.0 - smoothstep(uShadow2R * 0.97, uShadow2R * 1.03, r)) * uLens2);
  }

  // Ona de xoc
  if (uShockAmp > 0.001) {
    vec2 d = (st - uShockCenter) * asp;
    float r = length(d) + 1e-5;
    float x = (r - uShockRadius) / uShockWidth;
    float w = exp(-x * x) * uShockAmp;
    st -= (d / r) * w * sin(x * 2.4) * 0.045 / asp;
  }

  // Ona gravitacional travessant la pantalla (polarització "+")
  st = 0.5 + (st - 0.5) * vec2(1.0 + uSqueeze, 1.0 - uSqueeze);

  float ca = uChroma * 0.006 * (0.35 + length(uv - 0.5) * 2.0);
  vec3 col;
  if (uWarp > 0.01) {
    col = vec3(0.0);
    vec2 d = st - 0.5;
    for (int i = 0; i < 8; i++) {
      float t = float(i) / 7.0;
      float s = 1.0 - uWarp * 0.11 * t;
      col += sampleScene(0.5 + d * s, ca * (1.0 + uWarp * 2.0));
    }
    col /= 8.0;
  } else {
    col = sampleScene(st, ca);
  }

  col = mix(col, vec3(0.0), shadow);
  col += uRingColor * ring * 1.6;

  // Boira de Tità: soroll que es mou lentament
  if (uHaze > 0.001) {
    vec2 hp = uv * vec2(aspect, 1.0);
    // dues capes que es desplacen en direccions diferents: la boira sembla evolucionar
    float n = (texture2D(uNoise, hp * 0.55 + vec2(time * 0.006, time * 0.003)).r - 0.5) * 1.3
            + (texture2D(uNoise, hp * 0.4 - vec2(time * 0.004, -time * 0.005)).g - 0.5) * 0.5;
    float n2 = (texture2D(uNoise, hp * 1.5 + 3.0 + vec2(-time * 0.012, time * 0.008)).g - 0.5) * 1.3;
    float dens = clamp(0.55 + 0.35 * n + 0.15 * n2, 0.0, 1.0);
    vec3 haze = uHazeColor * (0.5 + 0.6 * dens);
    col = mix(col, haze, clamp(uHaze * dens * 1.15, 0.0, 1.0));
  }

  outputColor = vec4(col, inputColor.a);
}
`;

export class CinemaEffect extends Effect {
  constructor() {
    super('CinemaEffect', fragmentShader, {
      attributes: EffectAttribute.CONVOLUTION,
      uniforms: new Map([
        ['uLensCenter', new Uniform(new Vector2(0.5, 0.5))],
        ['uLensR', new Uniform(0.1)],
        ['uShadowR', new Uniform(0.08)],
        ['uLens', new Uniform(0)],
        ['uRingColor', new Uniform(new Vector3(1.0, 0.62, 0.3))],
        ['uRingK', new Uniform(1)],
        ['uLens2Center', new Uniform(new Vector2(0.5, 0.5))],
        ['uLens2R', new Uniform(0.05)],
        ['uShadow2R', new Uniform(0.04)],
        ['uLens2', new Uniform(0)],
        ['uShockCenter', new Uniform(new Vector2(0.5, 0.5))],
        ['uShockRadius', new Uniform(0)],
        ['uShockAmp', new Uniform(0)],
        ['uShockWidth', new Uniform(0.06)],
        ['uSqueeze', new Uniform(0)],
        ['uWarp', new Uniform(0)],
        ['uChroma', new Uniform(0.3)],
        ['uHaze', new Uniform(0)],
        ['uHazeColor', new Uniform(new Vector3(0.9, 0.55, 0.22))],
        ['uNoise', new Uniform(tileNoise())],
      ]),
    });
  }
  u(name) {
    return this.uniforms.get(name);
  }
}

// Píxels sense valor (NaN): fora, abans de la resta de filtres (vegeu src/core/segur.js)
export class NetejaEffect extends Effect {
  constructor() {
    super('NetejaEffect', `${NET} void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ o = vec4(valorNet(i.rgb), i.a); }`);
  }
}

// Fosa a negre: va a la passada final, així la de dalt es pot apagar quan no fa res
export class FosaEffect extends Effect {
  constructor() {
    super('FosaEffect', 'uniform float uFosa; void mainImage(const in vec4 i, const in vec2 uv, out vec4 o){ o = vec4(i.rgb * (1.0 - uFosa), i.a); }', { uniforms: new Map([['uFosa', new Uniform(0)]]) });
  }
  set value(v) { this.uniforms.get('uFosa').value = v; }
  get value() { return this.uniforms.get('uFosa').value; }
}
