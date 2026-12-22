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
const s3Stage = (mode, extra) => '<div class="S3stage" data-s3="' + mode + '"' + (extra || '') + '><span class="S3ph">' + (mode === 'move' ? '<span class="S3clip" aria-hidden="true"></span>' : S3.still(220, { full: true })) + '</span></div>';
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
mvTick = (function (f) { return function () { f(); if (!MVP || !MVP.run) return; const x = MVP.w.steps[MVP.i]; if (!x || !(x.rest && x.mv === 'water')) return;
  const nxt = [...new Set(MVP.w.steps.slice(MVP.i + 1).filter(s => !s.rest && s.mv).slice(0, 6).map(s => s.mv))], left = MVP.left;
  const show = left > 15 ? 'water' : (nxt[left > 7 ? 0 : 1] || nxt[0] || 'water'); const stg = document.querySelector('.L-play .S3stage');
  if (stg && stg.dataset.mv !== show) { stg.dataset.mv = show; stg.dataset.run = '1'; S3.attach(); const how = document.getElementById('mvHow'); if (how && show !== 'water') how.textContent = V('Water break. Coming up: ', 'استراحة ماء. التالي: ') + t('tm_' + show); } }; })(function () {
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
});
mvStart = (function (f) { return function (id) { S3.warm(); S3_RIGMODE = 'flat'; try { f(id); } finally { S3_RIGMODE = ''; } const sv = document.querySelector('.L-play .L-stagewrap'); if (sv) { const st = document.createElement('div'); st.innerHTML = s3Stage('move', ' data-mv="march" data-run="1"'); const stage = st.firstChild; sv.querySelectorAll('.L-stage, svg[data-rig]').forEach(e => e.remove()); /* the old flat stage (an orange arch) sat on top of Shawki: gone */ sv.insertBefore(stage, sv.firstChild); } mvShow(); }; })(mvStart);
mvShow = (function (f) { return function () { f(); if (!MVP) return; const x = MVP.w.steps[MVP.i], nx = MVP.w.steps.slice(MVP.i + 1).find(s => !s.rest); const show = x.mv || (nx && nx.mv) || ''; const stg = document.querySelector('.L-play .S3stage'); if (stg) { stg.dataset.mv = show; stg.dataset.run = MVP.run ? '1' : '0'; const rig = stg.querySelector('.S3rig'); if (rig && !rig.hidden) rig.dataset.paused = (MVP.run && !x.rest) ? '0' : '1'; } S3.attach(); }; })(mvShow);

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

/* ---------- 6. Lina's 3D pictures (Dec 22): 25 dishes/kitchens/aisles, 42 food icons, 5 friends ---------- */
const FOOD3D = [[/shakshuk/i, 'shakshuka'], [/lentil/i, 'salad_lentil'], [/\bdates?\b/i, 'dates'], [/chicken.*salad|salad.*chicken/i, 'salad_chicken']];
const L3D = new Set('menemen yogurt salad apple stirfry curry bluebowl k_gulf k_levant k_egypt k_med k_italian k_turkish k_persian k_indian k_eastasian k_mexican k_american k_african k_every a_veg a_fish a_dairy a_bread a_pantry'.split(' '));
const I3D = new Set('egg omelet banana chicken meat burger fish cheese bowl yogurt bread rice ricecake pasta potato leaf salad tomato cucumber carrot onion pepper broccoli mushroom lemon avocado apple orange berries dates nuts oil olive hummus lentils choco pudding popcorn coffee jar plate flex'.split(' '));
const C3D = new Set(['shawki', 'limoun', 'mayya', 'batata', 'zaytoun']);
function food3d(o) { if (!o) return ''; const tt = (o.title || o.en || o.name || '') + ''; for (const [re, k] of FOOD3D) if (re.test(tt)) return k; return L3D.has(o.art) ? o.art : ''; }
const _d3Art = lArt;
const f3img = (k, s) => '<img class="F3i" src="food3d/' + k + '_ic.webp" alt="" width="' + s + '" height="' + s + '" loading="lazy">';
lArt = function (o, size, bg) { const k = food3d(o); if (!k) return _d3Art(o, size, bg); return '<span class="L-arch F3" style="width:' + size + 'px;height:' + Math.round(size * 1.12) + 'px;background:' + (bg || '#FFF4B8') + '">' + f3img(k, Math.round(size * 1.02)) + '</span>'; };
const _d3Kit = lKitArt;
lKitArt = function (k, size) { if (!L3D.has('k_' + k)) return _d3Kit(k, size); return '<span class="L-arch F3" style="width:' + size + 'px;height:' + Math.round(size * 1.12) + 'px;background:' + (KT_BG[k] || '#FFF4B8') + '">' + f3img('k_' + k, Math.round(size * 1.02)) + '</span>'; };
function lAisleArt(a) { return '<span class="L-arch F3" style="width:44px;height:50px;background:#DDF6D4">' + (L3D.has(a) ? f3img(a, 44) : '<svg viewBox="0 0 100 100" width="40" height="40" aria-hidden="true">' + (LART[a] || '') + '</svg>') + '</span>'; }
const _d3Icon = foodIcon;
foodIcon = function (key, size) { const s = size || 32; if (!I3D.has(key)) return _d3Icon(key, size); return '<img class="I3i" src="icons3d/' + key + '.webp" alt="" width="' + s + '" height="' + s + '" loading="lazy">'; };
const _d3Char = charSvg;
charSvg = function (name, size, label) { if (!C3D.has(name)) return _d3Char(name, size, label); return '<img class="C3i" src="char3d/' + name + '.webp" width="' + size + '" height="' + size + '" ' + (label ? 'alt="' + label + '"' : 'alt=""') + ' loading="lazy">'; };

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
    case 'mvRestDay': { const l = lg(today()); l.mvRest = true; save('logs'); toast(V('Rest is part of the plan. See you tomorrow.', 'الراحة جزء من الخطة. نراك غداً.')); render(); break; }
    case 'mvFeel': { const p = mvProg(); S.settings.mvStep = Math.max(-1, Math.min(2, (S.settings.mvStep || 0) + Number(v))); S.settings.mvAsk = p.cyc; save('settings'); v3BuildMoves(); render(); break; }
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
    '.MV-week{display:flex;justify-content:space-between;gap:4px;margin:10px 0}.MV-d{display:flex;flex-direction:column;align-items:center;gap:4px;flex:1;min-width:0}.MV-d i{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#F3F6E4;font-style:normal;font-weight:800;color:#5B6B4A}.MV-d.did i{background:#3DBE3D;color:#fff}.MV-d.cur i{background:#FFD21F;color:#1F2A16;box-shadow:0 0 0 3px #FFF4B8}.MV-d small{font-size:10px;line-height:1.1;text-align:center;color:#5B6B4A;overflow-wrap:anywhere}.MV-coach{font-style:italic;margin:8px 2px}.MV-ask .L-btnrow{margin-top:8px}',
    '.S3stage .S3clip{display:block;height:100%;aspect-ratio:200/240;background:url(clips/idle.webp) 0 0/1800% 100% no-repeat;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-run="0"] .S3clip{animation-play-state:paused}@keyframes s3clip{from{background-position-x:0%}to{background-position-x:100%}}.S3stage .S3ph:has(.S3clip){animation:none}',
    '.S3stage[data-mv="march"] .S3clip{background-image:url(clips/march.webp);background-size:800% 100%;animation:s3clip 1.2s steps(8,jump-none) infinite}.S3stage[data-mv="kicks"] .S3clip{background-image:url(clips/kicks.webp);background-size:800% 100%;animation:s3clip 0.7s steps(8,jump-none) infinite}.S3stage[data-mv="hknees"] .S3clip{background-image:url(clips/hknees.webp);background-size:800% 100%;animation:s3clip 0.7s steps(8,jump-none) infinite}.S3stage[data-mv="squat"] .S3clip{background-image:url(clips/squat.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="lunge"] .S3clip{background-image:url(clips/lunge.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="jacks"] .S3clip{background-image:url(clips/jacks.webp);background-size:800% 100%;animation:s3clip 1s steps(8,jump-none) infinite}.S3stage[data-mv="stepjack"] .S3clip{background-image:url(clips/stepjack.webp);background-size:1000% 100%;animation:s3clip 1.6s steps(10,jump-none) infinite}.S3stage[data-mv="arms"] .S3clip{background-image:url(clips/arms.webp);background-size:800% 100%;animation:s3clip 1.4s steps(8,jump-none) infinite}.S3stage[data-mv="twist"] .S3clip{background-image:url(clips/twist.webp);background-size:1200% 100%;animation:s3clip 2s steps(12,jump-none) infinite}.S3stage[data-mv="hips"] .S3clip{background-image:url(clips/hips.webp);background-size:1400% 100%;animation:s3clip 2.4s steps(14,jump-none) infinite}.S3stage[data-mv="calf"] .S3clip{background-image:url(clips/calf.webp);background-size:1200% 100%;animation:s3clip 2s steps(12,jump-none) infinite}.S3stage[data-mv="wallpush"] .S3clip{background-image:url(clips/wallpush.webp);background-size:1400% 100%;animation:s3clip 2.4s steps(14,jump-none) infinite}.S3stage[data-mv="box"] .S3clip{background-image:url(clips/box.webp);background-size:1200% 100%;animation:s3clip 2s steps(12,jump-none) infinite}.S3stage[data-mv="legsw"] .S3clip{background-image:url(clips/legsw.webp);background-size:1000% 100%;animation:s3clip 1.6s steps(10,jump-none) infinite}.S3stage[data-mv="taps"] .S3clip{background-image:url(clips/taps.webp);background-size:800% 100%;animation:s3clip 1.4s steps(8,jump-none) infinite}.S3stage[data-mv="quad"] .S3clip{background-image:url(clips/quad.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="ham"] .S3clip{background-image:url(clips/ham.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="inch"] .S3clip{background-image:url(clips/inch.webp);background-size:1900% 100%;animation:s3clip 3.2s steps(19,jump-none) infinite}.S3stage[data-mv="plank"] .S3clip{background-image:url(clips/plank.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="kplank"] .S3clip{background-image:url(clips/kplank.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="push"] .S3clip{background-image:url(clips/push.webp);background-size:1300% 100%;animation:s3clip 2.2s steps(13,jump-none) infinite}.S3stage[data-mv="kneepush"] .S3clip{background-image:url(clips/kneepush.webp);background-size:1300% 100%;animation:s3clip 2.2s steps(13,jump-none) infinite}.S3stage[data-mv="climb"] .S3clip{background-image:url(clips/climb.webp);background-size:800% 100%;animation:s3clip 1s steps(8,jump-none) infinite}.S3stage[data-mv="sideplank"] .S3clip{background-image:url(clips/sideplank.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="bridge"] .S3clip{background-image:url(clips/bridge.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="bridge1"] .S3clip{background-image:url(clips/bridge1.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="deadbug"] .S3clip{background-image:url(clips/deadbug.webp);background-size:1400% 100%;animation:s3clip 2.4s steps(14,jump-none) infinite}.S3stage[data-mv="bicycle"] .S3clip{background-image:url(clips/bicycle.webp);background-size:800% 100%;animation:s3clip 1.4s steps(8,jump-none) infinite}.S3stage[data-mv="birddog"] .S3clip{background-image:url(clips/birddog.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="superman"] .S3clip{background-image:url(clips/superman.webp);background-size:1400% 100%;animation:s3clip 2.4s steps(14,jump-none) infinite}.S3stage[data-mv="cobra"] .S3clip{background-image:url(clips/cobra.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="child"] .S3clip{background-image:url(clips/child.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="spinal"] .S3clip{background-image:url(clips/spinal.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="sidelunge"] .S3clip{background-image:url(clips/sidelunge.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="goodmorning"] .S3clip{background-image:url(clips/goodmorning.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="kneeelbow"] .S3clip{background-image:url(clips/kneeelbow.webp);background-size:1000% 100%;animation:s3clip 1.6s steps(10,jump-none) infinite}.S3stage[data-mv="shoulders"] .S3clip{background-image:url(clips/shoulders.webp);background-size:1200% 100%;animation:s3clip 2s steps(12,jump-none) infinite}.S3stage[data-mv="sideleg"] .S3clip{background-image:url(clips/sideleg.webp);background-size:1100% 100%;animation:s3clip 1.8s steps(11,jump-none) infinite}.S3stage[data-mv="wallsit"] .S3clip{background-image:url(clips/wallsit.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="skater"] .S3clip{background-image:url(clips/skater.webp);background-size:800% 100%;animation:s3clip 1.4s steps(8,jump-none) infinite}.S3stage[data-mv="stepskate"] .S3clip{background-image:url(clips/stepskate.webp);background-size:1200% 100%;animation:s3clip 2s steps(12,jump-none) infinite}.S3stage[data-mv="burpee"] .S3clip{background-image:url(clips/burpee.webp);background-size:1400% 100%;animation:s3clip 2.4s steps(14,jump-none) infinite}.S3stage[data-mv="catcow"] .S3clip{background-image:url(clips/catcow.webp);background-size:2000% 100%;animation:s3clip 4s steps(20,jump-none) infinite}.S3stage[data-mv="hipflex"] .S3clip{background-image:url(clips/hipflex.webp);background-size:2000% 100%;animation:s3clip 4s steps(20,jump-none) infinite}.S3stage[data-mv="crunch"] .S3clip{background-image:url(clips/crunch.webp);background-size:1100% 100%;animation:s3clip 1.8s steps(11,jump-none) infinite}.S3stage[data-mv="hkmarch"] .S3clip{background-image:url(clips/hkmarch.webp);background-size:800% 100%;animation:s3clip 1.3s steps(8,jump-none) infinite}.S3stage[data-mv="updown"] .S3clip{background-image:url(clips/updown.webp);background-size:1900% 100%;animation:s3clip 3.2s steps(19,jump-none) infinite}.S3stage[data-mv="pike"] .S3clip{background-image:url(clips/pike.webp);background-size:1400% 100%;animation:s3clip 2.4s steps(14,jump-none) infinite}.S3stage[data-mv="snowangel"] .S3clip{background-image:url(clips/snowangel.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="stepburpee"] .S3clip{background-image:url(clips/stepburpee.webp);background-size:2000% 100%;animation:s3clip 3.4s steps(20,jump-none) infinite}.S3stage[data-mv="water"] .S3clip{background-image:url(clips/water.webp);background-size:1200% 100%;animation:s3clip 2s steps(12,jump-none) infinite}.S3stage[data-mv="idle"] .S3clip{background-image:url(clips/idle.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="marchslow"] .S3clip{background-image:url(clips/march.webp);background-size:800% 100%;animation:s3clip 1.2s steps(8,jump-none) infinite}.S3stage[data-mv="gmslow"] .S3clip{background-image:url(clips/goodmorning.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}.S3stage[data-mv="walk"] .S3clip{background-image:url(clips/march.webp);background-size:800% 100%;animation:s3clip 1.2s steps(8,jump-none) infinite}.S3stage[data-mv="mvEasyWalk"] .S3clip{background-image:url(clips/march.webp);background-size:800% 100%;animation:s3clip 1.2s steps(8,jump-none) infinite}.S3stage[data-mv="mvBrisk"] .S3clip{background-image:url(clips/hknees.webp);background-size:800% 100%;animation:s3clip 0.7s steps(8,jump-none) infinite}.S3stage[data-mv="mvCool"] .S3clip{background-image:url(clips/march.webp);background-size:800% 100%;animation:s3clip 1.2s steps(8,jump-none) infinite}.S3stage[data-mv=""] .S3clip{background-image:url(clips/idle.webp);background-size:1800% 100%;animation:s3clip 3s steps(18,jump-none) infinite}',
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
    '.F3 img{display:block;margin-bottom:-2px;object-fit:contain}' +
    '.I3i{display:block;object-fit:contain}.tile .I3i,.stk .I3i{margin:auto}.C3i{display:block;object-fit:contain;margin:0 auto}'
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
/* ---------- 10. Home program (Tarek, Move Doc section 11, 22 Dec): 8 themed days, 20 min each, one spot ----------
   warm-up 3 min + Block A (2 moves x 3 rounds) + water + Block B + water + Finisher (20 on / 10 off x 4) + cool-down 2 min.
   The week sets the timer: week 1 = 30/30, 2 = 40/20, 3 = 45/15, 4 = 30/30. The plan only moves on when today's day is done. */
const MV_DAYS = [
  { id: 'headtoe', th: ['Full Body Day', 'يوم الجسم كامل'] }, { id: 'jumpparty', th: ['Cardio Day', 'يوم الكارديو'] },
  { id: 'armscore', th: ['Upper Body + Core Day', 'يوم الجزء العلوي والبطن'] }, { id: 'unwind', th: ['Recovery Day', 'يوم الاستشفاء'] },
  { id: 'legs', th: ['Legs Day', 'يوم الأرجل'] }, { id: 'mix', th: ['Mix Day', 'يوم منوّع'] }, { id: 'walk', th: ['Rest or Walk', 'راحة أو مشي'] }];
const MV_WEEKS = [['Learn', 'تعلّم'], ['Build', 'ابنِ'], ['Push', 'انطلق'], ['Recover', 'استعد']];
const MV_THEME = { headtoe: MV_DAYS[0].th, jumpparty: MV_DAYS[1].th, armscore: MV_DAYS[2].th, unwind: MV_DAYS[3].th, legs: MV_DAYS[4].th, quietapt: ['Quiet Cardio Day', 'يوم الكارديو الهادئ'], standing: ['No-Floor Day', 'يوم بدون أرض'], easystart: ['Starter Day', 'يوم البداية'], walk: MV_DAYS[6].th };
function mvPlanned(idx) {
  const dw = idx % 7, wk = Math.floor(idx / 7) % 4 + 1, cyc = Math.floor(idx / 28), fresh = cyc === 0 && wk <= 2;
  let id = MV_DAYS[dw].id;
  if (id === 'jumpparty') id = fresh ? 'easystart' : S.settings.quiet ? 'quietapt' : 'jumpparty';
  if (id === 'legs') id = wk === 4 ? 'unwind' : fresh ? 'easystart' : 'legs';
  if (id === 'mix') id = wk % 2 ? 'quietapt' : 'standing';
  return { id, dw, wk, cyc, theme: MV_DAYS[dw].id === 'mix' ? MV_DAYS[5].th : MV_THEME[id === 'easystart' ? MV_DAYS[dw].id : id] || MV_THEME[id] };
}
function mvProg() {
  // count the program days already done (only the planned workout, a walk or a rest on day 7 move it on)
  const start = S.settings.mvStart || v3Joined(); let idx = 0;
  for (let d = start; d < today(); d = addDays(d, 1)) {
    const l = S.logs[d] || {}, p = mvPlanned(idx), ids = (l.moves || []).map(m => m.id);
    if (ids.includes(p.id) || (p.dw === 6 && (ids.includes('walk') || l.mvRest)) || (p.dw === 6 && ids.length)) idx++;
    if (idx > 400) break;
  }
  return Object.assign(mvPlanned(idx), { idx });
}
function mvTimer(id) {
  if (id === 'unwind') return [45, 15];
  if (id === 'easystart') return [30, 30];
  const p = mvProg(), base = [30, 40, 45, 30][p.wk - 1], step = Math.max(-1, Math.min(2, S.settings.mvStep || 0));
  const work = Math.max(25, Math.min(50, base + (p.wk === 4 ? 0 : step * 5)));
  return [work, 60 - work];
}
v3BuildMoves = function () {
  const q = !!S.settings.quiet, sw = k => (q && QUIET_SWAP[k]) || k;
  const T = (k, s, extra) => Object.assign(ST(sw(k), s), extra || {});
  const R = (s, extra) => Object.assign(MV_REST(s), extra || {});
  const WU = (a, b) => [].concat(...[0, 1, 2].map(() => [T(a, 30, { ph: 'w' }), T(b, 30, { ph: 'w' })]));
  const BL = (blk, a, b, wr) => [].concat(...[0, 1, 2].map(() => [T(a, wr[0], { blk }), R(wr[1], { blk }), T(b, wr[0], { blk }), R(wr[1], { blk })]));
  const WATER = () => ({ n: 'tm_water', s: 30, how: 'tm_waterHow', rest: 1, mv: 'water' });
  const FIN = m => [].concat(...[0, 1, 2, 3].map(() => [T(m, 20, { ph: 'f', blk: 'F' }), R(10, { blk: 'F' })]));
  const CD = (a, b) => [T(a, 60, { ph: 'c' }), T(b, 60, { ph: 'c' })];
  const day = (id, wu, a1, a2, b1, b2, fin, cd) => { const wr = mvTimer(id); return wu.concat(BL('A', a1, a2, wr), [WATER()], BL('B', b1, b2, wr), [WATER()], FIN(fin), cd); };
  const W = [
    { id: 'headtoe', lv: 'medium', color: '#FFD21F', steps: day('headtoe', WU('march', 'arms'), 'squat', 'push', 'jacks', 'lunge', 'climb', CD('child', 'ham')) },
    { id: 'jumpparty', lv: 'harder', color: '#C23C08', steps: day('jumpparty', WU('march', 'arms'), 'jacks', 'squat', 'skater', 'hknees', 'burpee', CD('child', 'ham')) },
    { id: 'armscore', lv: 'medium', color: '#9B5DE5', steps: day('armscore', WU('march', 'arms'), 'push', 'snowangel', 'updown', 'bicycle', 'plank', CD('child', 'ham')) },
    { id: 'unwind', lv: 'easy', color: '#1E9BF0', steps: day('unwind', WU('march', 'shoulders'), 'goodmorning', 'sidelunge', 'catcow', 'hipflex', 'birddog', CD('child', 'spinal')) },
    { id: 'legs', lv: 'harder', color: '#F24E12', steps: day('legs', WU('march', 'arms'), 'squat', 'lunge', 'sidelunge', 'bridge1', 'wallsit', CD('child', 'ham')) },
    { id: 'quietapt', lv: 'medium', color: '#1E9BF0', steps: day('quietapt', WU('march', 'arms'), 'hkmarch', 'squat', 'box', 'stepskate', 'taps', CD('child', 'ham')) },
    { id: 'standing', lv: 'medium', color: '#F28C28', steps: day('standing', WU('march', 'arms'), 'squat', 'wallpush', 'kneeelbow', 'sidelunge', 'box', CD('march', 'quad')) },
    { id: 'easystart', lv: 'easy', color: '#3DBE3D', steps: day('easystart', WU('march', 'arms'), 'squat', 'wallpush', 'bridge', 'birddog', 'stepjack', CD('child', 'ham')) },
    { id: 'walk', lv: 'easy', where: 'out', kit: 'mvKitShoes', color: '#3DBE3D', steps: [{ n: 'mvEasyWalk', s: 180, how: 'mvEasyWalkHow' }, { n: 'mvBrisk', s: 840, how: 'mvBriskHow', easy: 'mvBriskEasy' }, { n: 'mvCool', s: 180, how: 'mvCoolHow' }] }
  ];
  MOVES.length = 0; W.forEach(w => { if (!w.where) w.where = 'home'; if (!w.kit) w.kit = 'mvKitNone'; MOVES.push(w); });
};
Object.assign(I18N.en, {
  mv_easystart: 'Easy Start', mvd_easystart: 'Day one is the bravest day. We go easy and we finish.',
  mv_unwind: 'Stretch and Unwind', mvd_unwind: 'Recovery is training too. Slow breaths, long holds.',
  mv_headtoe: 'Head to Toe', mvd_headtoe: 'Today we use everything. Legs, arms, heart.',
  mv_armscore: 'Arms and Core', mvd_armscore: 'Push, then pull. Front, then back. Balance is everything.',
  mv_quietapt: 'Quiet Apartment', mvd_quietapt: 'Big energy, tiny noise. The neighbours will never know.',
  mv_standing: 'Standing Only', mvd_standing: 'No floor today. Work clothes? Small room? No problem.',
  mv_legs: 'Strong Legs', mvd_legs: 'Slow is strong. Feel every rep.',
  mv_jumpparty: 'Jump Party', mvd_jumpparty: 'Heart day! Jump if you can, step if you can\u2019t. Both count.'
});
Object.assign(I18N.ar, {
  mv_easystart: 'بداية سهلة', mvd_easystart: 'اليوم الأول هو أشجع يوم. نبدأ بهدوء ونكمل للنهاية.',
  mv_unwind: 'تمدد واسترخاء', mvd_unwind: 'الاستشفاء تمرين أيضاً. أنفاس بطيئة وثبات طويل.',
  mv_headtoe: 'من الرأس إلى القدم', mvd_headtoe: 'اليوم نستعمل كل شيء: الأرجل والذراعين والقلب.',
  mv_armscore: 'ذراعان وبطن', mvd_armscore: 'ادفع ثم اسحب. أمام ثم خلف. التوازن هو كل شيء.',
  mv_quietapt: 'تمرين الشقة الهادئ', mvd_quietapt: 'طاقة كبيرة وصوت خفيف. الجيران لن يعرفوا أبداً.',
  mv_standing: 'وقوف فقط', mvd_standing: 'لا أرض اليوم. ملابس العمل؟ غرفة صغيرة؟ لا مشكلة.',
  mv_legs: 'أرجل قوية', mvd_legs: 'البطء قوة. اشعر بكل تكرار.',
  mv_jumpparty: 'حفلة القفز', mvd_jumpparty: 'يوم القلب! اقفز إن استطعت، أو اخطُ إن لم تستطع. الاثنان يُحسبان.'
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
// Move page for the home program: today's day first, the week, More sports, then the rest as before
renderMove = function () {
  v3BuildMoves();
  const p = mvProg(), todayL = S.logs[today()] || {}, doneIds = (todayL.moves || []).map(m => m.id), wkName = MV_WEEKS[p.wk - 1];
  const w = mvById(p.id), wr = mvTimer(p.id);
  let h = '<div class="page L-move"><span class="L-date">' + esc(V('One spot, no equipment. ' + buddyName() + ' coaches you.', 'مكان واحد وبدون أدوات. ' + buddyName() + ' يدرّبك.')) + '</span><div class="L-headrow"><h1 class="L-orange">' + esc(V('Move', 'الحركة')) + '</h1><span class="L-chip yel">' + esc(V('Week ' + p.wk + ': ' + wkName[0], 'الأسبوع ' + p.wk + ': ' + wkName[1])) + '</span></div>';
  if (p.cyc > 0 && p.dw === 0 && S.settings.mvAsk !== p.cyc) {
    h += '<div class="L-card MV-ask"><b class="block">' + esc(V('4 weeks done! How did they feel?', 'أنهيت ٤ أسابيع! كيف كانت؟')) + '</b><div class="L-btnrow">' + [[-1, 'Too hard', 'صعبة جداً'], [0, 'Just right', 'مناسبة'], [1, 'Too easy', 'سهلة جداً']].map(x => '<button class="L-btn sec sm" data-act="mvFeel" data-v="' + x[0] + '">' + esc(V(x[1], x[2])) + '</button>').join('') + '</div></div>';
  }
  if (p.id === 'walk') {
    const did = doneIds.length || todayL.mvRest;
    h += '<div class="L-mvhero"><div class="L-mvtop">' + rigStage('march', false, 'sm') + '<div class="L-mvherotxt"><span class="L-lvl">' + esc(V('Day 7: Rest or Walk', 'اليوم ٧: راحة أو مشي')) + '</span><b class="L-ttl lg">' + esc(V(did ? 'Nice, the week is done' : 'Rest, or a gentle walk', did ? 'رائع، انتهى الأسبوع' : 'راحة أو مشي خفيف')) + '</b><span class="L-sub">' + esc(V('Both count as a Move win.', 'الاثنان يُحسبان إنجازاً.')) + '</span></div></div>' +
      (did ? '' : '<button class="L-btn grn wide" data-act="v3walk">' + lsvg('walk', 18) + esc(V('Log a walk', 'سجّل مشي')) + '</button><button class="L-link" data-act="mvRestDay">' + esc(V('Rest today', 'راحة اليوم')) + '</button>') + '</div>';
  } else if (w) {
    h += '<div class="L-mvhero"><div class="L-mvtop">' + rigStage('march', false, 'sm') + '<div class="L-mvherotxt"><span class="L-lvl">' + esc(V('Day ' + (p.dw + 1) + ': ' + p.theme[0], 'اليوم ' + (p.dw + 1) + ': ' + p.theme[1])) + '</span><b class="L-ttl lg">' + esc(mvName(w)) + '</b><span class="L-sub">' + esc(V(mvMins(w) + ' min, ' + mvMoveCount(w) + ' moves, ' + wr[0] + ' sec on / ' + wr[1] + ' off', mvMins(w) + ' دقيقة، ' + mvMoveCount(w) + ' حركات، ' + wr[0] + ' ث عمل / ' + wr[1] + ' راحة')) + '</span></div></div>' +
      '<p class="L-sub MV-coach">' + esc('“' + t('mvd_' + w.id) + '”') + '</p>' +
      '<button class="L-btn grn wide" data-act="mvOpen" data-v="' + w.id + '">' + lsvg('play', 18) + esc(doneIds.includes(w.id) ? V('Go again', 'مرة ثانية') : V('Start with ' + buddyName(), 'ابدأ مع ' + buddyName())) + '</button></div>';
  }
  // this week: 7 days, done ones ticked
  const base = p.idx - p.dw;
  h += '<div class="L-card L-week"><div class="L-row2"><b>' + esc(V('This week', 'هذا الأسبوع')) + '</b><span class="L-sub">' + esc(V(p.dw + ' of 7 done', p.dw + ' من ٧')) + '</span></div><div class="MV-week">' +
    [0, 1, 2, 3, 4, 5, 6].map(i => { const q = mvPlanned(base + i), done = i < p.dw, cur = i === p.dw; return '<span class="MV-d' + (done ? ' did' : '') + (cur ? ' cur' : '') + '"><i>' + (done ? lsvg('check', 14) : (i + 1)) + '</i><small>' + esc(V(q.theme[0].replace(' Day', '').replace('Upper Body + Core', 'Upper + Core'), q.theme[1].replace('يوم ', ''))) + '</small></span>'; }).join('') +
    '</div><p class="L-sub">' + esc(V('Missed a day? The plan just waits for you.', 'فاتك يوم؟ الخطة تنتظرك.')) + '</p></div>';
  h += '<div class="L-card L-list"><button class="L-lrow" data-act="LmvPlans">' + rigStage('bridge', false, 'xs') + '<span class="flex1"><b class="block">' + esc(V('More sports', 'رياضات أكثر')) + '</b><span class="L-sub">' + esc(V('All 8 days and the walk', 'كل الأيام الثمانية والمشي')) + '</span></span>' + lsvg('chev', 18) + '</button></div>';
  h += '<div class="L-btnrow"><button class="L-btn grn" data-act="v3walk">' + lsvg('walk', 18) + esc(V('Log a walk', 'سجّل مشي')) + '</button><button class="L-btn out" data-act="mvLog">' + lsvg('plus', 18) + esc(V('Other workout', 'تمرين آخر')) + '</button></div>';
  h += '<button class="L-card L-quiet" data-act="v3quiet" aria-pressed="' + !!S.settings.quiet + '"><span class="flex1"><b class="block">' + esc(V('Quiet mode', 'الوضع الهادئ')) + '</b><span class="L-sub">' + esc(V('Swaps every jump for a quiet step', 'يبدّل كل قفزة بخطوة هادئة')) + '</span></span><span class="L-switch' + (S.settings.quiet ? ' on' : '') + '"><i></i></span></button>';
  const mv = todayL.moves || [];
  if (mv.length) h += '<div class="L-sec"><b>' + esc(V('Today', 'اليوم')) + '</b></div><div class="L-card L-list">' + mv.map(x => '<div class="L-lrow"><span class="L-mvdot did">' + lsvg('check', 14) + '</span><span class="flex1"><b class="block">' + esc(mvLabel(x)) + '</b><span class="L-sub">' + esc(V(x.min + ' min', x.min + ' دقيقة')) + '</span></span></div>').join('') + '</div>';
  return h + LSAFE() + '</div>';
};
// player: say which part of the session this is
mvShow = (function (f) { return function () { f(); if (!MVP) return; const x = MVP.w.steps[MVP.i]; const how = document.getElementById('mvHow'); if (!how || !x) return;
  const lab = x.mv === 'water' && x.rest ? '' : x.ph === 'w' ? V('Warm-up. ', 'إحماء. ') : x.ph === 'c' ? V('Cool-down. ', 'تهدئة. ') : x.blk === 'F' ? V('Finisher! ', 'الختام القوي! ') : x.blk ? V('Block ' + x.blk + '. ', 'المجموعة ' + (x.blk === 'A' ? 'أ' : 'ب') + '. ') : '';
  if (lab && how.textContent.indexOf(lab) !== 0) how.textContent = lab + how.textContent.replace(/^(Round|الجولة) \d+ (of|من) \d+\. /, m => x.blk === 'F' ? '' : m); }; })(mvShow);

/* ---------- 13. Today card names today's program day (was the old "Quick 7") ---------- */
function mvTodayLine() {
  try { const p = mvProg(); if (p.dw === 6) return V('Rest or walk today, your pick', 'راحة أو مشي اليوم، على راحتك');
    return V(p.theme[0] + ': ' + t('mv_' + p.id) + ' is ready', p.theme[1] + ': ' + t('mv_' + p.id) + ' جاهز'); }
  catch (e) { return V('Your 20-minute move is ready', 'تمرينك لـ٢٠ دقيقة جاهز'); }
}
