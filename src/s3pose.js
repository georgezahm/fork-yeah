/* ---------- Shawki 3D: exercise poses on Dana's skeleton (Karim, 22 Dec) ----------
   Every move is a few keyframes of simple angles (degrees), eased between, then laid onto the bones.
   Body: y (up/down), pitch/roll/yaw of the whole body around the hips.
   Limbs: f = swing forward, o = swing out to the side, for the upper part (thigh / upper arm);
   k = knee bend, e = elbow bend. Standing moves keep both feet on the floor with a small leg solver. */
function s3PoseKit(THREE) {
  const D = Math.PI / 180, V3 = THREE.Vector3, Q = THREE.Quaternion, E = THREE.Euler;
  const ease = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const P0 = { y: 0, pitch: 0, roll: 0, yaw: 0, nod: 0, tilt: 0, aLf: 0, aLo: 0, aLe: 0, aRf: 0, aRo: 0, aRe: 0, lLf: 0, lLo: 0, lLk: 0, lRf: 0, lRo: 0, lRk: 0, heel: 0, floor: 0, plant: 1 };
  // helpers to write keyframes short: K(t, {...})
  const K = (t, o) => [t, o];
  const sym = (o) => { const r = {}; for (const k in o) { if (k[0] === 'a' || k[0] === 'l') { r[k[0] + 'L' + k.slice(1)] = o[k]; r[k[0] + 'R' + k.slice(1)] = o[k]; } else r[k] = o[k]; } return r; };
  const M = {
    idle: { dur: 3, k: [K(0, {}), K(.5, { y: .02, nod: 2 }), K(1, {})] },
    march: { dur: 1.2, k: [K(0, {}), K(.25, { lLf: 60, lLk: 80, aRf: 40, aRe: 40, aLf: -25, y: .04 }), K(.5, {}), K(.75, { lRf: 60, lRk: 80, aLf: 40, aLe: 40, aRf: -25, y: .04 }), K(1, {})] },
    kicks: { dur: .7, k: [K(0, { y: .02 }), K(.25, { lLf: -12, lLk: 125, aRf: 50, aRe: 60, aLf: -30, aLe: 40, y: .1, pitch: 6 }), K(.5, { y: .02 }), K(.75, { lRf: -12, lRk: 125, aLf: 50, aLe: 60, aRf: -30, aRe: 40, y: .1, pitch: 6 }), K(1, { y: .02 })] },
    hknees: { dur: .7, k: [K(0, {}), K(.25, { lLf: 85, lLk: 95, aRf: 55, aRe: 70, aLf: -35, aLe: 40, y: .12 }), K(.5, {}), K(.75, { lRf: 85, lRk: 95, aLf: 55, aLe: 70, aRf: -35, aRe: 40, y: .12 }), K(1, {})] },
    squat: { dur: 3, k: [K(0, sym({ af: 20 })), K(.45, Object.assign(sym({ af: 85, ae: 0 }), { y: -.55, pitch: 18 })), K(.6, Object.assign(sym({ af: 85, ae: 0 }), { y: -.55, pitch: 18 })), K(1, sym({ af: 20 }))] },
    lunge: { dur: 3, k: [K(0, {}), K(.45, { y: -.42, lLf: 55, lRf: -35, lRk: 70, aLo: 15, aRo: 15, plant: 0 }), K(.6, { y: -.42, lLf: 55, lRf: -35, lRk: 70, aLo: 15, aRo: 15, plant: 0 }), K(1, {})] },
    jacks: { dur: 1, k: [K(0, sym({ ao: 10 })), K(.5, Object.assign(sym({ ao: 160, lo: 22 }), { y: .14, plant: 0 })), K(1, sym({ ao: 10 }))] },
    stepjack: { dur: 1.6, k: [K(0, sym({ ao: 10 })), K(.25, Object.assign(sym({ ao: 150 }), { lRo: 28, plant: 0 })), K(.5, sym({ ao: 10 })), K(.75, Object.assign(sym({ ao: 150 }), { lLo: 28, plant: 0 })), K(1, sym({ ao: 10 }))] },
    arms: { dur: 1.4, k: [K(0, sym({ ao: 90 })), K(.25, sym({ ao: 90, af: 25 })), K(.5, sym({ ao: 105 })), K(.75, sym({ ao: 90, af: -25 })), K(1, sym({ ao: 90 }))] },
    twist: { dur: 2, k: [K(0, sym({ ao: 70, ae: 60 })), K(.25, Object.assign(sym({ ao: 70, ae: 60 }), { yaw: 40 })), K(.5, sym({ ao: 70, ae: 60 })), K(.75, Object.assign(sym({ ao: 70, ae: 60 }), { yaw: -40 })), K(1, sym({ ao: 70, ae: 60 }))] },
    hips: { dur: 2.4, k: [K(0, {}), K(.25, { roll: 10, tilt: -6 }), K(.5, { pitch: 8 }), K(.75, { roll: -10, tilt: 6 }), K(1, {})] },
    calf: { dur: 2, k: [K(0, {}), K(.45, { y: .22, heel: 1, aLo: 10, aRo: 10 }), K(.6, { y: .22, heel: 1, aLo: 10, aRo: 10 }), K(1, {})] },
    wallpush: { dur: 2.4, k: [K(0, Object.assign(sym({ af: 90 }), { pitch: 12 })), K(.5, Object.assign(sym({ af: 90, ae: 80 }), { pitch: 26 })), K(1, Object.assign(sym({ af: 90 }), { pitch: 12 }))] },
    box: { dur: 2, k: [K(0, {}), K(.25, { lLf: 30, lLk: 30, aRf: 30 }), K(.5, { lLo: 20, lRf: 20, lRk: 30, aLf: 30 }), K(.75, { lRo: 20, aRf: 30 }), K(1, {})] },
    legsw: { dur: 1.6, k: [K(0, sym({ ao: 40 })), K(.25, Object.assign(sym({ ao: 40 }), { lLf: 55, plant: 0 })), K(.5, sym({ ao: 40 })), K(.75, Object.assign(sym({ ao: 40 }), { lLf: -30, plant: 0 })), K(1, sym({ ao: 40 }))] },
    taps: { dur: 1.4, k: [K(0, {}), K(.25, { aLf: 80, aLe: 120, aLo: -40 }), K(.5, {}), K(.75, { aRf: 80, aRe: 120, aRo: -40 }), K(1, {})] },
    quad: { dur: 3, k: [K(0, {}), K(.3, { lLf: -20, lLk: 140, aLf: -40, aLe: 20, aRo: 30, plant: 0 }), K(.8, { lLf: -20, lLk: 140, aLf: -40, aLe: 20, aRo: 30, plant: 0 }), K(1, {})] },
    ham: { dur: 3, k: [K(0, {}), K(.4, Object.assign(sym({ af: 70 }), { pitch: 50, lLf: 25 })), K(.8, Object.assign(sym({ af: 70 }), { pitch: 50, lLf: 25 })), K(1, {})] },
    inch: { dur: 3.2, k: [K(0, {}), K(.4, Object.assign(sym({ af: 150 }), { pitch: 80 })), K(.7, Object.assign(sym({ af: 150 }), { pitch: 80 })), K(1, {})] },
    // floor moves: pitch 90 = lying face down, -90 = on the back
    plank: { dur: 3, k: [K(0, Object.assign(sym({ af: 70, ae: 0 }), { pitch: 78, floor: 1 })), K(.5, Object.assign(sym({ af: 70, ae: 0 }), { pitch: 78, floor: 1, nod: 6 })), K(1, Object.assign(sym({ af: 70, ae: 0 }), { pitch: 78, floor: 1 }))] },
    kplank: { dur: 3, k: [K(0, Object.assign(sym({ af: 75, lk: 80 }), { pitch: 72, floor: 1 })), K(.5, Object.assign(sym({ af: 75, lk: 80 }), { pitch: 72, floor: 1, nod: 6 })), K(1, Object.assign(sym({ af: 75, lk: 80 }), { pitch: 72, floor: 1 }))] },
    push: { dur: 2.2, k: [K(0, Object.assign(sym({ af: 80 }), { pitch: 76, floor: 1 })), K(.5, Object.assign(sym({ af: 40, ae: 80 }), { pitch: 84, floor: 1 })), K(1, Object.assign(sym({ af: 80 }), { pitch: 76, floor: 1 }))] },
    kneepush: { dur: 2.2, k: [K(0, Object.assign(sym({ af: 80, lk: 85 }), { pitch: 70, floor: 1 })), K(.5, Object.assign(sym({ af: 40, ae: 80, lk: 85 }), { pitch: 80, floor: 1 })), K(1, Object.assign(sym({ af: 80, lk: 85 }), { pitch: 70, floor: 1 }))] },
    climb: { dur: 1, k: [K(0, Object.assign(sym({ af: 78 }), { pitch: 76, floor: 1, lLf: 70, lLk: 90 })), K(.5, Object.assign(sym({ af: 78 }), { pitch: 76, floor: 1, lRf: 70, lRk: 90 })), K(1, Object.assign(sym({ af: 78 }), { pitch: 76, floor: 1, lLf: 70, lLk: 90 }))] },
    sideplank: { dur: 3, k: [K(0, { roll: 72, aLo: 70, aRo: 160, floor: 1 }), K(.5, { roll: 66, aLo: 70, aRo: 165, floor: 1 }), K(1, { roll: 72, aLo: 70, aRo: 160, floor: 1 })] },
    bridge: { dur: 3, k: [K(0, Object.assign(sym({ lf: 60, lk: 110, af: 10 }), { pitch: -90, floor: 1 })), K(.5, Object.assign(sym({ lf: 20, lk: 100, af: 10 }), { pitch: -50, floor: 1 })), K(1, Object.assign(sym({ lf: 60, lk: 110, af: 10 }), { pitch: -90, floor: 1 }))] },
    bridge1: { dur: 3, k: [K(0, Object.assign(sym({ lf: 60, lk: 110, af: 10 }), { pitch: -90, floor: 1, lRf: 90, lRk: 0 })), K(.5, Object.assign(sym({ lf: 20, lk: 100, af: 10 }), { pitch: -50, floor: 1, lRf: 50, lRk: 0 })), K(1, Object.assign(sym({ lf: 60, lk: 110, af: 10 }), { pitch: -90, floor: 1, lRf: 90, lRk: 0 }))] },
    deadbug: { dur: 2.4, k: [K(0, Object.assign(sym({ af: 170, lf: 90, lk: 90 }), { pitch: -90, floor: 1 })), K(.25, Object.assign(sym({ af: 170, lf: 90, lk: 90 }), { pitch: -90, floor: 1, aLf: 230, lRf: 20, lRk: 0 })), K(.5, Object.assign(sym({ af: 170, lf: 90, lk: 90 }), { pitch: -90, floor: 1 })), K(.75, Object.assign(sym({ af: 170, lf: 90, lk: 90 }), { pitch: -90, floor: 1, aRf: 230, lLf: 20, lLk: 0 })), K(1, Object.assign(sym({ af: 170, lf: 90, lk: 90 }), { pitch: -90, floor: 1 }))] },
    bicycle: { dur: 1.4, k: [K(0, Object.assign(sym({ af: 150, ae: 120 }), { pitch: -70, floor: 1, lLf: 90, lLk: 90, lRf: 30, roll: 12 })), K(.5, Object.assign(sym({ af: 150, ae: 120 }), { pitch: -70, floor: 1, lRf: 90, lRk: 90, lLf: 30, roll: -12 })), K(1, Object.assign(sym({ af: 150, ae: 120 }), { pitch: -70, floor: 1, lLf: 90, lLk: 90, lRf: 30, roll: 12 }))] },
    birddog: { dur: 3, k: [K(0, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1 })), K(.5, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1, aLf: 175, lRf: 8, lRk: 0, nod: 22 })), K(1, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1 }))] },
    superman: { dur: 2.4, k: [K(0, Object.assign(sym({ af: 170 }), { pitch: 90, floor: 1 })), K(.5, Object.assign(sym({ af: 185, lf: -15 }), { pitch: 84, floor: 1, nod: -10 })), K(1, Object.assign(sym({ af: 170 }), { pitch: 90, floor: 1 }))] },
    cobra: { dur: 3, k: [K(0, Object.assign(sym({ af: 40, ae: 60 }), { pitch: 90, floor: 1 })), K(.5, Object.assign(sym({ af: 70, ae: 10 }), { pitch: 60, floor: 1, nod: -15, lf: -25 })), K(1, Object.assign(sym({ af: 40, ae: 60 }), { pitch: 90, floor: 1 }))] },
    child: { dur: 3, k: [K(0, Object.assign(sym({ af: 165, lf: 140, lk: 150 }), { pitch: 100, floor: 1 })), K(.5, Object.assign(sym({ af: 170, lf: 140, lk: 150 }), { pitch: 104, floor: 1 })), K(1, Object.assign(sym({ af: 165, lf: 140, lk: 150 }), { pitch: 100, floor: 1 }))] },
    spinal: { dur: 3, k: [K(0, Object.assign(sym({ ao: 90 }), { pitch: -90, floor: 1, lLf: 90, lLk: 90 })), K(.5, Object.assign(sym({ ao: 90 }), { pitch: -90, floor: 1, lLf: 90, lLk: 90, lLo: -45 })), K(1, Object.assign(sym({ ao: 90 }), { pitch: -90, floor: 1, lLf: 90, lLk: 90 }))] },
    // Tarek's 20-minute library (22 Dec)
    sidelunge: { dur: 3, k: [K(0, {}), K(.2, { lLo: 30, plant: 0 }), K(.45, { y: -.38, lLo: 30, lRf: 40, lRk: 80, pitch: 14, aLf: 60, aRf: 60, aLe: 60, aRe: 60, plant: 0 }), K(.55, { y: -.38, lLo: 30, lRf: 40, lRk: 80, pitch: 14, aLf: 60, aRf: 60, aLe: 60, aRe: 60, plant: 0 }), K(.75, {}), K(.85, { lRo: 30, plant: 0 }), K(1, {})] },
    goodmorning: { dur: 3, k: [K(0, sym({ ao: 30, ae: 110 })), K(.45, Object.assign(sym({ ao: 30, ae: 110, lk: 12 }), { pitch: 38, nod: -6 })), K(.6, Object.assign(sym({ ao: 30, ae: 110, lk: 12 }), { pitch: 38, nod: -6 })), K(1, sym({ ao: 30, ae: 110 }))] },
    kneeelbow: { dur: 1.6, k: [K(0, sym({ ao: 70, ae: 130 })), K(.25, Object.assign(sym({ ao: 70, ae: 130 }), { lLf: 80, lLk: 90, roll: -10, yaw: 20, aRf: 40 })), K(.5, sym({ ao: 70, ae: 130 })), K(.75, Object.assign(sym({ ao: 70, ae: 130 }), { lRf: 80, lRk: 90, roll: 10, yaw: -20, aLf: 40 })), K(1, sym({ ao: 70, ae: 130 }))] },
    shoulders: { dur: 2, k: [K(0, {}), K(.25, { y: .05, aLo: 8, aRo: 8 }), K(.5, { aLf: -15, aRf: -15 }), K(.75, { y: -.02 }), K(1, {})] },
    sideleg: { dur: 1.8, k: [K(0, sym({ ao: 35 })), K(.5, Object.assign(sym({ ao: 35 }), { lLo: 42, roll: -6, plant: 0 })), K(1, sym({ ao: 35 }))] },
    wallsit: { dur: 3, k: [K(0, Object.assign(sym({ af: 0 }), { y: -.7, pitch: 4 })), K(.5, Object.assign(sym({ af: 0 }), { y: -.72, pitch: 4, nod: 4 })), K(1, Object.assign(sym({ af: 0 }), { y: -.7, pitch: 4 }))] },
    skater: { dur: 1.4, k: [K(0, { roll: -6, yaw: 15, lRf: -30, lRk: 50, aLf: 50, aRf: -30, y: -.12, plant: 0 }), K(.5, { y: .12, plant: 0 }), K(1, { roll: 6, yaw: -15, lLf: -30, lLk: 50, aRf: 50, aLf: -30, y: -.12, plant: 0 })] },
    stepskate: { dur: 2, k: [K(0, { yaw: 15, lRf: -25, lRk: 40, aLf: 45, aRf: -25, y: -.08, plant: 0 }), K(.5, {}), K(1, { yaw: -15, lLf: -25, lLk: 40, aRf: 45, aLf: -25, y: -.08, plant: 0 })] },
    burpee: { dur: 2.4, k: [K(0, {}), K(.25, Object.assign(sym({ af: 85 }), { y: -.55, pitch: 18 })), K(.45, Object.assign(sym({ af: 80 }), { pitch: 76, floor: 1 })), K(.6, Object.assign(sym({ af: 85 }), { y: -.55, pitch: 18 })), K(.8, Object.assign(sym({ af: 170 }), { y: .3, plant: 0 })), K(1, {})] },
    catcow: { dur: 4, k: [K(0, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1 })), K(.35, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1, pitch: 96, nod: -14 })), K(.75, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1, pitch: 84, nod: 34 })), K(1, Object.assign(sym({ af: 90, lf: 120, lk: 120 }), { pitch: 90, nod: 15, floor: 1 }))] },
    hipflex: { dur: 4, k: [K(0, { y: -.55, lLf: 70, lLk: 80, lRf: -20, lRk: 100, plant: 0, aLf: 0, aRf: 160 }), K(.5, { y: -.6, lLf: 78, lLk: 85, lRf: -30, lRk: 100, plant: 0, aRf: 170, pitch: -4 }), K(1, { y: -.55, lLf: 70, lLk: 80, lRf: -20, lRk: 100, plant: 0, aLf: 0, aRf: 160 })] },
    crunch: { dur: 1.8, k: [K(0, Object.assign(sym({ lf: 60, lk: 110, af: 160, ae: 120 }), { pitch: -90, floor: 1 })), K(.45, Object.assign(sym({ lf: 60, lk: 110, af: 160, ae: 120 }), { pitch: -62, floor: 1, nod: 12 })), K(.6, Object.assign(sym({ lf: 60, lk: 110, af: 160, ae: 120 }), { pitch: -62, floor: 1, nod: 12 })), K(1, Object.assign(sym({ lf: 60, lk: 110, af: 160, ae: 120 }), { pitch: -90, floor: 1 }))] },
    hkmarch: { dur: 1.3, k: [K(0, {}), K(.25, { lLf: 80, lLk: 90, aRf: 50, aRe: 60, aLf: -30, aLe: 30 }), K(.5, {}), K(.75, { lRf: 80, lRk: 90, aLf: 50, aLe: 60, aRf: -30, aRe: 30 }), K(1, {})] },
    updown: { dur: 3.2, k: [K(0, Object.assign(sym({ af: 35, ae: 90 }), { pitch: 86, floor: 1 })), K(.25, Object.assign(sym({ af: 35, ae: 90 }), { pitch: 82, floor: 1, aLf: 80, aLe: 0, roll: 6 })), K(.5, Object.assign(sym({ af: 80, ae: 0 }), { pitch: 76, floor: 1 })), K(.75, Object.assign(sym({ af: 80, ae: 0 }), { pitch: 82, floor: 1, aLf: 35, aLe: 90, roll: -6 })), K(1, Object.assign(sym({ af: 35, ae: 90 }), { pitch: 86, floor: 1 }))] },
    pike: { dur: 2.4, k: [K(0, Object.assign(sym({ af: 150 }), { pitch: 95 })), K(.5, Object.assign(sym({ af: 120, ae: 70 }), { pitch: 112, nod: -10 })), K(1, Object.assign(sym({ af: 150 }), { pitch: 95 }))] },
    snowangel: { dur: 3, k: [K(0, Object.assign(sym({ af: -10, ao: 10 }), { pitch: 90, floor: 1, nod: -8 })), K(.5, Object.assign(sym({ af: -10, ao: 165 }), { pitch: 90, floor: 1, nod: -8 })), K(1, Object.assign(sym({ af: -10, ao: 10 }), { pitch: 90, floor: 1, nod: -8 }))] },
    stepburpee: { dur: 3.4, k: [K(0, {}), K(.2, Object.assign(sym({ af: 85 }), { y: -.55, pitch: 18 })), K(.32, Object.assign(sym({ af: 80 }), { pitch: 60, floor: 1, lLf: 60, lLk: 80 })), K(.42, Object.assign(sym({ af: 80 }), { pitch: 76, floor: 1 })), K(.55, Object.assign(sym({ af: 80 }), { pitch: 76, floor: 1 })), K(.67, Object.assign(sym({ af: 80 }), { pitch: 60, floor: 1, lRf: 60, lRk: 80 })), K(.78, Object.assign(sym({ af: 85 }), { y: -.55, pitch: 18 })), K(.92, sym({ af: 40 })), K(1, {})] },
    water: { dur: 2, k: [K(0, {}), K(.4, { aRf: 120, aRe: 120, nod: -15 }), K(.7, { aRf: 120, aRe: 120, nod: -15 }), K(1, {})] }
  };
  const ALIAS = { marchslow: 'march', gmslow: 'goodmorning', ham: 'ham', walk: 'march', mvEasyWalk: 'march', mvBrisk: 'hknees', mvCool: 'march' };
  function sample(name, u) {
    const m = M[name] || M[ALIAS[name]] || M.idle, k = m.k;
    let i = 1; while (i < k.length - 1 && k[i][0] < u) i++;
    const [t0, a] = k[i - 1], [t1, b] = k[i], w = ease(Math.min(1, Math.max(0, (u - t0) / ((t1 - t0) || 1))));
    const o = Object.assign({}, P0);
    for (const c in P0) { const x = a[c] != null ? a[c] : P0[c], y = b[c] != null ? b[c] : P0[c]; o[c] = x + (y - x) * w; }
    return o;
  }
  const has = name => !!(M[name] || M[ALIAS[name]]);
  const dur = name => (M[name] || M[ALIAS[name]] || M.idle).dur;

  // ---- skeleton ----
  function rig(scene) {
    const g = n => scene.getObjectByName(n);
    const R = { scene, root: g('root'), torso: g('torso'), head: g('head') };
    if (!R.root || !R.torso) return null;
    ['upperarmL', 'forearmL', 'thighL', 'shinL', 'footL', 'upperarmR', 'forearmR', 'thighR', 'shinR', 'footR'].forEach(n => { R[n] = g(n); });
    scene.updateMatrixWorld(true);
    R.rest = {}; R.restW = {}; R.restPos = {};
    const wq = new Q(), wp = new V3();
    for (const n of ['root', 'torso', 'head', 'upperarmL', 'forearmL', 'thighL', 'shinL', 'footL', 'upperarmR', 'forearmR', 'thighR', 'shinR', 'footR']) {
      const o = R[n]; if (!o) return null;
      R.rest[n] = { q: o.quaternion.clone(), p: o.position.clone() };
      R.restW[n] = o.getWorldQuaternion(wq).clone(); R.restPos[n] = o.getWorldPosition(wp).clone();
    }
    // where each foot sits in its shin's frame, so shoes follow the legs
    const inv = new THREE.Matrix4();
    R.footInShin = {};
    for (const s of ['L', 'R']) { inv.copy(R['shin' + s].matrixWorld).invert(); R.footInShin[s] = R.restPos['foot' + s].clone().applyMatrix4(inv); }
    R.hipY = R.restPos.torso.y;
    R.side = { L: Math.sign(R.restPos.thighL.x) || -1, R: Math.sign(R.restPos.thighR.x) || 1 };
    R.len = { L1: R.restPos.thighL.distanceTo(R.restPos.shinL), L2: R.restPos.shinL.distanceTo(R.restPos.footL) };
    return R;
  }
  // Put a bone at world orientation W = B * delta * restWorld, given its parent's current world orientation.
  const tq = new Q(), pq = new Q();
  function setW(R, n, Wq) { R[n].parent.getWorldQuaternion(pq); R[n].quaternion.copy(pq.invert().multiply(Wq)); R[n].updateMatrixWorld(true); }
  const qX = a => new Q().setFromAxisAngle(new V3(1, 0, 0), a), qY = a => new Q().setFromAxisAngle(new V3(0, 1, 0), a), qZ = a => new Q().setFromAxisAngle(new V3(0, 0, 1), a);
  // limb swing: forward f (towards the viewer, +z) and out o (away from the body side), in the body's own frame
  const swing = (f, o, s) => qZ(s * o * D).premultiply(qX(-f * D));
  function apply(R, p, extra) {
    extra = extra || {};
    const B = new Q().setFromEuler(new E(p.pitch * D, p.yaw * D + (extra.turn || 0) + (p.floor > .5 ? Math.PI / 2 : 0), -p.roll * D, 'YXZ'));
    // body: the torso carries head, arms and legs
    R.root.quaternion.copy(R.rest.root.q); R.root.position.copy(R.rest.root.p); R.root.updateMatrixWorld(true);
    setW(R, 'torso', B.clone().multiply(R.restW.torso));
    // hips move: standing moves lower/raise, floor moves are laid on the floor below
    const tp = R.restPos.torso.clone(); tp.y += p.y;
    const inv = new THREE.Matrix4().copy(R.torso.parent.matrixWorld).invert();
    R.torso.position.copy(tp.applyMatrix4(inv)); R.torso.updateMatrixWorld(true);
    setW(R, 'head', B.clone().multiply(qX(-p.nod * D)).multiply(qZ(p.tilt * D)).multiply(R.restW.head));
    for (const s of ['L', 'R']) {
      const sd = R.side[s];
      const up = swing(p['a' + s + 'f'], p['a' + s + 'o'], sd);
      setW(R, 'upperarm' + s, B.clone().multiply(up).multiply(R.restW['upperarm' + s]));
      setW(R, 'forearm' + s, B.clone().multiply(up).multiply(qX(-p['a' + s + 'e'] * D)).multiply(R.restW['forearm' + s]));
      let f = p['l' + s + 'f'], k = p['l' + s + 'k'];
      // keep feet on the floor for standing moves: solve the leg so the foot stays where it stood
      if (p.plant && !p.floor && f === 0 && k === 0 && (Math.abs(p.y) > .01 || Math.abs(p.pitch) > .5)) {
        const hip = R['thigh' + s].getWorldPosition(new V3());
        const foot = R.restPos['foot' + s].clone(); foot.y += p.heel * .2;
        const dy = foot.y - hip.y, dz = foot.z - hip.z, d = Math.min(Math.hypot(dy, dz), R.len.L1 + R.len.L2 - 1e-3);
        const a = Math.atan2(dz, -dy), c = Math.acos(Math.min(1, Math.max(-1, (R.len.L1 * R.len.L1 + d * d - R.len.L2 * R.len.L2) / (2 * R.len.L1 * d))));
        const th = a + c; // knee forward
        const kz = hip.z + R.len.L1 * Math.sin(th), ky = hip.y - R.len.L1 * Math.cos(th);
        const sh = Math.atan2(foot.z - kz, -(foot.y - ky));
        f = th / D + p.pitch; k = (th - sh) / D; // in body frame the body pitch is taken back out
        f -= p.pitch;
        const Wt = qX(-th).multiply(R.restW['thigh' + s]);
        setW(R, 'thigh' + s, Wt);
        setW(R, 'shin' + s, qX(-th).multiply(qX((th - sh))).multiply(R.restW['shin' + s]));
      } else {
        const lg = swing(f, p['l' + s + 'o'], sd);
        setW(R, 'thigh' + s, B.clone().multiply(lg).multiply(R.restW['thigh' + s]));
        setW(R, 'shin' + s, B.clone().multiply(lg).multiply(qX(k * D)).multiply(R.restW['shin' + s]));
      }
      // shoe follows the ankle; flat on the floor when standing
      const fp = R.footInShin[s].clone().applyMatrix4(R['shin' + s].matrixWorld);
      const fw = p.floor ? R['shin' + s].getWorldQuaternion(new Q()).multiply(R.restW['shin' + s].clone().invert()).multiply(R.restW['foot' + s]) : qY(B.y ? 0 : 0).multiply(R.restW['foot' + s]);
      if (!p.floor && p.heel) fw.premultiply(qX(-p.heel * 25 * D));
      const pinv = new THREE.Matrix4().copy(R['foot' + s].parent.matrixWorld).invert();
      R['foot' + s].position.copy(fp.applyMatrix4(pinv));
      setW(R, 'foot' + s, fw);
    }
    // floor moves: rest the lowest point on the floor
    if (p.floor) {
      R.scene.updateMatrixWorld(true);
      const pts = ['footL', 'footR', 'forearmL', 'forearmR', 'head', 'torso', 'shinL', 'shinR'].map(n => R[n].getWorldPosition(new V3()));
      { const hq = R.head.getWorldQuaternion(new Q()).multiply(R.restW.head.clone().invert()); pts.push(R.head.getWorldPosition(new V3()).add(new V3(0, 1.75, 0).applyQuaternion(hq))); pts.push(R.head.getWorldPosition(new V3()).add(new V3(0, .9, 0).applyQuaternion(hq))); }
      ['L', 'R'].forEach(s => { const h = new V3(0, -.42, 0).applyQuaternion(R['forearm' + s].getWorldQuaternion(new Q()).multiply(R.restW['forearm' + s].clone().invert())); pts.push(R['forearm' + s].getWorldPosition(new V3()).add(h)); });
      const low = Math.min.apply(null, pts.map(v => v.y)) - .14;
      const cx = (Math.min.apply(null, pts.map(v => v.x)) + Math.max.apply(null, pts.map(v => v.x))) / 2, cz = (Math.min.apply(null, pts.map(v => v.z)) + Math.max.apply(null, pts.map(v => v.z))) / 2;
      const sh = new V3(-cx, -low, -cz), wm = new THREE.Matrix4();
      for (const n of ['torso', 'footL', 'footR']) { wm.copy(R[n].parent.matrixWorld).invert(); const w = R[n].getWorldPosition(new V3()).add(sh); R[n].position.copy(w.applyMatrix4(wm)); R[n].updateMatrixWorld(true); }
    }
  }
  function reset(R) { for (const n in R.rest) { R[n].quaternion.copy(R.rest[n].q); R[n].position.copy(R.rest[n].p); } R.scene.updateMatrixWorld(true); }
  return { M, sample, has, dur, rig, apply, reset };
}
