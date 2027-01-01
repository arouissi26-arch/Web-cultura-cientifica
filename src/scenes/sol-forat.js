import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';
import { crono, suau } from '../core/crono.js';
import { mapesTerra } from './terra.js';

// ─────────────────────────────────────────────────────────────
//  «Un forat negre ho aspira tot»: canviem el Sol per un forat negre de la mateixa massa. La Terra continua fent
//  exactament la mateixa volta (la gravetat de lluny només depèn de la massa), però a les fosques.
//  Mides exagerades: un forat d'una massa solar fa 6 km d'ample; aquí no es veuria.
// ─────────────────────────────────────────────────────────────
const RO = 10.5, T_VOLTA = 26, CANVI = 5.5;
export function createSolForat(engine) {
  const g = new THREE.Group();
  g.position.copy(W.SF);
  const pla = new THREE.Group();
  pla.rotation.set(0.0, 0, 0.1);
  g.add(pla);
  const UT = { value: 0 }, UK = { value: 0 }, US = { value: 1 }; // temps, visibilitat, Sol encès
  // Sol (esfera en un pla que mira la càmera) → forat negre: un sol shader
  const astre = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    uniforms: { uT: UT, uK: UK, uS: US },
    vertexShader: 'varying vec2 vQ; void main(){ vQ = position.xy; vec4 c = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); c.xy += position.xy; gl_Position = projectionMatrix * c; }',
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uT; uniform float uK; uniform float uS; varying vec2 vQ;
      void main(){
        float r = length(vQ), R = mix(0.85, 2.9, uS), px = fwidth(r);
        vec3 c = vec3(0.0); float al = 0.0;
        if (r < R) {
          float z = sqrt(max(1.0 - r * r / (R * R), 0.0)); vec3 n = vec3(vQ / R, z);
          float gr = snoise(n * 5.0 + uT * 0.06) * 0.5 + snoise(n * 13.0 - uT * 0.08) * 0.35;
          vec3 s = mix(vec3(1.0, 0.42, 0.08), vec3(1.0, 0.88, 0.62), pow(z, 0.55)) * (1.5 + 0.34 * gr) * (0.45 + 0.65 * z);
          c = s * uS * uS; al = smoothstep(R, R - px * 1.4, r);
          c *= al;
        }
        float e = max(r - R, 0.0);
        c += (vec3(1.0, 0.62, 0.28) * exp(-e * 1.1) * 0.62 + vec3(1.0, 0.45, 0.16) * exp(-e * 0.33) * 0.13) * uS * uS * (1.0 - al) * smoothstep(13.0, 8.0, r);
        // El forat: negre, amb la llum de les estrelles que el voreja
        float w = max(px * 1.1, 0.035), k = 1.0 - uS;
        float a = atan(vQ.y, vQ.x);
        c += vec3(0.86, 0.92, 1.0) * exp(-pow((r - R * 1.05) / w, 2.0)) * (0.75 + 0.35 * sin(a * 2.0 + 0.8)) * k * k * 1.2;
        c += vec3(0.5, 0.65, 1.0) * exp(-max(r - R, 0.0) * 2.4) * 0.07 * k * step(R, r);
        gl_FragColor = vec4(c * uK, al * uK);
      }`,
  }));
  astre.frustumCulled = false;
  g.add(astre);
  // Òrbita: cinta fina, més viva per on la Terra acaba de passar
  const UF = { value: 0 };
  const o = new THREE.Mesh(new THREE.RingGeometry(RO - 0.075, RO + 0.075, 256, 1), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uK: UK, uF: UF },
    vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float uK; uniform float uF; varying vec2 vP; void main(){ float d = fract((uF - atan(vP.y, vP.x)) / 6.2831853); gl_FragColor = vec4(vec3(0.5, 0.74, 1.0) * (0.34 + 1.5 * exp(-d * 4.0)) * uK, 1.0); }',
  }));
  o.rotation.x = -Math.PI / 2;
  pla.add(o);
  const terra = new THREE.Mesh(new THREE.SphereGeometry(1.3, 48, 32), new THREE.ShaderMaterial({
    uniforms: { uDia: { value: mapesTerra().dia }, uCapes: { value: mapesTerra().capes }, uL: { value: new THREE.Vector3() }, uK: UK, uS: US },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uDia; uniform sampler2D uCapes; uniform vec3 uL; uniform float uK; uniform float uS; varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vec3 d = pow(texture2D(uDia, vUv).rgb, vec3(2.2)); vec3 cp = texture2D(uCapes, vUv).rgb;
        d = mix(d, vec3(0.85), cp.r * 0.75);
        float l = smoothstep(-0.08, 0.9, dot(vN, uL)), f = pow(1.0 - max(dot(vN, vV), 0.0), 3.0);
        vec3 c = d * l * 2.3 * uS + vec3(0.25, 0.5, 1.0) * f * l * 0.9 * uS;
        c += d * vec3(0.34, 0.44, 0.66) + vec3(0.20, 0.32, 0.62) * f * 0.9; // llum de les estrelles (exagerada, perquè no desaparegui)
        gl_FragColor = vec4(c * uK, 1.0);
      }`,
  }));
  pla.add(terra);
  const rel = crono(engine), p = new THREE.Vector3(), q = new THREE.Vector3();
  const st = { group: g, canvi: CANVI };
  st.update = (t, dt, P) => {
    const on = P.solf > 0.002;
    g.visible = on;
    const s = rel.pas(dt, P.solf > 0.9);
    if (!on) return;
    UT.value = t;
    UK.value = P.solf;
    US.value = 1 - suau(CANVI, CANVI + 1.5, s);
    const a = 0.5 + (Math.min(s, 9999) / T_VOLTA) * Math.PI * 2;
    terra.position.set(Math.cos(a) * RO, 0, -Math.sin(a) * RO);
    terra.rotation.y = t * 0.35;
    UF.value = a;
    pla.updateWorldMatrix(true, true);
    terra.material.uniforms.uL.value.copy(astre.getWorldPosition(p).sub(terra.getWorldPosition(q)).normalize());
  };
  return st;
}
