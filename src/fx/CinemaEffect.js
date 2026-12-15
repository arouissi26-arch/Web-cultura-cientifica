import { Effect, EffectAttribute } from 'postprocessing';
import { Uniform, Vector2, Vector3 } from 'three';
import { NOISE } from '../scenes/glsl.js';

// Un sol pas de pantalla completa que fa tota la "física de la imatge":
//  · lent gravitacional (equació de la lent puntual: β = θ − θE²/θ) i ombra del forat negre
//  · ona de xoc anul·lar (fusió de forats negres)
//  · compressió/estirament de l'ona gravitacional que travessa la pantalla
//  · desenfocament radial de velocitat (travelling ràpid)
//  · boira volumètrica de Tità
//  · aberració cromàtica
//  · fosa a negre
const fragmentShader = /* glsl */ `
${NOISE}
uniform vec2 uLensCenter;
uniform float uLensR;
uniform float uShadowR;
uniform float uLens;
uniform vec3 uRingColor;

uniform vec2 uShockCenter;
uniform float uShockRadius;
uniform float uShockAmp;
uniform float uShockWidth;
uniform float uSqueeze;

uniform float uWarp;
uniform float uChroma;
uniform float uHaze;
uniform vec3 uHazeColor;
uniform float uFade;

vec3 sampleScene(vec2 st, float ca){
  vec2 d = st - 0.5;
  float r = texture2D(inputBuffer, 0.5 + d * (1.0 + ca)).r;
  float g = texture2D(inputBuffer, st).g;
  float b = texture2D(inputBuffer, 0.5 + d * (1.0 - ca)).b;
  return vec3(r, g, b);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor){
  vec2 asp = vec2(aspect, 1.0);
  vec2 st = uv;
  float shadow = 0.0;
  float ring = 0.0;

  // Lent gravitacional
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
    ring = exp(-x * x) * uLens;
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
    float n = fbm3(vec3(uv * vec2(aspect, 1.0) * 2.2, time * 0.05));
    float n2 = fbm3(vec3(uv * vec2(aspect, 1.0) * 6.0 + 3.0, time * 0.09));
    float dens = clamp(0.55 + 0.35 * n + 0.15 * n2, 0.0, 1.0);
    vec3 haze = uHazeColor * (0.5 + 0.6 * dens);
    col = mix(col, haze, clamp(uHaze * dens * 1.15, 0.0, 1.0));
  }

  col *= (1.0 - uFade);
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
        ['uShockCenter', new Uniform(new Vector2(0.5, 0.5))],
        ['uShockRadius', new Uniform(0)],
        ['uShockAmp', new Uniform(0)],
        ['uShockWidth', new Uniform(0.06)],
        ['uSqueeze', new Uniform(0)],
        ['uWarp', new Uniform(0)],
        ['uChroma', new Uniform(0.3)],
        ['uHaze', new Uniform(0)],
        ['uHazeColor', new Uniform(new Vector3(0.9, 0.55, 0.22))],
        ['uFade', new Uniform(0)],
      ]),
    });
  }
  u(name) {
    return this.uniforms.get(name);
  }
}
