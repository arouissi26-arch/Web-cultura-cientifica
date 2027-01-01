// ─────────────────────────────────────────────────────────────
//  Matemàtiques segures per a tots els shaders.
//
//  pow() d'un nombre negatiu, normalize() d'un vector nul o acos() d'un 1,0000001 no tenen resultat definit: unes targetes
//  hi posen zero i d'altres un «no és un número» (NaN). Passa a les vores de les formes, en un píxel o dos, però el filtre
//  de claror escampa aquell píxel i la pantalla queda negra a blocs (va passar al púlsar, en un ordinador real).
//  Aquí es canvien per versions que sempre donen un número. Amb valors normals, el resultat és el mateix.
//  Es comprova amb scripts/valors.cjs, que imita la pitjor targeta.
// ─────────────────────────────────────────────────────────────
const T = ['float', 'vec2', 'vec3', 'vec4'];
const FUNCIONS = {
  // Elevar al quadrat ha de valer també amb negatius: és com s'escriuen les línies fines, exp(-pow(distància, 2.0))
  pow: T.map((t) => `${t} sPow(${t} x, ${t} y){ return ${t === 'float' ? 'y == 2.0 ? x * x : ' : ''}pow(max(x, ${t}(1e-20)), y); }`),
  sqrt: T.map((t) => `${t} sSqrt(${t} x){ return sqrt(max(x, ${t}(0.0))); }`),
  log: T.map((t) => `${t} sLog(${t} x){ return log(max(x, ${t}(1e-20))); }`),
  log2: T.map((t) => `${t} sLog2(${t} x){ return log2(max(x, ${t}(1e-20))); }`),
  acos: T.map((t) => `${t} sAcos(${t} x){ return acos(clamp(x, ${t}(-1.0), ${t}(1.0))); }`),
  asin: T.map((t) => `${t} sAsin(${t} x){ return asin(clamp(x, ${t}(-1.0), ${t}(1.0))); }`),
  normalize: T.slice(1).map((t) => `${t} sNormalize(${t} x){ return x * inversesqrt(max(dot(x, x), 1e-30)); }`),
};
const nom = (f) => 's' + f[0].toUpperCase() + f.slice(1);

export function shaderSegur(codi) {
  const cal = new Set();
  const net = codi.replace(/\b(pow|sqrt|log2|log|acos|asin|normalize)(\s*\()/g, (_, f, p) => (cal.add(f), nom(f) + p));
  return cal.size ? [...cal].flatMap((f) => FUNCIONS[f]).join('\n') + '\n' + net : codi;
}

export function materialsSegurs(arrel) {
  const vistos = new Set();
  arrel.traverse((o) => {
    for (const m of [].concat(o.material || [])) {
      if (vistos.has(m) || !m.isShaderMaterial) continue;
      vistos.add(m);
      m.vertexShader = shaderSegur(m.vertexShader);
      m.fragmentShader = shaderSegur(m.fragmentShader);
      m.needsUpdate = true;
    }
  });
}

// Segona barrera, als filtres d'imatge: un píxel sense valor queda negre i no s'escampa.
// Es miren els bits perquè isnan() pot desaparèixer quan el controlador optimitza.
export const NET = /* glsl */ `
vec3 valorNet(vec3 c){
  uvec3 e = floatBitsToUint(c) & uvec3(0x7f800000u);
  return any(equal(e, uvec3(0x7f800000u))) ? vec3(0.0) : clamp(c, 0.0, 200.0); // cap escena passa de 140
}
`;
