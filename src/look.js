/* ================= Lina's final look (Citrus market) =================
   Built on top of app.js and v3.js (later assignments win). Source: Lina's final design page
   (Final look, Citrus market + Arabic, Move player, Grocery checkout, Free vs Plus, unlocks),
   Hala's protein-first plans and maths (items 23-29), Tarek's Move plan, Nour's check of v3.
   New saved data (additive): settings.protein (g a day, null when the kidney answer is ticked),
   settings.units ('metric'|'imperial'), settings.mvPlan (Move plan id), store 'groGot' (ticked grocery rows). */

/* ---------- George: "Open everything" during the 2-week trial ---------- */
Object.keys(UNLOCK).forEach(k => { UNLOCK[k] = 1; });

/* ---------- small helpers ---------- */
const LI = {
  home: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>',
  bowl: '<path d="M3 11h18a9 9 0 0 1-18 0zM8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
  nofood: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
  bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/><path d="M4 4l16 16"/>',
  lock: '<rect x="5" y="10" width="14" height="10" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  data: '<ellipse cx="12" cy="6" rx="8" ry="3"/><path d="M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3"/>',
  play: '<path d="M8 5v14l11-7z"/>',
  plan: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  move: '<circle cx="14" cy="4.5" r="2"/><path d="M7 21l3-6 3 2v5M10 15l1-5 4 3 3-1M8 11l3-1"/>',
  grocery: '<path d="M3 4h3l2 11h11l2-8H7"/><circle cx="10" cy="19" r="1.5"/><circle cx="18" cy="19" r="1.5"/>',
  progress: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  swap: '<path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  chev: '<path d="M9 5l7 7-7 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  glass: '<path d="M6 3h12l-1.5 17a1 1 0 0 1-1 .9h-7a1 1 0 0 1-1-.9z"/><path d="M6.7 9h10.6"/>',
  walk: '<circle cx="13" cy="4" r="2"/><path d="M10 21l2-6 3 3v4M9 12l2-4 3 2 3 1M11 8l-3 2v3"/>'
};
const lsvg = (k, s) => '<svg viewBox="0 0 24 24" width="' + (s || 22) + '" height="' + (s || 22) + '" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + LI[k] + '</svg>';
const LEYE = hid => '<button class="L-eye" data-act="LhideNums" aria-pressed="' + hid + '" aria-label="' + esc(hid ? V('Show weight and photos', 'أظهر الوزن والصور') : V('Hide weight and photos', 'إخفِ الوزن والصور')) + '">' + lsvg(hid ? 'eyeoff' : 'eye', 20) + '</button>';
const LSTAR = '<svg class="L-star" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.5 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z" fill="currentColor"/></svg>';
const LFLAME = '<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M12 3c1 4 5 5 5 10a5 5 0 0 1-10 0c0-2 1-3.5 2-4.5 0 2 1 3 2 3 0-3-1-5 1-8.5z" fill="#F24E12"/></svg>';
const LSAFE = () => '<p class="L-safe">' + esc(V('Stop right away if you feel any pain, chest pain, dizziness, faintness or shortness of breath.', 'التوقّف فوراً عند أي ألم أو ألم في الصدر أو دوخة أو إغماء أو ضيق في التنفّس.')) + '</p>';
const starsTxt = n => V(n === 1 ? '1 star' : fmt(n) + ' stars', n === 1 ? 'نجمة واحدة' : fmt(n) + ' نجمة');
const plusName = () => V('Shawki Plus', 'شوكي بلس');
const appName = () => V('Shawki', 'شوكي');
const SLOT_BG = { breakfast: '#FFF4B8', snack1: '#DDF6D4', lunch: '#FFE0D1', snack2: '#DDF6D4', dinner: '#D6EEFF', snack3: '#DDF6D4', snack4: '#DDF6D4' };

/* ---------- sounds (George: no talking, only claps, a water clink and wood ticks) ---------- */
let LAC = null;
function sfxOn() { return store.get('mvSound', true) !== false; }
function sfx(kind) {
  if (!sfxOn()) return;
  try {
    const ac = LAC || (LAC = new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state === 'suspended') ac.resume();
    const now = ac.currentTime;
    const noise = (at, dur, freq, q, vol) => {
      const len = Math.max(1, Math.floor(ac.sampleRate * dur)), buf = ac.createBuffer(1, len, ac.sampleRate), ch = buf.getChannelData(0);
      for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
      src.connect(f); f.connect(g); g.connect(ac.destination); src.start(at);
    };
    const tone = (at, freq, dur, vol, type) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = type || 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + dur + 0.02);
    };
    if (kind === 'tick') { tone(now, 1150, 0.06, 0.25, 'triangle'); noise(now, 0.03, 2600, 6, 0.5); }
    else if (kind === 'clink') { tone(now, 2350, 0.7, 0.12); tone(now, 3520, 0.5, 0.06); tone(now + 0.09, 2650, 0.6, 0.08); }
    else if (kind === 'clap') { let at = now; for (let i = 0; i < 9; i++) { noise(at, 0.06, 1300 + Math.random() * 500, 1.4, 0.9); noise(at + 0.012, 0.05, 1700, 1.2, 0.6); at += 0.11 + Math.random() * 0.06; } }
  } catch (e) { }
}
mvBeep = function () { };

/* ---------- buddy: Lina's fork head everywhere, full body only on Move ---------- */
const LBUD_COLORS = [['#F24E12', 'Orange', 'برتقالي'], ['#3DBE3D', 'Green', 'أخضر'], ['#1E9BF0', 'Blue', 'أزرق'], ['#0F3B33', 'Night', 'ليلي'], ['#E0546A', 'Berry', 'توتي']];
const LHAT = {
  sprout: '<path d="M80 -6v-16" stroke="#2E9A2E" stroke-width="5" stroke-linecap="round"/><path d="M80 -18c-6-12-20-13-25-7 4 9 15 12 25 7z" fill="#3DBE3D"/><path d="M80 -21c6-12 20-13 25-7-4 9-15 12-25 7z" fill="#2E9A2E"/>',
  beanie: '<path d="M42 14a38 32 0 0 1 76 0z" fill="#1E9BF0"/><rect x="38" y="8" width="84" height="12" rx="6" fill="#0B5E99"/><circle cx="80" cy="-22" r="9" fill="#FFD21F"/>',
  chef: '<rect x="52" y="0" width="56" height="16" rx="4" fill="#fff" stroke="#E2EBC2" stroke-width="2"/><path d="M50 4c-14-6-8-28 8-22 3-14 31-14 36 0 16-6 22 16 8 22z" fill="#fff" stroke="#E2EBC2" stroke-width="2"/>',
  sunhat: '<ellipse cx="80" cy="12" rx="62" ry="12" fill="#FFD21F"/><path d="M50 12a30 26 0 0 1 60 0z" fill="#FFE46B"/><rect x="50" y="3" width="60" height="7" fill="#F24E12"/>',
  flowers: [50, 80, 110].map((x, i) => { const y = i === 1 ? -6 : 2; return [0, 72, 144, 216, 288].map(r => '<ellipse cx="' + x + '" cy="' + (y - 7) + '" rx="5" ry="8" fill="' + ['#FFD21F', '#E0546A', '#1E9BF0'][i] + '" transform="rotate(' + r + ' ' + x + ' ' + y + ')"/>').join('') + '<circle cx="' + x + '" cy="' + y + '" r="4.5" fill="#fff"/>'; }).join(''),
  crown: '<path d="M48 14l-3-34 18 14 17-22 17 22 18-14-3 34z" fill="#FFD21F" stroke="#C99A00" stroke-width="3" stroke-linejoin="round"/><circle cx="80" cy="-2" r="5" fill="#E0546A"/>'
};
buddySvg = function (b, size, o) {
  o = o || {}; b = b || BD;
  const bg = LBUD_COLORS.some(c => c[0] === b.color) ? b.color : '#F24E12';
  const face = bg === '#0F3B33' ? '#FFD21F' : bg;
  const hat = LHAT[b.hat] || '';
  const vb = hat ? '0 -34 160 194' : '0 0 160 160', h = size, w = Math.round(size * (hat ? 160 / 194 : 1));
  return '<svg class="L-head" viewBox="' + vb + '" width="' + w + '" height="' + h + '" ' + (o.label ? 'role="img" aria-label="' + esc(o.label) + '"' : 'aria-hidden="true"') + '><rect width="160" height="160" rx="40" fill="' + bg + '"/><g transform="translate(32 26) scale(.78)"><path d="M52 104 H68 L70 134 Q70 142 60 142 Q50 142 50 134 Z" fill="#FBFDEE"/><rect x="36" y="4" width="12" height="44" rx="6" fill="#FBFDEE"/><rect x="54" y="4" width="12" height="44" rx="6" fill="#FBFDEE"/><rect x="72" y="4" width="12" height="44" rx="6" fill="#FBFDEE"/><path d="M22 46 Q22 34 34 34 H86 Q98 34 98 46 V68 Q98 100 72 110 H48 Q22 100 22 68 Z" fill="#FBFDEE"/><path d="M39 66 Q47 56 55 66 M65 66 Q73 56 81 66" stroke="' + face + '" stroke-width="5" stroke-linecap="round" fill="none"/><path d="M46 78 Q60 100 74 78 Z" fill="' + face + '"/><path d="M104 -14 L108 -3 L119 1 L108 5 L104 16 L100 5 L89 1 L100 -3 Z" fill="#FFD21F"/><circle cx="2" cy="6" r="5" fill="#3DBE3D"/><circle cx="118" cy="40" r="4" fill="#1E9BF0"/><circle cx="8" cy="-12" r="4" fill="#FFD21F"/></g>' + hat + '</svg>';
};
openBuddy = function () {
  const n = v3Stars(), tab = ui.budTab || 'hats', nh = nextHat();
  const tabs = '<div class="L-tabs" role="tablist">' + [['hats', V('Hats', 'قبعات')], ['colours', V('Colours', 'ألوان')]].map(x => '<button role="tab" data-act="LbudTab" data-v="' + x[0] + '" aria-selected="' + (tab === x[0]) + '">' + esc(x[1]) + '</button>').join('') + '</div>';
  const grid = tab === 'hats'
    ? HATS.map(x => { const locked = n < x[2], on = (BD.hat || 'none') === x[0]; return '<button class="L-tile' + (on ? ' on' : '') + (locked ? ' locked' : '') + '" data-act="budHat" data-v="' + x[0] + '" aria-pressed="' + on + '"' + (locked ? ' aria-disabled="true"' : '') + '>' + buddySvg(Object.assign({}, BD, { hat: x[0] }), 58) + '<span>' + esc(t(x[1])) + '</span>' + (locked ? '<i>' + LSTAR + fmt(x[2]) + '</i>' : '') + '</button>'; }).join('')
    : LBUD_COLORS.map(c => { const on = (LBUD_COLORS.some(z => z[0] === BD.color) ? BD.color : '#F24E12') === c[0]; return '<button class="L-tile' + (on ? ' on' : '') + '" data-act="budColor" data-v="' + c[0] + '" aria-pressed="' + on + '">' + buddySvg(Object.assign({}, BD, { color: c[0], hat: 'none' }), 58) + '<span>' + esc(V(c[1], c[2])) + '</span></button>'; }).join('');
  sheet('<div class="L-budtop">' + buddySvg(BD, 120, { label: buddyName() }) + '<div class="h2">' + esc(buddyName()) + '</div></div>' +
    '<label class="field"><span>' + esc(V('Name', 'الاسم')) + '</span><input class="inp" id="budName" maxlength="20" placeholder="' + esc(appName()) + '" value="' + esc(BD.name) + '"></label>' +
    tabs + '<div class="L-tiles">' + grid + '</div><button class="btn pri block" style="margin-top:16px" data-act="budDone">' + esc(t('done')) + '</button>', 'L-sheet');
};

/* ---------- food art in Lina's arch tiles ---------- */
function lArt(o, size, bg) {
  const art = o && o.art && LART[o.art];
  return '<span class="L-arch" style="width:' + size + 'px;height:' + Math.round(size * 1.12) + 'px;background:' + (bg || '#FFF4B8') + '">' + (art ? '<svg viewBox="0 0 100 100" width="' + Math.round(size * .9) + '" height="' + Math.round(size * .9) + '" aria-hidden="true">' + art + '</svg>' : foodIcon(mealIcon(o), Math.round(size * .62))) + '</span>';
}
function lKitArt(k, size) { const a = LART['k_' + k]; return '<span class="L-arch" style="width:' + size + 'px;height:' + Math.round(size * 1.12) + 'px;background:' + (KT_BG[k] || '#FFF4B8') + '">' + (a ? '<svg viewBox="0 0 100 100" width="' + Math.round(size * .9) + '" height="' + Math.round(size * .9) + '" aria-hidden="true">' + a + '</svg>' : '') + '</span>'; }

/* ---------- 13 kitchens (Hala's Doc) ---------- */
const KT_LIST = [['gulf', 'Gulf', 'خليجي'], ['levant', 'Levant', 'شامي'], ['egypt', 'Egyptian', 'مصري'], ['med', 'Mediterranean', 'متوسطي'], ['italian', 'Italian', 'إيطالي'], ['turkish', 'Turkish', 'تركي'], ['persian', 'Persian', 'فارسي'], ['indian', 'Indian', 'هندي'], ['eastasian', 'East Asian', 'شرق آسيوي'], ['mexican', 'Mexican', 'مكسيكي'], ['american', 'American', 'أمريكي'], ['african', 'African', 'أفريقي'], ['every', 'A bit of everything', 'من كل شي']];
const KT_BG = { gulf: '#FFF4B8', levant: '#DDF6D4', egypt: '#FFE0D1', med: '#D6EEFF', italian: '#FFE0D1', turkish: '#FFF4B8', persian: '#DDF6D4', indian: '#FFE0D1', eastasian: '#D6EEFF', mexican: '#FFF4B8', american: '#D6EEFF', african: '#DDF6D4', every: '#FFF4B8' };
Object.keys(KITCHENS).forEach(k => { delete KITCHENS[k]; });
KT_LIST.forEach(([k, en, ar]) => { const key = 'kt_' + k; KITCHENS[k] = key; I18N.en[key] = en; I18N.ar[key] = ar; });
kitchenPicker = function () {
  const on = S.settings.kitchens || [];
  return '<div class="L-kits" role="group" aria-label="' + esc(V('Kitchens I love', 'مطابخ أحبها')) + '">' + KT_LIST.map(([k]) => '<button type="button" class="L-kit" data-act="kitchen" data-v="' + k + '" aria-pressed="' + on.includes(k) + '">' + lKitArt(k, 64) + '<span>' + esc(t(KITCHENS[k])) + '</span><i aria-hidden="true">' + lsvg('check', 14) + '</i></button>').join('') + '</div>';
};

/* ---------- navigation: Lina's five tabs, no locks ---------- */
const LTABS = [['today', 'tabToday', 'home'], ['plan', 'tabPlan', 'plan'], ['move', 'tabMove', 'move'], ['groceries', 'tabGroceries', 'grocery'], ['progress', 'tabProgress', 'progress']];
renderInner = function () {
  document.documentElement.lang = lang();
  document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  document.body.classList.add('L');
  if (!S.settings.onboarded) { renderWelcome(); return; }
  if (v3TrialOver()) { renderPaywall(); return; }
  const y = window.scrollY;
  const body = noPlan() && ['today', 'plan', 'groceries'].includes(ui.tab) ? renderNoPlan() : ui.tab === 'today' ? renderToday() : ui.tab === 'plan' ? renderPlan() : ui.tab === 'groceries' ? renderGroceries() : ui.tab === 'progress' ? renderProgress() : ui.tab === 'move' ? renderMove() : renderSettings();
  $('#root').innerHTML = '<div class="app">' + body + '</div><nav class="nav L-nav" aria-label="' + esc(t('mainMenu')) + '"><div>' + LTABS.map(([id, k, ic]) => '<button data-act="tab" data-v="' + id + '"' + (ui.tab === id ? ' aria-current="page"' : '') + '><span class="L-pill">' + lsvg(ic, 22) + '</span><span>' + esc(t(k)) + '</span></button>').join('') + '</div></nav>';
  if (ui.tab === 'progress') drawWeight();
  rigWake();
  window.scrollTo(0, y);
};
v3TodayMid = function () { return ''; };

/* ---------- Today (Lina: Flagship) ---------- */
const _lToday = renderToday;
function lTodayExtras() {
  const keep = v3TodayMid; v3TodayMid = () => '\u0001';
  let h = ''; try { h = _lToday(); } finally { v3TodayMid = keep; }
  const i = h.indexOf('\u0001'); return i >= 0 ? h.slice(i + 1) : '';
}
function lTierChip() {
  const d = v3Day();
  return V3.tier === 'free' ? '<span class="L-chip">' + esc(V('Free trial, day ' + Math.min(d, V3.trial) + ' of ' + V3.trial, 'تجربة مجانية، يوم ' + Math.min(d, V3.trial) + ' من ' + V3.trial)) + '</span>' : '<span class="L-chip grn">' + esc(plusName()) + '</span>';
}
renderToday = function () {
  const date = today(), m = dayModel(date), l = S.logs[date] || {};
  const next = m.meals.find(x => !x.done), hr = new Date().getHours(), d = v3Day();
  const eaten = Math.round(m.eaten), tg = target(), left = tg - eaten;
  const room = left > tg * 0.5 ? V('lots of room left', 'باقي الكثير') : left > 0 ? V(fmt(left) + ' left', 'باقي ' + fmt(left)) : V('all in for today', 'اكتمل اليوم');
  const greet = hr < 12 ? V('Good morning', 'صباح الخير') : hr < 18 ? V('Good afternoon', 'مساء الخير') : V('Good evening', 'مساء الخير');
  let h = '<div class="page L-today"><header class="L-top"><div><span class="L-date">' + esc(pISO(date).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' })) + '</span><h1>' + esc(greet + (S.settings.name ? V(', ', '، ') + S.settings.name : '')) + '</h1></div><button class="L-iconbtn" data-act="tab" data-v="setup" aria-label="' + esc(t('tabSettings')) + '">' + lsvg('gear', 22) + '</button></header>';
  h += '<div class="L-chips"><span class="L-chip yel">' + LFLAME + esc(V(d + (d === 1 ? ' day' : ' days') + ' with Shawki', d + ' ' + (d === 1 ? 'يوم' : 'أيام') + ' مع شوكي')) + '</span>' + lTierChip() + '</div>';
  h += '<button class="L-banner" data-act="' + (BD.name ? 'tip' : 'buddy') + '"><span class="L-banner-bud">' + buddySvg(BD, 58) + '</span><span class="L-bubble"><span>' + esc(BD.name ? pickTip(m) : V('Hi! Tap me to give me a name.', 'أهلاً! اضغط علي لتعطيني اسماً.')) + '</span><span class="L-kchip"><bdi>' + esc(V(fmt(eaten) + ' of ' + fmt(tg) + ' kcal', fmt(eaten) + ' من ' + fmt(tg) + ' سعرة')) + '</bdi>, ' + esc(room) + '</span></span></button>';
  const rb = v3RhythmBanner(); if (rb) h += rb;
  if (V3.tier === 'free' && d >= V3.trial - 2 && !v3TrialOver()) h += '<button class="L-card L-soft" data-act="v3pay"><b>' + esc(V('Your free trial ends in ' + (V3.trial - d + 1) + (V3.trial - d + 1 === 1 ? ' day' : ' days'), 'تنتهي تجربتك المجانية بعد ' + (V3.trial - d + 1) + ' أيام')) + '</b><span class="small muted block">' + esc(V('Keep your plan, meals and buddy with ' + plusName() + '.', 'احتفظ بخطتك ووجباتك ورفيقك مع ' + plusName() + '.')) + '</span></button>';
  dayWarnings(date, m.info.d).forEach(w => { h += '<p class="note warn">' + esc(w.kind === 'grp' ? t('grpMissing', { g: GRP_NAME[w.g] }) : t('dayShort', { n: w.n })) + '</p>'; });
  h += '<ol class="L-tl">';
  m.meals.forEach(x => {
    const now = next && next.slot === x.slot, bg = SLOT_BG[x.slot] || '#FFF4B8';
    h += '<li class="L-row' + (x.done ? ' done' : now ? ' now' : '') + '"><span class="L-time">' + esc(fmtTime(x.time)) + '</span><span class="L-dot" aria-hidden="true">' + (x.done ? lsvg('check', 14) : '') + '</span>';
    if (now) {
      const locked = (((S.logs[date] || {}).locks || {})[x.slot]);
      h += '<div class="L-now"><button class="L-nowhead" data-act="mealSheet" data-slot="' + x.slot + '">' + lArt(x.r.opt, 62, bg) + '<span class="L-nowtxt"><span class="L-nowlbl">' + esc(t('tlNow', { m: slotName(x.slot) })) + '</span><span class="L-ttl">' + esc(dispTitle(x)) + '</span><span class="L-chip yel sm">' + fmt(x.k) + ' ' + esc(t('kcal')) + '</span></span></button>' +
        (x.r.hits.length ? '<p class="note warn">' + esc(t('contains', { f: x.r.hits.map(nm).join(lang() === 'ar' ? '، ' : ', ') })) + '</p>' : '') +
        '<button class="L-btn pri" data-act="toggle" data-slot="' + x.slot + '">' + esc(t('ateAsPlanned')) + '</button>' +
        '<div class="L-nowmore">' + (locked ? '' : '<button class="L-link" data-act="mix" data-slot="' + x.slot + '" data-date="' + date + '">' + lsvg('swap', 16) + esc(V('Swap', 'تبديل')) + '</button>') + '<button class="L-link" data-act="ateSome" data-slot="' + x.slot + '">' + esc(t('ateSome')) + '</button></div></div>';
    } else {
      h += '<button class="L-line" data-act="mealSheet" data-slot="' + x.slot + '" aria-label="' + esc(slotName(x.slot) + (x.done ? ', ' + t('eaten') : '')) + '">' + lArt(x.r.opt, 44, bg) + '<span class="L-linetxt"><span class="L-ttl sm">' + esc(dispTitle(x)) + '</span><span class="L-sub">' + esc(slotName(x.slot)) + (lang() === 'ar' ? '، ' : ', ') + fmt(x.k) + ' ' + esc(t('kcal')) + '</span></span>' + '' + '</button>';
    }
    h += '</li>';
  });
  h += '</ol>';
  if (!next && m.meals.length) h += '<div class="L-card L-alldone"><b>' + esc(t('allDone')) + '</b><span class="small muted block">' + esc(t('allDoneSub')) + '</span></div>';
  // water (Nour: a way to log water)
  const water = l.water || 0, gGoal = glassesGoal();
  h += '<div class="L-card L-water"><span class="L-wico">' + lsvg('glass', 22) + '</span><span class="flex1"><b class="block">' + esc(V('Water', 'الماء')) + '</b><span class="L-sub">' + esc(V(water + ' of ' + gGoal + ' glasses', water + ' من ' + gGoal + ' أكواب')) + '</span><span class="L-wbar"><i style="width:' + Math.min(100, Math.round(water / gGoal * 100)) + '%"></i></span></span><button class="L-round" data-act="water" data-i="' + Math.min(gGoal, water + 1) + '" aria-label="' + esc(V('Add a glass', 'أضف كوباً')) + '">' + lsvg('plus', 20) + '</button></div>';
  const mn = movedMin(l), n = v3Stars(), nh = nextHat();
  h += '<button class="L-card L-rowcard" data-act="tab" data-v="move"><span class="L-mvico">' + lsvg('move', 22) + '</span><span class="flex1"><b class="block">' + esc(V('Move', 'الحركة')) + '</b><span class="L-sub">' + esc(mn ? V(mn + ' min moved today, nice', mn + ' دقيقة حركة اليوم، رائع') : V('Quick 7 is ready when you are', 'تمرين ٧ دقائق جاهز متى ما أردت')) + '</span></span>' + lsvg('chev', 18) + '</button>';
  return h + lTodayExtras() + '</div>';
};

/* ---------- meal detail (Lina: MealDetail) ---------- */
openMealSheet = function (slot, date) {
  date = date || today();
  const info = dayInfo(date), x = mealsFor(date, info.d).find(z => z.slot === slot);
  if (!x) return;
  const o = x.r.opt, isToday = date === today();
  const day = pISO(date).toLocaleDateString(LOC(), { weekday: 'long' });
  const kt = o.kt && KITCHENS[o.kt] ? '<span class="L-chip sm">' + esc(t(KITCHENS[o.kt])) + '</span>' : '';
  let sw = '';
  if (!o.flex && !(((S.logs[date] || {}).locks || {})[slot])) {
    const r = candsFor(slot, date, info.d);
    const lim = Math.max(40, x.k * 0.1);
    const near = r ? r.list.map((c, i) => Object.assign({ i }, c)).filter(c => !c.cur && Math.abs(c.diff) <= lim).sort((a, b) => (ktLove(b.o) - ktLove(a.o)) || Math.abs(a.diff) - Math.abs(b.diff)).slice(0, 3) : [];
    if (near.length) {
      ui.Lswap = { slot, date, d: info.d, list: r.list };
      sw = '<div class="L-sec"><b>' + esc(V('Swap for something similar', 'بدّل بشي مشابه')) + '</b><span class="L-sub">' + esc(V('Your kitchens first, within 10%', 'مطابخك أولاً، ضمن ١٠٪')) + '</span></div><div class="L-swaps">' +
        near.map(c => '<div class="L-swap">' + lArt(c.o, 40, SLOT_BG[slot]) + '<span class="flex1"><span class="L-ttl sm">' + esc(ttl(c.o)) + '</span><span class="L-sub">' + fmt(x.k + c.diff) + ' ' + esc(t('kcal')) + '</span></span><button class="L-btn sec sm" data-act="Lswap" data-i="' + c.i + '">' + esc(V('Swap', 'تبديل')) + '</button></div>').join('') +
        '<button class="L-link" data-act="mix" data-slot="' + slot + '" data-date="' + date + '">' + esc(V('See all swaps', 'كل التبديلات')) + '</button></div>';
    }
  }
  sheet('<div class="L-mtop"><button class="L-iconbtn" data-act="closeSheet" aria-label="' + esc(V('Back', 'رجوع')) + '">' + lsvg('back', 20) + '</button><div><span class="L-date">' + esc(day + (lang() === 'ar' ? '، ' : ', ') + fmtTime(x.time)) + '</span><div class="h2 L-orange">' + esc(slotName(slot)) + '</div></div></div>' +
    '<div class="L-hero">' + lArt(o, 120, '#FFFDF2') + '<div class="L-herotxt">' + kt + '<div class="L-ttl lg">' + esc(dispTitle(x)) + '</div><div class="L-kbig"><bdi>' + fmt(x.k) + '</bdi> <span>' + esc(t('kcal')) + '</span></div></div></div>' +
    allergenRow(o) + mealDetail(x, info.d, date) + sw +
    (isToday ? '<div class="L-sticky"><button class="L-btn pri" data-act="toggle" data-slot="' + slot + '" data-close="1">' + esc(x.done ? t('notEaten') : t('ateAsPlanned')) + '' + '</button>' + (x.done ? '' : '<button class="L-link" data-act="ateSome" data-slot="' + slot + '">' + esc(t('ateSome')) + '</button>') + (o.recipe && plan().recipes.some(r => r.id === o.recipe) ? '<button class="L-link" data-act="recipe" data-id="' + esc(o.recipe) + '">' + esc(t('recipe')) + '</button>' : '') + '</div>' : ''), 'L-sheet L-meal');
};

/* ---------- Move (Lina: Move, MoveWorkout, MovePlayer, MoveDone; Tarek's plans) ---------- */
v3BuildMoves = function () {
  const q = !!S.settings.quiet, sw = k => (q && QUIET_SWAP[k]) || k;
  const W = [
    { id: 'quick7', lv: 'easy', where: 'home', color: '#3DBE3D', steps: WU('march', 'arms', 'twist').concat(CIRC(1, 30, 20, ['squat', 'wallpush', 'stepjack', 'bridge', 'kplank'])).concat(WU('child', 'cobra')) },
    { id: 'easy10', lv: 'easy', where: 'home', color: '#3DBE3D', steps: WU('march', 'arms', 'twist').concat(CIRC(2, 30, 20, ['squat', 'wallpush', 'calf', 'bridge', 'birddog'])).concat(WU('child', 'cobra')) },
    { id: 'stretch', lv: 'easy', where: 'home', color: '#1E9BF0', steps: WU('march', 'hips').concat([ST('child', 60), ST('cobra', 45), ST('ham', 60), ST('quad', 60), ST('spinal', 60)]) },
    { id: 'full10', lv: 'medium', where: 'home', color: '#FFD21F', steps: WU('march', 'arms', 'twist').concat(CIRC(2, 40, 20, ['squat', 'kneepush', 'climb', 'deadbug'])).concat(WU('child', 'spinal')) },
    { id: 'cardio10', lv: 'medium', where: 'home', color: '#F24E12', steps: WU('march', 'arms', 'hips').concat(CIRC(2, 40, 20, ['stepjack', 'box', 'hkmarch', 'squat'])).concat(WU('quad', 'ham')) },
    { id: 'core7', lv: 'medium', where: 'home', color: '#1E9BF0', steps: WU('march', 'twist').concat(CIRC(1, 40, 20, ['plank', 'deadbug', 'bicycle', 'birddog', 'sideplank'])).concat(WU('child', 'cobra')) },
    { id: 'power20', lv: 'harder', where: 'home', color: '#F24E12', steps: WU('march', 'arms', 'hips', 'legsw', 'inch').concat(CIRC(3, 45, 15, ['lunge', sw('jacks'), 'bridge1'])).concat([ST('water', 30)]).concat(CIRC(2, 45, 15, ['push', 'taps', sw('hknees'), 'superman'])).concat(WU('child', 'cobra', 'ham', 'quad')) },
    { id: 'walk', lv: 'easy', where: 'out', kit: 'mvKitShoes', color: '#3DBE3D', steps: [{ n: 'mvEasyWalk', s: 180, how: 'mvEasyWalkHow' }, { n: 'mvBrisk', s: 840, how: 'mvBriskHow', easy: 'mvBriskEasy' }, { n: 'mvCool', s: 180, how: 'mvCoolHow' }] }
  ];
  MOVES.length = 0; W.forEach(w => { if (!w.kit) w.kit = 'mvKitNone'; MOVES.push(w); });
};
Object.assign(I18N.en, { mv_easy10: 'Easy 10', mvd_easy10: 'Two gentle rounds for your whole body, no jumping.', mv_cardio10: 'Cardio 10', mvd_cardio10: 'Get your heart going with no jumping at all.', mvd_power20: 'Three rounds, jumps included. Quiet mode swaps them for steps.' });
Object.assign(I18N.ar, { mv_easy10: 'سهل ١٠', mvd_easy10: 'جولتان هادئتان لكل الجسم بدون قفز.', mv_cardio10: 'كارديو ١٠', mvd_cardio10: 'حرّك قلبك بدون أي قفز.', mvd_power20: 'ثلاث جولات مع قفز. الوضع الهادئ يبدّله بخطوات.' });
v3BuildMoves();
const mvMoveCount = w => new Set(w.steps.filter(x => !x.rest && x.mv).map(x => x.mv)).size;
const mvEn = x => (x && x.mv && TM[x.mv] ? TM[x.mv][1] : '');
const lvName = lv => ({ easy: V('Easy', 'سهل'), medium: V('Medium', 'متوسط'), harder: V('Harder', 'أصعب') }[lv]);
// Tarek's 7 plans. Each week lists the workouts to aim for; rest days in between.
const MV_PLANS = [
  { id: 'starter', en: 'Starter path', ar: 'مسار البداية', weeks: [['quick7', 'quick7', 'quick7'], ['quick7', 'quick7', 'easy10', 'easy10'], ['full10', 'full10', 'full10', 'quick7'], ['full10', 'full10', 'full10', 'power20']], sub: ['4 weeks, from 7 easy minutes to 10 medium ones', '٤ أسابيع، من ٧ دقائق سهلة إلى ١٠ متوسطة'] },
  { id: 'quick', en: 'Quick 7', ar: 'السريع ٧', weeks: [['quick7', 'quick7', 'quick7']], sub: ['7 easy minutes, 3 days a week', '٧ دقائق سهلة، ٣ أيام أسبوعياً'] },
  { id: 'quiet', en: 'Quiet plan', ar: 'الخطة الهادئة', quiet: 1, weeks: [['cardio10', 'easy10', 'cardio10']], sub: ['No jumps, kind to neighbours below', 'بدون قفز، لطيفة مع الجيران'] },
  { id: 'power', en: 'Power plan', ar: 'خطة القوة', weeks: [['power20', 'full10', 'power20']], sub: ['Harder days with jumps', 'أيام أصعب مع قفز'] },
  { id: 'strong', en: 'Strong at home', ar: 'قوي في البيت', weeks: [['full10', 'core7', 'full10', 'power20']], sub: ['Strength for your whole body', 'قوة لكل الجسم'] },
  { id: 'core', en: 'Core and posture', ar: 'البطن والقوام', weeks: [['core7', 'stretch', 'core7'], ['core7', 'stretch', 'core7', 'core7']], sub: ['2 weeks for a stronger middle', 'أسبوعان لوسط أقوى'] },
  { id: 'walking', en: 'Walk and move', ar: 'امشِ وتحرّك', weeks: [['walk', 'walk', 'stretch', 'walk']], sub: ['Brisk walks and a stretch', 'مشي سريع وتمدد'] }
];
const mvPlan = () => MV_PLANS.find(p => p.id === S.settings.mvPlan) || MV_PLANS[0];
function mvWeekNo(p) { const st = S.settings.mvStart || v3Joined(); return Math.min(p.weeks.length, Math.max(1, Math.floor(diffDays(st, today()) / 7) + 1)); }
function mvWeekDates() { const d = pISO(today()), dow = (d.getDay() + 6) % 7, out = []; for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() - dow + i); out.push(lISO(x)); } return out; }
const lISO = x => x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0');
renderMove = function () {
  const p = mvPlan(), wk = mvWeekNo(p), list = p.weeks[wk - 1], todayL = S.logs[today()] || {};
  const doneIds = (todayL.moves || []).map(m => m.id);
  // a different workout each day (George, 22 Dec): rotate through this week's plan, or through the level the person tapped
  const dayN = Math.max(0, diffDays(S.settings.mvStart || v3Joined(), today()));
  const planW = MOVES.filter(w => w.where === 'home'), autoW = planW.length ? planW[dayN % planW.length] : null; // Tarek's 8-day order
  const wantLv = ui.mvLv || (autoW || {}).lv || 'easy';
  const lvList = MOVES.filter(w => w.lv === wantLv && w.where === 'home');
  const heroW = !ui.mvLv && autoW ? autoW : lvList.length ? lvList[dayN % lvList.length] : null;
  let h = '<div class="page L-move"><span class="L-date">' + esc(V('No equipment. Just you and the floor.', 'بدون أدوات. فقط أنت والأرض.')) + '</span><div class="L-headrow"><h1 class="L-orange">' + esc(V('Move', 'الحركة')) + '</h1><span class="L-chip yel">' + esc(V('Week ' + wk, 'الأسبوع ' + wk)) + '</span></div>';
  h += '<div class="L-tabs" role="tablist">' + ['easy', 'medium', 'harder'].map(lv => '<button role="tab" data-act="LmvLv" data-v="' + lv + '" aria-selected="' + (wantLv === lv) + '">' + esc(lvName(lv)) + '</button>').join('') + '</div>';
  if (heroW) {
    const first = heroW.steps.find(x => x.mv);
    h += '<div class="L-mvhero"><div class="L-mvtop">' + rigStage(rigFor(mvEn(first)), false, 'sm') + '<div class="L-mvherotxt"><span class="L-lvl">' + esc(lvName(heroW.lv) + V(', at home', '، في البيت')) + '</span><b class="L-ttl lg">' + esc(mvName(heroW)) + '</b><span class="L-sub">' + esc(V(mvMins(heroW) + ' min, ' + mvMoveCount(heroW) + ' moves', mvMins(heroW) + ' دقيقة، ' + mvMoveCount(heroW) + ' حركة')) + '</span></div></div>' +
      '<div class="L-chips"><span class="L-chip grn sm">' + esc(V('No equipment', 'بدون أدوات')) + '</span><span class="L-chip grn sm">' + esc(V('Warm-up and cool-down on', 'إحماء وتهدئة')) + '</span><span class="L-chip grn sm">' + esc(V('Easier button', 'زر أسهل')) + '</span></div>' +
      '<button class="L-btn grn wide" data-act="mvOpen" data-v="' + heroW.id + '">' + lsvg('play', 18) + esc(doneIds.includes(heroW.id) ? V('Go again', 'مرة ثانية') : V('Start with ' + buddyName(), 'ابدأ مع ' + buddyName())) + '</button></div>';
  }
  h += '<div class="L-card L-list">' + lvList.filter(w => w !== heroW).map(w => '<button class="L-lrow" data-act="mvOpen" data-v="' + w.id + '">' + rigStage(rigFor(mvEn(w.steps.find(x => x.mv))), false, 'xs') + '<span class="flex1"><b class="block">' + esc(mvName(w)) + '</b><span class="L-sub">' + esc(V(mvMins(w) + ' min, ' + mvMoveCount(w) + ' moves', mvMins(w) + ' دقيقة، ' + mvMoveCount(w) + ' حركة')) + '</span></span>' + (doneIds.includes(w.id) ? '<span class="L-chip grn sm">' + esc(V('Done today', 'تم اليوم')) + '</span>' : lsvg('chev', 18)) + '</button>').join('') +
    '<button class="L-lrow" data-act="LmvPlans">' + rigStage('bridge', false, 'xs') + '<span class="flex1"><b class="block">' + esc(V('More sports', 'رياضات أكثر')) + '</b><span class="L-sub">' + esc(V('All ' + MOVES.filter(w => w.where === 'home').length + ' workouts', 'كل التمارين')) + '</span></span>' + lsvg('chev', 18) + '</button></div>';
  // week path
  const dates = mvWeekDates(), dn = V(['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'], ['ن', 'ث', 'ر', 'خ', 'ج', 'س', 'ح']);
  const doneN = dates.filter(dd => ((S.logs[dd] || {}).moves || []).length).length;
  h += '<div class="L-card L-week"><div class="L-row2"><b>' + esc(V(p.en + ', week ' + wk, p.ar + '، الأسبوع ' + wk)) + '</b><span class="L-sub">' + esc(V(Math.min(doneN, list.length) + ' of ' + list.length + ' this week', Math.min(doneN, list.length) + ' من ' + list.length + ' هذا الأسبوع')) + '</span></div><div class="L-days">' + dates.map((dd, i) => { const did = ((S.logs[dd] || {}).moves || []).length; return '<span class="L-day' + (did ? ' did' : '') + (dd === today() ? ' today' : '') + '"><i>' + (did ? lsvg('check', 14) : '') + '</i>' + esc(dn[i]) + '</span>'; }).join('') + '</div><p class="L-sub">' + esc(V('Rest days are wins. Missed a day? No shame, the path just waits.', 'أيام الراحة إنجاز. فاتك يوم؟ لا مشكلة، المسار ينتظرك.')) + '</p></div>';
  h += '<div class="L-btnrow"><button class="L-btn grn" data-act="v3walk">' + lsvg('walk', 18) + esc(V('Log a walk', 'سجّل مشي')) + '</button><button class="L-btn out" data-act="mvLog">' + lsvg('plus', 18) + esc(V('Other workout', 'تمرين آخر')) + '</button></div>';
  h += '<button class="L-card L-quiet" data-act="v3quiet" aria-pressed="' + !!S.settings.quiet + '"><span class="flex1"><b class="block">' + esc(V('Quiet mode', 'الوضع الهادئ')) + '</b><span class="L-sub">' + esc(V('Swaps every jump for a quiet step', 'يبدّل كل قفزة بخطوة هادئة')) + '</span></span><span class="L-switch' + (S.settings.quiet ? ' on' : '') + '"><i></i></span></button>';
  const mv = todayL.moves || [];
  if (mv.length) h += '<div class="L-sec"><b>' + esc(V('Today', 'اليوم')) + '</b></div><div class="L-card L-list">' + mv.map(x => '<div class="L-lrow"><span class="L-mvdot did">' + lsvg('check', 14) + '</span><span class="flex1"><b class="block">' + esc(mvLabel(x)) + '</b><span class="L-sub">' + esc(V(x.min + ' min', x.min + ' دقيقة')) + '</span></span></div>').join('') + '</div>';
  return h + LSAFE() + '</div>';
};
function lPlansSheet() {
  // More sports (George, 22 Dec): every workout, by level; tap one to see it and start
  const row = w => '<button class="L-lrow" data-act="mvOpen" data-v="' + w.id + '"><span class="flex1"><b class="block">' + esc(mvName(w)) + '</b><span class="L-sub">' + esc(t('mvd_' + w.id)) + '</span><span class="L-sub block">' + esc(V(mvMins(w) + ' min, ' + mvMoveCount(w) + ' moves', mvMins(w) + ' دقيقة، ' + mvMoveCount(w) + ' حركة')) + '</span></span>' + lsvg('chev', 18) + '</button>';
  sheet('<div class="h2">' + esc(V('More sports', 'رياضات أكثر')) + '</div><p class="L-sub">' + esc(V('No equipment in any of them. Pick the one you feel like today.', 'كلها بدون أدوات. اختر ما يناسبك اليوم.')) + '</p>' +
    ['easy', 'medium', 'harder'].map(lv => { const ws = MOVES.filter(w => w.lv === lv && w.where === 'home'); return ws.length ? '<div class="L-sec"><b>' + esc(lvName(lv)) + '</b></div><div class="L-card L-list">' + ws.map(row).join('') + '</div>' : ''; }).join('') + '<div class="L-card L-list" style="margin-top:10px"><button class="L-lrow" data-act="v3walk"><span class="flex1"><b class="block">' + esc(V('Walk', 'مشي')) + '</b><span class="L-sub">' + esc(V('Log a walk of any length', 'سجّل مشياً بأي مدة')) + '</span></span>' + lsvg('chev', 18) + '</button></div>', 'L-sheet');
}
mvIntro = function (id) {
  const w = mvById(id); if (!w) return;
  const work = w.steps.filter(x => x.mv && !x.rest);
  const warm = [], cool = [], circ = []; let phase = 0;
  w.steps.forEach((x, i) => { if (x.rest) { phase = Math.max(phase, 1); return; } const nextRest = w.steps[i + 1] && w.steps[i + 1].rest; if (phase === 0 && !nextRest) warm.push(x); else if (nextRest || phase === 1 && x.s >= 30 && w.steps[i - 1] && w.steps[i - 1].rest) { phase = 1; if (!circ.some(c => c.n === x.n)) circ.push(x); } else { phase = 2; cool.push(x); } });
  const fin = []; if (w.steps.some(x => x.ph)) { warm.length = cool.length = circ.length = 0; w.steps.forEach(x => { if (x.rest) return; if (x.ph === 'w') { if (!warm.some(c => c.n === x.n)) warm.push(x); } else if (x.ph === 'c') cool.push(x); else if (x.ph === 'f') { if (!fin.length) fin.push(x); } else if (!circ.some(c => c.n === x.n)) circ.push(x); }); }
  const mainSteps = w.steps.filter(x => !x.ph), work1 = mainSteps.find(x => x.mv && mainSteps[mainSteps.indexOf(x) + 1] && mainSteps[mainSteps.indexOf(x) + 1].rest), rest1 = work1 && mainSteps[mainSteps.indexOf(work1) + 1];
  const rounds = circ.length ? Math.round(w.steps.filter(x => x.n === circ[0].n).length) : 1;
  const ico = x => '<span class="L-mini">' + esc(t(x.n)) + '</span>';
  sheet('<div class="L-mtop"><button class="L-iconbtn" data-act="closeSheet" aria-label="' + esc(V('Back', 'رجوع')) + '">' + lsvg('back', 20) + '</button><div><span class="L-date">' + esc(lvName(w.lv) + V(', ' + mvMins(w) + ' min, no equipment', '، ' + mvMins(w) + ' دقيقة، بدون أدوات')) + '</span><div class="h2">' + esc(mvName(w)) + '</div></div></div>' +
    rigStage(((circ[0] || work1 || work[0] || {}).mv) || 'march', false) + /* first real exercise, not the warm-up (22 Dec) */
    '<p class="L-sub center">' + esc(t('mvd_' + w.id)) + (work1 && rest1 ? ' ' + esc(V(work1.s + ' sec work, ' + rest1.s + ' sec rest', work1.s + ' ثانية عمل، ' + rest1.s + ' ثانية راحة')) : '') + '</p>' +
    (w.where === 'home' ? '<button class="L-card L-quiet" data-act="v3quietIntro" data-v="' + w.id + '" aria-pressed="' + !!S.settings.quiet + '"><span class="flex1"><b class="block">' + esc(V('Quiet mode', 'الوضع الهادئ')) + '</b><span class="L-sub">' + esc(V('No jumps, slow steps instead', 'بدون قفز، خطوات بطيئة بدلاً منه')) + '</span></span><span class="L-switch' + (S.settings.quiet ? ' on' : '') + '"><i></i></span></button>' : '') +
    (warm.length ? '<div class="L-sec"><b>' + esc(V('Warm-up', 'إحماء')) + '</b></div><div class="L-minis">' + warm.map(ico).join('') + '</div>' : '') +
    (circ.length ? '<div class="L-sec"><b>' + esc(V('Circuit', 'الدورة')) + '</b><span class="L-sub">' + esc(V(rounds === 1 ? '1 round' : rounds + ' rounds', rounds === 1 ? 'جولة واحدة' : rounds + ' جولات')) + '</span></div><ol class="L-card L-list L-circ">' + circ.map(x => '<li class="L-lrow"><span class="flex1"><b class="block">' + esc(t(x.n)) + '</b><span class="L-sub">' + esc(t(x.how)) + '</span></span><span class="L-sub">' + x.s + V(' s', ' ث') + '</span></li>').join('') + '</ol>' : '') +
    (fin.length ? '<div class="L-sec"><b>' + esc(V('Finisher', 'الختام القوي')) + '</b><span class="L-sub">' + esc(V('20 sec on, 10 off, 4 times', '٢٠ ث عمل و١٠ راحة، ٤ مرات')) + '</span></div><div class="L-minis">' + fin.map(ico).join('') + '</div>' : '') +
    (cool.length ? '<div class="L-sec"><b>' + esc(V('Cool-down', 'تهدئة')) + '</b></div><div class="L-minis">' + cool.map(ico).join('') + '</div>' : '') +
    LSAFE() + '<div class="L-sticky"><button class="L-btn pri" data-act="mvGo" data-v="' + w.id + '">' + esc(V('Start', 'ابدأ')) + '</button><button class="L-link" data-act="mvDid" data-v="' + w.id + '">' + esc(t('mvDidAlready')) + '</button></div>', 'L-sheet mv-sheet');
  rigWake();
};
mvStart = function (id) {
  const w0 = mvById(id); if (!w0) return;
  stopMv();
  const w = Object.assign({}, w0, { steps: [{ n: 'Lready', s: 10, how: 'LreadyHow', rest: 1, ready: 1, mv: (w0.steps.find(x => x.mv) || {}).mv }].concat(w0.steps) });
  const sound = sfxOn();
  const dashes = '<div class="L-dashes" id="mvDash">' + w.steps.filter(x => !x.rest).map(() => '<i></i>').join('') + '</div>';
  sheet('<div class="mv-play L-play"><div class="L-mtop"><button class="L-iconbtn" data-act="mvFinish" aria-label="' + esc(V('Finish', 'إنهاء')) + '">' + lsvg('back', 20) + '</button><div class="flex1"><div class="h3">' + esc(mvName(w)) + '</div><span class="L-sub" id="mvCount"></span></div><button class="L-iconbtn" data-act="mvSound" id="mvSoundBtn" aria-pressed="' + sound + '"></button></div>' + dashes +
    '<div class="L-stagewrap">' + rigStage('march', false) + '<span class="L-chip sm L-quietchip" id="LquietChip" hidden>' + esc(V('Quiet mode: slow step-in', 'الوضع الهادئ: خطوة بطيئة')) + '</span></div>' +
    '<div class="L-pname"><div class="flex1"><div class="h2" id="mvName" aria-live="polite"></div><p class="L-sub" id="mvHow"></p></div>' +
    '<div class="L-ring"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="#E2EBC2" stroke-width="10"/><circle id="mvArc" cx="60" cy="60" r="52" fill="none" stroke="#3DBE3D" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg><span id="mvTime" role="timer" aria-live="off"></span></div></div>' +
    '<button class="L-btn easy" data-act="LmvEasy" id="mvEasy" aria-pressed="false"></button><button class="L-btn sec sm" data-act="Lrest15" id="Lrest15" hidden>' + esc(V('+15 sec rest', '+١٥ ثانية راحة')) + '</button>' +
    '<div class="L-card L-next"><span class="L-sub">' + esc(V('Next up', 'التالي')) + '</span><b id="mvNext"></b></div>' + LSAFE() +
    '<div class="L-btnrow"><button class="L-btn sec" data-act="mvPrev" aria-label="' + esc(t('mvPrev')) + '">' + lsvg('back', 18) + '</button><button class="L-btn pri flex1" data-act="mvPause" id="mvPP"></button><button class="L-btn sec" data-act="mvNextBtn" id="LskipBtn">' + esc(V('Skip', 'تخطّي')) + '</button></div>' +
    '<div class="L-wbar big"><i id="mvAll" style="width:0%"></i></div></div>', 'L-sheet mv-sheet');
  MVP = { w, i: 0, left: w.steps[0].s, end: Date.now() + w.steps[0].s * 1000, run: true, sound, tmr: 0, last: -1, easy: false };
  mvWake(true); mvShow(); mvSoundBtn(); rigWake();
  MVP.tmr = setInterval(mvTick, 250);
};
I18N.en.Lready = 'Get ready'; I18N.ar.Lready = 'استعد';
I18N.en.LreadyHow = 'Find a clear spot. We start in 10 seconds.'; I18N.ar.LreadyHow = 'جد مكاناً فارغاً. نبدأ بعد ١٠ ثوانٍ.';
mvShow = function () {
  if (!MVP) return;
  const w = MVP.w, x = w.steps[MVP.i], nx = w.steps.slice(MVP.i + 1).find(s => !s.rest) || w.steps[MVP.i + 1];
  const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
  const real = w.steps.filter(s => !s.rest), ri = real.indexOf(x), doneReal = w.steps.slice(0, MVP.i).filter(s => !s.rest).length;
  { const kinds = [...new Set(real.map(s => s.n))], ki = kinds.indexOf((x.rest ? (w.steps.slice(MVP.i).find(s => !s.rest) || x) : x).n); set('mvCount', V('Move ' + (ki + 1) + ' of ' + kinds.length, 'الحركة ' + (ki + 1) + ' من ' + kinds.length)); }
  const same = w.steps.filter(s => s.n === x.n), round = x.rest ? 0 : same.indexOf(x) + 1;
  set('mvName', t(x.n));
  set('mvHow', (round && same.length > 1 && x.s >= 30 && w.steps.some(s => s.rest && !s.ready) ? V('Round ' + round + ' of ' + same.length + '. ', 'الجولة ' + round + ' من ' + same.length + '. ') : '') + (x.ready ? t(x.how) + ' ' + V('First up: ', 'أولاً: ') + t((w.steps[1] || {}).n || '') : t(x.how)));
  set('mvNext', nx ? t(nx.n) : V('Last one, nearly there', 'الأخيرة، اقتربت'));
  const ez = $('#mvEasy'); if (ez) { ez.hidden = !x.easy; ez.textContent = MVP.easy && x.easy ? V('Easier: ', 'أسهل: ') + t(x.easy) : V('Make it easier', 'اجعلها أسهل'); ez.setAttribute('aria-pressed', String(!!MVP.easy)); }
  const r15 = $('#Lrest15'); if (r15) r15.hidden = !(x.rest && !x.ready);
  const sk = $('#LskipBtn'); if (sk) sk.textContent = x.rest ? V('Skip rest', 'تخطّي الراحة') : V('Skip', 'تخطّي');
  const sv = document.querySelector('.L-play svg[data-rig]'), show = x.mv || (nx && nx.mv);
  if (sv) { sv.dataset.rig = rigFor(TM[show] ? TM[show][1] : ''); sv.dataset.easy = MVP.easy ? '1' : '0'; sv.dataset.paused = (!MVP.run || x.rest) ? '1' : '0'; }
  const qc = $('#LquietChip'); if (qc) qc.hidden = !(S.settings.quiet && x.mv && Object.values(QUIET_SWAP).includes(x.mv));
  const dash = $('#mvDash'); if (dash) [...dash.children].forEach((d, i) => { d.className = i < doneReal ? 'did' : i === ri ? 'now' : ''; });
  const pp = $('#mvPP'); if (pp) pp.textContent = MVP.run ? V('Pause', 'إيقاف مؤقت') : V('Resume', 'استئناف');
  const arc = $('#mvArc'); if (arc) arc.setAttribute('stroke', x.rest ? '#1E9BF0' : '#3DBE3D');
  mvPaint(); rigWake();
};
mvTick = function () {
  if (!MVP) return;
  if (!$('.mv-play')) { stopMv(); return; }
  if (!MVP.run) return;
  const w = MVP.w;
  let left = Math.ceil((MVP.end - Date.now()) / 1000);
  while (left <= 0) {
    if (MVP.i >= w.steps.length - 1) { MVP.left = 0; mvPaint(); mvComplete(Math.max(1, mvMins(w))); return; }
    MVP.i++; MVP.end += w.steps[MVP.i].s * 1000; left = Math.ceil((MVP.end - Date.now()) / 1000);
    mvBuzz([60]); MVP.last = -1; MVP.left = left; mvShow();
  }
  if (left !== MVP.left) { MVP.left = left; if (left <= 3 && left > 0 && MVP.last !== left && MVP.sound) { MVP.last = left; sfx('tick'); } mvPaint(); }
};
mvComplete = function (min) {
  const w = MVP ? MVP.w : null;
  if (MVP) { if (MVP.sound) sfx('clap'); mvBuzz([200, 100, 200]); }
  stopMv();
  mvFinishSheet(w ? { id: w.id, min } : { id: 'other', min });
};
mvFinishSheet = function (entry) {
  const date = today(), l = lg(date), before = { min: movedMin(l), st: stageOf(date) };
  l.moves = (l.moves || []).concat([entry]); save('logs'); render();
  ui.mvDone = { date, idx: l.moves.length - 1, before, entry };
  const w = mvById(entry.id);
  sheet('<div class="L-done">' + rigStage('jacks', false) + '<div class="h2">' + esc(V((w ? mvName(w) : mvLabel(entry)) + ', done!', (w ? mvName(w) : mvLabel(entry)) + '، تم!')) + '</div><p>' + esc(V('You showed up. That is the hard part.', 'حضرت، وهذا أصعب جزء.')) + '</p>' +
    '<b class="block" style="margin-top:14px">' + esc(V('How did that feel?', 'كيف كان؟')) + '</b><div class="L-btnrow">' + [['easy', V('Too easy', 'سهل جداً')], ['ok', V('Just right', 'مناسب')], ['tough', V('Too hard', 'صعب جداً')]].map(f => '<button class="L-btn sec sm" data-act="mvFeel" data-v="' + f[0] + '">' + esc(f[1]) + '</button>').join('') + '</div>' + LSAFE() +
    '<button class="L-btn pri" data-act="mvFeel" data-v="">' + esc(t('done')) + '</button></div>', 'L-sheet mv-sheet');
  rigWake();
};

/* ---------- groceries (Lina: Grocery + checkout; USD sample prices, no real ordering) ---------- */
const AISLE = () => ({ veg: ['a_veg', V('Fruit and veg', 'فواكه وخضار')], fruit: ['a_veg', V('Fruit and veg', 'فواكه وخضار')], protein: ['a_fish', V('Meat, fish and eggs', 'لحوم وسمك وبيض')], dairy: ['a_dairy', V('Dairy', 'ألبان')], grains: ['a_bread', V('Bread and grains', 'خبز وحبوب')], legumes: ['a_pantry', V('Beans and pantry', 'بقوليات ومؤونة')], nuts: ['a_pantry', V('Beans and pantry', 'بقوليات ومؤونة')], pantry: ['a_pantry', V('Beans and pantry', 'بقوليات ومؤونة')], treats: ['a_pantry', V('Beans and pantry', 'بقوليات ومؤونة')], other: ['a_pantry', V('Beans and pantry', 'بقوليات ومؤونة')] });
renderGroceries = function () {
  const { g, rg, shown, hidden, staples } = groItems();
  const got = store.get('groGot', {}) || {};
  const total = shown.reduce((s, e) => s + (e.alt ? 0 : (e.price || 0)), 0), basket = shown.filter(e => !got[e.id]), btot = basket.reduce((s, e) => s + (e.alt ? 0 : (e.price || 0)), 0);
  const wd = x => pISO(x).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' });
  let h = '<div class="page L-gro has-bar"><span class="L-date">' + esc(V('From your plan', 'من خطتك')) + '</span><div class="L-headrow"><h1 class="L-orange">' + esc(V('Grocery list', 'قائمة المشتريات')) + '</h1><span class="L-chip yel">' + lsvg('grocery', 16) + fmt(shown.length - basket.length) + '/' + fmt(shown.length) + '</span></div>';
  h += '<div class="L-tabs" role="tablist">' + [[3, V('Next 3 days', '٣ أيام')], [7, V('This week', 'هذا الأسبوع')]].map(([n, l]) => '<button role="tab" data-act="groDays" data-v="' + n + '" aria-selected="' + (rg.n === n) + '">' + esc(l) + '</button>').join('') + '</div>';
  h += '<div class="L-wbar"><i style="width:' + (shown.length ? Math.round((shown.length - basket.length) / shown.length * 100) : 0) + '%"></i></div><p class="L-sub">' + esc(t('groDates', { a: wd(rg.dates[0]), b: wd(rg.dates[rg.dates.length - 1]) })) + '</p>';
  const groups = {};
  shown.forEach(e => { const AI = AISLE(), a = AI[e.cat] || AI.other; (groups[a[1]] = groups[a[1]] || { art: a[0], list: [] }).list.push(e); });
  Object.keys(groups).forEach(name => {
    const G = groups[name], list = G.list.sort((a, b) => nm(a).localeCompare(nm(b)));
    h += '<div class="L-card L-aisle"><div class="L-aislehead"><span class="L-arch" style="width:44px;height:50px;background:#DDF6D4"><svg viewBox="0 0 100 100" width="40" height="40" aria-hidden="true">' + (LART[G.art] || '') + '</svg></span><b class="flex1">' + esc(name) + '</b><span class="L-sub">' + fmt(list.filter(e => got[e.id]).length) + '/' + fmt(list.length) + '</span></div>' +
      list.map(e => '<div class="L-grow' + (got[e.id] ? ' got' : '') + '"><button class="L-check" data-act="Lgot" data-id="' + esc(e.id) + '" aria-pressed="' + !!got[e.id] + '" aria-label="' + esc(nm(e)) + '">' + lsvg('check', 14) + '</button><span class="flex1"><span class="L-gname">' + esc(nm(e)) + '</span><span class="L-sub">' + esc(e.qty) + '</span></span>' + (e.price != null ? '<span class="L-price">' + money(e.price) + '</span>' : '') + '<button class="L-x" data-act="groHide" data-id="' + esc(e.id) + '" aria-label="' + esc(t('dontNeed', { f: nm(e) })) + '">' + UI.x + '</button></div>').join('') + '</div>';
  });
  h += '<div class="L-card"><b class="block">' + esc(t('ownItems')) + '</b>' + g.extra.map(e => '<div class="L-grow"><span class="flex1 L-gname">' + esc(e.name) + '</span><button class="L-x" data-act="delGro" data-id="' + esc(e.id) + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button></div>').join('') +
    '<form class="row" data-form="addGro" style="padding-top:8px"><label class="flex1"><span class="sr">' + esc(t('ownItems')) + '</span><input class="inp" id="groNew" placeholder="' + esc(t('ownPh')) + '"></label><button class="L-round" type="submit" aria-label="' + esc(t('add')) + '">' + lsvg('plus', 20) + '</button></form></div>';
  if (staples.length) h += '<div class="L-card"><b class="block">' + esc(V('Pantry staples', 'أساسيات المطبخ')) + '</b><span class="L-sub block">' + esc(V('Tap the ones running low and they join the list.', 'اضغط على ما قارب على النفاد ليُضاف للقائمة.')) + '</span><div class="L-chips">' + staples.map(e => '<button class="L-chip" data-act="groLow" data-id="' + esc(e.id) + '">' + esc(nm(e)) + '</button>').join('') + '</div></div>';
  if (hidden.length) h += '<details class="L-card fold"><summary><b>' + esc(t('removedN', { n: hidden.length })) + '</b></summary>' + hidden.map(e => '<div class="L-grow"><span class="flex1 muted">' + esc(nm(e)) + '</span><button class="L-btn sec sm" data-act="groShow" data-id="' + esc(e.id) + '">' + esc(t('putBack')) + '</button></div>').join('') + '</details>';
  ui.groTotal = btot;
  h += '</div><div class="L-basket"><div class="flex1"><b class="block">' + esc(V('Basket, ' + basket.length + (basket.length === 1 ? ' item' : ' items'), 'السلة، ' + basket.length + ' منتج')) + '</b><span class="L-sub">' + esc(V('Sample prices', 'أسعار تقريبية')) + '</span></div><b class="L-price big">' + money(btot) + '</b><button class="L-btn pri sm" data-act="v3checkout" data-v="' + btot.toFixed(2) + '"' + (basket.length ? '' : ' disabled') + '>' + esc(V('Checkout', 'الدفع')) + '</button></div>';
  return h;
};
v3Checkout = function () {
  const got = store.get('groGot', {}) || {}, { shown } = groItems(), basket = shown.filter(e => !got[e.id] && e.price != null && !e.alt);
  const tot = basket.reduce((s, e) => s + e.price, 0);
  sheet('<div class="h2">' + esc(V('Checkout', 'إتمام الطلب')) + '</div><div class="L-card L-list">' + basket.map(e => '<div class="L-grow"><span class="flex1"><span class="L-gname">' + esc(nm(e)) + '</span><span class="L-sub">' + esc(e.qty) + '</span></span><span class="L-price">' + money(e.price) + '</span></div>').join('') + '</div>' +
    '<div class="L-sec"><b>' + esc(V('Delivery time', 'وقت التوصيل')) + '</b></div><div class="L-stack">' + [V('Today, 6 to 8 pm', 'اليوم، ٦ إلى ٨ مساءً'), V('Tomorrow, 9 to 11 am', 'غداً، ٩ إلى ١١ صباحاً'), V('Tomorrow, 6 to 8 pm', 'غداً، ٦ إلى ٨ مساءً')].map((x, i) => '<button class="L-card L-opt' + (i === 0 ? ' on' : '') + '" data-act="v3slot" aria-pressed="' + (i === 0) + '">' + esc(x) + '</button>').join('') + '</div>' +
    '<div class="L-row2 L-totalrow"><b>' + esc(V('Total', 'المجموع')) + '</b><b class="L-price big">' + money(tot) + '</b></div><p class="L-sub">' + esc(V('Sample prices in US dollars. This preview sends no order and takes no payment.', 'أسعار تقريبية بالدولار الأمريكي. هذه المعاينة لا ترسل طلباً ولا تأخذ دفعاً.')) + '</p>' +
    '<button class="L-btn pri" data-act="v3order">' + esc(V('Place order', 'أرسل الطلب')) + '</button>', 'L-sheet');
};

/* ---------- Progress (Lina: buddy card on top, grows with habits, never weight) ---------- */
const _lProg = renderProgress;
renderProgress = function () {
  const n = v3Stars(), nh = nextHat(), prev = HATS.slice().reverse().find(x => x[2] <= n) || HATS[0];
  const span = nh ? nh[2] - prev[2] : 1, pct = nh ? Math.round((n - prev[2]) / Math.max(1, span) * 100) : 100;
  const st = S.settings, hide = !!st.hideNums, ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  let h = '<div class="page L-prog"><div class="L-headrow"><h1 class="L-orange">' + esc(t('tabProgress')) + '</h1><span class="L-chip yel">' + LFLAME + esc(V(v3Day() + (v3Day() === 1 ? ' day' : ' days'), v3Day() + ' ' + (v3Day() === 1 ? 'يوم' : 'أيام'))) + '</span></div>';
  h += '<button class="L-card L-budcard" data-act="buddy">' + buddySvg(BD, 64) + '<span class="flex1"><b class="block L-buddyl">' + esc(buddyName()) + '</b><span class="L-wbar yel"><i style="width:' + pct + '%"></i></span><span class="L-sub">' + esc(V('Grows with habits, never weight.', 'يكبر مع العادات، وليس مع الوزن.')) + '</span></span></button>';
  if (!st.noWeigh) {
    h += '<div class="L-card"><div class="L-row2"><b class="L-ttl">' + esc(V('Weight', 'الوزن')) + '</b>' + LEYE(hide) + '</div>';
    if (!ws.length) h += '<p class="L-sub">' + esc(t('firstWeigh')) + '</p>';
    else if (hide) h += '<div class="L-hidden">' + lsvg('eyeoff', 18) + '<span>' + esc(V(ws.length + (ws.length === 1 ? ' weigh-in saved' : ' weigh-ins saved') + '. Hidden until you tap the eye.', ws.length + ' وزنات محفوظة. تبقى الأرقام مخفية حتى تعيد إظهارها.')) + '</span></div>';
    else {
      const a = ws[0], b = ws[ws.length - 1], down = b.kg < a.kg;
      h += '<div class="fig L-fig" id="wfig"><svg role="img" aria-label="' + esc(t('chartLabel')) + '"></svg></div><div class="L-row2 L-figfoot"><span class="L-sub">' + esc(prettyDate(a.d)) + '</span><b class="L-good">' + esc(down ? V('Your habits are showing. Nice work.', 'عاداتك تظهر. عمل رائع.') : V('Keep going, the trend matters more than one day.', 'استمر، الاتجاه أهم من يوم واحد.')) + '</b><span class="L-sub">' + esc(V('Today', 'اليوم')) + '</span></div>';
    }
    h += '<button class="L-link" data-act="weigh">' + lsvg('plus', 16) + esc(t('logWeight')) + '</button></div>';
  }
  const ph = S.photos.slice(-2);
  h += '<div class="L-card"><div class="L-row2"><b class="L-ttl">' + esc(V('Progress photos', 'صور التقدّم')) + '</b>' + LEYE(hide) + '</div>' + (hide && S.photos.length ? '<div class="L-hidden">' + lsvg('eyeoff', 18) + '<span>' + esc(V(S.photos.length + (S.photos.length === 1 ? ' photo saved' : ' photos saved') + '. Hidden until you tap the eye.', S.photos.length + ' صور محفوظة. مخفية حتى تضغط على العين.')) + '</span></div>' : '') + '<div class="L-photos">' +
    (hide ? [] : ph).map((p, k) => '<button class="L-ph" data-act="photoView" data-i="' + (S.photos.length - ph.length + k) + '" style="background-image:url(\'' + esc(p.data) + '\')"><span>' + esc(prettyDate(p.date)) + '</span></button>').join('') +
    (!hide && ph.length < 2 ? '<span class="L-ph empty"></span>'.repeat(2 - ph.length) : '') +
    '<label class="L-ph add">' + UI.camera + '<b>' + esc(V('Add', 'أضف')) + '</b><input type="file" accept="image/*" class="sr photo-in"></label></div></div>';
  /* badges removed 22 Dec: the reward is Slice Party now */
  return h + '</div>';
};
function lBadgeSheet() {
  const full = _lProg(), i = full.indexOf('<div class="badges">');
  sheet('<div class="L-mtop"><button class="L-iconbtn" data-act="closeSheet" aria-label="' + esc(V('Back', 'رجوع')) + '">' + lsvg('back', 20) + '</button><div class="h2">' + esc(t('badges')) + '</div></div>' + (i >= 0 ? full.slice(i, full.lastIndexOf('</div>')) : ''), 'L-sheet');
}

/* ---------- Settings: one calorie number, protein line, no dietitian ---------- */
const _lSet = renderSettings;
const LSET_KEYS = ['you', 'started', 'water', 'rem', 'foods', 'data'];
function lSetParts() {
  const parts = _lSet().split('<div class="h3 sec-title">'), out = {};
  parts.slice(1).forEach((c, k) => { let x = c.slice(c.indexOf('</div>') + 6); if (k === parts.length - 2) { x = x.replace(/<p class="tiny muted b center"[\s\S]*$/, ''); } out[LSET_KEYS[k]] = x; });
  out.foods = (out.foods || '').replace(/<p class="note info" style="margin-top:18px">[\s\S]*?<\/p>/, '');
  return out;
}
const LSET_TITLE = () => ({ you: V('Profile', 'الملف الشخصي'), started: V('Plan started', 'بداية الخطة'), water: V('Water and steps', 'الماء والخطوات'), rem: V('Reminders', 'التذكيرات'), foods: V('Foods I don\'t eat', 'أطعمة لا آكلها'), data: V('My data', 'بياناتي'), kit: V('Kitchens I love', 'مطابخ أحبها'), plan: V('My plan', 'خطتي') });
function lSetSheetHTML(key) {
  const T = LSET_TITLE(), P = lSetParts(), st = S.settings, pr = st.protein;
  let body = '';
  if (key === 'kit') body = '<p class="L-sub">' + esc(t('ktHelp')) + '</p>' + kitchenPicker();
  else if (key === 'plan') body = '<div class="L-result"><div class="L-kbig huge"><bdi>' + fmt(target()) + '</bdi></div><b>' + esc(V('kcal a day', 'سعرة في اليوم')) + '</b>' + (pr ? '<p class="L-protein">' + esc(V('Protein: ' + pr + ' g a day, mostly at lunch and dinner', 'البروتين: ' + pr + ' غ في اليوم، أغلبه على الغداء والعشاء')) + '</p>' : '') + '<p class="L-sub">' + esc(V('Built from your height, weight, age and how much you move. Habits first, the scale follows.', 'مبنية على طولك ووزنك وعمرك وحركتك. العادات أولاً، والميزان يلحق.')) + '</p></div><button class="L-btn pri" data-act="v3rebuild">' + esc(V('Build my plan again', 'أعد بناء خطتي')) + '</button>' + (P.started ? '<div class="L-sec"><b>' + esc(T.started) + '</b></div>' + P.started : '');
  else body = P[key] || '';
  return '<div class="L-mtop"><button class="L-iconbtn" data-act="closeSheet" aria-label="' + esc(V('Back', 'رجوع')) + '">' + lsvg('back', 20) + '</button><div class="h2">' + esc(T[key] || '') + '</div></div><div class="L-setbody">' + body + '</div>';
}
function lSetOpen(key) { ui.LsetKey = key; sheet(lSetSheetHTML(key), 'L-sheet L-setsheet'); }
renderSettings = function () {
  const st = S.settings, tg = target(), pr = st.protein, kits = st.kitchens || [];
  const row = (ico, bg, label, val, act, v) => '<button class="L-srow" data-act="' + act + '"' + (v ? ' data-v="' + v + '"' : '') + '><span class="L-sico" style="background:' + bg + '">' + lsvg(ico, 20) + '</span><b class="flex1">' + esc(label) + '</b>' + (val ? '<span class="L-sval">' + esc(val) + '</span>' : '') + lsvg('chev', 16) + '</button>';
  const sw = (ico, bg, label, act, on) => '<button class="L-srow" data-act="' + act + '" aria-pressed="' + !!on + '"><span class="L-sico" style="background:' + bg + '">' + lsvg(ico, 20) + '</span><b class="flex1">' + esc(label) + '</b><span class="L-switch"></span></button>';
  const kName = kits.length ? kits.slice(0, 2).map(k => t(KITCHENS['kt_' + k] || KITCHENS[k] || k)).join(lang() === 'ar' ? '، ' : ', ') + (kits.length > 2 ? ' +' + (kits.length - 2) : '') : V('Pick some', 'اختر');
  let h = '<div class="page L-set"><h1 class="L-orange">' + esc(t('tabSettings')) + '</h1>';
  h += '<button class="L-plan" data-act="LsetOpen" data-v="plan"><span class="flex1"><span class="L-planlbl">' + esc(V('My plan', 'خطتي')) + '</span><b class="L-planbig"><bdi>' + fmt(tg) + '</bdi> ' + esc(V('kcal a day', 'سعرة في اليوم')) + '</b>' + (pr ? '<span class="L-plansub">' + esc(V('Protein ' + pr + ' g a day', 'بروتين ' + pr + ' غ يومياً')) + '</span>' : '') + '<span class="L-plansub">' + esc(V('Built from your answers. Habits first, the scale follows.', 'مبنية على إجاباتك. العادات أولاً، والميزان يلحق.')) + '</span></span>' + lsvg('chev', 20) + '</button>';
  h += '<div class="L-sgl">' + esc(V('You', 'أنت')) + '</div><div class="L-sgroup">' + row('user', '#FFE0D1', V('Profile', 'الملف الشخصي'), V('Name, height', 'الاسم، الطول'), 'LsetOpen', 'you') + row('moon', '#FFE0D1', V('My meal rhythm', 'إيقاع وجباتي'), rhythmLabel(curRhythm()), 'v3rhythmOpen') + row('bowl', '#FFE0D1', V('Kitchens I love', 'مطابخ أحبها'), kName, 'LsetOpen', 'kit') + row('nofood', '#FFE0D1', V('Foods I don\'t eat', 'أطعمة لا آكلها'), '', 'LsetOpen', 'foods') + '</div>';
  h += '<div class="L-sgl">' + esc(V('Reminders', 'التذكيرات')) + '</div><div class="L-sgroup">' + row('bell', '#FFF4B8', V('Meal and weigh-in reminders', 'تذكيرات الوجبات والوزن'), '', 'LsetOpen', 'rem') + row('glass', '#D6EEFF', V('Water and steps', 'الماء والخطوات'), st.waterL + ' L', 'LsetOpen', 'water') + '</div>';
  h += '<div class="L-sgl">' + esc(V('Privacy', 'الخصوصية')) + '</div><div class="L-sgroup">' + sw('eye', '#DDF6D4', V('Hide my weight and photos', 'إخفاء وزني وصوري'), 'LhideNums', st.hideNums) + '<div class="L-srow"><span class="L-sico" style="background:#DDF6D4">' + lsvg('lock', 20) + '</span><b class="flex1">' + esc(V('Photos stay on this phone', 'الصور تبقى على هذا الهاتف')) + '</b><span class="L-sval">' + esc(V('Always', 'دائماً')) + '</span></div></div>';
  h += '<div class="L-sgl">' + esc(V('App', 'التطبيق')) + '</div><div class="L-sgroup"><div class="L-srow"><span class="L-sico" style="background:#FFE0D1">' + lsvg('globe', 20) + '</span><b class="flex1">' + esc(V('App language', 'لغة التطبيق')) + '</b>' + langSwitch() + '</div>' + row('data', '#EEF3D6', V('My data', 'بياناتي'), V('Backup, start over', 'نسخة احتياطية، البدء من جديد'), 'LsetOpen', 'data') + '</div>';
  const pv = _lSet().match(/<div class="card v3prevtools"[\s\S]*?<\/div><\/div>/);
  if (pv) h += pv[0].replace('class="card v3prevtools" style="margin-top:10px"', 'class="L-card v3prevtools" style="margin-top:18px"');
  h += '<p class="L-safe">' + esc(t('healthNote')) + '</p><p class="L-sub center" style="margin:18px 0 8px">' + esc(appName()) + '</p></div>';
  // keep an open settings sheet fresh after a change made inside it
  const sh = $('.sheet.L-setsheet');
  if (sh && ui.LsetKey && !(document.activeElement && sh.contains(document.activeElement) && /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))) {
    const keep = sh.scrollTop; sh.innerHTML = '<div class="grab"></div>' + lSetSheetHTML(ui.LsetKey); sh.scrollTop = keep;
  }
  return h;
};
[['calDiet', 'your plan', 'خطتك'], ['calDietPart', 'your plan, partly estimated', 'خطتك، مع بعض التقدير'], ['estMeal', 'Estimate: these calories are worked out by Shawki.', 'تقدير: هذه السعرات من حساب شوكي.'], ['adjustedNote', 'Adjusted to 5 meals a day. Some meals and calories are estimates.', 'عُدّلت إلى ٥ وجبات يومياً. بعض الوجبات والسعرات تقديرية.'], ['scaledNote', 'Portions changed to fit {t} calories. Portions are estimates.', 'تغيّرت الحصص لتناسب {t} سعرة. الحصص تقديرية.'], ['fastBody', 'That’s more than about 1 kg a week for 3 weeks. Slow and steady is safer. Check in with your doctor, and make sure you’re eating every meal.', 'أكثر من نحو ١ كغ أسبوعياً لثلاثة أسابيع. البطء والثبات أكثر أماناً. استشر طبيبك، ومن المهم تناول كل الوجبات.'], ['noPlanBody', 'Upload a meal plan spreadsheet (.xlsx or .csv). It stays on this phone only.', 'ارفع جدول خطة وجبات (‎.xlsx أو ‎.csv). يبقى على هذا الهاتف فقط.'], ['noPlanBody2', 'Your meal plans didn’t load. Check your internet and tap Try again.', 'لم تُحمَّل خطط وجباتك. تحقق من الإنترنت ثم اضغط «إعادة المحاولة».'], ['editKcalHint', 'Change the calories for this meal.', 'غيّر سعرات هذه الوجبة.'], ['lowWarn', 'This is very low. Please check with a doctor before going under 1,200 calories a day.', 'هذا منخفض جداً. استشر طبيباً قبل النزول تحت ١٢٠٠ سعرة يومياً.'], ['calPendDiet', 'Shawki has a {k}-calorie plan. Tap Confirm to switch to it.', 'لدى شوكي خطة {k} سعرة. اضغط تأكيد للتبديل إليها.'], ['calPendEst', 'Shawki will resize the closest plan to {k} calories. Those portions are estimates.', 'سيعدّل شوكي أقرب خطة إلى {k} سعرة. الحصص تقديرية.'], ['calPendPart', 'Shawki has a {k}-calorie plan. Some meals are estimates. Tap Confirm to switch to it.', 'لدى شوكي خطة {k} سعرة. بعض الوجبات تقديرية. اضغط تأكيد للتبديل.'], ['ownPlanQ', 'Have your own meal plan?', 'لديك خطة وجبات خاصة؟']].forEach(([k, en, ar]) => { I18N.en[k] = en; I18N.ar[k] = ar; });

/* ---------- celebrations: 1 star grammar, claps for the big win of the day ---------- */
celebrateMeal = function (m, slot) {
  pop('buddy', V(slotName(slot) + ' done!', 'تم ' + slotName(slot) + '!'), (typeof gameOpen === 'function' && gameOpen()) ? V('Slice Party is open today.', 'حفلة التقطيع مفتوحة اليوم.') : V('Nice one.', 'أحسنت.'), '#FFD21F',
    slot ? () => { const l = lg(today()); if (l.done[slot]) { l.done[slot] = false; save('logs'); render(); toast(t('undone', { m: slotName(slot) })); } } : null);
};
const _lDay = celebrateDay;
celebrateDay = function () { sfx('clap'); return _lDay.apply(this, arguments); };

/* ---------- onboarding (Lina's 13 screens, Hala's maths) ---------- */
obCalc = function (d) {
  const bmr = 10 * d.w + 6.25 * d.h - 5 * d.age + (d.sex === 'm' ? 5 : d.sex === 'f' ? -161 : -78);
  const burn = bmr * [1.2, 1.3, 1.4, 1.5][d.act || 0];
  const hh = d.health || {}, bmi = d.w / Math.pow(d.h / 100, 2);
  let goal = d.goal;
  if (goal === 'lose' && (bmi < 18.5 || hh.preg || hh.ed)) goal = 'keep';
  const pace = goal === 'lose' && (hh.diab || hh.organ || hh.wls || hh.meds || d.age >= 65) ? 'gentle' : d.pace;
  let k = burn;
  if (goal === 'lose') k = burn - (pace === 'gentle' ? 550 : Math.min(1100, d.w * 0.01 * 7700 / 7));
  const floor = d.sex === 'f' ? 1200 : 1400;
  if (hh.preg) k = Math.max(k, burn);
  k = Math.min(2600, Math.max(floor, Math.floor(k / 100) * 100));
  const fin = Math.min(2600, Math.max(floor, k + (d.adj || 0)));
  const wcap = Math.min(d.w, 25 * Math.pow(d.h / 100, 2));
  const protein = hh.organ ? null : Math.round(Math.max(60, Math.min(wcap * (goal === 'strong' ? 1.6 : 1.4), fin * 0.3 / 4)) / 5) * 5;
  return { k: fin, base: k, bmr: Math.round(bmr), tdee: Math.round(burn), goal, bmi, floor, protein, pace };
};
const LOB = ['hello', 'body', 'age', 'formula', 'move', 'goal', 'pace', 'checks', 'care', 'kitchens', 'plan', 'adjust', 'buddy'];
function lObSkip(step, d) { const s = LOB[step]; if (s === 'pace') return d.goal !== 'lose' || d.w / Math.pow(d.h / 100, 2) < 18.5; if (s === 'care') return !Object.values(d.health).some(Boolean); if (s === 'adjust') return true; return false; }
renderWelcome = function () {
  const o = obD(), d = o.d; if (o.step >= LOB.length) o.step = LOB.length - 1;
  if (!d.sex) d.sex = 'f'; if (d.goal === 'gain') d.goal = 'strong';
  const s = LOB[o.step], shown = LOB.filter((x, i) => !['hello', 'adjust'].includes(x) && !(x === 'pace' && d.goal !== 'lose') && !(x === 'care' && !Object.values(d.health).some(Boolean))), pos = shown.indexOf(s);
  const opt = (k, v, label, sub) => '<button type="button" class="L-card L-opt' + (String(d[k]) === String(v) ? ' on' : '') + '" data-act="obSet" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (String(d[k]) === String(v)) + '"><b class="block">' + esc(label) + '</b>' + (sub ? '<span class="L-sub">' + esc(sub) + '</span>' : '') + '</button>';
  const top = s === 'hello' ? '' : '<div class="L-obtop"><button class="L-iconbtn" data-act="LobBack" aria-label="' + esc(V('Back', 'رجوع')) + '">' + lsvg('back', 20) + '</button><div class="L-dashes ob">' + shown.map((x, i) => '<i class="' + (i < pos ? 'did' : i === pos ? 'now' : '') + '"></i>').join('') + '</div>' + langSwitch() + '</div>';
  let q = '', sub = '', body = '', go = V('Continue', 'متابعة'), extra = '';
  if (s === 'hello') {
    $('#root').innerHTML = '<main class="welcome L-ob L-hello"><div class="L-obtop end">' + langSwitch() + '</div><div class="L-hellomid"><div class="L-bigarch"><svg class="a1" viewBox="0 0 100 100" aria-hidden="true">' + (LART.k_levant || '') + '</svg><svg class="a2" viewBox="0 0 100 100" aria-hidden="true">' + (LART.salad || '') + '</svg><svg class="a3" viewBox="0 0 100 100" aria-hidden="true">' + (LART.curry || '') + '</svg></div>' + '<h1 class="L-wm">' + esc(appName()) + '</h1><p class="L-tag">' + esc(V('A daily food plan built around you, from the kitchens you love', 'خطة أكل يومية مبنية حولك، من المطابخ التي تحبها')) + '</p></div><button class="L-btn pri" data-act="LobNext">' + esc(V('Get started', 'ابدأ')) + '</button>' + (!storageOK ? '<p class="note bad">' + esc(t('storageOff')) + '</p>' : '') + '</main>';
    return;
  } else if (s === 'body') {
    const imp = S.settings.units === 'imperial';
    q = V('Your height and weight', 'طولك ووزنك'); sub = V('Only you see these numbers.', 'أنت فقط ترى هذه الأرقام.');
    const ft = Math.floor(d.h / 30.48), inch = Math.round((d.h / 2.54) - ft * 12), lb = Math.round(d.w * 2.20462);
    body = '<div class="L-tabs" role="tablist"><button role="tab" data-act="Lunits" data-v="metric" aria-selected="' + !imp + '">' + esc(V('cm and kg', 'سم وكغ')) + '</button><button role="tab" data-act="Lunits" data-v="imperial" aria-selected="' + imp + '">' + esc(V('ft and lb', 'قدم ورطل')) + '</button></div>' +
      (imp ? '<div class="L-num2"><label class="L-num"><span>' + esc(V('Height', 'الطول')) + '</span><span class="row"><input class="inp" type="number" inputmode="numeric" data-Limp="ft" value="' + ft + '"><b>ft</b><input class="inp" type="number" inputmode="numeric" data-Limp="in" value="' + inch + '"><b>in</b></span></label><label class="L-num"><span>' + esc(V('Weight', 'الوزن')) + '</span><span class="row"><input class="inp" type="number" inputmode="numeric" data-Limp="lb" value="' + lb + '"><b>lb</b></span></label></div>'
        : '<div class="L-num2"><label class="L-num"><span>' + esc(V('Height', 'الطول')) + '</span><span class="row"><input class="inp" type="number" inputmode="numeric" data-ob="h" min="120" max="230" value="' + esc(d.h) + '"><b>' + esc(V('cm', 'سم')) + '</b></span></label><label class="L-num"><span>' + esc(V('Weight', 'الوزن')) + '</span><span class="row"><input class="inp" type="number" inputmode="numeric" data-ob="w" min="35" max="300" value="' + esc(d.w) + '"><b>' + esc(V('kg', 'كغ')) + '</b></span></label></div>');
  } else if (s === 'age') {
    q = V('How old are you?', 'كم عمرك؟'); sub = V('Age changes how much energy your body uses.', 'العمر يغيّر كمية الطاقة التي يستهلكها جسمك.');
    let opts = ''; for (let a = 18; a <= 99; a++) opts += '<option value="' + a + '"' + (a === Number(d.age) ? ' selected' : '') + '>' + a + '</option>';
    body = '<label class="field L-wheel"><span class="sr">' + esc(V('Age', 'العمر')) + '</span><select class="inp v3age" data-ob="age" size="5">' + opts + '</select></label>';
  } else if (s === 'formula') {
    q = V('Which formula should we use?', 'أي معادلة نستخدم؟'); sub = V('Only used for the calorie maths.', 'تُستخدم فقط لحساب السعرات.');
    body = '<div class="L-stack">' + opt('sex', 'f', V('Female', 'أنثى')) + opt('sex', 'm', V('Male', 'ذكر')) + opt('sex', 'x', V('Not listed, or prefer not to say', 'غير مذكور، أو أفضّل عدم القول')) + '</div>';
  } else if (s === 'move') {
    q = V('How much do you move on a normal day?', 'كم تتحرك في يوم عادي؟');
    body = '<div class="L-stack">' + opt('act', 0, V('Mostly sitting', 'جالس معظم الوقت'), V('Desk days, little walking', 'أيام مكتب، مشي قليل')) + opt('act', 1, V('On my feet sometimes', 'واقف أحياناً'), V('Errands, some walking most days', 'مشاوير وبعض المشي معظم الأيام')) + opt('act', 2, V('Active most days', 'نشيط معظم الأيام'), V('On your feet a lot, or exercise 3 to 5 days', 'واقف كثيراً أو تمارين ٣ إلى ٥ أيام')) + opt('act', 3, V('Very active work or training', 'عمل أو تمارين قوية'), V('Hard physical work or training most days', 'عمل بدني أو تمارين قوية معظم الأيام')) + '</div>';
  } else if (s === 'goal') {
    q = V('What would you like?', 'شو هدفك؟');
    const bmi = d.w / Math.pow(d.h / 100, 2);
    body = '<div class="L-stack">' + (bmi >= 18.5 ? opt('goal', 'lose', V('Lose some weight', 'خسارة بعض الوزن')) : '') + opt('goal', 'keep', V('Keep it steady', 'الحفاظ على وزني')) + opt('goal', 'strong', V('Get stronger', 'أصبح أقوى'), V('More protein, same calories', 'بروتين أكثر، بنفس السعرات')) + '</div>';
  } else if (s === 'pace') {
    q = V('Pick your pace', 'اختر وتيرتك');
    const limited = d.age >= 65 || ['diab', 'organ', 'wls', 'meds'].some(k => d.health[k]);
    if (limited) d.pace = 'gentle';
    body = '<div class="L-stack">' + opt('pace', 'gentle', V('Gentle', 'هادئة'), V('About ½ kg a week', 'حوالي نصف كيلو أسبوعياً')) + (limited ? '' : opt('pace', 'steady', V('Steady', 'ثابتة'), V('About 1% of your weight a week, up to 1 kg', 'حوالي ١٪ من وزنك أسبوعياً، حتى ١ كغ'))) + '</div>';
  } else if (s === 'checks') {
    q = V('A few quick checks', 'فحوصات سريعة'); sub = V('So your plan stays kind to you. Tick any that fit.', 'لتبقى خطتك لطيفة معك. اختر ما ينطبق.');
    const H = [['preg', V('Pregnant or breastfeeding', 'حامل أو مرضعة')], ['ed', V('An eating disorder, now or in the past', 'اضطراب في الأكل، حالياً أو سابقاً')], ['diab', V('Diabetes, or medicine for blood sugar', 'سكري، أو أدوية للسكر')], ['organ', V('Kidney, heart or liver condition', 'مشكلة في الكلى أو القلب أو الكبد')], ['wls', V('Weight-loss surgery', 'عملية لإنقاص الوزن')], ['meds', V('Medicine that affects appetite or weight', 'أدوية تؤثر على الشهية أو الوزن')]];
    const none = !Object.values(d.health).some(Boolean);
    body = '<div class="L-stack">' + H.map(([k, l]) => '<button type="button" class="L-card L-opt chk' + (d.health[k] ? ' on' : '') + '" data-act="obHealth" data-v="' + k + '" aria-pressed="' + !!d.health[k] + '"><i>' + lsvg('check', 14) + '</i><b>' + esc(l) + '</b></button>').join('') + '<button type="button" class="L-card L-opt chk' + (none ? ' on' : '') + '" data-act="LobNone" aria-pressed="' + none + '"><i>' + lsvg('check', 14) + '</i><b>' + esc(V('None of these', 'لا شيء مما سبق')) + '</b></button></div>';
  } else if (s === 'care') {
    q = V('Thank you for telling us', 'شكراً لأنك أخبرتنا');
    body = '<div class="L-care">' + buddySvg(BD, 90) + '<p>' + esc(d.health.ed ? V('Your plan shows calories as usual, with weigh-ins off and no streak pressure. You can change this in Settings.', 'خطتك تعرض السعرات كالمعتاد، مع إيقاف الوزن وبدون ضغط الاستمرارية. يمكنك تغيير ذلك من الإعدادات.') : V('We will keep your plan gentle. Please check it with your doctor, who knows you best.', 'سنبقي خطتك هادئة. راجعها مع طبيبك فهو يعرفك أكثر.')) + '</p></div>';
  } else if (s === 'kitchens') {
    q = V('Which kitchens do you love?', 'أي مطابخ تحب؟'); sub = V('Your meals come from these first. Every kitchen stays in the swaps.', 'وجباتك تأتي منها أولاً. كل المطابخ تبقى في التبديلات.');
    body = kitchenPicker();
    const n = (S.settings.kitchens || []).length; go = n ? V('Continue, ' + n + ' picked', 'متابعة، ' + n + ' مختارة') : V('Continue', 'متابعة');
  } else if (s === 'plan') {
    const c = obCalc(d), tp = S.plans.find(p => p.id === tierPlanFor(c.k)) || null, day0 = tp && tp.days && tp.days[0];
    const sc = tp ? c.k / (tp.target || c.k) : 1;
    q = V('Your daily plan', 'خطتك اليومية'); sub = V('Ready, set, eat!', 'جاهز، يلا ناكل!');
    body = '<div class="L-result"><div class="L-kbig huge"><bdi>' + fmt(c.k) + '</bdi></div><b>' + esc(V('kcal a day', 'سعرة في اليوم')) + '</b><p class="L-sub">' + esc(V('Built from your height, weight, age and how much you move.', 'مبنية من طولك ووزنك وعمرك وكمية حركتك.')) + '</p>' + (c.protein ? '<p class="L-protein">' + esc(V('Protein: ' + c.protein + ' g a day, mostly at lunch and dinner 💪', 'البروتين: ' + c.protein + ' غ في اليوم، أغلبه على الغداء والعشاء 💪')) + '</p>' : '') + '</div>' +
      (day0 ? '<div class="L-strip">' + day0.meals.map(m => { const op = m.options[0]; return '<span class="L-stripi">' + lArt(op, 52, SLOT_BG[m.slot]) + '<b>' + esc(slotName(m.slot)) + '</b><span class="L-sub">' + fmt(Math.round((op.kcal || 0) * sc / 10) * 10) + '</span></span>'; }).join('') + '</div>' : '') +
      (Object.values(d.health).some(Boolean) ? '<p class="note info">' + esc(V('Please check this plan with your doctor before you start.', 'راجع هذه الخطة مع طبيبك قبل أن تبدأ.')) + '</p>' : '') +
      '<p class="L-sub">' + esc(t('healthNote')) + '</p>';
    go = V('Looks tasty', 'شكلها لذيذة'); extra = '<button class="L-btn sec" data-act="Ladjust">' + esc(V('Adjust', 'تعديل')) + '</button>';
  } else if (s === 'adjust') {
    const c = obCalc(d), atFloor = c.k <= c.floor;
    q = V('Adjust your plan', 'عدّل خطتك'); sub = V('100 kcal at a time.', '١٠٠ سعرة كل مرة.');
    body = '<div class="L-result"><div class="L-kbig huge"><bdi>' + fmt(c.k) + '</bdi></div><b>' + esc(V('kcal a day', 'سعرة في اليوم')) + '</b></div><div class="L-btnrow"><button class="L-btn sec" data-act="obAdj" data-v="-100"' + (atFloor ? ' disabled' : '') + '>' + esc(V('A little less', 'أقل قليلاً')) + '</button><button class="L-btn sec" data-act="obAdj" data-v="100"' + (c.k >= 2600 ? ' disabled' : '') + '>' + esc(V('A little more', 'أكثر قليلاً')) + '</button></div>' +
      (atFloor ? '<p class="note info">' + esc(V('This is the lowest Shawki goes, ' + fmt(c.floor) + ' kcal a day, so you get enough to eat.', 'هذا أقل ما ينزل إليه شوكي، ' + fmt(c.floor) + ' سعرة يومياً، لتأكل ما يكفيك.')) + '</p>' : '');
    go = V('Save my plan', 'احفظ خطتي');
  } else if (s === 'buddy') {
    q = V('Meet your buddy', 'تعرّف على رفيقك'); sub = V('It cheers every meal you log.', 'يشجّعك مع كل وجبة تسجّلها.');
    body = '<div class="L-care">' + buddySvg(BD, 120, { label: appName() }) + '</div><label class="field"><span>' + esc(V('Give it a name', 'أعطه اسماً')) + '</span><input class="inp" data-ob="buddy" maxlength="20" placeholder="' + esc(appName()) + '" value="' + esc(d.buddy) + '"></label><div class="L-chips">' + [['Forky', 'فوركي'], ['Tamra', 'تمرة'], ['Zaatar', 'زعتر'], ['Lulu', 'لولو']].map(nn => '<button class="L-chip' + (d.buddy === V(nn[0], nn[1]) ? ' on' : '') + '" data-act="LbudName" data-v="' + esc(V(nn[0], nn[1])) + '">' + esc(V(nn[0], nn[1])) + '</button>').join('') + '</div>';
    go = V('Start my first day', 'ابدأ يومي الأول');
  }
  $('#root').innerHTML = '<main class="welcome L-ob">' + top + '<h1 class="L-q">' + esc(q) + '</h1>' + (sub ? '<p class="L-qsub">' + esc(sub) + '</p>' : '') + body + '<div class="L-obfoot">' + extra + '<button class="L-btn pri" data-act="LobNext">' + esc(go) + '</button></div></main>';
};
const _lObFinish = obFinish;
obFinish = function () {
  const d = obD().d, c = obCalc(d);
  _lObFinish();
  const st = S.settings; st.protein = c.protein; st.goal = c.goal; st.pace = c.pace; st.mvStart = today();
  // a weigh-in from the sign-up is not a badge (Nour: no "On the scale" toast on day 1)
  const cnt = badgeCounts(); BADGES.forEach(b => { const lv = badgeLevel(b, cnt[b[0]]); if (lv > (Number(S.badges[b[0]]) || 0)) S.badges[b[0]] = lv; });
  save('settings', 'badges'); render();
};
function lObGo(dir) {
  const o = obD(), d = o.d;
  if (dir > 0) {
    const s = LOB[o.step];
    if (s === 'body' && !(d.h >= 120 && d.h <= 230 && d.w >= 35 && d.w <= 300)) { toast(V('Check your height and weight', 'تحقق من الطول والوزن')); return; }
    if (s === 'adjust') { o.step = LOB.indexOf('plan'); renderWelcome(); return; }
    if (s === 'buddy') { obFinish(); return; }
    if (s === 'kitchens') d.kit = (S.settings.kitchens || []).slice();
  } else if (LOB[o.step] === 'adjust') { o.step = LOB.indexOf('plan'); renderWelcome(); return; }
  let n = o.step + dir; while (n > 0 && n < LOB.length - 1 && lObSkip(n, d)) n += dir;
  o.step = Math.max(0, Math.min(LOB.length - 1, n)); renderWelcome(); window.scrollTo(0, 0);
}

/* ---------- paywall in Arabic says شوكي ---------- */
const _lPay = renderPaywall;
renderPaywall = function () { _lPay(); const r = $('#root'); r.firstChild && r.firstChild.classList.add('L-pay'); if (lang() === 'ar') r.innerHTML = r.innerHTML.replace(/Shawki Plus/g, plusName()); };

/* ---------- actions ---------- */
document.addEventListener('input', e => {
  const k = e.target && e.target.dataset && e.target.dataset.limp; if (!k) return;
  const d = obD().d, box = e.target.closest('main'), val = n => Number((box.querySelector('[data-limp="' + n + '"]') || {}).value) || 0;
  if (k === 'lb') d.w = Math.round(val('lb') / 2.20462 * 10) / 10; else d.h = Math.round((val('ft') * 12 + val('in')) * 2.54);
});
let lWaterBefore = null;
document.addEventListener('click', e => { const b = e.target.closest('[data-act="water"]'); if (b) lWaterBefore = (S.logs[today()] || {}).water || 0; }, true);
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  switch (a) {
    case 'water': { const now = (S.logs[today()] || {}).water || 0; if (lWaterBefore != null && lWaterBefore < glassesGoal() && now >= glassesGoal()) sfx('clink'); lWaterBefore = null; break; }
    case 'LobNext': lObGo(1); break;
    case 'LobBack': lObGo(-1); break;
    case 'kitchen': if (!S.settings.onboarded) renderWelcome(); break;
    case 'LobNone': obD().d.health = {}; renderWelcome(); break;
    case 'Ladjust': obD().step = LOB.indexOf('adjust'); renderWelcome(); break;
    case 'Lunits': S.settings.units = v; save('settings'); renderWelcome(); break;
    case 'LbudName': { obD().d.buddy = v; renderWelcome(); break; }
    case 'LbudTab': { const ni = $('#budName'); if (ni) BD.name = ni.value.trim().slice(0, 20); ui.budTab = v; openBuddy(); break; }
    case 'LmvLv': ui.mvLv = v; render(); break;
    case 'LmvPlans': lPlansSheet(); break;
    case 'LmvPlan': { const p = MV_PLANS.find(x => x.id === v); S.settings.mvPlan = v; S.settings.mvStart = today(); if (p && p.quiet) S.settings.quiet = true; save('settings'); v3BuildMoves(); ui.mvLv = null; closeSheet(); render(); toast(V('Plan set: ' + p.en, 'تم اختيار: ' + p.ar)); break; }
    case 'v3quietIntro': { S.settings.quiet = !S.settings.quiet; save('settings'); v3BuildMoves(); render(); mvIntro(v); break; }
    case 'LmvEasy': if (MVP) { MVP.easy = !MVP.easy; mvShow(); } break;
    case 'Lrest15': if (MVP) { MVP.end += 15000; MVP.left += 15; mvPaint(); } break;
    case 'Lswap': { const s = ui.Lswap; if (!s) break; const i = Number(b.dataset.i); ui.mix = { slot: s.slot, date: s.date, d: s.d, list: s.list, sel: i, all: false, always: false }; askBalance(ui.mix, s.list[i], false); break; }
    case 'LsetOpen': lSetOpen(b.dataset.v); break;
    case 'LhideNums': S.settings.hideNums = !S.settings.hideNums; save('settings'); render(); break;
    case 'Lbadges': lBadgeSheet(); break;
    case 'Lgot': { const g = store.get('groGot', {}) || {}, id = b.dataset.id; if (g[id]) delete g[id]; else g[id] = 1; store.set('groGot', g); render(); break; }
  }
});
