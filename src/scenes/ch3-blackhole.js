import * as THREE from 'three';
import m87Url from '../assets/media/eht-m87-square.jpg';
import m87bUrl from '../assets/media/eht-m87-2018.jpg';
import sgraUrl from '../assets/media/eht-sgra-square.jpg';
import { createCollapse } from './collapse.js';
import { createEht } from './eht.js';
import { createForat, BH_SHADOW } from './forat-negre.js';
import { createSolForat } from './sol-forat.js';
import { W } from '../core/world.js';

// ─────────────────────────────────────────────────────────────
//  Capítol 3. El forat negre (forat-negre.js), l'estrella que s'enfonsa, els observatoris de l'EHT,
//  les imatges reals (M87* de 2017 i de 2018, Sagitari A*) i el Sol canviat per un forat negre.
// ─────────────────────────────────────────────────────────────
const suau = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

export function createBlackHole(engine, { ull } = {}) {
  const group = new THREE.Group();
  const forat = createForat(engine);
  group.add(forat.mesh);
  const GIR = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.04, 0, 0.1)); // el disc, una mica inclinat

  // ── Resolució de l'EHT: la mateixa simulació, desenfocada com la veuria el telescopi ─────
  const rt = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter });
  const bScene = new THREE.Scene(), bCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const blurMat = new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false,
    defines: { NB: engine.lowQuality ? 20 : 32 },
    uniforms: { uTex: { value: rt.texture }, uInv: { value: new THREE.Vector2() }, uR: { value: 0 }, uK: { value: 1 }, uLod: { value: 0 } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 1.0, 1.0); }',
    fragmentShader: /* glsl */ `
      uniform sampler2D uTex; uniform vec2 uInv; uniform float uR; uniform float uK; uniform float uLod; varying vec2 vUv;
      void main(){ // gaussiana: espiral daurada de 32 mostres, cada una ja suavitzada (mipmap) perquè no es vegin els buits
        vec3 a = textureLod(uTex, vUv, uLod).rgb; float s = 1.0;
        for (int i = 1; i <= NB; i++) { float f = float(i), r = sqrt(f / float(NB)) * 2.3, t = f * 2.39996, w = exp(-0.5 * r * r); a += textureLod(uTex, vUv + vec2(cos(t), sin(t)) * r * uR * uInv, uLod).rgb * w; s += w; }
        gl_FragColor = vec4(a / s * uK, 1.0);
      }`,
  });
  const blurQ = new THREE.Mesh(forat.mesh.geometry, blurMat);
  blurQ.frustumCulled = false;
  blurQ.renderOrder = -20;
  group.add(blurQ);

  // ── Imatges REALS de l'EHT, no recreacions ─────
  const loader = new THREE.TextureLoader();
  const anell = (url) => {
    const map = loader.load(url);
    map.colorSpace = THREE.NoColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 26),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { uAlpha: { value: 0 }, uMap: { value: map } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
        fragmentShader: /* glsl */ `
          uniform float uAlpha; uniform sampler2D uMap; varying vec2 vUv;
          void main(){ float r = length(vUv * 2.0 - 1.0); vec3 c = pow(max(texture2D(uMap, vUv).rgb - 0.02, 0.0), vec3(2.0)) * 1.5; gl_FragColor = vec4(c * smoothstep(1.0, 0.72, r) * uAlpha, 1.0); }`,
      }),
    );
    group.add(m);
    return m;
  };
  const r17 = anell(m87Url), r18 = anell(m87bUrl), rSg = anell(sgraUrl);
  const posaAnell = (m, x, k, esc) => {
    m.visible = k > 0.002;
    m.position.set(W.R.x + x, W.R.y - 1.3, W.R.z);
    m.scale.setScalar(esc);
    m.material.uniforms.uAlpha.value = k;
  };

  const mstate = { blur: 0, real: 0 };
  const lens = { on: 0 };
  const screen = { x: 0, y: 0, r: 0, on: false };
  const ringAnchors = [new THREE.Vector3(), new THREE.Vector3()];
  const c0 = new THREE.Vector3(), c1 = new THREE.Vector3(), up = new THREE.Vector3(), buf = new THREE.Vector2(), sd = new THREE.Vector3();
  let clock = 0, inside = false, rc = 99, cobreix = false;
  const hooks = { onHorizon: null, onExit: null };

  const eht = createEht(engine, ull);
  const collapse = createCollapse(engine, hooks);
  const sol = createSolForat(engine);
  group.add(eht.group, collapse.group, sol.group);

  return {
    group, forat, eht, lens, mstate, screen, ringAnchors, hooks, sol,
    // El forat omple tota la pantalla amb el seu propi cel: el cel i les estrelles de la resta no cal dibuixar-los
    get cobreix() { return cobreix; },
    get camR() { return rc; },
    update(t, dt, P, camera) {
      eht.update(dt, P);
      collapse.update(t, dt, P);
      sol.update(t, dt, P, camera);
      const fons = Math.max(P.bgStar, collapse.fons);
      clock += dt * (0.8 + P.fall * 0.8);
      const on = (P.disk > 0.001 || fons > 0.001 || P.lens > 0.5) && P.fade < 0.995 && mstate.real < 0.995;
      cobreix = on;
      // Acostament lent mentre s'explica com neix (temps real, no del timeline)
      if (collapse.acosta > 0) engine.rig.dolly = collapse.acosta;
      if (on || inside) {
        rc = forat.prepara(camera, W.B, GIR, P.fall);
        // Horitzó: quan la càmera el creua, tall sec del so
        if (rc < 1 && !inside) {
          inside = true;
          hooks.onHorizon?.();
        } else if (rc > 1.05 && inside) {
          inside = false;
          hooks.onExit?.();
        }
      } else rc = 99;
      forat.mesh.visible = blurQ.visible = false;
      // On és el forat a la pantalla: la foto real s'hi col·loca a sobre. Cal saber-ho encara que la simulació ja no es dibuixi
      // (si no, en saltar directament a M87* la foto quedava sense col·locar)
      screen.on = false;
      if (P.lens > 0.5 && P.fade < 0.995) {
        camera.updateMatrixWorld();
        up.set(0, 1, 0).applyQuaternion(camera.quaternion);
        c0.copy(W.B).project(camera);
        c1.copy(W.B).addScaledVector(up, BH_SHADOW).project(camera);
        screen.x = ((c0.x + 1) / 2) * window.innerWidth;
        screen.y = ((1 - c0.y) / 2) * window.innerHeight;
        screen.r = (Math.abs(c1.y - c0.y) / 2) * window.innerHeight;
        screen.on = c0.z < 1;
      }
      if (on) {
        const U = forat.U;
        U.uClock.value = clock;
        U.uDisk.value = P.disk;
        U.uFace.value = P.face;
        U.uT0.value = 4300 - 900 * P.face;
        U.uStar.value = fons;
        U.uMw.value = P.mw;
        U.uSt.value = P.stars;
        U.uNeb.value.set(collapse.resta, collapse.edat);
        // L'estrella del fons: gairebé alineada amb la càmera i el forat (per això fa un anell gairebé sencer)
        sd.copy(W.B).sub(camera.position).normalize();
        up.set(0, 1, 0).applyQuaternion(camera.quaternion);
        c1.set(1, 0, 0).applyQuaternion(camera.quaternion);
        U.uStarD.value.copy(sd).addScaledVector(up, 0.016).addScaledVector(c1, -0.010).normalize();
        if (mstate.blur > 0.004) {
          const r = engine.renderer, k = 1 - 0.65 * suau(0, 0.5, mstate.blur);
          r.getDrawingBufferSize(buf);
          const w = Math.max(4, Math.round(buf.x * k)), h = Math.max(4, Math.round(buf.y * k));
          if (rt.width !== w || rt.height !== h) rt.setSize(w, h);
          const prev = r.getRenderTarget();
          bScene.add(forat.mesh);
          forat.mesh.visible = true;
          r.setRenderTarget(rt);
          r.render(bScene, bCam);
          r.setRenderTarget(prev);
          group.add(forat.mesh);
          forat.mesh.visible = false;
          // Feix de l'EHT: ~20 µas (FWHM) per a un anell de ~42 µas de diàmetre → σ ≈ 0,42 del radi (EHT, L4, 2019)
          blurMat.uniforms.uInv.value.set(1 / window.innerWidth, 1 / window.innerHeight);
          blurMat.uniforms.uR.value = mstate.blur * screen.r * 0.42;
          blurMat.uniforms.uLod.value = Math.max(0, Math.log2(Math.max(1e-3, (blurMat.uniforms.uR.value * 0.8 * w) / window.innerWidth)));
          blurMat.uniforms.uK.value = 1 - mstate.real;
          blurQ.visible = true;
        } else forat.mesh.visible = true;
        U.uK.value = blurQ.visible ? 1 : 1 - mstate.real;
      }

      // 2017 | 2018, i després M87* | Sagitari A*: l'anell de 2018 es fon i al mateix lloc surt el nostre
      const k = P.sgra, a = P.ring, e = 0.62 - 0.1 * k;
      posaAnell(r17, -9.4, a, e);
      posaAnell(r18, 9.4, a * (1 - suau(0, 0.5, k)), e);
      posaAnell(rSg, 9.4, a * suau(0.45, 1, k), e * 0.66);
      ringAnchors[0].set(W.R.x - 9.4, W.R.y - 7.9 + 0.2 * k, W.R.z);
      ringAnchors[1].set(W.R.x + 9.4, W.R.y - 7.9 + 0.2 * k, W.R.z);
    },
  };
}
