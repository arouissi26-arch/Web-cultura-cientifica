import * as THREE from 'three';
import planckUrl from '../assets/media/planck-cmb.jpg';

// ─────────────────────────────────────────────────────────────
//  Final: «Fins a la vora». L'univers observable com una esfera amb el mapa REAL del fons de
//  microones (Planck PR3, SMICA, via IRSA). El mapa són dades; l'esfera vista des de fora és
//  FANTASIA: no hi ha un «fora» de l'univers (ho diu l'etiqueta a la pantalla).
//  Mapa: previsualització Mollweide oficial reprojectada a equirectangular (scripts/planck.py).
//  Els colors són per rang (histograma igualat), no una escala lineal en µK.
// ─────────────────────────────────────────────────────────────
export const EDGE_R = 4300; // conté tot el recorregut (el camp profund és a z = −3900)

export function createEdge() {
  const group = new THREE.Group();
  const map = new THREE.TextureLoader().load(planckUrl);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    uniforms: { uMap: { value: map }, uAlpha: { value: 0 }, uTime: { value: 0 }, uR: { value: EDGE_R } },
    vertexShader: /* glsl */ `
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap; uniform float uAlpha; uniform float uTime; uniform float uR;
      varying vec2 vUv; varying vec3 vN; varying vec3 vV;
      void main(){
        // healpy dibuixa la longitud creixent cap a l'esquerra: es gira perquè no quedi en mirall
        vec3 c = texture2D(uMap, vec2(1.0 - vUv.x, vUv.y)).rgb;
        c = pow(c, vec3(2.2));
        float facing = dot(normalize(vN), normalize(vV));
        float rim = pow(1.0 - max(facing, 0.0), 3.0);
        vec3 col = c * 0.95 + vec3(0.55, 0.7, 1.0) * rim * 0.6;
        // Només es veu des de fora, i es dissol quan la càmera s'hi acosta (no es «travessa» cap paret)
        float far = smoothstep(uR * 1.04, uR * 1.45, length(cameraPosition));
        gl_FragColor = vec4(col, uAlpha * far);
      }`,
  });
  const sphere = new THREE.Mesh(new THREE.SphereGeometry(EDGE_R, 160, 96), mat);
  sphere.frustumCulled = false;
  sphere.renderOrder = 5;
  group.add(sphere);
  return {
    group,
    update(t, dt, P) {
      sphere.visible = P.cmb > 0.002;
      mat.uniforms.uAlpha.value = P.cmb;
      sphere.rotation.y = t * 0.01;
    },
  };
}
