import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { W } from '../core/world.js';
import { crono, sat, suau } from '../core/crono.js';

// ─────────────────────────────────────────────────────────────
//  LIGO en 3D (recreació esquemàtica; els braços fan 4 km i aquí són curtíssims).
//  La càmera viatja amb la llum: làser → divisor → 4 km de tub → mirall de 40 kg → tornada.
//  Al final, la L sencera: en calma les dues ones s'anul·len i el detector és fosc; quan passa una
//  ona gravitacional un braç s'allarga, l'altre s'escurça, les ones ja no encaixen i el detector s'encén.
// ─────────────────────────────────────────────────────────────
const L = 10; // braç en repòs
export const TUB = { z: 90, l: 320 }; // el tub llarg del viatge, a part

export function createLigo(engine) {
  const T = engine.taller, low = engine.lowQuality;
  const group = new THREE.Group();
  group.position.copy(W.LI);
  const env = T.entorn('sala', { sala: true, base: 0x0b0d10 });
  const M = (o) => { const m = T.mats.mat(o); m.envMap = env; return m; };
  const acer = M({ color: 0xa9aeb4, metalness: 0.95, roughness: 0.34, side: THREE.DoubleSide });
  const acerF = M({ color: 0x6d7278, metalness: 0.9, roughness: 0.5 });
  const fosc = M({ color: 0x24272b, metalness: 0.4, roughness: 0.55 });
  const blanc = M({ color: 0xdfe3e6, metalness: 0.05, roughness: 0.6 });
  const vidre = M({ color: 0xa8dcf6, metalness: 0.25, roughness: 0.03, transparent: true, opacity: 0.55 });
  const vidreD = M({ color: 0xe9a27c, metalness: 0.9, roughness: 0.06, transparent: true, opacity: 0.85 }); // la cara que reflecteix
  const mesh = (g, m, p, o = group) => {
    const x = new THREE.Mesh(g, m);
    if (p) x.position.set(...p);
    x.castShadow = x.receiveShadow = true;
    o.add(x);
    return x;
  };

  // ── Terra: una llosa fosca que s'apaga cap a la vora ──────
  const terraM = M({ color: 0x15181c, metalness: 0.0, roughness: 0.85 });
  terraM.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vPla;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPla = position.xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vPla;').replace('#include <opaque_fragment>', '#include <opaque_fragment>\ngl_FragColor.rgb *= smoothstep(19.0, 5.0, length(vPla - vec2(2.5, -2.0)));');
  };
  const sol = mesh(new THREE.PlaneGeometry(60, 60).rotateX(-Math.PI / 2), terraM, [0, -1.25, 0]);
  sol.castShadow = false;

  // ── Feixos: cilindres de llum amb paquets que es mouen (perquè es vegi cap a on va) ──
  const feixVS = `varying vec3 vN; varying vec3 vV; varying float vX; uniform float uL; void main(){ vX = position.x * uL; vec3 p = position; p.x *= uL; vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(p, 1.0); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`;
  const feix = (r = 0.055, dues = true) => {
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      uniforms: { uL: { value: 1 }, uT: { value: 0 }, uK: { value: 1 }, uDues: { value: dues ? 1 : 0 } },
      vertexShader: feixVS,
      fragmentShader: /* glsl */ `
        uniform float uT; uniform float uK; uniform float uDues; varying vec3 vN; varying vec3 vV; varying float vX;
        void main(){
          float n = pow(abs(dot(normalize(vN), normalize(vV))), 1.6);
          float a = pow(0.5 + 0.5 * cos((vX - uT * 5.0) * 1.6), 6.0), b = pow(0.5 + 0.5 * cos((vX + uT * 5.0) * 1.6), 6.0) * uDues;
          gl_FragColor = vec4((vec3(1.0, 0.035, 0.015) * (0.8 + 1.3 * (a + b)) * n + vec3(1.0, 0.25, 0.15) * pow(n, 8.0) * 0.5) * uK, 1.0);
        }`,
    });
    const g = new THREE.CylinderGeometry(r, r, 1, 20, 1, true).rotateZ(-Math.PI / 2).translate(0.5, 0, 0);
    const x = new THREE.Mesh(g, m);
    x.frustumCulled = false;
    return x;
  };

  // ── Peces ─────────────────────────────────────────────────
  // Làser: capsa amb aletes i boca
  const las = new THREE.Group();
  las.position.set(-5.2, 0, 0);
  group.add(las);
  mesh(new RoundedBoxGeometry(2.0, 0.9, 1.0, 4, 0.08), blanc, [0, 0, 0], las);
  for (let i = 0; i < 9; i++) mesh(new THREE.BoxGeometry(0.06, 0.1, 0.9), acerF, [-0.75 + i * 0.17, 0.49, 0], las);
  mesh(new THREE.CylinderGeometry(0.17, 0.2, 0.36, 32).rotateZ(Math.PI / 2), fosc, [1.15, 0, 0], las);
  mesh(new THREE.TorusGeometry(0.17, 0.03, 10, 32).rotateY(Math.PI / 2), acer, [1.34, 0, 0], las);
  for (const z of [-0.35, 0.35]) mesh(new THREE.BoxGeometry(1.7, 0.8, 0.12), fosc, [0, -0.85, z], las);
  mesh(new RoundedBoxGeometry(1.3, 0.42, 0.04, 3, 0.015), acer, [-0.15, 0, 0.51], las);
  mesh(new THREE.BoxGeometry(2.02, 0.07, 1.02), M({ color: 0xb3231a, metalness: 0, roughness: 0.5 }), [0, -0.34, 0], las); // franja vermella d'avís
  for (const x of [-0.7, 0.4]) for (const y of [-0.13, 0.13]) mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.03, 6).rotateX(Math.PI / 2), acerF, [x, y, 0.535], las);
  for (const y of [0.12, -0.05]) mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-1, y, 0.2), new THREE.Vector3(-1.4, y - 0.05, 0.25), new THREE.Vector3(-1.7, -0.7, 0.4 + y), new THREE.Vector3(-2.4, -1.2, 0.8 + y), new THREE.Vector3(-3.6, -1.22, 0.4)]), 40, 0.045, 10), fosc, null, las);

  // Divisor de feix: disc de vidre a 45°, dins del seu marc
  const div = new THREE.Group();
  div.rotation.y = Math.PI / 4;
  group.add(div);
  mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.1, 64).rotateX(Math.PI / 2), vidre, null, div).castShadow = false;
  mesh(new THREE.TorusGeometry(0.66, 0.05, 14, 72), acer, null, div);
  mesh(new THREE.BoxGeometry(0.16, 0.55, 0.16), acerF, [0, -0.95, 0], div);
  mesh(new THREE.CylinderGeometry(0.4, 0.46, 0.08, 40), acerF, [0, -1.2, 0], div);

  // Un braç: mitja canya d'acer (el tub, obert per veure-hi) amb brides, i el mirall penjat al final
  function braç() {
    const g = new THREE.Group();
    const tub = new THREE.Group();
    g.add(tub);
    const R = 0.5;
    const canya = mesh(new THREE.CylinderGeometry(R, R, 1, 48, 1, true, Math.PI * 0.5 + 0.35, Math.PI - 0.0).rotateZ(-Math.PI / 2).translate(0.5, 0, 0), acer, null, tub);
    const brides = [];
    for (let i = 0; i <= 6; i++) {
      const b = mesh(new THREE.TorusGeometry(R + 0.02, 0.045, 10, 48), acerF, null, g);
      b.rotation.y = Math.PI / 2;
      brides.push(b);
      const p = mesh(new THREE.BoxGeometry(0.12, 0.75, 0.5), fosc, null, g);
      p.position.y = -0.86;
      brides.push(p);
    }
    // Mirall: 34 cm de diàmetre, 20 de gruix, 40 kg de sílice penjats de quatre fibres
    const mir = new THREE.Group();
    g.add(mir);
    const r = 0.62;
    mesh(new THREE.CylinderGeometry(r, r, 0.62, 72).rotateZ(Math.PI / 2), vidre, [0.33, 0, 0], mir).castShadow = false;
    mesh(new THREE.CircleGeometry(r * 0.985, 72).rotateY(-Math.PI / 2), vidreD, [0.012, 0, 0], mir);
    const H = 1.95;
    for (const [x, z] of [[-0.12, -0.95], [-0.12, 0.95], [0.78, -0.95], [0.78, 0.95]]) mesh(new THREE.BoxGeometry(0.1, H + 1.2, 0.1), acerF, [x, (H - 1.2) / 2 - 0.02, z], mir);
    for (const z of [-0.95, 0.95]) mesh(new THREE.BoxGeometry(1.0, 0.1, 0.1), acerF, [0.33, H, z], mir);
    for (const x of [-0.12, 0.33, 0.78]) mesh(new THREE.BoxGeometry(0.1, 0.1, 2.0), acerF, [x, H, 0], mir);
    mesh(new RoundedBoxGeometry(0.5, 0.34, 1.0, 3, 0.05), acer, [0.33, 1.35, 0], mir);
    const f = [];
    for (const x of [0.2, 0.46]) for (const z of [-r * 0.98, r * 0.98]) f.push(x, 0, z, x, 1.2, z * 0.75, x, 1.5, z * 0.6, x, H, z * 0.6);
    mir.add(new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(f, 3)), new THREE.LineBasicMaterial({ color: 0xdfe9ee, transparent: true, opacity: 0.7 })));
    const llum = feix();
    g.add(llum);
    return {
      g, llum, mir,
      posa(l) {
        canya.position.x = 1.0;
        canya.scale.x = l - 1.9;
        brides.forEach((b, i) => { b.position.x = 1.0 + (l - 1.9) * (Math.floor(i / 2) / 6); });
        mir.position.x = l;
        llum.material.uniforms.uL.value = l;
      },
    };
  }
  const bx = braç(), by = braç();
  by.g.rotation.y = Math.PI / 2; // cap al fons
  group.add(bx.g, by.g);

  const entra = feix(0.055, false);
  entra.position.set(-3.85, 0, 0);
  entra.material.uniforms.uL.value = 3.85;
  group.add(entra);

  // Sortida cap al detector (+Z): les dues ones que tornen, una de cada braç, i la seva suma
  const DZ = 5.2;
  const onaM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uT: { value: 0 }, uFase: { value: 0 }, uK: { value: 1 } },
    vertexShader: /* glsl */ `
      attribute float aQ; uniform float uT; uniform float uFase; varying float vV; varying float vQ; varying float vU;
      void main(){
        float z = position.x; vV = position.y; vQ = aQ; vU = z;
        float env = smoothstep(0.0, 0.12, z) * smoothstep(1.0, 0.9, z);
        float f = z * 22.0 - uT * 5.0 + aQ * (3.14159 + uFase);
        vec3 p = vec3(0.0, sin(f) * 0.62 * env, z * ${DZ.toFixed(2)});
        vec4 m = modelViewMatrix * vec4(p, 1.0);
        vec3 t = normalize(mat3(modelViewMatrix) * vec3(0.0, cos(f) * 0.62 * 22.0, ${DZ.toFixed(2)}));
        m.xyz += normalize(cross(t, normalize(m.xyz))) * position.y * 0.06;
        gl_Position = projectionMatrix * m;
      }`,
    fragmentShader: /* glsl */ `
      uniform float uK; varying float vV; varying float vQ; varying float vU;
      void main(){ float a = max(1.0 - vV * vV, 0.0) * smoothstep(0.0, 0.1, vU) * smoothstep(1.0, 0.95, vU);
        gl_FragColor = vec4(mix(vec3(1.0, 0.16, 0.10), vec3(1.0, 0.62, 0.18), vQ) * a * 1.25 * uK, 1.0); }`,
  });
  {
    const N = low ? 160 : 320, p = [], q = [], ix = [];
    for (let k = 0; k < 2; k++) for (let i = 0; i <= N; i++) {
      p.push(i / N, -1, 0, i / N, 1, 0);
      q.push(k, k);
      if (i < N) { const a = k * (N + 1) * 2 + i * 2; ix.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    }
    const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)).setAttribute('aQ', new THREE.Float32BufferAttribute(q, 1));
    g.setIndex(ix);
    const o = new THREE.Mesh(g, onaM);
    o.position.set(0, 0, 0.5);
    o.frustumCulled = false;
    group.add(o);
  }
  // Detector: fotodíode amb una finestra que s'encén
  const det = new THREE.Group();
  det.position.set(0, 0, DZ + 0.75);
  group.add(det);
  mesh(new RoundedBoxGeometry(1.25, 1.25, 0.6, 4, 0.09), fosc, [0, 0, 0.35], det);
  mesh(new THREE.TorusGeometry(0.5, 0.06, 14, 64), acer, [0, 0, 0.03], det);
  mesh(new THREE.BoxGeometry(0.9, 0.7, 0.4), acerF, [0, -0.95, 0.35], det);
  const pantM = new THREE.ShaderMaterial({
    uniforms: { uK: { value: 0 } },
    vertexShader: `varying vec2 vQ; void main(){ vQ = uv * 2.0 - 1.0; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4(vec3(0.02, 0.022, 0.026) + (vec3(1.0, 0.25, 0.12) * exp(-r * r * 1.4) + vec3(1.0, 0.85, 0.7) * exp(-r * r * 9.0)) * uK * 3.0, 1.0); }`,
  });
  for (const [z, ry] of [[0.02, Math.PI], [0.66, 0]]) { // la finestra i, darrere, un indicador que mira cap a nosaltres
    const p = mesh(new THREE.CircleGeometry(z > 0.5 ? 0.4 : 0.48, 48), pantM, [0, 0, z], det);
    p.rotation.y = ry;
    p.castShadow = false;
  }
  const dalt = mesh(new THREE.CircleGeometry(0.34, 48).rotateX(-Math.PI / 2), pantM, [0, 0.635, 0.35], det);
  dalt.castShadow = false;
  const halM = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 0 } },
    vertexShader: `varying vec2 vQ; void main(){ vQ = uv * 2.0 - 1.0; vec4 m = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0); m.xy += position.xy; gl_Position = projectionMatrix * m; }`,
    fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4(vec3(1.0, 0.32, 0.16) * (exp(-r * r * 5.0) * 0.55 + exp(-r * r * 40.0) * 0.6) * smoothstep(1.0, 0.6, r) * uK, 1.0); }`,
  });
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), halM);
  halo.position.set(0, 0.55, 0.35);
  det.add(halo);

  // ── El tub de 4 km, per dins ──────────────────────────────
  const tub = new THREE.Group();
  tub.position.z = TUB.z;
  group.add(tub);
  const uX = { value: 0 }, uP = { value: 0 };
  const dinsM = new THREE.ShaderMaterial({
    side: THREE.BackSide, uniforms: { uX, uP },
    vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */ `
      uniform float uX; uniform float uP; varying vec3 vP;
      float h(float n){ return fract(sin(n * 12.9898) * 43758.5453); }
      void main(){
        float a = atan(vP.z, vP.y) / 6.2831853;
        // Acer inoxidable: ratlles fines del laminat i la soldadura en espiral
        float k = fwidth(vP.x);
        float r = mix(h(floor(a * 900.0)), 0.5, clamp(k * 3.0, 0.0, 1.0)) * 0.12 + 0.92;
        float w = abs(fract(vP.x * 0.55 + a) - 0.5) / max(fwidth(vP.x * 0.55 + a), 1e-3);
        float sold = smoothstep(1.6, 0.4, w) * smoothstep(0.5, 0.05, k);
        float d = vP.x - uP;                                  // distància al paquet de llum
        float g = 0.62 / (1.0 + d * d * 0.35) + 0.02 * exp(-abs(d) * 0.045);
        float cam = exp(-abs(vP.x - uX) * 0.12);
        vec3 c = vec3(0.60, 0.63, 0.67) * (0.006 + 0.03 * cam) + vec3(1.0, 0.07, 0.03) * g;
        c *= r * (1.0 + sold * 0.7);
        float br = smoothstep(0.35, 0.5, abs(a)) ; // una mica de claror a la part de dalt
        gl_FragColor = vec4(c * (0.8 + 0.4 * br), 1.0);
      }`,
  });
  const RT = 0.62;
  const paret = new THREE.Mesh(new THREE.CylinderGeometry(RT, RT, TUB.l, 72, 120, true).rotateZ(-Math.PI / 2).translate(TUB.l / 2, 0, 0), dinsM);
  paret.frustumCulled = false;
  tub.add(paret);
  // Pantalles anulars que aturen la llum esbiaixada (n'hi ha centenars als tubs de debò)
  const NB = 52, anM = dinsM.clone();
  anM.side = THREE.DoubleSide;
  anM.uniforms = { uX, uP };
  anM.fragmentShader = `uniform float uX; uniform float uP; varying vec3 vP; varying float vC; void main(){ float d = vC - uP; float g = 0.9 / (1.0 + d * d * 0.3) + 0.07 * exp(-abs(d) * 0.05); float v = smoothstep(0.54, 0.555, length(vP.yz)); gl_FragColor = vec4((vec3(0.5, 0.53, 0.57) * (0.03 + 0.1 * exp(-abs(vC - uX) * 0.12)) + vec3(1.0, 0.09, 0.04) * g) * (0.35 + 0.65 * v), 1.0); }`;
  anM.vertexShader = `varying vec3 vP; varying float vC; void main(){ vP = position; vC = instanceMatrix[3][0]; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`;
  const an = new THREE.InstancedMesh(new THREE.RingGeometry(0.53, RT, 64).rotateY(-Math.PI / 2), anM, NB);
  for (let i = 0; i < NB; i++) an.setMatrixAt(i, new THREE.Matrix4().makeTranslation((i + 1) * (TUB.l / (NB + 1)), 0, 0));
  an.frustumCulled = false;
  tub.add(an);
  // El paquet de llum
  const pols = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 1.5), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uK: { value: 1 } },
    vertexShader: halM.vertexShader,
    fragmentShader: `uniform float uK; varying vec2 vQ; void main(){ float r = length(vQ); gl_FragColor = vec4((vec3(1.0, 0.08, 0.04) * exp(-r * r * 16.0) * 0.8 + vec3(1.0, 0.8, 0.7) * exp(-r * r * 150.0) * 2.0) * smoothstep(1.0, 0.6, r) * uK, 1.0); }`,
  }));
  pols.frustumCulled = false;
  tub.add(pols);
  const rastre = feix(0.02, false);
  tub.add(rastre);
  // Al final, el mirall
  const fi = braç();
  fi.g.position.set(TUB.l - 1, 0, 0);
  fi.g.children[0].visible = false;
  fi.llum.visible = false;
  fi.mir.position.x = 1.6;
  fi.g.children.forEach((c) => { if (c !== fi.mir) c.visible = false; });
  fi.mir.scale.setScalar(0.72);
  tub.add(fi.g);

  // ── Etiquetes ─────────────────────────────────────────────
  const anchors = [0, 1, 2, 3].map(() => new THREE.Vector3());
  const rel = crono(engine);
  const centre = new THREE.Vector3(), KEY = new THREE.Vector3(-0.35, 0.85, 0.5).normalize(), FILL = new THREE.Vector3(0.7, 0.3, -0.6).normalize();
  const st = { group, anchors, brillo: 0, dins: false };
  bx.posa(L);
  by.posa(L);
  st.update = (t, dt, P, camera) => {
    const on = P.ifo > 0.01;
    group.visible = on;
    const seg = rel.pas(dt, P.li > 0.995 && P.ifo > 0.9);
    if (!on) return;
    st.dins = camera.position.z - W.LI.z > TUB.z - 5;
    tub.visible = st.dins;
    for (const o of [sol, las, div, bx.g, by.g, entra, det]) o.visible = !st.dins;
    // Ona gravitacional: 4 s de calma, 6 s passant i torna a començar
    const c = engine.quiet === true ? 6.2 : seg % 10.5;
    const amp = suau(4, 5, c) * (1 - suau(9, 10.2, c));
    const h = amp * Math.sin((c - 4) * 2.7) * 0.085; // ±8,5 % (de debò: menys que una mil·lèsima de protó)
    st.h = h;
    bx.posa(L * (1 + h));
    by.posa(L * (1 - h));
    const fase = h * 37; // com més desajust, menys s'anul·len
    const br = Math.pow(Math.sin(Math.min(Math.abs(fase), Math.PI) / 2), 2);
    st.brillo = br;
    const K = P.ifo;
    onaM.uniforms.uT.value = t;
    onaM.uniforms.uFase.value = fase;
    const surt = sat((P.li - 0.8) / 0.1);
    onaM.uniforms.uK.value = K * surt;
    pantM.uniforms.uK.value = br * K;
    halM.uniforms.uK.value = br * K;
    for (const f of [entra, bx.llum, by.llum]) { f.material.uniforms.uT.value = t; f.material.uniforms.uK.value = K; }
    // El paquet va davant de la càmera a l'anada; a la tornada, també
    if (st.dins) {
      const x = camera.position.x - W.LI.x, torna = P.li > 0.565;
      uX.value = x;
      const p = torna ? Math.max(x - 7, 0) : Math.min(x + 6.5 + 3 * sat((P.li - 0.4) * 6), TUB.l + 0.55);
      uP.value = p;
      pols.position.x = p;
      rastre.position.x = torna ? p : 0;
      rastre.material.uniforms.uL.value = torna ? TUB.l + 0.5 - p : p;
      rastre.material.uniforms.uT.value = t;
      rastre.material.uniforms.uK.value = 0.6;
      centre.set(TUB.l + 0.5, 0, TUB.z).add(W.LI);
      T.llums.posa(centre, 2.2, KEY, { k: 1.2, fill: new THREE.Vector3(-1, 0.1, 0.2), fk: 0.9, fcolor: 0xff6a4a });
    } else {
      centre.set(4, 0, -3).add(W.LI);
      T.llums.posa(centre, 14, KEY, { k: 3.4 * K, color: 0xf2f6ff, fill: FILL, fk: 0.7 * K, fcolor: 0x9fb4d0 });
    }
    anchors[0].set(-5.2, 0.62, 0).add(W.LI);
    anchors[1].set(0.7, 0.1, -L * (1 - h) - 0.3).add(W.LI);
    anchors[2].set(4.6, 0.5, 0.35).add(W.LI);
    anchors[3].set(0.7, 0.4, DZ + 1.1).add(W.LI);
  };
  return st;
}
