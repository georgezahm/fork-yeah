/* ================= Shawki v3 =================
   Built on top of app.js (later declarations win). Sources: Karim's build list, Lina's Citrus design page,
   Hala's rules Doc, Tarek's no-equipment Move plan, Omar's Free/Paid split.
   Tier: window.SHAWKI_TIER = 'free' (2-week trial, everything open, then a paywall) or 'paid' (Shawki Plus).
   New saved data (all additive, old data keeps working):
     settings.joined (date), settings.sex, settings.age, settings.act, settings.goal, settings.pace, settings.health {preg,diab,organ,wls,ed,meds},
     settings.rhythm ('classic'|'12'|'14'|'16'), settings.win ('HH:MM' window start), settings.quiet (Move without jumps),
     store 'v3shift' (preview-only day jumper). */
const V3 = { tier: window.SHAWKI_TIER === 'free' ? 'free' : 'paid', trial: 14 };
const V = (en, ar) => (lang() === 'ar' ? ar : en);
const UNLOCK = { today: 1, plan: 1, groceries: 3, move: 5, progress: 10 };
function v3Joined() { return S.settings.joined || S.settings.start || today(); }
function v3Day() { return Math.max(1, diffDays(v3Joined(), today()) + 1 + (Number(store.get('v3shift', 0)) || 0)); }
const v3Locked = tab => (UNLOCK[tab] || 1) > v3Day();
const v3TrialOver = () => V3.tier === 'free' && v3Day() > V3.trial;

/* ---------- garden off (George: no garden for now) ---------- */
gardenHTML = function () { return ''; };
meadowHTML = function () { return ''; };
treeCard = function () { return ''; };

/* ---------- stars: +1 per logged meal and per Move win ---------- */
function v3Stars() {
  let n = 0;
  for (const d in S.logs) { if (d > today()) continue; const l = S.logs[d] || {}; n += Object.values(l.done || {}).filter(Boolean).length + (l.moves || []).length; }
  return n;
}
bloomCount = function () { return v3Stars(); };
[[2, 5], [3, 15], [4, 30], [5, 60], [6, 100]].forEach(([i, n]) => { HATS[i][2] = n; });
[[1, 5], [2, 15], [3, 30], [4, 60]].forEach(([i, n]) => { LEVELS[i][0] = n; });
const nextHat = () => HATS.find(h => h[2] > v3Stars());

celebrateMeal = function (m, slot) {
  const n = v3Stars(), nh = nextHat();
  pop('buddy', V(slotName(slot) + ' done! +1 star', 'تم ' + slotName(slot) + '! +نجمة'),
    V(n + ' stars', n + ' نجمة') + (nh ? ' · ' + V((nh[2] - n) + ' more and ' + buddyName() + ' gets a new hat', (nh[2] - n) + ' وتحصل ' + buddyName() + ' على قبعة جديدة') : ''), '#FFD21F',
    slot ? () => { const l = lg(today()); if (l.done[slot]) { l.done[slot] = false; save('logs'); render(); toast(t('undone', { m: slotName(slot) })); } } : null);
};

/* ---------- Today pieces ---------- */
function v3Chips() {
  const d = v3Day();
  const tier = V3.tier === 'free'
    ? '<span class="v3chip trial">' + esc(V('Free trial · day ' + Math.min(d, V3.trial) + ' of ' + V3.trial, 'تجربة مجانية · يوم ' + Math.min(d, V3.trial) + ' من ' + V3.trial)) + '</span>'
    : '<span class="v3chip plus">' + esc(V('Shawki Plus', 'Shawki Plus')) + '</span>';
  return '<span class="v3chip days">' + esc(V(d + (d === 1 ? ' day' : ' days') + ' with Shawki', d + ' ' + (d === 1 ? 'يوم' : 'أيام') + ' مع شوكي')) + '</span>' + tier;
}
function v3Pill(m) {
  const eaten = Math.round(m.eaten), tg = target(), left = tg - eaten;
  const msg = left > tg * 0.5 ? V('lots of room left', 'باقي الكثير') : left > 0 ? V(fmt(left) + ' left', 'باقي ' + fmt(left)) : V('all in for today', 'اكتمل اليوم');
  let h = '<div class="v3pill-row"><span class="v3pill"><bdi>' + esc(fmt(eaten) + ' / ' + fmt(tg) + ' ' + t('kcal')) + '</bdi> · ' + esc(msg) + '</span></div>';
  const rb = v3RhythmBanner(); if (rb) h += rb;
  if (V3.tier === 'free' && v3Day() >= V3.trial - 2 && !v3TrialOver()) h += '<button class="card v3soft" data-act="v3pay"><b>' + esc(V('Your free trial ends in ' + (V3.trial - v3Day() + 1) + ' days', 'تنتهي تجربتك المجانية بعد ' + (V3.trial - v3Day() + 1) + ' أيام')) + '</b><span class="small muted block">' + esc(V('Keep your plan, meals and buddy with Shawki Plus.', 'احتفظ بخطتك ووجباتك ورفيقك مع Shawki Plus.')) + '</span></button>';
  return h;
}
function v3TodayMid(m, l) {
  let h = '';
  const n = v3Stars(), nh = nextHat();
  h += '<div class="v3stars"><span class="v3star" aria-hidden="true">★</span><span class="flex1 small"><b>' + esc(V(n + ' stars', n + ' نجمة')) + '</b> · ' + esc(nh ? V((nh[2] - n) + ' more for a new hat', (nh[2] - n) + ' للقبعة الجديدة') : V('every hat unlocked', 'كل القبعات مفتوحة')) + '</span><button class="link inline" data-act="buddy">' + esc(V('Dress up', 'لبّسه')) + '</button></div>';
  if (!v3Locked('move')) {
    const mn = movedMin(l);
    h += '<button class="card mv-row v3mv" data-act="tab" data-v="move"><span class="flex1"><span class="tiny b muted block">' + esc(V('Move', 'حركة')) + '</span><span class="b block">' + esc(mn ? V(mn + ' min moved today, nice', mn + ' دقيقة حركة اليوم، رائع') : V('Quick 7 is ready when you are', 'تمرين ٧ دقائق جاهز متى ما أردت')) + '</span></span>' + UI.chev + '</button>';
  }
  const next = UNLOCK_LIST().find(u => u.day > v3Day());
  if (next) h += '<p class="v3next small muted">' + esc(V('Opens on day ' + next.day + ': ', 'يفتح في اليوم ' + next.day + ': ') + next.name) + '</p>';
  return h;
}
const UNLOCK_LIST = () => [{ day: 3, name: V('your grocery list', 'قائمة المشتريات') }, { day: 5, name: V('Move workouts', 'تمارين الحركة') }, { day: 10, name: V('your progress', 'تقدّمك') }];
function v3LogOther() {
  return '<button class="link-row v3other" data-act="v3other">' + UI.plus + esc(V('Log other food', 'سجّل أكل آخر')) + '</button>';
}

/* ---------- navigation, unlocks, paywall ---------- */
renderInner = function () {
  document.documentElement.lang = lang();
  document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  if (!S.settings.onboarded) { renderWelcome(); return; }
  if (v3TrialOver()) { renderPaywall(); return; }
  const y = window.scrollY;
  let body;
  if (ui.tab !== 'setup' && v3Locked(ui.tab)) body = v3Gift(ui.tab);
  else body = noPlan() && ['today', 'plan', 'groceries'].includes(ui.tab) ? renderNoPlan() : ui.tab === 'today' ? renderToday() : ui.tab === 'plan' ? renderPlan() : ui.tab === 'groceries' ? renderGroceries() : ui.tab === 'progress' ? renderProgress() : ui.tab === 'move' ? renderMove() : renderSettings();
  $('#root').innerHTML = '<div class="app">' + body + '</div><nav class="nav" aria-label="' + esc(t('mainMenu')) + '"><div>' + TABS.map(([id, k, ic]) => '<button data-act="tab" data-v="' + id + '" ' + (ui.tab === id ? 'aria-current="page"' : '') + (v3Locked(id) ? ' class="v3lock"' : '') + '>' + UI[ic] + '<span>' + esc(t(k)) + '</span>' + (v3Locked(id) ? '<i class="v3gift" aria-label="' + esc(V('opens on day ' + UNLOCK[id], 'يفتح في اليوم ' + UNLOCK[id])) + '"></i>' : '') + '</button>').join('') + '</div></nav>';
  if (ui.tab === 'progress' && !v3Locked('progress')) drawWeight();
  window.scrollTo(0, y);
};
function v3Gift(tab) {
  const d = UNLOCK[tab], name = { groceries: V('Your grocery list', 'قائمة مشترياتك'), move: V('Move', 'الحركة'), progress: V('Your progress', 'تقدّمك') }[tab] || '';
  const why = { groceries: V('First, get to know your meals. Your list builds itself from them.', 'أولاً تعرّف على وجباتك. القائمة تُبنى منها تلقائياً.'), move: V('Food first. Short, no-equipment workouts join you on day 5.', 'الأكل أولاً. التمارين القصيرة بدون أدوات تنضم إليك في اليوم الخامس.'), progress: V('Give it a few days. Your first trend shows on day 10.', 'أعطه بضعة أيام. يظهر أول اتجاه في اليوم العاشر.') }[tab] || '';
  return '<div class="page v3giftpage center"><div class="v3giftbox" aria-hidden="true">🎁</div><h1>' + esc(name) + '</h1><p class="h3">' + esc(V('Opens on day ' + d, 'يفتح في اليوم ' + d)) + '</p><p class="muted">' + esc(why) + '</p>' +
    '<div class="bubble">' + buddySvg(BD, 64, {}) + '<span class="small">' + esc(V('One thing at a time. You are on day ' + v3Day() + '.', 'خطوة بخطوة. أنت في اليوم ' + v3Day() + '.')) + '</span></div>' +
    '<button class="btn sec" data-act="tab" data-v="today">' + esc(V('Back to today', 'العودة لليوم')) + '</button>' +
    '<p class="tiny muted v3prev">' + esc(V('Preview only:', 'للمعاينة فقط:')) + ' <button class="link inline" data-act="v3jump" data-v="' + d + '">' + esc(V('jump to day ' + d, 'انتقل لليوم ' + d)) + '</button></p></div>';
}
const V3_PRICES = [[3, 29.99, ''], [6, 49.99, 'pick'], [12, 74.99, '']];
function renderPaywall() {
  const sel = ui.v3plan || 6;
  $('#root').innerHTML = '<main class="page v3pay">' +
    '<div class="center">' + buddySvg(BD, 120, { cheer: true, label: buddyName() }) + '</div>' +
    '<h1 class="center">' + esc(V('Your 2 free weeks are done', 'انتهى أسبوعاك المجانيان')) + '</h1>' +
    '<p class="center muted">' + esc(V(v3Stars() + ' stars so far. Keep going with Shawki Plus: your plan, your meals, Move and ' + buddyName() + ', all in one place.', v3Stars() + ' نجمة حتى الآن. كمّل مع Shawki Plus: خطتك ووجباتك والحركة و' + buddyName() + ' في مكان واحد.')) + '</p>' +
    '<div class="stack">' + V3_PRICES.map(([mo, p, tag]) => '<button class="card v3price' + (sel === mo ? ' on' : '') + '" data-act="v3plan" data-v="' + mo + '" aria-pressed="' + (sel === mo) + '"><span class="flex1"><b class="block">' + esc(V(mo + ' months', mo + ' أشهر')) + '</b><span class="small muted">' + esc(V('$' + (p / mo).toFixed(2) + ' a month', '$' + (p / mo).toFixed(2) + ' شهرياً')) + '</span></span>' + (tag ? '<span class="v3chip plus">' + esc(V('Most picked', 'الأكثر اختياراً')) + '</span>' : '') + '<b>$' + p.toFixed(2) + '</b></button>').join('') + '</div>' +
    '<button class="btn pri block" data-act="v3buy" style="margin-top:14px">' + esc(V('Start Shawki Plus', 'ابدأ Shawki Plus')) + '</button>' +
    '<p class="tiny muted center">' + esc(V('No ads, ever. Cancel any time.', 'بدون إعلانات أبداً. ألغِ متى شئت.')) + '</p>' +
    '<p class="tiny muted center v3prev">' + esc(V('Preview only, no payments.', 'معاينة فقط، بدون دفع.')) + ' <button class="link inline" data-act="v3jump" data-v="1">' + esc(V('Back to day 1', 'العودة لليوم ١')) + '</button></p></main>';
}

/* ---------- onboarding: one question per screen ---------- */
const OB_STEPS = 9;
function obD() { return ui.ob || (ui.ob = { step: 0, d: { name: S.settings.name || '', sex: 'f', h: 165, w: 75, age: 38, act: 1, goal: 'lose', pace: 'steady', health: {}, kit: (S.settings.kitchens || []).slice(), buddy: BD.name || '', adj: 0 } }); }
function obCalc(d) {
  const bmr = 10 * d.w + 6.25 * d.h - 5 * d.age + (d.sex === 'm' ? 5 : -161);
  const tdee = bmr * [1.2, 1.375, 1.55, 1.725][d.act];
  const hh = d.health || {};
  let goal = d.goal; const bmi = d.w / Math.pow(d.h / 100, 2);
  if (goal === 'lose' && (bmi < 18.5 || hh.preg || hh.ed)) goal = 'keep';
  let k = tdee;
  if (goal === 'lose') {
    const pace = d.age >= 65 ? 'gentle' : d.pace === 'faster' && d.w < 75 ? 'steady' : d.pace;
    const cut = Math.min(tdee * 0.25, { gentle: 0.25, steady: 0.5, faster: 0.75 }[pace] * 7700 / 7);
    k = tdee - cut;
  } else if (goal === 'gain') k = tdee + 300;
  k = Math.max(k, 1200, goal === 'lose' ? bmr : 0);
  k = Math.min(MAX_KCAL, Math.round(k / 100) * 100);
  return { k: Math.min(MAX_KCAL, Math.max(MIN_KCAL, k + (d.adj || 0))), base: k, bmr: Math.round(bmr), tdee: Math.round(tdee), goal, bmi };
}
renderWelcome = function () {
  const o = obD(), d = o.d, s = o.step;
  const seg = '<div class="v3seg" role="progressbar" aria-valuemin="1" aria-valuemax="' + OB_STEPS + '" aria-valuenow="' + (s + 1) + '">' + Array.from({ length: OB_STEPS }, (_, i) => '<i' + (i <= s ? ' class="on"' : '') + '></i>').join('') + '</div>';
  const top = '<div class="row between">' + (s ? '<button class="iconbtn" data-act="obBack" aria-label="' + esc(V('Back', 'رجوع')) + '">' + UI.chev + '</button>' : '<div class="row">' + UI.logo + '<span class="wm">Shawki</span></div>') + langSwitch() + '</div>' + seg;
  const opt = (k, v, label, sub) => '<button type="button" class="card v3opt' + (String(d[k]) === String(v) ? ' on' : '') + '" data-act="obSet" data-k="' + k + '" data-v="' + v + '" aria-pressed="' + (String(d[k]) === String(v)) + '"><b class="block">' + esc(label) + '</b>' + (sub ? '<span class="small muted">' + esc(sub) + '</span>' : '') + '</button>';
  const num = (k, label, min, max, unit) => '<label class="field"><span>' + esc(label) + '</span><span class="row"><input class="inp" type="number" inputmode="numeric" data-ob="' + k + '" min="' + min + '" max="' + max + '" value="' + esc(d[k]) + '"><span class="b muted">' + unit + '</span></span></label>';
  let q = '', body = '', go = V('Next', 'التالي');
  if (s === 0) {
    q = V('Hi! I\'m Shawki. What should I call you?', 'أهلاً! أنا شوكي. شو اسمك؟');
    body = '<div class="center welcome-bud">' + buddySvg(BD, 130, { cheer: true, label: 'Shawki' }) + '</div><label class="field"><span>' + esc(V('Your first name', 'اسمك الأول')) + '</span><input class="inp" data-ob="name" autocomplete="given-name" maxlength="40" value="' + esc(d.name) + '"></label>';
    go = V('Let\'s build your plan', 'يلا نبني خطتك');
  } else if (s === 1) {
    q = V('A few numbers for your plan', 'بعض الأرقام لخطتك');
    body = '<div class="field"><span>' + esc(V('For the maths, your body is', 'للحساب، جسمك')) + '</span><div class="grid2">' + opt('sex', 'f', V('Female', 'أنثى')) + opt('sex', 'm', V('Male', 'ذكر')) + '</div></div>' + num('h', V('Height', 'الطول'), 120, 230, 'cm') + num('w', V('Weight', 'الوزن'), 35, 300, 'kg');
  } else if (s === 2) {
    q = V('How old are you?', 'كم عمرك؟');
    let opts = ''; for (let a = 18; a <= 99; a++) opts += '<option value="' + a + '"' + (a === Number(d.age) ? ' selected' : '') + '>' + a + '</option>';
    body = '<label class="field"><span class="sr">' + esc(V('Age', 'العمر')) + '</span><select class="inp v3age" data-ob="age" size="5">' + opts + '</select></label>';
  } else if (s === 3) {
    q = V('How active is a normal day?', 'كم أنت نشيط في يوم عادي؟');
    body = '<div class="stack">' + opt('act', 0, V('Mostly sitting', 'جالس معظم الوقت'), V('Desk, car, sofa', 'مكتب، سيارة، كنبة')) + opt('act', 1, V('A bit active', 'نشيط قليلاً'), V('Some walking most days', 'بعض المشي معظم الأيام')) + opt('act', 2, V('Active', 'نشيط'), V('On my feet, or exercise 3 to 5 days', 'واقف كثيراً أو تمارين ٣-٥ أيام')) + opt('act', 3, V('Very active', 'نشيط جداً'), V('Hard training or physical work', 'تمارين قوية أو عمل بدني')) + '</div>';
  } else if (s === 4) {
    q = V('What would you like?', 'شو هدفك؟');
    const bmi = d.w / Math.pow(d.h / 100, 2);
    body = '<div class="stack">' + (bmi >= 18.5 ? opt('goal', 'lose', V('Lose weight', 'خسارة الوزن')) : '') + opt('goal', 'keep', V('Eat better, keep my weight', 'أكل أفضل مع الحفاظ على وزني')) + opt('goal', 'gain', V('Gain a little', 'زيادة بسيطة')) + '</div>';
    if (d.goal === 'lose' && bmi >= 18.5) body += '<div class="field" style="margin-top:14px"><span>' + esc(V('Pace', 'السرعة')) + '</span><div class="stack">' + opt('pace', 'gentle', V('Gentle', 'هادئة'), V('About ¼ kg a week', 'حوالي ربع كيلو أسبوعياً')) + (d.age < 65 ? opt('pace', 'steady', V('Steady', 'ثابتة'), V('About ½ kg a week', 'حوالي نصف كيلو أسبوعياً')) : '') + (d.age < 65 && d.w >= 75 ? opt('pace', 'faster', V('Faster', 'أسرع'), V('About ¾ kg a week', 'حوالي ثلاثة أرباع كيلو أسبوعياً')) : '') + '</div></div>';
  } else if (s === 5) {
    q = V('Quick checks, so your plan stays kind to you', 'فحوصات سريعة لتكون خطتك لطيفة معك');
    const H = [['preg', V('Pregnant or breastfeeding', 'حامل أو مرضعة')], ['diab', V('Diabetes', 'سكري')], ['organ', V('Kidney, liver or heart condition', 'مشكلة في الكلى أو الكبد أو القلب')], ['wls', V('Had weight-loss surgery', 'أجريت عملية لإنقاص الوزن')], ['ed', V('An eating disorder, now or before', 'اضطراب في الأكل، حالياً أو سابقاً')], ['meds', V('Take medicine that affects appetite or sugar', 'أدوية تؤثر على الشهية أو السكر')]];
    body = '<p class="small muted">' + esc(V('Tick any that fit. You can skip this.', 'اختر ما ينطبق. يمكنك التخطي.')) + '</p><div class="stack">' + H.map(([k, l]) => '<button type="button" class="card v3opt' + (d.health[k] ? ' on' : '') + '" data-act="obHealth" data-v="' + k + '" aria-pressed="' + !!d.health[k] + '"><b>' + esc(l) + '</b></button>').join('') + '</div>';
  } else if (s === 6) {
    if (Object.values(d.health).some(Boolean)) {
      q = V('Thank you for telling us', 'شكراً لأنك أخبرتنا');
      body = '<div class="center">' + buddySvg(BD, 90, {}) + '</div><p>' + esc(d.health.ed ? V('Your plan shows calories as usual, with weigh-ins off and no streak pressure. You can change this in Settings.', 'خطتك تعرض السعرات كالمعتاد، مع إيقاف تسجيل الوزن وبدون ضغط على الاستمرارية. يمكنك تغيير ذلك من الإعدادات.') : V('We\'ll keep your plan gentle. Please check it with your doctor, who knows you best.', 'سنبقي خطتك هادئة. راجعها مع طبيبك فهو يعرفك أكثر.')) + '</p>';
    } else { o.step = 7; return renderWelcome(); }
  } else if (s === 7) {
    q = V('Which kitchens do you love?', 'أي مطابخ تحب؟');
    body = kitchenPicker() + '<p class="tiny muted b">' + esc(V('Pick a few. Every kitchen stays in the swaps.', 'اختر بعضها. كل المطابخ تبقى في التبديلات.')) + '</p>';
  } else if (s === 8) {
    const c = obCalc(d);
    q = V('Your plan is ready', 'خطتك جاهزة');
    body = '<div class="card center v3result"><div class="v3big"><bdi>' + fmt(c.k) + '</bdi></div><div class="b">' + esc(V('calories a day', 'سعرة حرارية يومياً')) + '</div><p class="small muted">' + esc(c.goal === 'lose' ? V('A steady, kind pace. Never below what your body needs at rest.', 'وتيرة ثابتة ولطيفة. لا تنزل أبداً عن حاجة جسمك وقت الراحة.') : c.goal === 'gain' ? V('A small, steady gain.', 'زيادة بسيطة وثابتة.') : V('Enough to keep your weight steady.', 'ما يكفي للحفاظ على وزنك.')) + '</p>' +
      '<div class="stepper" style="justify-content:center"><button class="btn sec sq" data-act="obAdj" data-v="-100" aria-label="' + esc(V('100 less', '١٠٠ أقل')) + '">−</button><span class="b">' + esc(V('Adjust', 'تعديل')) + '</span><button class="btn sec sq" data-act="obAdj" data-v="100" aria-label="' + esc(V('100 more', '١٠٠ أكثر')) + '">+</button></div></div>' +
      '<label class="field"><span>' + esc(V('Name your buddy (optional)', 'سمِّ رفيقك (اختياري)')) + '</span><input class="inp" data-ob="buddy" maxlength="20" placeholder="Shawki" value="' + esc(d.buddy) + '"></label>' +
      '<p class="note info">' + esc(t('healthNote')) + '</p>';
    go = V('Start my day', 'ابدأ يومي');
  }
  $('#root').innerHTML = '<main class="welcome v3ob">' + top + '<h1 class="v3q">' + esc(q) + '</h1>' + body + '<button class="btn pri block" data-act="obNext" style="margin-top:16px">' + esc(go) + '</button>' + (!storageOK ? '<p class="note bad">' + esc(t('storageOff')) + '</p>' : '') + '</main>';
};
function obFinish() {
  const d = obD().d, st = S.settings, c = obCalc(d);
  Object.assign(st, { name: d.name.trim().slice(0, 40), sex: d.sex, height: d.h, age: d.age, act: d.act, goal: c.goal, pace: d.pace, health: Object.assign({}, d.health), target: c.k, start: today(), joined: today(), onboarded: true, activePlan: null, rhythm: 'classic' });
  if (d.health.ed) st.noWeigh = true;
  S.weights = S.weights.filter(w => w.d !== today()); S.weights.push({ d: today(), kg: Math.round(d.w * 10) / 10 });
  if (d.buddy.trim()) { BD.name = d.buddy.trim().slice(0, 20); saveBuddy(); }
  store.set('v3shift', 0); ui.ob = null; ui.tab = 'today';
  save('settings', 'weights'); render();
}

/* ---------- meal rhythm (Hala, items 18-22), Settings only ---------- */
const RHYTHMS = { classic: { drop: [], len: 0 }, 12: { drop: ['snack1'], len: 12 }, 14: { drop: ['snack1'], len: 10 }, 16: { drop: ['breakfast', 'snack1'], len: 8 } };
function rhythmAllowed() {
  const h = S.settings.health || {};
  if (h.preg || h.diab || h.wls || h.ed) return ['classic'];
  if (h.organ || h.meds || (S.settings.age || 0) >= 65) return ['classic', '12'];
  return ['classic', '12', '14', '16'];
}
const curRhythm = () => { const r = String(S.settings.rhythm || 'classic'); return rhythmAllowed().includes(r) ? r : 'classic'; };
function v3Rhythm(list) {
  const r = curRhythm(); if (r === 'classic' || list.length < 4) return list;
  const R = RHYTHMS[r], total = list.reduce((s, x) => s + x.k, 0), tg = total;
  let kept = list.filter(x => !R.drop.includes(x.slot));
  if (kept.length < 3) kept = list.slice(-3);
  const keptK = kept.reduce((s, x) => s + x.k, 0) || 1;
  const cap = Math.min(tg * 0.4, 900), snacks = kept.filter(x => /^snack/.test(x.slot));
  let ks = kept.map(x => x.k * tg / keptK), over = 0;
  ks = ks.map((k, i) => { if (!/^snack/.test(kept[i].slot) && k > cap) { over += k - cap; return cap; } return k; });
  if (over && snacks.length) ks = ks.map((k, i) => /^snack/.test(kept[i].slot) ? k + over / snacks.length : k);
  ks = ks.map(k => Math.round(k / 10) * 10);
  const diff = tg - ks.reduce((a, b) => a + b, 0); if (diff) { const big = ks.indexOf(Math.max(...ks)); ks[big] += diff; }
  const [hh, mm] = String(S.settings.win || '12:00').split(':').map(Number), startM = hh * 60 + (mm || 0), span = R.len * 60 - 30;
  return kept.map((x, i) => Object.assign({}, x, { k: ks[i], rf: x.k ? ks[i] / x.k : 1, time: (() => { const tm = startM + Math.round(span * (kept.length === 1 ? 0 : i / (kept.length - 1))); return String(Math.floor(tm / 60) % 24).padStart(2, '0') + ':' + String(tm % 60).padStart(2, '0'); })() }));
}
function v3RhythmBanner() {
  const r = curRhythm(); if (r === 'classic') return '';
  const [hh, mm] = String(S.settings.win || '12:00').split(':').map(Number), end = (hh + RHYTHMS[r].len) % 24, endS = String(end).padStart(2, '0') + ':' + String(mm || 0).padStart(2, '0'), now = new Date().getHours() * 60 + new Date().getMinutes(), s0 = hh * 60 + (mm || 0);
  const inWin = s0 <= now && now < s0 + RHYTHMS[r].len * 60;
  return '<p class="v3rb small">' + esc(inWin ? V('Eating window open until ' + fmtTime(endS), 'نافذة الأكل مفتوحة حتى ' + fmtTime(endS)) : V('Your window opens at ' + fmtTime(S.settings.win || '12:00') + '. Water, tea and black coffee are fine.', 'تفتح نافذتك الساعة ' + fmtTime(S.settings.win || '12:00') + '. الماء والشاي والقهوة السادة مسموحة.')) + ' <button class="link inline" data-act="v3unwell">' + esc(V('Not feeling well?', 'لست بخير؟')) + '</button></p>';
}
function rhythmLabel(r) { return { classic: V('Classic', 'كلاسيكي'), 12: '12:12', 14: '14:10', 16: '16:8' }[r]; }
function rhythmSub(r) { return { classic: V('3 meals and 2 snacks', '٣ وجبات ووجبتان خفيفتان'), 12: V('12-hour eating window, 4 eating moments', 'نافذة أكل ١٢ ساعة، ٤ مرات أكل'), 14: V('10-hour window, 4 eating moments', 'نافذة ١٠ ساعات، ٤ مرات أكل'), 16: V('8-hour window: 2 meals and a snack', 'نافذة ٨ ساعات: وجبتان ووجبة خفيفة') }[r]; }
function openRhythm() {
  const al = rhythmAllowed(), cur = curRhythm();
  let h = '<div class="h2">' + esc(V('My meal rhythm', 'إيقاع وجباتي')) + '</div><p class="small muted b">' + esc(V('Your calories stay the same. They just move to the meals you keep.', 'سعراتك تبقى نفسها، فقط تنتقل للوجبات التي تبقيها.')) + '</p><div class="stack">';
  ['classic', '12', '14', '16'].forEach(r => { h += '<button class="card v3opt' + (cur === r ? ' on' : '') + '" data-act="v3rhythm" data-v="' + r + '"' + (al.includes(r) ? '' : ' disabled aria-disabled="true"') + ' aria-pressed="' + (cur === r) + '"><b class="block">' + esc(rhythmLabel(r)) + '</b><span class="small muted">' + esc(rhythmSub(r)) + '</span></button>'; });
  h += '</div>';
  if (al.length === 1) h += '<p class="note info">' + esc(V('Fasting is off the menu for now, because of the health answers you gave. Your meals stay as they are.', 'الصيام غير متاح حالياً بسبب إجاباتك الصحية. وجباتك تبقى كما هي.')) + '</p>';
  else if (al.length === 2) h += '<p class="note info">' + esc(V('Let\'s start gently: 12:12 is the one for you right now.', 'لنبدأ بهدوء: ١٢:١٢ هو المناسب لك الآن.')) + '</p>';
  if (cur !== 'classic') h += '<label class="field"><span>' + esc(V('Window starts at', 'تبدأ النافذة الساعة')) + '</span><select class="inp" id="v3win">' + ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00'].map(x => '<option' + ((S.settings.win || '12:00') === x ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></label>';
  h += '<p class="tiny muted">' + esc(V('No rewards for hours fasted. Stars come from meals and moving.', 'لا مكافآت على ساعات الصيام. النجوم من الوجبات والحركة.')) + '</p><button class="btn sec block" data-act="closeSheet">' + esc(t('close')) + '</button>';
  sheet(h);
}
function rhythmNote(r) {
  sheet('<div class="h2">' + esc(V('Before you switch', 'قبل التغيير')) + '</div><div class="center">' + buddySvg(BD, 70, {}) + '</div><p>' + esc(V('Eating in a window suits many people, but not everyone. If you have a health condition, take medicine, or feel dizzy or unwell, check with your doctor first and go back to Classic any time.', 'الأكل ضمن نافذة يناسب كثيرين لكن ليس الجميع. إذا عندك حالة صحية أو تأخذ أدوية أو تشعر بدوخة أو تعب، استشر طبيبك أولاً وارجع للكلاسيكي متى شئت.')) + '</p>' +
    '<button class="btn pri block" data-act="v3rhythmOk" data-v="' + r + '">' + esc(V('Switch to ' + rhythmLabel(r), 'غيّر إلى ' + rhythmLabel(r))) + '</button><button class="btn sec block" data-act="v3rhythm" data-v="classic" style="margin-top:8px">' + esc(V('Not now', 'ليس الآن')) + '</button>');
}

/* ---------- Settings: My plan on top, rhythm, preview tools ---------- */
const _v3Settings = renderSettings;
renderSettings = function () {
  const st = S.settings, tg = target();
  let top = '<div class="card v3plancard" style="margin-top:14px"><span class="small muted b block">' + esc(V('My plan', 'خطتي')) + '</span><div class="v3big"><bdi>' + fmt(tg) + '</bdi> <span class="h3">' + esc(t('kcal')) + '</span></div><span class="small muted">' + esc(st.goal === 'lose' ? V('Losing at a ' + ({ gentle: 'gentle', steady: 'steady', faster: 'faster' }[st.pace] || 'steady') + ' pace', 'خسارة بوتيرة ' + ({ gentle: 'هادئة', steady: 'ثابتة', faster: 'أسرع' }[st.pace] || 'ثابتة')) : st.goal === 'gain' ? V('Gaining a little', 'زيادة بسيطة') : V('Keeping steady', 'حفاظ على الوزن')) + '</span>' +
    '<button class="link block" data-act="v3rebuild" style="margin-top:6px">' + esc(V('Build my plan again', 'أعد بناء خطتي')) + '</button></div>' +
    '<button class="card row between v3set" data-act="v3rhythmOpen" style="margin-top:10px"><span><b class="block">' + esc(V('My meal rhythm', 'إيقاع وجباتي')) + '</b><span class="small muted">' + esc(rhythmLabel(curRhythm()) + ' · ' + rhythmSub(curRhythm())) + '</span></span>' + UI.chev + '</button>' +
    '<div class="card v3prevtools" style="margin-top:10px"><b class="block">' + esc(V('Preview tools', 'أدوات المعاينة')) + '</b><span class="small muted block">' + esc(V('Only in this preview. You are on day ' + v3Day() + '.', 'فقط في هذه المعاينة. أنت في اليوم ' + v3Day() + '.')) + '</span><div class="chips" style="margin-top:8px">' + [1, 3, 5, 10, 14, 15].map(n => '<button class="chip' + (v3Day() === n ? ' on' : '') + '" data-act="v3jump" data-v="' + n + '">' + esc(V((n === 15 ? 'After trial' : 'Day ' + n), (n === 15 ? 'بعد التجربة' : 'يوم ' + n))) + '</button>').join('') + '</div></div>';
  return _v3Settings().replace('<h1>' + esc(t('tabSettings')) + '</h1>', '<h1>' + esc(t('tabSettings')) + '</h1>' + top);
};

/* ---------- Move: Tarek's no-equipment plan ---------- */
const TM = {};  // move key -> [en, ar, howEn, howAr, easyEn, easyAr]
[
  ['march', 'March in place', 'المشي في المكان', 'Lift knees, swing arms', 'ارفع ركبتيك وحرّك ذراعيك', 'Small steps, hand on wall', 'خطوات صغيرة واليد على الحائط'],
  ['arms', 'Arm circles', 'دوائر الذراعين', 'Arms out, small circles forward then back', 'افتح ذراعيك وارسم دوائر صغيرة للأمام ثم للخلف', 'One arm at a time', 'ذراع واحدة كل مرة'],
  ['twist', 'Torso twists', 'لف الجذع', 'Feet wide, turn side to side', 'باعد قدميك ولف يميناً ويساراً', 'Smaller turns', 'لفات أصغر'],
  ['hips', 'Hip circles', 'دوائر الورك', 'Hands on hips, draw big circles', 'يداك على وركيك وارسم دوائر كبيرة', 'Smaller circles', 'دوائر أصغر'],
  ['legsw', 'Leg swings', 'أرجحة الساق', 'Hand on wall, swing one leg forward and back', 'يدك على الحائط وأرجح ساقاً للأمام والخلف', 'Smaller swing', 'أرجحة أصغر'],
  ['stepjack', 'Step jacks', 'القفز المفتوح بالخطوة', 'Step one foot out, arms up, back in, other side', 'اخطُ بقدم للجانب وارفع ذراعيك ثم ارجع وبدّل', 'Arms to shoulder height only', 'الذراعان لمستوى الكتف فقط'],
  ['jacks', 'Jumping jacks', 'القفز المفتوح', 'Jump feet out, arms up, back in', 'اقفز وافتح قدميك وارفع ذراعيك ثم ارجع', 'Step jacks, one side at a time', 'خطوة جانبية بدل القفز'],
  ['hknees', 'High knees', 'رفع الركبتين', 'Run in place, knees to hip height', 'اركض في مكانك والركبتان لمستوى الورك', 'March, knees up', 'امشِ ورفع الركبتين'],
  ['hkmarch', 'High-knee march', 'مشي برفع الركبتين', 'March tall, knees up high, arms pumping', 'امشِ مستقيماً وارفع ركبتيك عالياً وحرّك ذراعيك', 'Lower knees', 'ركبتان أخفض'],
  ['kicks', 'Butt kicks', 'لمس الكعب للخلف', 'Jog in place, heels to bottom', 'اركض في مكانك والكعبان نحو المؤخرة', 'Walking version', 'نسخة المشي'],
  ['climb', 'Mountain climbers', 'متسلق الجبال', 'Plank, drive knees to chest in turn', 'وضعية البلانك وقرّب ركبتيك للصدر بالتناوب', 'Hands on wall, slow', 'اليدان على الحائط وببطء'],
  ['box', 'Shadow boxing', 'ملاكمة الظل', 'Soft knees, quick punches in the air', 'ركبتان مرنتان ولكمات سريعة في الهواء', 'Slower punches', 'لكمات أبطأ'],
  ['squat', 'Squat', 'القرفصاء (سكوات)', 'Sit back like into a chair, stand up', 'اجلس للخلف كأنك على كرسي ثم قف', 'Half squat, hand on wall', 'نصف قرفصاء واليد على الحائط'],
  ['lunge', 'Reverse lunge', 'الطعنة للخلف', 'Step back, both knees bend, return', 'اخطُ للخلف واثنِ الركبتين ثم ارجع', 'Smaller step, hand on wall', 'خطوة أصغر واليد على الحائط'],
  ['bridge', 'Glute bridge', 'جسر الأرداف', 'Lie on back, feet flat, lift hips', 'استلقِ على ظهرك والقدمان على الأرض وارفع وركيك', 'Smaller lift', 'رفعة أصغر'],
  ['bridge1', 'One-leg glute bridge', 'جسر الأرداف بساق واحدة', 'Bridge with one leg straight, swap halfway', 'جسر بساق ممدودة، بدّل في المنتصف', 'Both feet down', 'القدمان على الأرض'],
  ['calf', 'Calf raises', 'رفع الكعبين', 'Rise onto toes, lower slowly', 'اصعد على أطراف أصابعك ثم انزل ببطء', 'Hand on wall', 'اليد على الحائط'],
  ['wallpush', 'Wall push-up', 'الضغط على الحائط', 'Hands on wall, lower chest, push back', 'اليدان على الحائط، قرّب صدرك ثم ادفع', 'Stand closer to the wall', 'قف أقرب للحائط'],
  ['kneepush', 'Push-up on knees', 'الضغط على الركبتين', 'Knees down, body straight, lower chest, push up', 'الركبتان على الأرض والجسم مستقيم، انزل بصدرك ثم ادفع', 'Wall push-up', 'ضغط على الحائط'],
  ['push', 'Push-up', 'تمرين الضغط', 'Body straight, lower chest, push up', 'الجسم مستقيم، انزل بصدرك ثم ادفع', 'On knees', 'على الركبتين'],
  ['taps', 'Plank shoulder taps', 'لمس الكتف في البلانك', 'High plank, tap opposite shoulder, hips still', 'بلانك عالٍ والمس الكتف المقابل والورك ثابت', 'Knees down', 'الركبتان على الأرض'],
  ['superman', 'Superman', 'تمرين سوبرمان', 'Lie face down, lift arms and legs', 'استلقِ على بطنك وارفع ذراعيك وساقيك', 'Arms only', 'الذراعان فقط'],
  ['inch', 'Inchworm', 'الدودة', 'Bend down, walk hands out to plank, walk back', 'انحنِ وامشِ بيديك للبلانك ثم ارجع', 'Bend knees, shorter walk', 'اثنِ ركبتيك ومسافة أقصر'],
  ['kplank', 'Plank on knees', 'البلانك على الركبتين', 'Forearms and knees, body straight', 'الساعدان والركبتان، الجسم مستقيم', 'Shorter hold', 'ثبات أقصر'],
  ['plank', 'Plank', 'البلانك', 'Forearms and toes, body straight', 'الساعدان وأطراف القدمين، الجسم مستقيم', 'On knees', 'على الركبتين'],
  ['sideplank', 'Side plank', 'البلانك الجانبي', 'On one forearm, hips up, swap halfway', 'على ساعد واحد والورك مرفوع، بدّل في المنتصف', 'Bottom knee down', 'الركبة السفلى على الأرض'],
  ['bicycle', 'Bicycle crunch', 'دراجة البطن', 'Elbow to opposite knee, other leg straight', 'الكوع للركبة المقابلة والساق الأخرى ممدودة', 'Slow, feet higher', 'ببطء والقدمان أعلى'],
  ['deadbug', 'Dead bug', 'تمرين الحشرة الميتة', 'On back, lower opposite arm and leg, back flat', 'على ظهرك، أنزل ذراعاً وساقاً متقابلتين والظهر ملاصق للأرض', 'Legs only', 'الساقان فقط'],
  ['birddog', 'Bird dog', 'الطائر والكلب', 'On hands and knees, reach opposite arm and leg', 'على يديك وركبتيك، مدّ ذراعاً وساقاً متقابلتين', 'Arm or leg only', 'ذراع أو ساق فقط'],
  ['child', 'Child\'s pose', 'وضعية الطفل', 'Kneel, sit back on heels, arms forward', 'اركع واجلس على كعبيك ومدّ ذراعيك للأمام', 'Knees wide', 'الركبتان متباعدتان'],
  ['cobra', 'Cobra stretch', 'تمدد الكوبرا', 'Lie face down, push chest up gently', 'استلقِ على بطنك وارفع صدرك بلطف', 'Stay on forearms', 'ابقَ على ساعديك'],
  ['ham', 'Hamstring stretch', 'تمدد خلف الفخذ', 'Sit, one leg straight, reach toward toes', 'اجلس وساق ممدودة ومدّ يديك نحو أصابع قدمك', 'Bend the knee', 'اثنِ الركبة'],
  ['quad', 'Standing quad stretch', 'تمدد مقدمة الفخذ', 'Hand on wall, pull heel to bottom', 'يدك على الحائط واسحب كعبك نحو المؤخرة', 'Lie on side instead', 'استلقِ على جنبك بدلاً من ذلك'],
  ['spinal', 'Lying spinal twist', 'لف العمود الفقري مستلقياً', 'On back, drop both knees to one side', 'على ظهرك، أنزل الركبتين لجهة واحدة', 'Smaller twist', 'لفة أصغر'],
  ['water', 'Water break', 'استراحة ماء', 'Sip some water, shake out your arms', 'اشرب قليلاً من الماء وحرّك ذراعيك', '', '']
].forEach(r => { TM[r[0]] = r; });
const QUIET_SWAP = { jacks: 'stepjack', hknees: 'hkmarch', kicks: 'march' };
(function v3MoveStrings() {
  const en = {}, ar = {};
  Object.values(TM).forEach(r => { en['tm_' + r[0]] = r[1]; ar['tm_' + r[0]] = r[2]; en['tm_' + r[0] + 'How'] = r[3] + '.'; ar['tm_' + r[0] + 'How'] = r[4] + '.'; if (r[5]) { en['tm_' + r[0] + 'Easy'] = r[5]; ar['tm_' + r[0] + 'Easy'] = r[6]; } });
  Object.assign(en, { mv_quick7: 'Quick 7', mv_full10: 'Full body 10', mv_power20: 'Power 20', mv_cardio10: 'Cardio 10', mv_core7: 'Core 7', mv_stretch: 'Stretch and unwind', mv_walk: 'Brisk walk', mvd_quick7: 'Five easy moves, low impact, no jumping. Your first workout lives here.', mvd_full10: 'Two rounds of four moves for your whole body.', mvd_cardio10: 'Get your heart going. Turn on quiet mode for a no-jump version.', mvd_core7: 'Six slow, steady moves for your middle and back.', mvd_power20: 'Five blocks, slower tempo, one-leg moves. For when Medium feels easy.', mvKitNone: 'Nothing needed, just you and a bit of floor', mvKitShoes: 'Comfy shoes' });
  Object.assign(ar, { mv_quick7: 'السريع ٧', mv_full10: 'الجسم كامل ١٠', mv_power20: 'قوة ٢٠', mv_cardio10: 'كارديو ١٠', mv_core7: 'البطن ٧', mv_stretch: 'تمدد واسترخاء', mv_walk: 'مشي سريع', mvd_quick7: 'خمس حركات سهلة بدون قفز. أول تمرين لك هنا.', mvd_full10: 'جولتان من أربع حركات لكل الجسم.', mvd_cardio10: 'حرّك قلبك. شغّل الوضع الهادئ لنسخة بدون قفز.', mvd_core7: 'ست حركات هادئة وثابتة للبطن والظهر.', mvd_power20: 'خمس مجموعات، إيقاع أبطأ وحركات بساق واحدة. لما يصير المتوسط سهلاً.', mvKitNone: 'لا تحتاج شيئاً، فقط أنت ومساحة صغيرة', mvKitShoes: 'حذاء مريح' });
  Object.assign(I18N.en, en); Object.assign(I18N.ar, ar);
})();
const ST = (k, s, rest) => { const r = TM[k]; return { n: 'tm_' + k, s, how: 'tm_' + k + 'How', easy: r && r[5] ? 'tm_' + k + 'Easy' : undefined, mv: k }; };
const WU = (...ks) => ks.map(k => ST(k, 30));
const CIRC = (k, work, rest, list) => mvRounds(k, [].concat(...list.map(m => [ST(m, work), MV_REST(rest)])));
function v3BuildMoves() {
  const q = !!S.settings.quiet, sw = k => (q && QUIET_SWAP[k]) || k;
  const W = [
    { id: 'quick7', lv: 'easy', where: 'home', color: '#3DBE3D', steps: WU('march', 'arms', 'twist').concat(CIRC(1, 40, 15, ['squat', 'wallpush', 'stepjack', 'bridge', 'kplank'])).concat(WU('child', 'cobra')) },
    { id: 'stretch', lv: 'easy', where: 'home', color: '#1E9BF0', steps: WU('march', 'hips').concat([ST('child', 60), ST('cobra', 45), ST('ham', 60), ST('quad', 60), ST('spinal', 60)]) },
    { id: 'full10', lv: 'medium', where: 'home', color: '#FFD21F', steps: WU('march', 'arms', 'twist').concat(CIRC(2, 40, 20, ['squat', 'kneepush', 'climb', 'deadbug'])).concat(WU('child', 'spinal')) },
    { id: 'cardio10', lv: 'medium', where: 'home', color: '#F24E12', steps: WU('march', 'arms', 'hips').concat(CIRC(2, 40, 20, [sw('jacks'), 'box', sw('hknees'), 'squat'])).concat(WU('quad', 'ham')) },
    { id: 'core7', lv: 'medium', where: 'home', color: '#9B5DE5', steps: WU('march', 'twist').concat(CIRC(1, 40, 15, ['plank', 'deadbug', 'bicycle', 'birddog', 'sideplank'])).concat(WU('child', 'cobra')) },
    { id: 'power20', lv: 'harder', where: 'home', color: '#C23C08', steps: WU('march', 'arms', 'hips', 'legsw', 'inch').concat(CIRC(3, 40, 15, ['lunge', sw('hknees'), 'bridge1'])).concat([ST('water', 30)]).concat(CIRC(2, 40, 15, ['push', 'taps', 'bicycle', 'superman'])).concat(WU('child', 'cobra', 'ham', 'quad')) },
    { id: 'walk', lv: 'easy', where: 'out', kit: 'mvKitShoes', color: '#3DBE3D', steps: [{ n: 'mvEasyWalk', s: 180, how: 'mvEasyWalkHow' }, { n: 'mvBrisk', s: 840, how: 'mvBriskHow', easy: 'mvBriskEasy' }, { n: 'mvCool', s: 180, how: 'mvCoolHow' }] }
  ];
  MOVES.length = 0; W.forEach(w => { if (!w.kit) w.kit = 'mvKitNone'; MOVES.push(w); });
}
v3BuildMoves();
const LV_NAME = { easy: ['Easy', 'سهل'], medium: ['Medium', 'متوسط'], harder: ['Harder', 'أصعب'] };
const _v3Move = renderMove;
renderMove = function () {
  let h = _v3Move();
  const extra = '<div class="card v3movebar"><div class="row between"><b>' + esc(V('Body weight only, no equipment', 'بوزن الجسم فقط، بدون أدوات')) + '</b></div>' +
    '<div class="chips" style="margin-top:8px"><button class="chip' + (S.settings.quiet ? ' on' : '') + '" data-act="v3quiet" aria-pressed="' + !!S.settings.quiet + '">' + esc(V('Quiet mode: no jumps', 'الوضع الهادئ: بدون قفز')) + '</button>' +
    '<button class="chip" data-act="v3walk">' + esc(V('I went for a walk', 'مشيت اليوم')) + '</button></div>' +
    '</div>';
  const levels = '<div class="v3levels">' + ['easy', 'medium', 'harder'].map(lv => '<div class="v3lv"><span class="tiny b muted block">' + esc(V(LV_NAME[lv][0], LV_NAME[lv][1])) + '</span>' + MOVES.filter(w => w.lv === lv && w.where === 'home').map(w => '<button class="chip" data-act="mvOpen" data-v="' + w.id + '">' + esc(mvName(w)) + ' · ' + mvMins(w) + ' ' + esc(V('min', 'د')) + '</button>').join('') + '</div>').join('') + '</div>';
  const i = h.indexOf('</h1>');
  return i > 0 ? h.slice(0, i + 5) + extra + levels + h.slice(i + 5) : extra + levels + h;
};
function v3LogWalk(min) {
  const l = lg(today()); l.moves = l.moves || []; l.moves.push({ id: 'walk', min, n: V('Walk', 'مشي') }); save('logs');
  closeSheet(); render(); pop('buddy', V('Walk logged! +1 star', 'تم تسجيل المشي! +نجمة'), V(min + ' minutes count toward your week.', min + ' دقيقة تُحسب من أسبوعك.'), '#3DBE3D');
}

/* ---------- groceries: sample prices + pretend checkout ---------- */
const _v3Gro = renderGroceries;
renderGroceries = function () {
  const h = _v3Gro();
  const tot = Number(ui.groTotal) || 0;
  const btn = '<div class="card v3checkout"><div class="row between"><span><b class="block">' + esc(V('Order these groceries', 'اطلب هذه المشتريات')) + '</b><span class="small muted">' + esc(V('Sample prices, delivery partners coming soon', 'أسعار تقريبية، شركاء التوصيل قريباً')) + '</span></span><b class="h3"><bdi>' + money(tot) + '</bdi></b></div><button class="btn pri block" data-act="v3checkout" data-v="' + tot.toFixed(2) + '" style="margin-top:10px">' + esc(V('Checkout', 'إتمام الطلب')) + '</button></div>';
  return h + btn;
};
function v3Checkout(tot) {
  sheet('<div class="h2">' + esc(V('Checkout', 'إتمام الطلب')) + '</div><div class="row between card"><span>' + esc(V('Basket total', 'مجموع السلة')) + '</span><b><bdi>' + money(tot) + '</bdi></b></div>' +
    '<div class="field"><span>' + esc(V('Delivery', 'التوصيل')) + '</span><div class="chips">' + [V('Today, evening', 'اليوم مساءً'), V('Tomorrow, morning', 'غداً صباحاً'), V('Tomorrow, evening', 'غداً مساءً')].map((x, i) => '<button class="chip' + (i === 0 ? ' on' : '') + '" data-act="v3slot">' + esc(x) + '</button>').join('') + '</div></div>' +
    '<p class="note info">' + esc(V('Delivery partners are coming soon. This preview sends no order and takes no payment.', 'شركاء التوصيل قادمون قريباً. هذه المعاينة لا ترسل طلباً ولا تأخذ دفعاً.')) + '</p>' +
    '<button class="btn pri block" data-act="v3order">' + esc(V('Place order', 'أرسل الطلب')) + '</button><button class="btn sec block" data-act="closeSheet" style="margin-top:8px">' + esc(t('close')) + '</button>');
}

/* ---------- extra strings ---------- */
Object.assign(I18N.en, { healthNote: 'Shawki is not medical advice. Check with your doctor first if you are pregnant, have diabetes or another medical condition, or have had an eating disorder.', lvNext: '{n} more stars for the next hat', lvTop: 'Every hat unlocked' });
Object.assign(I18N.ar, { healthNote: 'شوكي ليس نصيحة طبية. استشر طبيبك أولاً في حالة الحمل أو السكري أو أي حالة صحية أخرى، أو مع تاريخ من اضطرابات الأكل.', lvNext: '{n} نجمة أخرى للقبعة التالية', lvTop: 'كل القبعات مفتوحة' });

/* ---------- actions ---------- */
document.addEventListener('input', e => {
  const k = e.target && e.target.dataset && e.target.dataset.ob; if (!k) return;
  const d = obD().d; d[k] = ['h', 'w', 'age'].includes(k) ? Number(e.target.value) || d[k] : e.target.value;
});
document.addEventListener('change', e => {
  if (e.target && e.target.id === 'v3win') { S.settings.win = e.target.value; save('settings'); render(); }
  const k = e.target && e.target.dataset && e.target.dataset.ob; if (k === 'age') obD().d.age = Number(e.target.value) || 38;
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act, v = b.dataset.v;
  switch (a) {
    case 'obNext': {
      const o = obD();
      if (o.step === 0 && !o.d.name.trim()) { toast(V('Add your first name', 'أضف اسمك الأول')); return; }
      if (o.step === 1 && !(o.d.h >= 120 && o.d.h <= 230 && o.d.w >= 35 && o.d.w <= 300)) { toast(V('Check your height and weight', 'تحقق من الطول والوزن')); return; }
      if (o.step === 7) o.d.kit = (S.settings.kitchens || []).slice();
      if (o.step >= OB_STEPS - 1) { obFinish(); return; }
      o.step++; if (o.step === 6 && !Object.values(o.d.health).some(Boolean)) o.step = 7; renderWelcome(); window.scrollTo(0, 0); break;
    }
    case 'obBack': { const o = obD(); o.step = Math.max(0, o.step - 1); if (o.step === 6 && !Object.values(o.d.health).some(Boolean)) o.step = 5; renderWelcome(); break; }
    case 'obSet': { const d = obD().d; d[b.dataset.k] = /^\d+$/.test(v) ? Number(v) : v; renderWelcome(); break; }
    case 'obHealth': { const h = obD().d.health; h[v] = !h[v]; renderWelcome(); break; }
    case 'obAdj': { const d = obD().d, c = obCalc(d); d.adj = Math.max(-500, Math.min(500, (d.adj || 0) + Number(v))); if (obCalc(d).k === c.k) d.adj -= Number(v); renderWelcome(); break; }
    case 'v3jump': { store.set('v3shift', Number(v) - (diffDays(v3Joined(), today()) + 1)); closeSheet(); ui.tab = Number(v) > V3.trial ? ui.tab : (UNLOCK[ui.tab] ? ui.tab : 'today'); render(); window.scrollTo(0, 0); break; }
    case 'v3plan': ui.v3plan = Number(v); renderPaywall(); break;
    case 'v3buy': toast(V('Preview only. No payment taken.', 'معاينة فقط. لم يتم أي دفع.')); break;
    case 'v3pay': { const keep = store.get('v3shift', 0); store.set('v3shift', V3.trial + 1 - (diffDays(v3Joined(), today()) + 1)); render(); ui.v3back = keep; break; }
    case 'v3other': { ui.xOpen = true; render(); const q = $('#foodQ'); if (q) q.focus(); break; }
    case 'v3rhythmOpen': openRhythm(); break;
    case 'v3rhythm': { if (v === 'classic') { S.settings.rhythm = 'classic'; save('settings'); closeSheet(); render(); toast(V('Back to Classic', 'رجعنا للكلاسيكي')); } else if (rhythmAllowed().includes(v)) rhythmNote(v); break; }
    case 'v3rhythmOk': { S.settings.rhythm = v; if (!S.settings.win) S.settings.win = '12:00'; save('settings'); render(); openRhythm(); break; }
    case 'v3unwell': sheet('<div class="h2">' + esc(V('Not feeling well?', 'لست بخير؟')) + '</div><p>' + esc(V('Eat something now. Feeling dizzy, shaky or faint is a sign to stop fasting for today. If it keeps happening, talk to your doctor.', 'كُل شيئاً الآن. الدوخة أو الرجفة أو الإغماء علامة لإيقاف الصيام اليوم. إذا تكرر ذلك، تحدّث مع طبيبك.')) + '</p><button class="btn pri block" data-act="v3rhythm" data-v="classic">' + esc(V('Go back to Classic', 'ارجع للكلاسيكي')) + '</button>'); break;
    case 'v3rebuild': { S.settings.onboarded = false; ui.ob = null; obD().d.name = S.settings.name || ''; save('settings'); render(); break; }
    case 'v3quiet': { S.settings.quiet = !S.settings.quiet; save('settings'); v3BuildMoves(); render(); break; }
    case 'v3walk': sheet('<div class="h2">' + esc(V('How long did you walk?', 'كم مشيت؟')) + '</div><div class="grid3">' + [10, 20, 30, 45, 60, 90].map(n => '<button class="btn sec" data-act="v3walkMin" data-v="' + n + '">' + n + ' ' + esc(V('min', 'د')) + '</button>').join('') + '</div>'); break;
    case 'v3walkMin': v3LogWalk(Number(v)); break;
    case 'v3checkout': v3Checkout(Number(v) || 0); break;
    case 'v3slot': b.parentNode.querySelectorAll('.chip').forEach(c => c.classList.toggle('on', c === b)); break;
    case 'v3order': closeSheet(); toast(V('Preview only. No order was sent.', 'معاينة فقط. لم يُرسل أي طلب.')); break;
  }
});
