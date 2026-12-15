import gsap from 'gsap';
import Lenis from 'lenis';
import { BEATS } from '../content/ca.js';
import { STORY, SCENE_RANGES } from './storyboard.js';
import { addIn, addOut } from '../ui/overlay.js';

// ─────────────────────────────────────────────────────────────
//  Director: un sol timeline mestre (el pla seqüència).
//  El desplaçament (Lenis) i les tecles mouen el seu capçal.
// ─────────────────────────────────────────────────────────────
const PPS = 150; // píxels de desplaçament per segon de timeline

const camVals = (c) => ({ x: c.p[0], y: c.p[1], z: c.p[2], tx: c.l[0], ty: c.l[1], tz: c.l[2], fov: c.fov ?? 40 });

export function createDirector({ engine, P, items, audio, moments, onBeatChange, reducedMotion }) {
  const rig = engine.rig;
  const tl = gsap.timeline({ paused: true });
  const beats = [];
  let t = 0;
  let lastAudio = 'title';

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
      if (s.cam.via) {
        const v = camVals({ p: s.cam.via, l: s.cam.l, fov: (s.cam.fov ?? 40) + 14 });
        tl.to(rig, { ...v, duration: dur * 0.55, ease: 'power3.in' }, start);
        tl.to(rig, { ...camVals(s.cam), duration: dur * 0.45, ease: 'power3.out' }, start + dur * 0.55);
      } else if (s.jump) {
        tl.to(rig, { ...camVals(s.cam), duration: dur * 0.3, ease: 'none' }, start);
      } else {
        tl.to(rig, { ...camVals(s.cam), duration: dur, ease }, start);
      }

      // Paràmetres d'escena
      if (s.params) tl.to(P, { ...s.params, duration: dur, ease: s.card ? 'power2.inOut' : ease }, start);
      if (s.after) tl.to(P, { ...s.after, duration: 0.05, ease: 'none' }, end - 0.05);
      if (s.fadeIn) tl.fromTo(P, { fade: 1 }, { fade: 0, duration: dur * 0.5, ease: 'power2.inOut', immediateRender: false }, start + dur * 0.4);

      // Boira de Tità → violeta → s'esvaeix
      if (s.hazeOut) {
        tl.to(P, { haze: 1, duration: dur * 0.35, ease: 'power2.in' }, start);
        tl.to(P, { hazeHue: 1, duration: dur * 0.2, ease: 'none' }, start + dur * 0.3);
        tl.to(P, { haze: 0, duration: dur * 0.35, ease: 'power2.out' }, start + dur * 0.5);
      }

      // Franges: es tanquen fins al negre i s'obren a la title card
      if (s.card) {
        tl.to(P, { bars: 2, duration: dur * 0.14, ease: 'power3.in' }, start + dur * 0.38);
        tl.to(P, { bars: 1, duration: dur * 0.3, ease: 'expo.inOut' }, start + dur * 0.66);
      }

      // Text
      if (b.layout === 'roll') {
        tl.fromTo(item.el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.6 }, start);
        tl.fromTo(
          item.parts.inner,
          { y: 0 },
          { y: () => -(item.parts.inner.offsetHeight + item.parts.roll.offsetHeight), duration: dur, ease: 'none' },
          start,
        );
      } else if (b.layout !== 'void') {
        let at;
        if (s.card) at = start + dur * 0.5;
        else if (s.jump) at = start + dur * 0.62;
        else at = Math.max(start + dur * 0.25, end - 1.7);
        addIn(tl, item, at, s.card ? 2.2 : 1.6);
      }
    }

    beats.push({ id: b.id, i, start, time: end, chapter: b.chapter, story: s, audio: lastAudio });
    t = end;
  });
  tl.set({}, {}, t + 0.001);

  // Inicialitza totes les interpolacions en ordre i torna a l'inici
  tl.progress(1).progress(0);

  const idxOf = (id) => beats.findIndex((b) => b.id === id);
  const chapterStart = [0, 1, 2, 3].map((c) => beats.find((b) => b.chapter === c));
  const chapterEnd = [0, 1, 2, 3].map((c) => [...beats].reverse().find((b) => b.chapter === c));
  const ranges = Object.fromEntries(Object.entries(SCENE_RANGES).map(([k, [a, b]]) => [k, [idxOf(a), idxOf(b)]]));
  const momentList = moments.map((m) => ({ ...m, idx: idxOf(m.beat) }));

  // ── Desplaçament ─────────────────────────────────────────
  const track = document.getElementById('scroll-track');
  const sizeTrack = () => (track.style.height = `${Math.ceil(tl.duration() * PPS + window.innerHeight)}px`);
  sizeTrack();
  window.addEventListener('resize', () => {
    sizeTrack();
    tl.invalidate();
    const now = tl.time();
    tl.progress(1).progress(0).time(now);
  });
  window.scrollTo(0, 0);

  const lenis = new Lenis({ lerp: 0.075, wheelMultiplier: 0.7, smoothWheel: true, syncTouch: false, autoRaf: false });
  lenis.stop();
  lenis.on('scroll', ({ scroll }) => {
    tl.time(Math.min(scroll / PPS, tl.duration()));
  });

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

  const easeInOut = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

  function goTo(i, mode = 'step') {
    if (!enabled) return;
    i = Math.max(0, Math.min(beats.length - 1, i));
    const target = beats[i].time;
    const cur = tl.time();
    const dist = Math.abs(target - cur);
    if (dist < 0.001) return;
    const forward = target > cur;
    let duration;
    let easing;
    if (mode === 'step' && forward && i === (navigating ? targetIdx : curIdx) + 1) {
      // Endavant: el beat es reprodueix a la velocitat que s'ha dissenyat
      duration = dist;
      easing = (x) => x;
      fast = false;
    } else if (mode === 'step') {
      duration = Math.min(dist, 1.2);
      easing = easeInOut;
      fast = true;
    } else {
      duration = Math.min(Math.max(dist * 0.08, 1.4), 3.0);
      easing = easeInOut;
      fast = true;
    }
    if (reducedMotion && fast) duration = Math.min(duration, 0.6);
    targetIdx = i;
    navigating = true;
    lenis.scrollTo(target * PPS, {
      duration,
      easing,
      force: true,
      lock: true,
      onComplete: () => {
        navigating = false;
        fast = false;
      },
    });
  }

  const next = () => goTo((navigating ? targetIdx : curIdx) + 1, 'step');
  const prev = () => {
    const base = navigating ? targetIdx : curIdx;
    // Si estem a mig camí d'una transició, tornar enrere vol dir tornar al beat d'on venim
    const inTransit = tl.time() > beats[curIdx].time + 0.05;
    goTo(inTransit && !navigating ? curIdx : base - 1, 'step');
  };
  const chapter = (c) => {
    const b = chapterStart[c];
    if (b) goTo(b.i, 'jump');
  };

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
        } else if (i > m.idx && st === 'idle') {
          m.ctrl.finish();
        }
      }
      // Sons de cue
      if (i > old && !fast && enabled) {
        const cue = b.story.cue;
        if (cue === 'geyser') audio.hiss({ dur: 3, intensity: 1 });
        if (cue === 'swell') audio.swell({ dur: 7 });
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
    const r = ranges[name];
    const i = currentIndex();
    return (i >= r[0] && i <= r[1]) || (seg >= r[0] && seg <= r[1]);
  }

  return {
    tl,
    beats,
    lenis,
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
    get currentChapter() {
      return beats[curIdx].chapter;
    },
    enable() {
      enabled = true;
      lenis.start();
    },
  };
}
