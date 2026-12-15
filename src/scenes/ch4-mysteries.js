import * as THREE from 'three';
import { NOISE } from './glsl.js';
import { W } from '../core/world.js';

// Capítol 4: Misteris actuals. FRBs, camp profund, Little Red Dots, ORCs i el final.
export function createMysteries(engine, { audio, fx, reducedMotion }) {
  const group = new THREE.Group();
  const D = W.D;

  // ── Camp profund infinit ──────────────────────────────────
  const N = engine.lowQuality ? 4000 : 8000;
  const pos = new Float32Array(N * 3);
  const info = new Float32Array(N * 4); // angle, ràtio d'eixos, mida, color
  for (let i = 0; i < N; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 360;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 220;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 1000;
    info[i * 4] = Math.random() * Math.PI;
    info[i * 4 + 1] = 0.25 + Math.random() * 0.75;
    info[i * 4 + 2] = Math.pow(Math.random(), 2.2);
    info[i * 4 + 3] = Math.random();
  }
  const fieldGeo = new THREE.BufferGeometry();
  fieldGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  fieldGeo.setAttribute('aInfo', new THREE.BufferAttribute(info, 4));
  const fieldMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: {
      uCamZ: { value: 0 },
      uCenter: { value: D.clone() },
      uAlpha: { value: 0 },
      uCollapse: { value: 0 },
      uPixel: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec4 aInfo;
      uniform float uCamZ; uniform vec3 uCenter; uniform float uAlpha; uniform float uCollapse; uniform float uPixel;
      varying vec4 vInfo; varying float vA;
      void main(){
        vec3 p = position + uCenter;
        // Embolcall en z al voltant de la càmera: el camp no s'acaba mai
        float rel = p.z - uCamZ;
        p.z = uCamZ + mod(rel + 500.0, 1000.0) - 500.0;
        float edge = smoothstep(500.0, 380.0, abs(p.z - uCamZ));
        p = mix(p, uCenter, uCollapse * (0.9 + 0.1 * aInfo.w));
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        vInfo = aInfo;
        vA = uAlpha * edge * (0.25 + 0.75 * aInfo.z);
        gl_PointSize = max((2.0 + aInfo.z * 9.0) * uPixel * (60.0 / -mv.z) * (1.0 - uCollapse * 0.7), 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec4 vInfo; varying float vA;
      void main(){
        vec2 c = gl_PointCoord - 0.5;
        float s = sin(vInfo.x), co = cos(vInfo.x);
        c = vec2(co * c.x - s * c.y, s * c.x + co * c.y);
        c.y /= vInfo.y;
        float d = length(c) * 2.0;
        float a = exp(-d * d * 4.0);
        vec3 col = mix(vec3(0.7, 0.8, 1.0), vec3(1.0, 0.82, 0.6), vInfo.w);
        gl_FragColor = vec4(col * a * vA, 1.0);
      }
    `,
  });
  const field = new THREE.Points(fieldGeo, fieldMat);
  field.frustumCulled = false;
  group.add(field);

  // ── Little Red Dots ──────────────────────────────────────
  const LN = 90;
  const lpos = new Float32Array(LN * 3);
  const lseed = new Float32Array(LN);
  for (let i = 0; i < LN; i++) {
    const z = -20 - Math.random() * 260;
    const spread = 0.42 * (Math.abs(z) + 30);
    lpos[i * 3] = D.x + (Math.random() - 0.5) * spread * 1.8;
    lpos[i * 3 + 1] = D.y + (Math.random() - 0.5) * spread;
    lpos[i * 3 + 2] = D.z + z;
    lseed[i] = Math.random();
  }
  const lrdGeo = new THREE.BufferGeometry();
  lrdGeo.setAttribute('position', new THREE.BufferAttribute(lpos, 3));
  lrdGeo.setAttribute('aSeed', new THREE.BufferAttribute(lseed, 1));
  const lrdMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uOn: { value: 0 }, uTime: { value: 0 }, uPixel: { value: 1 }, uCollapse: { value: 0 }, uCenter: { value: D.clone() } },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uOn; uniform float uTime; uniform float uPixel; uniform float uCollapse; uniform vec3 uCenter;
      varying float vI;
      void main(){
        vec3 p = mix(position, uCenter, uCollapse);
        vec4 mv = modelViewMatrix * vec4(p, 1.0);
        gl_Position = projectionMatrix * mv;
        float on = smoothstep(aSeed * 0.75, aSeed * 0.75 + 0.22, uOn);
        vI = on * (0.8 + 0.2 * sin(uTime * (1.0 + aSeed * 2.0) + aSeed * 30.0));
        gl_PointSize = max((6.0 + aSeed * 5.0) * uPixel * (70.0 / -mv.z), 4.0 * uPixel) * (0.4 + 0.6 * on);
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vI;
      void main(){
        float d = length(gl_PointCoord - 0.5) * 2.0;
        float core = exp(-d * d * 6.0);
        float halo = exp(-d * d * 1.6) * 0.35;
        vec3 col = vec3(1.0, 0.1, 0.12) * (core * 3.0 + halo);
        gl_FragColor = vec4(col * vI, 1.0);
      }
    `,
  });
  const lrds = new THREE.Points(lrdGeo, lrdMat);
  lrds.frustumCulled = false;
  group.add(lrds);

  // ── ORCs: anells de ràdio que es dibuixen ────────────────
  const orcDefs = [
    { p: [16, 10, -150], s: 36, rot: 0.4, delay: 0 },
    { p: [62, -18, -215], s: 48, rot: -1.2, delay: 0.22 },
    { p: [-20, -42, -280], s: 32, rot: 2.1, delay: 0.42 },
  ];
  const orcs = orcDefs.map((d) => {
    const m = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uDraw: { value: 0 }, uTime: { value: 0 }, uRot: { value: d.rot } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        ${NOISE}
        uniform float uDraw; uniform float uTime; uniform float uRot;
        varying vec2 vUv;
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float r = length(p);
          float a = mod(atan(p.y, p.x) + uRot + 6.28318, 6.28318) / 6.28318;
          float n = snoise(vec3(p * 4.0, uTime * 0.05));
          // Closca vista de perfil: més brillant a la vora
          float shell = exp(-pow((r - 0.7 - n * 0.04) / (0.075 + 0.03 * n), 2.0)) * (0.55 + 0.45 * snoise(vec3(p * 9.0, 2.0)));
          float inner = smoothstep(0.7, 0.0, r) * 0.07;
          float drawn = smoothstep(a - 0.02, a, uDraw);
          float head = exp(-pow((a - uDraw) * 40.0, 2.0)) * step(uDraw, 0.999) * step(0.001, uDraw);
          float host = exp(-r * r * 220.0) * 1.6;
          vec3 col = vec3(1.0, 0.55, 0.62) * (shell * 0.42 * drawn + head * shell * 1.6) + vec3(1.0, 0.85, 0.7) * host * uDraw + vec3(0.9, 0.3, 0.35) * inner * uDraw;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(d.s, d.s), m);
    mesh.position.set(D.x + d.p[0], D.y + d.p[1], D.z + d.p[2]);
    mesh.userData = d;
    group.add(mesh);
    return mesh;
  });

  // ── FRBs: destells anamòrfics ────────────────────────────
  const flareMat = () =>
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uI: { value: 0 } },
      vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: /* glsl */ `
        uniform float uI;
        varying vec2 vUv;
        void main(){
          vec2 p = vUv * 2.0 - 1.0;
          float core = exp(-dot(p, p) * 60.0) * 4.0;
          float streak = exp(-p.y * p.y * 900.0) * exp(-abs(p.x) * 2.6) * 1.6;
          float vstreak = exp(-p.x * p.x * 1400.0) * exp(-abs(p.y) * 5.0) * 0.5;
          float glow = exp(-dot(p, p) * 7.0) * 0.5;
          vec3 col = vec3(1.0, 0.9, 0.92) * core + vec3(1.0, 0.35, 0.42) * (streak + glow) + vec3(0.8, 0.85, 1.0) * vstreak;
          gl_FragColor = vec4(col * uI, 1.0);
        }
      `,
    });
  const flares = Array.from({ length: 6 }, () => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), flareMat());
    m.visible = false;
    m.renderOrder = 5;
    m.userData = { t: -1, peak: 1 };
    group.add(m);
    return m;
  });
  let nextFlare = 0.6;
  const ndc = new THREE.Vector3();
  function fireFlare(camera, strong = false) {
    const f = flares.find((m) => m.userData.t < 0) || flares[0];
    const x = strong ? (Math.random() - 0.5) * 0.3 : (Math.random() * 2 - 1) * 0.85;
    const y = strong ? (Math.random() - 0.5) * 0.2 : (Math.random() * 2 - 1) * 0.6;
    ndc.set(x, y, 0.5).unproject(camera);
    const dir = ndc.sub(camera.position).normalize();
    const dist = 60 + Math.random() * 90;
    f.position.copy(camera.position).addScaledVector(dir, dist);
    f.quaternion.copy(camera.quaternion);
    const s = dist * (strong ? 0.9 : 0.45 + Math.random() * 0.35);
    f.scale.set(s * 1.8, s, 1);
    f.userData.t = 0;
    f.userData.peak = (strong ? 1.6 : 0.7 + Math.random() * 0.6) * (reducedMotion ? 0.4 : 1);
    f.visible = true;
    audio.ping({ pan: x, intensity: strong ? 1.4 : 0.6 + Math.random() * 0.5 });
    fx.kick(strong ? 1 : 0.5);
  }

  // ── El punt final ─────────────────────────────────────────
  const dotMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    depthTest: false,
    blending: THREE.AdditiveBlending,
    uniforms: { uI: { value: 0 } },
    vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uI; varying vec2 vUv;
      void main(){ vec2 p = vUv * 2.0 - 1.0; float d = dot(p,p); gl_FragColor = vec4(vec3(1.0, 0.92, 0.88) * (exp(-d * 400.0) * 5.0 + exp(-d * 30.0) * 0.4) * uI, 1.0); }
    `,
  });
  const dot = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), dotMat);
  dot.position.copy(D);
  dot.renderOrder = 6;
  group.add(dot);

  return {
    group,
    update(t, dt, P, camera) {
      fieldMat.uniforms.uCamZ.value = camera.position.z;
      fieldMat.uniforms.uAlpha.value = P.deep;
      fieldMat.uniforms.uCollapse.value = P.collapse;
      fieldMat.uniforms.uPixel.value = engine.ratio;
      field.visible = P.deep > 0.001;

      lrdMat.uniforms.uOn.value = P.lrd;
      lrdMat.uniforms.uTime.value = t;
      lrdMat.uniforms.uPixel.value = engine.ratio;
      lrdMat.uniforms.uCollapse.value = P.collapse;
      lrds.visible = P.lrd > 0.001;

      for (const o of orcs) {
        const d = o.userData;
        const k = Math.min(Math.max((P.orc - d.delay) / (1 - d.delay * 0.9), 0), 1);
        o.material.uniforms.uDraw.value = k;
        o.material.uniforms.uTime.value = t;
        o.visible = k > 0.001 && P.collapse < 0.6;
        o.quaternion.copy(camera.quaternion);
      }

      // Esclats: només mentre el beat dels FRB és actiu
      if (P.frb > 0.5) {
        nextFlare -= dt;
        if (nextFlare <= 0) {
          fireFlare(camera, Math.random() < 0.12);
          // Mai més de ~2 destells per segon (seguretat per fotosensibilitat)
          nextFlare = reducedMotion ? 1.4 + Math.random() * 1.4 : 0.5 + Math.random() * 0.9;
        }
      } else {
        nextFlare = 0.35;
      }
      for (const f of flares) {
        const u = f.userData;
        if (u.t < 0) continue;
        u.t += dt;
        const env = u.t < 0.035 ? u.t / 0.035 : Math.exp(-(u.t - 0.035) / 0.16);
        f.material.uniforms.uI.value = env * u.peak;
        if (u.t > 1.2) {
          u.t = -1;
          f.visible = false;
        }
      }

      // Tot l'univers convergeix en un punt
      const s = camera.position.distanceTo(D) * 0.06;
      dot.scale.setScalar(s);
      dot.quaternion.copy(camera.quaternion);
      dotMat.uniforms.uI.value = Math.pow(P.collapse, 3) * (1 - P.pointFade);
      dot.visible = dotMat.uniforms.uI.value > 0.001;
    },
  };
}
