/* Slice Party by Sami (team), copied from his final version 22 Dec (with Lina's art). Karim's changes: dress-up pictures from ../dress/, days capped at the app day (window.SP_MAX). */
/* Slice Party: a Shawki mini-game. Original design for review. */
(() => {
const $ = id => document.getElementById(id);
const W = 420, H = 720;
const TEMPO = [100, 108, 104, 112, 106, 116, 120, 110, 118, 112, 122, 114, 120, 126, 116, 124, 118, 128, 120, 126, 130, 122, 128, 120, 132, 124, 130, 134, 126, 136];
let BPM = 112, BEAT = 60 / BPM, BAR = BEAT * 4, LOOP = BAR * 8;
function setTempo(day) { BPM = TEMPO[day - 1] || 112; BEAT = 60 / BPM; BAR = BEAT * 4; LOOP = BAR * 8; }
const stemPath = s => 'audio/t' + BPM + '/' + s + '.mp3';
const ov = $('sp-ov'), cv = $('sp-cv'), cx = cv.getContext('2d');
const TAU = Math.PI * 2, rnd = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];

/* ---------- images ---------- */
const IM = {};
['pk_drop'].forEach(n => { const i = new Image(); i.src = 'img/' + n + '.webp'; IM[n] = i; });
const ok = i => i && i.complete && i.naturalWidth;
/* Lina's flat 2D game art */
const ART = {}, ARTS = ['apple', 'gold', 'kiwi', 'lemon', 'melon', 'orange', 'pine', 'tomato'].flatMap(f => ['fruit_' + f + '_whole', 'fruit_' + f + '_half_a', 'fruit_' + f + '_half_b', 'splash_' + f])
  .concat(['fruit_grape_bunch', 'fruit_grape_whole', 'fruit_grape_half_a', 'fruit_grape_half_b', 'splash_grape', 'splash_water', 'drop_water', 'item_phone', 'item_sock', 'item_alarm', 'item_cloud', 'item_popper',
    'boss_melon', 'boss_melon_angry', 'boss_orange', 'boss_pine', 'slash_citrus', 'slash_fever', 'slash_bonk', 'combo_burst', 'pop_ring_citrus']);
function art(n) { let i = ART[n]; if (!i) { i = ART[n] = new Image(); i.src = 'img/art/' + n + '.webp'; } return ok(i) ? i : null; }
const preloadArt = () => ARTS.forEach(art);
function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
const lerp = (a, b, k) => a + (b - a) * k;

/* ---------- Shawki: Lina's 3D Slim body, wearing the look picked in Dress up ---------- */
const IW = 657, IH = 686, FIT_LONG = { hero: 1, hoodie: 1 };
const COVER = ['chef', 'party', 'beanie', 'cap', 'crown', 'flowers'];
const LOOKS = [
  ['Chef', { base: 'cream', hat: 'chef', fit: 'chef', shoe: 'lemon', face: ['stache'] }],
  ['Superhero', { base: 'sky', hair: 'quiff', back: 'cape', fit: 'hero', eye: 'square', shoe: 'tang' }],
  ['Disco', { base: 'lilac', hair: 'afro', eye: 'heart', neck: 'gold', shoe: 'lemon', face: ['sparkle'] }],
  ['Sweet', { base: 'peach', hair: 'pigtails', neck: 'bowtie', fit: 'overalls', face: ['freckles'], shoe: 'sky' }],
  ['Angel', { base: 'cream', hair: 'curls', hat: 'halo', back: 'angel', neck: 'pearls', shoe: 'sky' }],
  ['Rainbow', { base: 'sky', hair: 'rainbow', eye: 'round', fit: 'hoodie', shoe: 'lemon' }],
  ['Party', { base: 'mint', hat: 'party', eye: 'heart', neck: 'lei', face: ['sparkle'], shoe: 'tang' }],
  ['Gym', { base: 'leaf', hair: 'spiky', hat: 'phones', fit: 'sport', shoe: 'lemon' }],
  ['Cozy', { base: 'peach', hat: 'beanie', neck: 'scarf', fit: 'hoodie', face: ['freckles'], shoe: 'sky' }],
  ['Rich', { base: 'lemon', hat: 'crown', eye: 'sun', neck: 'gold', fit: 'overalls', shoe: 'tang' }],
  ['Space', { base: 'mint', hat: 'cap', back: 'jet', eye: 'round', shoe: 'sky' }],
  ['Garden', { base: 'leaf', hair: 'bun', hat: 'flowers', back: 'butterfly', neck: 'lei', face: ['freckles'] }]
];
const LKEY = 'shawki-dress';
const blank = () => ({ base: 'cream', hair: null, hat: null, eye: null, neck: null, fit: null, back: null, face: [], shoe: null });
function readLook() { try { const s = JSON.parse(localStorage.getItem(LKEY) || 'null'); if (s && s.base) return Object.assign(blank(), s); } catch (e) {} return blank(); }
function saveLook(st) { try { localStorage.setItem(LKEY, JSON.stringify(st)); } catch (e) {} }
const DIMG = {};
function dimg(cat, id) {
  const k = cat + '_' + id;
  if (!DIMG[k]) { const i = new Image(); DIMG[k] = new Promise(res => { i.onload = () => res(i); i.onerror = () => res(null); i.src = '../dress/' + k + '.webp'; if (i.complete && i.naturalWidth) res(i); }); }
  return DIMG[k];
}
const LOOK = { key: '', ready: false, st: null, parts: null, skin: '#FBF6DD', glasses: false };
/* pivots in Lina's render (657 x 686): feet 650, hips 484, neck 302 */
const PV = { cx: 320, foot: 650, hip: 484, lhip: [296, 488], rhip: [344, 488], neck: [318, 302], eyes: [[301.5, 237.5, 17], [348, 232.5, 16]] };
async function buildLook(st) {
  const key = JSON.stringify(st); if (LOOK.key === key && (LOOK.ready || LOOK.busy)) return;
  LOOK.key = key; LOOK.busy = true;
  const want = [['base', st.base]]; ['back', 'shoe', 'fit', 'neck', 'hair', 'eye', 'hat'].forEach(c => { if (st[c] && !(c === 'hair' && st.hat && COVER.includes(st.hat))) want.push([c, st[c]]); });
  (st.face || []).forEach(f => want.push(['face', f]));
  const imgs = {}; await Promise.all(want.map(([c, id]) => dimg(c, id).then(i => { if (i) (imgs[c] = imgs[c] || []).push(i); })));
  if (LOOK.key !== key) return;
  if (!imgs.base && st.base !== 'cream') { const c = await dimg('base', 'cream'); if (c) imgs.base = [c]; }
  if (!imgs.base) { LOOK.busy = false; return; }
  const P = { back: mk(IW, IH), legL: mk(IW, IH), legR: mk(IW, IH), torso: mk(IW, IH), head: mk(IW, IH), neck: mk(IW, IH) };
  const put = (cv, img, x, y, w, h) => { const g = cv.getContext('2d'); g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.drawImage(img, 0, 0); g.restore(); };
  const legs = img => { put(P.legL, img, 0, 470, PV.cx, IH - 470); put(P.legR, img, PV.cx, 470, IW - PV.cx, IH - 470); };
  const L = c => imgs[c] || [];
  L('back').forEach(i => put(P.back, i, 0, 0, IW, IH));
  /* body: head, torso and legs overlap a little so no gaps show when they move */
  const base = imgs.base[0];
  put(P.head, base, 0, 0, IW, 308); put(P.torso, base, 0, 294, IW, 494 - 294);
  put(P.legL, base, 0, 470, PV.cx, 642 - 470); put(P.legR, base, PV.cx, 470, IW - PV.cx, 642 - 470);
  L('shoe').forEach(legs);
  L('fit').forEach(i => { if (FIT_LONG[st.fit]) { put(P.torso, i, 0, 0, IW, 494); legs(i); } else put(P.torso, i, 0, 0, IW, IH); });
  L('neck').forEach(i => put(P.neck, i, 0, 0, IW, IH));
  ['face', 'hair', 'eye', 'hat'].forEach(c => L(c).forEach(i => put(P.head, i, 0, 0, IW, IH)));
  /* skin colour above the eyes, for blinks */
  try { const d = P.head.getContext('2d').getImageData(324, 206, 1, 1).data; LOOK.skin = `rgb(${d[0]},${d[1]},${d[2]})`; } catch (e) {}
  LOOK.parts = P; LOOK.st = st; LOOK.glasses = !!st.eye; LOOK.ready = true; LOOK.busy = false;
  if (LOOK.onReady) LOOK.onReady();
}
/* a still picture of the look, for the menus */
function lookStill(w) {
  if (!LOOK.ready) return '';
  const h = Math.round(w * 1.25), c = mk(w, h), g = c.getContext('2d'), P = LOOK.parts, k = w / 330;
  g.scale(k, k); g.translate(-155, -10);
  for (const p of ['back', 'legL', 'legR', 'torso', 'head', 'neck']) g.drawImage(P[p], 0, 0);
  try { return c.toDataURL('image/png'); } catch (e) { return ''; }
}

const CH = { cur: null, react: null, blinkAt: 2, blink: -9 };
/* pose (Lina's render units): x sway, y hop (up is negative), squash, torso tilt, head tilt, legs out, legs up, turn */
function basePose() { return { x: 0, y: 0, sq: 1, tilt: 0, head: 0, lL: 0, rL: 0, lU: 0, rU: 0, turn: 1, eyes: 'open' }; }
function targetPose(t, beat, p, st) {
  const P = basePose(), b = Math.max(0, beat), bar = Math.floor(b / 4), alt = b % 2 ? 1 : -1;
  const down = (Math.cos(p * TAU) + 1) / 2, s = Math.sin(p * Math.PI);
  const m = st.fever ? 4 : bar % 4;
  P.y = 12 * down; P.sq = 1 - .05 * down;
  if (m === 0) { /* bounce: hop on every beat, kick one leg */
    P.y = 12 * down - 34 * s; P.sq = 1 - .06 * down + .03 * s;
    P.lL = alt < 0 ? 20 * s : 3 * s; P.rL = alt > 0 ? 20 * s : 3 * s; P.lU = alt < 0 ? 14 * s : 0; P.rU = alt > 0 ? 14 * s : 0;
    P.tilt = alt * 4 * s; P.head = -alt * 7 * s;
  } else if (m === 1) { /* side step: sway over two beats, lift the trailing foot */
    const ph = (b + p) * Math.PI;
    P.x = 30 * Math.sin(ph); P.tilt = -7 * Math.cos(ph); P.head = 9 * Math.sin(ph);
    P.lL = Math.max(0, Math.cos(ph)) * 18; P.rL = Math.max(0, -Math.cos(ph)) * 18; P.lU = P.lL * .7; P.rU = P.rL * .7;
  } else if (m === 2) { /* head bop: deep knee dips, nod to the beat */
    P.y = 22 * down; P.sq = 1 - .08 * down; P.tilt = alt * 5; P.head = alt * (4 + 13 * down); P.lL = P.rL = 5 + 4 * down;
  } else if (m === 3) { /* spin on the first beat of the bar, then bounce */
    if (b % 4 === 0) { P.turn = Math.cos(p * TAU); P.y = -58 * s; P.lL = P.rL = 10 * s; P.lU = P.rU = 18 * s; }
    else { P.y = 12 * down - 26 * s; P.lL = alt < 0 ? 16 * s : 0; P.rL = alt > 0 ? 16 * s : 0; P.tilt = alt * 3 * s; P.head = -alt * 6 * s; }
  }
  if (m === 4) { /* fever: big jumps, legs wide */
    P.y = 14 * down - 62 * s; P.lL = P.rL = 24 * s; P.lU = P.rU = 10 * s; P.tilt = alt * 6 * s; P.head = -alt * 10 * s; P.eyes = 'happy';
  }
  const r = CH.react;
  if (r) {
    const u = (t - r.t0) / r.dur;
    if (u >= 1) CH.react = null;
    else if (r.type === 'cheer') { const j = Math.sin(u * Math.PI); P.y = -90 * j; P.lL = P.rL = 28 * j; P.lU = P.rU = 12 * j; P.tilt = 0; P.head = 0; P.turn = 1; P.eyes = 'happy'; }
    else if (r.type === 'chop') { const k = u < .3 ? u / .3 : 1 - (u - .3) / .7, sd = r.side || 1; P.tilt += sd * 9 * k; P.head += sd * 12 * k; P.x += sd * 10 * k; }
    else if (r.type === 'bonk') { const k = 1 - u; P.tilt = Math.sin(u * 30) * 13 * k; P.head = -P.tilt * 1.4; P.sq = 1 - .1 * k; P.y = 10 * k; P.lL = P.rL = 8 * k; P.turn = 1; P.eyes = 'dizzy'; }
    else if (r.type === 'tickle') { const k = 1 - u; P.tilt = Math.sin(t * 34) * 8 * k; P.head = Math.sin(t * 34 + 1) * 12 * k; P.y = -Math.abs(Math.sin(t * 17)) * 16 * k; P.lL = P.rL = 6; P.turn = 1; P.eyes = 'happy'; }
  }
  if (st.over) { const j = Math.abs(Math.sin(t * 5)); P.y = -70 * j; P.lL = P.rL = 22 * j; P.tilt = 0; P.turn = 1; P.eyes = 'happy'; }
  if (P.eyes === 'open' && t - CH.blink < .12) P.eyes = 'blink';
  return P;
}
function stepPose(T, dt) {
  if (!CH.cur) { CH.cur = T; return T; }
  const c = CH.cur, k = 1 - Math.exp(-dt * 20);
  for (const key in T) if (typeof T[key] === 'number') c[key] = lerp(c[key], T[key], key === 'turn' ? Math.min(1, k * 2) : k);
  c.eyes = T.eyes; return c;
}
function drawEyes(P) {
  if (P.eyes === 'open' || LOOK.glasses) return;
  for (const [ex, ey, er] of PV.eyes) {
    cx.fillStyle = LOOK.skin; cx.beginPath(); cx.ellipse(ex, ey, er + 3, er + 4, 0, 0, TAU); cx.fill();
    cx.strokeStyle = '#B0301C'; cx.lineWidth = 6; cx.lineCap = 'round'; cx.beginPath();
    if (P.eyes === 'happy') cx.arc(ex, ey + 6, 11, Math.PI + .35, -.35);
    else if (P.eyes === 'blink') { cx.moveTo(ex - 12, ey + 1); cx.quadraticCurveTo(ex, ey + 8, ex + 12, ey + 1); }
    else if (P.eyes === 'dizzy') { for (let a = 0; a < 10; a += .3) { const rr2 = a * 1.5; a ? cx.lineTo(ex + Math.cos(a) * rr2, ey + Math.sin(a) * rr2) : cx.moveTo(ex, ey); } }
    cx.stroke();
  }
}
/* draw Shawki with feet at (x,y), body about hpx tall */
function drawShawkiChar(x, y, hpx, P, glow) {
  if (!LOOK.ready) return;
  const S = LOOK.parts, k = hpx / 560, turn = Math.abs(P.turn) < .12 ? (P.turn < 0 ? -.12 : .12) : P.turn;
  cx.save(); cx.translate(x, y); cx.scale(k, k);
  /* ground shadow shrinks as he jumps */
  const lift = Math.max(0, -P.y);
  cx.fillStyle = 'rgba(15,59,51,.24)'; cx.beginPath(); cx.ellipse(P.x * .6, 4, Math.max(40, 92 - lift * .45), 15, 0, 0, TAU); cx.fill();
  cx.translate(P.x, P.y); cx.scale(turn * (2 - P.sq), P.sq); cx.translate(-PV.cx, -PV.foot);
  if (glow) { cx.shadowColor = glow; cx.shadowBlur = 30; }
  const torso = () => { cx.translate(PV.cx, PV.hip); cx.rotate(P.tilt * Math.PI / 180); cx.translate(-PV.cx, -PV.hip); };
  cx.save(); torso(); cx.drawImage(S.back, 0, 0); cx.restore();
  for (const [part, pv, ang, up, side] of [['legL', PV.lhip, P.lL, P.lU, 1], ['legR', PV.rhip, P.rL, P.rU, -1]]) {
    cx.save(); cx.translate(pv[0], pv[1] - up); cx.rotate(side * ang * Math.PI / 180); cx.translate(-pv[0], -pv[1]); cx.drawImage(S[part], 0, 0); cx.restore();
  }
  cx.save(); torso(); cx.drawImage(S.torso, 0, 0);
  cx.save(); cx.translate(PV.neck[0], PV.neck[1]); cx.rotate(P.head * Math.PI / 180); cx.translate(-PV.neck[0], -PV.neck[1]);
  cx.drawImage(S.head, 0, 0); cx.shadowBlur = 0; drawEyes(P); cx.restore();
  cx.shadowBlur = 0; cx.drawImage(S.neck, 0, 0);
  cx.restore();
  cx.restore();
}
/* ---------- audio: funky loop in layers + sound effects ---------- */
let AC = null, OUT = null, muted = localStorage.getItem('sp-mute') === '1';
const STEMS = ['drums', 'bass', 'keys', 'horns', 'fever'], BUF = {};
let MUS = null, songStartAudio = 0, songStartPerf = 0, audioClock = false;
function actx() {
  if (!AC) {
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
    AC = new C(); const comp = AC.createDynamicsCompressor(); comp.threshold.value = -12; comp.ratio.value = 4;
    OUT = AC.createGain(); OUT.gain.value = .95; comp.connect(OUT).connect(AC.destination); AC.comp = comp;
  }
  if (AC.state === 'suspended') AC.resume();
  return AC;
}
const load = p => BUF[p] || (BUF[p] = fetch(p).then(r => r.arrayBuffer()).then(a => new Promise((res, rej) => actx().decodeAudioData(a, res, rej))));
function preload() { if (!actx()) return; STEMS.forEach(s => load(stemPath(s)).catch(() => {})); ['slice', 'splat', 'ding', 'bonk', 'fever', 'pop', 'thump', 'cheer', 'giggle'].forEach(s => load('audio/sfx_' + s + '.mp3').catch(() => {})); }
async function sfx(n, rate = 1, vol = 1) {
  if (muted || !AC) return;
  try { const b = await load('audio/sfx_' + n + '.mp3'), s = AC.createBufferSource(), g = AC.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(AC.comp); s.start(); } catch (e) {}
}
function firstSound(b) { const d = b.getChannelData(0); for (let i = 0; i < Math.min(d.length, 6000); i++) if (Math.abs(d[i]) > .02) return i / b.sampleRate; return 0; }
const LAYER = { drums: 1, bass: 1, keys: 0, horns: 0, fever: 0 };
async function musicStart() {
  musicStop(0); if (muted || !actx()) return;
  try {
    const bufs = await Promise.all(STEMS.map(s => load(stemPath(s))));
    if (!G || G.over || muted) return;
    const off = firstSound(bufs[0]), now = AC.currentTime + .06, t = songT() + .06, phase = ((t % LOOP) + LOOP) % LOOP;
    MUS = {};
    STEMS.forEach((s, i) => {
      const src = AC.createBufferSource(), g = AC.createGain(); src.buffer = bufs[i]; src.loop = true; src.loopStart = off; src.loopEnd = off + LOOP;
      g.gain.value = LAYER[s]; src.connect(g).connect(AC.comp); src.start(now, off + phase); MUS[s] = { src, g };
    });
    songStartAudio = now - t; audioClock = true;
  } catch (e) { audioClock = false; }
}
function musicStop(fade = .4) {
  if (!MUS || !AC) { MUS = null; return; }
  const t = AC.currentTime; Object.values(MUS).forEach(m => { m.g.gain.cancelScheduledValues(t); m.g.gain.setValueAtTime(m.g.gain.value, t); m.g.gain.linearRampToValueAtTime(0, t + fade + .01); m.src.stop(t + fade + .05); });
  MUS = null; audioClock = false;
}
function layer(s, v, ramp = .2) {
  if (LAYER[s] === v) return; LAYER[s] = v;
  if (MUS && MUS[s] && AC) { const t = AC.currentTime, g = MUS[s].g.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + ramp); }
}
function songT() {
  if (audioClock && AC) return AC.currentTime - songStartAudio - (AC.outputLatency || 0);
  return performance.now() / 1000 - songStartPerf;
}

/* ---------- days: the game levels up ---------- */
const AR = !!window.SP_AR, L = (en, ar) => AR ? ar : en;
const NEW_AR = {1: 'قطّع الفاكهة على الإيقاع', 2: 'هواتف ترنّ: اتركها', 3: 'الليمونة الذهبية تشعل الحماس', 4: 'رميات مزدوجة', 5: 'جوارب طائرة متعرّجة', 6: 'مفرقعة الحفلة تنظّف الشاشة', 7: 'الزعيم: بطيخة عملاقة', 8: 'رميات أسرع', 9: 'العنب ينفجر عنباً أكثر', 10: 'قطرات ماء: ‎+3', 11: 'فاكهة من الجانبين', 12: 'غيوم ممطرة تمرّ', 13: 'رميات خارج الإيقاع', 14: 'الزعيم: أناناسة عملاقة', 15: 'أغانٍ أطول', 16: 'إطفاء الأضواء كل ٤ مقاطع', 17: 'اندفاع في آخر الأغنية', 18: 'منبّهات ترنّ', 19: 'رميات ثلاثية', 20: 'أشياء مخبأة خلف الفاكهة', 21: 'الزعيم: برتقالة عملاقة', 22: 'ليمون ذهبي أكثر', 23: 'أسرع من جديد', 24: 'أكثر ازدحاماً', 25: 'كل شيء يدور أسرع', 26: 'اندفاع أكبر', 27: 'جوارب أمكر', 28: 'الزعيم: بطيخة أكثر غضباً', 29: 'إحماء للختام', 30: 'حفلة الختام الكبرى'};
const NEW = {1: 'Slice fruit to the beat', 2: 'Buzzing phones: leave them alone', 3: 'Golden lemon starts a FEVER', 4: 'Double tosses', 5: 'Flying socks zig-zag', 6: 'Party popper clears the screen', 7: 'BOSS: giant watermelon', 8: 'Faster tosses', 9: 'Grapes burst into more grapes', 10: 'Water drops: +3 splash', 11: 'Fruit flies in from the sides', 12: 'Rain clouds drift by', 13: 'Off-beat tosses', 14: 'BOSS: giant pineapple', 15: 'Longer songs', 16: 'Lights out on every 4th bar', 17: 'RUSH at the end of the song', 18: 'Alarm clocks ring', 19: 'Triple tosses', 20: 'Hazards hide behind fruit', 21: 'BOSS: giant orange', 22: 'Golden lemons twice as often', 23: 'Faster again', 24: 'Busier again', 25: 'Everything spins faster', 26: 'Bigger rush', 27: 'Sneakier socks', 28: 'BOSS: giant watermelon, angrier', 29: 'Warm-up for the finale', 30: 'GRAND FINALE PARTY'};
const BOSS = {7: 'melon', 14: 'pine', 21: 'orange', 28: 'melon', 30: 'pine'};
function cfgFor(d) {
  return { d,
    rate: Math.min(.9, .55 + d * .012), speed: 1 + Math.min(.24, d * .008), hazard: Math.min(.24, .14 + d * .0035),
    phones: d >= 2, golden: d >= 3, doubles: d >= 4, socks: d >= 5, popper: d >= 6, grapes: d >= 9, water: d >= 10, sides: d >= 11,
    clouds: d >= 12, offbeat: d >= 13, dark: d >= 16, rush: d >= 17, alarms: d >= 18, triples: d >= 19, sneaky: d >= 20,
    goldMore: d >= 22, boss: BOSS[d] || null, bars: Math.min(18, 12 + Math.floor(d / 5)) + (BOSS[d] ? 4 : 0) };
}
const PKEY = 'sp-prog';
let P; try { P = JSON.parse(localStorage.getItem(PKEY)) || {}; } catch (e) { P = {}; }
P.day = P.day || 1; P.best = P.best || {};
const saveP = () => { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) {} };

/* ---------- fruit art: flat 2D, bright colours, no outlines ---------- */
const FR = {
  orange: { skin: '#FF8A00', lite: '#FFB547', dark: '#E86A00', flesh: '#FFA733', flesh2: '#FFC870', rind: '#FFF1D6', juice: '#FFA21F' },
  lemon: { skin: '#FFD91F', lite: '#FFF07A', dark: '#F2B800', flesh: '#FFE85C', flesh2: '#FFF5A8', rind: '#FFFBE3', juice: '#FFE640' },
  melon: { skin: '#2DB84C', lite: '#6FD97F', dark: '#16903A', flesh: '#FF4D66', flesh2: '#FF8296', rind: '#EFFFE4', juice: '#FF4664' },
  berry: { skin: '#FF2D55', lite: '#FF7A93', dark: '#E0173F', flesh: '#FF5C7A', flesh2: '#FFC2CE', rind: '#FF2D55', juice: '#FF3B62' },
  apple: { skin: '#FF3B30', lite: '#FF8178', dark: '#D9231A', flesh: '#FFF1C9', flesh2: '#FFFAE6', rind: '#E8231A', juice: '#FFF0B0' },
  peach: { skin: '#FF8A66', lite: '#FFC08A', dark: '#F2634A', flesh: '#FFB547', flesh2: '#FFD27A', rind: '#FF8A66', juice: '#FFB547' },
  kiwi: { skin: '#9A6B3F', lite: '#C49A6C', dark: '#7A522E', flesh: '#8BD448', flesh2: '#E9F7C8', rind: '#7A522E', juice: '#9BDB4D' },
  tomato: { skin: '#F2412F', lite: '#FF8A7A', dark: '#C9261A', flesh: '#FF6B5A', flesh2: '#FFD0C4', rind: '#F2412F', juice: '#FF4A3A' },
  grape: { skin: '#9B4DDB', lite: '#C48BF0', dark: '#7A30BD', flesh: '#D6F59B', flesh2: '#F0FFD0', rind: '#9B4DDB', juice: '#B98AF0' },
  gold: { skin: '#FFC21A', lite: '#FFE97A', dark: '#F2A200', flesh: '#FFE36B', flesh2: '#FFF3B0', rind: '#FFF7D1', juice: '#FFD84A' },
  star: { skin: '#FFD21F', lite: '#FFF0A0', dark: '#F5A800', flesh: '#FFF27A', flesh2: '#FFFBD1', rind: '#FFE14A', juice: '#FFE14A' },
  pine: { skin: '#FFB800', lite: '#FFD95C', dark: '#E89A00', flesh: '#FFE36B', flesh2: '#FFF4B8', rind: '#FFF4B8', juice: '#FFD84A' }
};
const FRUITS = ['orange', 'lemon', 'melon', 'kiwi', 'apple', 'tomato'];
/* flat shading: one darker crescent and one lighter spot, both solid colour */
function flatShade(k, r, c) {
  cx.save(); shapePath(k, r); cx.clip();
  cx.fillStyle = c.dark; cx.beginPath(); cx.arc(r * .28, r * .3, r * 1.25, 0, TAU); cx.arc(-r * .2, -r * .2, r * 1.15, 0, TAU, true); cx.fill('evenodd');
  cx.restore();
  cx.fillStyle = c.lite; cx.beginPath(); cx.ellipse(-r * .38, -r * .36, r * .24, r * .14, -.7, 0, TAU); cx.fill();
  cx.fillStyle = '#FFFFFF'; cx.globalAlpha = .85; cx.beginPath(); cx.arc(-r * .55, -r * .12, r * .07, 0, TAU); cx.fill(); cx.globalAlpha = 1;
}
function leafG(x, y, s, a) {
  cx.save(); cx.translate(x, y); cx.rotate(a);
  cx.fillStyle = '#3DBE3D'; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(s * .55, -s * .45, s * 1.1, 0); cx.quadraticCurveTo(s * .55, s * .45, 0, 0); cx.fill();
  cx.fillStyle = '#2A9C3A'; cx.beginPath(); cx.moveTo(0, 0); cx.quadraticCurveTo(s * .55, s * .45, s * 1.1, 0); cx.quadraticCurveTo(s * .55, s * .12, 0, 0); cx.fill();
  cx.restore();
}
function stem(x1, y1, x2, y2) { cx.strokeStyle = '#8B5A2B'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(x1, y1); cx.quadraticCurveTo(x1 + 2, (y1 + y2) / 2, x2, y2); cx.stroke(); }
function shapePath(k, r) {
  cx.beginPath();
  if (k === 'lemon' || k === 'gold') { cx.moveTo(-r * 1.25, 0); cx.bezierCurveTo(-r * 1.05, -r * .95, r * 1.05, -r * .95, r * 1.25, 0); cx.bezierCurveTo(r * 1.05, r * .95, -r * 1.05, r * .95, -r * 1.25, 0); }
  else if (k === 'berry') { cx.moveTo(0, r * 1.05); cx.bezierCurveTo(-r * .75, r * .6, -r * 1.1, -r * .1, -r * .82, -r * .58); cx.bezierCurveTo(-r * .55, -r * .95, r * .55, -r * .95, r * .82, -r * .58); cx.bezierCurveTo(r * 1.1, -r * .1, r * .75, r * .6, 0, r * 1.05); }
  else if (k === 'apple') { cx.moveTo(0, -r * .7); cx.bezierCurveTo(r * .55, -r * 1.12, r * 1.18, -r * .6, r * .98, r * .18); cx.bezierCurveTo(r * .82, r * .9, r * .3, r * 1.05, 0, r * .9); cx.bezierCurveTo(-r * .3, r * 1.05, -r * .82, r * .9, -r * .98, r * .18); cx.bezierCurveTo(-r * 1.18, -r * .6, -r * .55, -r * 1.12, 0, -r * .7); }
  else if (k === 'peach') { cx.moveTo(0, -r * .82); cx.bezierCurveTo(r * .7, -r * 1.08, r * 1.1, -r * .3, r * .95, r * .3); cx.bezierCurveTo(r * .8, r * .95, -r * .8, r * .95, -r * .95, r * .3); cx.bezierCurveTo(-r * 1.1, -r * .3, -r * .7, -r * 1.08, 0, -r * .82); }
  else if (k === 'melon') cx.ellipse(0, 0, r * 1.1, r * .98, 0, 0, TAU);
  else cx.arc(0, 0, r, 0, TAU);
}
function drawWhole(k, r, t) {
  const c = FR[k] || FR.orange;
  const im = art(k === 'grape' ? (r < 22 ? 'fruit_grape_whole' : 'fruit_grape_bunch') : k === 'star' ? 'item_popper' : 'fruit_' + k + '_whole');
  if (im) {
    if (k === 'gold') { cx.save(); cx.globalAlpha = .35 + .15 * Math.sin(t * 8); cx.fillStyle = '#FFF3A0'; cx.beginPath(); cx.arc(0, 0, r * 1.7, 0, TAU); cx.fill(); cx.restore(); }
    const s = r * (k === 'grape' && r >= 22 ? 3.1 : 2.75); cx.drawImage(im, -s / 2, -s / 2, s, s);
    if (k === 'gold') for (let i = 0; i < 4; i++) { const a = t * 3 + i * TAU / 4; sparkle(Math.cos(a) * r * 1.55, Math.sin(a) * r * 1.25, 8); }
    return;
  }
  if (k === 'grape') {
    stem(0, -r * .65, r * .1, -r * 1.05); leafG(r * .08, -r * .95, r * .55, -.4);
    for (const [gx, gy] of [[0, -r * .5], [-r * .45, -r * .2], [r * .45, -r * .2], [0, 0], [-r * .25, r * .4], [r * .25, r * .4], [0, r * .75]]) {
      const q = r * .38; cx.save(); cx.translate(gx * .9, gy * .9);
      cx.fillStyle = c.skin; cx.beginPath(); cx.arc(0, 0, q, 0, TAU); cx.fill();
      cx.fillStyle = c.dark; cx.beginPath(); cx.arc(q * .2, q * .25, q * .8, 0, TAU); cx.arc(-q * .1, -q * .1, q * .85, 0, TAU, true); cx.fill('evenodd');
      cx.fillStyle = c.lite; cx.beginPath(); cx.ellipse(-q * .35, -q * .35, q * .26, q * .14, -.6, 0, TAU); cx.fill(); cx.restore(); }
    return;
  }
  if (k === 'star') {
    cx.fillStyle = c.skin; cx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * .52 : r * 1.18; cx.lineTo(Math.cos(a) * d, Math.sin(a) * d); } cx.closePath(); cx.fill();
    cx.fillStyle = c.lite; cx.beginPath(); cx.arc(-r * .2, -r * .25, r * .22, 0, TAU); cx.fill();
    txt('!', 0, r * .05, r * .7, '#F24E12'); return;
  }
  if (k === 'gold') { cx.save(); cx.globalAlpha = .35 + .15 * Math.sin(t * 8); cx.fillStyle = '#FFF3A0'; cx.beginPath(); cx.arc(0, 0, r * 1.7, 0, TAU); cx.fill(); cx.restore(); }
  if (k === 'pine') { for (let i = -2; i <= 2; i++) { cx.fillStyle = i % 2 ? '#2A9C3A' : '#3DBE3D'; cx.beginPath(); cx.moveTo(i * r * .14 - r * .14, -r * .85); cx.lineTo(i * r * .24, -r * 1.65 + Math.abs(i) * r * .2); cx.lineTo(i * r * .14 + r * .14, -r * .85); cx.closePath(); cx.fill(); } }
  if (k === 'apple') { stem(0, -r * .68, r * .18, -r * 1.2); leafG(r * .16, -r * 1.05, r * .55, -.35); }
  if (k === 'peach') { stem(0, -r * .8, r * .05, -r * 1.05); leafG(r * .04, -r * .98, r * .6, -.6); }
  shapePath(k, r); cx.fillStyle = c.skin; cx.fill();
  flatShade(k, r, c);
  cx.save(); shapePath(k, r); cx.clip();
  if (k === 'melon') { cx.fillStyle = c.dark; for (let i = -3; i <= 3; i++) { cx.beginPath(); for (let y = -r * 1.1; y <= r * 1.1; y += r * .2) cx.lineTo(i * r * .34 + Math.sin(y / r * 6) * r * .06 - r * .07, y); for (let y = r * 1.1; y >= -r * 1.1; y -= r * .2) cx.lineTo(i * r * .34 + Math.sin(y / r * 6) * r * .06 + r * .07, y); cx.fill(); } }
  if (k === 'orange') { cx.fillStyle = c.dark; for (let i = 0; i < 22; i++) { const a = i * 2.4, d = r * (.15 + (i % 7) * .12); cx.beginPath(); cx.arc(Math.cos(a) * d, Math.sin(a) * d, 1.8, 0, TAU); cx.fill(); } }
  if (k === 'berry') { cx.fillStyle = '#FFE680'; for (let i = 0; i < 16; i++) { const a = i * 2.4, d = r * (.2 + (i % 5) * .15); cx.save(); cx.translate(Math.cos(a) * d, Math.sin(a) * d + r * .1); cx.rotate(a); cx.beginPath(); cx.ellipse(0, 0, 2.6, 1.6, 0, 0, TAU); cx.fill(); cx.restore(); } }
  if (k === 'peach') { cx.fillStyle = c.dark; cx.beginPath(); cx.moveTo(r * .02, -r * .82); cx.quadraticCurveTo(r * .36, 0, r * .08, r * .88); cx.quadraticCurveTo(r * .24, 0, -r * .04, -r * .82); cx.fill(); }
  if (k === 'pine') { cx.fillStyle = c.dark; for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) { cx.beginPath(); cx.arc(i * r * .34 + (j % 2) * r * .17, j * r * .3, r * .07, 0, TAU); cx.fill(); } }
  cx.restore();
  if (k === 'orange') { leafG(r * .05, -r * .92, r * .55, -.5); cx.fillStyle = '#5E8C1E'; cx.beginPath(); cx.arc(0, -r * .9, 3, 0, TAU); cx.fill(); }
  if (k === 'berry') { cx.fillStyle = '#3DBE3D'; cx.beginPath(); for (let i = 0; i < 10; i++) { const a = Math.PI + i * Math.PI / 9, d = i % 2 ? r * .2 : r * .5; cx.lineTo(Math.cos(a) * d, -r * .72 + Math.sin(a) * d * .55); } cx.closePath(); cx.fill(); stem(0, -r * .8, r * .05, -r * 1.05); }
  if (k === 'lemon') leafG(r * .7, -r * .62, r * .5, -.9);
  if (k === 'gold') { for (let i = 0; i < 4; i++) { const a = t * 3 + i * TAU / 4; sparkle(Math.cos(a) * r * 1.55, Math.sin(a) * r * 1.25, 8); } }
}
function drawHalf(k, r, side) {
  const c = FR[k] || FR.orange;
  const im = art('fruit_' + k + '_half_' + (side < 0 ? 'b' : 'a'));
  if (im) { const s = r * 2.75; cx.drawImage(im, -s / 2, -s / 2, s, s); return; }
  cx.save();
  cx.fillStyle = c.skin; cx.beginPath(); cx.arc(0, 0, r, 0, Math.PI); cx.closePath(); cx.fill();
  cx.fillStyle = c.rind; cx.beginPath(); cx.arc(0, 0, r * .86, 0, Math.PI); cx.closePath(); cx.fill();
  cx.fillStyle = c.flesh; cx.beginPath(); cx.arc(0, 0, r * .76, 0, Math.PI); cx.closePath(); cx.fill();
  cx.fillStyle = c.flesh2; cx.beginPath(); cx.arc(0, 0, r * .42, 0, Math.PI); cx.closePath(); cx.fill();
  if (k === 'orange' || k === 'lemon' || k === 'gold') { cx.strokeStyle = c.rind; cx.lineWidth = 3; for (let i = 1; i < 5; i++) { const a = i * Math.PI / 5; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(Math.cos(a) * r * .76, Math.sin(a) * r * .76); cx.stroke(); } cx.fillStyle = c.rind; cx.beginPath(); cx.arc(0, 0, r * .12, 0, Math.PI); cx.fill(); }
  if (k === 'melon') { cx.fillStyle = '#2B1B12'; for (let i = 0; i < 7; i++) { const a = .25 + i * .42; cx.beginPath(); cx.ellipse(Math.cos(a) * r * .52, Math.sin(a) * r * .52, 2.6, 4.4, a, 0, TAU); cx.fill(); } }
  if (k === 'berry') { cx.fillStyle = '#FFFFFF'; cx.globalAlpha = .6; cx.beginPath(); cx.ellipse(0, r * .22, r * .16, r * .3, 0, 0, TAU); cx.fill(); cx.globalAlpha = 1; }
  if (k === 'apple') { cx.fillStyle = '#6B4423'; cx.beginPath(); cx.ellipse(-r * .13, r * .26, 2.8, 5, .3, 0, TAU); cx.ellipse(r * .13, r * .26, 2.8, 5, -.3, 0, TAU); cx.fill(); }
  if (k === 'peach') { cx.fillStyle = '#B5653A'; cx.beginPath(); cx.ellipse(0, r * .25, r * .24, r * .3, 0, 0, TAU); cx.fill(); }
  if (k === 'grape') { cx.fillStyle = 'rgba(255,255,255,.6)'; cx.beginPath(); cx.arc(0, r * .3, r * .15, 0, TAU); cx.fill(); }
  cx.restore();
}

function sparkle(x, y, s) { cx.fillStyle = '#FFF6B8'; cx.beginPath(); cx.moveTo(x, y - s); cx.lineTo(x + s * .25, y - s * .25); cx.lineTo(x + s, y); cx.lineTo(x + s * .25, y + s * .25); cx.lineTo(x, y + s); cx.lineTo(x - s * .25, y + s * .25); cx.lineTo(x - s, y); cx.lineTo(x - s * .25, y - s * .25); cx.fill(); }
/* ---------- silly things to leave alone ---------- */
function drawHaz(it, t) {
  const r = it.r, im = art('item_' + it.k);
  if (im) {
    if (it.k === 'phone') cx.translate(Math.sin(t * 90) * 2.5, 0); else if (it.k === 'sock') cx.rotate(Math.sin(t * 6) * .3); else if (it.k === 'alarm') cx.rotate(Math.sin(t * 50) * .12);
    const z = r * (it.k === 'cloud' ? 2.9 : 2.8); cx.drawImage(im, -z / 2, -z / 2, z, z); return;
  }
  if (it.k === 'phone') {
    cx.translate(Math.sin(t * 90) * 2.5, 0);
    cx.fillStyle = '#0F3B33'; rr(-r * .6, -r, r * 1.2, r * 2, r * .25); cx.fill();
    const g = cx.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#5EC8FF'); g.addColorStop(1, '#2F6BD8'); cx.fillStyle = g; rr(-r * .48, -r * .82, r * .96, r * 1.55, r * .12); cx.fill();
    cx.fillStyle = '#F24E12'; cx.beginPath(); cx.arc(r * .45, -r * .8, r * .3, 0, TAU); cx.fill(); txt('!', r * .45, -r * .78, r * .4, '#fff');
    cx.strokeStyle = '#FFD21F'; cx.lineWidth = 3; cx.lineCap = 'round'; for (const s of [-1, 1]) { cx.beginPath(); cx.arc(0, 0, r * 1.15, s > 0 ? -.4 : Math.PI - .4, s > 0 ? .4 : Math.PI + .4); cx.stroke(); }
  } else if (it.k === 'sock') {
    cx.rotate(Math.sin(t * 6) * .3);
    cx.fillStyle = '#7A3FA0'; cx.beginPath(); cx.moveTo(-r * .45, -r); cx.lineTo(r * .35, -r); cx.lineTo(r * .35, r * .2); cx.quadraticCurveTo(r * 1.1, r * .3, r * .9, r * .85); cx.quadraticCurveTo(r * .2, r * 1.15, -r * .45, r * .5); cx.closePath(); cx.fill();
    cx.fillStyle = '#FFD21F'; cx.fillRect(-r * .45, -r * .55, r * .8, r * .2); cx.fillRect(-r * .45, -r * .1, r * .8, r * .2);
    cx.fillStyle = '#FBFDEE'; cx.fillRect(-r * .5, -r * 1.05, r * .9, r * .25);
    txt('~', r * .9, -r * .9, r * .6, 'rgba(160,190,90,.9)');
  } else if (it.k === 'alarm') {
    cx.rotate(Math.sin(t * 50) * .12);
    cx.fillStyle = '#E8432E'; for (const s of [-1, 1]) { cx.beginPath(); cx.arc(s * r * .62, -r * .78, r * .32, 0, TAU); cx.fill(); }
    cx.beginPath(); cx.arc(0, 0, r, 0, TAU); cx.fill(); cx.fillStyle = '#FBFDEE'; cx.beginPath(); cx.arc(0, 0, r * .78, 0, TAU); cx.fill();
    cx.strokeStyle = '#0F3B33'; cx.lineWidth = 4; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(0, -r * .55); cx.moveTo(0, 0); cx.lineTo(r * .4, r * .15); cx.stroke();
  } else if (it.k === 'cloud') {
    cx.fillStyle = '#8796A8'; for (const [px, py, pr] of [[-r * .7, 0, r * .55], [0, -r * .3, r * .7], [r * .7, 0, r * .55], [0, r * .15, r * .6]]) { cx.beginPath(); cx.arc(px, py, pr, 0, TAU); cx.fill(); }
    cx.fillStyle = '#0F3B33'; cx.beginPath(); cx.arc(-r * .25, -r * .05, 3.5, 0, TAU); cx.arc(r * .25, -r * .05, 3.5, 0, TAU); cx.fill();
    cx.strokeStyle = '#0F3B33'; cx.lineWidth = 3; cx.beginPath(); cx.arc(0, r * .35, r * .18, Math.PI + .5, -.5); cx.stroke();
    cx.strokeStyle = '#5EC8FF'; cx.lineWidth = 3; for (let i = 0; i < 4; i++) { const yy = r * .7 + ((t * 160 + i * 23) % 40); cx.beginPath(); cx.moveTo(-r * .6 + i * r * .4, yy); cx.lineTo(-r * .66 + i * r * .4, yy + 9); cx.stroke(); }
  }
}
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function txt(s, x, y, sz, c, stroke) { cx.font = `900 ${sz}px Nunito,system-ui,sans-serif`; cx.textAlign = 'center'; cx.textBaseline = 'middle'; if (stroke) { cx.lineWidth = sz * .18; cx.strokeStyle = stroke; cx.lineJoin = 'round'; cx.strokeText(s, x, y); } cx.fillStyle = c; cx.fillText(s, x, y); }

/* ---------- game state ---------- */
let G = null, raf = 0, lastFrame = 0;
const ptr = { down: false, pts: [] };
function newGame(day) {
  setTempo(day); const c = cfgFor(day);
  G = { day, c, items: [], halves: [], slashes: [], parts: [], pops: [], splats: [], banners: [], score: 0, streak: 0, bestStreak: 0, onBeat: 0, sliced: 0, bonks: 0,
    fever: -1, shake: 0, bonk: -9, cheer: -9, beat: -1, eighth: -1, endT: c.bars * BAR, bossStart: c.boss ? (c.bars - 4) * BAR : 1e9, boss: null, bossDone: false,
    over: false, started: false, t: 0, lastBar: -1, darkBar: false, hint: day === 1 };
  LAYER.keys = 0; LAYER.horns = 0; LAYER.fever = 0;
}
function banner(text, col = '#FFD21F', dur = 1.2) { G.banners.push({ text, col, t0: G.t, dur }); }
function pop(text, x, y, col = '#FBFDEE', sz = 26) { G.pops.push({ text, x, y, col, sz, t0: G.t }); }

function spawn(kind, opt = {}) {
  const c = G.c, sp = c.speed;
  let x = rnd(70, W - 70), y = H + 40, apex = rnd(110, 300), g = 980 * sp * sp;
  let vy = -Math.sqrt(2 * g * (y - apex)), vx = (W / 2 - x) * rnd(.15, .55) * sp + rnd(-40, 40);
  if (opt.side) { const s = Math.random() < .5 ? -1 : 1; x = s < 0 ? -40 : W + 40; y = rnd(380, 520); vx = -s * rnd(170, 260) * sp; vy = -rnd(520, 700) * sp; }
  if (opt.x != null) { x = opt.x; vx = opt.vx || vx; }
  const haz = ['phone', 'sock', 'alarm', 'cloud'].includes(kind);
  const it = { k: kind, x, y, vx, vy, g, r: kind === 'grape' ? 36 : 37, rot: rnd(0, TAU), vr: rnd(-3, 3) * sp, haz, born: G.t, cut: false };
  if (kind === 'cloud') { const s = Math.random() < .5 ? -1 : 1; it.x = s < 0 ? -60 : W + 60; it.y = rnd(170, 300); it.vx = -s * rnd(60, 95); it.vy = 0; it.g = 0; it.vr = 0; it.rot = 0; it.r = 42; }
  if (kind === 'phone') it.r = 30;
  if (kind === 'sock') { it.r = 32; it.zig = rnd(0, TAU); }
  if (kind === 'drop') it.r = 30;
  if (kind === 'mini') { it.k = 'grape'; it.mini = true; it.r = 15; }
  if (opt.vx2 != null) { it.vx = opt.vx2; it.vy = opt.vy2; it.y = opt.y; it.x = opt.x; }
  G.items.push(it); return it;
}
function rollKind() {
  const c = G.c, r = Math.random();
  const haz = []; if (c.phones) haz.push('phone'); if (c.socks) haz.push('sock'); if (c.alarms) haz.push('alarm'); if (c.clouds && !G.items.some(i => i.k === 'cloud')) haz.push('cloud');
  if (haz.length && r < c.hazard) return pick(haz);
  if (c.golden && G.t > G.fever && Math.random() < (c.goldMore ? .1 : .055)) return 'gold';
  if (c.popper && Math.random() < .04) return 'star';
  if (c.water && Math.random() < .1) return 'drop';
  if (c.grapes && Math.random() < .09) return 'grape';
  return pick(FRUITS);
}
function onBeatTick(b) {
  const c = G.c, bar = Math.floor(b / 4), inBeat = b % 4;
  if (bar !== G.lastBar) {
    G.lastBar = bar;
    if (bar === 1) layer('keys', 1, .4);
    G.darkBar = c.dark && bar % 4 === 3 && G.t < G.bossStart;
    if (G.darkBar) banner('LIGHTS OUT!', '#5EC8FF', .9);
    if (c.rush && bar === Math.floor(G.endT / BAR) - 4 && !c.boss) banner('RUSH!', '#F24E12');
  }
  if (b < 4) { const n = 3 - b; if (n > 0) banner(String(n), '#FBFDEE', .45); else banner(L('GO!', 'يلا!'), '#FFD21F', .6); return; }
  if (G.t >= G.bossStart - .1) { if (!G.boss && !G.bossDone) startBoss(); return; }
  if (G.t >= G.endT - BEAT * 2) return;
  const rush = c.rush && G.t > G.endT - 4 * BAR ? 1.3 : 1;
  let rate = Math.min(1.1, c.rate * rush * (inBeat === 0 ? 1.1 : 1)), n = 0;
  while (rate > 0) { if (Math.random() < Math.min(1, rate)) n++; rate -= 1; }
  if (n && c.doubles && Math.random() < .22) n++;
  if (n > 1 && c.triples && Math.random() < .15) n++;
  if (G.items.filter(q => !q.cut).length > 6) n = Math.min(n, 1);
  for (let i = 0; i < Math.min(n, 3); i++) {
    const k = rollKind(), side = c.sides && Math.random() < .25 && k !== 'cloud';
    const it = spawn(k, { side });
    if (c.sneaky && !it.haz && Math.random() < .06) { const h = spawn(pick(['phone', 'sock'].filter((q, j) => j === 0 ? c.phones : c.socks)) || 'phone', { x: it.x + rnd(-20, 20), vx: it.vx }); h.vy = it.vy * .97; h.y = it.y + 30; }
  }
}
function onEighthTick(e) { if (G.c.offbeat && e % 2 === 1 && e > 8 && G.t < G.bossStart && G.t < G.endT - BEAT * 2 && Math.random() < .15) spawn(rollKind()); }
function startBoss() {
  const k = G.c.boss, hp = G.day === 30 ? 20 : 14 + Math.floor(G.day / 7);
  G.boss = { k, x: W / 2, y: H + 120, r: 92, hp, max: hp, t0: G.t, hit: -9, lastHit: -9 };
  banner('BOSS!', '#F24E12', 1.4); layer('horns', 1); layer('fever', 1); sfx('fever');
}

/* ---------- slicing ---------- */
function segHit(ax, ay, bx, by, x, y, r) {
  const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1; let t = ((x - ax) * dx + (y - ay) * dy) / l2; t = Math.max(0, Math.min(1, t));
  const px = ax + t * dx - x, py = ay + t * dy - y; return px * px + py * py < r * r;
}
function beatDist() { const p = (G.t / BEAT) % 1; return Math.min(p, 1 - p) * BEAT; }
function processSwipe() {
  const pts = ptr.pts; if (pts.length < 2) return;
  for (let i = pts.length - 2; i >= 0; i--) {
    const a = pts[i], b = pts[i + 1]; if (b.used) break; b.used = true;
    const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy); if (len < 5) continue;
    const ang = Math.atan2(dy, dx);
    for (const it of G.items) if (!it.cut && segHit(a.x, a.y, b.x, b.y, it.x, it.y, it.r * 1.05)) cut(it, ang);
    const B = G.boss; if (B && B.hp > 0 && G.t - B.lastHit > .14 && segHit(a.x, a.y, b.x, b.y, B.x, B.y, B.r)) hitBoss(ang);
  }
}
function juice(x, y, col, n = 14, sp = 260) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(60, sp); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 80, r: rnd(3, 7), col, life: rnd(.4, .8), t0: G.t, g: 700 }); } }
function confetti(x, y, n = 40) { const cols = ['#F24E12', '#FFD21F', '#3DBE3D', '#2F9BD8', '#FF7FA8', '#FBFDEE']; for (let i = 0; i < n; i++) { const a = rnd(0, TAU), s = rnd(120, 520); G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 200, r: rnd(3, 6), col: pick(cols), life: rnd(.9, 1.6), t0: G.t, g: 600, sq: true, rot: rnd(0, TAU) }); } }
function cut(it, ang) {
  it.cut = true;
  if (it.haz) {
    G.streak = 0; G.bonks++; G.bonk = G.t; G.shake = .35; CH.react = { type: 'bonk', t0: G.t, dur: .9 }; layer('horns', 0); if (G.t > G.fever) layer('fever', 0);
    G.slashes.push({ x: it.x, y: it.y, ang: ang || 0, t0: G.t, n: 'slash_bonk' }); sfx('bonk'); pop(pick(['Oops!', 'Bonk!', 'Silly!', 'Hey!']), it.x, it.y - 20, '#FFD21F', 30);
    for (let i = 0; i < 12; i++) { const a = rnd(0, TAU), s = rnd(60, 200); G.parts.push({ x: it.x, y: it.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, r: rnd(6, 12), col: 'rgba(220,230,240,.9)', life: .5, t0: G.t, g: 0 }); }
    return;
  }
  const near = beatDist() < .11, fever = G.t < G.fever;
  let pts = { drop: 3, gold: 5, star: 2 }[it.k] || 1;
  G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak); G.sliced++;
  const mult = (near ? 2 : 1) * (fever ? 2 : 1) * (1 + Math.min(3, Math.floor(G.streak / 10)));
  pts *= mult; G.score += pts;
  if (!CH.react || CH.react.type === 'chop') CH.react = near ? { type: 'cheer', t0: G.t, dur: .45 } : { type: 'chop', side: it.x < W / 2 ? -1 : 1, t0: G.t, dur: .3 };
  if (near) { G.onBeat++; G.cheer = G.t; sfx('ding', 1 + Math.min(.5, G.streak * .02), .55); pop('ON BEAT!', it.x, it.y - 38, '#FFD21F', 22); }
  pop('+' + pts, it.x, it.y - 8, near ? '#FFD21F' : '#FBFDEE', near ? 30 : 24);
  if (G.streak === 10 || G.streak === 20 || G.streak === 30) { G.slashes.push({ x: W / 2, y: 300, ang: 0, t0: G.t, n: 'combo_burst', burst: 1 }); banner('STREAK ' + G.streak + '!', '#3DBE3D', 1); layer('horns', 1); }
  sfx('slice', rnd(.9, 1.15), .55); sfx('splat', rnd(.85, 1.2), .6);
  const c = FR[it.k] || FR.orange;
  if (it.k === 'drop') { G.splats.push({ x: it.x, y: it.y, r: it.r, col: '#5EC8FF', t0: G.t, seed: 1, k: 'water', rot: rnd(0, TAU) }); juice(it.x, it.y, '#5EC8FF', 22, 320); pop('SPLASH!', it.x, it.y + 26, '#5EC8FF', 20); }
  else {
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    for (const s of [1, -1]) G.halves.push({ k: it.k === 'star' ? 'lemon' : it.k, x: it.x, y: it.y, vx: it.vx * .6 + nx * s * 110, vy: it.vy * .4 + ny * s * 110 - 60, rot: ang + (s < 0 ? Math.PI : 0) * 0, vr: s * rnd(2, 5), r: it.r, t0: G.t, s });
    juice(it.x, it.y, c.juice, 16);
    G.splats.push({ x: it.x, y: it.y, r: it.r, col: c.juice, t0: G.t, seed: Math.random() * 10, k: it.k, rot: rnd(0, TAU) }); G.slashes.push({ x: it.x, y: it.y, ang, t0: G.t, n: fever ? 'slash_fever' : 'slash_citrus' }); if (G.splats.length > 20) G.splats.shift();
  }
  if (it.k === 'grape' && !it.mini) for (let i = 0; i < 3; i++) spawn('mini', { x: it.x, y: it.y, vx2: rnd(-160, 160), vy2: rnd(-520, -380) });
  if (it.k === 'gold') { G.fever = G.t + BAR * 2; banner('FEVER!', '#FFD21F', 1.3); sfx('fever'); layer('horns', 1); layer('fever', 1); confetti(it.x, it.y, 30); }
  if (it.k === 'star') { sfx('pop'); banner('PARTY POP!', '#FF7FA8'); confetti(it.x, it.y, 50); G.shake = .2; for (const o of G.items) if (!o.cut && !o.haz) setTimeout(() => { if (G && !o.cut) cut(o, rnd(0, TAU)); }, 60 + Math.random() * 200); }
}
function hitBoss(ang) {
  const B = G.boss; B.hp--; B.lastHit = G.t; B.hit = G.t; G.shake = .12; G.score += 2 * (G.t < G.fever ? 2 : 1); G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
  sfx('thump', rnd(.9, 1.1), .8); sfx('splat', .8, .5); juice(B.x + rnd(-40, 40), B.y + rnd(-40, 40), FR[B.k].juice, 18, 340); pop('+2', B.x + rnd(-50, 50), B.y - 60, '#FBFDEE', 26);
  if (B.hp <= 0) { G.score += 25; G.bossDone = true; sfx('pop'); sfx('cheer'); banner('BOSS DOWN! +25', '#3DBE3D', 1.6); confetti(B.x, B.y, 80); G.shake = .4; juice(B.x, B.y, FR[B.k].juice, 40, 500);
    for (const s of [1, -1]) G.halves.push({ k: B.k === 'pine' ? 'lemon' : B.k, x: B.x, y: B.y, vx: s * 160, vy: -200, rot: 0, vr: s * 3, r: B.r * .8, t0: G.t, s }); G.boss = null; G.cheer = G.t; }
}

/* ---------- loop ---------- */
function update(dt) {
  const t = G.t;
  const b = Math.floor(t / BEAT); if (b > G.beat) { for (let k = G.beat + 1; k <= b; k++) if (k >= 0) onBeatTick(k); G.beat = b; }
  const e = Math.floor(t / (BEAT / 2)); if (e > G.eighth) { for (let k = G.eighth + 1; k <= e; k++) if (k >= 0) onEighthTick(k); G.eighth = e; }
  if (G.fever > 0 && t > G.fever && LAYER.fever === 1 && !G.boss) { layer('fever', 0); if (G.streak < 10) layer('horns', 0); }
  processSwipe();
  for (const it of G.items) {
    it.vy += it.g * dt; it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
    if (it.k === 'sock') it.x += Math.sin(t * (G.day >= 27 ? 7 : 6) + it.zig) * 130 * dt;
  }
  G.items = G.items.filter(it => !it.cut && it.y < H + 90 && it.x > -120 && it.x < W + 120);
  for (const h of G.halves) { h.vy += 900 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += h.vr * dt; }
  G.halves = G.halves.filter(h => h.y < H + 120);
  for (const p of G.parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .99; }
  G.parts = G.parts.filter(p => t - p.t0 < p.life); if (G.parts.length > 400) G.parts.splice(0, G.parts.length - 400);
  G.pops = G.pops.filter(p => t - p.t0 < .8); G.splats = G.splats.filter(q => t - q.t0 < .5); G.slashes = G.slashes.filter(q => t - q.t0 < (q.burst ? .7 : .28)); G.banners = G.banners.filter(x => t - x.t0 < x.dur);
  const B = G.boss;
  if (B) { const age = t - B.t0, target = 330; B.y += (target - B.y) * Math.min(1, dt * 3); B.x = W / 2 + Math.sin(age * 1.6) * 70; if (age > 4 * BAR - BEAT) { B.y -= 900 * dt; if (B.y < -150) { G.boss = null; G.bossDone = true; banner('See you next time!', '#FBFDEE'); } } }
  G.shake = Math.max(0, G.shake - dt);
  const tail = ptr.pts; while (tail.length && performance.now() - tail[0].ts > 140) tail.shift();
  if (t >= G.endT && !G.over) finish();
}
/* ---------- garden party stage (flat 2D) ---------- */
const PAL = ['#F24E12', '#FFD21F', '#3DBE3D', '#2F9BD8', '#FF7FA8'];
let BG = null;
function buildBG() {
  const dpr = Math.min(2, window.devicePixelRatio || 1), c = mk(W * dpr, H * dpr), g = c.getContext('2d'); g.scale(dpr, dpr);
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#FFD9A8'); sky.addColorStop(.38, '#FFF3C2'); sky.addColorStop(.62, '#E6F7C9'); sky.addColorStop(1, '#C9EFA8');
  g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const hill = (base, amp, col, ph) => { g.fillStyle = col; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 10) g.lineTo(x, base + Math.sin(x / 70 + ph) * amp + Math.sin(x / 31 + ph * 2) * amp * .35); g.lineTo(W, H); g.fill(); };
  hill(H - 290, 18, '#D3EDB2', 1); hill(H - 250, 22, '#A8DC86', 3); hill(H - 205, 14, '#7CC75E', 5);
  /* trees */
  for (const [x, y, r] of [[38, H - 262, 30], [392, H - 250, 34], [300, H - 238, 22]]) { g.fillStyle = '#8B5A2B'; g.fillRect(x - 4, y, 8, 34); g.fillStyle = '#3DBE3D'; g.beginPath(); g.arc(x, y - 4, r, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,255,.18)'; g.beginPath(); g.arc(x - r * .3, y - r * .35, r * .45, 0, TAU); g.fill(); for (let i = 0; i < 4; i++) { g.fillStyle = PAL[i % 2 ? 0 : 1]; g.beginPath(); g.arc(x + Math.cos(i * 1.7) * r * .6, y - 4 + Math.sin(i * 1.7) * r * .5, 4, 0, TAU); g.fill(); } }
  /* stage */
  g.fillStyle = '#C7834A'; g.beginPath(); g.ellipse(W / 2, H - 36, 230, 70, 0, 0, TAU); g.fill();
  g.fillStyle = '#F2C48D'; g.beginPath(); g.ellipse(W / 2, H - 48, 224, 62, 0, 0, TAU); g.fill();
  g.strokeStyle = 'rgba(199,131,74,.45)'; g.lineWidth = 2; for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(W / 2 + i * 48, H - 108); g.lineTo(W / 2 + i * 60, H + 10); g.stroke(); }
  return c;
}
function drawStage(t, pulse, fever) {
  if (!BG) BG = buildBG();
  cx.drawImage(BG, 0, 0, W, H);
  /* sun + rays */
  cx.save(); cx.translate(W * .76, 170); cx.rotate(t * .15);
  cx.fillStyle = fever ? `hsla(${(t * 90) % 360},90%,70%,.35)` : 'rgba(255,210,31,.22)';
  for (let i = 0; i < 14; i++) { cx.rotate(TAU / 14); cx.beginPath(); cx.moveTo(0, 0); cx.lineTo(-22, -420); cx.lineTo(22, -420); cx.fill(); }
  cx.restore();
  cx.fillStyle = '#FFE27A'; cx.beginPath(); cx.arc(W * .76, 170, 46 + pulse * 4, 0, TAU); cx.fill(); cx.fillStyle = '#FFD21F'; cx.beginPath(); cx.arc(W * .76, 170, 36 + pulse * 3, 0, TAU); cx.fill();
  /* drifting clouds */
  cx.fillStyle = 'rgba(255,255,255,.9)';
  for (let i = 0; i < 3; i++) { const x = ((t * (10 + i * 4) + i * 170) % (W + 160)) - 80, y = 150 + i * 46; for (const [dx, dy, r] of [[0, 0, 20], [20, -8, 24], [42, 0, 18], [20, 6, 18]]) { cx.beginPath(); cx.arc(x + dx, y + dy, r, 0, TAU); cx.fill(); } }
  /* bunting + string lights, swaying on the beat */
  const sway = Math.sin(t * Math.PI / BEAT) * 3;
  for (const [y0, sag, n, kind] of [[96, 34, 11, 'flag'], [128, 26, 13, 'bulb']]) {
    cx.strokeStyle = 'rgba(15,59,51,.45)'; cx.lineWidth = 2; cx.beginPath();
    for (let i = 0; i <= 20; i++) { const x = i / 20 * W, y = y0 + Math.sin(i / 20 * Math.PI) * sag + sway * Math.sin(i / 20 * Math.PI); i ? cx.lineTo(x, y) : cx.moveTo(x, y); } cx.stroke();
    for (let i = 1; i < n; i++) { const u = i / n, x = u * W, y = y0 + Math.sin(u * Math.PI) * sag + sway * Math.sin(u * Math.PI);
      if (kind === 'flag') { cx.fillStyle = PAL[i % 5]; cx.beginPath(); cx.moveTo(x - 13, y); cx.lineTo(x + 13, y); cx.lineTo(x, y + 26); cx.fill(); }
      else { const on = (i + G.beat) % 3 === 0; cx.fillStyle = on ? '#FFF6B8' : 'rgba(255,246,184,.55)'; if (on) { cx.shadowColor = '#FFD21F'; cx.shadowBlur = 16 + pulse * 10; } cx.beginPath(); cx.arc(x, y + 7, on ? 6 + pulse * 2 : 5, 0, TAU); cx.fill(); cx.shadowBlur = 0; } }
  }
  /* stage lights on the beat */
  for (let i = -4; i <= 4; i++) { const lit = (i + 4 + G.beat) % 3 === 0; if (!lit) continue; cx.fillStyle = PAL[(i + 4 + G.beat) % 5]; cx.globalAlpha = .28 + pulse * .3; cx.beginPath(); cx.ellipse(W / 2 + i * 50, H - 50 + Math.abs(i) * 3, 22, 9, 0, 0, TAU); cx.fill(); }
  cx.globalAlpha = 1;
  if (fever) { cx.fillStyle = `hsla(${(t * 120) % 360},90%,60%,.13)`; cx.fillRect(0, 0, W, H); }
}
function draw() {
  const t = G.t, p = ((t / BEAT) % 1 + 1) % 1, pulse = Math.exp(-p * 6), fever = t < G.fever || !!G.boss;
  cx.save();
  if (G.shake > 0) cx.translate(rnd(-1, 1) * G.shake * 26, rnd(-1, 1) * G.shake * 26);
  drawStage(t, pulse, fever);
  for (const s of G.splats) { const a = (t - s.t0) / .45; if (a >= 1) continue; const sim = s.k && art('splash_' + (FR[s.k] && s.k !== 'berry' && s.k !== 'peach' && s.k !== 'star' ? s.k : s.k === 'water' ? 'water' : 'orange')); if (sim) { const z = s.r * (1.6 + a * 1.6); cx.globalAlpha = 1 - a * a; cx.save(); cx.translate(s.x, s.y); cx.rotate(s.rot || 0); cx.drawImage(sim, -z, -z, z * 2, z * 2); cx.restore(); continue; } cx.globalAlpha = 1 - a; cx.strokeStyle = s.col; cx.lineWidth = 6 * (1 - a) + 1; cx.beginPath(); cx.arc(s.x, s.y, s.r * (.6 + a * 1.4), 0, TAU); cx.stroke(); for (let i = 0; i < 6; i++) { const an = s.seed + i * TAU / 6; sparkle(s.x + Math.cos(an) * s.r * (1 + a * 1.6), s.y + Math.sin(an) * s.r * (1 + a * 1.6), 6 * (1 - a)); } }
  cx.globalAlpha = 1;
  drawShawki(t, p);
  if (G.darkBar) { const ng = cx.createLinearGradient(0, 0, 0, H); ng.addColorStop(0, 'rgba(14,30,70,.86)'); ng.addColorStop(1, 'rgba(10,43,37,.8)'); cx.fillStyle = ng; cx.fillRect(-30, -30, W + 60, H + 60); cx.fillStyle = '#FFF6B8'; for (let i = 0; i < 24; i++) { cx.globalAlpha = .4 + .6 * Math.abs(Math.sin(t * 3 + i)); cx.fillRect((i * 97) % W, (i * 53) % 300 + 20, 2, 2); } cx.globalAlpha = 1; }
  for (const h of G.halves) { cx.save(); cx.translate(h.x, h.y); cx.rotate(h.rot); drawHalf(h.k, h.r, h.s); cx.restore(); }
  for (const it of G.items) {
    if (!G.darkBar) { cx.fillStyle = 'rgba(15,59,51,.12)'; cx.beginPath(); cx.ellipse(it.x + 6, it.y + it.r * .95, it.r * .8, it.r * .22, 0, 0, TAU); cx.fill(); }
    cx.save(); cx.translate(it.x, it.y);
    if (G.darkBar) { cx.shadowColor = it.haz ? '#FF4D5E' : '#FFF6B8'; cx.shadowBlur = 26; }
    if (it.haz) drawHaz(it, t); else if (it.k === 'drop') { cx.rotate(it.rot * .2); const dw = art('drop_water'); if (dw) { const z = it.r * 2.8; cx.drawImage(dw, -z / 2, -z / 2, z, z); } else if (ok(IM.pk_drop)) cx.drawImage(IM.pk_drop, -it.r * 1.7, -it.r * 1.9, it.r * 3.4, it.r * 3.4); } else { cx.rotate(it.rot); drawWhole(it.k, it.r, t); }
    cx.restore();
  }
  const B = G.boss;
  if (B) { cx.save(); cx.translate(B.x, B.y); const hs = 1 + Math.max(0, .12 - (t - B.hit)) * 1.6; cx.scale(hs, hs); cx.rotate(Math.sin(t * 3) * .12); { const bi = art(B.k === 'melon' && G.day === 28 ? 'boss_melon_angry' : 'boss_' + B.k); if (bi) { const z = B.r * 2.4; cx.drawImage(bi, -z / 2, -z / 2, z, z); } else drawWhole(B.k, B.r, t); }
    cx.fillStyle = '#0F3B33'; cx.beginPath(); cx.arc(-26, -6, 9, 0, TAU); cx.arc(26, -6, 9, 0, TAU); cx.fill(); cx.fillStyle = '#fff'; cx.beginPath(); cx.arc(-23, -9, 3.5, 0, TAU); cx.arc(29, -9, 3.5, 0, TAU); cx.fill();
    cx.strokeStyle = '#0F3B33'; cx.lineWidth = 5; cx.lineCap = 'round'; cx.beginPath(); if (G.day >= 28) { cx.moveTo(-40, -26); cx.lineTo(-16, -18); cx.moveTo(40, -26); cx.lineTo(16, -18); } cx.stroke(); cx.beginPath(); cx.arc(0, 22, 16, .2, Math.PI - .2); cx.stroke(); cx.restore();
    cx.fillStyle = 'rgba(255,255,255,.8)'; rr(W / 2 - 100, B.y - B.r - 48, 200, 16, 8); cx.fill(); cx.fillStyle = '#F24E12'; rr(W / 2 - 98, B.y - B.r - 46, 196 * B.hp / B.max, 12, 6); cx.fill(); }
  for (const pp of G.parts) { const a = 1 - (t - pp.t0) / pp.life; cx.globalAlpha = Math.max(0, a); cx.fillStyle = pp.col; if (pp.sq) { cx.save(); cx.translate(pp.x, pp.y); cx.rotate(pp.rot + t * 8); cx.fillRect(-pp.r, -pp.r * .5, pp.r * 2, pp.r); cx.restore(); } else { cx.beginPath(); cx.arc(pp.x, pp.y, pp.r * (.5 + a * .5), 0, TAU); cx.fill(); } }
  cx.globalAlpha = 1;
  /* blade trail */
  for (const q of G.slashes) { const im = art(q.n); if (!im) continue; const u = (t - q.t0) / (q.burst ? .7 : .28); if (u >= 1) continue;
    cx.save(); cx.translate(q.x, q.y); cx.rotate(q.ang); cx.globalAlpha = 1 - u * u;
    if (q.burst) { const z = 130 + u * 120; cx.rotate(u * .8); cx.drawImage(im, -z / 2, -z / 2, z, z); } else { const w = 190 * (.85 + u * .3), h = w * .3; cx.drawImage(im, -w / 2, -h / 2, w, h); }
    cx.restore(); }
  cx.globalAlpha = 1;
  const pts = ptr.pts; if (pts.length > 1) { cx.lineCap = 'round'; cx.lineJoin = 'round';
    for (const [w0, col] of [[14, fever ? `hsla(${(t * 300) % 360},100%,60%,` : 'rgba(242,78,18,'], [5, 'rgba(255,255,255,']]) for (let i = 1; i < pts.length; i++) { const k = i / pts.length; cx.strokeStyle = col + k + ')'; cx.lineWidth = 2 + k * w0; cx.beginPath(); cx.moveTo(pts[i - 1].x, pts[i - 1].y); cx.lineTo(pts[i].x, pts[i].y); cx.stroke(); } }
  for (const q of G.pops) { const a = (t - q.t0) / .8, s = a < .15 ? .6 + a / .15 * .5 : 1.1 - (a - .15) * .15; cx.globalAlpha = 1 - Math.max(0, a - .5) * 2; cx.save(); cx.translate(q.x, q.y - a * 40); cx.scale(s, s); txt(q.text, 0, 0, q.sz, q.col, '#0F3B33'); cx.restore(); }
  cx.globalAlpha = 1;
  for (const bn of G.banners) { const a = (t - bn.t0) / bn.dur, s = a < .2 ? .4 + a / .2 * .8 : 1.2 - (a - .2) * .2; cx.globalAlpha = Math.min(1, (1 - a) * 3); cx.font = '900 56px Nunito,system-ui,sans-serif'; const fitk = Math.min(1, (W - 50) / (cx.measureText(bn.text).width * 1.2)); cx.save(); cx.translate(W / 2, H * .4); cx.rotate(-.06); cx.scale(s * fitk, s * fitk); txt(bn.text, 0, 0, 56, bn.col, '#0F3B33'); cx.restore(); }
  cx.globalAlpha = 1;
  if (G.hint && t < BAR * 3 && t > BAR) { const k = (t * 1.2) % 1; cx.globalAlpha = .95; txt(L('Swipe to slice!', 'اسحب للتقطيع!'), W / 2, H * .55, 30, '#FBFDEE', '#0F3B33'); cx.strokeStyle = '#F24E12'; cx.lineWidth = 8; cx.lineCap = 'round'; cx.beginPath(); cx.moveTo(110, H * .62); cx.lineTo(110 + 200 * k, H * .62 - 40 * k); cx.stroke(); cx.globalAlpha = 1; }
  cx.restore();
  /* HUD */
  cx.shadowColor = 'rgba(15,59,51,.18)'; cx.shadowBlur = 10; cx.shadowOffsetY = 3;
  cx.fillStyle = 'rgba(255,255,255,.92)'; rr(12, 12, 112, 56, 20); cx.fill();
  if (G.streak >= 3) { cx.fillStyle = G.streak >= 10 ? '#3DBE3D' : '#FFD21F'; rr(132, 18, 80, 44, 22); cx.fill(); }
  cx.fillStyle = '#FFD21F'; rr(W - 104, 18, 88, 44, 22); cx.fill();
  cx.shadowBlur = 0; cx.shadowOffsetY = 0;
  txt(String(G.score), 68, 36, 26, '#0F3B33'); cx.font = '900 11px Nunito,sans-serif'; cx.fillStyle = '#46685F'; cx.textAlign = 'center'; cx.fillText('SCORE', 68, 58);
  if (G.streak >= 3) txt('x' + G.streak, 172, 40, 22, '#0F3B33');
  txt('DAY ' + G.day, W - 60, 40, 17, '#0F3B33');
  for (let i = 0; i < 4; i++) { const on = ((G.beat % 4) + 4) % 4 === i; cx.fillStyle = on ? '#F24E12' : 'rgba(15,59,51,.2)'; cx.beginPath(); cx.arc(246 + i * 18, 40, on ? 6 + pulse * 3 : 4.5, 0, TAU); cx.fill(); }
  const prog = Math.max(0, Math.min(1, t / G.endT)); cx.fillStyle = 'rgba(15,59,51,.15)'; rr(24, 76, W - 48, 6, 3); cx.fill(); cx.fillStyle = '#F24E12'; rr(24, 76, Math.max(6, (W - 48) * prog), 6, 3); cx.fill();
}
function drawShawki(t, p) {
  const fever = t < G.fever || !!G.boss;
  if (t > CH.blinkAt || CH.blinkAt - t > 6) { CH.blink = t; CH.blinkAt = t + rnd(2, 4.5); }
  const dt = Math.max(0, Math.min(.05, t - (CH.lastT == null ? t : CH.lastT))); CH.lastT = t;
  const T = targetPose(t, G.beat, p, { fever, over: G.over });
  const P = stepPose(T, dt || 1 / 60);
  drawShawkiChar(W / 2, H - 40, 268, P, fever ? `hsl(${(t * 300) % 360},100%,62%)` : null);
  if (P.eyes === 'dizzy') { for (let i = 0; i < 3; i++) { const a = t * 7 + i * TAU / 3; sparkle(W / 2 + Math.cos(a) * 52, H - 300 + Math.sin(a) * 12, 10); } }
}
function frame(now) {
  if (!G) return;
  const dt = Math.min(.05, (now - lastFrame) / 1000 || 0); lastFrame = now;
  if (G.started && !G.over) { G.t = songT(); update(dt); }
  else if (!G.started) { G.t = now / 1000; G.beat = Math.floor(G.t / BEAT); }
  draw();
  raf = requestAnimationFrame(frame);
}

/* ---------- screens ---------- */
const scr = $('sp-scr');
function show(h) { scr.innerHTML = h; scr.hidden = false; }
function tempoLine(d) {
  const b = TEMPO[d - 1], prev = TEMPO[d - 2];
  if (!prev) return L(`<span>♪ ${b} beats a minute</span> Nice and easy to start`, `<span>♪ ${b} نبضة في الدقيقة</span> بداية هادئة وسهلة`);
  return b > prev ? `<span class="up">▲ ${b}</span> ` + L('Faster than yesterday', 'أسرع من أمس') : `<span class="down">▼ ${b}</span> ` + L('Slower and groovier than yesterday', 'أبطأ وأحلى من أمس');
}
function startScreen() {
  const d = G.day, n = (AR ? NEW_AR[d] : NEW[d]) || L('Faster and busier', 'أسرع وأكثر ازدحاماً');
  show(`<div class="sp-card"><div class="sp-dance"><img id="sp-me" src="${lookStill(150)}" alt="Shawki in your look"></div>
  <span class="sp-chip">${L("Unlocked: today's habits done", "مفتوحة: أنجزت عادات اليوم")}</span>
  <h2>Slice Party <span lang="ar" dir="rtl">حفلة التقطيع</span></h2>
  <p class="sp-day">${L("Day", "اليوم")} ${d} · <b>${L("New", "جديد")}: ${n}</b></p>
  <p class="sp-tempo">${tempoLine(d)}</p>
  <ul class="sp-tips"><li><i>↗</i>${L("Swipe to slice fruit", "اسحب لتقطيع الفاكهة")}</li><li><i>♪</i>${L("Slice on the beat for x2", "قطّع على الإيقاع لتضاعف النقاط")}</li><li><i>!</i>${L("Leave phones and socks alone", "اترك الهواتف والجوارب")}</li></ul>
  <div class="sp-looks"><p>${L("Shawki's look", "لوك شوكي")} <small>· ${L("same as in Dress up", "نفس التلبيس")}</small></p><div class="sp-lk" id="sp-lk">${LOOKS.map((l, i) => `<button data-i="${i}">${l[0]}</button>`).join('')}</div></div>
  <button class="sp-go" id="sp-go">${L("Let's party!", "يلا نحتفل!")}</button></div>`);
  $('sp-go').onclick = go; $('sp-go').focus(); markLook();
  $('sp-lk').onclick = e => { const b = e.target.closest('button'); if (!b) return; const st = Object.assign(blank(), JSON.parse(JSON.stringify(LOOKS[+b.dataset.i][1]))); saveLook(st); CH.cur = null; buildLook(st); markLook(); };
}
function markLook() { const lk = $('sp-lk'); if (!lk || !lk.querySelectorAll) return; const cur = JSON.stringify(readLook()); lk.querySelectorAll('button').forEach(b => b.classList.toggle('on', JSON.stringify(Object.assign(blank(), LOOKS[+b.dataset.i][1])) === cur)); }
LOOK.onReady = () => { const m = $('sp-me'); if (m && m.setAttribute) m.src = lookStill(150); };
function go() {
  scr.hidden = true; actx(); preload();
  CH.react = null; CH.lastT = null; CH.blinkAt = 2; songStartPerf = performance.now() / 1000 + .15; G.started = true; G.t = -.15; G.beat = -1; G.eighth = -1;
  musicStart();
}
function finish() {
  G.over = true; musicStop(1.2); sfx('cheer'); confetti(W / 2, H * .45, 70);
  const d = G.day, prevBest = P.best[d] || 0, isBest = G.score > prevBest;
  if (isBest) P.best[d] = G.score; if (d >= P.day && d < 30) P.day = d + 1; saveP();
  const next = d < 30 ? ((AR ? NEW_AR[d + 1] : NEW[d + 1]) || L('Faster and busier', 'أسرع وأكثر ازدحاماً')) : '';
  setTimeout(() => {
    if (!G) return;
    show(`<div class="sp-card"><div class="sp-dance"><img id="sp-me" src="${lookStill(150)}" alt="Shawki cheering"></div>
    <h2>${L("Day " + d + " done!", "خلصنا اليوم " + d + "!")}</h2><p class="sp-big">${G.score}${isBest ? ' <span class="sp-new">' + L('best!', 'الأفضل!') + '</span>' : ''}</p>
    <div class="sp-stats"><span><b>${G.sliced}</b>${L("sliced", "مقطّعة")}</span><span><b>${G.onBeat}</b>${L("on the beat", "على الإيقاع")}</span><span><b>${G.bestStreak}</b>${L("best streak", "أطول سلسلة")}</span></div>
    ${next ? `<p class="sp-day">${L('Tomorrow', 'غداً')}: <b>${next}</b></p>` : `<p class="sp-day"><b>${L('Month complete. What a party!', 'اكتمل الشهر. يا لها من حفلة!')}</b></p>`}
    <div class="sp-row"><button class="sp-go" id="sp-next">${d < (window.SP_MAX || 30) ? L('Play day ', 'العب اليوم ') + (d + 1) : (window.SP_MAX ? L('Back to Shawki', 'رجوع إلى شوكي') : L('Play again', 'العب مرة ثانية'))}</button><button class="sp-ghost" id="sp-again">${L("Replay day", "أعد اليوم")} ${d}</button></div>
    <p class="sp-note">${window.SP_MAX ? L("Tomorrow's party opens after you log a meal or a move.", 'حفلة الغد تُفتح بعد تسجيل وجبة أو حركة.') : 'In the app, the next day opens tomorrow after your habits.'}</p></div>`);
    $('sp-next').onclick = () => (window.SP_MAX && d >= window.SP_MAX) ? closeGame() : openGame(d < 30 ? d + 1 : 30); $('sp-again').onclick = () => openGame(d); $('sp-next').focus();
  }, 1400);
}
function openGame(day) {
  cancelAnimationFrame(raf); musicStop(.2);
  newGame(Math.max(1, Math.min(window.SP_MAX || 30, day || P.day))); buildLook(readLook()); preloadArt();
  ov.classList.add('on'); document.body.style.overflow = 'hidden'; fit(); startScreen(); if (!muted) preload(); lastFrame = performance.now(); raf = requestAnimationFrame(frame);
}
function closeGame() { cancelAnimationFrame(raf); musicStop(.3); G = null; ov.classList.remove('on'); document.body.style.overflow = ''; if (window.spRefresh) window.spRefresh(); }
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H), dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.style.width = W * s + 'px'; cv.style.height = H * s + 'px'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const st = $('sp-stage'); st.style.width = W * s + 'px'; st.style.height = H * s + 'px';
}
addEventListener('resize', () => { if (G) fit(); });
function pt(e) { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height, ts: performance.now() }; }
cv.addEventListener('pointerdown', e => { if (!G) return; ptr.downAt = pt(e); if (!G.started) return; ptr.down = true; ptr.pts = [pt(e)]; ptr.pts[0].used = true; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); e.preventDefault(); });
cv.addEventListener('pointermove', e => { if (!G || !ptr.down) return; const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; for (const ev of evs) ptr.pts.push(pt(ev)); if (ptr.pts.length > 24) ptr.pts.splice(0, ptr.pts.length - 24); e.preventDefault(); });
const up = e => { ptr.down = false; const d = ptr.downAt; if (!G || !d || !e || e.clientX == null) return; const q = pt(e);
  if (performance.now() - d.ts < 300 && Math.hypot(q.x - d.x, q.y - d.y) < 14 && Math.abs(q.x - W / 2) < 62 && q.y > H - 320 && q.y < H - 30) { CH.react = { type: 'tickle', t0: G.t, dur: 1 }; sfx('giggle', rnd(.95, 1.1), .9); pop(pick(['Hehe!', 'Tickles!', 'Hihi!']), W / 2 + rnd(-30, 30), H - 330, '#FF7FA8', 24); } }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); cv.addEventListener('pointerleave', up);
$('sp-close').onclick = closeGame;
const sndBtn = $('sp-snd'), sndUI = () => { sndBtn.style.opacity = muted ? .4 : 1; sndBtn.setAttribute('aria-pressed', String(!muted)); }; sndUI();
sndBtn.onclick = () => { muted = !muted; localStorage.setItem('sp-mute', muted ? '1' : '0'); sndUI(); if (muted) musicStop(.2); else if (G && G.started && !G.over) { actx(); musicStart(); } };
addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('on')) closeGame(); });
document.addEventListener('visibilitychange', () => { if (document.hidden && G && G.started && !G.over) closeGame(); });
window.spOpen = openGame; window.spProg = () => P; window.spNew = NEW; window.spTempo = TEMPO;
window.__sp = { CH, hitBoss, ptr, newGame, go, update: dt => { G.t += dt; update(dt); }, draw, get G() { return G; }, cut, cfgFor, spawn, startBoss, finish };
})();
