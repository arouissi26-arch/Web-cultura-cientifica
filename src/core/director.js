import gsap from 'gsap';
import * as THREE from 'three';
import { BEATS } from '../content/ca.js';
import { P0, STORY, SCENE_RANGES } from './storyboard.js';
import { addIn, addOut } from '../ui/overlay.js';

// ─────────────────────────────────────────────────────────────
//  Director: un sol timeline mestre (el pla seqüència).
//  Les tecles, la roda (un gest = un beat) i el tàctil mouen el seu capçal.
// ─────────────────────────────────────────────────────────────
const camVals = (c) => ({ x: c.p[0], y: c.p[1], z: c.p[2], tx: c.l[0], ty: c.l[1], tz: c.l[2], fov: c.fov ?? 40, sx: c.s?.[0] ?? 0, sy: c.s?.[1] ?? 0 });

// Trajectòries de càmera: en lloc d'anar en línia recta, la càmera orbita al voltant del que
// mira (si l'objectiu es manté) o fa un arc de grua (Bézier cúbica) si es desplaça.
const UP = new THREE.Vector3(0, 1, 0);
function makePath(A, B) {
  const pa = new THREE.Vector3(A.x, A.y, A.z), pb = new THREE.Vector3(B.x, B.y, B.z);
  const la = new THREE.Vector3(A.tx, A.ty, A.tz), lb = new THREE.Vector3(B.tx, B.ty, B.tz);
  const span = pa.distanceTo(pb);
  if (span < 0.5) return null;
  const oa = pa.clone().sub(la), ob = pb.clone().sub(lb);
  const ra = oa.length(), rb = ob.length();
  const L = new THREE.Vector3(), P = new THREE.Vector3(), d = new THREE.Vector3();
  const set = (rig, u) => {
    rig.x = P.x; rig.y = P.y; rig.z = P.z;
    rig.tx = L.x; rig.ty = L.y; rig.tz = L.z;
    rig.fov = A.fov + (B.fov - A.fov) * u;
    rig.sx = A.sx + (B.sx - A.sx) * u;
    rig.sy = A.sy + (B.sy - A.sy) * u;
  };
  if (la.distanceTo(lb) < 0.35 * Math.min(ra, rb) && oa.angleTo(ob) > 0.2) {
    // Òrbita: es gira la direcció (slerp) i s'interpola la distància
    const da = oa.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(da, ob.clone().normalize());
    const id = new THREE.Quaternion(), qu = new THREE.Quaternion();
    return (u, rig) => {
      L.lerpVectors(la, lb, u);
      qu.slerpQuaternions(id, q, u);
      d.copy(da).applyQuaternion(qu).multiplyScalar(ra + (rb - ra) * u);
      P.copy(L).add(d);
      set(rig, u);
    };
  }
  // Grua: la corda entre A i B s'arqueja cap amunt
  const chord = pb.clone().sub(pa);
  const n = UP.clone().addScaledVector(chord, -UP.dot(chord) / Math.max(chord.lengthSq(), 1e-6));
  if (n.lengthSq() < 1e-6) n.set(1, 0, 0);
  n.normalize().multiplyScalar(span * 0.14);
  const c1 = pa.clone().addScaledVector(chord, 1 / 3).add(n);
  const c2 = pa.clone().addScaledVector(chord, 2 / 3).add(n);
  const bez = new THREE.CubicBezierCurve3(pa, c1, c2, pb);
  return (u, rig) => {
    L.lerpVectors(la, lb, u);
    bez.getPoint(u, P);
    set(rig, u);
  };
}

// Tall a negre: el text entra quan la imatge torna, però sempre amb temps d'acabar d'aparèixer abans que el beat s'aturi
const textTall = (start, end, dur) => Math.max(start + dur * 0.4, Math.min(start + dur * 0.62, end - 1.95));

export function createDirector({ engine, P, items, audio, moments, onBeatChange, onSegStart, onDepart, onCall, reducedMotion, hooks = [] }) {
  const rig = engine.rig;
  const tl = gsap.timeline({ paused: true });
  const beats = [];
  let t = 0;
  let lastAudio = 'title';
  let initDone = false; // durant la inicialització del timeline no s'ha de disparar cap esdeveniment

  BEATS.forEach((b, i) => {
    const s = STORY[b.id];
    if (!s) throw new Error(`Falta el storyboard del beat ${b.id}`);
    const dur = s.dur;
    const start = t;
    const end = t + dur;
    const item = items.get(b.id);
    if (s.audio) lastAudio = s.audio;

    if (i === 0) {
      Object.assign(rig, camVals(s.cam));
    } else {
      const prev = items.get(BEATS[i - 1].id);
      addOut(tl, prev, start, Math.min(0.7, dur * 0.25));
      const ease = s.ease || 'power2.inOut';

      // Càmera
      if (s.cam.shots) {
        // Muntatge de plans curts amb talls secs (tornada): cada pla és un travelling cap endavant
        const shots = s.cam.shots;
        const pr = { u: 0 };
        const v = new THREE.Vector3();
        const abans = camVals(STORY[BEATS[i - 1].id].cam);
        // Amb fosa a negre, el muntatge comença quan la pantalla ja és negra
        const t0 = s.jump ? dur * 0.37 : 0;
        tl.fromTo(
          pr,
          { u: 0 },
          {
            u: 1,
            duration: dur - t0,
            ease: 'none',
            immediateRender: false,
            onUpdate: () => {
              if (pr.u <= 0) { // encara som al beat anterior: la càmera no es mou
                Object.assign(rig, abans);
                return;
              }
              let k = 0;
              while (k < shots.length - 1 && pr.u >= shots[k + 1].at) k++;
              const sh = shots[k];
              const span = (shots[k + 1]?.at ?? 1) - sh.at;
              const q = gsap.parseEase(sh.ease || 'power1.in')(Math.min(1, Math.max(0, (pr.u - sh.at) / span)));
              v.fromArray(sh.p0).lerp(v.clone().fromArray(sh.p1), q);
              rig.x = v.x; rig.y = v.y; rig.z = v.z;
              v.fromArray(sh.l0).lerp(v.clone().fromArray(sh.l1 || sh.l0), q);
              rig.tx = v.x; rig.ty = v.y; rig.tz = v.z;
              rig.fov = sh.f0 + ((sh.f1 ?? sh.f0) - sh.f0) * q;
              rig.sx = sh.s?.[0] ?? 0;
              rig.sy = sh.s?.[1] ?? 0;
            },
          },
          start + t0,
        );
      } else if (s.cam.pts) {
        // Trajectòria per diversos punts (corba de Catmull-Rom): caiguda, viatge de tornada
        const A = camVals(STORY[BEATS[i - 1].id].cam);
        const B = camVals(s.cam);
        const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
        const cp = new THREE.CatmullRomCurve3([new THREE.Vector3(A.x, A.y, A.z), ...s.cam.pts.map(v3), new THREE.Vector3(B.x, B.y, B.z)], false, 'centripetal');
        const cl = new THREE.CatmullRomCurve3([new THREE.Vector3(A.tx, A.ty, A.tz), ...s.cam.lpts.map(v3), new THREE.Vector3(B.tx, B.ty, B.tz)], false, 'centripetal');
        const fovs = s.cam.fovs || [A.fov, B.fov];
        const pr = { u: 0 };
        const tp = new THREE.Vector3(), tlk = new THREE.Vector3();
        tl.fromTo(
          pr,
          { u: 0 },
          {
            u: 1,
            duration: dur,
            ease: s.camEase || ease,
            immediateRender: false,
            onUpdate: () => {
              cp.getPoint(pr.u, tp);
              cl.getPoint(pr.u, tlk);
              rig.x = tp.x; rig.y = tp.y; rig.z = tp.z;
              rig.tx = tlk.x; rig.ty = tlk.y; rig.tz = tlk.z;
              const f = pr.u * (fovs.length - 1);
              const k = Math.min(Math.floor(f), fovs.length - 2);
              rig.fov = fovs[k] + (fovs[k + 1] - fovs[k]) * (f - k);
              rig.sx = A.sx + (B.sx - A.sx) * pr.u;
              rig.sy = A.sy + (B.sy - A.sy) * pr.u;
            },
          },
          start,
        );
      } else if (s.cam.via) {
        const v = camVals({ p: s.cam.via, l: s.cam.l, s: s.cam.s, fov: (s.cam.fov ?? 40) + 14 });
        tl.to(rig, { ...v, duration: dur * 0.55, ease: 'power3.in' }, start);
        tl.to(rig, { ...camVals(s.cam), duration: dur * 0.45, ease: 'power3.out' }, start + dur * 0.55);
      } else if (s.jump) {
        // Tall sec mentre la pantalla és negra
        tl.to(rig, { ...camVals(s.cam), duration: 0.02, ease: 'none' }, start + dur * 0.37);
      } else {
        const path = s.path === 'line' ? null : makePath(camVals(STORY[BEATS[i - 1].id].cam), camVals(s.cam));
        if (path) {
          const pr = { u: 0 };
          tl.fromTo(pr, { u: 0 }, { u: 1, duration: dur, ease, immediateRender: false, onUpdate: () => path(pr.u, rig) }, start);
        } else {
          tl.to(rig, { ...camVals(s.cam), duration: dur, ease }, start);
        }
      }

      // Paràmetres d'escena
      if (s.params) {
        if (s.jump) tl.to(P, { ...s.params, duration: 0.02, ease: 'none' }, start + dur * 0.37);
        else tl.to(P, { ...s.params, duration: dur, ease: s.card ? 'power2.inOut' : ease }, start);
      }
      // Pista de paràmetres dins del beat: [{ at, d, p, ease }] (fraccions de la durada)
      if (s.track) for (const k of s.track) tl.to(P, { ...k.p, duration: Math.max(dur * k.d, 0.01), ease: k.ease || 'power1.inOut' }, start + dur * k.at);
      // Esdeveniments puntuals (sons, flaixos): només si es reprodueix endavant a velocitat normal
      if (s.calls) for (const [f, name] of s.calls) tl.call(() => initDone && !fast && enabled && onCall?.(name), null, start + dur * f);
      if (s.after) tl.to(P, { ...s.after, duration: 0.05, ease: 'none' }, end - 0.05);
      if (s.fadeIn) {
        tl.to(P, { fade: 1, duration: dur * 0.34, ease: 'power2.in' }, start);
        tl.fromTo(P, { fade: 1 }, { fade: 0, duration: dur * 0.5, ease: 'power2.inOut', immediateRender: false }, start + dur * 0.4);
      }

      // Boira de Tità → violeta → s'esvaeix
      if (s.hazeOut) {
        tl.to(P, { haze: 1, duration: dur * 0.35, ease: 'power2.in' }, start);
        tl.to(P, { hazeHue: 1, duration: dur * 0.2, ease: 'none' }, start + dur * 0.3);
        tl.to(P, { haze: 0, duration: dur * 0.35, ease: 'power2.out' }, start + dur * 0.5);
      }

      // Title card: escombrada de llum + fosa breu a negre (substitueix les franges)
      if (s.card) {
        tl.to(P, { cardDip: 1, duration: dur * 0.14, ease: 'power3.in' }, start + dur * 0.38);
        tl.to(P, { cardDip: 0, duration: dur * 0.3, ease: 'expo.inOut' }, start + dur * 0.66);
        tl.fromTo(P, { sweep: 0 }, { sweep: 1, duration: dur * 0.34, ease: 'power2.inOut', immediateRender: false }, start + dur * 0.36);
      }

      // Text
      if (b.layout === 'roll') {
        // Crèdits estàtics (s'ajusten a la pantalla): no depenen de cap mesura feta en construir el timeline
        tl.fromTo(item.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: Math.min(1.2, dur * 0.5) }, start + Math.min(0.4, dur * 0.2));
      } else if (b.layout !== 'void') {
        let at;
        if (s.card) at = start + dur * 0.5;
        else if (s.jump) at = textTall(start, end, dur);
        else at = Math.max(start + dur * 0.25, end - 1.7);
        addIn(tl, item, at, s.card ? 2.2 : 1.6);
      }
    }
    // Portadors 3D del text, fotos reals…: cada sistema programa el seu beat
    {
      let textAt = start;
      if (i > 0) {
        if (s.card) textAt = start + dur * 0.5;
        else if (s.jump) textAt = textTall(start, end, dur);
        else textAt = Math.max(start + dur * 0.25, end - 1.7);
      }
      for (const h of hooks) h(tl, { i, b, s, start, end, dur, textAt });
    }

    let textAt = start;
    if (i > 0) {
      if (s.card) textAt = start + dur * 0.5;
      else if (s.jump) textAt = textTall(start, end, dur);
      else textAt = Math.max(start + dur * 0.25, end - 1.7);
    }
    beats.push({ id: b.id, i, start, time: end, textAt, chapter: b.chapter, story: s, audio: lastAudio, beat: b });
    t = end;
  });
  tl.set({}, {}, t + 0.001);

  // Inicialitza totes les interpolacions en ordre i torna a l'inici
  tl.progress(1).progress(0);
  initDone = true;

  const idxOf = (id) => beats.findIndex((b) => b.id === id);
  const chapterStart = [0, 1, 2, 3].map((c) => beats.find((b) => b.chapter === c));
  const chapterEnd = [0, 1, 2, 3].map((c) => [...beats].reverse().find((b) => b.chapter === c));
  const ranges = Object.fromEntries(Object.entries(SCENE_RANGES).map(([k, [a, b]]) => [k, [idxOf(a), idxOf(b)]]));
  const momentList = moments.map((m) => ({ ...m, idx: idxOf(m.beat) }));

  window.addEventListener('resize', () => {
    // Abans de tornar a mesurar cal ser a l'inici amb els valors inicials. Si no, cada interpolació
    // es quedaria com a «punt de partida» els valors d'aquell moment (per exemple, en passar a
    // pantalla completa a mitja presentació).
    const now = tl.time();
    initDone = false;
    tl.progress(0);
    Object.assign(P, P0);
    Object.assign(rig, camVals(STORY[BEATS[0].id].cam));
    tl.invalidate();
    tl.progress(1).progress(0).time(now);
    initDone = true;
  });

  // ── Navegació per passos (com diapositives) ──────────────
  // No hi ha desplaçament lliure: el capçal només es mou cap a un beat.
  const head = { t: 0 };
  let tween = null;
  let enabled = false;
  let fast = false;
  let targetIdx = 0;
  let navigating = false;
  let curIdx = 0;
  let segIdx = 0;

  function currentIndex() {
    const time = tl.time();
    let i = 0;
    for (let k = 0; k < beats.length; k++) if (beats[k].time <= time + 0.02) i = k;
    return i;
  }

  function runTo(target, duration, ease, isFast) {
    tween?.kill();
    head.t = tl.time();
    fast = isFast;
    navigating = true;
    tween = gsap.to(head, {
      t: target,
      duration: Math.max(duration, 0.001),
      ease,
      onUpdate: () => tl.time(Math.min(head.t, tl.duration())),
      onComplete: () => {
        tl.time(target);
        navigating = false;
        fast = false;
        tween = null;
      },
    });
  }

  function goTo(i, mode = 'step') {
    if (!enabled) return;
    i = Math.max(0, Math.min(beats.length - 1, i));
    const target = beats[i].time;
    const cur = tl.time();
    const dist = Math.abs(target - cur);
    if (dist < 0.001) return;
    const forward = target > cur;
    const base = navigating ? targetIdx : curIdx;
    targetIdx = i;
    onDepart?.(i);
    if (mode === 'step' && forward && i === base + 1 && !navigating) {
      // Endavant: el beat es reprodueix a la velocitat que s'ha dissenyat
      runTo(target, dist, 'none', false);
    } else if (mode === 'step') {
      let d = Math.min(dist, 1.2);
      if (reducedMotion) d = Math.min(d, 0.6);
      runTo(target, d, 'power3.inOut', true);
    } else {
      let d = Math.min(Math.max(dist * 0.08, 1.4), 3.0);
      if (reducedMotion) d = Math.min(d, 0.6);
      runTo(target, d, 'power3.inOut', true);
    }
  }

  // «Següent» durant una transició: salta al final d'aquesta transició (no n'encua més)
  const finishCurrent = () => {
    const target = beats[targetIdx].time;
    const left = Math.abs(target - tl.time());
    runTo(target, Math.min(left, reducedMotion ? 0.3 : 0.45), 'power2.out', true);
  };

  const next = () => {
    if (!enabled) return;
    if (navigating && beats[targetIdx].time > tl.time()) return finishCurrent();
    goTo(curIdx + 1, 'step');
  };
  const prev = () => {
    if (!enabled) return;
    const base = navigating ? targetIdx : curIdx;
    // A mig camí d'una transició endavant, tornar enrere vol dir tornar al beat d'on venim
    const inTransit = tl.time() > beats[curIdx].time + 0.05;
    goTo(inTransit && !navigating ? curIdx : base - 1, 'step');
  };
  const chapter = (c) => {
    const b = chapterStart[c];
    if (b) goTo(b.i, 'jump');
  };

  // ── Roda i trackpad: un gest = un beat ───────────────────
  // S'acumula delta fins a un llindar, es fa un pas i es bloqueja fins que acaba
  // la transició i hi ha ~250 ms sense esdeveniments (absorbeix la inèrcia del trackpad).
  const WHEEL_THRESHOLD = 60;
  const WHEEL_QUIET = 250;
  let acc = 0;
  let lastWheel = 0;
  let wheelLocked = false;
  window.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      if (!enabled) return;
      const now = performance.now();
      const gap = now - lastWheel;
      lastWheel = now;
      if (gap > WHEEL_QUIET) acc = 0;
      if (wheelLocked) {
        if (!navigating && gap > WHEEL_QUIET) wheelLocked = false;
        else return;
      }
      const scale = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? window.innerHeight : 1;
      const d = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      acc += d * scale;
      if (Math.abs(acc) >= WHEEL_THRESHOLD) {
        const dir = Math.sign(acc);
        acc = 0;
        wheelLocked = true;
        if (dir > 0) next();
        else prev();
      }
    },
    { passive: false },
  );

  // ── Tàctil: lliscament ───────────────────────────────────
  let touch = null;
  window.addEventListener(
    'touchstart',
    (e) => {
      const p = e.touches[0];
      touch = { x: p.clientX, y: p.clientY, t: performance.now() };
    },
    { passive: true },
  );
  window.addEventListener(
    'touchend',
    (e) => {
      if (!touch || !enabled) return;
      const p = e.changedTouches[0];
      const dx = p.clientX - touch.x;
      const dy = p.clientY - touch.y;
      touch = null;
      const d = Math.abs(dx) > Math.abs(dy) ? dx : dy;
      if (Math.abs(d) < 50) return;
      if (d < 0) next();
      else prev();
    },
    { passive: true },
  );
  window.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });

  // ── Cada frame ───────────────────────────────────────────
  function tick() {
    const time = tl.time();
    const i = currentIndex();
    // Segment: el beat cap al qual viatgem
    let seg = i;
    if (i < beats.length - 1 && time > beats[i].time + 0.02) seg = i + 1;

    if (seg !== segIdx) {
      const forward = seg > segIdx;
      segIdx = seg;
      const s = beats[seg].story;
      onSegStart?.(beats[seg], forward && !fast && enabled);
      if (forward && !fast && enabled) {
        if (s.card) {
          audio.whoosh({ dur: Math.min(s.dur * 0.6, 3.4), intensity: 1 });
          audio.impact({ intensity: 0.8, delay: s.dur * 0.5 });
        } else if (s.whoosh) {
          audio.whoosh({ dur: Math.min(s.dur * 0.7, 3), intensity: 0.75 });
        }
      }
    }

    if (i !== curIdx) {
      const old = curIdx;
      curIdx = i;
      const b = beats[i];
      audio.setScene(b.audio);
      // Moments en temps real (fusió de forats negres…)
      for (const m of momentList) {
        const st = m.ctrl.state;
        if (i < m.idx) {
          if (st !== 'idle') m.ctrl.reset();
        } else if (i === m.idx && st === 'idle') {
          if (fast || i < old) m.ctrl.finish();
          else m.ctrl.play();
        } else if (i > m.idx && st !== 'done') {
          m.ctrl.finish();
        }
      }
      // Sons de cue
      if (i > old && !fast && enabled) {
        const cue = b.story.cue;
        if (cue === 'geyser') audio.hiss({ dur: 3, intensity: 1 });
        if (cue === 'swell') audio.swell({ dur: 7 });
        if (cue === 'resolve') audio.resolve({ dur: 16 });
        if (cue === 'collapse') audio.impact({ intensity: 1.1, low: 26 });
      }
      onBeatChange?.(b, old);
    }
    return { time, index: i, segment: seg };
  }

  function chapterProgress() {
    const time = tl.time();
    return [0, 1, 2, 3].map((c) => {
      const a = chapterStart[c].start;
      const b = chapterEnd[c].time;
      return Math.min(Math.max((time - a) / (b - a), 0), 1);
    });
  }

  function sceneVisible(name, seg) {
    // El viatge de tornada travessa tot el món: totes les escenes alhora
    if (beats[seg].story.allScenes && tl.time() > beats[seg].start + 0.01 && tl.time() < beats[seg].time - 0.01) return true;
    const r = ranges[name];
    const i = currentIndex();
    return (i >= r[0] && i <= r[1]) || (seg >= r[0] && seg <= r[1]);
  }

  return {
    tl,
    beats,
    tick,
    next,
    prev,
    chapter,
    goTo,
    chapterProgress,
    sceneVisible,
    get index() {
      return curIdx;
    },
    get count() {
      return beats.length;
    },
    get fast() {
      return fast;
    },
    get currentChapter() {
      return beats[curIdx].chapter;
    },
    enable() {
      enabled = true;
    },
  };
}
