// Quanta memòria gràfica ocupen les textures, els models i els buffers de pantalla (estimació: amplada × alçada × bytes)
const BYTES = (t) => { const f = t.type === 1016 ? 2 : t.type === 1015 ? 4 : 1; const c = t.format === 1028 ? 1 : t.format === 1030 ? 2 : 4; return f * c; }; // half, float · R, RG, RGBA
export function memoria(engine, scene) {
  const tex = new Map(), geo = new Map();
  const mira = (v) => {
    if (!v) return;
    if (v.isTexture) { const im = v.image || {}; const w = im.width || im.videoWidth || 0, h = im.height || im.videoHeight || 0; tex.set(v.source?.uuid || v.uuid, w * h * (v.isCompressedTexture ? 1 : BYTES(v)) * (v.generateMipmaps ? 1.34 : 1)); } else if (Array.isArray(v)) v.forEach(mira);
  };
  scene.traverse((o) => {
    if (o.geometry && !geo.has(o.geometry.uuid)) { let b = o.geometry.index?.array.byteLength || 0; for (const a of Object.values(o.geometry.attributes)) b += a.array?.byteLength || a.data?.array.byteLength || 0; geo.set(o.geometry.uuid, b); }
    for (const m of [o.material].flat()) if (m) { for (const k in m) if (m[k]?.isTexture) mira(m[k]); for (const u of Object.values(m.uniforms || {})) mira(u?.value); }
  });
  const s = (m) => [...m.values()].reduce((a, b) => a + b, 0) / 1048576;
  return { textures: s(tex), models: s(geo), nTex: tex.size };
}

// Allibera de la targeta gràfica les textures dels capítols que queden lluny i les torna a pujar, d'una en una i amb
// la pantalla en repòs, abans que facin falta. (Els fitxers continuen a la memòria normal: tornar enrere sempre funciona.)
export function createReciclatge({ renderer, scenes, ranges, tot }) {
  const de = {};
  const texturesDe = (g) => {
    const s = new Set(), mira = (v) => { if (v?.isTexture && !v.isRenderTargetTexture && v.image) s.add(v); else if (Array.isArray(v)) v.forEach(mira); };
    g.traverse((o) => { for (const m of [o.material].flat()) if (m) { for (const k in m) mira(m[k]); for (const u of Object.values(m.uniforms || {})) mira(u?.value); } });
    return s;
  };
  const fora = new Set();
  let cua = [], n = 0;
  return {
    fora,
    beat(i) {
      const cal = new Set(), lluny = new Set();
      for (const k in scenes) {
        de[k] ||= texturesDe(scenes[k].group);
        const r = ranges[k] || [0, 1e9], a = i >= tot || (i + 7 >= r[0] && i - 2 <= r[1]);
        for (const t of de[k]) (a ? cal : lluny).add(t);
      }
      for (const t of lluny) if (!cal.has(t) && !fora.has(t)) { t.dispose(); fora.add(t); }
      cua = [...fora].filter((t) => cal.has(t));
    },
    // Un cop per fotograma, en repòs
    pas() {
      if (!cua.length || n++ % 3) return;
      const t = cua.shift();
      try { renderer.initTexture(t); } catch { /* es pujarà quan es faci servir */ }
      fora.delete(t);
    },
  };
}
