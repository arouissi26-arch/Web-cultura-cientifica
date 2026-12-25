import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import cassiniUrl from '../assets/models/cassini.glb?url';
import huygensUrl from '../assets/models/huygens.glb?url';
import voyagerUrl from '../assets/models/voyager.glb?url';
import webbUrl from '../assets/models/webb.glb?url';
import foilUrl from '../assets/models/foil-n.webp';

// ─────────────────────────────────────────────────────────────
//  Naus i aparells: models de la NASA (domini públic, scripts/models.mjs), materials físics i llum.
//
//  Llum: un sol Sol dur amb ombra pròpia i un farciment mínim (el planeta del costat, amb el seu color).
//  Hi ha sempre els mateixos dos llums a l'escena: encendre'n o apagar-ne obligaria a recompilar els
//  shaders a mig espectacle. Cada escena els col·loca amb llums.posa(...) mentre és activa.
// ─────────────────────────────────────────────────────────────
const URLS = { cassini: cassiniUrl, huygens: huygensUrl, voyager: voyagerUrl, webb: webbUrl };

export function createTaller(engine) {
  const { renderer, scene } = engine;
  const low = engine.lowQuality;

  // ── Llums ─────────────────────────────────────────────────
  const sol = new THREE.DirectionalLight(0xffffff, 0);
  const farcit = new THREE.DirectionalLight(0xffffff, 0);
  scene.add(sol, sol.target, farcit, farcit.target);
  renderer.shadowMap.enabled = !low;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  sol.castShadow = !low;
  sol.shadow.mapSize.set(2048, 2048);
  sol.shadow.bias = -0.0004;
  sol.shadow.normalBias = 0.012;
  let usat = false;
  const llums = {
    // centre i radi: zona amb ombres · dir: cap al Sol · fill: direcció, color i força del farciment
    posa(centre, radi, dir, { k = 5.5, color = 0xffffff, fill = null, fk = 0.25, fcolor = 0xffffff } = {}) {
      usat = true;
      sol.target.position.copy(centre);
      sol.position.copy(centre).addScaledVector(dir, radi * 4);
      sol.color.set(color);
      sol.intensity = k;
      const c = sol.shadow.camera;
      if (c.right !== radi) {
        c.left = c.bottom = -radi;
        c.right = c.top = radi;
        c.near = radi * 0.5;
        c.far = radi * 8;
        c.updateProjectionMatrix();
      }
      farcit.target.position.copy(centre);
      farcit.position.copy(centre).addScaledVector(fill || dir, radi * 4);
      farcit.color.set(fcolor);
      farcit.intensity = fk;
    },
    // Un cop per frame, abans de dibuixar: si ningú no ha demanat llum, tampoc no es calculen ombres
    frame() {
      renderer.shadowMap.autoUpdate = usat;
      if (!usat) sol.intensity = farcit.intensity = 0;
      usat = false;
    },
  };

  // ── Entorns: el que es reflecteix als metalls (cel negre, Sol i el planeta del costat) ──
  const pmrem = new THREE.PMREMGenerator(renderer);
  const entorns = {};
  function entorn(nom, { sun, cos = null, cosColor = 0xffffff, cosK = 0.6, cosR = 0.9, base = 0x05060a, sala = false }) {
    if (entorns[nom]) return entorns[nom];
    const s = new THREE.Scene();
    s.background = new THREE.Color(base);
    const bola = (dir, r, color, k) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
      m.position.copy(dir).multiplyScalar(5);
      s.add(m);
      return m;
    };
    if (sun) bola(sun, 0.42, 0xfff6e8, 60);
    if (cos) bola(cos, 5 * cosR, cosColor, cosK);
    if (sala) {
      // Sala neta: panells de llum al sostre i a un costat (LIGO, laboratori)
      for (const [x, y, z, w, h, k] of [[0, 4, 0, 5, 1.2, 7], [-4, 1.5, 2, 1, 3, 3], [4, 1, -2, 0.7, 3, 2]]) {
        const p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf4f8ff).multiplyScalar(k), side: THREE.DoubleSide }));
        p.position.set(x, y, z);
        p.lookAt(0, 0, 0);
        s.add(p);
      }
    }
    const rt = pmrem.fromScene(s, 0.012, 0.1, 30);
    s.traverse((o) => { o.geometry?.dispose(); o.material?.dispose(); });
    return (entorns[nom] = rt.texture);
  }

  // ── Materials ─────────────────────────────────────────────
  const foil = new THREE.TextureLoader().load(foilUrl);
  foil.wrapS = foil.wrapT = THREE.RepeatWrapping;
  foil.anisotropy = low ? 2 : 8;
  const foilX = (k) => {
    const t = foil.clone();
    t.repeat.set(k, k);
    return t;
  };
  // rugositat que canvia amb els plecs: el mateix mapa de relleu fa de variació (canal verd)
  const std = (o) => new THREE.MeshStandardMaterial(o);
  const mats = {
    // Manta tèrmica daurada (kapton aluminitzat): metall arrugat, brillant als plecs
    manta: ({ map = null, k = 1, color = 0xd8953a, relleu = 1.1 } = {}) =>
      std({ color: map ? 0xffffff : color, map, metalness: 0.92, roughness: 0.62, roughnessMap: foilX(k), normalMap: foilX(k), normalScale: new THREE.Vector2(relleu, relleu) }),
    mantaNegra: ({ k = 2 } = {}) => std({ color: 0x1c1b1e, metalness: 0.35, roughness: 0.75, normalMap: foilX(k), normalScale: new THREE.Vector2(0.9, 0.9) }),
    pinturaBlanca: ({ map = null } = {}) => std({ color: 0xf6f4ee, map, metalness: 0, roughness: 0.82 }),
    alumini: ({ color = 0xb9bdc2, r = 0.42 } = {}) => std({ color, metalness: 0.9, roughness: r }),
    negre: () => std({ color: 0x17171a, metalness: 0.2, roughness: 0.7 }),
    or: () => std({ color: 0xffb84a, metalness: 1, roughness: 0.09 }),
    mat: std,
    foilX,
  };

  // ── Models ────────────────────────────────────────────────
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const cache = new Map();
  // Les dades van dins del JS (data:): es descodifiquen a mà, sense cap petició (file:// no en deixa fer)
  function bytes(url) {
    const b = atob(url.slice(url.indexOf(',') + 1));
    const a = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a.buffer;
  }
  async function carrega(nom, refà) {
    if (cache.has(nom)) return cache.get(nom);
    const url = URLS[nom];
    const buf = url.startsWith('data:') ? bytes(url) : await (await fetch(url)).arrayBuffer();
    const { scene: g } = await loader.parseAsync(buf, '');
    g.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      o.frustumCulled = true;
      const vell = o.material;
      o.userData.nom = vell.name;
      const nou = refà(vell.name, vell, o);
      if (nou) o.material = nou;
    });
    cache.set(nom, g);
    return g;
  }
  const refet = new Map(); // un material per nom i model
  const un = (id, fn) => refet.get(id) || refet.set(id, fn()).get(id);

  const tex = (v) => {
    if (v.map) v.map.anisotropy = low ? 2 : 8;
    return v.map;
  };
  const api = {
    llums,
    entorn,
    mats,
    cassini: () => carrega('cassini', (n, v) => un('cas' + n, () =>
      n === 'foil_gold' ? mats.manta({ map: tex(v), k: 1.4 })
      : n === 'foil_gold_2' ? mats.manta({ k: 1 })
      : n === 'dish_AO' ? mats.pinturaBlanca({ map: tex(v) })
      : n === 'plastic_white' ? mats.pinturaBlanca()
      : n === 'black_krinkle' ? mats.mantaNegra({ k: 3 })
      : n === 'plastic_dark' ? mats.negre()
      : mats.alumini())),
    // Les tres antenes de ràdio (10 m de llarg, 3 cm de gruix) són més primes que un píxel i sortien a traços:
    // es dibuixen com a línies d'un píxel, que mai no es trenquen
    antenes(g) {
      if (g.userData.antenes) return g;
      g.traverse((o) => {
        if (!o.isMesh || g.userData.antenes) return;
        const p = o.geometry.attributes.position, ix = o.geometry.index, v = new THREE.Vector3();
        o.updateWorldMatrix(true, false);
        const lluny = (i) => v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld).length() > 7.9;
        const keep = [];
        let tret = 0;
        // (el braç del magnetòmetre també arriba lluny, però és de manta daurada, no d'alumini)
        if (o.material !== refet.get('casaluminum')) return;
        for (let i = 0; i < ix.count; i += 3) {
          const t = [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)];
          if (t.some(lluny)) tret++;
          else keep.push(...t);
        }
        if (tret) o.geometry.setIndex(keep);
        g.userData.antenes = true;
      });
      const l = [[0.07, -8.26, -7.47, 0.05, -0.34, -1.5], [-8.99, 3.27, -5.64, -0.47, 0.31, -1.72], [8.97, 3.38, -5.55, 0.46, 0.43, -1.61]].flat();
      const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(l, 3));
      g.add(new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9a9da0, transparent: true, opacity: 0.8 })));
      return g;
    },
    huygens: () => carrega('huygens', (n) => un('huy' + n, () => (n === 'foil_gold' ? mats.manta({ k: 0.9, relleu: 0.45, color: 0xc88442 }) : mats.alumini()))),
    voyager: () => carrega('voyager', (n, v) => un('voy' + n, () =>
      n === 'tex_01' ? std({ map: tex(v), metalness: 0.35, roughness: 0.6, normalMap: foilX(2), normalScale: new THREE.Vector2(0.35, 0.35) })
      : n === 'tex_02_AO' ? mats.pinturaBlanca({ map: tex(v) })
      : std({ color: 0x55534f, map: tex(v), metalness: 0.4, roughness: 0.6 }))),
    webb: () => carrega('webb', (n) => un('web' + n, () =>
      n === 'or' ? mats.or()
      : /^vela/.test(n) ? std({ color: n === 'vela5' ? 0xa98a9c : 0xc9c3cc, metalness: 0.95, roughness: 0.3, normalMap: foilX(0.35), normalScale: new THREE.Vector2(0.22, 0.22), side: THREE.DoubleSide })
      : n === 'porpra' ? std({ color: 0x8d6f86, metalness: 0.85, roughness: 0.38, normalMap: foilX(1), normalScale: new THREE.Vector2(0.6, 0.6) })
      : n === 'solar' ? std({ color: 0x10163a, metalness: 0.5, roughness: 0.25 })
      : n === 'plata' ? mats.alumini({ color: 0xd2d2ce })
      : mats.negre())),
    // Entorn d'un model: es canvia per escena
    ambient(obj, tx, k = 1) {
      obj.traverse((o) => {
        for (const m of [].concat(o.material || [])) if (m.isMeshStandardMaterial) {
          m.envMap = tx;
          m.envMapIntensity = k;
          m.needsUpdate = true;
        }
      });
      return obj;
    },
    m: {},
    // Tots els models, abans de compilar: cap descàrrega ni descompressió a mig espectacle
    async prepara() {
      await Promise.all(Object.keys(URLS).map(async (k) => {
        api.m[k] = await api[k]();
        api.puja(api.m[k]);
        if (k === 'cassini') api.antenes(api.m[k]);
      }));
      return api;
    },
    // Puja les textures a la gràfica abans de començar
    puja(obj) {
      obj.traverse((o) => {
        for (const m of [].concat(o.material || [])) for (const c of ['map', 'normalMap', 'roughnessMap']) if (m[c]?.image) renderer.initTexture(m[c]);
      });
    },
  };
  return api;
}
