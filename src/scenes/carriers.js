import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

// ─────────────────────────────────────────────────────────────
//  «Cada missatge viatja en una nau real».
//  El text de cada beat no flota a l'espai: va pintat, gravat o imprès
//  sobre maquinari real (o inspirat en maquinari real) que entra a pla.
//  Precedents reals: la placa de les Pioneer, el Disc d'Or de les Voyager
//  i la placa de tàntal d'Europa Clipper, amb un poema gravat.
//
//  Els portadors viuen a l'espai de la càmera: entren, es queden a pla
//  mentre dura el beat i surten. El text es «grava» amb un escombrat de llum.
// ─────────────────────────────────────────────────────────────

const D = 6; // distància a la càmera (unitats del món)

// ── Utilitats de textura ────────────────────────────────────
function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}
function tex(c, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// Arrugues de manta tèrmica (MLI): mapa de normals procedural
function crinkleNormal(size = 256, seed = 1, strength = 2.2) {
  const h = new Float32Array(size * size);
  let s = seed * 9301 + 49297;
  const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let k = 0; k < 90; k++) {
    // plecs: línies llargues amb amplada aleatòria
    const x0 = rnd() * size, y0 = rnd() * size, a = rnd() * Math.PI, len = size * (0.2 + rnd() * 0.7), w = 1 + rnd() * 5, amp = rnd() * 0.8 + 0.2;
    const dx = Math.cos(a), dy = Math.sin(a);
    for (let t = 0; t < len; t += 0.7) {
      const cx = x0 + dx * t, cy = y0 + dy * t;
      for (let o = -w * 2; o <= w * 2; o++) {
        const px = Math.round(cx - dy * o) & (size - 1), py = Math.round(cy + dx * o) & (size - 1);
        h[py * size + px] += amp * Math.exp(-(o * o) / (w * w)) * 0.05;
      }
    }
  }
  const c = canvas(size, size);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hl = h[y * size + ((x - 1) & (size - 1))], hr = h[y * size + ((x + 1) & (size - 1))];
      const hu = h[((y - 1) & (size - 1)) * size + x], hd = h[((y + 1) & (size - 1)) * size + x];
      let nx = (hl - hr) * strength, ny = (hu - hd) * strength, nz = 1;
      const l = Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      img.data[i] = ((nx / l) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((ny / l) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((nz / l) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = tex(c, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Panell solar: cel·les blau fosc amb separacions platejades
function solarTexture() {
  const c = canvas(512, 256);
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#9aa3ad';
  ctx.fillRect(0, 0, 512, 256);
  const cw = 512 / 16, ch = 256 / 8;
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 8; j++) {
      const g = ctx.createLinearGradient(i * cw, j * ch, (i + 1) * cw, (j + 1) * ch);
      g.addColorStop(0, '#13244d');
      g.addColorStop(1, '#0a1530');
      ctx.fillStyle = g;
      ctx.fillRect(i * cw + 1.5, j * ch + 1.5, cw - 3, ch - 3);
      ctx.strokeStyle = 'rgba(160,180,210,0.22)';
      ctx.lineWidth = 0.6;
      for (let k = 1; k < 4; k++) {
        ctx.beginPath();
        ctx.moveTo(i * cw + 1.5, j * ch + (ch * k) / 4);
        ctx.lineTo((i + 1) * cw - 1.5, j * ch + (ch * k) / 4);
        ctx.stroke();
      }
    }
  }
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

// Gots de paracaigudes: franges radials
function goreTexture() {
  const c = canvas(1024, 256);
  const ctx = c.getContext('2d');
  const n = 16;
  for (let i = 0; i < n; i++) {
    ctx.fillStyle = i % 2 ? '#f1ede6' : '#e2733a';
    ctx.fillRect((i * 1024) / n, 0, 1024 / n + 1, 256);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect((i * 1024) / n, 0, 2, 256);
  }
  return tex(c);
}

// Solcs del Disc d'Or
function grooveTexture() {
  const c = canvas(1024, 1024);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(512, 512, 0, 512, 512, 512);
  g.addColorStop(0, '#d8b35a');
  g.addColorStop(1, '#b8892f');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 1024, 1024);
  for (let r = 150; r < 505; r += 2.2) {
    ctx.strokeStyle = `rgba(${r % 7 < 3.5 ? '255,236,180' : '90,60,10'},0.18)`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(512, 512, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = '#a77a26';
  ctx.beginPath();
  ctx.arc(512, 512, 140, 0, Math.PI * 2);
  ctx.fill();
  return tex(c);
}

// ── Text sobre canvas ───────────────────────────────────────
function wrap(ctx, text, maxW) {
  const words = String(text).split(/\s+/);
  const lines = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function setFont(ctx, weight, px, family, { stretch = 'normal', italic = false, spacing = '0px' } = {}) {
  ctx.font = `${italic ? 'italic ' : ''}${weight} ${px}px ${family}`;
  try {
    ctx.fontStretch = stretch;
    ctx.letterSpacing = spacing;
  } catch {
    /* navegadors antics: sense amplada variable */
  }
}

// Dibuixa el text d'un beat. look: tinta, estil (gravat/pintat/llum) i alineació.
function drawText(c, beat, look) {
  const ctx = c.getContext('2d');
  const W = c.width, H = c.height;
  ctx.clearRect(0, 0, W, H);
  const pad = W * (look.pad ?? 0.07);
  const maxW = W - pad * 2;
  const display = look.display;
  let K = W * 0.034, B = W * (display ? 0.12 : 0.088), S = W * 0.031;
  const big = display ? String(beat.big || '').toUpperCase() : beat.big || '';
  const lines = { k: [], b: [], s: [], q: [] };
  let total = 0;
  for (let it = 0; it < 40; it++) {
    setFont(ctx, 600, K, 'Archivo', { spacing: `${(K * 0.04).toFixed(1)}px` });
    lines.k = beat.kicker ? wrap(ctx, beat.kicker, maxW) : [];
    if (display) setFont(ctx, 800, B, 'Archivo', { stretch: 'expanded', spacing: `${(B * 0.06).toFixed(1)}px` });
    else setFont(ctx, 450, B, 'Newsreader');
    lines.b = big ? wrap(ctx, big, maxW) : [];
    setFont(ctx, 400, S, display ? 'Newsreader' : 'Archivo', { italic: display });
    lines.s = beat.small ? wrap(ctx, beat.small, maxW) : [];
    setFont(ctx, 800, B * 1.25, 'Archivo', { stretch: 'expanded' });
    lines.q = beat.question ? wrap(ctx, beat.question.toUpperCase(), maxW) : [];
    total =
      lines.k.length * K * 1.3 + (lines.k.length ? K * 0.7 : 0) +
      lines.b.length * B * 1.04 +
      (lines.s.length ? S * 0.9 + lines.s.length * S * 1.36 : 0) +
      (lines.q.length ? B * 0.3 + lines.q.length * B * 1.3 : 0);
    if (total <= H - pad * 1.4 && lines.b.length <= 3 && lines.s.length <= 4) break;
    B *= 0.94;
    S *= 0.96;
    K *= 0.97;
  }

  const ink = look.ink;
  const draw = (str, x, y) => {
    if (look.style === 'engrave') {
      // Incisió: ombra a dins, llum al cantell, i el fons del solc
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillText(str, x + B * 0.018, y + B * 0.022);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.fillText(str, x - B * 0.008, y - B * 0.008);
    } else if (look.style === 'paint') {
      ctx.fillStyle = 'rgba(0,0,0,0.12)';
      ctx.fillText(str, x + 1.5, y + 1.5);
    }
    ctx.fillStyle = ctx.__ink;
    ctx.fillText(str, x, y);
  };
  const align = look.align || 'left';
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  const x = align === 'center' ? W / 2 : pad;
  let y = (H - total) / 2;

  setFont(ctx, 600, K, 'Archivo', { spacing: `${(K * 0.04).toFixed(1)}px` });
  ctx.__ink = look.kick || ink;
  for (const l of lines.k) {
    y += K * 1.3;
    draw(l, x, y);
  }
  if (lines.k.length) y += K * 0.7;
  if (display) setFont(ctx, 800, B, 'Archivo', { stretch: 'expanded', spacing: `${(B * 0.06).toFixed(1)}px` });
  else setFont(ctx, 450, B, 'Newsreader');
  ctx.__ink = ink;
  for (const l of lines.b) {
    y += B * 1.04;
    draw(l, x, y - B * 0.14);
  }
  if (lines.s.length) y += S * 0.9;
  setFont(ctx, 400, S, display ? 'Newsreader' : 'Archivo', { italic: display });
  ctx.__ink = look.sub || ink;
  for (const l of lines.s) {
    y += S * 1.36;
    draw(l, x, y - S * 0.2);
  }
  if (lines.q.length) {
    y += B * 0.3;
    setFont(ctx, 800, B * 1.25, 'Archivo', { stretch: 'expanded' });
    ctx.__ink = look.kick || ink;
    for (const l of lines.q) {
      y += B * 1.3;
      draw(l, x, y - B * 0.1);
    }
  }
}

// ── Geometries de superfície (amb UV pensades per al text) ──
// Panell corbat sobre un cilindre d'eix X: u al llarg de l'eix, v al voltant
function curvedPanel(r, len, phi0, phi1, sx = 48, sy = 24) {
  const g = new THREE.BufferGeometry();
  const pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= sy; j++) {
    const v = j / sy;
    const phi = phi0 + (phi1 - phi0) * v;
    for (let i = 0; i <= sx; i++) {
      const u = i / sx;
      const y = Math.sin(phi), z = Math.cos(phi);
      pos.push(-len / 2 + u * len, y * r, z * r);
      nor.push(0, y, z);
      uv.push(u, v);
    }
  }
  for (let j = 0; j < sy; j++) {
    for (let i = 0; i < sx; i++) {
      const a = j * (sx + 1) + i, b = a + 1, c = a + sx + 1, d = c + 1;
      idx.push(a, b, d, a, d, c);
    }
  }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
// Tros d'esfera mirant a +z: a = azimut (u), b = elevació (v)
function spherePatch(R, a0, a1, b0, b1, sx = 48, sy = 24) {
  const g = new THREE.BufferGeometry();
  const pos = [], nor = [], uv = [], idx = [];
  for (let j = 0; j <= sy; j++) {
    const v = j / sy;
    const b = b0 + (b1 - b0) * v;
    for (let i = 0; i <= sx; i++) {
      const u = i / sx;
      const a = a0 + (a1 - a0) * u;
      const x = Math.sin(a) * Math.cos(b), y = Math.sin(b), z = Math.cos(a) * Math.cos(b);
      pos.push(x * R, y * R, z * R);
      nor.push(x, y, z);
      uv.push(u, v);
    }
  }
  for (let j = 0; j < sy; j++) {
    for (let i = 0; i < sx; i++) {
      const p = j * (sx + 1) + i, q = p + 1, r = p + sx + 1, s = r + 1;
      idx.push(p, q, s, p, s, r);
    }
  }
  g.setIndex(idx);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  return g;
}
function roundedPlate(w, h, r, depth) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -h / 2);
  s.lineTo(w / 2 - r, -h / 2);
  s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r);
  s.lineTo(w / 2, h / 2 - r);
  s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
  s.lineTo(-w / 2 + r, h / 2);
  s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r);
  s.lineTo(-w / 2, -h / 2 + r);
  s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: depth * 0.4, bevelSize: depth * 0.4, bevelSegments: 2, curveSegments: 8 });
  g.translate(0, 0, -depth);
  return g;
}
function dishGeometry(R, f, seg = 64) {
  const pts = [];
  for (let i = 0; i <= 24; i++) {
    const r = (R * i) / 24;
    pts.push(new THREE.Vector2(r, (r * r) / (4 * f)));
  }
  const g = new THREE.LatheGeometry(pts, seg);
  return g;
}

// ── Materials compartits ────────────────────────────────────
function makeMaterials() {
  const crinkle = crinkleNormal(256, 3);
  const crinkleB = crinkleNormal(256, 7);
  const mli = (color, rough = 0.34) =>
    new THREE.MeshStandardMaterial({ color, metalness: 1, roughness: rough, normalMap: crinkle, normalScale: new THREE.Vector2(0.9, 0.9) });
  return {
    goldMLI: mli('#d6a548'),
    blackMLI: new THREE.MeshStandardMaterial({ color: '#1c1d20', metalness: 0.55, roughness: 0.48, normalMap: crinkleB, normalScale: new THREE.Vector2(0.7, 0.7) }),
    silverMLI: mli('#c9ccd2', 0.28),
    whitePaint: new THREE.MeshStandardMaterial({ color: '#b9bdc2', metalness: 0, roughness: 0.55 }),
    labelPaint: new THREE.MeshStandardMaterial({ color: '#d9d6cf', metalness: 0, roughness: 0.8, envMapIntensity: 0.3, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    labelCloth: new THREE.MeshStandardMaterial({ color: '#e8e2d6', metalness: 0, roughness: 0.95, envMapIntensity: 0.2, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
    offWhite: new THREE.MeshStandardMaterial({ color: '#aeaca6', metalness: 0.05, roughness: 0.62 }),
    concrete: new THREE.MeshStandardMaterial({ color: '#8d8a84', metalness: 0, roughness: 0.95, envMapIntensity: 0.2 }),
    carbon: new THREE.MeshStandardMaterial({ color: '#17191c', metalness: 0.3, roughness: 0.55 }),
    tantalum: new THREE.MeshStandardMaterial({ color: '#8d9298', metalness: 1, roughness: 0.3 }),
    alu: new THREE.MeshStandardMaterial({ color: '#a9aeb4', metalness: 0.7, roughness: 0.48 }),
    steel: new THREE.MeshStandardMaterial({ color: '#b5bac0', metalness: 0.95, roughness: 0.33 }),
    darkAlu: new THREE.MeshStandardMaterial({ color: '#3a3e44', metalness: 0.8, roughness: 0.5 }),
    solar: new THREE.MeshStandardMaterial({ map: solarTexture(), metalness: 0.6, roughness: 0.22 }),
    gold: new THREE.MeshStandardMaterial({ map: grooveTexture(), metalness: 1, roughness: 0.27, color: '#ffffff' }),
    kapton: new THREE.MeshStandardMaterial({ color: '#5a4c78', metalness: 0.7, roughness: 0.5, envMapIntensity: 0.25, normalMap: crinkleB, normalScale: new THREE.Vector2(0.3, 0.3), side: THREE.DoubleSide }),
    mesh: new THREE.MeshStandardMaterial({ color: '#8c949c', metalness: 0.9, roughness: 0.45, side: THREE.DoubleSide }),
    rbf: new THREE.MeshStandardMaterial({ color: '#c8102e', roughness: 0.7, side: THREE.DoubleSide }),
    nozzleHot: new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: 0.8, roughness: 0.4, emissive: '#ff5a1a', emissiveIntensity: 0.9, side: THREE.DoubleSide }),
    chute: new THREE.MeshStandardMaterial({ map: goreTexture(), roughness: 0.85, side: THREE.DoubleSide }),
    line: new THREE.LineBasicMaterial({ color: '#d7d2c8', transparent: true, opacity: 0.6 }),
  };
}

// ── Models dels portadors ───────────────────────────────────
// Cada constructor retorna { group, panel: geometria per al text, panelAt(mesh), aspect, look, tick(state, t) }
const BUILDERS = {
  // Cofia d'un llançador pesant (tipus Falcon Heavy) amb la segona etapa. Sense logotips.
  fairing(M) {
    const group = new THREE.Group();
    const R = 1.0;
    const prof = [];
    // cilindre + ogiva (perfil en el pla (r, y), eix Y)
    prof.push(new THREE.Vector2(R, -1.9));
    prof.push(new THREE.Vector2(R, 0.9));
    for (let i = 1; i <= 20; i++) {
      const t = i / 20;
      prof.push(new THREE.Vector2(R * Math.cos((t * Math.PI) / 2) ** 0.85, 0.9 + t * 1.9));
    }
    const top = new THREE.Mesh(new THREE.LatheGeometry(prof, 64, Math.PI, Math.PI), M.whitePaint);
    const bot = new THREE.Mesh(new THREE.LatheGeometry(prof, 64, 0, Math.PI), M.whitePaint);
    const halves = new THREE.Group();
    for (const h of [top, bot]) {
      h.rotation.z = -Math.PI / 2;
      halves.add(h);
    }
    const topPivot = new THREE.Group();
    const botPivot = new THREE.Group();
    topPivot.position.x = -1.9;
    botPivot.position.x = -1.9;
    top.position.x = 1.9;
    bot.position.x = 1.9;
    topPivot.add(top);
    botPivot.add(bot);
    group.add(topPivot, botPivot);
    // Segona etapa i adaptador
    const stage = new THREE.Mesh(new THREE.CylinderGeometry(0.71, 0.71, 6, 48, 1, true), M.whitePaint);
    stage.rotation.z = Math.PI / 2;
    stage.position.x = -1.9 - 3;
    const adapter = new THREE.Mesh(new THREE.CylinderGeometry(0.99, 0.72, 0.5, 48, 1, true), M.carbon);
    adapter.rotation.z = Math.PI / 2;
    adapter.position.x = -2.15;
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 0.35, 2.2, 40, 1, true), M.nozzleHot);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.x = -8.95;
    group.add(stage, adapter, nozzle);
    // Flama del motor (s'encén només a l'obertura: el llançament)
    const plumeMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uBurn: { value: 0 }, uT: { value: 0 } },
      vertexShader: /* glsl */ `
        varying float vA; varying float vF;
        void main(){
          vA = 0.5 - position.y / 16.0;       // 0 a la tovera, 1 a la cua
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vec3 n = normalize(normalMatrix * normal);
          vF = abs(dot(n, normalize(-mv.xyz))); // centre de la silueta = més gruix de gas
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uBurn; uniform float uT;
        varying float vA; varying float vF;
        void main(){
          float a = clamp(vA, 0.0, 1.0);
          float flick = 0.85 + 0.15 * sin(uT * 53.0 + a * 9.0) * sin(uT * 31.0);
          float diamonds = 0.65 + 0.35 * cos(a * 46.0 - uT * 4.0) * (1.0 - a);
          float core = pow(vF, 2.5);
          float fall = pow(1.0 - a, 1.6) * smoothstep(0.0, 0.03, a);
          vec3 hot = vec3(1.0, 0.95, 0.85) * 3.0;
          vec3 mid = vec3(1.0, 0.5, 0.16) * 1.6;
          vec3 col = mix(hot, mid, smoothstep(0.0, 0.35, a));
          gl_FragColor = vec4(col * core * fall * diamonds * flick * uBurn, 1.0);
        }
      `,
    });
    const plume = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 2.4, 16, 40, 24, true), plumeMat);
    plume.rotation.z = -Math.PI / 2;
    plume.position.x = -10.05 - 8;
    plume.visible = false;
    group.add(plume);
    // Càrrega útil dins la cofia: una sonda plegada amb manta daurada
    const payload = new THREE.Group();
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.3, 12), M.goldMLI);
    bus.rotation.z = Math.PI / 2;
    const hga = new THREE.Mesh(dishGeometry(0.75, 0.6), M.whitePaint);
    hga.rotation.z = -Math.PI / 2;
    hga.position.x = 0.75;
    const wings = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 1.3), M.solar);
    wings.position.set(-0.2, 0, 0);
    payload.add(bus, hga, wings);
    payload.position.x = 0.1;
    group.add(payload);
    group.rotation.x = 0.28;
    return {
      group,
      panel: () => curvedPanel(R + 0.006, 2.7, 0.08, 1.22),
      panelAt: (m) => {
        // en coordenades del pivot superior (que és a x = −1,9): el centre del text queda a x = −0,5
        m.position.x = 1.9 - 0.5;
        topPivot.add(m);
      },
      aspect: 2.7 / (R * 1.14),
      look: { style: 'paint', ink: '#101215', sub: '#2b2f35', display: true, align: 'center', pad: 0.05 },
      tick(st, t) {
        const o = st.open;
        plume.visible = st.burn > 0.005;
        plumeMat.uniforms.uBurn.value = st.burn;
        plumeMat.uniforms.uT.value = t;
        nozzle.material.emissiveIntensity = 0.9 + st.burn * 3;
        topPivot.rotation.z = o * 0.55;
        botPivot.rotation.z = -o * 0.55;
        topPivot.position.y = o * 1.1;
        botPivot.position.y = -o * 1.1;
        group.rotation.x = 0.28 + Math.sin(t * 0.2) * 0.02;
        group.rotation.z = Math.sin(t * 0.13) * 0.015 + Math.sin(t * 41.0) * Math.sin(t * 17.0) * 0.006 * st.burn;
        group.position.y = Math.sin(t * 47.0 + 1.3) * Math.sin(t * 13.0) * 0.035 * st.burn;
      },
      layout: { rotY: -0.18, scale: 0.78 },
    };
  },

  // Placa de tàntal sobre la volta d'electrònica d'Europa Clipper, amb l'ala solar
  plate(M) {
    const group = new THREE.Group();
    const plate = new THREE.Mesh(roundedPlate(3.2, 1.86, 0.22, 0.03), M.tantalum);
    const vault = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.8, 1.6), M.blackMLI);
    vault.position.set(0.3, -0.1, -0.85);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(4.7, 0.08, 0.08), M.darkAlu);
    rail.position.set(0.3, 1.32, -0.02);
    const rail2 = rail.clone();
    rail2.position.y = -1.52;
    // Ala solar: Europa Clipper té ales enormes (cel·les blau fosc)
    const wing = new THREE.Group();
    for (let k = 0; k < 3; k++) {
      const p = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 1.9), M.solar);
      p.position.x = 3.9 + k * 3.3;
      wing.add(p);
    }
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.4, 8), M.alu);
    boom.rotation.z = Math.PI / 2;
    boom.position.x = 2.6;
    wing.add(boom);
    wing.position.set(0.3, 0.2, -1.2);
    wing.rotation.x = 1.05;
    // Cargols de la placa
    const bolt = new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12);
    for (const [x, y] of [[-1.45, 0.78], [1.45, 0.78], [-1.45, -0.78], [1.45, -0.78]]) {
      const b = new THREE.Mesh(bolt, M.steel);
      b.rotation.x = Math.PI / 2;
      b.position.set(x, y, 0.02);
      group.add(b);
    }
    group.add(plate, vault, rail, rail2, wing);
    return {
      group,
      panel: () => new THREE.PlaneGeometry(2.85, 1.6),
      panelAt: (m) => {
        m.position.z = 0.012;
        group.add(m);
      },
      aspect: 2.85 / 1.6,
      look: { style: 'engrave', ink: '#e9e7e1', kick: '#bfe6ff', sub: '#d4d6d8', emissive: 0.32 },
      tick(st, t) {
        wing.rotation.x = 1.05 + Math.sin(t * 0.3) * 0.01;
      },
      layout: { rotY: 0.32, rotX: -0.06 },
    };
  },

  // Cassini: badia d'electrònica amb manta daurada, placa d'alumini i l'antena blanca
  cassini(M) {
    const group = new THREE.Group();
    const bay = new THREE.Mesh(new THREE.BoxGeometry(3.9, 2.6, 1.4), M.goldMLI);
    bay.position.set(0.1, -0.05, -0.74);
    const placard = new THREE.Mesh(roundedPlate(3.25, 1.85, 0.06, 0.025), M.alu);
    // Antena d'alt guany (4 m): sobre el cos, amb la boca cap amunt; se'n veu el dors amb les costelles
    const HR = 2.7, HF = 2.0;
    const dish = new THREE.Group();
    const shell = new THREE.Mesh(dishGeometry(HR, HF, 72), M.offWhite.clone());
    shell.material.side = THREE.DoubleSide;
    dish.add(shell);
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      const pts = [];
      for (let i = 1; i <= 12; i++) {
        const r = (HR * i) / 12;
        pts.push(new THREE.Vector3(Math.cos(a) * r, (r * r) / (4 * HF) - 0.03, Math.sin(a) * r));
      }
      const rib = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.025, 4), M.darkAlu);
      dish.add(rib);
    }
    const rim = new THREE.Mesh(new THREE.TorusGeometry(HR, 0.04, 6, 72), M.darkAlu);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = (HR * HR) / (4 * HF);
    dish.add(rim);
    dish.position.set(0.9, 1.75, -1.2);
    dish.rotation.x = 0.12;
    const feed = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 1.4, 8), M.darkAlu);
    feed.position.set(0.9, 2.5, -1.2);
    // Tres RTG: cilindres foscos amb aletes
    const rtgs = new THREE.Group();
    for (let k = 0; k < 2; k++) {
      const r = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.8, 12), M.darkAlu);
      r.rotation.z = Math.PI / 2 + 0.35;
      r.position.set(-2.9 - k * 0.2, -1.25 - k * 0.55, -1.2);
      rtgs.add(r);
    }
    // Cinta vermella «REMOVE BEFORE FLIGHT» (existeix en el maquinari real)
    const tagC = canvas(128, 1024);
    const tc = tagC.getContext('2d');
    tc.fillStyle = '#c8102e';
    tc.fillRect(0, 0, 128, 1024);
    tc.save();
    tc.translate(64, 512);
    tc.rotate(Math.PI / 2);
    tc.fillStyle = '#fff';
    setFont(tc, 800, 58, 'Archivo', { stretch: 'expanded', spacing: '4px' });
    tc.textAlign = 'center';
    tc.textBaseline = 'middle';
    tc.fillText('REMOVE BEFORE FLIGHT', 0, 0);
    tc.restore();
    const tagMat = M.rbf.clone();
    tagMat.map = tex(tagC);
    tagMat.color.set('#ffffff');
    const tagGeo = new THREE.PlaneGeometry(0.17, 1.35, 1, 12);
    tagGeo.translate(0, -0.675, 0);
    const tag = new THREE.Mesh(tagGeo, tagMat);
    tag.position.set(1.52, 0.86, 0.06);
    const pos0 = tagGeo.attributes.position.array.slice();
    group.add(bay, placard, dish, feed, rtgs, tag);
    return {
      group,
      panel: () => new THREE.PlaneGeometry(3.0, 1.66),
      panelAt: (m) => {
        m.position.z = 0.01;
        group.add(m);
      },
      aspect: 3.0 / 1.66,
      look: { style: 'paint', ink: '#14171b', kick: '#b00d27', sub: '#2c3138', emissive: 0 },
      tick(st, t) {
        const p = tagGeo.attributes.position.array;
        for (let i = 0; i < p.length; i += 3) {
          const y = pos0[i + 1];
          const k = -y / 1.35;
          p[i + 2] = pos0[i + 2] + Math.sin(t * 1.7 + k * 3) * 0.09 * k * k + 0.05 * k;
          p[i] = pos0[i] + Math.sin(t * 1.1 + k * 2) * 0.03 * k;
        }
        tagGeo.attributes.position.needsUpdate = true;
      },
      layout: { rotY: 0.3, rotX: -0.05 },
    };
  },

  // Paracaigudes de la sonda Huygens baixant per la boira de Tità
  chute(M) {
    const group = new THREE.Group();
    const R = 3.2;
    const dome = new THREE.Mesh(spherePatch(R, -1.05, 1.05, 0.0, 1.0, 64, 24), M.chute);
    const back = new THREE.Mesh(spherePatch(R * 0.995, Math.PI - 1.05, Math.PI + 1.05, 0.0, 1.0, 32, 12), M.chute);
    const canopy = new THREE.Group();
    const label = new THREE.Mesh(spherePatch(R + 0.006, -0.68, 0.68, 0.09, 0.62, 48, 24), M.labelCloth);
    canopy.add(dome, back, label);
    canopy.position.y = -0.4;
    // Cordes fins a la sonda
    const probe = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.5, 0.36, 24), M.goldMLI);
    const top = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.25, 24), M.silverMLI);
    top.position.y = 0.3;
    probe.add(body, top);
    probe.position.set(0, -5.4, 0.2);
    const lines = [];
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2;
      lines.push(new THREE.Vector3(Math.sin(a) * R * 0.99, -0.4 + 0.02, Math.cos(a) * R * 0.99), new THREE.Vector3(Math.sin(a) * 0.3, -5.0, Math.cos(a) * 0.3 + 0.2));
    }
    const ropes = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(lines), M.line);
    const inner = new THREE.Group();
    inner.add(canopy, probe, ropes);
    inner.position.set(0, 0.35, -R);
    group.add(inner);
    group.rotation.x = 0.42;
    return {
      group,
      panel: () => spherePatch(R + 0.012, -0.62, 0.62, 0.12, 0.58, 48, 24),
      panelAt: (m) => {
        canopy.add(m);
      },
      aspect: (1.24 * R) / (0.46 * R),
      look: { style: 'paint', ink: '#161310', kick: '#7a2c06', sub: '#2a2420', emissive: 0.04 },
      tick(st, t) {
        group.rotation.z = Math.sin(t * 0.5) * 0.04;
        group.rotation.x = 0.42 + Math.sin(t * 0.37) * 0.03;
        canopy.scale.set(1 + Math.sin(t * 2.1) * 0.006, 1, 1 + Math.sin(t * 2.1) * 0.006);
      },
      layout: { rotY: 0.14, scale: 0.85 },
    };
  },

  // Tub de buit d'un braç de LIGO (acer inoxidable, amb anells de reforç)
  tube(M) {
    const group = new THREE.Group();
    const R = 0.95;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(R, R, 16, 64, 1, true), M.steel);
    tube.rotation.z = Math.PI / 2;
    const ringGeo = new THREE.TorusGeometry(R + 0.02, 0.035, 8, 64);
    for (let k = -7; k <= 7; k++) {
      if (k === 0 || k === 1 || k === -1) continue;
      const ring = new THREE.Mesh(ringGeo, M.steel);
      ring.rotation.y = Math.PI / 2;
      ring.position.x = k * 1.15;
      group.add(ring);
    }
    // Suports de formigó
    // Suports: bressol d'acer sobre un dau de formigó
    const saddle = new THREE.Group();
    const cradle = new THREE.Mesh(new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.32, 48, 1, true, Math.PI * 0.62, Math.PI * 0.76), M.darkAlu);
    cradle.rotation.z = Math.PI / 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.9, 1.1), M.darkAlu);
    post.position.y = -R - 0.4;
    const pad = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 1.7), M.concrete);
    pad.position.y = -R - 1.05;
    saddle.add(cradle, post, pad);
    const base = saddle;
    base.position.set(-3.6, 0, 0);
    const base2 = saddle.clone();
    base2.position.x = 3.6;
    const label = new THREE.Mesh(curvedPanel(R + 0.003, 3.8, -0.7, 0.7), M.labelPaint);
    group.add(tube, base, base2, label);
    return {
      group,
      panel: () => curvedPanel(R + 0.005, 3.5, -0.62, 0.62),
      panelAt: (m) => {
        group.add(m);
      },
      aspect: 3.5 / (R * 1.24),
      look: { style: 'paint', ink: '#0b0c0f', kick: '#3d22b0', sub: '#1d2026', emissive: 0 },
      tick(st, t) {
        group.rotation.x = Math.sin(t * 0.25) * 0.01;
      },
      layout: { rotY: 0.16, rotX: 0.08 },
    };
  },

  // Antena de l'EHT (tipus ALMA, 12 m): plat parabòlic de panells, quadrípode amb el
  // subreflector, muntura de forquilla i la cabina del receptor, on va el text
  dish(M) {
    const group = new THREE.Group();
    // Panells del plat: anells i radis sobre blanc trencat (UV del torn: u = angle, v = radi)
    const pc = canvas(1024, 512);
    const g2 = pc.getContext('2d');
    g2.fillStyle = '#c9c7c1';
    g2.fillRect(0, 0, 1024, 512);
    for (let k = 0; k < 900; k++) {
      g2.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${0.015 + Math.random() * 0.03})`;
      g2.fillRect(Math.random() * 1024, Math.random() * 512, 30 + Math.random() * 60, 18 + Math.random() * 30);
    }
    g2.strokeStyle = 'rgba(40,40,44,0.55)';
    g2.lineWidth = 2;
    const rings = [0.18, 0.34, 0.5, 0.66, 0.82];
    for (const r of rings) { g2.beginPath(); g2.moveTo(0, r * 512); g2.lineTo(1024, r * 512); g2.stroke(); }
    for (let k = 0; k < 48; k++) {
      const x = (k / 48) * 1024;
      const from = k % 2 ? 0.34 : 0.18;
      g2.beginPath(); g2.moveTo(x, from * 512); g2.lineTo(x, 512); g2.stroke();
    }
    const panelTex = tex(pc);
    const dishMat = new THREE.MeshStandardMaterial({ map: panelTex, metalness: 0.15, roughness: 0.42, side: THREE.DoubleSide });

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.1, 1.8), M.whitePaint);
    cabin.position.z = -0.9;
    // Muntura: base d'azimut, pedestal i forquilla
    const pedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.3, 2.6, 40), M.whitePaint);
    pedestal.position.set(0, -2.35, -1.0);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.8, 0.25, 40), M.offWhite);
    base.position.set(0, -3.6, -1.0);
    const yokeGeo = new THREE.BoxGeometry(0.34, 3.0, 1.1);
    yokeGeo.translate(0, 1.5, 0);
    const yokeL = new THREE.Mesh(yokeGeo, M.whitePaint);
    const yokeR = yokeL.clone();
    yokeL.position.set(-2.0, 0.9, -1.0);
    yokeR.position.set(2.0, 0.9, -1.0);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 4.4, 24), M.darkAlu);
    hub.rotation.z = Math.PI / 2;
    hub.position.set(0, 3.7, -1.0);
    // Plat: pivota sobre l'eix d'elevació, apuntant amunt i cap a la càmera
    const elev = new THREE.Group();
    elev.position.set(0, 3.7, -1.0);
    const R = 3.4, F = 2.4;
    const dish = new THREE.Mesh(dishGeometry(R, F, 96), dishMat);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.4, 0.9, 24), M.offWhite);
    back.position.y = -0.35;
    const rimY = (R * R) / (4 * F);
    const legs = new THREE.Group();
    const focus = new THREE.Vector3(0, F * 0.86, 0);
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const foot = new THREE.Vector3(Math.cos(a) * R * 0.62, (R * 0.62) ** 2 / (4 * F), Math.sin(a) * R * 0.62);
      const len = foot.distanceTo(focus);
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, len, 6), M.offWhite);
      leg.position.copy(foot).add(focus).multiplyScalar(0.5);
      leg.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), focus.clone().sub(foot).normalize());
      legs.add(leg);
    }
    const sub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 0.16, 24), M.whitePaint);
    sub.position.copy(focus);
    elev.add(dish, back, legs, sub);
    elev.rotation.x = 0.5;
    group.add(cabin, pedestal, base, yokeL, yokeR, hub, elev);
    void rimY;
    return {
      group,
      panel: () => new THREE.PlaneGeometry(3.3, 1.86),
      panelAt: (m) => {
        m.position.z = 0.005;
        group.add(m);
      },
      aspect: 3.3 / 1.86,
      look: { style: 'paint', ink: '#0e1c33', kick: '#b0530c', sub: '#23324a', emissive: 0 },
      tick(st, t) {
        // seguiment sideri: l'antena gira lentíssimament
        elev.rotation.x = 0.5 + Math.sin(t * 0.06) * 0.03;
        group.rotation.y = Math.sin(t * 0.05) * 0.04;
      },
      layout: { rotY: 0.34, rotX: 0.34, scale: 0.9 },
    };
  },

  // CHIME: reflector semicilíndric de malla vist des d'un extrem; el text va a la
  // placa d'acer del bastidor i arriba «dispersat», com un FRB.
  chime(M) {
    const group = new THREE.Group();
    const r = 2.3;
    const trough = new THREE.Mesh(curvedPanel(r, 16, Math.PI * 1.5 - 0.95, Math.PI * 1.5 + 0.95, 64, 24), M.mesh);
    trough.rotation.y = Math.PI / 2;
    trough.position.set(0, 0.35, -8.4);
    const feed = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 16), M.darkAlu);
    feed.position.set(0, 0.35 - r * 0.5, -8.4);
    const masts = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, r * 0.55, 6), M.darkAlu);
      m.position.set(0, 0.35 - r * 0.78, -2 - k * 4);
      masts.add(m);
    }
    const frame = new THREE.Mesh(roundedPlate(3.5, 1.95, 0.04, 0.05), M.darkAlu);
    frame.position.set(0, 0, 0);
    group.add(trough, feed, masts, frame);
    return {
      group,
      panel: () => new THREE.PlaneGeometry(3.25, 1.8),
      panelAt: (m) => {
        m.position.z = 0.03;
        group.add(m);
      },
      aspect: 3.25 / 1.8,
      look: { style: 'light', ink: '#ffe9ee', kick: '#ff7a8c', sub: '#f0c9d0', emissive: 0.85, mode: 1, glow: '#ff3355' },
      tick(st, t) {
        feed.position.y = 0.35 - r * 0.5 + Math.sin(t * 0.4) * 0.005;
      },
      layout: { rotX: 0.08, rotY: 0.32 },
    };
  },

  // JWST: les capes del para-sol (Kapton recobert) amb els miralls daurats al darrere
  jwst(M) {
    const group = new THREE.Group();
    const kite = new THREE.Shape();
    kite.moveTo(-5.2, 0);
    kite.lineTo(0, 2.3);
    kite.lineTo(5.2, 0);
    kite.lineTo(0, -2.3);
    kite.closePath();
    const kg = new THREE.ShapeGeometry(kite);
    for (let k = 0; k < 5; k++) {
      const layer = new THREE.Mesh(kg, M.kapton);
      layer.position.z = -k * 0.16;
      layer.scale.setScalar(1 - k * 0.025);
      group.add(layer);
    }
    const mirrors = new THREE.Group();
    const hex = new THREE.CylinderGeometry(0.62, 0.62, 0.06, 6);
    const goldMirror = new THREE.MeshStandardMaterial({ color: '#e0b04a', metalness: 1, roughness: 0.12 });
    const cells = [[0, 0], [1, 0], [-1, 0], [0.5, 0.866], [-0.5, 0.866], [0.5, -0.866], [-0.5, -0.866], [1.5, 0.866], [-1.5, 0.866], [1.5, -0.866], [-1.5, -0.866], [0, 1.732], [0, -1.732], [1, 1.732], [-1, 1.732], [1, -1.732], [-1, -1.732], [2, 0]];
    for (const [cx, cy] of cells) {
      if (cx === 0 && cy === 0) continue; // forat central
      const h = new THREE.Mesh(hex, goldMirror);
      h.rotation.x = Math.PI / 2;
      h.position.set(cx * 1.09, cy * 1.09, 0);
      mirrors.add(h);
    }
    mirrors.position.set(3.4, 3.3, -3.2);
    mirrors.rotation.x = 0.35;
    mirrors.scale.setScalar(0.85);
    group.add(mirrors);
    group.rotation.x = -0.95;
    return {
      group,
      panel: () => new THREE.PlaneGeometry(3.3, 1.86),
      panelAt: (m) => {
        m.position.z = 0.015;
        m.rotation.x = 0;
        group.add(m);
      },
      aspect: 3.3 / 1.86,
      look: { style: 'light', ink: '#fff4ee', kick: '#ff8d7a', sub: '#ecdfe6', emissive: 0.9, glow: '#ff4a3a' },
      tick(st, t) {
        group.rotation.z = Math.sin(t * 0.1) * 0.01;
      },
      layout: { rotX: 0.95 - 0.18, rotY: 0.22 },
    };
  },

  // Voyager 1 i el Disc d'Or (tapa d'alumini daurada, amb text gravat)
  record(M) {
    const group = new THREE.Group();
    const bus = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.9, 10), M.blackMLI);
    bus.rotation.x = Math.PI / 2;
    bus.position.z = -0.55;
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.55, 0.05, 96), [M.gold, M.gold, M.gold]);
    disc.rotation.x = Math.PI / 2;
    disc.position.z = -0.05;
    // la cara frontal amb el mapa de solcs
    const face = new THREE.Mesh(new THREE.CircleGeometry(1.55, 96), M.gold);
    face.position.z = -0.02;
    const hga = new THREE.Mesh(dishGeometry(3.7, 1.6), M.offWhite.clone());
    hga.material.side = THREE.DoubleSide;
    hga.rotation.x = -Math.PI / 2;
    hga.position.set(0, 0, -2.6);
    const boom = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 6, 6), M.alu);
    boom.rotation.z = 0.9;
    boom.position.set(-3.2, 1.4, -0.9);
    group.add(bus, disc, face, hga, boom);
    return {
      group,
      panel: () => new THREE.CircleGeometry(1.5, 96),
      panelAt: (m) => {
        m.position.z = 0.0;
        group.add(m);
      },
      aspect: 1,
      look: { style: 'engrave', ink: '#fff2c8', kick: '#fff2c8', sub: '#f5e2ad', emissive: 0.35, align: 'center', pad: 0.17 },
      tick(st, t) {
        group.rotation.z = Math.sin(t * 0.07) * 0.05;
      },
      layout: { rotY: 0.22 },
    };
  },
};

// ── Material del text, amb l'escombrat de gravat/dispersió ──
function textMaterial(texture, look, state) {
  const m = new THREE.MeshStandardMaterial({
    map: texture,
    transparent: true,
    depthWrite: false,
    metalness: look.style === 'engrave' ? 0.85 : 0.0,
    roughness: look.style === 'engrave' ? 0.32 : 0.7,
    emissive: new THREE.Color('#ffffff'),
    emissiveMap: texture,
    emissiveIntensity: look.emissive ?? 0.08,
    envMapIntensity: look.style === 'paint' ? 0.15 : 1,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    side: THREE.DoubleSide,
  });
  const u = {
    uReveal: { value: 0 },
    uMode: { value: look.mode ?? 0 },
    uGlow: { value: new THREE.Color(look.glow || (look.style === 'engrave' ? '#ffd39a' : '#ffffff')) },
  };
  state.u = u;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.fragmentShader =
      'uniform float uReveal; uniform float uMode; uniform vec3 uGlow;\nfloat rBand = 0.0;\n' +
      sh.fragmentShader
        .replace(
          '#include <map_fragment>',
          /* glsl */ `#include <map_fragment>
          {
            vec2 ruv = vMapUv;
            float rx;
            if (uMode < 0.5) {
              rx = ruv.x * 0.88 + (1.0 - ruv.y) * 0.12;
            } else {
              // Dispersió d'un FRB: les freqüències baixes (a baix) arriben més tard, ∝ 1/ν²
              float f = mix(0.42, 1.0, ruv.y);
              rx = ((1.0 / (f * f)) - 1.0) / (1.0 / (0.42 * 0.42) - 1.0) * 0.82 + ruv.x * 0.18;
            }
            float edge = uReveal * 1.12 - 0.04;
            float mask = 1.0 - smoothstep(edge - 0.025, edge, rx);
            rBand = exp(-pow((rx - edge + 0.014) / 0.016, 2.0)) * step(0.002, uReveal) * step(uReveal, 0.995);
            diffuseColor.a *= mask;
          }`,
        )
        .replace(
          '#include <emissivemap_fragment>',
          /* glsl */ `#include <emissivemap_fragment>
          totalEmissiveRadiance += uGlow * rBand * texture2D(map, vMapUv).a * 5.0;`,
        );
  };
  return m;
}

// ── Sistema ─────────────────────────────────────────────────
// Ancoratge a pantalla (fracció de la meitat d'amplada/alçada)
function anchorOf(pos) {
  if (pos === 'tl') return [-0.5, 0.33];
  if (pos === 'c') return [0, 0];
  if (pos === 'br') return [0.5, -0.33];
  return [-0.47, -0.33];
}

export function createCarriers(engine, BEATS) {
  const scene = engine.scene;
  const pmrem = new THREE.PMREMGenerator(engine.renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = env; // només afecta materials estàndard: els portadors
  if ('environmentIntensity' in scene) scene.environmentIntensity = 0.3;

  const root = new THREE.Group();
  root.name = 'carriers';
  scene.add(root);
  // Llum de càmera: el Sol ve de dalt a l'esquerra
  const key = new THREE.DirectionalLight('#ffffff', 1.5);
  key.position.set(-4, 5, 6);
  key.target.position.set(0, 0, -D);
  const rimL = new THREE.DirectionalLight('#9fc4ff', 0.45);
  rimL.position.set(6, -2, -4);
  rimL.target.position.set(0, 0, -D);
  const amb = new THREE.AmbientLight('#ffffff', 0.05);
  root.add(key, key.target, rimL, rimL.target, amb);

  const M = makeMaterials();

  // Trams: beats consecutius amb el mateix portador comparteixen el model
  const runs = [];
  const byBeat = new Map();
  BEATS.forEach((b, i) => {
    if (!b.carrier) return;
    let run = runs[runs.length - 1];
    if (!run || run.type !== b.carrier || run.last !== i - 1) {
      const built = BUILDERS[b.carrier](M);
      const holder = new THREE.Group();
      holder.add(built.group);
      holder.visible = false;
      root.add(holder);
      const a0 = anchorOf(b.pos || 'bl');
      // Mida i centre del cartell dins del model: serveix per enquadrar-lo igual a qualsevol nau
      const probe = new THREE.Mesh(built.panel());
      built.panelAt(probe);
      root.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(probe);
      probe.parent.remove(probe);
      probe.geometry.dispose();
      const fit = { c: box.getCenter(new THREE.Vector3()), size: box.getSize(new THREE.Vector3()) };
      run = { type: b.carrier, first: i, last: i, built, holder, fit, state: { show: 0, open: 0, burn: 0, zoom: 1, ax: a0[0], ay: a0[1] }, pos: b.pos || 'bl', beats: [] };
      runs.push(run);
    }
    run.last = i;
    run.beats.push(i);
    const hasText = b.big || b.kicker || b.small;
    let decal = null;
    if (hasText) {
      const look = { ...run.built.look };
      if (b.carrierLook) Object.assign(look, b.carrierLook);
      const w = engine.lowQuality ? 1024 : 1536;
      const c = canvas(w, Math.round(w / run.built.aspect));
      drawText(c, b, look);
      const t = tex(c);
      const st = { reveal: 0 };
      const mat = textMaterial(t, look, st);
      const mesh = new THREE.Mesh(run.built.panel(), mat);
      mesh.renderOrder = 2;
      mesh.visible = false;
      run.built.panelAt(mesh);
      decal = { mesh, state: st };
    }
    byBeat.set(b.id, { run, decal, pos: b.pos || run.pos });
  });

  const tmpV = new THREE.Vector3();
  const e = new THREE.Euler();
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function update(t, dt, camera) {
    root.position.copy(camera.position);
    root.quaternion.copy(camera.quaternion);
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * D;
    const halfW = halfH * camera.aspect;
    for (const run of runs) {
      const s = run.state.show;
      const vis = s > 0.001 && s < 1.999;
      run.holder.visible = vis;
      if (!vis) continue;
      const L = run.built.layout || {};
      // Posició a pantalla segons el beat actual (bl = baix esquerra, tl = dalt esquerra, c = centre)
      const ax = run.state.ax, ay = run.state.ay;
      const centred = Math.abs(ax) < 0.05 && Math.abs(ay) < 0.05;
      const tx = ((L.x ?? 0) + ax) * halfW;
      const ty = ((L.y ?? 0) + ay) * halfH;
      // entrada (0→1) des de l'esquerra i sortida (1→2) cap a l'esquerra, com si la càmera hi passés pel costat
      let off = 0, spin = 0;
      if (s < 1) {
        const k = 1 - ease(s);
        off = -k * halfW * 2.2;
        spin = k * 0.7;
      } else if (s > 1) {
        const k = Math.pow(s - 1, 2);
        off = -k * halfW * 2.4;
        spin = -k * 0.5;
      }
      // El cartell (no la nau) ocupa una amplada fixa de pantalla: ~44 % (o ~60 % centrat)
      const wantW = halfW * (centred ? 1.2 : 0.84) * (L.scale ?? 1);
      const wantH = halfH * (centred ? 0.9 : 0.72) * (L.scale ?? 1);
      const sc = Math.min(wantW / Math.max(run.fit.size.x, 1e-3), wantH / Math.max(run.fit.size.y, 1e-3)) * run.state.zoom;
      e.set((L.rotX ?? 0) + Math.sin(t * 0.21 + run.first) * 0.015, (L.rotY ?? 0.25) + spin + Math.sin(t * 0.17) * 0.02, 0);
      run.holder.quaternion.setFromEuler(e);
      run.holder.scale.setScalar(sc);
      tmpV.copy(run.fit.c).applyQuaternion(run.holder.quaternion).multiplyScalar(sc);
      run.holder.position.set(tx + off - tmpV.x, ty + Math.sin(t * 0.31 + run.first) * 0.02 * halfH - tmpV.y, -D - tmpV.z);
      run.built.tick?.(run.state, t);
    }
    for (const { decal } of byBeat.values()) {
      if (!decal) continue;
      const r = decal.state.reveal;
      decal.mesh.visible = r > 0.001;
      decal.state.u.uReveal.value = r;
    }
  }

  // Programa entrades, sortides i gravats al timeline mestre (tot fromTo: es pot rebobinar)
  function schedule(tl, { i, b, start, dur, textAt }) {
    const cur = byBeat.get(b.id);
    const prevB = i > 0 ? BEATS[i - 1] : null;
    const pv = prevB ? byBeat.get(prevB.id) : null;
    if (i === 0) {
      if (cur) cur.run.state.show = 1;
      return;
    }
    if (pv?.decal) {
      tl.fromTo(pv.decal.state, { reveal: 1 }, { reveal: 0, duration: Math.min(0.6, dur * 0.2), ease: 'power2.in', immediateRender: false }, start);
    }
    const sameRun = pv && cur && pv.run === cur.run;
    if (pv && !sameRun) {
      tl.fromTo(pv.run.state, { show: 1 }, { show: 2, duration: Math.min(dur * 0.45, 1.8), ease: 'power2.in', immediateRender: false }, start + 0.05);
    }
    if (cur) {
      const [ax, ay] = anchorOf(cur.pos);
      if (!sameRun) {
        const at = Math.max(start + dur * 0.3, textAt - 1.5);
        tl.fromTo(cur.run.state, { show: 0, ax, ay }, { show: 1, ax, ay, duration: Math.min(dur * 0.6, 2.6), ease: 'power2.out', immediateRender: false }, at);
      } else {
        const [px, py] = anchorOf(pv.pos);
        if (px !== ax || py !== ay) {
          tl.fromTo(cur.run.state, { ax: px, ay: py }, { ax, ay, duration: Math.min(dur * 0.6, 1.8), ease: 'power2.inOut', immediateRender: false }, start + dur * 0.15);
        }
      }
      if (b.id === 'credits') {
        tl.fromTo(cur.run.state, { open: 0 }, { open: 1, duration: dur * 0.95, ease: 'power2.inOut', immediateRender: false }, start);
      }
      if (cur.decal) {
        tl.fromTo(cur.decal.state, { reveal: 0 }, { reveal: 1, duration: 1.7, ease: 'power1.inOut', immediateRender: false }, textAt);
      }
    }
  }

  // Tint de la llum segons el capítol (fred → càlid → vermell)
  function setLight(col) {
    key.color.copy(col).lerp(new THREE.Color('#ffffff'), 0.65);
  }

  return { runs, byBeat, update, setLight, schedule, root };
}
