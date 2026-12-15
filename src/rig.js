/* ---------- Move buddy rig (Lina's physics sample, 15 Dec) ----------
   One jointed, gender-neutral buddy. Pelvis is the root, legs and arms are two-bone IK chains,
   every move is a few eased keyframes. Full body shows on Move only. */
const RIG_C = { body: '#FBFDEE', back: '#E7ECCB', face: '#F24E12', shoe: '#FFD21F', shoeBack: '#E8BD12', ground: '#C93A0A' };
const RIG_L = { thigh: 46, shin: 44, uarm: 31, farm: 29, torso: 58, ankle: 7 };
const RIG_E = { lin: t => t, io: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, oq: t => 1 - (1 - t) * (1 - t), iq: t => t * t, sin: t => -(Math.cos(Math.PI * t) - 1) / 2 };
const RIG_R = Math.PI / 180;
function rigSample(frames, t) {
  let i = 1; while (i < frames.length - 1 && frames[i][0] < t) i++;
  const [t0, a] = frames[i - 1], [t1, b, e] = frames[i];
  const u = t1 > t0 ? Math.min(1, Math.max(0, (t - t0) / (t1 - t0))) : 1, k = RIG_E[e || 'io'](u), o = {};
  for (const c in b) { const s = a[c] != null ? a[c] : b[c]; o[c] = s + (b[c] - s) * k; }
  return o;
}
function rigIk(ax, ay, tx, ty, l1, l2, bend) {
  const dx = tx - ax, dy = ty - ay, d = Math.hypot(dx, dy);
  const maxd = (l1 + l2) * Math.cos(1.5 * RIG_R), mind = Math.abs(l1 - l2) + 2;
  const dd = Math.min(Math.max(d, mind), maxd), a = Math.atan2(dy, dx);
  const A = Math.acos(Math.max(-1, Math.min(1, (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd))));
  const ang = a + bend * A, jx = ax + l1 * Math.cos(ang), jy = ay + l1 * Math.sin(ang);
  const b2 = Math.atan2(ty - jy, tx - jx);
  return [jx, jy, jx + l2 * Math.cos(b2), jy + l2 * Math.sin(b2)];
}
const L_ = RIG_L, ik_ = rigIk, R_ = RIG_R;
function sidePose(f) {
  const ank = [4, -L_.ankle], hip = [f.px, f.py], ta = f.tilt * R_;
  const neck = [hip[0] + L_.torso * Math.sin(ta), hip[1] - L_.torso * Math.cos(ta)];
  const sho = [hip[0] + (L_.torso - 7) * Math.sin(ta), hip[1] - (L_.torso - 7) * Math.cos(ta)];
  const legF = ik_(hip[0], hip[1], ank[0], ank[1], L_.thigh, L_.shin, -1), legB = ik_(hip[0] - 3, hip[1] + 1, ank[0] - 3, ank[1], L_.thigh, L_.shin, -1);
  const arm = (s, o) => { const a = s * R_, e = (s + f.el) * R_, ex = o[0] + L_.uarm * Math.sin(a), ey = o[1] + L_.uarm * Math.cos(a); return [ex, ey, ex + L_.farm * Math.sin(e), ey + L_.farm * Math.cos(e)]; };
  return { hip, neck, sho, legs: [[hip, legB, 'b', ank[0] - 3], [hip, legF, 'f', ank[0]]], arms: [[[sho[0] - 2, sho[1]], arm(f.sh - 4, [sho[0] - 2, sho[1]]), 'b'], [sho, arm(f.sh, sho), 'f']], feet: 'side', headTilt: -f.tilt * .5 };
}
function frontPose(f) {
  const hip = [0, f.py], neck = [0, f.py - L_.torso], sho = [0, f.py - L_.torso + 7];
  const lh = [-9, f.py + 3], rh = [9, f.py + 3], la = [-f.fl, -L_.ankle - f.ll], ra = [f.fr, -L_.ankle - f.lr];
  const legL = ik_(lh[0], lh[1], la[0], la[1], L_.thigh, L_.shin, 1), legR = ik_(rh[0], rh[1], ra[0], ra[1], L_.thigh, L_.shin, -1);
  const arm = (s, a) => { const o = [s * 15, sho[1]], A = a * R_, e = (a + 16) * R_; const ex = o[0] + s * L_.uarm * Math.sin(A), ey = o[1] + L_.uarm * Math.cos(A); return [o, [ex, ey, ex + s * L_.farm * Math.sin(e), ey + L_.farm * Math.cos(e)]]; };
  const [ol, al] = arm(-1, f.al), [or_, ar] = arm(1, f.ar);
  return { hip, neck, sho, legs: [[lh, legL, 'f', la[0]], [rh, legR, 'f', ra[0]]], arms: [[ol, al, 'f'], [or_, ar, 'f']], feet: 'front', headTilt: 0, airborne: Math.max(f.ll, f.lr) };
}
const RIG_MOVES = {
  squat: { dur: 3.4, hold: .64,
    normal: [[0, { px: 0, py: -94, tilt: 4, sh: 8, el: 14 }], [.1, { px: 1, py: -95, tilt: 2, sh: 6, el: 14 }, 'sin'], [.615, { px: -30, py: -50, tilt: 42, sh: 84, el: 8 }, 'io'], [.675, { px: -31, py: -49, tilt: 43, sh: 86, el: 8 }, 'sin'], [.895, { px: 1, py: -96.5, tilt: -2, sh: 12, el: 16 }, 'out'], [1, { px: 0, py: -94, tilt: 4, sh: 8, el: 14 }, 'sin']],
    easy: [[0, { px: 0, py: -94, tilt: 4, sh: 8, el: 14 }], [.1, { px: 1, py: -95, tilt: 2, sh: 8, el: 14 }, 'sin'], [.6, { px: -14, py: -72, tilt: 20, sh: 60, el: 10 }, 'io'], [.67, { px: -14, py: -71, tilt: 21, sh: 62, el: 10 }, 'sin'], [.9, { px: 1, py: -96, tilt: 0, sh: 10, el: 14 }, 'out'], [1, { px: 0, py: -94, tilt: 4, sh: 8, el: 14 }, 'sin']],
    pose: sidePose },
  jacks: { dur: 1.4, hold: .27,
    normal: [[0, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 8, ar: 8 }], [.1, { py: -86, fl: 9, fr: 9, ll: 0, lr: 0, al: 4, ar: 4 }, 'sin'], [.16, { py: -97, fl: 11, fr: 11, ll: 2, lr: 2, al: 30, ar: 30 }, 'oq'], [.27, { py: -109, fl: 24, fr: 24, ll: 11, lr: 11, al: 110, ar: 110 }, 'oq'], [.38, { py: -95, fl: 34, fr: 34, ll: 0, lr: 0, al: 165, ar: 165 }, 'iq'], [.45, { py: -84, fl: 34, fr: 34, ll: 0, lr: 0, al: 172, ar: 172 }, 'out'], [.53, { py: -93, fl: 34, fr: 34, ll: 0, lr: 0, al: 166, ar: 166 }, 'sin'], [.59, { py: -87, fl: 34, fr: 34, ll: 0, lr: 0, al: 168, ar: 168 }, 'sin'], [.65, { py: -97, fl: 32, fr: 32, ll: 2, lr: 2, al: 150, ar: 150 }, 'oq'], [.76, { py: -109, fl: 20, fr: 20, ll: 11, lr: 11, al: 80, ar: 80 }, 'oq'], [.87, { py: -95, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }, 'iq'], [.93, { py: -86, fl: 9, fr: 9, ll: 0, lr: 0, al: 4, ar: 4 }, 'out'], [1, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 8, ar: 8 }, 'sin']],
    easy: [[0, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 8, ar: 8 }], [.12, { py: -92, fl: 9, fr: 22, ll: 0, lr: 6, al: 50, ar: 50 }, 'oq'], [.25, { py: -93, fl: 9, fr: 32, ll: 0, lr: 0, al: 90, ar: 90 }, 'iq'], [.37, { py: -92, fl: 22, fr: 32, ll: 6, lr: 0, al: 130, ar: 130 }, 'oq'], [.5, { py: -94, fl: 32, fr: 32, ll: 0, lr: 0, al: 165, ar: 165 }, 'iq'], [.62, { py: -92, fl: 32, fr: 20, ll: 0, lr: 6, al: 130, ar: 130 }, 'oq'], [.75, { py: -93, fl: 32, fr: 9, ll: 0, lr: 0, al: 90, ar: 90 }, 'iq'], [.87, { py: -92, fl: 20, fr: 9, ll: 6, lr: 0, al: 50, ar: 50 }, 'oq'], [1, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 8, ar: 8 }, 'iq']],
    pose: frontPose },
  // March in place (Karim, built on Lina's front rig): knees lift in turn, arms swing, no flight.
  march: { dur: 1.6, hold: .25,
    normal: [[0, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }], [.25, { py: -95, fl: 8, fr: 9, ll: 26, lr: 0, al: 10, ar: 40 }, 'sin'], [.5, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }, 'sin'], [.75, { py: -95, fl: 9, fr: 8, ll: 0, lr: 26, al: 40, ar: 10 }, 'sin'], [1, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }, 'sin']],
    easy: [[0, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }], [.25, { py: -94, fl: 9, fr: 9, ll: 12, lr: 0, al: 10, ar: 25 }, 'sin'], [.5, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }, 'sin'], [.75, { py: -94, fl: 9, fr: 9, ll: 0, lr: 12, al: 25, ar: 10 }, 'sin'], [1, { py: -94, fl: 9, fr: 9, ll: 0, lr: 0, al: 10, ar: 10 }, 'sin']],
    pose: f => Object.assign(frontPose(f), { airborne: 0 }) },
  bridge: { dur: 3.6, hold: .55,
    normal: [[0, { th: 0, hand: 0 }], [.1, { th: 0, hand: 0 }, 'lin'], [.16, { th: -1.2, hand: 1 }, 'sin'], [.44, { th: 30, hand: 0 }, 'io'], [.48, { th: 31.5, hand: 0 }, 'out'], [.53, { th: 30, hand: 0 }, 'sin'], [.66, { th: 30.5, hand: 0 }, 'sin'], [.95, { th: 0, hand: 0 }, 'io'], [1, { th: 0, hand: 0 }, 'sin']],
    easy: [[0, { th: 0, hand: 0 }], [.12, { th: 0, hand: 0 }, 'lin'], [.44, { th: 14, hand: 0 }, 'io'], [.66, { th: 14.5, hand: 0 }, 'sin'], [.95, { th: 0, hand: 0 }, 'io'], [1, { th: 0, hand: 0 }, 'sin']],
    pose(f) {
      const S0 = [-44, -13], th = f.th * R_, Lt = 56, hip = [S0[0] + Lt * Math.cos(th), S0[1] - Lt * Math.sin(th)];
      const ank = [46, -L_.ankle];
      const legF = ik_(hip[0], hip[1], ank[0], ank[1], L_.thigh, L_.shin, -1), legB = ik_(hip[0] - 2, hip[1] + 1, ank[0] - 4, ank[1], L_.thigh, L_.shin, -1);
      const handT = [S0[0] + 40, -5 - f.hand], armF = ik_(S0[0], S0[1], handT[0], handT[1], L_.uarm, L_.farm, -1), armB = ik_(S0[0] - 2, S0[1] + 1, handT[0] - 3, handT[1], L_.uarm, L_.farm, -1);
      return { hip, neck: [S0[0] - 8, S0[1] + 1], sho: S0, legs: [[[hip[0] - 2, hip[1] + 1], legB, 'b', ank[0] - 4], [hip, legF, 'f', ank[0]]], arms: [[[S0[0] - 2, S0[1] + 1], armB, 'b'], [S0, armF, 'f']], feet: 'side', lying: true };
    } }
};
const RIG_NS = 'http://www.w3.org/2000/svg';
function rigEl(tag, attrs, parent) { const e = document.createElementNS(RIG_NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
const RIG_HEAD = '<rect x="36" y="4" width="12" height="44" rx="6"/><rect x="54" y="4" width="12" height="44" rx="6"/><rect x="72" y="4" width="12" height="44" rx="6"/><path d="M22 46 Q22 34 34 34 H86 Q98 34 98 46 V68 Q98 100 72 110 H48 Q22 100 22 68 Z"/>';
function rigMake(svg) {
  svg.innerHTML = '';
  const C = RIG_C, g = {};
  rigEl('line', { x1: -150, y1: 0, x2: 150, y2: 0, stroke: C.ground, 'stroke-width': 2, opacity: .45 }, svg);
  g.shadow = rigEl('ellipse', { cx: 0, cy: 3, rx: 40, ry: 3.5, fill: C.ground, opacity: .25 }, svg);
  const limb = (col, w) => rigEl('polyline', { fill: 'none', stroke: col, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
  g.legB = limb(C.back, 11); g.footB = limb(C.shoeBack, 9); g.armB = limb(C.back, 9);
  g.torso = rigEl('line', { stroke: C.body, 'stroke-width': 26, 'stroke-linecap': 'round' }, svg);
  g.legF = limb(C.body, 11); g.legF2 = limb(C.body, 11); g.footF = limb(C.shoe, 9); g.footF2 = limb(C.shoe, 9);
  g.armF = limb(C.body, 9); g.armF2 = limb(C.body, 9);
  g.head = rigEl('g', {}, svg); const hb = rigEl('g', { fill: C.body }, g.head); hb.innerHTML = RIG_HEAD;
  g.eyes = rigEl('g', { fill: C.face }, g.head); rigEl('circle', { cx: 47, cy: 64, r: 8 }, g.eyes); rigEl('circle', { cx: 73, cy: 64, r: 8 }, g.eyes);
  g.mouth = rigEl('path', { d: 'M52 84 H68', stroke: C.face, 'stroke-width': 6, 'stroke-linecap': 'round', fill: 'none' }, g.head);
  return g;
}
const rigPts = a => a.map(p => p.join(' ')).join(',');
function rigDraw(g, P, breath) {
  const legPts = ([h, k]) => [h, [k[0], k[1]], [k[2], k[3]]];
  const armPts = a => [a[0], [a[1][0], a[1][1]], [a[1][2], a[1][3]]];
  const footSide = ax => [[ax - 6, -4], [ax + 17, -4]], footFront = (ax, ay) => [[ax - 6, ay + 3], [ax + 6, ay + 3]];
  const set = (n, v) => n.setAttribute('points', v);
  if (P.feet === 'side') {
    const [b, f] = P.legs;
    set(g.legB, rigPts(legPts(b))); set(g.legF, rigPts(legPts(f))); set(g.legF2, '');
    set(g.footB, rigPts(footSide(b[3]))); set(g.footF, rigPts(footSide(f[3]))); set(g.footF2, '');
    set(g.armB, rigPts(armPts(P.arms[0]))); set(g.armF, rigPts(armPts(P.arms[1]))); set(g.armF2, '');
  } else {
    set(g.legB, ''); set(g.armB, ''); set(g.footB, '');
    const [l, r] = P.legs;
    set(g.legF, rigPts(legPts(l))); set(g.legF2, rigPts(legPts(r)));
    set(g.footF, rigPts(footFront(l[1][2], l[1][3]))); set(g.footF2, rigPts(footFront(r[1][2], r[1][3])));
    set(g.armF, rigPts(armPts(P.arms[0]))); set(g.armF2, rigPts(armPts(P.arms[1])));
  }
  const tw = 26 + breath * 1.5;
  g.torso.setAttribute('stroke-width', tw);
  if (P.lying) {
    g.torso.setAttribute('x1', P.sho[0]); g.torso.setAttribute('y1', P.sho[1]); g.torso.setAttribute('x2', P.hip[0]); g.torso.setAttribute('y2', P.hip[1]);
    g.head.setAttribute('transform', 'translate(' + (P.sho[0] - 14) + ' ' + (-19 + breath * .4) + ') rotate(-90) translate(-30 -53) scale(.5)');
  } else {
    g.torso.setAttribute('x1', P.hip[0]); g.torso.setAttribute('y1', P.hip[1]); g.torso.setAttribute('x2', P.neck[0]); g.torso.setAttribute('y2', P.neck[1] + breath * -.6);
    const ang = Math.atan2(P.neck[0] - P.hip[0], P.hip[1] - P.neck[1]) / R_, rot = ang + (P.headTilt || 0);
    g.head.setAttribute('transform', 'translate(' + P.neck[0] + ' ' + (P.neck[1] + 4 - breath * .6) + ') rotate(' + rot + ') translate(-30 -53) scale(.5)');
  }
  const cx = P.lying ? (P.sho[0] + P.hip[0]) / 2 + 10 : (P.hip[0] * .6 + P.neck[0] * .4), air = P.airborne || 0;
  g.shadow.setAttribute('cx', cx); g.shadow.setAttribute('rx', (P.lying ? 60 : 38) - air * 1.2); g.shadow.setAttribute('opacity', .25 - air * .008);
}
// Which loop shows each exercise (the closest of Lina's moves).
function rigFor(name) {
  const n = String(name || '').toLowerCase();
  if (/push|bridge|dead bug|crunch|sit-up|plank|mountain|bird dog|superman|child|lying|knee hug|cat|cobra|leg raise|hip lift/.test(n)) return 'bridge';
  if (/jack|jump|skater|burpee|hop|tuck|star/.test(n)) return 'jacks';
  if (/squat|lunge|step-up|sit to stand|chair|wall sit|good morning|deadlift|calf/.test(n)) return 'squat';
  return 'march';
}
// One animator for the whole app: an <svg data-rig="move"> on screen gets a live buddy.
const RIG = { svg: null, g: null, move: 'march', easy: false, clock: 0, last: 0, on: false, raf: 0 };
function rigTick(now) {
  RIG.raf = 0;
  const svg = document.querySelector('svg[data-rig]');
  if (!svg) { RIG.svg = null; return; }
  if (svg !== RIG.svg) { RIG.svg = svg; RIG.g = rigMake(svg); RIG.last = now; }
  RIG.move = RIG_MOVES[svg.dataset.rig] ? svg.dataset.rig : 'march'; RIG.easy = svg.dataset.easy === '1';
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches, paused = svg.dataset.paused === '1';
  const dt = Math.min(.05, (now - RIG.last) / 1000); RIG.last = now;
  if (!reduce && !paused) RIG.clock += dt;
  const M = RIG_MOVES[RIG.move], u = reduce ? M.hold : (RIG.clock % M.dur) / M.dur, breath = reduce ? 0 : Math.sin(RIG.clock * 2 * Math.PI / 3);
  rigDraw(RIG.g, M.pose(rigSample(RIG.easy ? M.easy : M.normal, u)), breath);
  RIG.raf = requestAnimationFrame(rigTick);
}
function rigWake() {
  // still pictures (list thumbnails): draw once in the move's held pose; only the first buddy on screen moves
  [...document.querySelectorAll('svg[data-rig]')].slice(1).forEach(svg => { if (svg.dataset.drawn) return; svg.dataset.drawn = '1'; const M = RIG_MOVES[svg.dataset.rig] || RIG_MOVES.march; rigDraw(rigMake(svg), M.pose(rigSample(M.normal, M.hold)), 0); });
  if (!RIG.raf) RIG.raf = requestAnimationFrame(rigTick);
}
const rigStage = (move, easy, cls) => '<div class="L-stage' + (cls ? ' ' + cls : '') + '"><svg data-rig="' + move + '" data-easy="' + (easy ? 1 : 0) + '" viewBox="-150 -240 300 255" preserveAspectRatio="xMidYMax meet" role="img" aria-label="' + esc(V('Shawki showing the move', 'شوكي يعرض الحركة')) + '"></svg></div>';
