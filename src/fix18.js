/* ---------- Dec 18 fixes (George's go: "the fixes i mentioned earlier with Rami and Nour's notes") ----------
   Functional fixes only. Design, garden, stars, characters and 3D stay as they are. */

/* 1. Sounds: George, "no sounds on the app at all", only a game-like countdown on exercises */
sfx = function (kind) {
  if (!sfxOn() || (kind !== 'tick' && kind !== 'go')) return;
  try {
    const ac = LAC || (LAC = new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state === 'suspended') ac.resume();
    const now = ac.currentTime;
    const blip = (at, freq, dur, vol) => {
      const o = ac.createOscillator(), g = ac.createGain();
      o.type = 'square'; o.frequency.setValueAtTime(freq, at);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.005); g.gain.setValueAtTime(vol, at + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      o.connect(g); g.connect(ac.destination); o.start(at); o.stop(at + dur + 0.02);
    };
    if (kind === 'tick') blip(now, 660, 0.12, 0.08);
    else { blip(now, 990, 0.09, 0.08); blip(now + 0.1, 1320, 0.22, 0.09); }
  } catch (e) { }
};
mvTick = function () {
  if (!MVP) return;
  if (!$('.mv-play')) { stopMv(); return; }
  if (!MVP.run) return;
  const w = MVP.w;
  let left = Math.ceil((MVP.end - Date.now()) / 1000), moved = false;
  while (left <= 0) {
    if (MVP.i >= w.steps.length - 1) { MVP.left = 0; mvPaint(); mvComplete(Math.max(1, mvMins(w))); return; }
    MVP.i++; MVP.end += w.steps[MVP.i].s * 1000; left = Math.ceil((MVP.end - Date.now()) / 1000);
    mvBuzz([60]); MVP.last = -1; MVP.left = left; mvShow(); moved = true;
  }
  if (moved && MVP.sound) sfx('go');
  if (left !== MVP.left) { MVP.left = left; if (left <= 3 && left > 0 && MVP.last !== left && MVP.sound) { MVP.last = left; sfx('tick'); } mvPaint(); }
};

/* 2. Kitchens and foods I don't eat now change the meals (Rami, Nour, George) */
PROT_FAMS[0] = ['fish', /salmon|tuna|\bfish\b|hammour|shrimp|prawn|sayadieh/];
PROT_FAMS.push(['tofu', /\btofu\b/]);
const FX_MAIN = { breakfast: 1, lunch: 1, dinner: 1 };
const fxHash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };
const _fxResolve = resolve;
let fxBusy = false;
const fxMemo = new Map();
resolve = function (date, d, meal, ex) {
  if (fxBusy || !meal || !FX_MAIN[slotGroup(meal.slot)] || !meal.options || meal.options.length < 2) return _fxResolve(date, d, meal, ex);
  const pid = plan().id;
  const sw = date && S.logs[date] && S.logs[date].swaps && S.logs[date].swaps[meal.slot];
  const ch = ((S.choices[pid] || {})[d] || {})[meal.slot];
  if (sw || ch != null) return _fxResolve(date, d, meal, ex);
  ex = ex || excluded();
  const kits = S.settings.kitchens || [];
  const mk = date ? [pid, d, meal.slot, date, S.settings.start, kits.join(), JSON.stringify(ex), meal.options.length].join('|') : null;
  if (mk && fxMemo.has(mk)) return fxApply(date, d, meal, ex, pid, fxMemo.get(mk));
  const pool = meal.options.map((o, j) => ({ o, j })).filter(x => !x.o.flex && !hitsIn(optText(x.o), ex).length);
  if (!pool.length) return _fxResolve(date, d, meal, ex);
  let pref = kits.length ? pool.filter(x => kits.includes(x.o.kt || 'levant')) : pool.filter(x => /^hala-\d/.test(x.o.from || ''));
  if (!pref.length) pref = pool.filter(x => (x.o.kt || '') === 'every' || /^hala-\d/.test(x.o.from || ''));
  if (!pref.length) pref = pool;
  // the same dish not every day: a different one for each day of the week, steady for that day
  const dayNo = date ? Math.max(0, diffDays(S.settings.start || date, date)) : d;
  const byH = L => L.slice().sort((a, b) => fxHash(a.o.title + kits.join()) - fxHash(b.o.title + kits.join()));
  // Nour, Dec 18: one kitchen still brought the same lunch and dinner back every other day.
  // Now each slot runs through a cycle where no dish comes back before the others have had their turn:
  // the loved kitchens' dishes, topped up with Hala's everyday meals until the cycle is at least 7 days long.
  const grp = slotGroup(meal.slot), MIN = 7;
  const seenT = new Set(), uniq = L => L.filter(x => { const k = x.o.title.toLowerCase(); if (seenT.has(k)) return false; seenT.add(k); return true; });
  const loved = uniq(byH(pref));
  let fill = [];
  if (loved.length < MIN) {
    const rest = byH(pool.filter(x => !loved.includes(x)));
    // Rami, Dec 19: an Italian-only user still got dal and fish with plantain. The top-up now comes only from
    // Hala's everyday meals; other kitchens' dishes stay in the swap list.
    const hala = rest.filter(x => /^hala-\d/.test(x.o.from || '') || (x.o.kt || '') === 'every');
    fill = uniq(kits.length ? hala : hala.concat(rest.filter(x => !hala.includes(x)))).slice(0, MIN - loved.length);
  }
  // spread the top-up dishes between the loved ones, so the loved kitchen shows up most days
  const order = [], step = fill.length ? Math.max(1, loved.length / fill.length) : 0;
  let fi = 0;
  loved.forEach((x, i) => { order.push(x); while (fill[fi] && (i + 1) >= (fi + 1) * step) order.push(fill[fi++]); });
  while (fill[fi]) order.push(fill[fi++]);
  // dinner starts half a cycle later than lunch, so a dish shared by both never lands on the same or the next day
  const off = grp === 'dinner' ? Math.floor(order.length / 2) : 0;
  let k0 = (dayNo + off) % order.length, pick = order[k0];
  if (grp === 'dinner') {
    // lunch and dinner never share the same dish or main protein
    const day = plan().days[d], lm = day && day.meals.find(m => m.slot === 'lunch');
    const lr = lm ? resolve(date, d, lm, ex).opt : null, lf = lr ? protFam(lr) : null;
    // and the dinner of the last 3 days does not come back
    const recent = [];
    if (date) for (let back = 1; back <= 3; back++) {
      const dt = addDays(date, -back); if (diffDays(S.settings.start || date, dt) < 0) break;
      const inf = dayInfo(dt), dd = plan().days[inf.d], dm = dd && dd.meals.find(m => m.slot === meal.slot);
      if (dm) { const r = resolve(dt, inf.d, dm, ex); if (r && r.opt) recent.push(r.opt.title); }
    }
    const ok = x => !(lr && x.o.title === lr.title) && !(lf && protFam(x.o) === lf) && !recent.includes(x.o.title);
    if (!ok(pick)) { for (let s = 1; s < order.length; s++) { const c = order[(k0 + s) % order.length]; if (ok(c)) { pick = c; break; } } }
    if (!ok(pick)) {
      const home = kits.length ? pool.filter(x => order.includes(x) || /^hala-\d/.test(x.o.from || '') || kits.includes(x.o.kt || 'levant') || (x.o.kt || '') === 'every') : pool;
      const alt = byH(home).find(ok) || order.find(x => !(lr && x.o.title === lr.title) && !recent.includes(x.o.title)); if (alt) pick = alt;
    }
  }
  if (mk) { if (fxMemo.size > 3000) fxMemo.clear(); fxMemo.set(mk, pick.j); }
  return fxApply(date, d, meal, ex, pid, pick.j);
};
function fxApply(date, d, meal, ex, pid, j) {
  if (j === 0) return _fxResolve(date, d, meal, ex);
  const C = S.choices, hadP = !!C[pid], P = C[pid] = C[pid] || {}, hadD = !!P[d], D = P[d] = P[d] || {};
  D[meal.slot] = j; fxBusy = true;
  try { return _fxResolve(date, d, meal, ex); }
  finally { fxBusy = false; delete D[meal.slot]; if (!hadD) delete P[d]; if (!hadP) delete C[pid]; }
}
// swap list: one line per dish (the same dish was showing many times)
const _fxCands = candsFor;
candsFor = function (slot, date, dd) {
  const r = _fxCands(slot, date, dd); if (!r) return r;
  const best = {};
  r.list.forEach(c => { const k = (c.o.title || '').toLowerCase(), b = best[k]; if (!b || c.cur || (!b.cur && Math.abs(c.diff) < Math.abs(b.diff))) best[k] = c; });
  r.list = r.list.filter(c => best[(c.o.title || '').toLowerCase()] === c);
  return r;
};

/* 3. Groceries: 1 to 7 days or 2 weeks again, clear pantry card, checkout bar no longer covers it */
groRange = function () {
  const n = Math.min(14, Math.max(1, S.settings.groDays || 7));
  const info = dayInfo(today());
  const base = info.preview ? S.settings.start : today();
  const startDate = ui.planDate && ui.planDate > base ? ui.planDate : base;
  const dates = []; for (let i = 0; i < n; i++) dates.push(addDays(startDate, i));
  return { dates, n, fromPlan: startDate !== base };
};
const FX_PANTRY = [['salt', 'Salt', 'ملح'], ['pepper', 'Black pepper', 'فلفل أسود'], ['cumin', 'Cumin', 'كمون'], ['paprika', 'Paprika', 'بابريكا'], ['cinnamon', 'Cinnamon', 'قرفة'], ['garlic', 'Garlic', 'ثوم'], ['lemon', 'Lemons', 'ليمون'], ['vinegar', 'Vinegar', 'خل'], ['olive', 'Olive oil', 'زيت زيتون'], ['honey', 'Honey', 'عسل']];
const _fxGro = renderGroceries;
renderGroceries = function () {
  let h = _fxGro();
  const { g, rg, staples } = groItems();
  const n = rg.n, opts = [1, 2, 3, 4, 5, 6, 7, 14];
  h = h.replace(/<div class="L-tabs" role="tablist">[\s\S]*?<\/div>/, '<div class="L-sub b" style="margin:2px 0 6px">' + esc(V('Shop for', 'تسوّق لـ')) + '</div><div class="L-tabs fx-days" role="group" aria-label="' + esc(V('How many days', 'كم يوماً')) + '">' + opts.map(x => '<button data-act="groDays" data-v="' + x + '" aria-pressed="' + (n === x) + '" aria-selected="' + (n === x) + '">' + esc(x === 14 ? V('2 weeks', 'أسبوعان') : x === 7 ? V('1 week', 'أسبوع') : String(x)) + '</button>').join('') + '</div>');
  // own items: the heading showed twice
  h = h.replace(/<label class="flex1"><span class="sr">[^<]*<\/span><input class="inp" id="groNew"/, '<label class="flex1"><input class="inp" id="groNew" aria-label="' + esc(t('ownItems')) + '"');
  // pantry: what the plan uses plus the usual kitchen basics; tap one that is running low and it joins the list
  const ownNames = (g.extra || []).map(e => String(e.name).toLowerCase());
  const pantryCard = '<div class="L-card fx-pantry"><b class="block">' + esc(V('Pantry staples', 'أساسيات المطبخ')) + '</b><span class="L-sub block">' + esc(V('Things most kitchens already have, so they are not on the list. Running low on one? Tap it and it joins your list.', 'أشياء موجودة عادةً في المطبخ، لذلك ليست في القائمة. قارب أحدها على النفاد؟ اضغط عليه ليُضاف إلى قائمتك.')) + '</span><div class="L-chips">' +
    staples.map(e => '<button class="L-chip" data-act="groLow" data-id="' + esc(e.id) + '">' + lsvg('plus', 14) + esc(nm(e)) + '</button>').join('') +
    FX_PANTRY.filter(([id, en]) => !staples.some(e => (e.en || '').toLowerCase().indexOf(en.toLowerCase().split(' ').pop()) >= 0)).map(([id, en, ar]) => { const on = ownNames.includes(en.toLowerCase()) || ownNames.includes(ar); return '<button class="L-chip' + (on ? ' on' : '') + '" data-act="fxPantry" data-v="' + id + '" aria-pressed="' + on + '">' + lsvg(on ? 'check' : 'plus', 14) + esc(V(en, ar)) + '</button>'; }).join('') + '</div></div>';
  h = h.replace(/<div class="L-card"><b class="block">(?:Pantry staples|أساسيات المطبخ)<\/b>[\s\S]*?<\/div><\/div>/, '');
  const at = h.indexOf('<details class="L-card fold">'), end = h.indexOf('</div><div class="L-basket">');
  const pos = at >= 0 && at < end ? at : end;
  return h.slice(0, pos) + pantryCard + h.slice(pos);
};

/* 4. Plan tab: header shows the person's own calories, fruit table back, recipes shown */
const _fxPlan = renderPlan;
renderPlan = function () {
  let h = _fxPlan();
  const p = plan();
  h = h.replace('<p class="small muted b">' + esc(planName(p)) + '</p>', '<p class="small muted b">' + esc(t('levelName', { k: fmt(target()) })) + '</p>');
  if (BUNDLE && BUNDLE.fruit && p.recipes.length) h = h.replace(/<\/div>$/, '<details class="card fold"><summary class="h3">' + esc(t('fruitPortions')) + UI.chev + '</summary><ul class="items">' + BUNDLE.fruit.map(x => '<li><span>' + esc(tr(x.fruit)) + '</span><span class="muted">' + esc(tr(x.serving)) + '</span></li>').join('') + '</ul></details></div>');
  return h;
};

/* 5. Water: the + button always adds a glass (at 10 of 10 it was taking one away) */
const _fxToday = renderToday;
renderToday = function () {
  const l = S.logs[today()] || {}, w = l.water || 0;
  let h = _fxToday().replace(/data-act="water" data-i="\d+"/, 'data-act="water" data-i="' + (w + 1) + '"');
  h = h.replace(/<button class="L-banner"/, fxFirstCard() + '<button class="L-banner"');
  if (fxIsFirst()) h = h.replace(/(<span class="L-bubble"><span>)[^<]*(<\/span>)/, '$1' + esc(V('Hi, I\'m ' + buddyName() + '! Let\'s grab your first win.', 'أهلاً، أنا ' + buddyName() + '! لنحقق أول إنجاز معاً.')) + '$2');
  return h;
};

/* 6. Yasmine's first minute (George: yes to Yasmine's sign-up in v3 and asking the name) */
// Rami, Dec 19: the first-win card stayed until tapped (still there on day 40). Now it shows on the first 3 days only,
// and never again once any meal or glass of water has been logged on any day.
function fxIsFirst() {
  if (store.get('fxFirstWin', false)) return false;
  if (S.settings.start && diffDays(S.settings.start, today()) > 2) return false;
  return !Object.values(S.logs || {}).some(l => l && (l.water || Object.keys(l.done || {}).some(k => l.done[k])));
}
function fxFirstCard() {
  if (!fxIsFirst()) return '';
  const m = dayModel(today()), nx = m.meals.find(x => !x.done); if (!nx) return '';
  const sn = slotName(nx.slot);
  if (ui.fxWater) return '<div class="L-card fx-first"><b class="block">' + esc(V('Then let\'s start with water. One glass?', 'إذن لنبدأ بالماء. كوب واحد؟')) + '</b><div class="L-btnrow"><button class="L-btn pri sm" data-act="fxDrank">' + esc(V('Drank it', 'شربته')) + '</button></div></div>';
  return '<div class="L-card fx-first"><b class="block">' + esc(V('Had your ' + sn.toLowerCase() + ' already? One tap and it counts.', 'هل تناولت ' + sn + '؟ لمسة واحدة وتُحسب.')) + '</b><div class="L-btnrow"><button class="L-btn pri sm" data-act="fxAte" data-slot="' + nx.slot + '">' + esc(V('Ate it', 'أكلتها')) + '</button><button class="L-btn sec sm" data-act="fxNotYet">' + esc(V('Not yet', 'ليس بعد')) + '</button></div></div>';
}
function fxWinSheet(water) {
  store.set('fxFirstWin', true);
  sheet('<div class="L-done center">' + buddySvg(BD, 110, { cheer: true, label: buddyName() }) + '<div class="h2">' + esc(water ? V('Glass one, done!', 'الكوب الأول، تمّ!') : V('First win, done!', 'أول إنجاز، تمّ!')) + '</div><p>' + esc(water ? V('Your body says thank you. ' + buddyName() + ' says it louder.', 'جسمك يقول شكراً. و' + buddyName() + ' يقولها بصوت أعلى.') : V(buddyName() + ' is doing a happy dance. A small one, but it means it.', buddyName() + ' يرقص من الفرح. رقصة صغيرة، لكنها من القلب.')) + '</p><span class="L-chip yel">' + esc(V('1 little win today', 'إنجاز صغير واحد اليوم')) + '</span><button class="L-btn pri" style="margin-top:14px" data-act="fxClose">' + esc(V('Nice', 'رائع')) + '</button></div>', 'L-sheet');
}
LOB.splice(1, 0, 'name');
const FX_Q = {
  name: [['What should we call you?', 'ماذا نناديك؟'], ['Your first name is enough.', 'الاسم الأول يكفي.']],
  body: [null, ['Only you see these. No judging here, we\'re a food app.', 'هذه الأرقام لك وحدك. لا أحكام هنا، نحن تطبيق طعام.']],
  age: [['Your age', 'عمرك'], ['No one else sees it. Not even the cake.', 'لا أحد يراه. ولا حتى الكعكة.']],
  formula: [['Which formula fits your body?', 'أي معادلة تناسب جسمك؟'], null],
  move: [['How active are you on a normal day?', 'ما مستوى نشاطك في يوم عادي؟'], ['Walking to the fridge counts. A little.', 'المشي إلى الثلاجة يُحسب. قليلاً.']],
  goal: [['What\'s your goal?', 'ما هدفك؟'], ['Habits first. The rest follows.', 'العادات أولاً، والباقي يلحق.']],
  pace: [['Which pace do you want?', 'أي وتيرة تناسبك؟'], ['Slow and steady wins. Every tortoise knows it.', 'البطء والثبات يفوزان. كل سلحفاة تعرف ذلك.']],
  checks: [['Do any of these apply to you?', 'هل ينطبق عليك أي مما يلي؟'], ['Private. Only used to shape your plan.', 'خاص، ويُستخدم فقط لبناء خطتك.']],
  care: [['Thank you for telling us', 'شكراً لمشاركتنا ذلك'], null],
  kitchens: [null, ['Pick as many as you like. Your favourites come first when you swap a meal.', 'اختيار ما يعجبك بلا حدود. المفضلة تظهر أولاً عند تبديل وجبة.']],
  plan: [null, ['Ready, set, eat!', 'جاهزون؟ لنأكل!']],
  buddy: [['Meet your food buddy', 'هذا رفيقك في الأكل'], ['It cheers every meal you log. Loudly.', 'يحتفل بكل وجبة تسجّلها. بحماس.']]
};
const FX_QSTEPS = ['name', 'body', 'age', 'formula', 'move', 'goal', 'pace', 'checks', 'kitchens'];
const _fxWelcome = renderWelcome;
renderWelcome = function () {
  _fxWelcome();
  const o = obD(), d = o.d, s = LOB[o.step], root = $('#root'); if (!root) return;
  const set = (sel, txt) => { const el = root.querySelector(sel); if (el && txt != null) el.textContent = txt; };
  const qs = FX_QSTEPS.filter(x => !(x === 'pace' && (d.goal !== 'lose' || d.w / Math.pow(d.h / 100, 2) < 18.5)));
  if (s === 'hello') {
    set('.L-tag', V('Food you love, habits that stick.', 'أكل تحبه، وعادات تدوم.'));
    const b = root.querySelector('[data-act="LobNext"]'); if (b) { b.textContent = V('Let\'s go', 'لنبدأ'); b.insertAdjacentHTML('beforebegin', '<p class="L-sub center">' + esc(V(qs.length + ' quick questions', qs.length + ' أسئلة سريعة')) + '</p>'); }
    return;
  }
  const Q = FX_Q[s];
  if (Q && Q[0]) set('.L-q', V(Q[0][0], Q[0][1]));
  if (Q && Q[1]) { if (!root.querySelector('.L-qsub')) { const q = root.querySelector('.L-q'); if (q) q.insertAdjacentHTML('afterend', '<p class="L-qsub"></p>'); } set('.L-qsub', V(Q[1][0], Q[1][1])); }
  const qi = qs.indexOf(s);
  if (qi >= 0) { const q = root.querySelector('.L-q'); if (q) q.insertAdjacentHTML('beforebegin', '<p class="L-sub b fx-count">' + esc(V((qi + 1) + ' of ' + qs.length, (qi + 1) + ' من ' + qs.length)) + '</p>'); }
  const next = root.querySelector('.L-obfoot [data-act="LobNext"]');
  if (next && qi >= 0 && s !== 'kitchens') next.textContent = V('Next', 'التالي');
  if (s === 'name') {
    const q = root.querySelector('.L-qsub') || root.querySelector('.L-q');
    q.insertAdjacentHTML('afterend', '<label class="field"><span class="sr">' + esc(V('Your name', 'اسمك')) + '</span><input class="inp" data-ob="name" id="fxName" maxlength="40" autocomplete="given-name" placeholder="' + esc(V('Your name', 'اسمك')) + '" value="' + esc(d.name || '') + '"></label>');
  }
  if (s === 'kitchens' && next) {
    const n = (S.settings.kitchens || []).length;
    if (!n) { next.disabled = true; next.textContent = V('Pick at least one kitchen', 'مطبخ واحد على الأقل'); } else next.textContent = V('Next, ' + n + ' picked', 'التالي، ' + n + ' مختارة');
  }
  if (s === 'plan') {
    const c = obCalc(d), hh = d.health || {}, bmi = d.w / Math.pow(d.h / 100, 2);
    const res = root.querySelector('.L-result .L-sub'); if (res) res.textContent = V('Built from your answers. Habits first, the scale follows.', 'مبنية على إجاباتك. العادات أولاً، والميزان يلحق.');
    root.querySelectorAll('.note.info').forEach(n => { n.textContent = V('We\'ll start gently. Please check this plan with your doctor.', 'سنبدأ بهدوء. يُفضّل مراجعة هذه الخطة مع الطبيب.'); });
    if (d.goal === 'lose' && c.goal === 'keep') {
      const why = hh.preg ? V('You told us you\'re pregnant or breastfeeding, so this plan keeps your weight steady for now.', 'بما أن الحمل أو الرضاعة ينطبقان عليك، هذه الخطة تحافظ على وزنك ثابتاً حالياً.') : hh.ed ? V('To keep things kind, this plan keeps your weight steady instead of losing.', 'لنبقى لطيفين معك، هذه الخطة تحافظ على وزنك ثابتاً بدل خسارته.') : bmi < 18.5 ? V('Your weight is already on the low side, so this plan keeps it steady.', 'وزنك منخفض أصلاً، لذلك هذه الخطة تحافظ عليه ثابتاً.') : '';
      if (why) { const r = root.querySelector('.L-result'); if (r) r.insertAdjacentHTML('afterend', '<p class="note info fx-why">' + esc(why) + '</p>'); }
    }
    if (next) next.textContent = V('Looks tasty', 'تبدو شهية');
  }
  if (s === 'adjust') { const n = root.querySelector('.note.info'); if (n) n.textContent = V('This is the lowest we go for your body. Let\'s keep meals full and steady.', 'هذا أقل ما ننزل إليه لجسمك. لنبقي الوجبات مشبعة وثابتة.'); }
  if (s === 'buddy') {
    const lab = root.querySelector('.field > span'); if (lab) lab.textContent = V('What\'s its name?', 'ما اسمه؟');
    const chips = root.querySelector('.L-chips'); if (chips && !chips.querySelector('[data-v="' + appName() + '"]')) chips.insertAdjacentHTML('afterbegin', '<button class="L-chip' + (d.buddy === appName() ? ' on' : '') + '" data-act="LbudName" data-v="' + esc(appName()) + '">' + esc(appName()) + '</button>');
    if (next) next.textContent = V('On to day one', 'إلى اليوم الأول');
  }
};
const _fxGo = lObGo;
lObGo = function (dir) {
  const o = obD(); if (dir > 0 && LOB[o.step] === 'kitchens' && !(S.settings.kitchens || []).length) { toast(V('Pick at least one kitchen', 'مطبخ واحد على الأقل')); return; }
  if (dir > 0 && LOB[o.step] === 'name') { const i = $('#fxName'); if (i) o.d.name = i.value.trim().slice(0, 40); }
  return _fxGo(dir);
};

/* 7. Free after day 15: only a daily calorie counter (George) */
const _fxInner = renderInner;
renderInner = function () {
  if (S.settings.onboarded && v3TrialOver() && store.get('fxPaySeen', false) && !ui.fxPay) { fxCounter(); return; }
  if (S.settings.onboarded && v3TrialOver()) store.set('fxPaySeen', true);
  _fxInner();
};
function fxCounter() {
  document.documentElement.lang = lang(); document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr'; document.body.classList.add('L');
  const l = lg(today()), ex = l.extras || [], eaten = ex.reduce((s, e) => s + (Number(e.k) || 0), 0), tg = target(), left = tg - eaten;
  const keep = ui.xOpen; ui.xOpen = true; let box = ''; try { box = lTodayExtras(); } finally { ui.xOpen = keep; }
  let h = '<main class="page L-today fx-counter"><header class="L-top"><div><span class="L-date">' + esc(pISO(today()).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' })) + '</span><h1>' + esc(V('Calorie counter', 'عدّاد السعرات')) + '</h1></div>' + langSwitch() + '</header>';
  h += '<div class="L-card center"><div class="L-kbig huge"><bdi>' + fmt(eaten) + '</bdi></div><b>' + esc(V('of ' + fmt(tg) + ' kcal today', 'من ' + fmt(tg) + ' سعرة اليوم')) + '</b><span class="L-wbar"><i style="width:' + Math.min(100, Math.round(eaten / tg * 100)) + '%"></i></span><span class="L-sub block">' + esc(left >= 0 ? V(fmt(left) + ' left', 'باقي ' + fmt(left)) : V(fmt(-left) + ' over', fmt(-left) + ' فوق الهدف')) + '</span></div>';
  if (!ex.length) h += '<p class="L-sub center">' + esc(V('Nothing logged yet. Your plate is a blank page.', 'لا شيء مسجّل بعد. الطبق صفحة بيضاء.')) + '</p>';
  h += box;
  h += '<button class="L-card L-soft" data-act="fxSeePlus"><b>' + esc(V('Want your plan, recipes and Move back?', 'تريد خطتك ووصفاتك والحركة من جديد؟')) + '</b><span class="small muted block">' + esc(V('See ' + plusName(), 'شاهد ' + plusName())) + '</span></button>';
  h += '<p class="tiny muted center v3prev">' + esc(V('Preview only.', 'معاينة فقط.')) + ' <button class="link inline" data-act="v3jump" data-v="1">' + esc(V('Back to day 1', 'العودة لليوم 1')) + '</button></p></main>';
  $('#root').innerHTML = h;
}
const _fxPay = renderPaywall;
renderPaywall = function () {
  _fxPay();
  const m = $('#root main'); if (!m) return;
  const p = m.querySelector('.v3prev'); const link = '<p class="center"><button class="L-link" data-act="fxFree">' + esc(V('Keep counting calories for free', 'تابع عدّ السعرات مجاناً')) + '</button></p>';
  if (p) p.insertAdjacentHTML('beforebegin', link); else m.insertAdjacentHTML('beforeend', link);
};

/* 8. Settings: Paid preview has no "After trial" jump */
const _fxSet = renderSettings;
renderSettings = function () {
  let h = _fxSet();
  if (V3.tier === 'paid') h = h.replace(/<button class="chip[^"]*" data-act="v3jump" data-v="15">[\s\S]*?<\/button>/, '');
  return h;
};

/* 9. Arabic: Western digits, شوكي بلس, plurals for moves and minutes */
const FX_AR_DIG = /[٠-٩]/g;
const FX_AR_PL = { 'حركة': ['حركتان', 'حركات'], 'دقيقة': ['دقيقتان', 'دقائق'], 'نجمة': ['نجمتان', 'نجوم'] };
const fxArPlural = s => s.replace(/(^|[^\d.,])(\d+) (حركة|دقيقة|نجمة)(?![\u0621-\u064A])/g, (m, pre, n, w) => { const k = Number(n); return k === 2 ? pre + FX_AR_PL[w][0] : k >= 3 && k <= 10 ? pre + n + ' ' + FX_AR_PL[w][1] : m; });
function fxArFix(el) {
  if (!el || lang() !== 'ar') return;
  const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  let n; while ((n = tw.nextNode())) { const v = n.nodeValue; if (!v) continue; const w = fxArPlural(v.replace(FX_AR_DIG, c => String(c.charCodeAt(0) - 0x0660)).replace(/Shawki Plus/g, plusName())); if (w !== v) n.nodeValue = w; }
  el.querySelectorAll('[aria-label],[placeholder]').forEach(a => ['aria-label', 'placeholder'].forEach(k => { const v = a.getAttribute(k); if (v && /[٠-٩]|Shawki Plus/.test(v)) a.setAttribute(k, v.replace(FX_AR_DIG, c => String(c.charCodeAt(0) - 0x0660)).replace(/Shawki Plus/g, plusName())); }));
}
const _fxRender = render;
render = function () { _fxRender(); fxArFix($('#root')); };
const _fxSheet = sheet;
sheet = function (html, cls) { const r = _fxSheet(html, cls); fxArFix($('.sheet-bg')); return r; };
const _fxToast = toast;
toast = function (msg) { return _fxToast(lang() === 'ar' ? fxArPlural(String(msg).replace(FX_AR_DIG, c => String(c.charCodeAt(0) - 0x0660)).replace(/Shawki Plus/g, plusName())) : msg); };
// Arabic recipe time
I18N.ar.recipe = I18N.ar.recipe || 'الوصفة';

/* 10. "estimate" notes: Hala's plans are measured, so no estimate wording */
['estMeal', 'adjustedNote', 'scaledNote', 'calPendEst', 'partEstNote', 'estShare'].forEach(k => { I18N.en[k] = ''; I18N.ar[k] = ''; });
I18N.en.calDietPart = I18N.en.calDiet || 'your plan'; I18N.ar.calDietPart = I18N.ar.calDiet || 'خطتك';
I18N.en.calPendPart = I18N.en.calPendDiet; I18N.ar.calPendPart = I18N.ar.calPendDiet;

/* empty states (Yasmine) */
const _fxRes = foodResults;
foodResults = function () { const h = _fxRes(); return h && h.indexOf('data-act="addFood"') < 0 ? '<p class="L-sub">' + esc(V('We couldn\'t find that one. Another name, maybe?', 'لم نجد هذا الطبق. ربما باسم آخر؟')) + '</p>' + h : h; };

/* styles */
(function () {
  const st = document.createElement('style');
  st.textContent = '.L-gro.has-bar{padding-bottom:200px}.fx-days{flex-wrap:wrap;gap:6px}.fx-days button{flex:0 0 auto;min-width:44px}.fx-pantry .L-chip{display:inline-flex;align-items:center;gap:4px}.fx-pantry .L-chip.on{background:#DDF6D4}.fx-first .L-btnrow{margin-top:10px}.fx-count{margin:0 0 4px}.fx-counter .L-kbig{margin-top:6px}';
  document.head.appendChild(st);
})();

/* actions */
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  switch (a) {
    case 'kitchen': if (S.settings.onboarded) setTimeout(render, 0); break;
    case 'fxPantry': {
      const P = FX_PANTRY.find(x => x[0] === v); if (!P) break;
      const { g } = groState(), name = V(P[1], P[2]), i = (g.extra || []).findIndex(x => [P[1].toLowerCase(), P[2]].includes(String(x.name).toLowerCase()));
      if (i >= 0) g.extra.splice(i, 1); else { g.extra.push({ id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name }); toast(V(name + ' added to your list', 'أُضيف ' + name + ' إلى قائمتك')); }
      save('gro'); render(); break;
    }
    case 'fxAte': { const slot = b.dataset.slot; toggleMeal(slot); setTimeout(() => fxWinSheet(false), 30); break; }
    case 'fxNotYet': ui.fxWater = true; render(); break;
    case 'fxDrank': { const l = lg(today()); l.water = (l.water || 0) + 1; save('logs'); render(); setTimeout(() => fxWinSheet(true), 30); break; }
    case 'fxClose': store.set('fxFirstWin', true); closeSheet(); render(); break;
    case 'fxFree': ui.fxPay = false; store.set('fxPaySeen', true); render(); window.scrollTo(0, 0); break;
    case 'fxSeePlus': ui.fxPay = true; render(); window.scrollTo(0, 0); break;
    case 'v3jump': case 'v3pay': store.set('fxPaySeen', false); ui.fxPay = false; break;
  }
}, true);
Object.assign(window.__fy, { render: () => render(), ui, resolve: (a, b, c, d) => resolve(a, b, c, d), mealsFor: (a, b) => mealsFor(a, b), groItems: () => groItems(), candsFor: (a, b, c) => candsFor(a, b, c), plan: () => plan(), target: () => target(), go: x => go(x) });
