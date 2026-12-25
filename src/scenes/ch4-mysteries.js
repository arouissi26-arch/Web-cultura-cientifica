import * as THREE from 'three';
import { W } from '../core/world.js';
import { createFrb } from './frb.js';
import { createMagnetar } from './magnetar.js';
import { createMicroones } from './microones.js';
import { createWebb } from './webb.js';
import { createPuntVermell } from './punt-vermell.js';
import { createOrc } from './orc.js';
import { createVoyager } from './voyager.js';

// Capítol 4: Misteris actuals. FRBs, camp profund, Little Red Dots, ORCs i el final.
export function createMysteries(engine, { audio, reducedMotion }) {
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

  // ── Una escena per beat ───────────────────────────────────
  const hooks = {
    onEsclat: () => { audio.ping({ pan: 0.4, intensity: 1.2 }); audio.impact({ intensity: 0.35, low: 40 }); },
    onPic: () => audio.ping({ pan: 0.3, intensity: 0.8 }),
  };
  const frb = createFrb(engine), magnetar = createMagnetar(engine, hooks, reducedMotion), microones = createMicroones(engine, hooks);
  const webb = createWebb(engine), punt = createPuntVermell(engine), orc = createOrc(engine), voyager = createVoyager(engine);
  for (const o of [frb, magnetar, microones, webb, punt, orc, voyager]) group.add(o.group);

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
    group, frb, microones, webb, punt, voyager,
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

      frb.update(t, dt, P);
      magnetar.update(t, dt, P);
      microones.update(t, dt, P);
      webb.update(t, dt, P);
      punt.update(t, P, camera);
      if (punt.obert()) field.visible = lrds.visible = false; // al forat de la foto, només el tall
      orc.update(t, dt, P, camera);
      voyager.update(t, dt, P);

      // Tot l'univers convergeix en un punt
      const s = camera.position.distanceTo(D) * 0.06;
      dot.scale.setScalar(s);
      dot.quaternion.copy(camera.quaternion);
      dotMat.uniforms.uI.value = Math.pow(P.collapse, 3) * (1 - P.pointFade);
      dot.visible = dotMat.uniforms.uI.value > 0.001;
    },
  };
}
