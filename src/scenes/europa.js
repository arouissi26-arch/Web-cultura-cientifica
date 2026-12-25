import * as THREE from 'three';
import { W } from '../core/world.js';
import { STORY } from '../core/storyboard.js';
import { GLOBUS_VS, LLUM, VEU, camQuat, faceQuat, globus, loadMap } from './planeta.js';
import colorUrl from '../assets/tex/europa-color.webp';
import relleuUrl from '../assets/tex/europa-relleu.webp';

// Europa. Color i relleu: scripts/tex/europa.py (mosaic del USGS i foto PIA19048 de la Galileo).
// En el beat «europa» la lluna té l'orientació i la llum de la foto, i el barrid hi encaixa.

// Orientació de la foto, trobada per correlació amb el mapa (scripts/tex/registra.py)
const FOTO = { lon: 193.34, lat: 0.91, roll: 90.13 };
// Direcció del Sol a la foto, vista des de la càmera: de dalt, amb el terminador sota el centre
const SOL_FOTO = new THREE.Vector3(0.05, 0.975, 0.215).normalize();
// Tara Regio, on el Webb va veure més CO₂: 75° O, 10° S (Trumbo i Brown, 2023, arXiv:2309.11684)
const TARA = { lon: 285, lat: -10, roll: 0 };

export function createEuropa(engine, SUN, cutU) {
  const offs = (id) => new THREE.Vector3(...STORY[id].cam.p).sub(W.EU);
  const qFoto = faceQuat(offs('europa'), FOTO.lon, FOTO.lat, FOTO.roll);
  const qTara = faceQuat(offs('europa-co2'), TARA.lon, TARA.lat, TARA.roll);
  const solFoto = SOL_FOTO.clone().applyQuaternion(camQuat(offs('europa')));

  const sun = SUN.clone();
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uSun: { value: sun },
      uCol: { value: loadMap(engine, colorUrl) },
      uAlt: { value: loadMap(engine, relleuUrl) },
      uC: { value: W.EU },
      uRel: { value: 0.0016 },
      uFoto: { value: 0 },
      ...cutU,
    },
    vertexShader: GLOBUS_VS,
    fragmentShader: /* glsl */ `
      ${LLUM}
      ${VEU}
      uniform vec3 uSun; uniform vec3 uC; uniform float uPlane; uniform vec3 uCutN; uniform float uRel; uniform float uFoto;
      uniform sampler2D uCol; uniform sampler2D uAlt;
      varying vec2 vUv; varying vec3 vO; varying vec3 vN; varying vec3 vE; varying vec3 vW;
      void main(){
        // Tall pla: es descarta la part de davant del pla
        if (uPlane < 1.0 && dot(vW - uC, uCutN) > uPlane * ${W.EU_R.toFixed(1)}) discard;
        vec3 N = normalize(vN), E = normalize(vE), B = cross(N, E);
        vec3 V = normalize(cameraPosition - vW);
        vec3 a = srgb(texture2D(uCol, vUv).rgb);
        vec2 g = pendent(uAlt, vUv, vec2(1.0 / 4096.0, 1.0 / 2048.0), length(vO.xz)) * uRel;
        vec3 n = normalize(N - g.x * E - g.y * B);
        // La foto de la Galileo té el contrast pujat: el seu perfil de brillantor segueix el cosinus elevat a ~1,8
        float l = pow(sec(N, n, V, uSun, 0.12), mix(1.15, 2.05, uFoto));
        vec3 col = a * l * mix(0.88, 1.12, uFoto);
        // Gel: reflex ampli i rasant, més fort on el gel és net
        float net = smoothstep(0.18, 0.5, a.b);
        vec3 H = normalize(uSun + V);
        float mu0 = max(dot(n, uSun), 0.0);
        float fr = pow(1.0 - max(dot(N, V), 0.0), 4.0);
        col += vec3(0.85, 0.94, 1.0) * net * mu0 * (pow(max(dot(n, H), 0.0), 26.0) * 0.06 + fr * 0.3 * smoothstep(0.35, -0.6, dot(uSun, V)));
        // Una mica de llum travessa el gel just passat el terminador
        float d = dot(N, uSun);
        col += a * vec3(0.35, 0.6, 1.0) * 0.004 * exp(-abs(d) * 30.0) * smoothstep(-0.12, 0.0, d);
        col += a * 0.0003;
        gl_FragColor = vec4(veu(col * vora(N, V)), 1.0);
      }
    `,
  });
  const mesh = new THREE.Mesh(globus(W.EU_R, engine.lowQuality ? 128 : 256), mat);
  const q = new THREE.Quaternion();
  return {
    mesh,
    // foto: 1 = llum de la foto de Galileo · tara: 1 = Tara Regio al centre
    update(P) {
      q.slerpQuaternions(qFoto, qTara, P.euTara);
      mesh.quaternion.copy(q);
      mat.uniforms.uFoto.value = P.euFoto;
      sun.copy(SUN).lerp(solFoto, P.euFoto).normalize();
    },
  };
}
