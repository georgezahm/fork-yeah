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
const gameUnlocked = () => { const m = dayModel(today()); return m.meals.some(x => x.done) || ((S.logs[today()] || {}).moves || []).length > 0; };
function gameCard() {
  if (!gameOpen()) return '';
  const d = gameDay(), on = gameUnlocked();
  return '<button class="L-card G-card' + (on ? ' on' : '') + '" data-act="' + (on ? 'gamePlay' : 'gameWhy') + '"><span class="G-art" aria-hidden="true">' + S3.still(64, { full: true }) + '<i class="G-fruit"></i></span><span class="flex1"><b class="block">Slice Party <span class="G-ar" lang="ar">حفلة التقطيع</span></b><span class="L-sub block">' +
    esc(on ? V('Day ' + d + ' of 30 is open. Swipe fruit to the beat.', 'اليوم ' + d + ' من 30 مفتوح. قطّع الفواكه على الإيقاع.') : V('Log a meal or a move to open today\'s party.', 'سجّل وجبة أو حركة لتفتح حفلة اليوم.')) + '</span></span><span class="G-btn">' + (on ? esc(V('Play', 'العب')) : lsvg('lock', 18)) + '</span></button>';
}
function gamePlay() {
  const d = gameDay(), snd = sfxOn() ? 1 : 0;
  const bg = document.createElement('div'); bg.className = 'G-ov'; bg.setAttribute('role', 'dialog'); bg.setAttribute('aria-label', 'Slice Party');
  bg.innerHTML = '<iframe src="game/index.html?day=' + d + '&max=' + d + '&snd=' + snd + '&lang=' + lang() + '" title="' + esc(V('Slice Party', 'حفلة التقطيع')) + '" allow="autoplay"></iframe>';
  document.body.appendChild(bg); document.body.style.overflow = 'hidden';
  const f = bg.querySelector('iframe'); f.addEventListener('load', () => { try { f.contentWindow.focus(); } catch (e) { } });
}
window.addEventListener('message', e => { if (e.data && e.data.shawki === 'sp-close') { const o = $('.G-ov'); if (o) o.remove(); document.body.style.overflow = ''; render(); } });

const _d3Today = renderToday;
renderToday = function () {
  let h = _d3Today();
  const m = dayModel(today());
  const tip = BD.name ? pickTip(m) : V('Hi! I\'m ' + appName() + '. Tap Dress up to give me a look and a name.', 'أهلاً! أنا ' + appName() + '. اضغط «لبّسني» لتختار شكلي واسمي.');
  const kc = (h.match(/<span class="L-kchip">[\s\S]*?<\/span><\/span><\/button>/) || [''])[0].replace(/<\/span><\/button>$/, '');
  h = h.replace(/<button class="L-banner"[\s\S]*?<\/span><\/span><\/button>/, '<div class="L-hero3">' + s3Stage('hero') + '<div class="L-herotxt"><span class="L-bubble"><span>' + esc(tip) + '</span>' + kc + '</span><button class="L-btn sec sm L-dressbtn" data-act="buddy">' + esc(V('Dress up', 'لبّسني')) + '</button></div></div>');
  h = h.replace(/<button class="L-card L-rowcard" data-act="buddy">[\s\S]*?<\/button>/, '');
  h = h.replace(/ ?<span class="L-plus1[^"]*">[\s\S]*?<\/span>/g, '');
  const mv = h.indexOf('<button class="L-card L-rowcard" data-act="tab" data-v="move">');
  const gc = gameCard();
  if (gc) h = mv >= 0 ? h.slice(0, mv) + gc + h.slice(mv) : h.replace(/<\/div>$/, gc + '</div>');
  return h;
};
const _d3Prog = renderProgress;
renderProgress = function () {
  let h = _d3Prog();
  const d = gameDay(), P = (() => { try { return JSON.parse(localStorage.getItem('sp-progress') || 'null') || {}; } catch (e) { return {}; } })();
  const played = Object.keys(P.best || {}).length;
  const card = '<div class="L-card L-me"><div class="L-mestill">' + S3.still(120, { full: true, label: buddyName() }) + '</div><div class="flex1"><b class="block L-buddyl">' + esc(buddyName()) + '</b><span class="L-sub block">' + esc(V('Grows with habits, never weight.', 'يكبر مع العادات، وليس مع الوزن.')) + '</span>' +
    (gameOpen() ? '<span class="L-sub block">' + esc(V('Slice Party: ' + played + ' of 30 days played', 'حفلة التقطيع: ' + played + ' من 30 يوماً')) + '</span>' : '') + '<button class="L-btn sec sm" data-act="buddy" style="margin-top:8px">' + esc(V('Dress up', 'لبّسني')) + '</button></div></div>';
  h = h.replace(/<button class="L-card L-budcard"[\s\S]*?<\/span><\/span><\/button>/, card);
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
mvStart = (function (f) { return function (id) { S3.warm(); S3_RIGMODE = 'flat'; try { f(id); } finally { S3_RIGMODE = ''; } const sv = document.querySelector('.L-play .L-stagewrap'); if (sv) { const rig = sv.querySelector('svg[data-rig]'); const st = document.createElement('div'); st.innerHTML = s3Stage('move', ' data-mv="march" data-run="1"'); const stage = st.firstChild; if (rig) { rig.classList.add('S3rig'); rig.hidden = true; stage.appendChild(rig); } sv.insertBefore(stage, sv.firstChild); } mvShow(); }; })(mvStart);
mvShow = (function (f) { return function () { f(); if (!MVP) return; const x = MVP.w.steps[MVP.i], nx = MVP.w.steps.slice(MVP.i + 1).find(s => !s.rest); const show = x.mv || (nx && nx.mv) || ''; const stg = document.querySelector('.L-play .S3stage'); if (stg) { stg.dataset.mv = show; stg.dataset.run = (MVP.run && !x.rest) ? '1' : '0'; const rig = stg.querySelector('.S3rig'); if (rig && !rig.hidden) rig.dataset.paused = (MVP.run && !x.rest) ? '0' : '1'; } S3.attach(); }; })(mvShow);

/* ---------- 5. groceries: one clear "shop for" picker ---------- */
const _d3Gro = renderGroceries;
renderGroceries = function () {
  let h = _d3Gro();
  const { rg } = groItems(), n = rg.n, first = rg.dates[0], last = rg.dates[rg.dates.length - 1];
  const d0 = pISO(first), df = (x, o) => pISO(x).toLocaleDateString(LOC(), o);
  const strip = []; for (let i = 0; i < 14; i++) { const ds = addDays(first, i); strip.push('<button class="Q-day' + (i < n ? ' in' : '') + (i === n - 1 ? ' end' : '') + '" data-act="groDays" data-v="' + (i + 1) + '" aria-label="' + esc(V('Shop until ', 'تسوّق حتى ') + df(ds, { weekday: 'long', day: 'numeric', month: 'long' })) + '" aria-pressed="' + (i < n) + '"><span>' + esc(df(ds, { weekday: 'narrow' })) + '</span><b>' + esc(df(ds, { day: 'numeric' })) + '</b></button>'); }
  const range = n === 1 ? df(first, { weekday: 'short', day: 'numeric', month: 'short' }) : df(first, { weekday: 'short', day: 'numeric' }) + V(' to ', ' إلى ') + df(last, { weekday: 'short', day: 'numeric', month: 'short' });
  const quick = [[3, V('3 days', '3 أيام')], [7, V('1 week', 'أسبوع')], [14, V('2 weeks', 'أسبوعان')]];
  const picker = '<div class="L-card Q-shop"><div class="Q-top"><button class="Q-step" data-act="groDays" data-v="' + Math.max(1, n - 1) + '" aria-label="' + esc(V('One day less', 'يوم أقل')) + '"' + (n <= 1 ? ' disabled' : '') + '>−</button><div class="Q-mid"><span class="L-sub">' + esc(V('Shop for', 'تسوّق لـ')) + '</span><b class="Q-big">' + esc(n === 14 ? V('2 weeks', 'أسبوعين') : n === 7 ? V('1 week', 'أسبوع') : V(n + (n === 1 ? ' day' : ' days'), n + (n === 1 ? ' يوم' : n === 2 ? ' يومين' : ' أيام'))) + '</b><span class="L-sub">' + esc(range) + '</span></div><button class="Q-step" data-act="groDays" data-v="' + Math.min(14, n + 1) + '" aria-label="' + esc(V('One day more', 'يوم أكثر')) + '"' + (n >= 14 ? ' disabled' : '') + '>+</button></div>' +
    '<div class="Q-strip" role="group" aria-label="' + esc(V('Days to shop for', 'أيام التسوّق')) + '">' + strip.join('') + '</div>' +
    '<div class="Q-quick">' + quick.map(([k, l]) => '<button class="L-chip' + (n === k ? ' on' : '') + '" data-act="groDays" data-v="' + k + '" aria-pressed="' + (n === k) + '">' + esc(l) + '</button>').join('') + '</div></div>';
  h = h.replace(/<div class="L-sub b" style="margin:2px 0 6px">[^<]*<\/div><div class="L-tabs fx-days"[\s\S]*?<\/div>/, picker);
  void d0;
  return h;
};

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
    '.S3stage.live .S3ph,.S3stage .S3fb~.S3ph{display:none}.S3stage .S3fb{position:absolute;inset:0;display:flex;align-items:flex-end;justify-content:center;animation:s3breathe 3.2s ease-in-out infinite;transform-origin:50% 96%}',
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
    '.L-play .L-stagewrap .S3stage{position:absolute;inset:0}.L-play .L-stagewrap{position:relative;min-height:240px}',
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
