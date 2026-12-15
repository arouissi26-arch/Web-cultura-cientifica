import * as THREE from 'three';
import m87Url from '../assets/media/eht-m87-square.jpg';
import sgraUrl from '../assets/media/eht-sgra-square.jpg';
import { NOISE, AFMHOT } from './glsl.js';
import { W } from '../core/world.js';

// Capítol 3: Les primeres fotos de forats negres.
export const BH_SHADOW = 2.6;
const R_IN = 4.0;
const R_OUT = 26;

export function createBlackHole(engine) {
  const group = new THREE.Group();

  // ── Disc d'acreció: partícules en òrbita kepleriana ──────
  const N = engine.lowQuality ? 22000 : 44000;
  const aR = new Float32Array(N);
  const aA = new Float32Array(N);
  const aY = new Float32Array(N);
  const aS = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const r = R_IN + (R_OUT - R_IN) * Math.pow(Math.random(), 1.7);
    aR[i] = r;
    aA[i] = Math.random() * Math.PI * 2;
    // Gruix gaussià que creix cap enfora
    const g = (Math.random() + Math.random() + Math.random() - 1.5) * 0.6;
    aY[i] = g * (0.06 + 0.025 * r);
    aS[i] = Math.random();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3));
  geo.setAttribute('aR', new THREE.BufferAttribute(aR, 1));
  geo.setAttribute('aA', new THREE.BufferAttribute(aA, 1));
  geo.setAttribute('aY', new THREE.BufferAttribute(aY, 1));
  geo.setAttribute('aS', new THREE.BufferAttribute(aS, 1));
  const diskMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uClock: { value: 0 }, uPixel: { value: 1 }, uAlpha: { value: 0 } },
    vertexShader: /* glsl */ `
      attribute float aR; attribute float aA; attribute float aY; attribute float aS;
      uniform float uClock; uniform float uPixel; uniform float uAlpha;
      varying vec3 vCol; varying float vA;
      void main(){
        float w = 9.0 * pow(aR, -1.5);
        float ang = aA + uClock * w;
        // Petites turbulències: grumolls que giren amb el gas
        float clump = 0.6 + 0.4 * sin(ang * 3.0 + aR * 1.7 + aS * 6.0);
        vec3 p = vec3(cos(ang) * aR, aY, sin(ang) * aR);
        vec4 wp = modelMatrix * vec4(p, 1.0);
        vec4 mv = viewMatrix * wp;
        gl_Position = projectionMatrix * mv;
        // Efecte Doppler: el costat que s'acosta brilla més
        vec3 vel = normalize(mat3(modelMatrix) * vec3(-sin(ang), 0.0, cos(ang)));
        vec3 toCam = normalize(cameraPosition - wp.xyz);
        float beam = pow(1.0 + 0.62 * dot(vel, toCam), 3.0);
        float t = smoothstep(${R_IN.toFixed(1)}, ${R_OUT.toFixed(1)}, aR);
        vec3 hot = vec3(1.0, 0.9, 0.72) * 3.2;
        vec3 mid = vec3(1.0, 0.45, 0.12) * 1.3;
        vec3 cold = vec3(0.4, 0.06, 0.02) * 0.55;
        vCol = mix(mix(hot, mid, smoothstep(0.0, 0.35, t)), cold, smoothstep(0.35, 1.0, t));
        vA = uAlpha * beam * clump * (0.35 + 0.65 * aS);
        gl_PointSize = max((0.55 + aS * 1.3) * uPixel * (90.0 / -mv.z), 0.75 * uPixel);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vCol; varying float vA;
      void main(){
        float d = length(gl_PointCoord - 0.5);
        float a = smoothstep(0.5, 0.05, d);
        gl_FragColor = vec4(vCol * a * vA * 0.42, 1.0);
      }
    `,
  });
  const disk = new THREE.Points(geo, diskMat);
  disk.frustumCulled = false;

  // Resplendor difús del disc, sota les partícules
  const hazeMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uAlpha; uniform float uTime;
      varying vec2 vP;
      void main(){
        float r = length(vP);
        float a = atan(vP.y, vP.x);
        float t = (r - ${R_IN.toFixed(1)}) / ${(R_OUT - R_IN).toFixed(1)};
        if (t < 0.0 || t > 1.0) discard;
        float n = snoise(vec3(a * 2.0 - uTime * 0.6 / (0.3 + t), r * 0.4, uTime * 0.05));
        float i = pow(1.0 - t, 2.2) * (0.75 + 0.25 * n) * smoothstep(0.0, 0.05, t);
        vec3 col = mix(vec3(1.0, 0.7, 0.35), vec3(0.6, 0.12, 0.03), t) * i;
        gl_FragColor = vec4(col * uAlpha * 0.55, 1.0);
      }
    `,
  });
  const haze = new THREE.Mesh(new THREE.RingGeometry(R_IN, R_OUT, 160, 8), hazeMat);
  haze.rotation.x = -Math.PI / 2;

  const diskGroup = new THREE.Group();
  diskGroup.position.copy(W.B);
  diskGroup.rotation.set(0.04, 0, 0.1);
  diskGroup.add(haze, disk);
  group.add(diskGroup);

  // ── Raig (jet): plasma que surt pels pols a gairebé la velocitat de la llum ──
  // M87* en té un de real (5.000 anys llum). Aquí és una SIMULACIÓ visual: forma i color inventats.
  const jetMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: { uTime: { value: 0 }, uAlpha: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){
        vP = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = normalize(mat3(modelMatrix) * normal);
        vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform float uTime; uniform float uAlpha;
      varying vec3 vP; varying vec3 vN; varying vec3 vV;
      void main(){
        float h = abs(vP.y) / 110.0;                       // 0 a la base, 1 a la punta
        float core = pow(abs(dot(normalize(vN), vV)), 3.5); // més brillant al centre del feix
        float n = snoise(vec3(vP.x * 0.35, abs(vP.y) * 0.07 - uTime * 1.6, vP.z * 0.35)) * 0.5 + 0.5;
        float knots = snoise(vec3(0.0, abs(vP.y) * 0.025 - uTime * 0.5, 3.0)) * 0.5 + 0.5; // nusos, com al de M87
        float a = core * (0.1 + 0.9 * n * n) * (0.5 + knots) * smoothstep(0.03, 0.3, h) * pow(1.0 - h, 1.3) * uAlpha;
        vec3 col = mix(vec3(0.62, 0.72, 1.0), vec3(0.42, 0.38, 1.0), h);
        gl_FragColor = vec4(col * a * 0.32, 1.0);
      }`,
  });
  const jetGeo = new THREE.CylinderGeometry(3.4, 0.5, 110, 48, 32, true);
  jetGeo.translate(0, 55 + 2.5, 0);
  const jetUp = new THREE.Mesh(jetGeo, jetMat);
  const jetDown = new THREE.Mesh(jetGeo, jetMat);
  jetDown.rotation.x = Math.PI;
  jetUp.renderOrder = jetDown.renderOrder = 2;
  jetUp.frustumCulled = jetDown.frustumCulled = false;
  const jet = new THREE.Group();
  jet.add(jetUp, jetDown);
  jet.visible = false;
  diskGroup.add(jet);

  // ── Forat negre de Schwarzschild amb traçat de raigs ─────
  // Unitats: radi de Schwarzschild rs = 1 (l'ombra fa 3√3/2 rs ≈ 2,6). Cada píxel llança un
  // fotó cap enrere i n'integra la geodèsica (a = −1,5·h²·r/|r|⁵). Si creua el disc hi suma
  // l'emissió amb Doppler relativista i desplaçament gravitacional cap al vermell; si escapa,
  // mostra el cel real capturat en un cubemap (lent gravitacional autèntica, no un efecte de pantalla).
  const RB = 64;
  const useRay = !/[?&]nobh\b/.test(location.search);
  const cubeRT = new THREE.WebGLCubeRenderTarget(engine.lowQuality ? 384 : 768, { type: THREE.HalfFloatType, generateMipmaps: false });
  const cubeCam = new THREE.CubeCamera(1, 12000, cubeRT);
  // La captura només veu la capa 1 (cel i estrelles): res més s'hi ha de renderitzar
  cubeCam.children.forEach((c) => c.layers.set(1));
  const rayMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    defines: { STEPS: engine.lowQuality ? 140 : 200, DTK: engine.lowQuality ? '0.07' : '0.055' },
    uniforms: {
      uCamL: { value: new THREE.Vector3() },
      uRot: { value: new THREE.Matrix3() },
      uSky: { value: cubeRT.texture },
      uClock: { value: 0 },
      uDisk: { value: 0 },
      uAlpha: { value: 0 },
      uFace: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec3 vPosL;
      void main(){ vPosL = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      ${NOISE}
      uniform vec3 uCamL; uniform mat3 uRot; uniform samplerCube uSky;
      uniform float uClock; uniform float uDisk; uniform float uAlpha; uniform float uFace;
      varying vec3 vPosL;
      const float RIN = ${R_IN.toFixed(1)};
      const float ROUT = ${R_OUT.toFixed(1)};
      const float RB = ${RB.toFixed(1)};

      // Color d'un cos negre aproximat segons la temperatura relativa (1 ≈ vora interior)
      vec3 ramp(float x){
        vec3 c = vec3(0.55, 0.08, 0.015) * smoothstep(0.0, 0.35, x);
        c = mix(c, vec3(1.0, 0.42, 0.1), smoothstep(0.25, 0.6, x));
        c = mix(c, vec3(1.0, 0.8, 0.55), smoothstep(0.55, 0.95, x));
        c = mix(c, vec3(0.8, 0.88, 1.0), smoothstep(0.95, 1.6, x));
        return c;
      }

      vec4 diskAt(vec3 hp, float rr, vec3 dir){
        float phi = atan(hp.z, hp.x);
        float w = 9.0 * pow(rr, -1.5);
        float ph = phi - uClock * w;              // el gas gira (Kepler): les estructures s'estiren en espiral
        vec2 q = vec2(cos(ph), sin(ph));
        float n1 = snoise(vec3(q * rr * 0.32, rr * 0.22));
        float n2 = snoise(vec3(q * rr * 1.1, rr * 0.9 + 7.0));
        float n3 = snoise(vec3(q * 4.0, rr * 2.6));
        float t = (rr - RIN) / (ROUT - RIN);
        float dens = smoothstep(0.0, 0.03, t) * (1.0 - smoothstep(0.45, 1.0, t));
        float fil = snoise(vec3(q * rr * 3.2, rr * 5.0));
        dens *= clamp(0.58 + 0.26 * n1 + 0.16 * n2 + 0.1 * n3 + 0.12 * fil, 0.0, 1.3);
        // Vist de cara (com M87*): l'emissió es concentra a prop de l'anell interior
        dens *= mix(1.0, exp(-(rr - RIN) * 0.32), uFace);
        // Relativitat: velocitat orbital β = √(rs / 2(r − rs)), Doppler i corriment gravitacional
        vec3 vdir = normalize(vec3(-hp.z, 0.0, hp.x));
        float beta = sqrt(0.5 / (rr - 1.0));
        float gam = inversesqrt(1.0 - beta * beta);
        float D = 1.0 / (gam * (1.0 - beta * dot(vdir, -dir)));
        float g = D * sqrt(1.0 - 1.0 / rr);
        float temp = pow(RIN / rr, 0.75) * g;
        vec3 col = ramp(temp) * pow(g, 3.0) * (0.35 + 3.4 * pow(RIN / rr, 1.6));
        return vec4(col * dens, clamp(dens * 1.15, 0.0, 0.95));
      }

      void main(){
        vec3 ro = uCamL;
        vec3 rd = normalize(vPosL - uCamL);
        float bq = dot(ro, rd);
        float cq = dot(ro, ro) - RB * RB;
        if (cq > 0.0) {
          float h = bq * bq - cq;
          if (h < 0.0) discard;
          ro += rd * max(-bq - sqrt(h), 0.0);
        }
        float impact = length(cross(uCamL, rd));
        // Lluny del forat la deflexió és mínima: es fon amb l'escena real (i no cal calcular res)
        float a = (1.0 - smoothstep(RB * 0.45, RB * 0.92, impact)) * uAlpha;
        if (a < 0.002) discard;
        vec3 pos = ro, vel = rd;
        vec3 hv = cross(pos, vel);
        float h2 = dot(hv, hv);
        // El bucle només integra la geodèsica i apunta on creua el disc (fins a 3 cops);
        // l'emissió (soroll, Doppler) es calcula després: bucle lleuger i compilació ràpida
        vec4 hit0 = vec4(0.0), hit1 = vec4(0.0), hit2 = vec4(0.0);
        vec3 dir0 = vec3(0.0), dir1 = vec3(0.0), dir2 = vec3(0.0);
        int hits = 0;
        float captured = 0.0;
        float tEst = 1.0; // transparència estimada (perfil radial sense soroll): si el disc ja tapa, parem
        for (int i = 0; i < STEPS; i++) {
          float r2 = dot(pos, pos);
          float r = sqrt(r2);
          if (r < 1.0) { captured = 1.0; break; }
          if (r > RB + 0.5 && dot(pos, vel) > 0.0) break;
          float dt = clamp(DTK * r * (r - 0.6) / (r + 1.5), 0.012, 6.0);
          vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
          vec3 v2 = vel + acc * dt;
          vec3 np = pos + v2 * dt;
          if (pos.y * np.y < 0.0) {
            vec3 hp = mix(pos, np, pos.y / (pos.y - np.y));
            float rr = length(hp.xz);
            if (rr > RIN && rr < ROUT) {
              if (hits == 0) { hit0 = vec4(hp, rr); dir0 = v2; }
              else if (hits == 1) { hit1 = vec4(hp, rr); dir1 = v2; }
              else { hit2 = vec4(hp, rr); dir2 = v2; }
              hits++;
              float tq = (rr - RIN) / (ROUT - RIN);
              tEst *= 1.0 - clamp(smoothstep(0.0, 0.03, tq) * (1.0 - smoothstep(0.45, 1.0, tq)) * 0.62 * 1.15 * uDisk, 0.0, 0.95);
              if (hits == 3 || tEst < 0.06) break;
            }
          }
          pos = np;
          vel = v2;
        }
        vec3 col = vec3(0.0);
        float trans = 1.0;
        if (uDisk > 0.001) {
          if (hits > 0) { vec4 e = diskAt(hit0.xyz, hit0.w, normalize(dir0)); col += trans * e.rgb * uDisk; trans *= 1.0 - e.a * uDisk; }
          if (hits > 1) { vec4 e = diskAt(hit1.xyz, hit1.w, normalize(dir1)); col += trans * e.rgb * uDisk; trans *= 1.0 - e.a * uDisk; }
          if (hits > 2) { vec4 e = diskAt(hit2.xyz, hit2.w, normalize(dir2)); col += trans * e.rgb * uDisk; trans *= 1.0 - e.a * uDisk; }
        }
        if (captured < 0.5 && hits < 3 && tEst >= 0.06) {
          vec3 sky = textureCube(uSky, normalize(uRot * vel)).rgb;
          col += trans * sky;
        }
        gl_FragColor = vec4(col, a);
      }
    `,
  });
  // El traçat es fa a resolució reduïda en un render target apart (≈3 cops menys píxels)
  // i un segon mesh l'aplica a l'escena: així les naus del davant el tapen correctament.
  rayMat.blending = THREE.NoBlending;
  const BH_SCALE = engine.lowQuality ? 0.45 : 0.55;
  const bhRT = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
  const bhScene = new THREE.Scene();
  const rayCore = new THREE.Mesh(new THREE.SphereGeometry(RB, 64, 32), rayMat);
  rayCore.frustumCulled = false;
  rayCore.matrixAutoUpdate = false;
  bhScene.add(rayCore);
  const bufSize = new THREE.Vector2();
  const compMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.BackSide,
    uniforms: {
      uTex: { value: bhRT.texture },
      uInv: { value: new THREE.Vector2(1, 1) },
      uBlurR: { value: 0 },
      uKeep: { value: 1 },
    },
    vertexShader: /* glsl */ `void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform vec2 uInv; uniform float uBlurR; uniform float uKeep;
      void main(){
        vec2 uv = gl_FragCoord.xy * uInv;
        vec4 c = texture2D(uTex, uv);
        // Resolució de l'EHT: desenfocament gaussià (espiral daurada de 24 mostres)
        if (uBlurR > 0.5) {
          vec4 acc = c; float wsum = 1.0;
          for (int i = 1; i <= 24; i++) {
            float fi = float(i);
            float r = sqrt(fi / 24.0) * uBlurR * 2.2;
            float a = fi * 2.39996;
            float w = exp(-0.5 * (r * r) / (uBlurR * uBlurR));
            acc += texture2D(uTex, uv + vec2(cos(a), sin(a)) * r * uInv) * w;
            wsum += w;
          }
          c = acc / wsum;
          c.a = 1.0;
        }
        c.rgb *= uKeep;
        if (c.a < 0.002) discard;
        gl_FragColor = c;
      }
    `,
  });
  const rayMesh = new THREE.Mesh(new THREE.SphereGeometry(RB, 64, 32), compMat);
  rayMesh.frustumCulled = false;
  rayMesh.renderOrder = 1;
  rayMesh.visible = false;
  diskGroup.add(rayMesh);
  const prevClear = new THREE.Color();
  function renderRay(camera) {
    const r = engine.renderer;
    r.getDrawingBufferSize(bufSize);
    // Quan s'emborrona, no cal tanta resolució: el traçat surt més barat
    const sc = BH_SCALE * (1 - 0.6 * mstate.blur);
    const w = Math.max(4, Math.round(bufSize.x * sc));
    const h = Math.max(4, Math.round(bufSize.y * sc));
    if (bhRT.width !== w || bhRT.height !== h) bhRT.setSize(w, h);
    compMat.uniforms.uInv.value.set(1 / bufSize.x, 1 / bufSize.y);
    rayCore.matrix.copy(diskGroup.matrixWorld);
    rayCore.matrixWorld.copy(diskGroup.matrixWorld);
    const prevRT = r.getRenderTarget();
    const prevA = r.getClearAlpha();
    r.getClearColor(prevClear);
    r.setClearColor(0x000000, 0);
    r.setRenderTarget(bhRT);
    r.clear(true, false, false);
    r.render(bhScene, camera);
    r.setRenderTarget(prevRT);
    r.setClearColor(prevClear, prevA);
  }
  const invM = new THREE.Matrix4();
  const lastCap = new THREE.Vector3(1e9, 0, 0);
  let capAge = 99;

  // ── Fotos REALS de l'EHT (M87* 2019, Sgr A* 2022), no recreacions ─────
  const loader = new THREE.TextureLoader();
  function ringMat(kind) {
    const map = loader.load(kind === 'm87' ? m87Url : sgraUrl);
    map.colorSpace = THREE.NoColorSpace; // es linealitza al shader
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uAlpha: { value: 0 }, uTime: { value: 0 }, uMap: { value: map } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uAlpha; uniform float uTime; uniform sampler2D uMap;
        varying vec2 vUv;
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          vec3 c = texture2D(uMap, vUv).rgb;
          c = pow(c, vec3(2.2)) * 1.25; // sRGB → lineal
          c *= smoothstep(1.0, 0.8, r);
          gl_FragColor = vec4(c * uAlpha, 1.0);
        }
      `,
    });
  }
  const m87 = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringMat('m87'));
  const sgra = new THREE.Mesh(new THREE.PlaneGeometry(26, 26), ringMat('sgra'));
  m87.position.copy(W.R);
  sgra.position.copy(W.R);
  group.add(m87, sgra);

  // ── Estat de la lent per al shader de postprocessat ──────
  const lens = { on: 0, cx: 0.5, cy: 0.5, rS: 0.05 };
  // Estat del moment «resolució de l'EHT» (el controla src/ui/moments.js) i posició a la pantalla
  const mstate = { blur: 0, real: 0 };
  const screen = { x: 0, y: 0, r: 0, on: false };
  const c0 = new THREE.Vector3();
  const c1 = new THREE.Vector3();
  const up = new THREE.Vector3();
  const ringAnchors = [new THREE.Vector3(), new THREE.Vector3()];
  let clock = 0;

  // Captura el cel (sense el forat ni les naus) des de la càmera: és el que el forat desvia.
  // Les estrelles es fan petites perquè el cubemap té menys resolució angular que la pantalla.
  function captureSky(renderer, scene, camera, hide, stars) {
    if (!rayMesh.visible) return;
    capAge++;
    const moved = lastCap.distanceTo(camera.position);
    if (!(moved > 1.5 && capAge > 6) && !(moved > 0.2 && capAge > 40)) return;
    capAge = 0;
    lastCap.copy(camera.position);
    const px = stars.material.uniforms.uPixel.value;
    stars.material.uniforms.uPixel.value = px * 0.3;
    cubeCam.position.copy(camera.position);
    cubeCam.update(renderer, scene);
    stars.material.uniforms.uPixel.value = px;
  }

  return {
    group,
    lens,
    mstate,
    screen,
    ringAnchors,
    captureSky,
    debug: { rayMesh, rayMat, cubeCam, bhRT },
    update(t, dt, P, camera) {
      clock += dt * (0.6 + P.fall * 2.4);
      diskMat.uniforms.uClock.value = clock;
      diskMat.uniforms.uPixel.value = engine.ratio;
      const dim = P.disk * (1 - 0.78 * P.fall);
      diskMat.uniforms.uAlpha.value = dim;
      hazeMat.uniforms.uAlpha.value = dim;
      hazeMat.uniforms.uTime.value = clock;
      diskGroup.visible = P.disk > 0.001;
      jet.visible = P.jet > 0.001 && diskGroup.visible;
      jetMat.uniforms.uAlpha.value = P.jet * dim;
      jetMat.uniforms.uTime.value = clock;
      rayMesh.visible = useRay && diskGroup.visible && P.fade < 0.985;
      disk.visible = haze.visible = !useRay && diskGroup.visible;
      if (rayMesh.visible) {
        diskGroup.updateMatrixWorld();
        invM.copy(diskGroup.matrixWorld).invert();
        rayMat.uniforms.uCamL.value.copy(camera.position).applyMatrix4(invM);
        rayMat.uniforms.uRot.value.setFromMatrix4(diskGroup.matrixWorld);
        rayMat.uniforms.uClock.value = clock;
        rayMat.uniforms.uDisk.value = dim;
        rayMat.uniforms.uAlpha.value = Math.min(1, P.disk * 1.2);
        rayMat.uniforms.uFace.value = P.face;
        renderRay(camera);
      }

      // M87* sol al centre; a la comparació es desplaça i apareix Sgr A*
      const k = P.sgra;
      m87.position.set(W.R.x + 6 * (1 - k) - 9 * k, W.R.y - 1.3 * k, W.R.z);
      sgra.position.set(W.R.x + 9 * k, W.R.y - 1.3 * k, W.R.z);
      m87.scale.setScalar(0.8 - 0.34 * k);
      sgra.scale.setScalar(0.8 - 0.34 * k);
      m87.material.uniforms.uAlpha.value = P.ring;
      sgra.material.uniforms.uAlpha.value = P.ring * k;
      m87.material.uniforms.uTime.value = t;
      sgra.material.uniforms.uTime.value = t;
      m87.visible = P.ring > 0.001;
      sgra.visible = P.ring * k > 0.001;
      // Sota de cada anell: on van les dades de la comparació
      ringAnchors[0].set(m87.position.x, m87.position.y - 8.6 * m87.scale.x, W.R.z);
      ringAnchors[1].set(sgra.position.x, sgra.position.y - 8.6 * sgra.scale.x, W.R.z);

      // Projecció del centre i del radi de l'ombra a la pantalla
      screen.on = false;
      if (diskGroup.visible) {
        c0.copy(W.B).project(camera);
        up.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(BH_SHADOW);
        c1.copy(W.B).add(up).project(camera);
        screen.x = ((c0.x + 1) / 2) * window.innerWidth;
        screen.y = ((1 - c0.y) / 2) * window.innerHeight;
        screen.r = (Math.abs(c1.y - c0.y) / 2) * window.innerHeight;
        screen.on = c0.z < 1;
        const bufH = engine.renderer.getDrawingBufferSize(bufSize).y;
        // Resolució de l'EHT: feix de ~20 µas (FWHM) per a un anell de ~42 µas de diàmetre
        // (EHT, ApJL 875, L4, 2019) → σ = 20/2,355 µas ≈ 0,42 del radi de l'anell.
        compMat.uniforms.uBlurR.value = mstate.blur * screen.r * 0.42 * (bufH / window.innerHeight);
        compMat.uniforms.uKeep.value = 1 - mstate.real;
      }
      lens.on = 0;
      if (P.lens > 0.001 && !rayMesh.visible) {
        c0.copy(W.B).project(camera);
        if (c0.z < 1 && c0.z > -1) {
          up.set(0, 1, 0).applyQuaternion(camera.quaternion).multiplyScalar(BH_SHADOW);
          c1.copy(W.B).add(up).project(camera);
          lens.cx = (c0.x + 1) / 2;
          lens.cy = (c0.y + 1) / 2;
          lens.rS = Math.abs(c1.y - c0.y) / 2;
          lens.on = P.lens;
        }
      }
    },
  };
}
