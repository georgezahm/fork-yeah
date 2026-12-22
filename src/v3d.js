/* ================= 22 Dec: the 3D Shawki update (George's list, Karim) =================
   1. Shawki in 3D with real moves, the same Shawki on every screen, wearing the dress-up look
   2. Dress up from Today, Settings and Profile (Lina's dress-up page, inside the app)
   3. Badges and stars are gone: the reward is Slice Party, one day a day for the first 30 days
   4. Ziad's sounds: cheers, water goal, Move countdown and a soft tick every second, one sound switch
   5. Groceries: a clearer "shop for" picker
   6. Lina's 3D food pictures where they exist (the rest stay flat until Lina renders them)
   New saved data: localStorage "shawki-dress" (the look, shared with the game), "sp-progress" belongs to the game. */

/* ---------- 1. one Shawki everywhere ---------- */
buddySvg = function (b, size, o) { o = o || {}; return S3.still(size || 58, { label: o.label, full: o.full }); };
const s3Stage = (mode, extra) => '<div class="S3stage" data-s3="' + mode + '"' + (extra || '') + '><span class="S3ph">' + S3.still(220, { full: true }) + '</span></div>';
/* Move lists, workout details and the done screen use the dressed-up Shawki too (22 Dec, Nour's check) */
let S3_RIGMODE = '';
const _rigFlat = rigStage;
rigStage = (move, easy, cls) => {
  if (S3_RIGMODE === 'flat') return _rigFlat(move, easy, cls);
  if (S3_RIGMODE === 'done') return s3Stage('cheer');
  if (cls === 'sm' || cls === 'xs') return '<div class="L-stage S3thumb ' + cls + '">' + S3.still(cls === 'xs' ? 64 : 110, { full: true }) + '</div>';
  return s3Stage('move', ' data-mv="' + esc(move) + '" data-run="1"');
};
celebrateMeal = (function (f) { return function () { const r = f.apply(this, arguments); setTimeout(() => S3.cheer(), 60); return r; }; })(celebrateMeal);
celebrateDay = (function (f) { return function () { S3.snd('win'); setTimeout(() => S3.cheer(), 60); return f.apply(this, arguments); }; })(celebrateDay);

/* ---------- 2. Dress up (Lina's page, in the app) ---------- */
const DRESS_CATS = () => [
  { k: 'base', n: V('Colour', 'اللون') },
  { k: 'hair', n: V('Hair', 'الشعر'), items: [['curls', 'Curls', 'مجعّد'], ['spiky', 'Spiky', 'مدبّب'], ['bun', 'Bun', 'كعكة'], ['pigtails', 'Pigtails', 'ضفيرتان'], ['quiff', 'Quiff', 'تسريحة'], ['rainbow', 'Rainbow tips', 'أطراف قوس قزح'], ['afro', 'Afro', 'أفرو']] },
  { k: 'hat', n: V('Hats', 'القبعات'), items: [['chef', 'Chef', 'طاهٍ'], ['party', 'Party', 'حفلة'], ['beanie', 'Beanie', 'قبعة صوف'], ['crown', 'Crown', 'تاج'], ['cap', 'Cap', 'كاب'], ['flowers', 'Flower hat', 'قبعة ورد'], ['phones', 'Headphones', 'سماعات'], ['halo', 'Halo', 'هالة']] },
  { k: 'eye', n: V('Glasses', 'النظارات'), items: [['sun', 'Sunnies', 'نظارة شمس'], ['round', 'Round specs', 'نظارة دائرية'], ['heart', 'Heart shades', 'نظارة قلوب'], ['square', 'Nerdy specs', 'نظارة مربعة']] },
  { k: 'neck', n: V('Neck', 'الرقبة'), items: [['gold', 'Gold chain', 'سلسلة ذهب'], ['pearls', 'Pearls', 'لؤلؤ'], ['bowtie', 'Bow tie', 'ببيونة'], ['scarf', 'Scarf', 'وشاح'], ['lei', 'Flower lei', 'عقد ورد']] },
  { k: 'fit', n: V('Outfits', 'الملابس'), items: [['sport', 'Sport', 'رياضي'], ['hoodie', 'Hoodie', 'هودي'], ['chef', 'Chef', 'طاهٍ'], ['overalls', 'Overalls', 'أفرهول'], ['hero', 'Hero suit', 'بدلة بطل']] },
  { k: 'back', n: V('Wings', 'الأجنحة'), items: [['angel', 'Angel wings', 'جناحا ملاك'], ['butterfly', 'Butterfly', 'فراشة'], ['cape', 'Cape', 'عباءة'], ['jet', 'Jetpack', 'حقيبة نفاثة']] },
  { k: 'face', n: V('Face', 'الوجه'), multi: 1, items: [['stache', 'Moustache', 'شارب'], ['freckles', 'Freckles', 'نمش'], ['sparkle', 'Sparkle', 'لمعة']] },
  { k: 'shoe', n: V('Shoes', 'الأحذية'), items: [['lemon', 'Lemon', 'ليموني'], ['sky', 'Sky', 'سماوي'], ['tang', 'Orange', 'برتقالي']] }
];
const DRESS_LOOKS = [
  ['Chef', 'طاهٍ', { base: 'cream', hat: 'chef', fit: 'chef', shoe: 'lemon', face: ['stache'] }],
  ['Superhero', 'بطل', { base: 'sky', hair: 'quiff', back: 'cape', fit: 'hero', eye: 'square', shoe: 'tang' }],
  ['Disco', 'ديسكو', { base: 'lilac', hair: 'afro', eye: 'heart', neck: 'gold', shoe: 'lemon', face: ['sparkle'] }],
  ['Sweet', 'لطيف', { base: 'peach', hair: 'pigtails', neck: 'bowtie', fit: 'overalls', face: ['freckles'], shoe: 'sky' }],
  ['Angel', 'ملاك', { base: 'cream', hair: 'curls', hat: 'halo', back: 'angel', neck: 'pearls', shoe: 'sky' }],
  ['Rainbow', 'قوس قزح', { base: 'sky', hair: 'rainbow', eye: 'round', fit: 'hoodie', shoe: 'lemon' }],
  ['Party', 'حفلة', { base: 'mint', hat: 'party', eye: 'heart', neck: 'lei', face: ['sparkle'], shoe: 'tang' }],
  ['Gym', 'رياضة', { base: 'leaf', hair: 'spiky', hat: 'phones', fit: 'sport', shoe: 'lemon' }],
  ['Cozy', 'دافئ', { base: 'peach', hat: 'beanie', neck: 'scarf', fit: 'hoodie', face: ['freckles'], shoe: 'sky' }],
  ['Rich', 'فخم', { base: 'lemon', hat: 'crown', eye: 'sun', neck: 'gold', fit: 'overalls', shoe: 'tang' }],
  ['Space', 'فضاء', { base: 'mint', hat: 'cap', back: 'jet', eye: 'round', shoe: 'sky' }],
  ['Garden', 'حديقة', { base: 'leaf', hair: 'bun', hat: 'flowers', back: 'butterfly', neck: 'lei', face: ['freckles'] }]
];
const dressTile = (cat, id, st) => {
  if (id === 'none') return '<span class="D-thumb D-none" aria-hidden="true">⌀</span>';
  const s = Object.assign({}, S3.blank(), { base: cat === 'base' ? id : st.base, shoe: null });
  if (cat !== 'base') { if (cat === 'face') s.face = [id]; else s[cat] = id; if (cat === 'hair') s.hat = null; }
  return '<span class="D-thumb" style="background:' + (S3.COLS.find(c => c[0] === s.base) || S3.COLS[0])[4] + '">' + S3.still(76, { look: s, full: cat === 'fit' || cat === 'shoe' || cat === 'back' }) + '</span>';
};
function dressOn(st, cat, id) { const v = st[cat]; if (cat === 'base') return v === id; if (Array.isArray(v)) return id === 'none' ? v.length === 0 : v.includes(id); return id === 'none' ? !v : v === id; }
function dressHTML() {
  const st = S3.look(), tab = ui.dressTab || 'base', cats = DRESS_CATS(), cat = cats.find(c => c.k === tab) || cats[0];
  const ids = tab === 'base' ? S3.COLS.map(c => [c[0], V(c[1], c[2])]) : [['none', V('None', 'بدون')]].concat(cat.items.map(i => [i[0], V(i[1], i[2])]));
  const arch = (S3.COLS.find(c => c[0] === st.base) || S3.COLS[0])[4];
  return '<div class="L-mtop"><button class="L-iconbtn" data-act="dressClose" aria-label="' + esc(V('Back', 'رجوع')) + '">' + lsvg('back', 20) + '</button><div class="h2 flex1">' + esc(V('Dress up ' + buddyName(), 'لبّس ' + buddyName())) + '</div></div>' +
    '<div class="D-stagebox"><div class="D-arch" style="background:' + arch + '"></div>' + s3Stage('dress') + '<span class="D-tip">' + esc(V('Drag to spin. Tap to tickle.', 'اسحب لتدوير. اضغط لدغدغة.')) + '</span></div>' +
    '<div class="L-btnrow D-acts"><button class="L-btn pri" data-act="dressRand">' + esc(V('Random', 'عشوائي')) + '</button><button class="L-btn sec" data-act="dressReset">' + esc(V('Reset', 'إعادة')) + '</button></div>' +
    '<label class="field D-name"><span>' + esc(V('Name', 'الاسم')) + '</span><input class="inp" id="budName" maxlength="20" placeholder="' + esc(appName()) + '" value="' + esc(BD.name || '') + '"></label>' +
    '<b class="D-h">' + esc(V('Quick looks', 'إطلالات سريعة')) + '</b><div class="D-looks">' + DRESS_LOOKS.map((l, i) => '<button data-act="dressLook" data-v="' + i + '">' + esc(V(l[0], l[1])) + '</button>').join('') + '</div>' +
    '<b class="D-h">' + esc(V('Pick a part', 'اختر قطعة')) + '</b><div class="D-tabs" role="tablist">' + cats.map(c => { const v = st[c.k], on = c.k !== 'base' && (Array.isArray(v) ? v.length : !!v); return '<button role="tab" data-act="dressTab" data-v="' + c.k + '" aria-selected="' + (c.k === tab) + '">' + (on ? '<i class="D-dot"></i>' : '') + esc(c.n) + '</button>'; }).join('') + '</div>' +
    '<div class="D-grid">' + ids.map(([id, n]) => '<button class="D-item" data-act="dressPick" data-v="' + id + '" aria-pressed="' + dressOn(st, tab, id) + '">' + dressTile(tab, id, st) + '<span>' + esc(n) + '</span></button>').join('') + '</div>' +
    '<button class="L-btn pri block" style="margin-top:16px" data-act="dressClose">' + esc(t('done')) + '</button>';
}
function dressSync() { const ni = $('#budName'); if (ni) BD.name = ni.value.trim().slice(0, 20); saveBuddy(); }
function dressRedraw() { const sh = $('.sheet.D-sheet'); if (!sh) return; const y = sh.scrollTop; const stage = sh.querySelector('.S3stage'), cv = stage && stage.querySelector('canvas'); dressSync(); sh.innerHTML = '<div class="grab"></div>' + dressHTML(); if (cv) { const ns = sh.querySelector('.S3stage'); ns.appendChild(cv); ns.classList.add('live'); } sh.scrollTop = y; S3.attach(); }
openBuddy = function () { sheet(dressHTML(), 'L-sheet D-sheet'); };
function dressSet(st) { S3.setLook(st); dressRedraw(); }

/* ---------- 3. no badges, no stars: the reward is the game ---------- */
checkBadges = function () { };
const GAME_DAYS = 30;
const gameDay = () => Math.min(GAME_DAYS, v3Day());
const gameOpen = () => v3Day() <= GAME_DAYS;
const gameProg = () => { try { return JSON.parse(localStorage.getItem('sp-prog') || 'null') || {}; } catch (e) { return {}; } };
const gamePlayedToday = () => { const P = gameProg(); return !!(P.best && P.best[gameDay()] != null) || ui.gameDone === today(); };
const gameUnlocked = () => { const m = dayModel(today()); return m.meals.some(x => x.done) || ((S.logs[today()] || {}).moves || []).length > 0; };
function gameCard() {
  if (!gameOpen()) return '';
  const d = gameDay(), on = gameUnlocked();
  return '<button class="L-card G-card' + (on ? ' on' : '') + '" data-act="' + (on ? 'gamePlay' : 'gameWhy') + '"><span class="G-art" aria-hidden="true">' + S3.still(64, { full: true }) + '<i class="G-fruit"></i></span><span class="flex1"><b class="block">' + esc(V('Slice Party', 'حفلة التقطيع')) + '</b><span class="L-sub block">' +
    esc(on && gamePlayedToday() ? V('Day ' + d + ' played. Tap to play again.', 'لعبت اليوم ' + d + '. اضغط لتلعب مجدداً.') : on ? V('Day ' + d + ' of 30 is open. Swipe fruit to the beat.', 'اليوم ' + d + ' من 30 مفتوح. قطّع الفواكه على الإيقاع.') : V('Log a meal or a move to open today\'s party.', 'سجّل وجبة أو حركة لتفتح حفلة اليوم.')) + '</span></span><span class="G-btn">' + (on ? esc(V('Play', 'العب')) : lsvg('lock', 18)) + '</span></button>';
}
function gamePlay() {
  const d = gameDay(), snd = sfxOn() ? 1 : 0;
  const bg = document.createElement('div'); bg.className = 'G-ov'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-label', 'Slice Party');
  bg.innerHTML = '<iframe src="game/index.html?day=' + d + '&max=' + d + '&snd=' + snd + '&lang=' + lang() + '" title="' + esc(V('Slice Party', 'حفلة التقطيع')) + '" allow="autoplay"></iframe>';
  document.body.appendChild(bg); document.body.style.overflow = 'hidden';
  const f = bg.querySelector('iframe'); f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (e) { } });
}
window.addEventListener('message', e => { if (e.data && e.data.shawki === 'sp-close') { ui.gameDone = today(); const o = $('.G-ov'); if (o) o.remove(); document.body.style.overflow = ''; render(); } });

const _d3Today = renderToday;
renderToday = function () {
  let h = _d3Today();
  const m = dayModel(today());
  const tip = BD.name ? pickTip(m) : V('Hi! I\'m ' + appName() + '. Tap Dress up to give me a look and a name.', 'أهلاً! أنا ' + appName() + '. اضغط «لبّسني» لتختار شكلي واسمي.');
  const kc = (h.match(/<span class="L-kchip">[\s\S]*?<\/span><\/span><\/button>/) || [''])[0].replace(/<\/span><\/button>$/, '');
  h = h.replace(/<button class="L-banner"[\s\S]*?<\/span><\/span><\/button>/, '<div class="L-hero3">' + s3Stage('hero') + '<div class="L-herotxt"><span class="L-bubble"><span>' + esc(tip) + '</span>' + kc + '</span><button class="L-btn sec sm L-dressbtn" data-act="buddy">' + esc(V('Dress up', 'لبّسني')) + '</button></div></div>');
  h = h.replace(/<button class="L-card L-rowcard" data-act="buddy">[\s\S]*?<\/button>/, '');
  h = h.replace(/ ?<span class="L-plus1[^"]*">[\s\S]*?<\/span>/g, '');
  const ready = gameOpen() && gameUnlocked() && !gamePlayedToday() && ui.gameLater !== today();
  if (ready) {
    const d = gameDay();
    h = h.replace(/<div class="L-hero3">[\s\S]*?L-dressbtn[^>]*>[^<]*<\/button><\/div><\/div>/, '<div class="L-hero3 G-hero" role="region" aria-label="Slice Party">' + s3Stage('hero') + '<div class="L-herotxt"><span class="G-pill">' + esc(V('Unlocked!', 'مفتوحة!')) + '</span><b class="G-htitle">' + esc(V('Slice Party is ready', 'حفلة التقطيع جاهزة')) + '</b><span class="G-hsub">' + esc(V('Day ' + d + ' of 30. Swipe fruit to the beat.', 'اليوم ' + d + ' من 30. قطّع الفواكه على الإيقاع.')) + '</span><button class="L-btn pri G-hplay" data-act="gamePlay">' + esc(V('Play', 'العب')) + '</button><button class="L-link G-later" data-act="gameLater">' + esc(V('Later', 'لاحقاً')) + '</button></div></div>');
  }
  const mv = h.indexOf('<button class="L-card L-rowcard" data-act="tab" data-v="move">');
  const gc = ready ? '' : gameCard();
  if (gc) h = mv >= 0 ? h.slice(0, mv) + gc + h.slice(mv) : h.replace(/<\/div>$/, gc + '</div>');
  return h;
};
/* Progress: more pictures of the data (George, 22 Dec): this week in four small charts, plus a 4-week calendar */
function pgBars(vals, max, color, days, goal) {
  const W = 280, H = 96, bw = 26, gap = (W - bw * 7) / 6, top = 8, base = H - 18, m = Math.max(max, goal || 0, 1);
  let g = '';
  if (goal) { const y = base - (base - top) * goal / m; g += '<line x1="0" x2="' + W + '" y1="' + y + '" y2="' + y + '" stroke="#0F3B33" stroke-opacity=".35" stroke-dasharray="4 4"/>'; }
  vals.forEach((v, i) => { const x = i * (bw + gap), hgt = v == null ? 0 : Math.max(v > 0 ? 4 : 0, (base - top) * Math.min(v, m) / m);
    g += '<rect x="' + x + '" y="' + (base - (base - top)) + '" width="' + bw + '" height="' + (base - top) + '" rx="8" fill="#0F3B33" fill-opacity=".06"/>';
    if (hgt) g += '<rect x="' + x + '" y="' + (base - hgt) + '" width="' + bw + '" height="' + hgt + '" rx="8" fill="' + color + '"/>';
    g += '<text x="' + (x + bw / 2) + '" y="' + (H - 3) + '" text-anchor="middle" font-size="11" font-weight="800" fill="' + (i === 6 ? '#F24E12' : '#46685F') + '">' + esc(days[i]) + '</text>'; });
  return '<svg class="PG-svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true">' + g + '</svg>';
}
function pgCharts() {
  const t0 = today(), start = S.settings.start || t0, ds = [];
  for (let i = 6; i >= 0; i--) ds.push(addDays(t0, -i));
  const days = ds.map(x => pISO(x).toLocaleDateString(LOC(), { weekday: 'narrow' }));
  const live = x => x >= start && x <= t0;
  const meals = ds.map(x => live(x) ? dayModel(x).meals.filter(m => m.done).length : null), mealsMax = Math.max(1, ...ds.map(x => dayModel(x).meals.length));
  const kcal = ds.map(x => live(x) ? dayModel(x).eaten : null), tgt = target();
  const mv = ds.map(x => live(x) ? movedMin(S.logs[x]) : null), wt = ds.map(x => live(x) ? ((S.logs[x] || {}).water || 0) : null), gg = glassesGoal();
  const sum = a => a.reduce((n, v) => n + (v || 0), 0);
  const card = (ttl, big, sub, svg) => '<div class="PG-c"><div class="L-row2"><b>' + esc(ttl) + '</b><span class="PG-big">' + esc(big) + '</span></div>' + svg + (sub ? '<span class="L-sub block">' + esc(sub) + '</span>' : '') + '</div>';
  let h = '<div class="L-card PG"><b class="L-ttl block">' + esc(V('Your week', 'أسبوعك')) + '</b>';
  h += card(V('Meals logged', 'وجبات مسجّلة'), fmt(sum(meals)), '', pgBars(meals, mealsMax, '#F24E12', days));
  h += card(V('Calories', 'السعرات'), '', V('Dashed line: your daily target', 'الخط المتقطع: هدفك اليومي'), pgBars(kcal, tgt * 1.2, '#FFB547', days, tgt));
  h += card(V('Move', 'الحركة'), V(fmt(sum(mv)) + ' min', fmt(sum(mv)) + ' د'), '', pgBars(mv, 30, '#3DBE3D', days, 20));
  h += card(V('Water', 'الماء'), V(fmt(sum(wt)) + ' glasses', fmt(sum(wt)) + ' كوب'), '', pgBars(wt, gg, '#1E9BF0', days, gg));
  // 4 weeks: one dot per day, fuller when more of the day's meals were logged
  const cells = []; for (let i = 27; i >= 0; i--) { const x = addDays(t0, -i); let lv = -1; if (live(x)) { const m = dayModel(x), n = m.meals.length || 1; lv = m.meals.filter(z => z.done).length / n + (movedMin(S.logs[x]) > 0 ? .25 : 0); } cells.push(lv); }
  const col = v => v < 0 ? '#F3F6E4' : v === 0 ? '#E2EBC2' : v < .5 ? '#FFD9A8' : v < 1 ? '#FFB547' : '#F24E12';
  h += '<div class="PG-c"><div class="L-row2"><b>' + esc(V('Last 4 weeks', 'آخر 4 أسابيع')) + '</b><span class="L-sub">' + esc(V('Darker = more logged', 'أغمق = تسجيل أكثر')) + '</span></div><div class="PG-cal">' + cells.map((v, i) => '<i style="background:' + col(v) + '"' + (i === 27 ? ' class="now"' : '') + '></i>').join('') + '</div></div>';
  return h + '</div>';
}
const _d3Prog = renderProgress;
renderProgress = function () {
  let h = _d3Prog();
  const d = gameDay(), P = (() => { try { return JSON.parse(localStorage.getItem('sp-prog') || 'null') || {}; } catch (e) { return {}; } })();
  const played = Object.keys(P.best || {}).length;
  const card = '<div class="L-card L-me"><div class="L-mestill">' + S3.still(120, { full: true, label: buddyName() }) + '</div><div class="flex1"><b class="block L-buddyl">' + esc(buddyName()) + '</b><span class="L-sub block">' + esc(V('Grows with habits, never weight.', 'يكبر مع العادات، وليس مع الوزن.')) + '</span>' +
    (gameOpen() ? '<span class="L-sub block">' + esc(V('Slice Party: ' + played + ' of 30 days played', 'حفلة التقطيع: ' + played + ' من 30 يوماً')) + '</span>' : '') + '<button class="L-btn sec sm" data-act="buddy" style="margin-top:8px">' + esc(V('Dress up', 'لبّسني')) + '</button></div></div>';
  h = h.replace(/<button class="L-card L-budcard"[\s\S]*?<\/span><\/span><\/button>/, card + pgCharts());
  h = h.replace(/<div class="h3 sec-title">[^<]*<\/div><div class="badges">[\s\S]*?<\/div><\/div>/, '');
  h = h.replace(/<span class="L-chip yel">\s*<svg class="L-star"[\s\S]*?<\/span>/g, '');
  return h;
};
mvFinishSheet = (function (f) { return function (entry) { S3_RIGMODE = 'done'; try { f(entry); } finally { S3_RIGMODE = ''; } const sh = $('.sheet .L-done'); if (!sh) return; sh.innerHTML = sh.innerHTML.replace(/<span class="L-chip yel">[\s\S]*?<\/span><p class="L-sub">[^<]*<\/p>/, ''); setTimeout(() => S3.cheer(), 400); S3.attach(); }; })(mvFinishSheet);

/* Settings: Dress up and one sound switch; Profile sheet gets Dress up too */
const _d3Set = renderSettings;
renderSettings = function () {
  let h = _d3Set();
  const dress = '<button class="L-srow" data-act="buddy"><span class="L-sico S3ico">' + S3.still(34) + '</span><b class="flex1">' + esc(V('Dress up ' + buddyName(), 'لبّس ' + buddyName())) + '</b>' + lsvg('chev', 16) + '</button>';
  h = h.replace(/(<div class="L-sgl">[^<]*<\/div><div class="L-sgroup">)/, '$1' + dress);
  const snd = '<button class="L-srow" data-act="d3Sound" aria-pressed="' + sfxOn() + '"><span class="L-sico" style="background:#FFF4B8">' + lsvg('bell', 20) + '</span><b class="flex1">' + esc(V('Sounds', 'الأصوات')) + '</b><span class="L-switch"></span></button>';
  const at = h.lastIndexOf('<div class="L-sgl">');
  if (at >= 0) { const g = h.indexOf('<div class="L-sgroup">', at) + '<div class="L-sgroup">'.length; h = h.slice(0, g) + snd + h.slice(g); }
  return h;
};
lSetSheetHTML = (function (f) { return function (key) { let h = f(key); if (key === 'you') h = h.replace('<div class="L-setbody">', '<div class="L-setbody"><button class="L-card L-rowcard" data-act="buddy" style="margin-bottom:12px"><span class="S3ico big">' + S3.still(52) + '</span><span class="flex1"><b class="block">' + esc(buddyName()) + '</b><span class="L-sub">' + esc(V('Change the look and the name', 'غيّر الشكل والاسم')) + '</span></span><span class="L-link">' + esc(V('Dress up', 'لبّسني')) + '</span></button>'); return h; }; })(lSetSheetHTML);

/* ---------- 4. sounds: Ziad's picks, no voices, all behind one switch ---------- */
sfx = function (kind) {
  if (!sfxOn()) return;
  if (kind === 'clap' || kind === 'win') S3.snd('win', .9);
  else if (kind === 'clink' || kind === 'water') S3.snd('water', .9);
  else if (kind === 'countdown') S3.snd('countdown', .9);
  else if (kind === 'tick') S3.snd('tick', .55);
};
// Move: a soft tick every second while you move; the 3-second countdown takes over at the end of each move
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
  if (left !== MVP.left) {
    MVP.left = left;
    const x = w.steps[MVP.i];
    if (MVP.sound) {
      if (left === 3 && MVP.last !== 3) { MVP.last = 3; sfx('countdown'); }
      else if (left > 3 && !x.rest) sfx('tick');
    }
    mvPaint();
  }
};
mvStart = (function (f) { return function (id) { S3.warm(); S3_RIGMODE = 'flat'; try { f(id); } finally { S3_RIGMODE = ''; } const sv = document.querySelector('.L-play .L-stagewrap'); if (sv) { const st = document.createElement('div'); st.innerHTML = s3Stage('move', ' data-mv="march" data-run="1"'); const stage = st.firstChild; sv.querySelectorAll('.L-stage, svg[data-rig]').forEach(e => e.remove()); /* the old flat stage (an orange arch) sat on top of Shawki: gone */ sv.insertBefore(stage, sv.firstChild); } mvShow(); }; })(mvStart);
mvShow = (function (f) { return function () { f(); if (!MVP) return; const x = MVP.w.steps[MVP.i], nx = MVP.w.steps.slice(MVP.i + 1).find(s => !s.rest); const show = x.mv || (nx && nx.mv) || ''; const stg = document.querySelector('.L-play .S3stage'); if (stg) { stg.dataset.mv = show; stg.dataset.run = (MVP.run && !x.rest) ? '1' : '0'; const rig = stg.querySelector('.S3rig'); if (rig && !rig.hidden) rig.dataset.paused = (MVP.run && !x.rest) ? '0' : '1'; } S3.attach(); }; })(mvShow);

/* ---------- 5. groceries: "shop for" is a simple 1 to 7 days choice (George, 22 Dec) ---------- */
const _d3Gro = renderGroceries;
renderGroceries = function () {
  if ((Number(S.settings.groDays) || 0) > 7) { S.settings.groDays = 7; save('settings'); }
  let h = _d3Gro();
  const { rg } = groItems(), n = Math.min(7, rg.n), first = rg.dates[0], last = rg.dates[rg.dates.length - 1];
  const df = (x, o) => pISO(x).toLocaleDateString(LOC(), o);
  const range = n === 1 ? df(first, { weekday: 'long', day: 'numeric', month: 'short' }) : df(first, { weekday: 'short', day: 'numeric' }) + V(' to ', ' إلى ') + df(last, { weekday: 'short', day: 'numeric', month: 'short' });
  const btns = [1, 2, 3, 4, 5, 6, 7].map(k => '<button class="Q-n' + (n === k ? ' on' : '') + '" data-act="groDays" data-v="' + k + '" aria-pressed="' + (n === k) + '" aria-label="' + esc(V(k + (k === 1 ? ' day' : ' days'), k + (k === 1 ? ' يوم' : ' أيام'))) + '">' + k + '</button>').join('');
  const picker = '<div class="L-card Q-shop"><b class="block Q-ask">' + esc(V('Shop for how many days?', 'تسوّق لكم يوم؟')) + '</b><div class="Q-nums" role="group">' + btns + '</div><span class="L-sub block Q-range">' + esc(range) + '</span></div>';
  // pantry staples you can change: add your own, remove any, edit mode shows the remove buttons
  h = h.replace(/<div class="L-card fx-pantry">[\s\S]*?<\/div><\/div>/, pxCard());
  h = h.replace(/<div class="L-sub b" style="margin:2px 0 6px">[^<]*<\/div><div class="L-tabs fx-days"[\s\S]*?<\/div>/, picker);
  return h;
};

function pxState() { const p = S.settings.pantry = S.settings.pantry || {}; p.hide = p.hide || []; p.add = p.add || []; return p; }
function pxCard() {
  const p = pxState(), { g, staples } = groItems(), own = (g.extra || []).map(e => String(e.name).toLowerCase()), ed = !!ui.pxEdit;
  const items = [];
  staples.forEach(e => items.push({ k: 's:' + e.id, name: nm(e), act: 'groLow', attr: ' data-id="' + esc(e.id) + '"', on: false }));
  FX_PANTRY.filter(([id, en]) => !staples.some(e => (e.en || '').toLowerCase().indexOf(en.toLowerCase().split(' ').pop()) >= 0)).forEach(([id, en, ar]) => items.push({ k: 'd:' + id, name: V(en, ar), act: 'fxPantry', attr: ' data-v="' + id + '"', on: own.includes(en.toLowerCase()) || own.includes(ar) }));
  p.add.forEach(c => items.push({ k: 'c:' + c.id, name: c.name, act: 'pxUse', attr: ' data-v="' + esc(c.id) + '"', on: own.includes(String(c.name).toLowerCase()) }));
  const shown = items.filter(x => !p.hide.includes(x.k)), hid = items.filter(x => p.hide.includes(x.k) && x.k[0] !== 'c');
  const chip = x => ed
    ? '<button class="L-chip px-x" data-act="pxHide" data-v="' + esc(x.k) + '" aria-label="' + esc(V('Remove ' + x.name, 'احذف ' + x.name)) + '">' + esc(x.name) + '<b aria-hidden="true">×</b></button>'
    : '<button class="L-chip' + (x.on ? ' on' : '') + '" data-act="' + x.act + '"' + x.attr + ' aria-pressed="' + x.on + '">' + lsvg(x.on ? 'check' : 'plus', 14) + esc(x.name) + '</button>';
  return '<div class="L-card fx-pantry"><div class="L-row2"><b class="L-ttl">' + esc(V('Pantry staples', 'أساسيات المطبخ')) + '</b><button class="L-link" data-act="pxEdit" aria-pressed="' + ed + '">' + esc(ed ? V('Done', 'تم') : V('Edit', 'تعديل')) + '</button></div>' +
    '<span class="L-sub block">' + esc(ed ? V('Remove what you never keep, or add your own.', 'احذف ما لا تحتفظ به، أو أضف ما تريد.') : V('Things you already have at home, so they are not on the list. Running low on one? Tap it and it joins your list.', 'أشياء موجودة عندك في البيت، لذلك ليست في القائمة. قارب أحدها على النفاد؟ اضغط عليه ليُضاف إلى قائمتك.')) + '</span>' +
    '<div class="L-chips">' + (shown.length ? shown.map(chip).join('') : '<span class="L-sub">' + esc(V('No staples yet.', 'لا أساسيات بعد.')) + '</span>') + '</div>' +
    (ed ? '<div class="px-add"><input class="inp" id="pxNew" maxlength="40" placeholder="' + esc(V('Add a staple, like rice', 'أضف صنفاً، مثل الأرز')) + '" aria-label="' + esc(V('New staple', 'صنف جديد')) + '"><button class="L-btn sec sm" data-act="pxAdd">' + esc(V('Add', 'أضف')) + '</button></div>' +
      (hid.length ? '<span class="L-sub block" style="margin-top:8px">' + esc(V('Removed, tap to bring back:', 'محذوفة، اضغط لإعادتها:')) + '</span><div class="L-chips">' + hid.map(x => '<button class="L-chip" data-act="pxShow" data-v="' + esc(x.k) + '">' + lsvg('plus', 14) + esc(x.name) + '</button>').join('') + '</div>' : '') : '') + '</div>';
}

/* ---------- 6. Lina's 3D food pictures (5 so far; the rest stay flat until she renders them) ---------- */
const FOOD3D = [[/shakshuk|menemen/i, 'shakshuka'], [/lentil/i, 'salad_lentil'], [/\bdates?\b/i, 'dates'], [/apple/i, 'apple_nuts'], [/chicken.*salad|salad.*chicken/i, 'salad_chicken']];
const FOOD3D_ART = { menemen: 'shakshuka', apple: 'apple_nuts' };
function food3d(o) { if (!o) return ''; const tt = (o.title || o.en || o.name || '') + ''; for (const [re, k] of FOOD3D) if (re.test(tt)) return k; return FOOD3D_ART[o.art] || ''; }
const _d3Art = lArt;
lArt = function (o, size, bg) { const k = food3d(o); if (!k) return _d3Art(o, size, bg); return '<span class="L-arch F3" style="width:' + size + 'px;height:' + Math.round(size * 1.12) + 'px;background:' + (bg || '#FFF4B8') + '"><img src="food3d/' + k + '_ic.webp" alt="" width="' + Math.round(size * 1.02) + '" height="' + Math.round(size * 1.02) + '" loading="lazy"></span>'; };

/* ---------- actions ---------- */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  switch (a) {
    case 'dressClose': dressSync(); closeSheet(); render(); break;
    case 'dressTab': ui.dressTab = v; dressRedraw(); break;
    case 'dressPick': { const st = S3.look(), tab = ui.dressTab || 'base', cat = DRESS_CATS().find(c => c.k === tab);
      if (tab === 'base') st.base = v;
      else if (cat.multi) st.face = v === 'none' ? [] : st.face.includes(v) ? st.face.filter(x => x !== v) : st.face.concat([v]);
      else st[tab] = v === 'none' || st[tab] === v ? null : v;
      if (tab === 'hair' && st.hair && st.hat && S3.COVER.includes(st.hat)) st.hat = null;
      dressSet(st); break; }
    case 'dressLook': { dressSet(Object.assign(S3.blank(), JSON.parse(JSON.stringify(DRESS_LOOKS[+v][2])))); S3.cheer(); break; }
    case 'dressReset': dressSet(S3.blank()); break;
    case 'dressRand': { const pick = x => x[Math.floor(Math.random() * x.length)], s = S3.blank(); s.base = pick(S3.COLS)[0];
      DRESS_CATS().forEach(c => { if (!c.items) return; if (c.multi) s.face = c.items.map(i => i[0]).filter(() => Math.random() < .3); else s[c.k] = Math.random() < ({ shoe: .85, hat: .55, hair: .6, fit: .6 }[c.k] || .45) ? pick(c.items)[0] : null; });
      if (s.hair && s.hat && S3.COVER.includes(s.hat)) s.hair = null;
      dressSet(s); S3.cheer(); break; }
    case 'gamePlay': gamePlay(); break;
    case 'gameLater': ui.gameLater = today(); render(); break;
    case 'pxEdit': ui.pxEdit = !ui.pxEdit; render(); break;
    case 'pxHide': { const p = pxState(); if (v.startsWith('c:')) p.add = p.add.filter(c => 'c:' + c.id !== v); else if (!p.hide.includes(v)) p.hide.push(v); save('settings'); render(); break; }
    case 'pxShow': { const p = pxState(); p.hide = p.hide.filter(k => k !== v); save('settings'); render(); break; }
    case 'pxAdd': { const el = $('#pxNew'), name = el ? el.value.trim() : ''; if (!name) { if (el) el.focus(); break; } const p = pxState(); if (!p.add.some(c => c.name.toLowerCase() === name.toLowerCase())) p.add.push({ id: Date.now().toString(36), name }); save('settings'); render(); setTimeout(() => { const n = $('#pxNew'); if (n) n.focus(); }, 30); break; }
    case 'pxUse': { const p = pxState(), c = p.add.find(x => x.id === v); if (!c) break; const { g } = groState(); g.extra = g.extra || []; const i = g.extra.findIndex(x => String(x.name).toLowerCase() === c.name.toLowerCase()); if (i >= 0) g.extra.splice(i, 1); else { g.extra.push({ id: 'x' + Date.now().toString(36), name: c.name }); toast(V(c.name + ' added to your list', 'أُضيف ' + c.name + ' إلى قائمتك')); } save('gro'); render(); break; }
    case 'gameWhy': toast(V('Slice Party opens after your first meal or move today.', 'تفتح حفلة التقطيع بعد أول وجبة أو حركة اليوم.')); break;
    case 'd3Sound': store.set('mvSound', !sfxOn()); if (MVP) { MVP.sound = sfxOn(); mvSoundBtn(); } render(); break;
  }
});
document.addEventListener('input', e => { if (e.target && e.target.id === 'budName' && $('.D-sheet')) { BD.name = e.target.value.trim().slice(0, 20); saveBuddy(); } });

/* ---------- styles ---------- */
(function () {
  const st = document.createElement('style');
  st.textContent = [
    '.S3still{position:relative;display:inline-block;overflow:hidden;vertical-align:middle;flex:none}.S3still img{pointer-events:none;user-select:none}',
    '.S3thumb{display:flex;align-items:flex-end;justify-content:center;overflow:hidden}.S3thumb .S3still{height:100%!important;width:auto!important;aspect-ratio:320/686}.L-sheet .S3stage[data-s3=move]{height:230px}.L-done .S3stage{height:210px}',
    '.S3stage{position:relative;overflow:hidden;touch-action:pan-y}.S3stage canvas.S3gl{position:absolute;inset:0;width:100%;height:100%;display:block}',
    '.S3stage .S3ph{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;animation:s3breathe 3.2s ease-in-out infinite;transform-origin:50% 96%}',
    '.S3stage .S3ph .S3still{height:96%!important;width:auto!important;aspect-ratio:320/686}.S3stage .S3ph .S3still img{}',
    '.S3stage.flat .S3ph,.S3stage.flat canvas{display:none}.S3stage.live .S3ph,.S3stage .S3fb~.S3ph{display:none}.S3stage .S3fb{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;animation:s3breathe 3.2s ease-in-out infinite;transform-origin:50% 96%}',
    '.S3stage .S3rig{position:absolute;inset:0;width:100%;height:100%}',
    '@keyframes s3breathe{50%{transform:scaleY(1.015) scaleX(.995)}}@media(prefers-reduced-motion:reduce){.S3stage .S3ph,.S3stage .S3fb{animation:none}}',
    '.L-hero3{display:flex;align-items:flex-end;gap:10px;background:#1E9BF0;border-radius:18px;margin:8px 0 4px;padding:8px 12px 0;overflow:hidden;min-height:190px}',
    '.L-hero3 .S3stage{flex:0 0 132px;height:200px;margin-bottom:-6px}.L-herotxt{flex:1;display:flex;flex-direction:column;gap:8px;padding-bottom:12px;align-self:center}',
    '.L-hero3 .L-bubble{display:block;background:#fff;border-radius:14px;padding:10px 12px;font-weight:800;font-size:14px;line-height:1.35;color:#0F3B33}.L-hero3 .L-kchip{display:block;margin-top:6px}',
    '.L-dressbtn{align-self:flex-start;background:#FFD21F!important;color:#0F3B33!important;border:0!important;box-shadow:0 3px 0 #D9AE00!important}',
    '.G-card{display:flex;align-items:center;gap:12px;text-align:start;width:100%;background:linear-gradient(135deg,#FFF4B8,#FFE0D1);border:2px solid #FFD21F}',
    '.G-card.on{background:linear-gradient(160deg,#F24E12,#FF8A3D 55%,#FFD21F);color:#0F3B33;border-color:#F24E12}.G-card.on .L-sub{color:#0F3B33}',
    '.G-art{position:relative;flex:none;width:56px;height:64px;display:grid;place-items:end center}.G-ar{font-family:"Baloo Bhaijaan 2",Nunito,sans-serif;font-size:.85em;opacity:.8;margin-inline-start:4px}',
    '.G-btn{flex:none;min-width:56px;min-height:44px;border-radius:14px;background:#0F3B33;color:#FFD21F;display:grid;place-items:center;font-weight:900;padding:0 12px}.G-card:not(.on) .G-btn{background:#fff;color:#46685F}',
    '.G-ov{position:fixed;inset:0;z-index:200;background:#0A2B25}.G-ov iframe{border:0;width:100%;height:100%;display:block}',
    '.D-sheet{padding-bottom:28px}.D-stagebox{position:relative;height:min(52vh,420px);border-radius:24px;background:#FFF7E8;overflow:hidden;margin:8px 0 10px}',
    '.D-arch{position:absolute;left:14%;right:14%;top:12%;bottom:-2%;border-radius:999px 999px 0 0;transition:background .4s}.D-stagebox .S3stage{position:absolute;inset:0}',
    '.D-tip{position:absolute;left:0;right:0;bottom:8px;text-align:center;font-weight:800;font-size:13px;color:#6B5B3E;pointer-events:none}',
    '.D-acts{justify-content:center}.D-name{margin:8px 0 4px}.D-h{display:block;margin:14px 0 6px;font-size:15px;color:#46685F}',
    '.D-looks,.D-tabs{display:flex;gap:8px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x mandatory}.D-looks button{flex:none;scroll-snap-align:start;min-height:44px;padding:0 16px;border-radius:999px;border:2px solid #E2EBC2;background:#fff;font-weight:800}',
    '.D-tabs button{flex:none;min-height:44px;padding:0 14px;border-radius:14px;border:0;background:transparent;font-weight:800;color:#46685F;display:flex;align-items:center;gap:6px}.D-tabs button[aria-selected=true]{background:#0F3B33;color:#FBFDEE}.D-dot{width:8px;height:8px;border-radius:50%;background:#F24E12}',
    '.D-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px;background:#fff;border:1px solid #E2EBC2;border-radius:22px;padding:12px}',
    '.D-item{position:relative;border:2px solid #E2EBC2;background:#FBFDEE;border-radius:18px;padding:8px 6px 6px;display:grid;justify-items:center;gap:4px;font-weight:800;font-size:14px;min-height:44px}',
    '.D-item[aria-pressed=true]{border-color:#F24E12;background:#FFF1EA}.D-item[aria-pressed=true]::after{content:"✓";position:absolute;top:6px;inset-inline-end:8px;width:20px;height:20px;border-radius:50%;background:#F24E12;color:#fff;font-size:12px;display:grid;place-items:center}',
    '.D-thumb{width:76px;height:76px;border-radius:12px;display:grid;place-items:center;overflow:hidden}.D-none{font-size:30px;color:#46685F;background:#EEF3D6}',
    '.L-me{display:flex;align-items:center;gap:14px}.L-mestill{flex:none;width:76px;height:120px;display:grid;place-items:end center;background:#FFF4B8;border-radius:500px 500px 14px 14px;overflow:hidden}',
    '.S3ico{background:#FFF4B8!important;overflow:hidden;display:grid;place-items:center}.S3ico.big{width:56px;height:56px;border-radius:16px;flex:none}',
    '.L-donestage{height:220px;margin:-6px auto 4px;max-width:260px}.L-donestage .S3stage{height:100%}',
    '.L-play .L-stagewrap .S3stage{position:relative;height:260px;width:100%;margin:0 auto 8px}.L-play .L-stagewrap{position:relative}',
    '.Q-ask{font-size:16px;margin-bottom:10px}.Q-nums{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.Q-n{min-height:48px;border-radius:14px;border:2px solid #E2EBC2;background:#fff;font:900 20px Nunito,system-ui,sans-serif;color:#0F3B33}.Q-n.on{background:#F24E12;border-color:#F24E12;color:#fff}.Q-range{margin-top:10px;text-align:center}',
    '.px-x b{margin-inline-start:6px;font-size:16px;color:#C23C08}.px-add{display:flex;gap:8px;margin-top:10px}.px-add .inp{flex:1}',
    '.G-hero{background:linear-gradient(160deg,#FFD21F,#FF8A3D)!important;animation:gpop .5s cubic-bezier(.2,1.6,.4,1)}.G-pill{align-self:flex-start;background:#0F3B33;color:#FFD21F;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:900}.G-htitle{font-size:20px;line-height:1.15;color:#0F3B33}.G-hsub{font-size:13px;font-weight:700;color:#0F3B33}.G-hplay{min-height:48px;font-size:18px}.G-later{align-self:center;color:#0F3B33}@keyframes gpop{0%{transform:scale(.85);opacity:0}100%{transform:scale(1);opacity:1}}@media(prefers-reduced-motion:reduce){.G-hero{animation:none}}',
    '.L-eye{flex:none;width:44px;height:44px;border-radius:14px;border:2px solid #E2EBC2;background:#fff;color:#0F3B33;display:grid;place-items:center}.L-eye[aria-pressed=true]{background:#0F3B33;color:#FFD21F;border-color:#0F3B33}',
    '.PG .PG-c{margin-top:12px;padding-top:10px;border-top:1px solid #EEF3D6}.PG .PG-c:first-of-type{border-top:0}.PG-big{font-weight:900;color:#0F3B33}.PG-svg{display:block;width:100%;height:auto;margin-top:6px}.PG-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px;margin-top:8px}.PG-cal i{aspect-ratio:1;border-radius:8px}.PG-cal i.now{outline:2px solid #0F3B33;outline-offset:1px}',
    '.Q-shop{padding:14px}.Q-top{display:flex;align-items:center;gap:10px}.Q-mid{flex:1;display:flex;flex-direction:column;align-items:center;text-align:center}',
    '.Q-big{font-size:28px;line-height:1.1;font-weight:900;color:#F24E12}.Q-step{flex:none;width:52px;height:52px;border-radius:16px;border:2px solid #E2EBC2;background:#fff;font-size:28px;font-weight:900;color:#0F3B33;line-height:1}.Q-step:disabled{opacity:.35}',
    '.Q-strip{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin:12px 0 10px}.Q-day{min-height:50px;border-radius:12px;border:2px solid #EEF3D6;background:#FBFDEE;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2px 0;font-weight:800;color:#46685F}',
    '.Q-day span{font-size:11px;line-height:1}.Q-day b{font-size:16px;line-height:1.2}.Q-day.in{background:#FFE0D1;border-color:#FFB48A;color:#0F3B33}.Q-day.end{background:#F24E12;border-color:#F24E12;color:#fff}',
    '.Q-quick{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}.Q-quick .L-chip{min-height:40px;padding:0 14px;border:2px solid #E2EBC2;background:#fff;font-weight:800}.Q-quick .L-chip.on{background:#0F3B33;color:#FFD21F;border-color:#0F3B33}',
    '.F3 img{display:block;margin-bottom:-2px;object-fit:contain}'
  ].join('');
  document.head.appendChild(st);
})();
S3.boot();

/* ---------- 9. Tarek's workout library: 8 workouts of about 20 min (Move Doc, section 11) ---------- */
[
  ['sidelunge', 'Side lunge', 'الطعن الجانبي', 'Big step to the side, bend that knee, push back to the middle', 'خطوة كبيرة إلى الجانب، اثنِ تلك الركبة، ثم ادفع للعودة إلى الوسط', 'Short step, small bend', 'خطوة قصيرة وانحناء خفيف'],
  ['goodmorning', 'Good morning', 'انحناء الورك', 'Hands on hips, soft knees, push hips back with a flat back, stand tall', 'اليدان على الورك والركبتان لينتان، ادفع وركك للخلف والظهر مستقيم، ثم قف منتصباً', 'Smaller bend', 'انحناء أصغر'],
  ['kneeelbow', 'Standing knee-to-elbow', 'الركبة إلى المرفق وقوفاً', 'Hands behind head, lift one knee to the opposite elbow, switch', 'اليدان خلف الرأس، ارفع ركبة نحو المرفق المعاكس ثم بدّل', 'Smaller lift, one hand on wall', 'رفع أصغر ويد على الحائط'],
  ['shoulders', 'Shoulder rolls', 'تدوير الكتفين', 'Stand tall, roll shoulders up, back and down', 'قف منتصباً، دوّر كتفيك للأعلى ثم للخلف ثم للأسفل', 'Smaller rolls', 'دوائر أصغر'],
  ['updown', 'Plank up-down', 'البلانك صعوداً ونزولاً', 'From forearm plank, push up to hands one arm at a time, then back down', 'من البلانك على الساعدين، ارتفع إلى كفيك ذراعاً بعد ذراع، ثم انزل', 'On knees', 'على الركبتين'],
  ['snowangel', 'Reverse snow angel', 'ملاك الثلج العكسي', 'Lie face down, lift arms just off the floor, sweep them from hips to overhead and back', 'استلقِ على بطنك، ارفع ذراعيك قليلاً عن الأرض وحرّكهما من الورك إلى فوق الرأس ثم أعدهما', 'Smaller sweep', 'حركة أصغر'],
  ['catcow', 'Cat-cow', 'القطة والبقرة', 'On hands and knees, round the back up, then let the belly drop, slowly', 'على اليدين والركبتين، قوّس ظهرك للأعلى ثم أنزل بطنك ببطء', 'Smaller movement', 'حركة أصغر'],
  ['hipflex', 'Kneeling hip flexor stretch', 'تمدد مقدمة الورك', 'Kneel on one knee, other foot forward, gently shift hips forward', 'اركع على ركبة واحدة والقدم الأخرى للأمام، وادفع وركك للأمام بلطف', 'Folded towel under knee', 'منشفة مطوية تحت الركبة'],
  ['sideleg', 'Side leg raise', 'رفع الساق جانبياً', 'Lie on side, lift top leg', 'استلقِ على جنبك وارفع الساق العليا', 'Bend bottom knee, smaller lift', 'اثنِ الركبة السفلى وارفع أقل'],
  ['wallsit', 'Wall sit', 'الجلوس على الحائط', 'Back on wall, knees bent, hold', 'ظهرك على الحائط والركبتان مثنيتان، واثبت', 'Higher position', 'وضعية أعلى'],
  ['pike', 'Pike push-up', 'ضغط البايك', 'Hips high like a tent, bend elbows, head toward floor', 'ارفع وركك كالخيمة، اثنِ مرفقيك والرأس نحو الأرض', 'Just hold the tent shape', 'اثبت بشكل الخيمة فقط'],
  ['crunch', 'Crunch', 'تمرين البطن (كرنش)', 'On back, lift shoulders off floor', 'على ظهرك، ارفع كتفيك عن الأرض', 'Hands slide up thighs', 'مرّر يديك على فخذيك'],
  ['skater', 'Skaters', 'قفزة المتزلج', 'Hop side to side, land on one leg', 'اقفز من جانب لآخر وانزل على ساق واحدة', 'Step side to side', 'خطوة من جانب لآخر'],
  ['stepskate', 'Step skaters', 'المتزلج بالخطوات', 'Step wide to the side, swing arms, switch', 'خطوة واسعة إلى الجانب مع أرجحة الذراعين، ثم بدّل', 'Smaller steps', 'خطوات أصغر'],
  ['burpee', 'Burpee', 'البيربي', 'Squat, hands down, jump back to plank, jump up', 'انزل قرفصاء، اليدان على الأرض، اقفز للبلانك ثم اقفز للأعلى', 'Step back, no jump, no push-up', 'خطوة للخلف بدون قفز أو ضغط'],
  ['stepburpee', 'Step-back burpee', 'البيربي بالخطوات', 'Squat, hands down, step back to plank, step in, stand up', 'انزل قرفصاء، اليدان على الأرض، خطوة للبلانك ثم عد وقف', 'Hands on a wall or chair', 'اليدان على حائط أو كرسي']
].forEach(r => {
  TM[r[0]] = r;
  I18N.en['tm_' + r[0]] = r[1]; I18N.ar['tm_' + r[0]] = r[2];
  I18N.en['tm_' + r[0] + 'How'] = r[3] + '.'; I18N.ar['tm_' + r[0] + 'How'] = r[4] + '.';
  I18N.en['tm_' + r[0] + 'Easy'] = r[5]; I18N.ar['tm_' + r[0] + 'Easy'] = r[6];
});
Object.assign(QUIET_SWAP, { skater: 'stepskate', burpee: 'stepburpee' });
v3BuildMoves = function () {
  // George, 22 Dec: about 20 min but 10 moves at most, so each move lasts longer (2 min, then 30 sec rest)
  const q = !!S.settings.quiet, sw = k => (q && QUIET_SWAP[k]) || k;
  const T = (k, s) => ST(k, s);
  const P = (ph, list) => list.map(x => Object.assign(x, { ph }));
  const WA = P('w', [T('march', 90), T('arms', 90)]);
  const CA = P('c', [T('child', 75), T('ham', 75)]);
  const CB = P('c', [T('quad', 75), T('shoulders', 75)]);
  const C = (list, work, rest) => [].concat(...list.map(sw).map((m, i, a) => i < a.length - 1 ? [T(m, work || 120), MV_REST(rest || 30)] : [T(m, work || 120)]));
  const unwind = [].concat(...[['shoulders', 90], ['goodmorning', 120], ['sidelunge', 120], ['quad', 120], ['catcow', 120], ['birddog', 120], ['hipflex', 150], ['bridge', 120], ['deadbug', 120], ['child', 120]].map(([m, s], i, a) => i < a.length - 1 ? [T(m, s), MV_REST(10)] : [T(m, s)]));
  const W = [
    { id: 'easystart', lv: 'easy', color: '#3DBE3D', steps: WA.concat([MV_REST(20)], C(['squat', 'wallpush', 'bridge', 'stepjack', 'birddog', 'calf'], 105, 40), [MV_REST(20)], CA) },
    { id: 'unwind', lv: 'easy', color: '#1E9BF0', steps: unwind },
    { id: 'headtoe', lv: 'medium', color: '#FFD21F', steps: WA.concat([MV_REST(20)], C(['squat', 'push', 'lunge', 'jacks', 'taps', 'bridge']), [MV_REST(20)], CA) },
    { id: 'armscore', lv: 'medium', color: '#9B5DE5', steps: WA.concat([MV_REST(20)], C(['push', 'snowangel', 'updown', 'bicycle', 'deadbug', 'plank']), [MV_REST(20)], CA) },
    { id: 'quietapt', lv: 'medium', color: '#1E9BF0', steps: WA.concat([MV_REST(20)], C(['hkmarch', 'squat', 'lunge', 'box', 'bridge', 'stepskate']), [MV_REST(20)], CA) },
    { id: 'standing', lv: 'medium', color: '#F28C28', steps: WA.concat([MV_REST(20)], C(['squat', 'wallpush', 'lunge', 'kneeelbow', 'sidelunge', 'box']), [MV_REST(20)], CB) },
    { id: 'legs', lv: 'harder', color: '#F24E12', steps: WA.concat([MV_REST(20)], C(['squat', 'lunge', 'sidelunge', 'bridge1', 'calf', 'wallsit']), [MV_REST(20)], CA) },
    { id: 'jumpparty', lv: 'harder', color: '#C23C08', steps: WA.concat([MV_REST(20)], C(['jacks', 'skater', 'hknees', 'burpee', 'climb', 'box']), [MV_REST(20)], CA) },
    { id: 'walk', lv: 'easy', where: 'out', kit: 'mvKitShoes', color: '#3DBE3D', steps: [{ n: 'mvEasyWalk', s: 180, how: 'mvEasyWalkHow' }, { n: 'mvBrisk', s: 840, how: 'mvBriskHow', easy: 'mvBriskEasy' }, { n: 'mvCool', s: 180, how: 'mvCoolHow' }] }
  ];
  MOVES.length = 0; W.forEach(w => { if (!w.where) w.where = 'home'; if (!w.kit) w.kit = 'mvKitNone'; MOVES.push(w); });
};
Object.assign(I18N.en, {
  mv_easystart: 'Easy Start', mvd_easystart: 'For day one or a comeback. Every move is the easy version.',
  mv_unwind: 'Stretch and Unwind', mvd_unwind: 'Slow and calm, standing first, then the floor. Good for stiff mornings.',
  mv_headtoe: 'Head to Toe', mvd_headtoe: 'A bit of everything: legs, arms, belly and one quick burst.',
  mv_armscore: 'Arms and Core', mvd_armscore: 'Pushing, back and belly moves, all on the floor, all quiet.',
  mv_quietapt: 'Quiet Apartment', mvd_quietapt: 'Keeps your heart up with zero jumping. Kind to the neighbours.',
  mv_standing: 'Standing Only', mvd_standing: 'You never lie down. Good in work clothes or a small room.',
  mv_legs: 'Strong Legs', mvd_legs: 'Slow, strong leg work with no jumps.',
  mv_jumpparty: 'Jump Party', mvd_jumpparty: 'The sweaty one. Quiet mode swaps every jump for a step.'
});
Object.assign(I18N.ar, {
  mv_easystart: 'بداية سهلة', mvd_easystart: 'لليوم الأول أو للعودة. كل حركة بنسختها السهلة.',
  mv_unwind: 'تمدد واسترخاء', mvd_unwind: 'هادئ وبطيء، وقوفاً أولاً ثم على الأرض. مناسب للصباح.',
  mv_headtoe: 'من الرأس إلى القدم', mvd_headtoe: 'قليل من كل شيء: أرجل وذراعان وبطن ودفعة سريعة.',
  mv_armscore: 'ذراعان وبطن', mvd_armscore: 'حركات للذراعين والظهر والبطن على الأرض، وكلها هادئة.',
  mv_quietapt: 'تمرين الشقة الهادئ', mvd_quietapt: 'يرفع نبضك بدون أي قفز. لطيف مع الجيران.',
  mv_standing: 'وقوف فقط', mvd_standing: 'لا تستلقي أبداً. مناسب بملابس العمل أو في غرفة صغيرة.',
  mv_legs: 'أرجل قوية', mvd_legs: 'تمارين أرجل بطيئة وقوية بدون قفز.',
  mv_jumpparty: 'حفلة القفز', mvd_jumpparty: 'التمرين المعرّق. الوضع الهادئ يبدّل كل قفزة بخطوة.'
});
MV_PLANS.length = 0;
MV_PLANS.push(
  { id: 'starter', en: 'Starter path', ar: 'مسار البداية', weeks: [['easystart', 'easystart', 'unwind'], ['easystart', 'standing', 'easystart', 'unwind'], ['headtoe', 'standing', 'headtoe', 'unwind'], ['headtoe', 'armscore', 'legs', 'unwind']], sub: ['4 weeks, from easy days to stronger ones', '٤ أسابيع، من أيام سهلة إلى أيام أقوى'] },
  { id: 'quick', en: 'Easy going', ar: 'على مهلك', weeks: [['easystart', 'unwind', 'easystart']], sub: ['Easy workouts, 3 days a week', 'تمارين سهلة، ٣ أيام أسبوعياً'] },
  { id: 'quiet', en: 'Quiet plan', ar: 'الخطة الهادئة', quiet: 1, weeks: [['quietapt', 'standing', 'quietapt']], sub: ['No jumps, kind to neighbours below', 'بدون قفز، لطيفة مع الجيران'] },
  { id: 'power', en: 'Power plan', ar: 'خطة القوة', weeks: [['jumpparty', 'legs', 'jumpparty']], sub: ['Harder days with jumps', 'أيام أصعب مع قفز'] },
  { id: 'strong', en: 'Strong at home', ar: 'قوي في البيت', weeks: [['headtoe', 'armscore', 'legs', 'unwind']], sub: ['Strength for your whole body', 'قوة لكل الجسم'] },
  { id: 'core', en: 'Core and posture', ar: 'البطن والقوام', weeks: [['armscore', 'unwind', 'armscore'], ['armscore', 'unwind', 'standing', 'armscore']], sub: ['2 weeks for a stronger middle', 'أسبوعان لوسط أقوى'] },
  { id: 'walking', en: 'Walk and move', ar: 'امشِ وتحرّك', weeks: [['walk', 'walk', 'unwind', 'walk']], sub: ['Brisk walks and a stretch', 'مشي سريع وتمدد'] }
);
v3BuildMoves();
