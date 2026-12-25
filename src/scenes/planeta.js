import * as THREE from 'three';

// ─────────────────────────────────────────────────────────────
//  Peces comunes dels planetes i les llunes: mapes, relleu i llum.
//  Conveni: la longitud est creix cap a la dreta del mapa i el centre del mapa mira cap a +Z.
// ─────────────────────────────────────────────────────────────

const TL = new THREE.TextureLoader();

// Mapa equirectangular. En gamma baixa es redueix a la meitat (un quart de la memòria).
export function loadMap(engine, url) {
  const t = TL.load(url, (tex) => {
    const im = tex.image;
    if (engine.lowQuality && im.width > 1600) {
      const c = document.createElement('canvas');
      c.width = im.width / 2;
      c.height = im.height / 2;
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      tex.image = c;
    }
    tex.needsUpdate = true;
  });
  t.colorSpace = THREE.NoColorSpace; // es linealitza al shader
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = engine.lowQuality ? 2 : 8;
  return t;
}

export function globus(r, seg = 192) {
  return new THREE.SphereGeometry(r, seg, Math.round(seg * 0.66)).rotateY(-Math.PI / 2);
}

// Orientació d'un astre perquè, vist des de camOffset (càmera menys astre), el punt (lonE, lat) quedi al
// centre del disc i el nord giri roll graus cap a la dreta. lon0 = longitud est de la vora esquerra del mapa.
const D = Math.PI / 180;
const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
export function camQuat(camOffset) {
  const m = new THREE.Matrix4().lookAt(camOffset, new THREE.Vector3(), Y);
  return new THREE.Quaternion().setFromRotationMatrix(m);
}
export function faceQuat(camOffset, lonE, lat, roll = 0, lon0 = 0) {
  const view = new THREE.Quaternion()
    .setFromAxisAngle(Y, (lonE - lon0 - 180) * D)
    .multiply(new THREE.Quaternion().setFromAxisAngle(X, -lat * D))
    .multiply(new THREE.Quaternion().setFromAxisAngle(Z, roll * D));
  return camQuat(camOffset).multiply(view.invert());
}
// Punt del globus (radi 1) a partir de longitud i latitud
export function lonLat(lonE, lat, lon0 = 0) {
  const a = (lonE - lon0 - 180) * D;
  return new THREE.Vector3(Math.sin(a) * Math.cos(lat * D), Math.sin(lat * D), Math.cos(a) * Math.cos(lat * D));
}

export const GLOBUS_VS = /* glsl */ `
  varying vec2 vUv; varying vec3 vO; varying vec3 vN; varying vec3 vE; varying vec3 vW;
  void main(){
    vUv = uv;
    vO = normalize(position);
    vN = normalize(transpose(inverse(mat3(modelMatrix))) * normal); // correcta també si l'astre és aplatat
    vE = mat3(modelMatrix) * vec3(vO.z, 0.0, -vO.x);                // cap a l'est
    vec4 w = modelMatrix * vec4(position, 1.0);
    vW = w.xyz;
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;

export const LLUM = /* glsl */ `
  vec3 srgb(vec3 c){ return pow(c, vec3(2.2)); }
  // Suavitza el darrer píxel de la vora: en HDR, el multimostreig sol deixa l'escala a la vista
  float vora(vec3 N, vec3 V){ float m = dot(N, V); return smoothstep(0.0, 1.0, m / max(fwidth(m), 1e-4)); }
  // Terreny sense aire: Lambert + Lommel-Seeliger (la lluna plena no s'enfosqueix a la vora) i terminador dur
  float sec(vec3 N, vec3 n, vec3 V, vec3 S, float L){
    float mu0 = max(dot(n, S), 0.0) * smoothstep(-0.03, 0.035, dot(N, S));
    float mu = max(dot(n, V), 0.0);
    return mix(mu0, 2.0 * mu0 / (mu0 + mu + 0.05), L);
  }
  // Pendent a partir d'un mapa d'alçades (derivada centrada, amb el pas de la mida del píxel)
  vec2 pendent(sampler2D h, vec2 uv, vec2 texel, float cl){
    vec2 p = max(texel, fwidth(uv) * 0.75);
    float dx = texture2D(h, uv + vec2(p.x, 0.0)).r - texture2D(h, uv - vec2(p.x, 0.0)).r;
    float dy = texture2D(h, uv + vec2(0.0, p.y)).r - texture2D(h, uv - vec2(0.0, p.y)).r;
    return vec2(dx / (2.0 * p.x * 6.2831853 * max(cl, 0.15)), dy / (2.0 * p.y * 3.14159265));
  }
`;

// El to de sala (AgX, engine.js) comprimeix el contrast i apaga els colors. Els planetes surten de fotos que ja
// tenen el seu to: veu(c) és la corba inversa d'AgX (error < 1 %), i així el color c arriba tal qual a la pantalla.
export const VEU = /* glsl */ `
  vec3 veu(vec3 c){
    float on = smoothstep(0.0, 0.0015, max(c.r, max(c.g, c.b)));
    const mat3 R = mat3(0.62740, 0.06910, 0.01640, 0.32930, 0.91950, 0.08800, 0.04330, 0.01130, 0.89560);
    const mat3 A = mat3(0.89980, 0.11142, 0.11142, 0.08720, 0.87558, 0.08720, 0.01300, 0.01300, 0.80138);
    const mat3 B = mat3(2.11451, -0.37054, -0.16595, -1.02747, 1.55299, -0.25469, -0.08711, -0.18233, 1.42063);
    vec3 y = A * pow(R * clamp(c, 0.0, 0.9), vec3(1.0 / 2.2));
    vec3 s = log((y + 0.004) / (1.02 - min(y, 0.965)));
    vec3 x = ((((-7.818e-5 * s - 5.2714e-4) * s - 2.446e-4) * s + 3.04454e-3) * s + 0.1181844) * s + 0.6078606;
    // Pot sortir una mica negatiu: són els colors molt saturats (el groc d'Io), que AgX torna a posar dins de rang
    return max(B * exp2(x * 16.499999 - 12.47393), -0.25) * on;
  }
`;
