// ─────────────────────────────────────────────────────────────
//  Detecció de la gama de l'ordinador (durant el preloader).
//  'alta' · 'mitja' · 'baixa' · 'segur' (sense 3D: imatges fixes)
//
//  1. Si la URL ho força: ?gamma=alta|mitja|baixa, ?low (= baixa), ?safe (= segur).
//  2. Sense WebGL 2 → segur.
//  3. Render per programari (SwiftShader, llvmpipe…) → baixa.
//  4. Micro-prova: un shader de pantalla completa a 960×540 durant uns 250 ms.
//     Els llindars són estimacions prudents (no s'han pogut calibrar amb
//     portàtils reals): si dubta, tria la gama inferior.
// ─────────────────────────────────────────────────────────────
export const TIERS = {
  alta: { label: 'alta', aa: 'msaa', maxRatio: 2, mpx: 3.7, low: false, dof: true, grain: true, chroma: 1, bloomLevels: 7, fpsCap: 0 },
  mitja: { label: 'mitjana', aa: 'smaa', maxRatio: 1.25, mpx: 2.1, low: false, dof: true, grain: true, chroma: 1, bloomLevels: 6, fpsCap: 0 },
  baixa: { label: 'baixa', aa: 'fxaa', maxRatio: 1, mpx: 0.72, low: true, dof: false, grain: false, chroma: 0, bloomLevels: 3, fpsCap: 30 },
  segur: { label: 'mode segur', aa: 'fxaa', maxRatio: 1, mpx: 0.72, low: true, dof: false, grain: false, chroma: 0, bloomLevels: 3, fpsCap: 30, safe: true },
};

const VS = `#version 300 es
in vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
// Bucle semblant (en cost) al raymarching del forat negre
const FS = `#version 300 es
precision highp float; uniform float t; out vec4 o;
void main(){
  vec2 uv = gl_FragCoord.xy / vec2(960.0, 540.0);
  vec3 c = vec3(0.0); vec2 q = uv;
  for (int i = 0; i < 48; i++) { q = vec2(q.x*q.x - q.y*q.y, 2.0*q.x*q.y) * 0.9 + uv + 0.01*t; c += sin(vec3(q, length(q)) * 3.1) * 0.02; }
  o = vec4(c, 1.0);
}`;

export function detectTier(query) {
  const forced = query.get('gamma');
  if (forced && TIERS[forced]) return { tier: forced, reason: 'forçat per la URL' };
  if (query.has('safe')) return { tier: 'segur', reason: 'forçat per la URL' };
  if (query.has('low')) return { tier: 'baixa', reason: 'forçat per la URL' };

  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 540;
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', { antialias: false, depth: false, powerPreference: 'high-performance' });
  } catch {
    gl = null;
  }
  if (!gl) return { tier: 'segur', reason: 'sense WebGL 2' };

  let gpu = '';
  const dbg = gl.getExtension('WEBGL_debug_renderer_info');
  if (dbg) gpu = String(gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) || '');
  const software = /swiftshader|llvmpipe|software|basic render|softpipe/i.test(gpu);

  let ms = Infinity;
  try {
    const sh = (type, src) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error('link');
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const tl = gl.getUniformLocation(prog, 't');
    const px = new Uint8Array(4);
    const pass = (k) => {
      gl.uniform1f(tl, k);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); // força l'espera
    };
    pass(0); // escalfament (compilació)
    const times = [];
    const t0 = performance.now();
    for (let k = 1; k < 12 && performance.now() - t0 < 250; k++) {
      const a = performance.now();
      pass(k);
      times.push(performance.now() - a);
    }
    times.sort((x, y) => x - y);
    ms = times[Math.floor(times.length / 2)];
  } catch {
    ms = Infinity;
  }
  gl.getExtension('WEBGL_lose_context')?.loseContext();

  const cores = navigator.hardwareConcurrency || 4;
  let tier = ms < 4 ? 'alta' : ms < 14 ? 'mitja' : 'baixa';
  if (software) tier = 'baixa';
  if (tier === 'alta' && cores <= 2) tier = 'mitja';
  return { tier, reason: `${software ? 'render per programari · ' : ''}${ms === Infinity ? 'prova fallida' : `${ms.toFixed(1)} ms per passada`}`, gpu, ms };
}
