{
'use strict';
/* ---------- basics ---------- */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = n => Math.round(Number(n) || 0).toLocaleString('en-US');
const fmtL = v => String(Number(Number(v).toFixed(2)));
const money = n => '$' + (Math.round(n * 100) / 100).toFixed(2);
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const SLOT_ORDER = ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner', 'snack3', 'snack4'];
const DEFAULT_TIMES = { breakfast: '08:00', snack1: '11:00', lunch: '13:30', snack2: '16:30', dinner: '19:30', snack3: '21:00', snack4: '22:00' };
const inFrame = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
const slotGroup = s => (/^snack/.test(s) ? 'snack' : s);

let storageOK = true;
const mem = {};
const store = {
  get(k, d) {
    if (k in mem) return mem[k];
    try { const v = localStorage.getItem('fy2:' + k); return v == null ? d : JSON.parse(v); } catch (e) { storageOK = false; return d; }
  },
  set(k, v) { mem[k] = v; try { localStorage.setItem('fy2:' + k, JSON.stringify(v)); } catch (e) { storageOK = false; } }
};
try { localStorage.setItem('fy2:probe', '1'); localStorage.removeItem('fy2:probe'); } catch (e) { storageOK = false; }

/* ---------- state ---------- */
// Plans come from data/plans.json and are kept on this phone after the first load.
// The plan file keeps each plan's kitchen dishes once ("lib", one list per meal) to stay small on phones.
// Here they are added to every day, after Hala's own meals, and each food line gets back its name.
function fyExpand(b) {
  if (!b || b._x || !b.compact) return b;
  if (b.hala) { // Hala's v4 library (22 Dec): kept once in the file, sized here for each plan
    const FR = { '½': .5, '¼': .25, '¾': .75, '⅓': 1 / 3, '⅔': 2 / 3 };
    const num = (v, u) => { if (/^(g|ml|kg)$/i.test(u || '')) return String(Math.max(5, Math.round(v / 5) * 5)); if (/^(eggs?|pieces?|slices?|nuts|cakes)$/i.test(u || '')) { const hv = Math.max(.5, Math.round(v * 2) / 2); return (Math.floor(hv) || '') + (hv % 1 ? '½' : ''); } const q = Math.round(v * 4) / 4, w = Math.floor(q), fr = q - w, fs = fr === .25 ? '¼' : fr === .5 ? '½' : fr === .75 ? '¾' : ''; return (w ? String(w) : (fs ? '' : '0')) + fs; };
    const st = (t, f) => Math.abs(f - 1) < .01 ? t : String(t).replace(/(\d+(?:\.\d+)?\s*\/\s*\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔])(\s*)(g|ml|kg|cups?|tbsp|tsp|slices?|pieces?|eggs?|small|medium|large|nuts|cakes)?\b/gi, (m, n, sp, u) => { const v = /\//.test(n) ? n.split('/').reduce((a, c) => parseFloat(a) / parseFloat(c)) : (FR[n] != null ? FR[n] : parseFloat(n)); return isFinite(v) ? num(v * f, u) + sp + (u || '') : m; });
    const H = b.hala;
    (b.plans || []).forEach(p => {
      const F = p.halaF || [1, 1, 1, 1, 1], lib = p.lib = p.lib || [[], [], [], [], []];
      const sc = (o, f) => Object.assign({}, o, { items: (o.items || []).map(it => ({ text: st(it.text, f) })), kcal: Math.round(o.kcal * f), protein: Math.round((o.protein || 0) * f) });
      [[0, H.breakfast], [1, H.snack], [2, H.main], [3, H.snack], [4, H.main]].forEach(([j, list]) => { const have = new Set(lib[j].map(o => o.title)); (list || []).forEach(o => { if (!have.has(o.title)) lib[j].push(sc(o, F[j])); }); });
      const rf = { b: F[0], s: (F[1] + F[3]) / 2, m: (F[2] + F[4]) / 2 }, hv = new Set((p.recipes = p.recipes || []).map(r => r.id));
      (H.recipes || []).forEach(r => { if (!hv.has(r.id)) p.recipes.push(Object.assign({}, r, { ingredients: (r.ingredients || []).map(x => st(x, rf[r.c] || 1)) })); });
    });
    delete b.hala;
  }
  (b.plans || []).forEach(p => {
    const fix = o => { (o.items || []).forEach(it => { if (it.name == null) it.name = it.text; if (it.qty == null) it.qty = ''; }); return o; };
    (p.lib || []).forEach(l => l.forEach(fix));
    (p.days || []).forEach(d => (d.meals || []).forEach((m, j) => {
      m.options.forEach(fix);
      const have = new Set(m.options.map(o => o.title));
      ((p.lib || [])[j] || []).forEach(o => { if (!have.has(o.title)) m.options.push(Object.assign({}, o)); });
    }));
    delete p.lib;
  });
  b._x = true; return b;
}
let BUNDLE = fyExpand(store.get('bundle', null));
let BPLANS = (BUNDLE && BUNDLE.plans) || [];
let TIERS = (BUNDLE && BUNDLE.tiers) || {};
const EMPTY_PLAN = { id: 'none', name: '', builtin: true, empty: true, days: [], recipes: [], flex: [], swaps: [], tips: [], notes: [], target: 1400 };
const DEF = { name: '', start: today0(), target: 1400, height: null, waterL: 2.5, stepsGoal: 8000, times: Object.assign({}, DEFAULT_TIMES), excl: {}, custom: [], onboarded: false, activePlan: null, groDays: 7, weighTime: '07:30' };
function today0() { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
const S = {
  settings: Object.assign({}, DEF, store.get('settings', {})),
  plans: store.get('plans', null) || [],
  choices: store.get('choices', {}),
  kover: store.get('kover', {}),
  medits: store.get('medits', {}),
  logs: store.get('logs', {}),
  weights: store.get('weights', []),
  goal: store.get('goal', null),
  gro: store.get('gro', {}),
  badges: store.get('badges', {}),
  photos: []
};
S.settings.times = Object.assign({}, DEFAULT_TIMES, S.settings.times || {});
S.plans = BPLANS.concat(S.plans.filter(p => !p.builtin && p.days));
const save = (...keys) => keys.forEach(k => store.set(k, k === 'plans' ? S.plans.filter(p => !p.builtin) : S[k]));
const ui = { tab: 'today', open: new Set(), planDay: null, planWeek: 0, q: '', wRange: 0, wSel: null, pending: null, greeted: false };
const BUNDLE_V = 11; // Hala's protein-first plans, 1,200 to 2,000 (15 Dec); phones with older plans download the new ones
const unlocked = () => !!BUNDLE && (BUNDLE.v || 1) >= BUNDLE_V;  // true once the plans are loaded
const planById = id => S.plans.find(p => p.id === id);
const MIN_KCAL = 1200, MAX_KCAL = 2600;
function tierPlanFor(kcal) {
  const ts = Object.keys(TIERS).map(Number).sort((a, b) => a - b);
  if (!ts.length) return null;
  let best = ts[0];
  ts.forEach(x => { if (Math.abs(x - kcal) < Math.abs(best - kcal) || (Math.abs(x - kcal) === Math.abs(best - kcal) && x < best)) best = x; });
  return planById(TIERS[best]);
}

/* ---------- i18n ---------- */
const lang = () => (S && S.settings && S.settings.lang === 'ar') ? 'ar' : 'en';
const LOC = () => lang() === 'ar' ? 'ar-LB-u-nu-latn' : 'en-GB';
function t(k, v) {
  const L = lang();
  let s = (L !== 'en' && I18N[L] && I18N[L][k] != null) ? I18N[L][k] : (I18N.en[k] != null ? I18N.en[k] : k);
  if (L !== 'en') { if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]); return s; }
  if (v) for (const x in v) s = s.split('{' + x + '}').join(v[x]);
  // "1 days" -> "1 day", "1 items have" -> "1 item has"
  s = s.replace(/(^|[^\d.,])1 (days|meals|weigh-ins|items|glasses|photos|lists|weeks|steps)\b( have\b)?/g, (m, a, w, h) => a + '1 ' + (w === 'glasses' ? 'glass' : w.slice(0, -1)) + (h ? ' has' : ''));
  return s;
}
const nm = o => (lang() === 'ar' && o.ar) ? o.ar : o.en;
const LL = (en, ar) => (lang() === 'ar' && ar) ? ar : en;
const slotName = s => t('slot_' + s);

/* ---------- dates ---------- */
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const pISO = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
const today = () => iso(new Date());
const addDays = (s, n) => { const d = pISO(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((pISO(b) - pISO(a)) / 864e5);
const longDate = s => pISO(s).toLocaleDateString(LOC(), { day: 'numeric', month: 'long', year: 'numeric' });
const prettyDate = s => pISO(s).toLocaleDateString(LOC(), { day: 'numeric', month: 'short' });
function fmtTime(hm) {
  const [h, m] = String(hm || '00:00').split(':').map(Number);
  const pm = h >= 12, h12 = ((h + 11) % 12) + 1;
  return h12 + ':' + pad(m) + ' ' + (lang() === 'ar' ? (pm ? 'م' : 'ص') : (pm ? 'PM' : 'AM'));
}
const toMin = hm => { const [h, m] = String(hm || '0:0').split(':').map(Number); return h * 60 + m; };

/* ---------- plan maths ---------- */
const plan = () => { const a = planById(S.settings.activePlan); if (a && a.days && a.days.length) return a; return tierPlanFor(Math.min(MAX_KCAL, Math.max(MIN_KCAL, Number(S.settings.target) || 1400))) || S.plans.find(p => p.days && p.days.length) || EMPTY_PLAN; };
const noPlan = () => !plan().days.length;
const planBase = () => plan().target || 1400;
const target = () => Math.min(MAX_KCAL, Math.max(MIN_KCAL, Number(S.settings.target) || planBase()));
const scaleF = () => target() / planBase();
const estOf = ms => Math.abs(scaleF() - 1) > 0.01 ? ms.reduce((a, x) => a + x.k, 0) : ms.reduce((a, x) => a + (x.r.opt && x.r.opt.est ? x.k : Math.round((x.r.opt && x.r.opt.estK) || 0)), 0);
const planName = p => (p && p.tier && p.builtin ? t('levelName', { k: fmt(p.tier) }) : (p && p.name) || '');
const isEstimate = () => Math.abs(scaleF() - 1) > 0.01 || !!plan().estimated;
const planLen = () => Math.max(1, plan().days.length);
function dayInfo(date) {
  const idx = diffDays(S.settings.start, date);
  const lg = S.logs[date];
  const preview = idx < 0;
  let d = preview ? 0 : idx % planLen();
  if (lg && lg.day != null && lg.day < planLen()) d = lg.day;
  return { d, idx, preview, week: preview ? 0 : Math.floor(idx / planLen()) + 1 };
}
function cycleStart(date) {
  const info = dayInfo(date);
  return info.preview ? S.settings.start : addDays(S.settings.start, Math.floor(info.idx / planLen()) * planLen());
}
function lg(date) {
  const x = S.logs[date] || (S.logs[date] = {});
  x.done = x.done || {}; x.extras = x.extras || []; x.notified = x.notified || {}; x.swaps = x.swaps || {};
  if (x.water == null) x.water = 0;
  return x;
}
function excluded() {
  const out = [];
  for (const id in S.settings.excl) {
    const f = FOODS.find(x => x.id === id);
    if (f && f.kw instanceof RegExp && S.settings.excl[id]) out.push(Object.assign({}, f, { mode: S.settings.excl[id] }));
  }
  (S.settings.custom || []).forEach(c => { if (c.mode) out.push({ id: c.id, en: c.label, kw: new RegExp(reEsc(c.label.toLowerCase())), cat: null, mode: c.mode }); });
  return out;
}
const optText = o => ((o.title || '') + ' ' + (o.items || []).map(i => i.text).join(' ')).toLowerCase();
// allergen tags shown on each meal (built from the same food words as the "foods I don't eat" list)
const ALLERGENS = [['nuts', ['almonds', 'walnuts', 'peanuts', 'nuts']], ['sesame', ['sesame']], ['dairy', ['milk', 'yogurt', 'labneh', 'halloumi', 'akkawi', 'feta', 'mozzarella', 'cottage', 'cheese']],
  ['egg', ['eggs']], ['gluten', ['gluten']], ['fish', ['salmon', 'tuna', 'fish', 'shrimp', 'shellfish']]];
const ALLERGEN_MORE = { dairy: /shanklish|ayran|\blaban\b/, gluten: /moghrab|kibb?e|fatteh|manoush|freekeh/ };
function allergensOf(o) {
  const s = optText(o);
  return ALLERGENS.filter(([k, ids]) => ids.some(id => { const f = FOODS.find(x => x.id === id); return f && f.kw instanceof RegExp && f.kw.test(s); }) || (ALLERGEN_MORE[k] && ALLERGEN_MORE[k].test(s))).map(a => a[0]);
}
const allergenRow = o => { const a = allergensOf(o); return a.length ? '<div class="alg" aria-label="' + esc(t('algContains')) + '"><span class="tiny b muted">' + esc(t('algContains')) + '</span>' + a.map(k => '<span class="alg-t alg-' + k + '">' + esc(t('alg_' + k)) + '</span>').join('') + '</div>' : ''; };
const hitsIn = (txt, ex) => ex.filter(f => f.kw.test(txt));
function optAt(src) {
  const p = src.p ? planById(src.p) : plan(); if (!p) return null;
  if (src.alt) { const L = (p.alts || {})[src.alt]; return (L && L[src.o]) || null; }
  const day = p.days[src.d]; if (!day) return null;
  const m = day.meals.find(x => x.slot === src.s); if (!m) return null;
  return m.options[src.o] || null;
}
// "Build your plate" meals: one pick per group (protein, carbs, vegetables...). Picks can be changed for a day or every week.
// Arabic food words: exact lines first, then a phrase list for anything else (scaled portions etc.).
let TRRX = null;
const tr = x => {
  if (!x || lang() !== 'ar' || !BUNDLE || !BUNDLE.tr) return x;
  const T = BUNDLE.tr, ex = T.trx || {}, ph = T.trp || {};
  if (ex[x]) return ex[x];
  if (!TRRX) { const ks = Object.keys(ph).sort((a, b) => b.length - a.length); TRRX = new RegExp('(^|[^a-z])(' + ks.map(k => k.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&')).join('|') + ')(?=[^a-z]|$)', 'gi'); }
  return String(x).replace(/(\d)([a-zA-Z])/g, '$1 $2').replace(TRRX, (m, pre, w) => pre + (ph[w.toLowerCase()] != null ? ph[w.toLowerCase()] : w)).replace(/,/g, '،').replace(/;/g, '؛').replace(/ و /g, ' و').replace(/\s{2,}/g, ' ').trim();
};
const ttl = o => (!o ? '' : lang() !== 'ar' ? o.title : (o.ar || tr(o.title)));
const ttl2 = o => '';
const KITCHENS = { gulf: 'ktGulf', levant: 'ktLevant', egypt: 'ktEgypt', every: 'ktEvery' };
const ktLove = o => { const k = S.settings.kitchens || []; return k.length && o && k.includes(o.kt || 'levant') ? 1 : 0; };
const kitchenChip = o => (o && o.kt && KITCHENS[o.kt]) ? '<span class="kt kt-' + o.kt + '">' + esc(t(KITCHENS[o.kt])) + '</span>' : '';
const partTitle = parts => { const sh = t => String(t).replace(/\b(boiled or baked|baked or boiled|baked\/boiled|boiled\/baked|scrambled or boiled|boiled or scrambled)\s*/ig, '').split(/\s+or\s+|,|\(|\+/).map(z => z.replace(/^\s*(?:\d+(?:[.,/]\d+)?|[½¼¾⅓⅔])\s*(?:g|kg|ml|cups?|tbsp|tsp|slices?|pieces?|large|small|medium)?\b\s*/i, '').replace(/\b(cooked|raw)\b/ig, '').replace(/\s+/g, ' ').trim()).find(z => z) || ''; const a = parts[0], b = parts.find(x => /^carb/.test(x.c)) || parts[1]; const cap = z => z.charAt(0).toUpperCase() + z.slice(1); const s1 = sh(a.ch[a.i]); const s2 = b && b !== a ? sh(b.ch[b.i]) : ''; return cap(s1 + (s2 ? ' with ' + s2.toLowerCase() : '')); };
// Remove an avoided food from an example list, e.g. "(e.g. 1 tomato, 2 cucumbers)" -> "(e.g. 2 cucumbers)".
function scrubEg(text, ex) {
  return text.replace(/\((e\.g\.|such as|like)\s*([^)]*)\)/i, (all, lead, list) => {
    const keep = list.split(/\s*,\s*|\s+or\s+|\s+and\s+/).filter(x => x && !hitsIn(x.toLowerCase(), ex).length);
    if (!keep.length || hitsIn(text.replace(all, '').toLowerCase(), ex).length) return all;
    return '(' + lead + ' ' + keep.join(lang() === 'ar' ? '، ' : ', ') + ')';
  });
}
function withParts(o, date, d, slot, ex) {
  if (!o || !o.parts) return { o, auto: null };
  const pid = plan().id;
  const tpl = ((S.choices[pid] || {})[d] || {})[slot + '#p'] || {};
  const day = (date && S.logs[date] && S.logs[date].parts && S.logs[date].parts[slot]) || {};
  let auto = null;
  const dm = (plan().days[d] || { meals: [] }).meals.find(m => m.slot === slot), oi = dm ? dm.options.indexOf(o) : -1;
  const ped = oi >= 0 && ((S.medits || {})[plan().id + '|' + d + '.' + slot + '.' + oi] || {}).ch;
  const parts = o.parts.map(p0 => {
    const p = ped ? Object.assign({}, p0, { ch: p0.ch.map((c, q) => ped[p0.c + '.' + q] || c) }) : p0;
    let i = day[p.c] != null ? day[p.c] : tpl[p.c] != null ? tpl[p.c] : p.i;
    if (i >= p.ch.length) i = p.i;
    const h = hitsIn(p.ch[i].toLowerCase(), ex);
    if (h.length) { const j = p.ch.findIndex(c => !hitsIn(c.toLowerCase(), ex).length); if (j >= 0) { auto = auto || h[0]; i = j; } else { const sc = scrubEg(p.ch[i], ex); if (sc !== p.ch[i]) { auto = auto || h[0]; const ch = p.ch.slice(); ch[i] = sc; return Object.assign({}, p, { ch, i }); } } }
    return Object.assign({}, p, { i });
  });
  const items = parts.map(p => ({ text: p.ch[p.i], name: p.ch[p.i], qty: '', part: p.c }));
  return { o: Object.assign({}, o, { parts, items, title: partTitle(parts) }), auto };
}
const editKey = src => plan().id + '|' + (src.alt ? 'a:' + src.alt : src.d + '.' + src.s) + '.' + src.o;
function resolve(date, d, meal, ex) {
  ex = ex || excluded();
  const pid = plan().id;
  const fin = (o, src, extra) => { const w = withParts(o, date, d, meal.slot, ex); const ed = !o.parts && !o.flex && !src.p && (S.medits || {})[editKey(src)]; if (ed) w.o = Object.assign({}, w.o, { title: ed.title || w.o.title, items: w.o.items.map((it, q) => (ed.items && ed.items[q] ? Object.assign({}, it, { text: ed.items[q], name: ed.items[q], qty: '' }) : it)) }); return Object.assign({ opt: w.o, src, auto: !!w.auto, autoFood: w.auto, hits: hitsIn(optText(w.o), ex) }, extra || {}); };
  const sw = date && S.logs[date] && S.logs[date].swaps && S.logs[date].swaps[meal.slot];
  if (sw && optAt(sw)) return fin(optAt(sw), sw, { swapped: 'day' });
  const ch = ((S.choices[pid] || {})[d] || {})[meal.slot];
  if (ch && typeof ch === 'object' && optAt(ch)) return fin(optAt(ch), ch, { swapped: 'always' });
  const n = meal.options.length;
  let i = typeof ch === 'number' && ch < n ? ch : 0;
  const h = hitsIn(optText(withParts(meal.options[i], date, d, meal.slot, ex).o), ex);
  if (h.length && n > 1) {
    for (let j = 0; j < n; j++) if (j !== i && !hitsIn(optText(withParts(meal.options[j], date, d, meal.slot, ex).o), ex).length) return Object.assign(fin(meal.options[j], { d, s: meal.slot, o: j }), { auto: true, autoFood: h[0] });
  }
  if (h.length && !(typeof ch === 'object')) {
    // Single-option meal (or every option has the food): borrow the closest clean meal of the same kind from elsewhere in the plan.
    const p = plan(), grp = slotGroup(meal.slot), here = (meal.options[i] || {}).kcal || 0;
    let best = null;
    const tryO = (o, src) => { if (!o || o.flex || !src) return; if (hitsIn(optText(withParts(o, date, d, meal.slot, ex).o), ex).length) return; const diff = Math.abs((o.kcal || 0) - here); if (!best || diff < best.diff) best = { src, diff }; };
    p.days.forEach((day, di) => day.meals.forEach(m => { if (slotGroup(m.slot) === grp) m.options.forEach((o, oi) => tryO(o, { d: di, s: m.slot, o: oi })); }));
    Object.keys(p.alts || {}).forEach(s2 => { if (slotGroup(s2) === grp) p.alts[s2].forEach((o, oi) => tryO(o, { alt: s2, o: oi })); });
    if (best) return Object.assign(fin(optAt(best.src), best.src), { auto: true, autoFood: h[0] });
  }
  return fin(meal.options[i], { d, s: meal.slot, o: i });
}
const baseK = src => { if (!src.p) { const o = (S.kover[plan().id] || {})[src.d + '.' + src.s + '.' + src.o]; if (o != null) return o; } const op = optAt(src); return (op && op.kcal) || 0; };
const dblCache = {};
function doubleSlot(d) {
  const p = plan();
  if (!p.double) return null;
  const key = p.id + ':' + d + ':' + JSON.stringify((S.choices[p.id] || {})[d] || {});
  if (key in dblCache) return dblCache[key];
  const day = p.days[d]; if (!day) return null;
  const ex = excluded();
  const rows = day.meals.map(m => ({ s: m.slot, k: baseK(resolve(null, d, m, ex).src) }));
  const base = rows.reduce((a, r) => a + r.k, 0);
  let best = null, bd = 1e9;
  rows.filter(r => /^snack/.test(r.s)).forEach(r => { const diff = Math.abs(base + r.k - planBase()); if (diff < bd) { bd = diff; best = r.s; } });
  return (dblCache[key] = best);
}
// Main protein family of a meal, used so lunch and dinner on the same day never share one.
const PROT_FAMS = [['fish', /salmon|tuna|\bfish\b|shrimp|prawn|sayadieh/], ['red', /beef|lamb|\blahme?h?\b|kafta|kofta|kibbe|minced|meat ?balls?|burger|stroganoff|daoud|sausage/], ['chicken', /chicken|taouk|tawook|tawouk|escalope|fajita|shawarma/], ['turkey', /\bturkey\b/], ['egg', /\beggs?\b|omelet/], ['legume', /lentil|mujadara|mjadara|chickpea|\bfoul\b|\bfool\b|fattet|beans?\b|termous|lupin/]];
function protFam(o) {
  if (!o || o.flex) return null;
  const tx = ((o.title || '') + ' ' + (o.items || []).map(i => i.text).join(' ')).toLowerCase();
  for (const [n, re] of PROT_FAMS) if (re.test(tx)) return n;
  return null;
}
function lunchDinnerClash(ms) {
  const L = ms.find(x => x.slot === 'lunch'), D = ms.find(x => x.slot === 'dinner');
  if (!L || !D) return false;
  const a = protFam(L.opt || L.r.opt), b = protFam(D.opt || D.r.opt);
  return !!a && a === b;
}
window.__fy = { S, get dbl() { return dblCache; } }; // handle for the test harness
function mealsFor(date, d) {
  const day = plan().days[d] || { meals: [] };
  const ex = excluded(), f = scaleF(), dbl = doubleSlot(d);
  const l = (date && S.logs[date]) || {};
  return v3Rhythm(day.meals.map(m => {
    const r = resolve(date, d, m, ex);
    const isDbl = dbl === m.slot;
    let k = baseK(r.src);
    if (r.opt && r.opt.flex && l.flex != null && plan().flex[l.flex] && plan().flex[l.flex].kcal) k = plan().flex[l.flex].kcal;
    k = Math.abs(f - 1) > 0.01 ? Math.round(k * (isDbl ? 2 : 1) * f / 10) * 10 : Math.round(k * (isDbl ? 2 : 1));
    return { slot: m.slot, meal: m, r, k, dbl: isDbl, done: !!(l.done || {})[m.slot], part: (l.part || {})[m.slot] || 1, time: S.settings.times[m.slot] || DEFAULT_TIMES[m.slot] || '12:00' };
   }));
}
function dayModel(date) {
  const info = dayInfo(date);
  const meals = mealsFor(date, info.d);
  const l = S.logs[date] || { extras: [] };
  const extras = (l.extras || []).reduce((s, e) => s + (Number(e.k) || 0), 0);
  const eaten = meals.filter(m => m.done).reduce((s, m) => s + Math.round(m.k * m.part), 0) + extras;
  const planned = meals.reduce((s, m) => s + m.k, 0);
  return { info, meals, eaten, planned, extras, left: target() - eaten };
}
const FRAC = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1 / 3, '⅔': 2 / 3 };
function fmtNum(v, unit) {
  if (/^(g|ml|kg)$/i.test(unit || '')) return String(Math.max(5, Math.round(v / 5) * 5));
  if (/^(eggs?|pieces?|slices?|nuts|cakes)$/i.test(unit || '')) { const hv = Math.max(0.5, Math.round(v * 2) / 2); return (Math.floor(hv) || '') + (hv % 1 ? '½' : ''); }
  const q = Math.round(v * 4) / 4, w = Math.floor(q), fr = q - w;
  const fs = fr === 0.25 ? '¼' : fr === 0.5 ? '½' : fr === 0.75 ? '¾' : '';
  return (w ? String(w) : (fs ? '' : '0')) + fs;
}
function scaleText(s, f) {
  if (Math.abs(f - 1) < 0.01) return s;
  return String(s).replace(/(\d+(?:\.\d+)?\s*\/\s*\d+|\d+(?:\.\d+)?|[½¼¾⅓⅔])(\s*)(g|ml|kg|cups?|tbsp|tsp|slices?|pieces?|eggs?|small|medium|large|nuts|cakes)?\b/gi, (m, num, sp, unit) => {
    let v = /\//.test(num) ? num.split('/').reduce((a, b) => parseFloat(a) / parseFloat(b)) : (FRAC[num] != null ? FRAC[num] : parseFloat(num));
    if (!isFinite(v)) return m;
    return fmtNum(v * f, unit) + sp + (unit || '');
  });
}
function swapsFor(f, ex) {
  const rows = plan().swaps || [];
  const matched = rows.filter(r => f.kw.test(r.option.toLowerCase()));
  const groups = new Set(matched.map(r => r.group));
  let c = rows.filter(r => groups.has(r.group) && !matched.includes(r) && !hitsIn(r.option.toLowerCase(), ex).length).slice(0, 3).map(r => r.option + (r.portion ? ', ' + r.portion : ''));
  if (!c.length && f.cat && FALLBACK_SWAPS[f.cat]) c = FALLBACK_SWAPS[f.cat].filter(s => !hitsIn(s.toLowerCase(), ex).length).slice(0, 3);
  return c;
}
const dispTitle = x => { if (x.rf > 1.6 && /^snack/.test(x.slot)) return lang() === 'ar' ? 'لبن يوناني مع فاكهة ومكسرات' : 'Greek yogurt with fruit and nuts'; const f = (x.dbl ? 2 : 1) * scaleF() * (x.rf || 1); return Math.abs(f - 1) < 0.01 ? ttl(x.r.opt) : scaleText(ttl(x.r.opt), f); };
const mealIcon = o => (o && o.flex ? 'flex' : pickIcon(o ? o.title + ' ' + (o.items[0] ? o.items[0].text : '') : ''));

/* ---------- body numbers ---------- */
const latestKg = () => { const ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1); return ws.length ? ws[ws.length - 1].kg : null; };
const glassesGoal = () => Math.max(1, Math.round((Number(S.settings.waterL) || 2.5) * 4));
function stepStats(steps) {
  const stride = S.settings.height ? S.settings.height * 0.415 / 100 : 0.75;
  const kg = latestKg() || 75;
  return { km: steps * stride / 1000, kcal: steps * 0.00057 * kg };
}

/* ---------- small ui ---------- */
function toast(msg) {
  const old = $('.toast'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  const pp = $('.pop'); if (pp) el.style.bottom = Math.round(innerHeight - pp.getBoundingClientRect().top + 10) + 'px';
  document.body.appendChild(el);
  setTimeout(() => el.remove(), 2600);
}
let lastFocus = null, ignorePop = false, installEvt = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (ui.tab === 'today' && typeof render === 'function') render(); });
function trapTab(e, box) {
  if (e.key !== 'Tab') return;
  const f = [...box.querySelectorAll('button:not([disabled]), [href], input:not(.sr):not([disabled]), select, textarea, label.btn, [tabindex]:not([tabindex="-1"])')].filter(x => x.offsetParent !== null);
  if (!f.length) return;
  const first = f[0], last = f[f.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  else if (!box.contains(document.activeElement)) { e.preventDefault(); first.focus(); }
}
function sheet(html, cls) {
  const had = !!$('.sheet-bg');
  if (!had) lastFocus = document.activeElement;
  removeSheet();
  const bg = document.createElement('div');
  bg.className = 'sheet-bg';
  bg.innerHTML = '<div class="sheet ' + (cls || '') + '" role="dialog" aria-modal="true"><div class="grab"></div>' + html + '</div>';
  bg.addEventListener('click', e => { if (e.target === bg) closeSheet(); });
  bg.addEventListener('keydown', e => trapTab(e, bg.firstChild));
  document.body.appendChild(bg);
  document.body.style.overflow = 'hidden';
  const sh = bg.firstChild, h = sh.querySelector('.h2, h2');
  if (h) { if (!h.id) h.id = 'sheetH'; h.setAttribute('tabindex', '-1'); sh.setAttribute('aria-labelledby', h.id); }
  const f = bg.querySelector('input[data-autofocus]');
  setTimeout(() => { (f || h || sh).focus({ preventScroll: true }); }, f ? 250 : 30);
  if (!had) afterBack(() => { try { history.pushState({ sheet: 1 }, '', location.href); } catch (e) { } });
}
// A Back started by closeSheet is still on its way: push new history only after it lands, so Back never jumps tabs.
let afterPop = null;
function afterBack(f) { if (ignorePop) { const prev = afterPop; afterPop = () => { if (prev) prev(); f(); }; } else f(); }
function removeSheet() { stopScan(); if (typeof stopMv === 'function') stopMv(); const s = $('.sheet-bg'); if (s) s.remove(); document.body.style.overflow = ''; }
function closeSheet() {
  if (!$('.sheet-bg')) return;
  removeSheet();
  if (lastFocus && document.contains(lastFocus)) try { lastFocus.focus({ preventScroll: true }); } catch (e) { }
  lastFocus = null;
  if (history.state && history.state.sheet) { ignorePop = true; history.back(); }
}
function scene(html, cls, ms) {
  const old = $('.scene'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'scene ' + (cls || '');
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = html;
  document.body.appendChild(el);
  el.addEventListener('keydown', e => trapTab(e, el));
  setTimeout(() => { const btn = el.querySelector('button'); if (btn) btn.focus({ preventScroll: true }); }, 50);
  if (ms) setTimeout(() => { if (el.isConnected) el.remove(); }, ms);
  return el;
}
// Dark or white text, whichever reads better on a background colour.
function inkOn(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ''); if (!m) return '#fff';
  const lum = [0, 2, 4].map(i => { const c = parseInt(m[1].substr(i, 2), 16) / 255; return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); });
  const L = 0.2126 * lum[0] + 0.7152 * lum[1] + 0.0722 * lum[2];
  return (L + 0.05) / (0.0145 + 0.05) >= (1.05 / (L + 0.05)) ? '#2A1D14' : '#fff';
}
function pop(charName, title, body, color, undo) {
  const old = $('.pop'); if (old) old.remove();
  const el = document.createElement('div');
  el.className = 'pop'; el.setAttribute('role', 'status');
  el.style.background = color || '#F2A93B'; el.style.color = inkOn(color || '#F2A93B');
  el.innerHTML = (charName === 'buddy' ? '<span class="pop-bud">' + buddySvg(BD, 60) + '</span>' : charFig(charName, 64)) + '<div class="pop-t"><b>' + esc(title) + '</b><div>' + esc(body) + '</div></div>' +
    (undo ? '<button class="pop-undo" type="button">' + esc(t('undo')) + '</button>' : '');
  el.addEventListener('click', () => el.remove());
  if (undo) el.querySelector('.pop-undo').addEventListener('click', e => { e.stopPropagation(); el.remove(); undo(); });
  document.body.appendChild(el);
  setTimeout(() => el.remove(), undo ? 4500 : 2800);
}
async function saveFile(name, data, mime) {
  if (inFrame) {
    try {
      const c = window.claude;
      const d = c && typeof c.use === 'function' ? await c.use('downloads') : null;
      if (d) { await d.save({ filename: name, data }); toast(t('saved')); return true; }
    } catch (e) { if (e && e.code === 'declined') return false; }
    toast(t('downloadFail')); return false;
  }
  try {
    const url = URL.createObjectURL(new Blob([data], { type: mime }));
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 2000);
    return true;
  } catch (e) { toast(t('downloadFail')); return false; }
}

/* ---------- photos (on this phone only) ---------- */
const PDB = {
  db: null,
  open() {
    if (this.db) return Promise.resolve(this.db);
    return new Promise((res, rej) => {
      try {
        const r = indexedDB.open('forkyeah', 1);
        r.onupgradeneeded = () => r.result.createObjectStore('photos', { keyPath: 'week' });
        r.onsuccess = () => res(this.db = r.result);
        r.onerror = () => rej(r.error);
      } catch (e) { rej(e); }
    });
  },
  async tx(mode, fn) {
    const db = await this.open();
    return new Promise((res, rej) => {
      const tr = db.transaction('photos', mode), r = fn(tr.objectStore('photos'));
      tr.oncomplete = () => res(r && r.result); tr.onerror = () => rej(tr.error);
    });
  },
  all() { return this.tx('readonly', s => s.getAll()); },
  put(rec) { return this.tx('readwrite', s => s.put(rec)); },
  del(week) { return this.tx('readwrite', s => s.delete(week)); },
  clear() { return this.tx('readwrite', s => s.clear()); }
};
async function loadPhotos() {
  try { S.photos = ((await PDB.all()) || []).sort((a, b) => a.week < b.week ? -1 : 1); } catch (e) { S.photos = []; }
  if (ui.tab === 'progress') render();
}
function shrinkImage(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const sc = Math.min(1, 900 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * sc); c.height = Math.round(img.height * sc);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url); res(c.toDataURL('image/jpeg', 0.82));
    };
    img.onerror = e => { URL.revokeObjectURL(url); rej(e); };
    img.src = url;
  });
}

/* ---------- streaks, tips, badges ---------- */
const active = date => { const l = S.logs[date]; return !!(l && (Object.values(l.done || {}).some(Boolean) || (l.extras || []).length || (l.moves || []).length)); };
// A day saved by a shield keeps the streak going but doesn't add to it.
function streak() {
  let n = 0, d = today(), guard = 0;
  if (!active(d)) d = addDays(d, -1);
  while (guard++ < 5000) { if (active(d)) n++; else if (!K.used.includes(d)) break; d = addDays(d, -1); }
  return n;
}
const daysShowed = () => Object.keys(S.logs).filter(active).length;
const missedYesterday = () => Object.keys(S.logs).some(active) && !active(today()) && !active(addDays(today(), -1)) && !K.used.includes(addDays(today(), -1));
let tipSeed = 0;
function pickTip(m) {
  const hr = new Date().getHours(), L2 = lang() === 'ar' ? 1 : 0;
  const done = m.meals.filter(x => x.done).length, n = m.meals.length;
  const pool = [];
  const add = (k, w) => { for (let i = 0; i < (w || 1); i++) pool.push(k); };
  if (missedYesterday()) add('back', 4);
  if (n && done === n) add('done', 4);
  const st = streak(); if (st >= 2) add('streak', 2);
  const l = S.logs[today()] || {};
  const wantGlasses = Math.round(glassesGoal() * Math.min(1, Math.max(0, (hr - 8) / 12)));
  if ((l.water || 0) < wantGlasses - 1) add('water', 2);
  if (hr >= 12 && (l.steps || 0) < S.settings.stepsGoal / 2) add('steps');
  add(hr < 12 ? 'morning' : hr < 17 ? 'midday' : 'evening', 3);
  add('general', 2);
  const cat = pool[(tipSeed + new Date().getDate()) % pool.length];
  const list = TIPS[cat];
  const tip = list[(tipSeed * 7 + new Date().getDate() + hr) % list.length][L2];
  return tip.replace('{n}', st).replace('{m}', st + 1);
}
function bestStreak() {
  const ds = Object.keys(S.logs).filter(active).sort(); let best = 0, run = 0, prev = null;
  ds.forEach(d => { run = prev && diffDays(prev, d) === 1 ? run + 1 : 1; best = Math.max(best, run); prev = d; });
  return best;
}
const HABITS = [['slow', 'habSlow'], ['pause', 'habPause'], ['focus', 'habFocus']];
const habitDay = l => !!l && HABITS.every(h => (l.habits || {})[h[0]]);
function badgeCounts() {
  const logs = Object.values(S.logs);
  return {
    first: logs.reduce((n, l) => n + Object.values(l.done || {}).filter(Boolean).length, 0),
    fullday: logs.filter(l => l.full).length,
    streak: bestStreak(),
    water: logs.filter(l => (l.water || 0) >= glassesGoal()).length,
    steps: logs.filter(l => (l.steps || 0) >= S.settings.stepsGoal).length,
    weigh: new Set(S.weights.map(w => addDays(w.d, -((pISO(w.d).getDay() + 6) % 7)))).size,
    photo: S.photos.length,
    cart: Object.values(S.gro).filter(g => g.complete).length,
    habit: logs.filter(habitDay).length,
    move: logs.filter(l => movedMin(l) >= 10).length
  };
}
const badgeLevel = (b, n) => b[7].filter(x => n >= x).length;
function checkBadges() {
  const c = badgeCounts(); let fresh = null;
  BADGES.forEach(b => { const lv = badgeLevel(b, c[b[0]]); const was = typeof S.badges[b[0]] === 'number' ? S.badges[b[0]] : 0; if (lv > was) { S.badges[b[0]] = lv; fresh = [b, lv]; } });
  if (fresh) { save('badges'); const [b, lv] = fresh; setTimeout(() => toast(t('badgeNew', { b: LL(b[1], b[2]) + ' · ' + LL(TIER_NAMES[lv - 1][0], TIER_NAMES[lv - 1][1]) })), 900); }
  earnShield();
}
/* ---------- v3: garden, daily quests and streak shields ----------
   Research: logging most days is what drives results; a kind streak (with a freeze) keeps people going;
   caring for something that grows (Finch) motivates without shame; small daily quests (Habitica) give clear goals.
   New saved data: 'kind' = { n: shields held, used: [dates a shield saved], earned: [dates a shield was earned] }.
   Everything else is worked out from the logs you already have, so old data keeps working. */
const K = Object.assign({ n: 1, used: [], earned: [] }, store.get('kind', {}));
const saveKind = () => store.set('kind', K);
const MAX_SHIELDS = 2, SHIELD_EVERY = 7;
const PETALS = ['#F2A93B', '#E0546A', '#5AB4E5', '#A07FD8', '#F07A3E', '#E36FA6', '#F6C445'];
const dSeed = date => { let h = 7; for (const c of String(date)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
const petalFor = date => PETALS[dSeed(date) % PETALS.length];
const QUESTS = {
  meal: [
    ['m2', 'qMeal2', l => Object.values(l.done || {}).filter(Boolean).length, () => 2],
    ['m3', 'qMeal3', l => Object.values(l.done || {}).filter(Boolean).length, () => 3]
  ],
  body: [
    ['wh', 'qWaterHalf', l => l.water || 0, () => Math.max(2, Math.ceil(glassesGoal() / 2))],
    ['wf', 'qWaterFull', l => l.water || 0, () => glassesGoal()],
    ['st', 'qStepsHalf', l => l.steps || 0, () => Math.round(S.settings.stepsGoal / 2 / 500) * 500 || 2000],
    ['mv', 'qMove', l => movedMin(l), () => 10],
    ['mv', 'qMove', l => movedMin(l), () => 10]
  ],
  mind: [
    ['slow', 'habSlow', l => (l.habits || {}).slow ? 1 : 0, () => 1],
    ['pause', 'habPause', l => (l.habits || {}).pause ? 1 : 0, () => 1],
    ['focus', 'habFocus', l => (l.habits || {}).focus ? 1 : 0, () => 1],
    ['h2', 'qHabits2', l => HABITS.filter(h => (l.habits || {})[h[0]]).length, () => 2]
  ]
};
function questsFor(date) {
  const sd = dSeed(date), l = S.logs[date] || {};
  return ['meal', 'body', 'mind'].map((g, i) => {
    const pool = QUESTS[g], q = pool[(sd >> (i * 3)) % pool.length];
    const goal = q[3](), have = Math.min(goal, q[2](l));
    return { g, id: q[0], key: q[1], goal, have, done: have >= goal };
  });
}
const stageOf = date => questsFor(date).filter(q => q.done).length; // 0 seed, 1 sprout, 2 bud, 3 bloom
function useShields() {
  if (!Object.keys(S.logs).some(active)) return 0;
  const gap = []; let d = addDays(today(), -1);
  while (!active(d) && !K.used.includes(d) && gap.length < 3) { gap.push(d); d = addDays(d, -1); }
  if (!gap.length || gap.length > K.n) return 0;
  if (!active(d) && !K.used.includes(d)) return 0; // nothing to protect
  if (diffDays(S.settings.start || d, d) < 0) return 0;
  K.n -= gap.length; K.used.push(...gap); saveKind();
  return gap.length;
}
function earnShield() {
  const st = streak();
  if (!st || st % SHIELD_EVERY || K.n >= MAX_SHIELDS || K.earned.includes(today()) || !active(today())) return;
  K.n++; K.earned.push(today()); saveKind();
  setTimeout(() => pop('zaytoun', t('shieldEarnTitle'), t('shieldEarnBody', { n: st }), '#7A9A3A'), 1200);
}

/* plant drawings: one pot, four growth stages */
function plantSvg(stage, petal, size, opts) {
  const o = opts || {};
  const pot = o.empty ? '<path d="M20 70h40l-5 26H25z" fill="none" stroke="#D9C2A6" stroke-width="2.5" stroke-dasharray="4 3"/>'
    : '<path d="M22 72h36l-4.5 24h-27z" fill="#C2552C"/><rect x="18" y="66" width="44" height="9" rx="3" fill="#D86A3D"/><path d="M27 80h26" stroke="#A8441F" stroke-width="2" stroke-linecap="round" opacity=".5"/>';
  const soil = o.empty ? '' : '<ellipse cx="40" cy="67" rx="19" ry="3.5" fill="#6B4A33"/>';
  const leaf = (x, y, r, s) => '<path d="M0 0c4-7 13-9 18-6-3 6-11 10-18 6z" fill="' + (s ? '#7BB548' : '#5E9A3A') + '" transform="translate(' + x + ' ' + y + ') rotate(' + r + ')"/>';
  let p = '';
  if (o.shield) p = '<path d="M40 30l13 5v10c0 9-6 15-13 18-7-3-13-9-13-18V35z" fill="#5AB4E5"/><path d="M34 46l4 4 8-9" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>';
  else if (o.empty || o.future) p = '';
  else if (stage === 0) p = '<ellipse cx="40" cy="64" rx="5" ry="3.5" fill="#9C6B3E"/><path d="M40 61c0-3 1-5 3-6" stroke="#7BB548" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  else if (stage === 1) p = '<path d="M40 66V50" stroke="#5E9A3A" stroke-width="4" stroke-linecap="round"/>' + leaf(40, 52, -150, 1) + leaf(40, 52, -30, 0);
  else if (stage === 2) p = '<path d="M40 66V30" stroke="#5E9A3A" stroke-width="4" stroke-linecap="round"/>' + leaf(40, 58, -155, 0) + leaf(40, 50, -25, 1) + leaf(40, 42, -150, 1) +
    '<path d="M40 20c6 4 7 11 0 14-7-3-6-10 0-14z" fill="' + petal + '"/><path d="M36 31c2 3 6 3 8 0" stroke="#5E9A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>';
  else {
    let pt = ''; for (let i = 0; i < 6; i++) pt += '<ellipse cx="40" cy="12" rx="6.5" ry="10" fill="' + petal + '" transform="rotate(' + (i * 60) + ' 40 24)"/>';
    p = '<path d="M40 66V30" stroke="#5E9A3A" stroke-width="4" stroke-linecap="round"/>' + leaf(40, 58, -155, 0) + leaf(40, 50, -25, 1) + leaf(40, 42, -150, 1) + leaf(40, 38, -28, 0) +
      '<g class="bloom">' + pt + '<circle cx="40" cy="24" r="7" fill="#FFE7A8"/><circle cx="40" cy="24" r="7" fill="none" stroke="#F2A93B" stroke-width="2"/></g>';
  }
  return '<svg viewBox="0 0 80 100" width="' + size + '" height="' + Math.round(size * 1.25) + '" aria-hidden="true"' + (o.future ? ' opacity=".35"' : '') + '><g class="plant">' + p + '</g>' + soil + pot + '</svg>';
}
const QICON = { meal: 'plate', body: 'drop', mind: 'leaf' };
const QGLYPH = {
  plate: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="#FFFDF7" stroke="#B8481F" stroke-width="2.4"/><circle cx="12" cy="12" r="4.5" fill="#F2A93B"/></svg>',
  drop: '<svg viewBox="0 0 24 28" width="20" height="22" aria-hidden="true"><path d="M12 2S3 13 3 19a9 9 0 0 0 18 0C21 13 12 2 12 2z" fill="#5AB4E5"/></svg>',
  leaf: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 20C4 9 11 4 21 3c0 10-6 17-17 17z" fill="#7BB548"/><path d="M5 19c4-5 8-8 12-11" stroke="#4E7F2C" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
};
let lastStage = null;
const daysTxt = n => lang() === 'ar' ? (n === 1 ? 'يوم واحد' : n === 2 ? 'يومان' : n <= 10 ? n + ' أيام' : n + ' يومًا') : (n === 1 ? '1 day' : n + ' days');
function gardenHTML(m) {
  const date = today(), qs = questsFor(date), stage = qs.filter(q => q.done).length, petal = petalFor(date);
  const grew = lastStage != null && stage > lastStage; lastStage = stage;
  const stageTxt = t(['gStage0', 'gStage1', 'gStage2', 'gStage3'][stage]);
  let h = '<section class="garden" aria-label="' + esc(t('gardenTitle')) + '">' +
    '<div class="g-scene"><div class="g-sun" aria-hidden="true"></div><div class="g-hill" aria-hidden="true"></div>' +
    '<div class="g-ground"><button class="g-buddy' + (grew ? ' watering' : '') + '" data-act="buddy" aria-label="' + esc(t('buddyOpen', { n: buddyName() })) + '">' + buddySvg(BD, 96, { water: grew || stage > 0 }) + '</button>' +
    '<div class="g-pot' + (grew ? ' grew' : '') + '">' + plantSvg(stage, petal, 104) + '<span class="g-stage">' + esc(stageTxt) + '</span></div></div></div>';
  // the week: one pot per day
  h += '<ol class="g-week" aria-label="' + esc(t('gWeek')) + '">';
  for (let i = 6; i >= 0; i--) {
    const d = addDays(date, -i), isT = i === 0, act = active(d), shield = K.used.includes(d);
    const st = act ? stageOf(d) : 0;
    const lbl = shield ? t('gDayShield') : act ? t(st === 3 ? 'gDayBloom' : 'gDayGrew') : isT ? t('gDayToday') : t('gDayRest');
    h += '<li class="' + (isT ? 'is-today' : '') + '"><span class="sr">' + esc(prettyDate(d) + ': ' + lbl) + '</span>' +
      plantSvg(isT ? stage : st, petalFor(d), 34, { shield, empty: !act && !shield && !isT }) +
      '<b aria-hidden="true">' + esc(pISO(d).toLocaleDateString(LOC(), { weekday: 'narrow' })) + '</b></li>';
  }
  h += '</ol>';
  // quests
  h += '<div class="g-quests"><div class="row between"><span class="h3">' + esc(t('questsTitle')) + '</span><span class="small b g-count">' + esc(t('questsDone', { a: stage, b: 3 })) + '</span></div>';
  qs.forEach(q => {
    const lbl = t(q.key, { n: fmt(q.goal) });
    let act = '';
    if (!q.done && q.g === 'body' && q.id !== 'st' && q.id !== 'mv') act = '<button class="btn sec sm g-go" data-act="qWater">' + esc(t('qAddGlass')) + '</button>';
    else if (!q.done && q.g === 'mind' && q.id !== 'h2') act = '<button class="btn sec sm g-go" data-act="habit" data-k="' + q.id + '">' + esc(t('qDidIt')) + '</button>';
    else if (!q.done && q.g === 'meal') act = '<button class="btn sec sm g-go" data-act="qPath">' + esc(t('qToPath')) + '</button>';
    else if (!q.done && q.id === 'mv') act = '<button class="btn sec sm g-go" data-act="mvOpen" data-v="' + mvPick(date).id + '">' + esc(t('mvStart')) + '</button>';
    else if (!q.done && q.id === 'st') act = '<button class="btn sec sm g-go" data-act="steps">' + esc(t('addSteps')) + '</button>';
    h += '<div class="g-q' + (q.done ? ' done' : '') + '"><span class="g-ic">' + (q.done ? UI.check : QGLYPH[QICON[q.g]]) + '</span><span class="flex1"><span class="b block">' + esc(lbl) + '</span>' +
      (q.goal > 1 ? '<span class="g-meter"><i style="width:' + Math.round(q.have / q.goal * 100) + '%"></i></span><span class="tiny muted b">' + fmt(q.have) + ' / ' + fmt(q.goal) + '</span>' : '') + '</span>' + act + '</div>';
  });
  h += '<p class="tiny muted b" style="margin:8px 2px 0">' + esc(stage === 3 ? t('questsAll') : t('questsHint')) + '</p></div></section>';
  return h;
}
function shieldScene(n) {
  scene('<div class="sc-body">' + charFig('mayya', 190) + '<div class="sc-name">' + esc(t('shieldSceneName')) + '</div><div class="bubble big"><b>' + esc(t('shieldUsedTitle', { s: streak() })) + '</b><p>' + esc(t(n > 1 ? 'shieldUsedBody2' : 'shieldUsedBody', { n, left: K.n })) + '</p></div></div><div class="sc-foot"><button class="btn pri block" data-act="closeScene">' + esc(t('startToday')) + '</button></div>', 'cream');
}

/* ---------- v3: your buddy (named, dressed up, unlocks hats as your garden blooms) ----------
   New saved data: 'buddy' = { name, color, shape, hat }. */
const BUDDY_DEF = { name: '', color: '#F24E12', shape: 'fork', hat: 'none' };
const BD = Object.assign({}, BUDDY_DEF, store.get('buddy', {}));
const saveBuddy = () => store.set('buddy', BD);
const BUDDY_COLORS = [['#F24E12', 'cPom'], ['#1E9BF0', 'cTurq'], ['#F2A93B', 'cSaffron'], ['#E07A4F', 'cApricot'], ['#7BB548', 'cLeaf'], ['#5AB4E5', 'cSky'], ['#E0546A', 'cBerry'], ['#A07FD8', 'cLilac']];
const BUDDY_SHAPES = [['fork', 'sFork'], ['round', 'sRound'], ['bean', 'sBean'], ['drop', 'sDrop']];
const HATS = [['none', 'hNone', 0], ['sprout', 'hSprout', 0], ['beanie', 'hBeanie', 0], ['chef', 'hChef', 3], ['sunhat', 'hSunhat', 7], ['flowers', 'hFlowers', 14], ['crown', 'hCrown', 30]];
const LEVELS = [[0, 'lv0'], [3, 'lv1'], [7, 'lv2'], [14, 'lv3'], [30, 'lv4']];
function bloomCount() { return Object.keys(S.logs).filter(d => d <= today() && active(d) && stageOf(d) === 3).length; }
const buddyLevel = n => LEVELS.filter(l => n >= l[0]).length - 1;
const buddyName = () => BD.name || t('buddyDefault');
function buddySvg(b, size, opts) {
  const o = opts || {}, c = b.color, d = shade(c, 0.78), ink = '#0F3B33';
  const top = { round: 44, bean: 36, drop: 30, fork: 14 }[b.shape] || 44;
  const body = b.shape === 'fork' ? [30, 49, 68, 87].map(x => '<rect x="' + (x - 6) + '" y="14" width="13" height="48" rx="6.5" fill="' + c + '"/>').join('') + '<path d="M18 62Q18 50 30 50H90Q102 50 102 62V82Q102 116 72 118H48Q18 116 18 82Z" fill="' + c + '"/>'
    : b.shape === 'bean' ? '<rect x="28" y="36" width="64" height="84" rx="32" fill="' + c + '"/>'
    : b.shape === 'drop' ? '<path d="M60 28C60 28 22 66 22 88a38 34 0 0 0 76 0C98 66 60 28 60 28Z" fill="' + c + '"/>'
    : '<ellipse cx="60" cy="82" rx="40" ry="38" fill="' + c + '"/>';
  const feet = '<ellipse cx="46" cy="121" rx="11" ry="6" fill="' + d + '"/><ellipse cx="74" cy="121" rx="11" ry="6" fill="' + d + '"/>';
  const belly = '<ellipse cx="60" cy="98" rx="22" ry="15" fill="#fff" opacity=".3"/>';
  const face = '<circle cx="47" cy="76" r="8.5" fill="#fff"/><circle cx="73" cy="76" r="8.5" fill="#fff"/><circle cx="48.5" cy="77.5" r="4.6" fill="' + ink + '"/><circle cx="74.5" cy="77.5" r="4.6" fill="' + ink + '"/><circle cx="50" cy="75.5" r="1.6" fill="#fff"/><circle cx="76" cy="75.5" r="1.6" fill="#fff"/>' +
    '<ellipse cx="37" cy="89" rx="6" ry="3.6" fill="#F28C8C" opacity=".75"/><ellipse cx="83" cy="89" rx="6" ry="3.6" fill="#F28C8C" opacity=".75"/><path d="M52 90q8 8 16 0" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
  const armL = o.cheer ? '<path class="arm-l" d="M26 84q-12-8-12-24" stroke="' + d + '" stroke-width="8" fill="none" stroke-linecap="round"/>' : '<path d="M24 88q-10 4-8 14" stroke="' + d + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
  const armR = o.water ? '<path d="M94 86q10-2 14-8" stroke="' + d + '" stroke-width="8" fill="none" stroke-linecap="round"/><g transform="translate(100 60) rotate(18)"><rect x="0" y="6" width="22" height="18" rx="5" fill="#8FB7CF"/><path d="M22 10l14-8" stroke="#8FB7CF" stroke-width="5" stroke-linecap="round"/><path d="M4 6q7-10 14 0" stroke="#6E98B2" stroke-width="3" fill="none"/></g>'
    : o.cheer ? '<path class="arm-r" d="M94 84q12-8 12-24" stroke="' + d + '" stroke-width="8" fill="none" stroke-linecap="round"/>'
    : '<path d="M96 88q10 4 8 14" stroke="' + d + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
  const y = top;
  const HAT = {
    none: '',
    sprout: '<path d="M60 ' + y + 'v-14" stroke="#5E9A3A" stroke-width="4" stroke-linecap="round"/><path d="M60 ' + (y - 12) + 'c-4-9-14-10-18-6 3 7 11 9 18 6z" fill="#7BB548"/><path d="M60 ' + (y - 14) + 'c4-9 14-10 18-6-3 7-11 9-18 6z" fill="#5E9A3A"/>',
    beanie: '<path d="M32 ' + (y + 10) + 'a28 24 0 0 1 56 0z" fill="#E0546A"/><rect x="30" y="' + (y + 6) + '" width="60" height="9" rx="4.5" fill="#B83A50"/><circle cx="60" cy="' + (y - 16) + '" r="7" fill="#FFE7A8"/>',
    chef: '<rect x="42" y="' + (y - 4) + '" width="36" height="14" rx="3" fill="#fff" stroke="#E2D2BE" stroke-width="2"/><path d="M40 ' + (y - 2) + 'c-10-4-6-20 6-16 2-10 22-10 26 0 12-4 16 12 6 16z" fill="#fff" stroke="#E2D2BE" stroke-width="2"/>',
    sunhat: '<ellipse cx="60" cy="' + (y + 8) + '" rx="42" ry="9" fill="#E9C77B"/><path d="M38 ' + (y + 8) + 'a22 20 0 0 1 44 0z" fill="#F3D88F"/><rect x="38" y="' + (y + 1) + '" width="44" height="6" fill="#E0546A"/>',
    flowers: [36, 60, 84].map((x, i) => { const yy = y + (i === 1 ? -2 : 6); return [0, 72, 144, 216, 288].map(r => '<ellipse cx="' + x + '" cy="' + (yy - 5) + '" rx="3.6" ry="5.5" fill="' + ['#F6C445', '#E36FA6', '#5AB4E5'][i] + '" transform="rotate(' + r + ' ' + x + ' ' + yy + ')"/>').join('') + '<circle cx="' + x + '" cy="' + yy + '" r="3" fill="#fff"/>'; }).join(''),
    crown: '<path d="M38 ' + (y + 6) + 'l-2-24 12 10 12-16 12 16 12-10-2 24z" fill="#F6C445" stroke="#D9A21E" stroke-width="2.5" stroke-linejoin="round"/><circle cx="60" cy="' + (y - 6) + '" r="3.5" fill="#E0546A"/>'
  };
  const drops = o.water ? '<g class="drops"><circle cx="138" cy="72" r="2.6" fill="#5AB4E5"/><circle cx="144" cy="80" r="2.2" fill="#5AB4E5"/><circle cx="140" cy="90" r="2.4" fill="#5AB4E5"/></g>' : '';
  const vbw = o.water ? 156 : 120;
  return '<svg viewBox="0 0 ' + vbw + ' 130" width="' + Math.round(size * vbw / 120) + '" height="' + size + '" ' + (o.label ? 'role="img" aria-label="' + esc(o.label) + '"' : 'aria-hidden="true"') + '><g class="bud-body">' + armL + feet + body + belly + face + armR + (HAT[b.hat] || '') + '</g>' + drops + '</svg>';
}
function openBuddy() {
  const n = bloomCount(), lv = buddyLevel(n), next = LEVELS[lv + 1];
  const opt = (act, v, on, inner, lbl, locked) => '<button class="bopt' + (on ? ' sel' : '') + (locked ? ' locked' : '') + '" data-act="' + act + '" data-v="' + v + '" aria-pressed="' + on + '"' + (locked ? ' aria-disabled="true"' : '') + ' aria-label="' + esc(lbl) + '">' + inner + '</button>';
  sheet('<div class="h2">' + esc(t('buddyTitle')) + '</div>' +
    '<div class="bud-hero">' + buddySvg(BD, 130, { label: buddyName() }) + '<div><div class="h3">' + esc(buddyName()) + '</div><div class="small b g-lv">' + esc(t(LEVELS[lv][1])) + '</div>' +
    '<div class="tiny muted b" style="margin-top:4px">' + esc(next ? t('lvNext', { n: next[0] - n }) : t('lvTop')) + '</div></div></div>' +
    '<label class="field"><span>' + esc(t('buddyNameLbl')) + '</span><input class="inp" id="budName" maxlength="20" placeholder="' + esc(t('buddyNamePh')) + '" value="' + esc(BD.name) + '"></label>' +
    '<div class="field"><span>' + esc(t('buddyColour')) + '</span><div class="bgrid">' + BUDDY_COLORS.map(x => opt('budColor', x[0], BD.color === x[0], '<span class="sw" style="background:' + x[0] + '"></span>', t(x[1]))).join('') + '</div></div>' +
    '<div class="field"><span>' + esc(t('buddyShape')) + '</span><div class="bgrid">' + BUDDY_SHAPES.map(x => opt('budShape', x[0], BD.shape === x[0], buddySvg(Object.assign({}, BD, { shape: x[0], hat: 'none' }), 46), t(x[1]))).join('') + '</div></div>' +
    '<div class="field"><span>' + esc(t('buddyHat')) + '</span><div class="bgrid">' + HATS.map(x => { const locked = n < x[2]; return opt('budHat', x[0], BD.hat === x[0], buddySvg(Object.assign({}, BD, { hat: x[0] }), 46) + (locked ? '<span class="lockt">' + esc(t('hatAt', { n: x[2] })) + '</span>' : ''), t(x[1]) + (locked ? ', ' + t('hatAt', { n: x[2] }) : ''), locked); }).join('') + '</div></div>' +
    '<button class="btn pri block" style="margin-top:16px" data-act="budDone">' + esc(t('done')) + '</button>');
}
/* ---------- v3: Move (no-gym workouts) ----------
   Simple home and outdoor sessions with a guided timer, plus a quick log for anything else.
   New saved data: logs[date].moves = [{ id, min, n? }] (n = name for "other" activities). Additive. */
const MV_REST = (s) => ({ n: 'mvRest', s, how: 'mvRestHow', rest: 1 });
const mvRounds = (k, list) => { const out = []; for (let r = 0; r < k; r++) list.forEach(x => out.push(x)); return out; };
const MOVES = [
  { id: 'wake', where: 'home', kit: 'mvKitChair', color: '#F2A93B', steps: [
    { n: 'mvMarch', s: 60, how: 'mvMarchHow' }, { n: 'mvArms', s: 30, how: 'mvArmsHow' },
    { n: 'mvSit', s: 45, how: 'mvSitHow', easy: 'mvSitEasy' }, { n: 'mvWallPush', s: 45, how: 'mvWallPushHow', easy: 'mvWallPushEasy' },
    { n: 'mvSide', s: 30, how: 'mvSideHow' }, { n: 'mvCalf', s: 30, how: 'mvCalfHow', easy: 'mvCalfEasy' }, { n: 'mvBreathe', s: 60, how: 'mvBreatheHow' }] },
  { id: 'living', where: 'home', kit: 'mvKitChairWall', color: '#F24E12', steps: [{ n: 'mvMarch', s: 60, how: 'mvMarchHow' }].concat(mvRounds(2, [
    { n: 'mvSit', s: 40, how: 'mvSitHow', easy: 'mvSitEasy' }, MV_REST(20), { n: 'mvWallPush', s: 40, how: 'mvWallPushHow', easy: 'mvWallPushEasy' }, MV_REST(20),
    { n: 'mvBridge', s: 40, how: 'mvBridgeHow', easy: 'mvBridgeEasy' }, MV_REST(20), { n: 'mvKnee', s: 40, how: 'mvKneeHow', easy: 'mvKneeEasy' }, MV_REST(20)])).concat([{ n: 'mvStretchEnd', s: 60, how: 'mvStretchEndHow' }]) },
  { id: 'stretch', where: 'home', kit: 'mvKitChair', color: '#E36FA6', steps: [
    { n: 'mvNeck', s: 40, how: 'mvNeckHow' }, { n: 'mvShoulder', s: 40, how: 'mvShoulderHow' }, { n: 'mvChest', s: 40, how: 'mvChestHow' },
    { n: 'mvSide', s: 60, how: 'mvSideHow' }, { n: 'mvCatCow', s: 60, how: 'mvCatCowHow' }, { n: 'mvHam', s: 60, how: 'mvHamHow' },
    { n: 'mvCalfSt', s: 60, how: 'mvCalfStHow' }, { n: 'mvHip', s: 60, how: 'mvHipHow' }, { n: 'mvBreathe', s: 60, how: 'mvBreatheHow' }] },
  { id: 'dance', where: 'home', kit: 'mvKitMusic', color: '#E0546A', steps: [
    { n: 'mvSong1', s: 200, how: 'mvSong1How' }, { n: 'mvSong2', s: 200, how: 'mvSong2How' }, { n: 'mvSong3', s: 200, how: 'mvSong3How' }] },
  { id: 'stairs', where: 'home', kit: 'mvKitStairs', color: '#1F6FA3', steps: [{ n: 'mvFlat', s: 120, how: 'mvFlatHow' }].concat(mvRounds(3, [
    { n: 'mvUp', s: 60, how: 'mvUpHow', easy: 'mvUpEasy' }, { n: 'mvDown', s: 60, how: 'mvDownHow' }])).concat([{ n: 'mvFlatEnd', s: 120, how: 'mvFlatEndHow' }]) },
  { id: 'walk', where: 'out', kit: 'mvKitShoes', color: '#5C7A2A', steps: [
    { n: 'mvEasyWalk', s: 180, how: 'mvEasyWalkHow' }, { n: 'mvBrisk', s: 840, how: 'mvBriskHow', easy: 'mvBriskEasy' }, { n: 'mvCool', s: 180, how: 'mvCoolHow' }] },
  { id: 'park', where: 'out', kit: 'mvKitBench', color: '#2E9E8F', steps: [{ n: 'mvEasyWalk', s: 180, how: 'mvEasyWalkHow' }].concat(mvRounds(2, [
    { n: 'mvStepUp', s: 40, how: 'mvStepUpHow', easy: 'mvStepUpEasy' }, { n: 'mvWalkOn', s: 60, how: 'mvWalkOnHow' },
    { n: 'mvBenchPush', s: 40, how: 'mvBenchPushHow', easy: 'mvBenchPushEasy' }, { n: 'mvWalkOn', s: 60, how: 'mvWalkOnHow' },
    { n: 'mvCalf', s: 40, how: 'mvCalfHow', easy: 'mvCalfEasy' }, { n: 'mvWalkOn', s: 60, how: 'mvWalkOnHow' }])).concat([{ n: 'mvCool', s: 120, how: 'mvCoolHow' }]) }
];
const MV_FEEL = ['easy', 'ok', 'tough'];
const MV_OTHER = [['walk', 'mvTWalk'], ['jog', 'mvTJog'], ['bike', 'mvTBike'], ['swim', 'mvTSwim'], ['dance', 'mvTDance'], ['yoga', 'mvTYoga'], ['ball', 'mvTBall'], ['chores', 'mvTChores'], ['other', 'mvTOther']];
const mvById = id => MOVES.find(w => w.id === id);
const mvSecs = w => w.steps.reduce((n, x) => n + x.s, 0);
const mvMins = w => Math.round(mvSecs(w) / 60);
const mvName = w => t('mv_' + w.id);
const movedMin = l => ((l && l.moves) || []).reduce((n, m) => n + (m.min || 0), 0);
const mvPick = date => MOVES[(dSeed(date) >> 4) % MOVES.length];
const mvLabel = m => m.n ? m.n : mvById(m.id) ? mvName(mvById(m.id)) : t('mvTOther');
const mvMeta = w => t('mvMeta', { m: mvMins(w), w: t(w.where === 'out' ? 'mvOut' : 'mvHome') });
const MV_GLYPH = {
  home: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" fill="currentColor"/></svg>',
  out: '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><circle cx="17" cy="6" r="3.2" fill="currentColor"/><path d="M2 20l6-9 4 5 3-3 7 7z" fill="currentColor"/></svg>'
};

const mvBusyWeek = date => { let n = 0; for (let i = 1; i <= 6; i++) if (movedMin(S.logs[addDays(date, -i)]) >= 10) n++; return n >= 4; };
function moveCard(date, onPage) {
  const l = S.logs[date] || {}, mv = l.moves || [], mins = movedMin(l), w = mvPick(date);
  let h = '<section class="card move-card"><div class="row between"><span class="h3">' + esc(t('mvTitle')) + '</span><span class="h3 mv-ink">' + esc(t('mvToday', { n: mins })) + '</span></div>' +
    '<div class="mv-hero" style="--mv:' + w.color + '"><div class="mv-bud" aria-hidden="true">' + buddySvg(BD, 74, { cheer: 1 }) + '</div><div class="flex1"><div class="tiny b mv-tag">' + esc(t('mvPickToday')) + '</div>' +
    '<div class="h3">' + esc(mvName(w)) + '</div><div class="small b muted row" style="gap:6px">' + MV_GLYPH[w.where] + esc(mvMeta(w)) + '</div>' +
    (mv.some(m => m.id === w.id) ? '<div class="row" style="gap:8px;margin-top:8px"><span class="mv-donechip">' + UI.check + esc(t('mvPickDone')) + '</span><button class="btn sec sm" data-act="mvOpen" data-v="' + w.id + '">' + esc(t('mvAgain')) + '</button></div>'
      : '<button class="btn pri sm" style="margin-top:8px" data-act="mvOpen" data-v="' + w.id + '">' + esc(t('mvStart')) + '</button>') + '</div></div>';
  if (mv.length) h += '<div class="stack" style="margin-top:10px;gap:8px">' + mv.map((m, i) => '<div class="xrow"><span class="mv-dot" aria-hidden="true">' + UI.check + '</span><span class="flex1"><span class="b block">' + esc(mvLabel(m)) + '</span>' + (m.feel ? '<span class="tiny muted b">' + esc(t('mvFeel_' + m.feel)) + '</span>' : '') + '</span><span class="b">' + esc(t('mvMin', { n: m.min })) + '</span><button class="iconbtn" data-act="mvDel" data-i="' + i + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button></div>').join('') + '</div>';
  h += (onPage ? '<button class="btn sec sm block" style="margin-top:10px" data-act="mvLog">' + esc(t('mvLogBtn')) + '</button>' : '<div class="grid2" style="margin-top:10px"><button class="btn sec sm" data-act="mvLib">' + esc(t('mvMore')) + '</button><button class="btn sec sm" data-act="mvLog">' + esc(t('mvLogBtn')) + '</button></div>') +
    '<p class="small muted b" style="margin:10px 0 0">' + esc(mins >= 30 ? t('mvLine30') : mins ? t('mvLineSome') : mvBusyWeek(date) ? t('mvLineRest') : t('mvLineNone')) + '</p></section>';
  return h;
}
function mvLibrary() {
  sheet('<div class="h2">' + esc(t('mvLibTitle')) + '</div><p class="small muted b">' + esc(t('mvLibSub')) + '</p>' + mvListHTML() +
    '<div class="hr"></div><button class="btn sec block" data-act="mvLog">' + esc(t('mvLogBtn')) + '</button>');
}
function mvListHTML() {
  const f = ui.mvWhere || 'all';
  const list = MOVES.filter(w => f === 'all' || w.where === f);
  return (    '<div class="chips" role="group" aria-label="' + esc(t('mvWhere')) + '">' + [['all', 'mvAll'], ['home', 'mvHome'], ['out', 'mvOut']].map(x => '<button class="chip' + (f === x[0] ? ' on' : '') + '" aria-pressed="' + (f === x[0]) + '" data-act="mvWhere" data-v="' + x[0] + '">' + esc(t(x[1])) + '</button>').join('') + '</div>' +
    '<div class="stack" style="margin-top:12px;gap:10px">' + list.map(w => '<button class="mv-item" style="--mv:' + w.color + '" data-act="mvOpen" data-v="' + w.id + '"><span class="mv-badge" aria-hidden="true">' + MV_GLYPH[w.where] + '</span><span class="flex1"><span class="b block">' + esc(mvName(w)) + '</span><span class="small muted b block">' + esc(mvMeta(w)) + ' · ' + esc(t(w.kit)) + '</span><span class="tiny muted b block">' + esc(t('mvd_' + w.id)) + '</span></span><span class="mv-min">' + mvMins(w) + '<small>' + esc(t('mvMinShort')) + '</small></span></button>').join('') + '</div>');
}
function mvIntro(id) {
  const w = mvById(id); if (!w) return;
  const uniq = []; w.steps.forEach(x => { if (!x.rest && !uniq.some(u => u.n === x.n)) uniq.push(x); });
  sheet('<div class="mv-head" style="--mv:' + w.color + '"><div class="mv-bud big" aria-hidden="true">' + buddySvg(BD, 92, { cheer: 1 }) + '</div><div><div class="h2" style="margin:0">' + esc(mvName(w)) + '</div><div class="small b row" style="gap:6px">' + MV_GLYPH[w.where] + esc(mvMeta(w)) + '</div><div class="tiny b">' + esc(t(w.kit)) + '</div></div></div>' +
    '<p class="small b" style="margin:12px 0 6px">' + esc(t('mvd_' + w.id)) + '</p>' +
    '<ol class="mv-steps">' + uniq.map(x => '<li><b>' + esc(t(x.n)) + '</b><span class="small muted b">' + esc(t(x.how)) + (x.easy ? ' ' + esc(t('mvEasier')) + ' ' + esc(t(x.easy)) : '') + '</span></li>').join('') + '</ol>' +
    '<p class="mv-safe tiny b">' + esc(t('mvSafe')) + '</p>' +
    '<button class="btn pri block" data-act="mvGo" data-v="' + w.id + '">' + esc(t('mvGoBtn', { m: mvMins(w) })) + '</button>' +
    '<button class="btn sec block" style="margin-top:10px" data-act="mvDid" data-v="' + w.id + '">' + esc(t('mvDidAlready')) + '</button>', 'mv-sheet');
}

/* guided player: works from timestamps so a locked phone doesn't lose time */
let MVP = null;
function mvBeep(f, ms) {
  if (!MVP || !MVP.sound) return;
  try {
    const ac = MVP.ac || (MVP.ac = new (window.AudioContext || window.webkitAudioContext)());
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f; o.type = 'sine'; g.gain.setValueAtTime(0.0001, ac.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + ms / 1000);
    o.connect(g); g.connect(ac.destination); o.start(); o.stop(ac.currentTime + ms / 1000 + 0.05);
  } catch (e) { }
}
function mvBuzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { } }
async function mvWake(on) {
  try {
    if (on && 'wakeLock' in navigator && !MVP.lock) MVP.lock = await navigator.wakeLock.request('screen');
    if (!on && MVP && MVP.lock) { MVP.lock.release(); MVP.lock = null; }
  } catch (e) { }
}
function stopMv() {
  if (!MVP) return;
  clearInterval(MVP.tmr); mvWake(false);
  try { if (MVP.ac) MVP.ac.close(); } catch (e) { }
  MVP = null;
}
const MV_ARR = r => '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"' + (r ? ' style="transform:scaleX(-1)"' : '') + '><path d="M6 5v14M19 5l-9 7 9 7z" fill="currentColor" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"/></svg>';
const mm = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
function mvStart(id) {
  const w = mvById(id); if (!w) return;
  stopMv();
  const sound = store.get('mvSound', true) !== false;
  const ring = '<svg viewBox="0 0 120 120" class="mv-ring" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="none" stroke="var(--line)" stroke-width="10"/><circle id="mvArc" cx="60" cy="60" r="52" fill="none" stroke="' + w.color + '" stroke-width="10" stroke-linecap="round" stroke-dasharray="326.7" stroke-dashoffset="0" transform="rotate(-90 60 60)"/></svg>';
  sheet('<div class="mv-play" style="--mv:' + w.color + '"><div class="row between"><span class="small b muted" id="mvCount"></span><button class="iconbtn" data-act="mvSound" id="mvSoundBtn" aria-pressed="' + sound + '"></button></div>' +
    '<div class="mv-stage">' + ring + '<div class="mv-in"><div class="mv-bud dancing" id="mvBud" aria-hidden="true">' + buddySvg(BD, 84, { cheer: 1 }) + '</div><div class="mv-time" id="mvTime" role="timer" aria-live="off"></div></div></div>' +
    '<div class="h2 center" id="mvName" aria-live="polite"></div><p class="small b center" id="mvHow"></p><p class="tiny b center mv-easy" id="mvEasy"></p>' +
    '<p class="tiny muted b center" id="mvNext"></p>' +
    '<div class="mv-ctrl"><button class="btn sec sq" data-act="mvPrev" aria-label="' + esc(t('mvPrev')) + '">' + MV_ARR(0) + '</button><button class="btn pri mv-pp" data-act="mvPause" id="mvPP"></button><button class="btn sec sq" data-act="mvNextBtn" aria-label="' + esc(t('mvSkip')) + '">' + MV_ARR(1) + '</button></div>' +
    '<div class="bar" style="margin-top:14px"><i id="mvAll" style="width:0%;background:var(--mv)"></i></div>' +
    '<button class="btn sec block" style="margin-top:14px" data-act="mvFinish">' + esc(t('mvFinishNow')) + '</button></div>', 'mv-sheet');
  MVP = { w, i: 0, left: w.steps[0].s, end: Date.now() + w.steps[0].s * 1000, run: true, sound, tmr: 0, last: -1 };
  mvWake(true); mvBeep(660, 180); mvShow(); mvSoundBtn();
  MVP.tmr = setInterval(mvTick, 250);
}
function mvSoundBtn() {
  const b = $('#mvSoundBtn'); if (!b || !MVP) return;
  b.setAttribute('aria-pressed', MVP.sound); b.setAttribute('aria-label', t(MVP.sound ? 'mvSoundOff' : 'mvSoundOn'));
  b.innerHTML = MVP.sound ? '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
}
function mvShow() {
  if (!MVP) return;
  const w = MVP.w, x = w.steps[MVP.i], nx = w.steps[MVP.i + 1];
  const set = (id, v) => { const el = $('#' + id); if (el) el.textContent = v; };
  set('mvCount', t('mvStepOf', { a: MVP.i + 1, b: w.steps.length }));
  set('mvName', t(x.n)); set('mvHow', t(x.how)); set('mvEasy', x.easy ? t('mvEasier') + ' ' + t(x.easy) : '');
  set('mvNext', nx ? t('mvUpNext', { n: t(nx.n) }) : t('mvLast'));
  const bud = $('#mvBud'); if (bud) bud.classList.toggle('dancing', !x.rest && MVP.run);
  const pp = $('#mvPP'); if (pp) pp.textContent = t(MVP.run ? 'mvPause' : 'mvResume');
  mvPaint();
}
function mvPaint() {
  const w = MVP.w, x = w.steps[MVP.i];
  const tm = $('#mvTime'); if (tm) tm.textContent = mm(Math.max(0, MVP.left));
  const arc = $('#mvArc'); if (arc) arc.setAttribute('stroke-dashoffset', (326.7 * (1 - MVP.left / x.s)).toFixed(1));
  const past = w.steps.slice(0, MVP.i).reduce((n, s) => n + s.s, 0) + (x.s - MVP.left);
  const all = $('#mvAll'); if (all) all.style.width = Math.min(100, past / mvSecs(w) * 100) + '%';
}
function mvTick() {
  if (!MVP) return;
  if (!$('.mv-play')) { stopMv(); return; }
  if (!MVP.run) return;
  const w = MVP.w;
  let left = Math.ceil((MVP.end - Date.now()) / 1000);
  while (left <= 0) {
    if (MVP.i >= w.steps.length - 1) { MVP.left = 0; mvPaint(); mvComplete(Math.max(1, mvMins(w))); return; }
    MVP.i++; MVP.end += w.steps[MVP.i].s * 1000; left = Math.ceil((MVP.end - Date.now()) / 1000);
    mvBeep(880, 260); mvBuzz([120, 80, 120]); MVP.last = -1; MVP.left = left; mvShow();
  }
  if (left !== MVP.left) { MVP.left = left; if (left <= 3 && left > 0 && MVP.last !== left) { MVP.last = left; mvBeep(520, 90); } mvPaint(); }
}
function mvJump(d) {
  if (!MVP) return;
  const w = MVP.w, i = Math.max(0, Math.min(w.steps.length - 1, MVP.i + d));
  if (d > 0 && MVP.i === w.steps.length - 1) { mvComplete(Math.max(1, mvMins(w))); return; }
  MVP.i = i; MVP.left = w.steps[i].s; MVP.end = Date.now() + MVP.left * 1000; MVP.last = -1; mvShow();
}
function mvToggle() {
  if (!MVP) return;
  MVP.run = !MVP.run;
  if (MVP.run) { MVP.end = Date.now() + MVP.left * 1000; mvWake(true); } else mvWake(false);
  mvShow();
}
function mvFinishEarly() {
  if (!MVP) return;
  const w = MVP.w, past = w.steps.slice(0, MVP.i).reduce((n, s) => n + s.s, 0) + (w.steps[MVP.i].s - Math.max(0, MVP.left));
  const min = Math.round(past / 60);
  if (min < 1) { stopMv(); closeSheet(); toast(t('mvTooShort')); return; }
  mvComplete(min);
}
function mvComplete(min) {
  const w = MVP ? MVP.w : null;
  if (MVP) { mvBeep(988, 400); mvBuzz([200, 100, 200, 100, 300]); }
  stopMv();
  mvFinishSheet(w ? { id: w.id, min } : { id: 'other', min });
}
// save first (so closing the sheet never loses it), then ask how it felt
function mvFinishSheet(entry) {
  const date = today(), l = lg(date), before = { min: movedMin(l), st: stageOf(date) };
  l.moves = (l.moves || []).concat([entry]); save('logs'); render();
  ui.mvDone = { date, idx: l.moves.length - 1, before, entry };
  sheet('<div class="mv-fin center"><div class="mv-bud dancing" aria-hidden="true">' + buddySvg(BD, 120, { cheer: 1 }) + '</div><div class="h2">' + esc(t('mvFinTitle')) + '</div>' +
    '<p class="small b">' + esc(t('mvFinBody', { w: mvLabel(entry), m: entry.min })) + '</p><p class="b" style="margin:14px 0 8px">' + esc(t('mvFeelQ')) + '</p>' +
    '<div class="mv-feel">' + MV_FEEL.map(f => '<button class="btn sec" data-act="mvFeel" data-v="' + f + '">' + esc(t('mvFeel_' + f)) + '</button>').join('') + '</div>' +
    '<button class="btn ghost block" style="margin-top:10px" data-act="mvFeel" data-v="">' + esc(t('mvFeelSkip')) + '</button></div>', 'mv-sheet');
}
function mvCelebrate(feel) {
  const d = ui.mvDone; ui.mvDone = null; if (!d) return;
  const l = lg(d.date), m = (l.moves || [])[d.idx];
  if (m && feel) { m.feel = feel; save('logs'); }
  const after = movedMin(l), undo = () => { const ll = lg(d.date); ll.moves = (ll.moves || []).filter((x, i) => i !== d.idx); save('logs'); render(); toast(t('mvUndone')); };
  const key = feel === 'tough' ? 'mvDoneTough' : stageOf(d.date) > d.before.st ? 'mvDoneGrew' : after >= 30 && d.before.min < 30 ? 'mvDone30' : 'mvDoneBody';
  pop('buddy', t('mvDoneTitle', { w: mvLabel(d.entry) }), t(key, { b: buddyName(), m: d.entry.min, n: after }), '#2E9E8F', undo);
  checkBadges(); render();
}
function mvAdd(entry) {
  const date = today(), l = lg(date);
  ui.mvDone = { date, idx: (l.moves || []).length, before: { min: movedMin(l), st: stageOf(date) }, entry };
  l.moves = (l.moves || []).concat([entry]); save('logs');
  mvCelebrate(entry.feel || '');
}
function mvLogSheet() {
  const sel = ui.mvType || 'walk', min = ui.mvMin || 20;
  sheet('<div class="h2">' + esc(t('mvLogTitle')) + '</div><p class="small muted b">' + esc(t('mvLogSub')) + '</p>' +
    '<form data-form="mvLog"><div class="field"><span>' + esc(t('mvWhat')) + '</span><div class="chips">' + MV_OTHER.map(x => '<button type="button" class="chip' + (sel === x[0] ? ' on' : '') + '" aria-pressed="' + (sel === x[0]) + '" data-act="mvType" data-v="' + x[0] + '">' + esc(t(x[1])) + '</button>').join('') + '</div></div>' +
    '<label class="field"><span>' + esc(t('mvHowLong')) + '</span><input class="inp" id="mvMinIn" type="number" inputmode="numeric" min="1" max="600" value="' + min + '"></label>' +
    '<div class="chips">' + [10, 20, 30, 45, 60].map(n => '<button type="button" class="chip" data-act="mvMinQ" data-v="' + n + '">' + esc(t('mvMin', { n })) + '</button>').join('') + '</div>' +
    '<div class="field" style="margin-top:12px"><span>' + esc(t('mvFeelQ')) + '</span><div class="chips">' + MV_FEEL.map(f => '<button type="button" class="chip' + (ui.mvFeel === f ? ' on' : '') + '" aria-pressed="' + (ui.mvFeel === f) + '" data-act="mvFeelPick" data-v="' + f + '">' + esc(t('mvFeel_' + f)) + '</button>').join('') + '</div></div>' +
    '<button class="btn pri block" style="margin-top:16px" type="submit">' + esc(t('mvSaveLog')) + '</button></form>');
}

function renderMove() {
  const d = today(), l = S.logs[d] || {};
  let h = '<div class="page"><h1>' + esc(t('tabMove')) + '</h1><p class="small muted b" style="margin-top:-4px">' + esc(t('mvPageSub')) + '</p>';
  if (!(S.logs && Object.values(S.logs).some(x => (x.moves || []).length))) h += '<p class="mv-safe tiny b" style="margin:12px 0 0">' + esc(t('mvSafe')) + '</p>';
  h += moveCard(d, true);
  // this week: every day counts, rest days included
  h += '<section class="card"><div class="row between"><span class="h3">' + esc(t('mvWeekTitle')) + '</span><span class="small b muted">' + esc(t('mvWeekSub')) + '</span></div><div class="mv-week">';
  for (let i = 6; i >= 0; i--) {
    const dd = addDays(d, -i), mn = movedMin(S.logs[dd]), wd = pISO(dd).toLocaleDateString(LOC(), { weekday: 'narrow' });
    const st = mn >= 10 ? 'on' : i === 0 ? 'now' : 'rest';
    h += '<div class="mv-wd ' + st + '"><span class="mv-wdot">' + (st === 'on' ? UI.check : st === 'rest' ? LEAF_MINI : '') + '</span><b>' + (mn ? mn : '') + '</b><span class="tiny muted b">' + esc(wd) + '</span></div>';
  }
  h += '</div><p class="small muted b" style="margin:10px 0 0">' + esc(t('mvRestWin')) + '</p></section>';
  h += '<section class="card"><div class="h3">' + esc(t('mvLibTitle')) + '</div><p class="small muted b" style="margin:4px 0 0">' + esc(t('mvLibSub')) + '</p>' + mvListHTML() + '</section>';
  return h + '</div>';
}
const LEAF_MINI = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21v-8"/><path d="M12 13C12 8 8 6 4 6c0 5 4 7 8 7z"/><path d="M12 15c0-4 3-6 7-6 0 4-3 6-7 6z"/></svg>';
// Concept only: a real tree planted for 30 blooming days. Nothing is sent anywhere.
function treeCard() {
  const n = bloomCount(), goal = 30, pct = Math.min(100, Math.round(n / goal * 100));
  return '<section class="card tree"><div class="tree-ic" aria-hidden="true">' + plantSvg(3, '#7BB548', 46) + '</div><div class="flex1"><div class="row between"><span class="h3">' + esc(t('treeTitle')) + '</span><span class="soon">' + esc(t('soon')) + '</span></div>' +
    '<p class="small b" style="margin:4px 0 8px">' + esc(n >= goal ? t('treeDone') : t('treeBody', { n: goal - n })) + '</p><div class="bar leaf"><i style="width:' + pct + '%"></i></div>' +
    '<p class="tiny muted b" style="margin:8px 0 0">' + esc(t('teamSoon')) + '</p></div></section>';
}
function meadowHTML() {
  const start = S.settings.start || today(), days = Math.max(1, diffDays(start, today()) + 1), from = days > 84 ? addDays(today(), -83) : start;
  const n = Math.min(days, 84), blooms = bloomCount(), saved = K.used.length;
  let cells = '';
  for (let i = 0; i < n; i++) {
    const d = addDays(from, i), act = active(d), shield = K.used.includes(d);
    cells += '<li title="' + esc(prettyDate(d)) + '">' + plantSvg(act ? stageOf(d) : 0, petalFor(d), 30, { shield, empty: !act && !shield && d !== today() }) + '</li>';
  }
  return '<section class="card meadow"><div class="row between"><span class="h3">' + esc(t('meadowTitle')) + '</span>' + buddySvg(BD, 40) + '</div>' +
    '<div class="m-stats"><span><b>' + fmt(blooms) + '</b>' + esc(t('mBlooms')) + '</span><span><b>' + fmt(bestStreak()) + '</b>' + esc(t('mBest')) + '</span><span><b>' + fmt(saved) + '</b>' + esc(t('mSaved')) + '</span></div>' +
    '<ol class="m-grid" aria-label="' + esc(t('meadowAria', { n })) + '">' + cells + '</ol><p class="tiny muted b" style="margin:8px 0 0">' + esc(t('meadowSub')) + '</p></section>';
}

// More than about 1 kg a week, sustained over 3+ weeks
function tooFast() {
  const ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1); if (ws.length < 2) return false;
  const last = ws[ws.length - 1], first = ws.filter(w => diffDays(w.d, last.d) >= 21).pop();
  if (!first) return false;
  return (first.kg - last.kg) / (diffDays(first.d, last.d) / 7) > 1;
}
function kgLost() {
  const ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  if (ws.length < 2) return 0;
  const f = S.settings.unit === 'lb' ? 1 / 2.2046 : 1;
  return (ws[0].kg - ws[ws.length - 1].kg) * f;
}

/* ---------- groceries ---------- */
function groRange() {
  const n = Math.min(7, Math.max(1, S.settings.groDays || 7));
  const info = dayInfo(today());
  const base = info.preview ? S.settings.start : today();
  const startDate = ui.planDate && ui.planDate > base ? ui.planDate : base;
  const dates = []; for (let i = 0; i < n; i++) dates.push(addDays(startDate, i));
  return { dates, n, fromPlan: startDate !== base };
}
// Rami, Dec 19: foods the shop list doesn't know showed as recipe amounts ("1¼ tsp honey") and stayed in English.
// Keep only the food's name ("Honey"), merge the same food across meals, and use its Arabic name from the plan file.
function groClean(text) {
  let en = String(text).replace(/[,:].*$/, '').replace(/\s+[\d.]+\s*g\s*$/i, '').replace(/^\s*[\d¼½¾⅛.]+\s*(?:cups?|tsp|tbsp|slices?|g)?\s+/i, '').trim();
  const T = (BUNDLE && BUNDLE.tr && BUNDLE.tr.trx) || {};
  let ar = T[en] || T[en.toLowerCase()] || '';
  en = en.replace(/^(?:cooked|baked|boiled|grilled)\s+/i, '');
  ar = ar.replace(/\s+(?:مطبوخة?|مشوية?|مسلوقة?|مخبوزة?)(?=\s|$)/g, '').trim();
  return { en, ar };
}
function buildGrocery(dates) {
  const ex = excluded(), out = {}, f = scaleF();
  dates.forEach(date => {
    const info = dayInfo(date);
    const d = info.preview ? diffDays(S.settings.start, date) % planLen() : info.d;
    mealsFor(date, ((d % planLen()) + planLen()) % planLen()).forEach(m => {
      if (!m.r.opt || m.r.opt.flex) return;
      const mult = (m.dbl ? 2 : 1) * f;
      m.r.opt.items.forEach(it => {
        let work = ' ' + it.text.toLowerCase() + ' ';
        const found = [];
        for (const c of CANON) if (c.kw.test(work)) { found.push(c); work = work.replace(c.kw, ' '); }
        const alt = /\bor\b/i.test(it.text);
        if (!found.length) {
          const cl = groClean(it.name || it.text), name = cl.en;
          if (name.length < 3) return;
          found.push({ id: 'o_' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-'), en: name[0].toUpperCase() + name.slice(1), ar: cl.ar, cat: 'other', icon: pickIcon(name), buy: null, use: 0 });
        }
        found.forEach(c => {
          const e = out[c.id] || (out[c.id] = Object.assign({}, c, { uses: 0, g: 0, n: 0, alt: true }));
          e.uses++;
          if (!alt) e.alt = false;
          if (found.length === 1) {
            const gm = it.text.match(/(\d+(?:\.\d+)?)\s*g\b/i);
            const cnt = (it.qty + ' ' + it.text).match(/(?:^|\s)(\d+|½|¼)\s*(?:small|medium|large|eggs?|pieces?|fruit|cakes?)?(?:\s|$)/i);
            if (gm) e.g += parseFloat(gm[1]) * mult;
            else if (cnt && (c.id === 'eggs' || c.cat === 'fruit' || c.cat === 'treats' || /piece|cake/i.test(cnt[0]))) e.n += (cnt[1] === '½' ? 0.5 : cnt[1] === '¼' ? 0.25 : parseInt(cnt[1], 10)) * mult;
            else if (c.id === 'eggs' || c.cat === 'fruit' || c.cat === 'treats') e.n += 1 * mult;
            else e.g += (c.use || 0) * mult;
          } else e.g += (c.use || 0) * mult;
        });
      });
    });
  });
  Object.keys(out).forEach(id => { if (hitsIn(out[id].en.toLowerCase(), ex).length) delete out[id]; });
  return Object.values(out).map(priceItem);
}
const pieces = n => (n === 1 ? t('nPieces1') : t('nPieces', { n }));
function priceItem(e) {
  const b = e.buy;
  e.price = null; e.qty = '';
  if (!b) { const uw = UNIT_WORD[e.id]; e.qty = e.n ? (uw ? (Math.ceil(e.n) + ' ' + uw[Math.ceil(e.n) === 1 ? 0 : 1]) : pieces(Math.ceil(e.n))) : (e.uses === 1 ? t('meals1') : t('meals', { n: e.uses })); return e; }
  if (b.t === 'kg') {
    const need = e.g + e.n * (b.each || 100);
    const buy = Math.max(b.step, Math.ceil(need / b.step) * b.step);
    e.price = buy / 1000 * b.perKg;
    e.qty = (buy >= 1000 ? (buy / 1000) + ' kg' : buy + ' g') + (b.each ? ' · ' + t('aboutPieces', { n: Math.max(1, Math.round(buy / b.each)) }) : '');
  } else if (b.t === 'pack') {
    const need = (e.g + e.n * 30) * (b.raw || 1);
    const packs = Math.max(1, Math.ceil(need / b.size));
    e.price = packs * b.price;
    e.qty = t(packs === 1 ? 'onePack' : 'nPacks', { n: packs }) + ' · ' + (b.size >= 1000 ? (b.size / 1000) + (e.id === 'oil' ? ' L' : ' kg') : b.size + (e.id === 'oil' ? ' ml' : ' g'));
  } else if (b.t === 'count') {
    const n = Math.max(1, Math.ceil(e.n || e.uses));
    const packs = Math.ceil(n / b.size);
    e.price = packs * b.price;
    e.qty = t(packs === 1 ? 'onePackOf' : 'nPacksOf', { n: packs, s: b.size });
  } else if (b.t === 'piece') {
    const n = Math.max(1, Math.ceil(e.uses / (b.uses || 3)));
    e.price = n * b.price;
    e.qty = pieces(n);
  } else if (b.t === 'each') {
    const n = Math.max(1, Math.ceil(e.n || e.uses));
    e.price = n * b.price;
    e.qty = pieces(n);
  }
  if (e.alt) e.qty += ' · ' + t('orOption');
  return e;
}
function groState() {
  const wk = cycleStart(today());
  if (!S.gro[wk]) S.gro[wk] = { checked: {}, extra: [] };
  const keys = Object.keys(S.gro).sort();
  while (keys.length > 8) delete S.gro[keys.shift()];
  return { wk, g: S.gro[wk] };
}

/* ---------- render: welcome ---------- */
const DIET_TIERS = [1200, 1400, 1600, 1800, 2000], PARTLY_EST = 2000;
function renderWelcome() {
  const st = S.settings;
  let opts = '';
  for (let k = MIN_KCAL; k <= MAX_KCAL; k += 100) opts += '<option value="' + k + '"' + (k === (Number(st.target) || 1500) ? ' selected' : '') + '>' + esc(fmt(k) + ' ' + t('kcal')) + '</option>';
  $('#root').innerHTML = '<main class="welcome"><h1 class="sr">' + esc(t('signupTitle')) + '</h1>' +
    '<div class="row between">' + '<div class="row">' + UI.logo + '<span class="wm">' + 'Shawki' + '</span></div>' + langSwitch() + '</div>' +
    '<div class="center welcome-bud">' + buddySvg(BD, 140, { label: buddyName() }) + '</div>' +
    '<div class="bubble big"><b>' + esc(t('welcomeHi')) + '</b><p>' + esc(t('signupSub')) + '</p></div>' +
    '<form data-form="signup" class="stack" style="gap:2px">' +
    '<label class="field"><span>' + esc(t('welcomeName')) + '</span><input class="inp" id="wName" autocomplete="given-name" placeholder="' + esc(t('namePh')) + '" value="' + esc(st.name) + '" required maxlength="40"></label>' +
    '<label class="field"><span>' + esc(t('wBuddy')) + '</span><input class="inp" id="wBuddy" maxlength="20" placeholder="' + esc(t('buddyDefault')) + '" value="' + esc(BD.name) + '"></label>' +
    '<label class="field"><span>' + esc(t('calLabel')) + '</span><select class="inp" id="wCal">' + opts + '</select></label><p class="tiny muted b" style="margin:4px 0 0">' + esc(t('calHelpSign')) + '</p>' +
    '<div class="field"><span>' + esc(t('ktAsk')) + '</span>' + kitchenPicker() + '<p class="tiny muted b" style="margin:6px 0 0">' + esc(t('ktHelp')) + '</p></div>' +
    '<p class="note info">' + esc(t('healthNote')) + '</p>' +
    '<button class="btn pri block" type="submit" id="wGo" style="margin-top:10px">' + esc(t('startBtn')) + '</button></form>' +
    (!storageOK ? '<p class="note bad">' + esc(t('storageOff')) + '</p>' : '') + '</main>';
}
function kitchenPicker() {
  const on = S.settings.kitchens || [];
  return '<div class="chips kt-pick" role="group" aria-label="' + esc(t('ktAsk')) + '">' + Object.keys(KITCHENS).map(k => '<button type="button" class="chip kt-chip kt-' + k + '" data-act="kitchen" data-v="' + k + '" aria-pressed="' + on.includes(k) + '">' + esc(t(KITCHENS[k])) + '</button>').join('') + '</div>';
}
function langSwitch() {
  const L = lang();
  return '<div class="lang-sw" role="group" aria-label="Language / اللغة">' + [['en', 'English'], ['ar', 'عربي']].map(x => '<button type="button" lang="' + x[0] + '" data-act="lang" data-v="' + x[0] + '" aria-pressed="' + (L === x[0]) + '"' + (L === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>').join('') + '</div>';
}
function submitSignup() {
  const st = S.settings;
  st.name = ($('#wName').value || '').trim().slice(0, 40);
  st.target = Number($('#wCal').value) || 1500;
  st.start = today(); st.onboarded = true; st.activePlan = null;
  const bn = $('#wBuddy'); if (bn && bn.value.trim()) { BD.name = bn.value.trim().slice(0, 20); saveBuddy(); }
  save('settings'); render();
}
// Plans ship with the app (data/plans.json). Fetched once, then kept on the phone.
async function loadBundle() {
  if (BUNDLE && (BUNDLE.v || 1) >= BUNDLE_V) return true;
  try {
    const r = await fetch('data/plans.json', { cache: 'no-cache' });
    if (!r.ok) throw 0;
    const b = await r.json();
    store.set('bundle', b); BUNDLE = fyExpand(JSON.parse(JSON.stringify(b))); BPLANS = BUNDLE.plans || []; TIERS = b.tiers || {}; S.plans = BPLANS.concat(S.plans.filter(x => !x.builtin && x.days));
    return true;
  } catch (e) { return false; }
}

/* ---------- render: today ---------- */
// Food groups a day covers, so a mixed day that drops one (or runs short on calories) can be flagged.
const WARN_GROUPS = ['protein', 'dairy', 'grains', 'veg', 'fruit'];
function groupsOfMeals(opts) {
  const set = new Set();
  opts.forEach(o => (o && !o.flex ? o.items || [] : []).forEach(it => { let work = ' ' + it.text.toLowerCase() + ' '; for (const c of CANON) if (c.kw.test(work)) { set.add(c.cat); work = work.replace(c.kw, ' '); } }));
  return set;
}
function dayWarnings(date, d) {
  const ex = excluded(), cur = mealsFor(date, d), meal = plan().days[d]; if (!meal) return [];
  const base = meal.meals.map(m => { const o = m.options && m.options[0]; if (!o) return null; try { return withParts(o, null, d, m.slot, ex).o; } catch (e) { return o; } }).filter(Boolean);
  const l = (date && S.logs[date]) || {};
  const changed = Object.keys(l.swaps || {}).length || cur.some(x => x.r.swapped) || Object.keys((S.choices[plan().id] || {})[d] || {}).length;
  if (!changed) return [];
  const have = groupsOfMeals(cur.map(x => x.r.opt)), had = groupsOfMeals(base), out = [];
  WARN_GROUPS.forEach(g => { if (had.has(g) && !have.has(g)) out.push({ kind: 'grp', g }); });
  const planned = cur.reduce((s, x) => s + x.k, 0), tg = target();
  if (planned < tg - 100) out.push({ kind: 'short', n: Math.round(tg - planned) });
  return out;
}
const GRP_NAME_EN = { protein: 'protein', dairy: 'dairy', grains: 'bread, rice or pasta', veg: 'vegetables', fruit: 'fruit' };
const GRP_NAME_AR = { protein: 'البروتين', dairy: 'الألبان', grains: 'الخبز أو الأرز أو المعكرونة', veg: 'الخضار', fruit: 'الفاكهة' };
const GRP_NAME = new Proxy({}, { get: (o, k) => (lang() === 'ar' ? GRP_NAME_AR : GRP_NAME_EN)[k] });
// Read steps from a file saved from Google Fit (Google Takeout "Daily activity metrics"), Health Connect or any app that saves
// a csv or json with a date column and a steps column. Returns { 'YYYY-MM-DD': steps }.
function parseStepsFile(name, text) {
  const out = {}, add = (d, n) => { n = Math.round(Number(String(n).replace(/[,\s]/g, ''))); if (/^\d{4}-\d{2}-\d{2}$/.test(d) && n >= 0 && n < 200000) out[d] = (out[d] || 0) + n; };
  const toDate = s => { s = String(s || '').trim(); let m = s.match(/(\d{4})-(\d{2})-(\d{2})/); if (m) return m[1] + '-' + m[2] + '-' + m[3]; m = s.match(/^(\d{1,2})[\/.](\d{1,2})[\/.](\d{4})/); if (m) { const a = Number(m[1]), b = Number(m[2]); const dd = a > 12 ? a : b > 12 ? b : a, mm = a > 12 ? b : b > 12 ? a : b; return m[3] + '-' + String(mm).padStart(2, '0') + '-' + String(dd).padStart(2, '0'); } return ''; };
  const fileDate = toDate(name);
  const t0 = text.trim();
  if (t0[0] === '[' || t0[0] === '{') {
    let j; try { j = JSON.parse(t0); } catch (e) { return out; }
    (Array.isArray(j) ? j : j.data || j.steps || []).forEach(r => { const d = toDate(r.date || r.day || r.startTime || r.start_time || r.Date), n = r.steps != null ? r.steps : r.count != null ? r.count : r.value != null ? r.value : r.Steps; if (d && n != null) add(d, n); });
    return out;
  }
  const lines = t0.split(/\r?\n/).filter(Boolean); if (lines.length < 2) return out;
  const sep = lines[0].includes('\t') ? '\t' : lines[0].includes(';') && !lines[0].includes(',') ? ';' : ',';
  const split = l => { const r = []; let cur = '', q = false; for (const ch of l) { if (ch === '"') q = !q; else if (ch === sep && !q) { r.push(cur); cur = ''; } else cur += ch; } r.push(cur); return r.map(x => x.trim()); };
  const head = split(lines[0]).map(h => h.toLowerCase());
  const si = head.findIndex(h => /step/.test(h) && !/goal|distance/.test(h)), di = head.findIndex(h => /^(date|day)\b|start time|startdate|start date|start/.test(h));
  if (si < 0) return out;
  lines.slice(1).forEach(l => { const c = split(l); const d = (di >= 0 ? toDate(c[di]) : '') || fileDate; if (d && c[si] !== '' && c[si] != null) add(d, c[si]); });
  return out;
}
async function handleStepsFiles(files) {
  let all = {};
  for (const f of files) { try { const o = parseStepsFile(f.name, await f.text()); Object.keys(o).forEach(d => { all[d] = o[d]; }); } catch (e) { } }
  const days = Object.keys(all).filter(d => diffDays(d, today()) >= 0 && diffDays(d, today()) <= 400);
  if (!days.length) { toast(t('stepsImportNone')); return; }
  days.forEach(d => { lg(d).steps = all[d]; });
  save('logs'); checkBadges(); closeSheet(); toast(t('stepsImported', { n: days.length })); render();
}
function renderToday() {
  const date = today(), m = dayModel(date), st = S.settings, l = S.logs[date] || {};
  const doneN = m.meals.filter(x => x.done).length, n = m.meals.length;
  const next = m.meals.find(x => !x.done);
  const water = l.water || 0, gGoal = glassesGoal();
  const sk = Math.max(0.3, Math.min(1, (Math.min(window.innerWidth || 390, 520) - 210) / 180));
  const offsets = [34, 104, 150, 104, 34, 104, 150].map(o => Math.round(o * sk));
  const lvN = buddyLevel(bloomCount()) + 1;
  const hr = new Date().getHours(), sN = streak();
  let h = '<header class="top today-top"><div class="col"><span class="small muted">' + esc(pISO(date).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' })) + '</span><h1 class="today-h">' + esc(t(hr < 12 ? 'gMorning' : hr < 18 ? 'gAfternoon' : 'gEvening', { n: S.settings.name || t('friend') }).replace(/!$/, '')) + '</h1></div><div class="pills">' +
    '<button class="pill gear" data-act="tab" data-v="setup" aria-label="' + esc(t('tabSettings')) + '">' + UI.navSet + '</button></div></header><div class="v3chips">' + v3Chips() + '</div>';
  const standalone = (window.matchMedia && matchMedia('(display-mode: standalone)').matches) || navigator.standalone;
  if (!standalone && !inFrame && !S.settings.a2hsDone) { const ios = /iphone|ipad|ipod/i.test(navigator.userAgent); h += '<section class="card a2hs"><div class="row between"><span class="h3">' + esc(t('a2hsTitle')) + '</span><button class="iconbtn" data-act="a2hsHide" aria-label="' + esc(t('close')) + '">' + UI.x + '</button></div><p class="small b" style="margin:6px 0 0">' + esc(ios ? t('a2hsIos') : t('a2hsAndroid')) + '</p>' + (installEvt ? '<button class="btn pri sm" style="margin-top:10px" data-act="a2hsInstall">' + esc(t('a2hsBtn')) + '</button>' : '') + '</section>'; }
  h += v3Pill(m);
  if (0) { const eaten = Math.round(m.eaten), tg = target(), pct = Math.max(0, Math.min(1, eaten / tg)), C = 2 * Math.PI * 30;
    h += '<section class="card sum"><span class="ring-k"><svg width="76" height="76" viewBox="0 0 76 76" role="img" aria-label="' + esc(t('kcalOfT', { a: fmt(eaten), b: fmt(tg) })) + '"><circle cx="38" cy="38" r="30" fill="none" stroke="var(--line2)" stroke-width="9"/><circle cx="38" cy="38" r="30" fill="none" stroke="var(--saff)" stroke-width="9" stroke-linecap="round" stroke-dasharray="' + (C * pct).toFixed(1) + ' ' + C.toFixed(1) + '" transform="rotate(-90 38 38)"/></svg><b>' + fmt(eaten) + '</b></span>' +
      '<span class="flex1 col" style="gap:4px"><span class="h3">' + esc(t('kcalOfT', { a: fmt(eaten), b: fmt(tg) })) + '</span><span class="small muted">' + esc(t('mealsOf', { a: doneN, b: n })) + (m.info.preview ? '' : ' · ' + esc(t('dayWeek', { d: m.info.d + 1, w: m.info.week }))) + '</span>' +
      '<span class="sum-row"><button class="sum-w" data-act="water" data-i="' + Math.min(gGoal, water + 1) + '">' + UI.glass + esc(t('glassesOf', { a: water, b: gGoal })) + '</button><button class="link inline" data-act="switchDay">' + esc(t('changeDay')) + '</button></span></span></section>';
    if (m.info.preview) h += '<p class="small muted" style="margin:8px 16px 0">' + esc(m.info.idx === -1 ? t('startsTomorrow') : t('startsIn', { n: -m.info.idx })) + '</p>';
  }
  dayWarnings(date, m.info.d).forEach(w => { h += '<p class="note warn" style="margin:10px 16px 0"><b>' + esc(w.kind === 'grp' ? t('grpMissing', { g: GRP_NAME[w.g] }) : t('dayShort', { n: w.n })) + '</b></p>'; });
  h += '<ol class="tl" id="path">';
  m.meals.forEach((x, i) => {
    const isNext = next && next.slot === x.slot, icon = mealIcon(x.r.opt), last = i === m.meals.length - 1;
    h += '<li class="tl-row' + (x.done ? ' done' : isNext ? ' now' : '') + (last ? ' last' : '') + '"><span class="tl-time">' + fmtTime(x.time) + '</span><span class="tl-dot" aria-hidden="true">' + (x.done ? UI.check : '') + '</span><div class="tl-body">';
    if (isNext) {
      const after = target() - m.eaten - x.k;
      h += '<div class="tl-card"><button class="tl-head" data-act="mealSheet" data-slot="' + x.slot + '"><span class="arch lg">' + foodIcon(icon, 54) + '</span><span class="flex1 col"><span class="tl-now">' + esc(t('tlNow', { m: slotName(x.slot) })) + '</span><span class="tl-t">' + esc(dispTitle(x)) + '</span><span class="small muted">' + fmt(x.k) + ' ' + esc(t('kcal')) + ' · ' + esc(after >= 0 ? t('afterLeft', { n: fmt(after) }) : t('afterOver', { n: fmt(-after) })) + '</span></span></button>' +
        (x.r.hits.length ? '<p class="note warn">' + esc(t('contains', { f: x.r.hits.map(nm).join(lang() === 'ar' ? '، ' : ', ') })) + '</p>' : '') +
        '<button class="btn pri block ate" data-act="toggle" data-slot="' + x.slot + '">' + UI.check + esc(t('ateAsPlanned')) + '</button><div class="ate-more">' + ((((S.logs[date] || {}).locks || {})[x.slot]) ? '' : '<button class="link" data-act="mix" data-slot="' + x.slot + '" data-date="' + date + '">' + UI.swap + esc(t('swapFood')) + '</button>') + '<button class="link muted" data-act="ateSome" data-slot="' + x.slot + '">' + esc(t('ateSome')) + '</button></div></div>';
    } else {
      h += '<button class="tl-line" data-act="mealSheet" data-slot="' + x.slot + '" aria-label="' + esc(slotName(x.slot) + (x.done ? ', ' + t('eaten') : '')) + '"><span class="flex1 col"><span class="tl-t">' + esc(dispTitle(x)) + '</span><span class="small muted">' + esc(slotName(x.slot)) + (lang() === 'ar' ? '، ' : ', ') + fmt(x.k) + ' ' + esc(t('kcal')) + '</span></span><span class="arch sm">' + foodIcon(icon, 34) + '</span></button>' +
        (x.done ? '' : '<button class="qtick" data-act="toggle" data-slot="' + x.slot + '" aria-label="' + esc(t('quickTick', { m: slotName(x.slot) })) + '">' + UI.check + '</button>');
    }
    h += '</div></li>';
  });
  h += '</ol>';
  if (!next && n) h += '<div class="card done-call"><div class="h2">' + esc(t('allDone')) + '</div><div class="small muted">' + esc(t('allDoneSub')) + '</div></div>';
  h += '<button class="card bud-line" data-act="' + (BD.name ? 'tip' : 'buddy') + '"><span class="bud-mini">' + buddySvg(BD, 46, {}) + '</span><span class="flex1 small"><b class="block">' + esc(buddyName()) + '</b>' + esc(BD.name ? pickTip(m) : t('buddyHello')) + '</span></button>';
  h += v3TodayMid(m, l);
  // extras
  if (!(ui.xOpen || (l.extras || []).length || ui.q)) { h += v3LogOther(); return h; }
  const ex = l.extras || [];
  h += '<section class="card"><div class="row between"><span class="h3">' + esc(t('extras')) + '</span>' + (m.extras ? '<span class="h3 terra">+' + fmt(m.extras) + ' ' + esc(t('kcal')) + '</span>' : '') + '</div><div class="small muted b">' + esc(t('extrasSub')) + '</div>';
  if (ex.length) h += '<div class="stack" style="margin-top:12px;gap:8px">' + ex.map((e, i) => '<div class="xrow">' + foodTile(e.icon || 'plate', 22, 36) + '<span class="flex1 b">' + esc(e.n) + '</span><span class="b">' + fmt(e.k) + ' ' + esc(t('kcal')) + '</span><button class="iconbtn" data-act="delExtra" data-i="' + i + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button></div>').join('') + '</div>';
  h += '<div class="search"><label class="flex1"><span class="sr">' + esc(t('whatAte')) + '</span><input class="inp" id="foodQ" placeholder="' + esc(t('whatAtePh')) + '" value="' + esc(ui.q) + '" autocomplete="off"></label><button class="btn sec sq" data-act="scan" aria-label="' + esc(t('scanBarcode')) + '">' + UI.camera + '</button></div><div id="foodRes">' + foodResults() + '</div>';
  h += '<button class="btn sec sm block" style="margin-top:10px" data-act="label">' + UI.camera + esc(t('labelBtn')) + '</button>';
  const rec = store.get('recent', []) || [];
  if (rec.length) h += '<div class="small muted b" style="margin-top:12px">' + esc(t('recentFoods')) + '</div><div class="chips" id="recentRow">' + rec.map(r => '<button class="chip" data-act="quick" data-icon="' + esc(r.icon || 'plate') + '" data-n="' + esc(r.n) + '" data-k="' + r.k + '">' + esc(r.n) + ' · ' + fmt(r.k) + '</button>').join('') + '</div>';
  h += '<div class="small muted b" style="margin-top:12px">' + esc(t('quickPicks')) + '</div><div class="stickers">' +
    [['coffee', t('qCoffee'), 50], ['apple', t('qFruit'), 70], ['nuts', t('qNuts'), 90], ['pudding', t('qSweet'), 150]].map(q => '<button data-act="quick" data-icon="' + q[0] + '" data-n="' + esc(q[1]) + '" data-k="' + q[2] + '"><span class="stk" style="background:' + TILE_BG[q[0]] + '">' + foodIcon(q[0], 30) + '</span>' + esc(q[1]) + '<br>' + q[2] + '</button>').join('') +
    '<button data-act="customExtra"><span class="stk dashed">' + UI.plus + '</span>' + esc(t('qOther')) + '</button></div></section>';
  return h;
}
function lev(a, b) {
  const m = a.length, n = b.length; let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
function foodResults() {
  const q = ui.q.trim().toLowerCase();
  if (!q) return '';
  const words = q.split(/\s+/);
  const list = FOOD_DB.filter(f => words.every(w => f.en.toLowerCase().includes(w)))
    .map(f => ({ f, s: (f.en.toLowerCase().startsWith(q) ? 0 : (' ' + f.en.toLowerCase()).includes(' ' + words[0]) ? 1 : 2) + f.en.length / 1000 }))
    .sort((a, b) => a.s - b.s).slice(0, 8).map(x => x.f);
  if (list.length < 3 && q.length >= 4) {
    const near = (w, txt) => txt.split(/[^a-z\u0600-\u06ff]+/).some(x => x.length >= 3 && Math.abs(x.length - w.length) <= 2 && lev(w, x) <= (w.length >= 7 ? 2 : 1));
    FOOD_DB.forEach(f => { if (list.length < 8 && !list.includes(f) && words.every(w => w.length < 4 ? f.en.toLowerCase().includes(w) : near(w, f.en.toLowerCase()))) list.push(f); });
  }
  return '<div class="results">' + list.map(f => '<button class="res" data-act="addFood" data-i="' + FOOD_DB.indexOf(f) + '">' + foodTile(f.icon, 22, 36) + '<span class="flex1">' + esc(nm(f)) + '</span><b>' + f.k + ' ' + esc(t('kcal')) + '</b></button>').join('') +
    (q.length >= 3 ? '<button class="res own" data-act="offSearch">' + UI.plus + '<span class="flex1">' + esc(t('searchOnline', { q: ui.q.trim() })) + '<span class="tiny muted block">' + esc(t('needsNetShort')) + '</span></span></button>' : '') +
    '<button class="res own" data-act="customExtra" data-n="' + esc(ui.q.trim()) + '">' + UI.plus + '<span class="flex1">' + esc(t('addOwn', { q: ui.q.trim() })) + '</span></button></div>';
}

function renderNoPlan() {
  return '<header class="top"><div class="brand">' + UI.logo + '<span class="wm">' + 'Shawki' + '</span></div></header><div class="page"><div class="center">' + charSvg('shawki', 150, 'Shawki') + '</div>' +
    '<div class="bubble big"><b>' + esc(t('noPlanTitle')) + '</b><p>' + esc(t('noPlanBody2')) + '</p></div>' +
    '<div class="stack" style="margin-top:16px">' + (unlocked() ? '' : '<button class="btn pri block" data-act="retryPlans">' + esc(t('retryPlans')) + '</button>') + '<label class="btn ' + (unlocked() ? 'pri' : 'sec') + ' block">' + esc(t('uploadPlan')) + '<input type="file" class="sr" id="planIn" accept=".xlsx,.csv,.tsv"></label><button class="btn sec block" data-act="template">' + esc(t('template')) + '</button></div></div>';
}

/* ---------- render: plan ---------- */
function renderPlan() {
  const p = plan();
  if (!ui.planDate) ui.planDate = today();
  const date = ui.planDate, d = dayInfo(date).d, ms = mealsFor(date, d), total = ms.reduce((s, x) => s + x.k, 0), f = scaleF();
  // Calendar week strip (Monday to Sunday), scrollable by week
  const t0 = pISO(today()), mon = addDays(today(), -((t0.getDay() + 6) % 7) + 7 * ui.planWeek);
  const days7 = []; for (let i = 0; i < 7; i++) days7.push(addDays(mon, i));
  const wd = s2 => pISO(s2).toLocaleDateString(LOC(), { weekday: 'short' });
  let h = '<div class="page"><h1>' + esc(t('yourPlan')) + '</h1><p class="small muted b">' + esc(planName(p)) + '</p>';
  h += '<div class="weekbar"><button class="iconbtn" data-act="planWeek" data-v="-1" aria-label="' + esc(t('prevWeek')) + '"><span style="display:inline-flex;transform:scaleX(-1)">' + UI.chev + '</span></button><span class="b">' + esc(prettyDate(days7[0]) + ' – ' + prettyDate(days7[6])) + '</span><button class="iconbtn" data-act="planWeek" data-v="1" aria-label="' + esc(t('nextWeek')) + '">' + UI.chev + '</button></div>';
  h += '<div class="days">' + days7.map(x => '<button data-act="planDate" data-v="' + x + '" aria-pressed="' + (x === date) + '"' + (x === today() ? ' class="is-today"' : '') + ' aria-label="' + esc(pISO(x).toLocaleDateString(LOC(), { weekday: 'long', day: 'numeric', month: 'long' })) + '"><span>' + esc(wd(x)) + '</span><b>' + pISO(x).getDate() + '</b></button>').join('') + '</div>';
  const near = Math.abs(total - target()) <= 70;
  h += '<div class="card row" style="margin-top:14px">' + (near ? '<svg width="34" height="34" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#7A9A3A"/><path d="M7 12.5l3.5 3.5L17 9" stroke="#FFF" stroke-width="2.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '') +
    '<div class="flex1"><div class="h3">' + esc(t('kcalOnDate', { k: fmt(total), d: pISO(date).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' }) })) + '</div>' + '<div class="small muted b">' + esc(t('yourTarget', { t: fmt(target()) }) + ' · ' + t('planDayN', { d: d + 1 })) + '</div></div><button class="btn sec sm" data-act="reroll" data-date="' + date + '" aria-label="' + esc(t('rerollHint')) + '">' + esc(t('rerollDay')) + '</button></div>';
  try { dayWarnings(date, d).forEach(w => { h += '<p class="note warn" style="margin:10px 0 0"><b>' + esc(w.kind === 'grp' ? t('grpMissing', { g: GRP_NAME[w.g] }) : t('dayShort', { n: w.n })) + '</b></p>'; }); } catch (e) { }
  h += '<div class="stack" style="margin-top:14px">';
  ms.forEach(x => {
    const o = x.r.opt, key = 'p:' + date + ':' + x.slot, open = ui.open.has(key), locked = !!(((S.logs[date] || {}).locks || {})[x.slot]);
    const alt = x.meal.options.length > 1 ? x.meal.options.filter(op => op !== o).map(op => ttl(op))[0] : '';
    h += '<div class="card mcard"><button class="mhead" data-act="expand" data-k="' + key + '" aria-expanded="' + open + '">' +
      '<span class="tilewrap">' + lArt(o, 54, '#FFF4B8') + '</span>' +
      '<span class="flex1"><span class="small muted b block">' + esc(slotName(x.slot)) + ' · ' + fmtTime(x.time) + ' · ' + fmt(x.k) + ' ' + esc(t('kcal')) + '</span><span class="h3 block">' + esc(dispTitle(x)) + '</span>' +
      '<span class="small b block muted">' + esc(x.r.swapped ? t('swappedIn') : alt ? t('orAlt', { a: alt }) : o.items.length > 1 ? o.items.slice(0, 3).map(i => tr(i.name)).join(lang() === 'ar' ? '، ' : ', ') : '') + '</span></span></button>';
    if (open) h += mealDetail(x, d, date);
    h += '<div class="row" style="margin-top:10px">' + (o.recipe && p.recipes.some(r => r.id === o.recipe) ? '<button class="btn sec sm flex1" data-act="recipe" data-id="' + esc(o.recipe) + '">' + UI.book + esc(t('recipe')) + '</button>' : '') +
      (o.flex ? '<button class="btn sec sm flex1" data-act="flex">' + esc(t('flexMeals')) + '</button>' : locked ? '' : '<button class="btn sec sm flex1" data-act="mix" data-slot="' + x.slot + '" data-date="' + date + '">' + UI.swap + esc(t('mixMatch')) + '</button>') + '<button class="btn ghost sm" data-act="lock" data-slot="' + x.slot + '" data-date="' + date + '" aria-pressed="' + locked + '">' + esc(locked ? t('lockedMeal') : t('lockMeal')) + '</button></div></div>';
  });
  h += '</div>';
  if (BUNDLE && BUNDLE.fruit && !p.recipes.length) h += '<details class="card fold"><summary class="h3">' + esc(t('fruitPortions')) + UI.chev + '</summary><ul class="items">' + BUNDLE.fruit.map(x => '<li><span>' + esc(tr(x.fruit)) + '</span><span class="muted">' + esc(tr(x.serving)) + '</span></li>').join('') + '</ul></details>';
  return h + '</div>';
}
function mealDetail(x, d, date) {
  const ex = excluded(), o = x.r.opt, f = (x.dbl ? 2 : 1) * scaleF() * (x.rf || 1);
  let h = '<div class="detail">';
  if (x.r.auto) h += '<p class="note info">' + esc(t('autoSwitched', { f: nm(x.r.autoFood) })) + '</p>';
  x.r.hits.forEach(fd => {
    if (fd.mode === 'allergy') h += '<p class="note bad">' + esc(t('allergyWarn', { f: nm(fd) })) + '</p>';
    const sw = swapsFor(fd, ex);
    if (sw.length) h += '<p class="note warn"><b>' + esc(t('swapFor', { f: nm(fd) })) + '</b> ' + esc(sw.join(' · ')) + '</p>';
  });
  if (o.flex) {
    const l = (date && S.logs[date]) || {};
    h += '<p class="small b" style="margin:8px 0 0">' + esc(t('flexPick')) + '</p><div class="chips">' + plan().flex.map((fl, i) => '<button class="chip" ' + (date ? 'data-act="flexpick" data-date="' + date + '" data-i="' + i + '"' : 'data-act="flex"') + ' aria-pressed="' + (l.flex === i) + '">' + esc(tr(fl.name)) + (fl.kcal ? ' · ' + fl.kcal : '') + '</button>').join('') + '</div>';
  } else if (o.parts) {
    const oSlot = x.slot === 'lunch' ? 'dinner' : x.slot === 'dinner' ? 'lunch' : null;
    let otherFam = null; try { if (oSlot) { const om = mealsFor(date, d).find(y => y.slot === oSlot); otherFam = om ? protFam(om.r.opt) : null; } } catch (e) { }
    const clash = (p, c, i) => !!otherFam && i !== p.i && protFam({ title: c }) === otherFam;
    h += '<p class="small b" style="margin:10px 0 0">' + esc(t('buildPlate')) + '</p>' + o.parts.map(p => '<div class="part"><div class="tiny muted b">' + esc(t('cat_' + p.label.toLowerCase().replace(/\W+/g, '_')) || p.label) + '</div><div class="chips">' + p.ch.map((c, i) => { const hit = hitsIn(c.toLowerCase(), ex).length || clash(p, c, i); return '<button class="chip' + (hit ? ' x' : '') + '" data-act="part" data-slot="' + x.slot + '" data-c="' + esc(p.c) + '" data-i="' + i + '" data-d="' + d + '"' + (date ? ' data-date="' + date + '"' : '') + ' aria-pressed="' + (i === p.i) + '"' + (hit ? ' disabled' : '') + '>' + esc(scaleText(tr(c), f)) + '</button>'; }).join('') + '</div></div>').join('') +
      (date ? '<label class="checkrow"><input type="checkbox" id="partAlways"> ' + esc(t('useEvery', { d: d + 1 })) + '</label>' : '');
  } else {
    h += '<ul class="items">' + o.items.map(it => { const hit = hitsIn(it.text.toLowerCase(), ex).length; return '<li class="' + (hit ? 'x' : '') + '"><span>' + esc(it.qty ? tr(it.name) : scaleText(tr(it.text), f)) + '' + '</span>' + (it.qty ? '<span class="muted">' + esc(scaleText(tr(it.qty), f)) + '</span>' : '') + '</li>'; }).join('') + '</ul>';
  }
  if (!o.flex && !x.r.src.p && !x.r.src.alt) h += '<button class="link" data-act="editMeal" data-d="' + x.r.src.d + '" data-s="' + x.r.src.s + '" data-o="' + x.r.src.o + '">' + esc(t('editMeal')) + '</button> ';
  h += '<button class="link" data-act="kcalEdit" data-d="' + x.r.src.d + '" data-s="' + x.r.src.s + '" data-o="' + x.r.src.o + '">' + esc(t('editKcal')) + '</button>';
  return h + '</div>';
}

/* ---------- render: groceries ---------- */
// Pantry staples (oil, spices, sauces) stay off the list until you say you're running low.
const STAPLE_IDS = new Set(['oil', 'zaatar', 'sumac', 'mustard', 'ketchup', 'balsamic']);
const STAPLE_RX = /\b(salt|pepper|spices?|cumin|cinnamon|paprika|oregano|thyme|turmeric|vinegar|seven spices|baking|stock|bouillon|garlic powder|sweetener|cooking spray|sugar|honey|soy sauce|ghee)\b/i;
const isStaple = e => STAPLE_IDS.has(e.id) || (e.cat === 'other' && STAPLE_RX.test(e.en || ''));
function groItems() {
  const { g, wk } = groState(), rg = groRange(), items = buildGrocery(rg.dates);
  g.hidden = g.hidden || {};
  const low = S.settings.lowStaples || {};
  const staples = items.filter(e => isStaple(e) && low[e.id] !== wk && !g.hidden[e.id]);
  const shown = items.filter(e => !g.hidden[e.id] && !staples.includes(e)), hidden = items.filter(e => g.hidden[e.id]);
  return { g, rg, items, shown, hidden, staples };
}
function renderGroceries() {
  const { g, rg, shown, hidden, staples } = groItems();
  const total = shown.reduce((s, e) => s + (e.alt ? 0 : (e.price || 0)), 0), unpriced = shown.filter(e => e.price == null && !e.alt).length, altN = shown.filter(e => e.alt && e.price != null).length;
  const wd = x => pISO(x).toLocaleDateString(LOC(), { weekday: 'short', day: 'numeric', month: 'short' });
  let h = '<div class="page has-bar"><h1>' + esc(t('tabGroceries')) + '</h1>' +
    '<button class="btn pri block" style="margin-top:12px" data-act="shopNow">' + UI.navCart + esc(t('shopNow')) + '</button>' +
    '<div class="b" style="margin-top:14px">' + esc(t('howManyDays')) + '</div><div class="dpick">';
  for (let i = 1; i <= 7; i++) h += '<button data-act="groDays" data-v="' + i + '" aria-pressed="' + (rg.n === i) + '">' + (i === 7 ? esc(t('week')) : i) + '</button>';
  h += '</div><div class="small muted b" style="margin-top:8px">' + esc(t('groDates', { a: wd(rg.dates[0]), b: wd(rg.dates[rg.dates.length - 1]) })) + (rg.fromPlan ? ' <button class="link" data-act="groToday">' + esc(t('groFromToday')) + '</button>' : '') + '</div>';
  if (altN) h += '<p class="small muted b">' + esc(t('altNote')) + '</p>';
  GCATS.forEach(([cid, en0, ar0]) => { const en = LL(en0, ar0);
    const list = shown.filter(e => e.cat === cid).sort((a, b) => nm(a).localeCompare(nm(b)));
    if (!list.length) return;
    h += '<div class="h3 sec-title">' + esc(en) + '</div><div class="card list">' + list.map(e => '<div class="grow">' + foodTile(e.icon, 26, 40) + '<span class="flex1"><span class="gname block">' + esc(nm(e)) + '</span><span class="small muted b">' + esc(e.qty) + '</span></span>' + (e.price != null ? '<span class="b price">' + money(e.price) + '</span>' : '<span class="noprice">' + esc(t('noPrice')) + '</span>') + '<button class="iconbtn" data-act="groHide" data-id="' + esc(e.id) + '" aria-label="' + esc(t('dontNeed', { f: nm(e) })) + '">' + UI.x + '</button></div>').join('') + '</div>';
  });
  h += '<div class="h3 sec-title">' + esc(t('ownItems')) + '</div><div class="card list dashed">' + g.extra.map(e => '<div class="grow"><span class="flex1 gname">' + esc(e.name) + '</span><button class="iconbtn" data-act="delGro" data-id="' + esc(e.id) + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button></div>').join('') +
    '<form class="row" data-form="addGro" style="padding:10px 0"><label class="flex1"><span class="sr">' + esc(t('ownItems')) + '</span><input class="inp" id="groNew" placeholder="' + esc(t('ownPh')) + '"></label><button class="btn saffb sq" type="submit" aria-label="' + esc(t('add')) + '">' + UI.plus + '</button></form></div>';
  if (staples.length) h += '<details class="card fold staples"><summary class="h3">' + esc(t('staplesN', { n: staples.length })) + UI.chev + '</summary><p class="tiny muted b" style="margin:0 0 6px">' + esc(t('staplesHint')) + '</p>' + staples.map(e => '<div class="grow">' + foodTile(e.icon, 22, 34) + '<span class="flex1 gname">' + esc(nm(e)) + '</span><button class="btn sec sm" data-act="groLow" data-id="' + esc(e.id) + '">' + esc(t('runningLow')) + '</button></div>').join('') + '</details>';
  if (hidden.length) h += '<details class="card fold"><summary class="h3">' + esc(t('removedN', { n: hidden.length })) + UI.chev + '</summary>' + hidden.map(e => '<div class="grow"><span class="flex1 muted">' + esc(nm(e)) + '</span><button class="btn sec sm" data-act="groShow" data-id="' + esc(e.id) + '">' + esc(t('putBack')) + '</button></div>').join('') + '</details>';
  ui.groTotal = total;
  h += '</div><div class="totalbar"><div class="flex1"><div class="tiny muted b">' + esc(t('avgFor', { n: rg.n })) + '</div><div class="big">' + money(total) + (unpriced ? ' <small class="muted">' + esc(t('soFar')) + '</small>' : '') + '</div>' + (unpriced ? '<div class="tiny muted b">' + esc(unpriced === 1 ? t('unpriced1') : t('unpriced2', { n: unpriced })) + '</div>' : '') + '</div><button class="btn sec sm" data-act="copyList">' + esc(t('copyList')) + '</button></div>';
  return h;
}
function openShop() {
  const { g, shown } = groItems();
  const rows = shown.slice().sort((a, b) => GCATS.findIndex(c => c[0] === a.cat) - GCATS.findIndex(c => c[0] === b.cat) || nm(a).localeCompare(nm(b))).map(e => ({ id: e.id, name: nm(e), qty: e.qty })).concat(g.extra.map(e => ({ id: e.id, name: e.name, qty: '' })));
  const done = rows.filter(r => g.checked[r.id]).length;
  sheet('<div class="h2" id="sheetH">' + esc(t('shopNow')) + '</div><div class="row" style="margin:6px 0 10px"><div class="bar saff flex1"><i style="width:' + (rows.length ? Math.round(done / rows.length * 100) : 0) + '%"></i></div><span class="small b muted">' + esc(t('inCart', { a: done, b: rows.length })) + '</span></div>' +
    '<div class="list">' + rows.map(r => '<button class="grow" data-act="gro" data-id="' + esc(r.id) + '" aria-pressed="' + !!g.checked[r.id] + '"><span class="box">' + UI.check + '</span><span class="flex1"><span class="gname block">' + esc(tr(r.name)) + '</span>' + (r.qty ? '<span class="small muted b">' + esc(r.qty) + '</span>' : '') + '</span></button>').join('') + '</div>' +
    '<button class="btn sec block" style="margin-top:14px" data-act="closeSheet">' + esc(t('close')) + '</button>');
}

/* ---------- render: progress ---------- */
function weekStats() {
  const days = []; for (let i = 0; i < 7; i++) days.push(addDays(today(), -i));
  const logs = days.map(d => S.logs[d] || {});
  const meals = logs.reduce((n, l) => n + Object.values(l.done || {}).filter(Boolean).length, 0);
  const water = logs.filter(l => (l.water || 0) >= glassesGoal()).length;
  const stepDays = logs.filter(l => l.steps).length;
  const steps = stepDays ? Math.round(logs.reduce((n, l) => n + (l.steps || 0), 0) / stepDays) : 0;
  const habits = logs.filter(habitDay).length;
  const ws = S.weights.filter(w => w.d >= days[6]).sort((a, b) => a.d < b.d ? -1 : 1);
  const kg = ws.length >= 2 ? Math.round((ws[0].kg - ws[ws.length - 1].kg) * 10) / 10 : null;
  const moved = logs.reduce((n, l) => n + movedMin(l), 0);
  return { meals, water, steps, habits, kg, moved };
}
function weekCard() {
  const w = weekStats(), hide = S.settings.hideNums;
  const tile = (icon, big, small) => '<div class="mini"><b>' + big + '</b><span>' + esc(small) + '</span></div>';
  return '<section class="card" style="margin-top:12px"><div class="row between"><span class="h3">' + esc(t('weekTitle')) + '</span><span class="small b muted">' + esc(t('last7')) + '</span></div><div class="grid2" style="margin-top:10px">' +
    tile('', w.meals, t('weekMeals')) +
    tile('', hide ? '-' : (w.kg == null ? '-' : (w.kg > 0 ? '-' : w.kg < 0 ? '+' : '') + Math.abs(w.kg) + ' kg'), t('weekWeight')) + tile('', w.moved ? fmt(w.moved) : '-', t('weekMove')) + '</div></section>';
}
function renderProgress() {
  const u = S.settings.unit || 'kg';
  const ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
  let h = '<div class="page"><h1>' + esc(t('tabProgress')) + '</h1>' + meadowHTML() + treeCard() + weekCard();
  if (ws.length && S.settings.hideNums) {
    h += '<div class="card" style="margin-top:12px"><div class="lost">' + charSvg('zaytoun', 60) + '<div><div class="lostbig">' + esc(t('hiddenTitle', { n: ws.length })) + '</div><div class="small b">' + esc(t('hiddenBody', { d: prettyDate(ws[ws.length - 1].d) })) + '</div></div></div></div>';
  } else if (ws.length) {
    const a = ws[0], b = ws[ws.length - 1], lost = Math.round((a.kg - b.kg) * 10) / 10;
    const goal = Number(S.goal) || null;
    const pct = goal && a.kg > goal ? Math.max(0, Math.min(100, Math.round((a.kg - b.kg) / (a.kg - goal) * 100))) : null;
    h += '<div class="card" style="margin-top:12px"><div class="wvs"><div><div class="small b muted">' + esc(t('day1')) + ' · ' + esc(prettyDate(a.d)) + '</div><div class="wbig muted2">' + a.kg + '</div><div class="small b muted2">' + u + '</div></div>' +
      '<svg width="40" height="24" viewBox="0 0 40 24" aria-hidden="true" class="flipx"><path d="M4 12h28M24 4l8 8-8 8" stroke="#F2A93B" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
      '<div><div class="small b muted">' + esc(t('todayW')) + ' · ' + esc(prettyDate(b.d)) + '</div><div class="wbig terra">' + b.kg + '</div><div class="small b muted">' + u + '</div></div></div>' +
      '<div class="lost" hidden>' + charSvg('zaytoun', 60) + '<div><div class="lostbig">' + esc(lost > 0 ? t('lighter', { n: lost, u }) : lost < 0 ? t('heavier', { n: -lost, u }) : t('sameDay1')) + '</div><div class="small b">' + esc(lost > 0 ? t('sinceDay1', { e: equiv(lost) }) : t('trendNote')) + '</div></div></div>' +
      (pct != null ? '<div class="row" style="margin-top:12px"><div class="bar saff"><i style="width:' + pct + '%"></i></div><span class="small b muted">' + esc(t('toGoal', { p: pct, g: goal, u })) + '</span></div>' : '') + '</div>';
    h += '<div class="card" style="margin-top:12px"><div class="row">' + [[21, t('r3w')], [90, t('r3m')], [0, t('rAll')]].map(r => '<button class="chip" data-act="wRange" data-v="' + r[0] + '" aria-pressed="' + (ui.wRange === r[0]) + '">' + esc(r[1]) + '</button>').join('') + '</div><p class="small b" style="margin:10px 0 0">' + esc(t('chartSum', { a: a.kg, u, d: prettyDate(a.d), b: b.kg, n: ws.length })) + '</p><div class="fig" id="wfig"><svg role="img" aria-label="' + esc(t('chartLabel')) + '"></svg></div></div>';
  } else {
    h += '<div class="card" style="margin-top:12px"><div class="lost">' + charSvg('zaytoun', 60) + '<div class="small b">' + esc(t('firstWeigh')) + '</div></div></div>';
  }
  h += '<button class="btn pri block" style="margin-top:14px" data-act="weigh">' + esc(t('logWeight')) + '</button>';
  // photos
  const wk = cycleStart(today()), mine = S.photos.find(p => p.week === wk);
  h += '<div class="h3 sec-title">' + esc(t('photos')) + '</div><p class="small muted b" style="margin:0 0 10px">' + esc(t('photosHint')) + '</p>';
  if (S.photos.length) {
    const lt = S.photos[S.photos.length - 1];
    h += '<button class="card row photocard" data-act="photoView" data-i="' + (S.photos.length - 1) + '" style="width:100%;text-align:start"><span class="pcam" aria-hidden="true">' + UI.camera + '</span><span class="flex1"><span class="h3 block">' + esc(t('viewPhotos', { n: S.photos.length })) + '</span><span class="small muted b">' + esc(t('photoLatest', { d: prettyDate(lt.date) })) + '</span></span>' + UI.chev + '</button>';
    h += '<div class="row wrapr" style="margin-top:10px">' + photoButtons(true) + '</div>';
  } else h += '<div class="ph add wide"><span class="b">' + esc(t('addFirstPhoto')) + '</span>' + photoButtons() + '</div>';
  // badges
  const cnt = badgeCounts();
  h += '<div class="h3 sec-title">' + esc(t('badges')) + '</div><div class="badges">' + BADGES.map(b => {
    const n = cnt[b[0]], lv = badgeLevel(b, n), next = b[7][lv];
    if (b[0] === 'kg' && S.settings.hideNums) return '';
    return '<div class="badge">' + badgeSvg(b[5], b[6], lv > 0, 70) + '<b' + (lv ? '' : ' class="muted"') + '>' + esc(LL(b[1], b[2])) + '</b><span class="tiny b">' + (lv ? esc(LL(TIER_NAMES[lv - 1][0], TIER_NAMES[lv - 1][1])) + ' ' + '★'.repeat(lv) : esc(t('locked'))) + '</span><span class="tiny muted">' + esc((b[0] === 'kg' ? fmtL(Math.round(n * 10) / 10) : fmt(n)) + ' ' + (lang() === 'ar' ? b[4] : n === 1 ? b[3].replace(/\b(meals|days|weigh-ins|photos|lists)\b/, w => w.slice(0, -1)) : b[3])) + '</span>' + (next != null ? '<span class="bbar" title="' + esc(t('nextAt', { n: next })) + '"><i style="width:' + Math.min(100, Math.round(n / next * 100)) + '%;background:' + b[5] + '"></i></span><span class="tiny muted">' + esc(t('nextAt', { n: next })) + '</span>' : '') + '</div>';
  }).join('') + '</div>';
  return h + '</div>';
}
// Progress photos open one at a time in their own pop-up, never on the page itself.
function openPhoto(i) {
  const n = S.photos.length; if (!n) { closeSheet(); return; }
  i = Math.max(0, Math.min(n - 1, i)); ui.photoI = i;
  const p = S.photos[i], lbl = i === 0 ? t('photoStart', { d: prettyDate(p.date) }) : i === n - 1 ? t('photoLatest', { d: prettyDate(p.date) }) : prettyDate(p.date);
  sheet('<div class="row between"><div class="h2" id="sheetH">' + esc(t('photos')) + '</div><button class="iconbtn" data-act="closeSheet" aria-label="' + esc(t('close')) + '">' + UI.x + '</button></div>' +
    '<div class="pview"><img src="' + esc(p.data) + '" alt="' + esc(t('photoAltWeek', { d: prettyDate(p.date) })) + '"></div>' +
    '<div class="row between" style="margin-top:10px"><button class="btn sec sq" data-act="photoView" data-i="' + (i - 1) + '"' + (i ? '' : ' disabled') + ' aria-label="' + esc(t('prevPhoto')) + '"><span style="display:inline-flex;transform:scaleX(-1)">' + UI.chev + '</span></button><span class="b">' + esc(lbl) + ' · ' + (i + 1) + '/' + n + '</span><button class="btn sec sq" data-act="photoView" data-i="' + (i + 1) + '"' + (i < n - 1 ? '' : ' disabled') + ' aria-label="' + esc(t('nextPhoto')) + '">' + UI.chev + '</button></div>' +
    '<button class="btn ghost sm block" style="margin-top:10px" data-act="delPhoto" data-w="' + esc(p.week) + '">' + esc(t('removePhoto')) + '</button>', 'photosheet');
  const im = $('.pview');
  if (im) { let x0 = null; im.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true }); im.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 50) openPhoto(ui.photoI + (dx < 0 ? 1 : -1)); }, { passive: true }); }
}
function photoButtons(small) {
  return '<label class="btn pri ' + (small ? 'sm' : '') + '">' + UI.camera + esc(t('takePhoto')) + '<input type="file" accept="image/*" capture="environment" class="sr photo-in"></label>' +
    '<label class="btn sec ' + (small ? 'sm' : '') + '">' + esc(t('fromGallery')) + '<input type="file" accept="image/*" class="sr photo-in"></label>';
}
function equiv(kg) {
  const k = Math.abs(kg);
  return k >= 5 ? t('eqBig') : k >= 2 ? t('eqRice') : t('eqWater', { n: Math.max(1, Math.round(k * 2)) });
}
function drawWeight() {
  const box = $('#wfig'); if (!box) return;
  const s = box.querySelector('svg');
  const draw = () => {
    const W = s.clientWidth, H = s.clientHeight; if (!W) return;
    let ws = S.weights.slice().sort((a, b) => a.d < b.d ? -1 : 1);
    if (ui.wRange) { const from = addDays(today(), -ui.wRange); const inR = ws.filter(w => w.d >= from); if (inR.length >= 1) ws = inR; }
    const vals = ws.map(w => w.kg).concat(S.goal ? [Number(S.goal)] : []);
    let lo = Math.min(...vals), hi = Math.max(...vals);
    if (hi - lo < 2) { lo -= 1; hi += 1; }
    const pl = 34, pr = 12, pt = 14, pb = 26;
    const t0 = pISO(ws[0].d).getTime(), t1 = Math.max(t0 + 864e5, pISO(ws[ws.length - 1].d).getTime());
    const X = d => pl + (ws.length === 1 ? 0.5 : (pISO(d).getTime() - t0) / (t1 - t0)) * (W - pl - pr);
    const Y = v => pt + (hi - v) / (hi - lo) * (H - pt - pb);
    let g = '';
    [hi, (hi + lo) / 2, lo].forEach(v => { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(v) + '" y2="' + Y(v) + '" stroke="#E7EDDA" stroke-width="1.5"/><text x="' + (pl - 6) + '" y="' + (Y(v) + 4) + '" text-anchor="end" font-size="11" font-weight="800" fill="#5D6B5F">' + Math.round(v * 10) / 10 + '</text>'; });
    if (S.goal) g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(Number(S.goal)) + '" y2="' + Y(Number(S.goal)) + '" stroke="#F2A93B" stroke-width="2" stroke-dasharray="5 5"/>';
    if (ws.length > 1) {
      const line = ws.map((w, i) => (i ? 'L' : 'M') + X(w.d).toFixed(1) + ' ' + Y(w.kg).toFixed(1)).join(' ');
      g += '<path d="' + line + ' L' + X(ws[ws.length - 1].d).toFixed(1) + ' ' + (H - pb) + ' L' + X(ws[0].d).toFixed(1) + ' ' + (H - pb) + ' Z" fill="#FFE6D8" opacity=".55"/><path d="' + line + '" fill="none" stroke="#F24E12" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
    }
    const sel = ui.wSel != null && ws[ui.wSel] ? ui.wSel : ws.length - 1;
    ws.forEach((w, i) => { g += '<circle tabindex="0" role="button" aria-label="' + esc(w.kg + ' ' + (S.settings.unit || 'kg') + ', ' + prettyDate(w.d)) + '" data-wi="' + i + '" cx="' + X(w.d) + '" cy="' + Y(w.kg) + '" r="' + (i === sel ? 8 : 5.5) + '" fill="' + (i === sel ? '#F2A93B' : '#FFF') + '" stroke="' + (i === sel ? '#FFF' : '#F24E12') + '" stroke-width="3" style="cursor:pointer"/>'; });
    const sw = ws[sel], tx = Math.min(W - pr - 50, Math.max(pl + 50, X(sw.d))), ty = Y(sw.kg) > 50 ? Y(sw.kg) - 44 : Y(sw.kg) + 14;
    g += '<rect x="' + (tx - 50) + '" y="' + ty + '" width="100" height="30" rx="10" fill="#0F3B33"/><text x="' + tx + '" y="' + (ty + 20) + '" text-anchor="middle" font-size="13" font-weight="900" fill="#FFFDF7">' + sw.kg + ' · ' + esc(prettyDate(sw.d)) + '</text>';
    s.innerHTML = g;
  };
  draw();
  if (window.ResizeObserver) { const ro = new ResizeObserver(draw); ro.observe(s); }
}

/* ---------- render: settings ---------- */
function remindersSheetHTML() {
  const st = S.settings, p = plan();
  const slots = SLOT_ORDER.filter(s => p.days.some(d => d.meals.some(m => m.slot === s)));
  return '<div class="h2">' + esc(t('reminders')) + '</div><p class="small muted b" style="margin:4px 0 8px">' + esc(t('remindersHint')) + '</p><div class="list">' + slots.map(s => '<label class="srow2"><span class="b">' + esc(slotName(s)) + '</span><input class="inp sm time" type="time" data-time="' + s + '" value="' + esc(st.times[s] || DEFAULT_TIMES[s]) + '"></label>').join('') +
    '<label class="srow2"><span class="b">' + esc(t('remWeighTitle')) + '</span><input class="inp sm time" type="time" data-set="weighTime" value="' + esc(st.weighTime || '07:30') + '"></label>' +
    '<label class="srow2"><span class="b">' + esc(t('remLogTitle')) + '</span><input class="inp sm time" type="time" data-set="logTime" value="' + esc(st.logTime || '09:00') + '"></label>' +
    '<div class="srow2"><span class="b">' + esc(t('remPhotoTitle')) + '</span><span class="small b muted">' + esc(t('mondaySix')) + '</span></div></div>' +
    '<div style="padding:12px 0"><button class="btn pri block" data-act="calendar">' + esc(t('addToCalendar')) + '</button><p class="tiny muted b">' + esc(t('calendarHint')) + '</p><button class="btn ' + (notifState() === 'granted' ? 'sec' : 'saffb') + ' block" data-act="notify">' + esc(notifState() === 'granted' ? t('notifOn') : t('notifTurnOn')) + '</button>' + (notifState() === 'blocked' ? '<p class="tiny muted b">' + esc(t('notifBlocked')) + '</p>' : '<p class="tiny muted b">' + esc(t('notifHint')) + '</p>') + '</div>' +
    '<button class="btn sec block" data-act="closeSheet">' + esc(t('done')) + '</button>';
}
function renderSettings() {
  const st = S.settings, p = plan(), tg = target(), f = scaleF();
  let h = '<div class="page"><h1>' + esc(t('tabSettings')) + '</h1>';
  h += '<div class="card row between" style="margin-top:14px"><span class="h3">' + esc(t('langTitle')) + '</span>' + langSwitch() + '</div>';
  h += '<div class="card" style="margin-top:10px"><span class="h3 block">' + esc(t('ktAsk')) + '</span>' + kitchenPicker() + '<p class="tiny muted b" style="margin:6px 0 0">' + esc(t('ktHelp')) + '</p></div>';
  const pend = ui.calPend != null && ui.calPend !== tg ? ui.calPend : null, shown = pend != null ? pend : tg;
  h += '<div class="card saff-border" style="margin-top:14px"><div class="h3">' + esc(t('dailyCal')) + '</div><div class="stepper"><button class="btn sec sq" data-act="cal" data-v="-100" aria-label="' + esc(t('less')) + '">' + UI.minus + '</button><div class="center"><div class="calbig" aria-live="polite">' + fmt(shown) + '</div><div class="small b muted">' + esc(t('kcalDay')) + '</div></div><button class="btn sec sq" data-act="cal" data-v="100" aria-label="' + esc(t('more')) + '">' + UI.plus + '</button></div>';
  if (pend != null) {
    const diet = DIET_TIERS.includes(pend);
    h += '<p class="note good">' + esc(t('calPendAny', { k: fmt(pend) })) + '</p><div class="row" style="margin-top:10px"><button class="btn sec flex1" data-act="calCancel">' + esc(t('cancel')) + '</button><button class="btn pri flex1" data-act="calOk">' + esc(t('calConfirm', { k: fmt(pend) })) + '</button></div>';
  } else h += Math.abs(f - 1) < 0.01 ? '<p class="note good">' + esc(t('matchesPlan', { t: fmt(planBase()) })) + '</p>' : '<p class="note good">' + esc(t('resizedNote', { t: fmt(tg) })) + '</p><button class="link" data-act="calReset">' + esc(t('backToPlan', { t: fmt(planBase()) })) + '</button>';
  h += '<p class="small muted b">' + esc(t('calHint')) + '</p><p class="tiny muted b" style="margin:0">' + esc(t('kcalExplain')) + '</p></div>';
  h += '<div class="h3 sec-title">' + esc(t('you')) + '</div><div class="card list">' +
    '<label class="srow2"><span class="b">' + esc(t('name')) + '</span><input class="inp sm" data-set="name" value="' + esc(st.name) + '" autocomplete="given-name"></label>' +
        '<label class="srow2"><span class="b">' + esc(t('height')) + '</span><input class="inp sm" type="number" inputmode="numeric" min="120" max="230" placeholder="cm" data-set="height" value="' + esc(st.height || '') + '"></label>' +
    '<label class="srow2"><span><span class="b block">' + esc(t('hideNums')) + '</span><span class="tiny muted b">' + esc(t('hideNumsHint')) + '</span></span><input type="checkbox" class="swc" data-set="hideNums"' + (st.hideNums ? ' checked' : '') + '></label></div>';
  { const dn = diffDays(st.start, today()), pl = planLen(), cur = dn >= 0 ? (dn % pl) + 1 : 0, wk = dn >= 0 ? Math.floor(dn / pl) + 1 : 0;
    h += '<div class="h3 sec-title">' + esc(t('planStarted')) + '</div><div class="card startcard"><div class="row between"><div><div class="big-date">' + esc(longDate(st.start)) + '</div><div class="tiny muted b">' + esc(dn >= 0 ? t('dayOfPlan', { n: dn + 1 }) : t('notStarted')) + '</div></div>' +
      (dn >= 0 ? '<span class="pill saff">' + esc(t('weekN', { n: wk })) + '</span>' : '') + '</div>' +
      (dn >= 0 ? '<div class="dots" aria-hidden="true">' + Array.from({ length: pl }, (_, q) => '<i class="' + (q < cur ? 'on' : '') + '"></i>').join('') + '</div><div class="tiny muted b">' + esc(t('dayOf', { a: cur, b: pl })) + '</div>' : '') +
      '<p class="tiny muted b" style="margin:8px 0 0">' + esc(t('startFixed')) + '</p>' +
      '<button class="btn sec block" data-act="restart" style="margin-top:8px">' + esc(t('restartPlan')) + '</button></div>';
  }
  h += '<div class="h3 sec-title">' + esc(t('waterSteps')) + '</div><div class="card">' +
    '<div class="row between"><span class="b">' + esc(t('waterDay')) + '</span><span class="b blue-ink">' + st.waterL + ' L</span></div><input type="range" min="1" max="4" step="0.25" value="' + st.waterL + '" data-set="waterL" class="range blue" aria-label="' + esc(t('waterDay')) + '"><div class="tiny muted b">' + esc(t('glassesLine', { g: glassesGoal() })) + '</div>' +
    '<div class="hr"></div><div class="row between"><span class="b">' + esc(t('stepsGoal')) + '</span><span class="b green-ink">' + fmt(st.stepsGoal) + '</span></div><input type="range" min="2000" max="20000" step="500" value="' + st.stepsGoal + '" data-set="stepsGoal" class="range green" aria-label="' + esc(t('stepsGoal')) + '">' +
    '<p class="note good">' + esc(t('stepsHow')) + '</p></div>';
  const slots = SLOT_ORDER.filter(s => p.days.some(d => d.meals.some(m => m.slot === s)));
  h += '<div class="h3 sec-title">' + esc(t('reminders')) + '</div><div class="card list"><button class="srow2 rowbtn" data-act="openReminders"><span><span class="b block">' + esc(t('reminders')) + '</span><span class="tiny muted b">' + esc(t('remindersHint')) + '</span></span>' + UI.chev + '</button></div>';
  h += '<div class="h3 sec-title">' + esc(t('foodsNo')) + '</div><p class="small muted b" style="margin:0 0 8px">' + esc(t('foodsHint')) + '</p><div class="card">';
  FOOD_CATS.forEach(c => {
    const n = c.foods.filter(fd => st.excl[fd[0]]).length;
    h += '<details class="cat"' + (ui.open.has('cat:' + c.id) || n ? ' open' : '') + ' data-cat="' + c.id + '"><summary><span class="b">' + esc(nm(c)) + '</span><span class="tiny muted b">' + esc(n ? t('nHidden', { n }) : t('allEaten')) + ' ' + UI.chev + '</span></summary><div class="chips"><button class="chip grp" data-act="foodAll" data-cat="' + c.id + '" aria-pressed="' + (n === c.foods.length) + '">' + esc(n === c.foods.length ? t('eatAllAgain') : t('noneOfThese')) + '</button>' +
      c.foods.map(fd => foodChip(fd[0], LL(fd[1], fd[2]), st.excl[fd[0]], 'food')).join('') + '</div></details>';
  });
  h += '<div class="chips" style="margin-top:12px">' + (st.custom || []).map(c => foodChip(c.id, c.label, c.mode, 'cfood') + '<button class="chip" data-act="cdel" data-id="' + esc(c.id) + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button>').join('') + '</div>' +
    '<form class="row" data-form="addFood" style="margin-top:10px"><label class="flex1"><span class="sr">' + esc(t('otherFood')) + '</span><input class="inp" id="foodNew" placeholder="' + esc(t('otherFoodPh')) + '"></label><button class="btn saffb sq" type="submit" aria-label="' + esc(t('add')) + '">' + UI.plus + '</button></form></div>';
  h += '<p class="note info" style="margin-top:18px">' + esc(t('healthNote')) + '</p>';
  h += '<div class="h3 sec-title">' + esc(t('yourData')) + '</div><div class="card"><p class="small muted b" style="margin:0 0 12px">' + esc(t('dataHint')) + '</p><div class="stack">' + ownPlanFold(p) + '<button class="btn sec block" data-act="backup">' + esc(t('backup')) + '</button><label class="btn sec block">' + esc(t('restore')) + '<input type="file" class="sr" id="restoreIn" accept=".json,application/json"></label><button class="btn ghost block coral" data-act="wipe">' + esc(t('startOver')) + '</button></div></div>';
  h += '<p class="tiny muted b center" style="margin:24px 0 8px">shawki.' + (p.source ? ' · ' + esc(t('planBy', { s: p.source })) : '') + '</p>';
  return h + '</div>';
}
// Your own plan file lives quietly under Your data (no 'Plan and prices' section any more).
function ownPlanFold(p) {
  const own = S.plans.filter(x => !x.builtin && !x.empty && x.days && x.days.length);
  return '<details class="fold2"><summary class="small b">' + esc(t('ownPlanQ')) + '</summary><p class="tiny muted b">' + esc(t('ownPlanHint')) + '</p>' +
    (own.length ? '<div class="list">' + own.map(x => '<div class="srow2"><span class="b">' + esc(x.name) + '</span>' + (x.id === p.id ? '<button class="btn sec sm" data-act="useLevel">' + esc(t('backToLevel')) + '</button>' : '<span class="row"><button class="btn sec sm" data-act="usePlan" data-id="' + esc(x.id) + '">' + esc(t('use')) + '</button><button class="iconbtn" data-act="delPlan" data-id="' + esc(x.id) + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button></span>') + '</div>').join('') + '</div>' : '') +
    '<label class="btn sec block">' + esc(t('uploadPlan')) + '<input type="file" class="sr" id="planIn" accept=".xlsx,.csv,.tsv"></label><button class="link" data-act="template">' + esc(t('template')) + '</button></details>';
}
function foodChip(id, label, mode, act) {
  return '<button class="chip ' + (mode === 'allergy' ? 'all' : mode === 'dislike' ? 'dis' : '') + '" data-act="' + act + '" data-id="' + esc(id) + '">' + esc(label) + (mode ? ' · ' + esc(t(mode === 'allergy' ? 'allergy' : 'dislike')) : '') + '</button>';
}

/* ---------- main render ---------- */
const TABS = [['today', 'tabToday', 'navToday'], ['plan', 'tabPlan', 'navPlan'], ['move', 'tabMove', 'navMove'], ['groceries', 'tabGroceries', 'navCart'], ['progress', 'tabProgress', 'navProg']];
function render() {
  try { renderInner(); } catch (err) {
    try { console.error(err); } catch (e2) { }
    $('#root').innerHTML = '<main class="page"><div class="card" style="margin-top:24px"><div class="h3">' + esc(t('oops')) + '</div><p class="small b">' + esc(t('oopsBody')) + '</p><button class="btn pri block" data-act="oopsFix">' + esc(t('oopsBtn')) + '</button></div></main>';
  }
}
function renderInner() {
  document.documentElement.lang = lang();
  document.documentElement.dir = lang() === 'ar' ? 'rtl' : 'ltr';
  if (!S.settings.onboarded) { renderWelcome(); return; }
  const y = window.scrollY;
  const body = noPlan() && ['today', 'plan', 'groceries'].includes(ui.tab) ? renderNoPlan() : ui.tab === 'today' ? renderToday() : ui.tab === 'plan' ? renderPlan() : ui.tab === 'groceries' ? renderGroceries() : ui.tab === 'progress' ? renderProgress() : ui.tab === 'move' ? renderMove() : renderSettings();
  $('#root').innerHTML = '<div class="app">' + body + '</div><nav class="nav" aria-label="' + esc(t('mainMenu')) + '"><div>' + TABS.map(([id, k, ic]) => '<button data-act="tab" data-v="' + id + '" ' + (ui.tab === id ? 'aria-current="page"' : '') + '>' + UI[ic] + '<span>' + esc(t(k)) + '</span></button>').join('') + '</div></nav>';
  if (ui.tab === 'progress') drawWeight();
  window.scrollTo(0, y);
}
function go(tab) {
  ui.tab = tab;
  afterBack(() => { try { if (location.hash !== '#' + tab) history.pushState(null, '', '#' + tab); } catch (e) { } });
  render(); window.scrollTo(0, 0);
}

/* ---------- characters ---------- */
const CHAR_NAMES = { shawki: 'Shawki', zaytoun: 'Zaytoun', limoun: 'Limoun', mayya: 'Mayya', batata: 'Batata' };
const CHAR_NAMES_AR = { shawki: 'شوكي', zaytoun: 'زيتون', limoun: 'ليمون', mayya: 'ميّا', batata: 'بطاطا' };
const charName = n => ((lang() === 'ar' ? CHAR_NAMES_AR[n] : 0) || CHAR_NAMES[n] || n);
const charFig = (n, size) => '<figure class="cfig">' + charSvg(n, size, charName(n)) + '<figcaption>' + esc(charName(n)) + '</figcaption></figure>';
function greet(force) {
  if (!S.settings.onboarded || !unlocked() || noPlan()) return;
  const m = dayModel(today());
  if (ui.shieldsUsed && !force) { const n = ui.shieldsUsed; ui.shieldsUsed = 0; shieldScene(n); return; }
  // the big hello shows once a day; tap Shawki any time for another tip
  if (!force && S.settings.greetedOn === today()) return;
  if (!force) { S.settings.greetedOn = today(); save('settings'); }
  const back = missedYesterday();
  const name = S.settings.name || t('friend');
  if (back && !force) {
    scene('<div class="sc-body">' + charFig('batata', 210) + '<div class="sc-name">' + esc(t('batataName')) + '</div><div class="bubble big"><b>' + esc(t('backTitle')) + '</b><p>' + esc(t('backBody')) + '</p></div></div><div class="sc-foot"><button class="btn pri block" data-act="closeScene">' + esc(t('startToday')) + '</button></div>', 'cream');
    return;
  }
  if (!force && weeklyCheckin()) return;
  const hr = new Date().getHours();
  scene('<div class="sc-body"><div class="bubble big"><b>' + esc(t(hr < 12 ? 'gMorning' : hr < 18 ? 'gAfternoon' : 'gEvening', { n: name })) + '</b><p>' + esc(pickTip(m)) + '</p></div><div class="halo">' + buddySvg(BD, 190, { label: buddyName() }) + '</div><div class="sc-name terra">' + esc(buddyName()) + '</div></div>' +
    '<div class="sc-foot"><button class="btn pri block" data-act="closeScene">' + esc(t('showToday')) + '</button></div>', 'cream');
}
function weeklyCheckin() {
  const st = S.settings, last = st.lastCheckin;
  if (last && diffDays(last, today()) < 7) return false;
  if (!last) { st.lastCheckin = today(); save('settings'); return false; }
  const days = []; for (let i = 1; i <= 7; i++) days.push(addDays(today(), -i));
  const logs = days.map(d => S.logs[d] || {});
  const meals = logs.reduce((n, l) => n + Object.values(l.done || {}).filter(Boolean).length, 0);
  const water = logs.filter(l => (l.water || 0) >= glassesGoal()).length;
  const steps = Math.round(logs.reduce((n, l) => n + (l.steps || 0), 0) / 7);
  const ws = S.weights.filter(w => w.d >= days[6]).sort((a, b) => a.d < b.d ? -1 : 1);
  const wtxt = ws.length >= 2 ? t('ciWeight', { n: Math.round((ws[0].kg - ws[ws.length - 1].kg) * 10) / 10 }) : t('ciWeighIn');
  st.lastCheckin = today(); save('settings');
  scene('<div class="sc-body"><div class="bubble big"><b>' + esc(t('ciTitle')) + '</b><ul class="tips">' + [t('ciMeals', { n: meals }), t('ciWater', { n: water }), t('ciSteps', { n: fmt(steps) }), wtxt].map(x => '<li>' + esc(x) + '</li>').join('') + '</ul><p>' + esc(meals >= 25 ? t('ciGreat') : t('ciKeep')) + '</p></div><div class="halo">' + buddySvg(BD, 170, { label: buddyName() }) + '</div></div><div class="sc-foot"><button class="btn pri block" data-act="closeScene">' + esc(t('showToday')) + '</button></div>', 'cream');
  return true;
}
function celebrateMeal(m, slot) {
  const left = m.meals.filter(x => !x.done).length;
  pop('buddy', t('zesty'), t('mealDown', { a: m.meals.length - left, b: left }) + ' · ' + t('leftShort', { n: fmt(Math.max(0, m.left)) }), '#F2A93B',
    slot ? () => { const l = lg(today()); if (l.done[slot]) { l.done[slot] = false; save('logs'); render(); toast(t('undone', { m: slotName(slot) })); } } : null);
}
function celebrateDay() {
  scene('<div class="sc-body"><div class="crew">' + charFig('limoun', 88) + charFig('zaytoun', 88) + charFig('mayya', 88) + '</div><div class="sc-big">' + esc(t('dayDoneTitle')) + '</div><p class="sc-p">' + esc(t('dayDoneBody')) + '</p></div><div class="sc-foot"><button class="btn cream block" data-act="closeScene">' + esc(t('forkYeah')) + '</button></div>', 'terra', 6000);
}

/* ---------- actions ---------- */
function toggleMeal(slot) {
  const date = today(), l = lg(date);
  l.done[slot] = !l.done[slot];
  if (l.part) delete l.part[slot];
  const m = dayModel(date);
  save('logs');
  if (l.done[slot]) {
    if (m.meals.length && m.meals.every(x => x.done)) { if (!l.full) { l.full = true; save('logs'); celebrateDay(); } }
    else celebrateMeal(m, slot);
  }
  checkBadges(); render();
}
function ateSomeSheet(slot) {
  const x = dayModel(today()).meals.find(m => m.slot === slot); if (!x) return;
  sheet('<div class="h2">' + esc(t('ateSomeTitle', { m: slotName(slot) })) + '</div><p class="small muted b">' + esc(t('ateSomeSub')) + '</p>' +
    '<div class="grid3" style="margin-top:12px">' + [[0.25, '¼'], [0.5, '½'], [0.75, '¾']].map(p => '<button class="btn sec" data-act="atePart" data-slot="' + slot + '" data-v="' + p[0] + '"><b class="big-frac">' + p[1] + '</b><span class="tiny b muted block"><bdi>' + fmt(Math.round(x.k * p[0])) + '</bdi> ' + esc(t('kcal')) + '</span></button>').join('') + '</div>' +
    '<form data-form="ateKcal" data-slot="' + slot + '" class="row" style="margin-top:14px;gap:8px"><label class="flex1"><span class="sr">' + esc(t('ateSomeKcal')) + '</span><input class="inp" id="ateK" type="number" inputmode="numeric" min="1" max="3000" placeholder="' + esc(t('ateSomeKcal')) + '"></label><button class="btn pri" type="submit">' + esc(t('save')) + '</button></form>');
}
function atePart(slot, f) {
  const date = today(), l = lg(date), x = dayModel(date).meals.find(m => m.slot === slot);
  if (!x || !(f > 0)) return;
  closeSheet();
  if (f >= 0.97) { if (!l.done[slot]) toggleMeal(slot); return; }
  l.part = l.part || {}; l.part[slot] = Math.round(f * 100) / 100; l.done[slot] = true;
  save('logs');
  const m = dayModel(date);
  if (m.meals.every(z => z.done)) { if (!l.full) { l.full = true; save('logs'); celebrateDay(); } } else celebrateMeal(m, slot);
  checkBadges(); render();
}
/* ---------- barcode scan (camera + Open Food Facts; needs the internet) ---------- */
let scanStop = null;

/* ---------- built-in EAN-13 / UPC-A reader (no outside code) ---------- */
const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'];
const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111'];
const EAN_R = EAN_L.map(c => c.replace(/[01]/g, x => x === '0' ? '1' : '0'));
const EAN_P = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'];
function eanDigit(bits, tables) {
  let best = null, bd = 9;
  tables.forEach(([name, tb]) => tb.forEach((pat, d) => { let e = 0; for (let i = 0; i < 7; i++) if (pat[i] !== bits[i]) e++; if (e < bd) { bd = e; best = { d, name }; } else if (e === bd && best && best.d !== d) best.amb = true; }));
  return bd <= 1 && best && !(bd === 1 && best.amb) ? best : null;
}
function eanCheck(c) { let s = 0; for (let i = 0; i < 12; i++) s += Number(c[i]) * (i % 2 ? 3 : 1); return (10 - s % 10) % 10 === Number(c[12]); }
function decodeEANRow(g) {
  const n = g.length; let mn = 255, mx = 0;
  for (let i = 0; i < n; i++) { if (g[i] < mn) mn = g[i]; if (g[i] > mx) mx = g[i]; }
  if (mx - mn < 40) return null;
  const th = (mn + mx) / 2, runs = []; let cur = g[0] < th ? 1 : 0, st = 0;
  for (let i = 1; i <= n; i++) { const v = i < n ? (g[i] < th ? 1 : 0) : -1; if (v !== cur) { runs.push({ dark: cur, x: st, w: i - st }); cur = v; st = i; } }
  for (let r = 0; r + 2 < runs.length; r++) {
    const a = runs[r], b = runs[r + 1], c = runs[r + 2]; if (!a.dark) continue;
    const u = (a.w + b.w + c.w) / 3; if (u < 1.2 || Math.abs(a.w - u) > u * .45 || Math.abs(b.w - u) > u * .45 || Math.abs(c.w - u) > u * .45) continue;
    if (a.x + 95 * u > n + u * 2) continue;
    for (const k of [1, .985, 1.015, .97, 1.03]) {
      const uu = u * k, bit = m => { const x = a.x + (m + .5) * uu, i0 = Math.max(0, Math.floor(x - uu * .3)), i1 = Math.min(n - 1, Math.ceil(x + uu * .3)); let sum = 0, cnt = 0; for (let i = i0; i <= i1; i++) { sum += g[i]; cnt++; } return cnt && sum / cnt < th ? '1' : '0'; };
      let bits = ''; for (let m = 0; m < 95; m++) bits += bit(m);
      if (bits.slice(0, 3) !== '101' || bits.slice(45, 50) !== '01010' || bits.slice(92) !== '101') continue;
      let left = [], par = '', ok = true;
      for (let i = 0; i < 6 && ok; i++) { const r2 = eanDigit(bits.slice(3 + i * 7, 10 + i * 7), [['L', EAN_L], ['G', EAN_G]]); if (!r2) ok = false; else { left.push(r2.d); par += r2.name; } }
      if (!ok) continue; const first = EAN_P.indexOf(par); if (first < 0) continue;
      const right = []; for (let i = 0; i < 6 && ok; i++) { const r2 = eanDigit(bits.slice(50 + i * 7, 57 + i * 7), [['R', EAN_R]]); if (!r2) ok = false; else right.push(r2.d); }
      if (!ok) continue; const code = String(first) + left.join('') + right.join('');
      if (eanCheck(code)) return code;
    }
  }
  return null;
}
function decodeEANImage(img) {
  const W = img.width, H = img.height, d = img.data;
  for (const f of [.5, .42, .58, .34, .66, .26, .74, .18, .82]) {
    const y = Math.floor(H * f), g = new Array(W);
    for (let x = 0; x < W; x++) { const o = (y * W + x) * 4; g[x] = (d[o] * 299 + d[o + 1] * 587 + d[o + 2] * 114) / 1000; }
    const c = decodeEANRow(g) || decodeEANRow(g.slice().reverse()); if (c) return c;
  }
  return null;
}

/* ---------- photo of a food label ---------- */
function openLabel() {
  sheet('<div class="h2" id="sheetH">' + esc(t('labelBtn')) + '</div><p class="small muted b">' + esc(t('labelHint')) + '</p>' +
    '<label class="btn pri block">' + UI.camera + esc(t('labelTake')) + '<input type="file" accept="image/*" capture="environment" class="sr" id="labelIn"></label>' +
    '<button class="btn sec block" style="margin-top:12px" data-act="closeSheet">' + esc(t('close')) + '</button>');
  ocrWorker().catch(() => { }); // start getting the reader ready while the camera opens
}
// Offline text reader (Tesseract.js, bundled in vendor/tesseract). Loaded only when a label photo is used.
let ocrP = null, ocrNoCache = false;
function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = no; document.head.appendChild(s); }); }
// The English reading data goes into the reader's own cache first. Hosts that can't serve a .traineddata file get a text copy instead.
function idbKV(mode, key, val) {
  return new Promise((ok, no) => {
    const rq = indexedDB.open('keyval-store');
    rq.onupgradeneeded = () => rq.result.createObjectStore('keyval');
    rq.onerror = () => no(rq.error);
    rq.onsuccess = () => { const db = rq.result; const tx = db.transaction('keyval', mode === 'get' ? 'readonly' : 'readwrite'); const st = tx.objectStore('keyval'); const r = mode === 'get' ? st.get(key) : st.put(val, key); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); };
  });
}
async function ocrLangReady(base) {
  const key = 'shawki-ocr/eng.traineddata';
  try { if (await idbKV('get', key)) return null; } catch (e) { ocrNoCache = true; }
  let res = await fetch(base + 'lang-data/eng.traineddata').catch(() => null), bytes = null;
  if (res && res.ok) bytes = new Uint8Array(await res.arrayBuffer());
  if (!bytes || bytes.length < 100000) { bytes = null; res = await fetch(base + 'lang-data/eng.traineddata.b64.txt').catch(() => null); if (res && res.ok) { const bin = atob((await res.text()).trim()); bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); } }
  if (bytes && bytes.length > 100000 && !ocrNoCache) try { await idbKV('put', key, bytes); } catch (e) { ocrNoCache = true; }
  return bytes;
}
function ocrWorker() {
  if (ocrP) return ocrP;
  const base = new URL('vendor/tesseract/', location.href).href;
  ocrP = (window.Tesseract ? Promise.resolve() : loadScript(base + 'dist/tesseract.min.js'))
    .then(() => ocrLangReady(base))
    .then(bytes => window.Tesseract.createWorker(ocrNoCache && bytes ? [{ code: 'eng', data: bytes }] : 'eng', 1, { workerPath: base + 'dist/worker.min.js', corePath: base + 'core/', langPath: base + 'lang-data/', cachePath: 'shawki-ocr', gzip: false, cacheMethod: ocrNoCache ? 'none' : 'write' }))
    .catch(e => { ocrP = null; throw e; });
  return ocrP;
}
// Finds the calories on a nutrition label. Returns { k, per100 } or null.
function parseLabel(text) {
  const tx = String(text || '').replace(/[|]/g, ' ').replace(/(\d)[ ,](\d{3})\b/g, '$1$2');
  const lines = tx.split(/\n+/);
  const per100 = /(per|\/)\s*100\s*(g|m[l1])|100\s*(g|m[l1])/i.test(tx);
  let k = null;
  const kc = tx.match(/(\d{1,4}(?:[.,]\d)?)\s*k\s*cal/i) || tx.match(/k\s*cal[^\d]{0,6}(\d{1,4}(?:[.,]\d)?)/i);
  if (kc) k = Math.round(parseFloat(kc[1].replace(',', '.')));
  if (k == null) { const ln = lines.find(l => /energy|calories|calorie/i.test(l)); const n = ln && ln.match(/\b(\d{2,4})\b(?!\s*k\s*j)/i); if (n) k = Number(n[1]); }
  if (k == null) { const kj = tx.match(/(\d{2,5})\s*k\s*j/i); if (kj) k = Math.round(Number(kj[1]) / 4.184); }
  if (k == null || !(k > 0 && k < 3000)) return null;
  return { k, per100 };
}
async function handleLabel(file) {
  let url = '';
  try { url = URL.createObjectURL(file); } catch (e) { }
  sheet('<div class="h2" id="sheetH">' + esc(t('labelBtn')) + '</div>' + (url ? '<img class="labelimg" alt="" src="' + url + '">' : '') + '<p class="small b" role="status" id="ocrMsg"><span class="spin" aria-hidden="true"></span> ' + esc(t('labelReading')) + '</p>');
  let text = '';
  try {
    const w = await Promise.race([ocrWorker(), new Promise((_, no) => setTimeout(() => no(new Error('slow')), 45000))]);
    const r = await w.recognize(file);
    text = (r && r.data && r.data.text) || '';
  } catch (e) { text = ''; }
  if (!$('#ocrMsg')) return; // closed while reading
  const found = parseLabel(text);
  const per = found ? found.per100 : false;
  sheet('<div class="h2" id="sheetH">' + esc(t('labelBtn')) + '</div>' + (url ? '<img class="labelimg" alt="" src="' + url + '">' : '') +
    '<p class="small b ' + (found ? 'saff-ink2' : 'muted') + '">' + esc(found ? t('labelFound') : t('labelNotFound')) + '</p>' +
    '<form data-form="labelAdd"><label class="field"><span>' + esc(t('whatWasIt')) + '</span><input class="inp" id="lbN" required data-autofocus></label>' +
    '<label class="field"><span>' + esc(per ? t('labelKcal100') : t('labelKcal')) + '</span><input class="inp" id="lbK" type="number" inputmode="numeric" min="0" max="3000" required value="' + (found ? found.k : '') + '"></label>' +
    (per ? '<label class="field"><span>' + esc(t('howManyGrams')) + '</span><input class="inp" id="lbG" type="number" inputmode="numeric" min="5" max="2000" value="100"></label>' : '') +
    '<button class="btn pri block" type="submit" style="margin-top:12px">' + esc(t('add')) + '</button></form>');
  ui.labelPer = per;
}
function stopScan() { if (scanStop) { try { scanStop(); } catch (e) { } scanStop = null; } }
async function openScan() {
  sheet('<div class="h2" id="sheetH">' + esc(t('scanBarcode')) + '</div><p class="small muted b">' + esc(t('scanHint')) + '</p><div class="scanbox"><video id="scanV" playsinline muted></video></div><p class="small b" id="scanMsg" aria-live="polite"></p>' +
    '<form data-form="scanManual" class="row" style="margin-top:8px"><label class="flex1"><span class="sr">' + esc(t('typeBarcode')) + '</span><input class="inp" id="scanIn" inputmode="numeric" placeholder="' + esc(t('typeBarcode')) + '"></label><button class="btn saffb sq" type="submit" aria-label="' + esc(t('add')) + '">' + UI.chev + '</button></form>' +
    '<button class="btn sec block" style="margin-top:12px" data-act="closeSheet">' + esc(t('close')) + '</button>');
  const v = $('#scanV'), msg = $('#scanMsg'), say = m => { if (msg) msg.textContent = m; };
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    v.srcObject = stream; await v.play();
    let alive = true; scanStop = () => { alive = false; stream.getTracks().forEach(tr => tr.stop()); };
    if ('BarcodeDetector' in window) {
      const det = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
      const tick = async () => { if (!alive || !document.contains(v)) { stopScan(); return; } try { const c = await det.detect(v); if (c.length) { stopScan(); lookupBarcode(c[0].rawValue); return; } } catch (e) { } setTimeout(tick, 300); };
      tick();
    } else {
      // No BarcodeDetector (iPhone Safari): read the camera frames with the small built-in EAN decoder. Nothing is loaded from the internet.
      const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
      const tick = () => {
        if (!alive || !document.contains(v)) { stopScan(); return; }
        try {
          const w = Math.min(1280, v.videoWidth || 0), h = w ? Math.round(w * v.videoHeight / v.videoWidth) : 0;
          if (w) { cv.width = w; cv.height = h; cx.drawImage(v, 0, 0, w, h); const code = decodeEANImage(cx.getImageData(0, 0, w, h)); if (code) { stopScan(); lookupBarcode(code); return; } }
        } catch (e) { }
        setTimeout(tick, 250);
      };
      tick();
    }
  } catch (e) { say(t('scanNoCam')); }
}
async function lookupBarcode(code) {
  code = String(code || '').replace(/\D/g, ''); if (!code) return;
  const mine = (store.get('codes', {}) || {})[code];
  if (mine) { openQty({ n: mine.n, k: mine.k, icon: pickIcon(mine.n) }); return; }
  const msg = $('#scanMsg'); if (msg) msg.textContent = t('searching');
  try {
    const r = await fetch('https://world.openfoodfacts.org/api/v2/product/' + code + '.json?fields=product_name,brands,nutriments,serving_size');
    const j = await r.json(), p = j.product || {}, k = Math.round((p.nutriments || {})['energy-kcal_100g'] || 0);
    if (j.status === 1 && p.product_name && k) { openQty({ n: [p.product_name, p.brands && p.brands.split(',')[0]].filter(Boolean).join(' · ').slice(0, 60), per100: k, icon: pickIcon(p.product_name), serving: p.serving_size || '' }); return; }
    ui.scanCode = code;
    sheet('<div class="h2" id="sheetH">' + esc(t('scanNotFound')) + '</div><p class="small muted b">' + esc(t('scanNotFoundBody')) + '</p><form data-form="extra"><label class="field"><span>' + esc(t('whatWasIt')) + '</span><input class="inp" id="exN" required data-autofocus></label><label class="field"><span>' + esc(t('howManyKcal')) + '</span><input class="inp" id="exK" type="number" inputmode="numeric" min="0" max="3000" required></label><button class="btn pri block" type="submit" style="margin-top:12px">' + esc(t('add')) + '</button></form>');
  } catch (e) { if (msg) msg.textContent = t('offFail'); }
}
function openQty(q) {
  ui.qty = q;
  const grams = !!q.per100;
  sheet('<div class="row">' + foodTile(q.icon || 'plate', 30, 48) + '<div class="flex1"><div class="h2" id="sheetH">' + esc(q.n) + '</div><div class="small muted b">' + esc(grams ? t('per100', { k: fmt(q.per100) }) + (q.serving ? ' · ' + q.serving : '') : t('perPortion', { k: fmt(q.k) })) + '</div></div></div>' +
    '<label class="field" style="margin-top:12px"><span>' + esc(grams ? t('howManyGrams') : t('howMany')) + '</span><div class="stepper"><button class="btn sec sq" type="button" data-act="qtyStep" data-v="' + (grams ? -10 : -0.5) + '" aria-label="' + esc(t('less')) + '">' + UI.minus + '</button><input class="inp center" id="qN" type="number" inputmode="decimal" min="' + (grams ? 5 : 0.5) + '" step="' + (grams ? 5 : 0.5) + '" value="' + (grams ? (parseFloat(q.serving) || 100) : 1) + '"><button class="btn sec sq" type="button" data-act="qtyStep" data-v="' + (grams ? 10 : 0.5) + '" aria-label="' + esc(t('more')) + '">' + UI.plus + '</button></div></label>' +
    '<p class="h3 center" id="qK" aria-live="polite"></p><button class="btn pri block" data-act="qtyAdd">' + esc(t('add')) + '</button>');
  qtyLive();
  setTimeout(() => { const i = $('#qN'); if (i) i.addEventListener('input', qtyLive); }, 0);
}
function qtyLive() { const q = ui.qty, i = $('#qN'), o = $('#qK'); if (!q || !i || !o) return; const v = Number(i.value) || 0; o.textContent = fmt(q.per100 ? q.per100 * v / 100 : q.k * v) + ' ' + t('kcal'); }
async function offSearch() {
  const q = ui.q.trim(), box = $('#foodRes'); if (!q || !box) return;
  box.innerHTML = '<p class="small muted b">' + esc(t('searching')) + '</p>';
  try {
    const r = await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size=12&fields=product_name,brands,nutriments,serving_size&search_terms=' + encodeURIComponent(q));
    const j = await r.json();
    ui.off = (j.products || []).map(p => ({ n: [p.product_name, p.brands && p.brands.split(',')[0]].filter(Boolean).join(' · ').slice(0, 60), k100: Math.round((p.nutriments || {})['energy-kcal_100g'] || 0), serving: p.serving_size || '' })).filter(p => p.n && p.k100 > 0).slice(0, 10);
    box.innerHTML = ui.off.length ? '<div class="results">' + ui.off.map((p, i) => '<button class="res" data-act="offPick" data-i="' + i + '">' + foodTile(pickIcon(p.n), 22, 36) + '<span class="flex1">' + esc(p.n) + '</span><b>' + fmt(p.k100) + ' ' + esc(t('kcal')) + '/100 g</b></button>').join('') + '</div><p class="tiny muted b">' + esc(t('offSource')) + '</p>' : '<p class="small muted b">' + esc(t('offNone')) + '</p>';
  } catch (e) { box.innerHTML = '<p class="note warn">' + esc(t('offFail')) + '</p>'; }
}
function addExtra(n, k, icon) {
  const l = lg(today());
  l.extras.push({ n: String(n).slice(0, 60), k: Math.max(0, Math.round(Number(k) || 0)), icon: icon || pickIcon(n) });
  const rc = (store.get('recent', []) || []).filter(r => r.n !== String(n).slice(0, 60)); rc.unshift({ n: String(n).slice(0, 60), k: Math.max(0, Math.round(Number(k) || 0)), icon: icon || pickIcon(n) }); store.set('recent', rc.slice(0, 8));
  ui.q = '';
  save('logs'); checkBadges(); closeSheet(); render();
}
function openMealSheet(slot, date) {
  date = date || today();
  const info = dayInfo(date), x = mealsFor(date, info.d).find(z => z.slot === slot);
  if (!x) return;
  const o = x.r.opt;
  sheet('<div class="row">' + lArt(o, 50, '#FFF4B8') + '<div class="flex1"><div class="small muted b">' + esc(slotName(slot)) + ' · ' + fmtTime(x.time) + ' · ' + fmt(x.k) + ' ' + esc(t('kcal')) + '</div><div class="h2">' + esc(dispTitle(x)) + '</div>' + (ttl2(o) ? '<div class="small b muted alt-name" lang="' + (lang() === 'ar' ? 'en' : 'ar') + '">' + esc(ttl2(o)) + ' ' + kitchenChip(o) + '</div>' : '') + '<div hidden></div></div></div>' + allergenRow(o) + mealDetail(x, info.d, date) +
    '<div class="stack" style="margin-top:14px"><button class="btn pri block" data-act="toggle" data-slot="' + slot + '" data-close="1">' + esc(x.done ? t('notEaten') : t('ateAsPlanned')) + '</button>' + (x.done ? '' : '<button class="btn sec block" style="margin-top:10px" data-act="ateSome" data-slot="' + slot + '">' + esc(t('ateSome')) + '</button>') + '<div class="row">' +
    (o.recipe && plan().recipes.some(r => r.id === o.recipe) ? '<button class="btn sec flex1" data-act="recipe" data-id="' + esc(o.recipe) + '">' + UI.book + esc(t('recipe')) + '</button>' : '') +
    (o.flex || (((S.logs[date] || {}).locks || {})[slot]) ? '' : '<button class="btn sec flex1" data-act="mix" data-slot="' + slot + '" data-date="' + date + '">' + UI.swap + esc(t('mixMatch')) + '</button>') + '</div></div>');
}
function candsFor(slot, date, dd) {
  const cur = mealsFor(date, dd).find(z => z.slot === slot);
  if (!cur) return null;
  const f = scaleF(), ex = excluded(), grp = slotGroup(slot), me = plan();
  const cands = [];
  const otherSlot = slot === 'lunch' ? 'dinner' : slot === 'dinner' ? 'lunch' : null;
  const otherM = otherSlot && mealsFor(date, dd).find(z => z.slot === otherSlot), otherFam = otherM ? protFam(otherM.r.opt) : null;
  const isCur = src => !src.p && !src.alt && cur.r.src.d === src.d && cur.r.src.s === src.s && cur.r.src.o === src.o && !cur.r.src.p;
  const push = (o, src, k, from) => {
    if (!o || o.flex || (src.p && o.from === 'lb')) return; // Lebanese favourites: use the ones sized for this plan
    const w = withParts(o, null, src.d || 0, src.s || slot, ex).o;
    if (hitsIn(optText(w), ex).length && !isCur(src)) return;
    if (otherFam && protFam(w) === otherFam && !isCur(src)) return;
    cands.push({ o: w, src, k, diff: k - cur.k, cur: isCur(src), from });
  };
  const scan = (p, own) => {
    p.days.forEach((day, di) => day.meals.forEach(m => {
      if (slotGroup(m.slot) !== grp) return;
      m.options.forEach((o, oi) => { const src = own ? { d: di, s: m.slot, o: oi } : { p: p.id, d: di, s: m.slot, o: oi }; push(o, src, Math.round((own ? baseK(src) * (cur.dbl ? 2 : 1) * f : (o.kcal || 0) * f)), own ? t('dayN', { d: di + 1 }) : p.name); });
    }));
    Object.keys(p.alts || {}).forEach(s2 => { if (slotGroup(s2) !== grp) return; p.alts[s2].forEach((o, oi) => { const src = own ? { alt: s2, o: oi } : { p: p.id, alt: s2, o: oi }; push(o, src, Math.round((o.kcal || 0) * f), own ? t('planOption') : p.name); }); });
  };
  scan(me, true);
  S.plans.filter(p => p.builtin && p.id !== me.id && p.days && p.days.length).sort((a, b) => Math.abs(a.target - me.target) - Math.abs(b.target - me.target)).forEach(p => scan(p, false));
  const seen = new Set();
  const favs = store.get('favs', []) || [];
  const list = cands.filter(c => { const key = (c.o.title || '').toLowerCase() + '|' + c.k; if (seen.has(key)) return false; seen.add(key); return true; }).sort((a, b) => (favs.includes((b.o.title || '').toLowerCase()) - favs.includes((a.o.title || '').toLowerCase())) || ((Math.abs(a.diff) > 50) - (Math.abs(b.diff) > 50)) || (ktLove(b.o) - ktLove(a.o)) || Math.abs(a.diff) - Math.abs(b.diff));
  return { cur, list };
}
function openMix(slot, date, d) {
  if (date && (((S.logs[date] || {}).locks || {})[slot])) { toast(t('lockedMeal')); return; }
  const dd = date ? dayInfo(date).d : d;
  const r = candsFor(slot, date, dd); if (!r) return;
  ui.mix = { slot, date, d: dd, list: r.list, sel: r.list.findIndex(c => c.cur), all: false, always: !date };
  drawMix();
}
function mixFootHTML() {
  const mx = ui.mix, c = mx.list[mx.sel], fav = c && (store.get('favs', []) || []).includes((c.o.title || '').toLowerCase());
  if (!c || c.cur) return '<button class="btn pri block" disabled>' + esc(t('mixPickFirst')) + '</button>';
  return '<div class="row between" style="margin-bottom:8px"><span class="small b">' + esc(ttl(c.o)) + ' · ' + (c.diff > 0 ? '+' : '') + fmt(c.diff) + ' ' + esc(t('cal')) + '</span><button class="btn ghost sm" data-act="mixFav">' + esc(fav ? t('favOff') : t('favOn')) + '</button></div>' +
    (mx.date ? '<label class="checkrow" style="margin:0 0 8px"><input type="checkbox" id="mixAlways"' + (mx.always ? ' checked' : '') + '> ' + esc(t('useEvery', { d: mx.d + 1 })) + '</label>' : '') +
    '<button class="btn pri block" data-act="mixApply">' + esc(t('confirm')) + '</button>';
}
function drawMix(keepTop) {
  const mx = ui.mix, rows = mx.list.map((c, i) => Object.assign({ i }, c)), top20 = new Set(rows.filter(c => Math.abs(c.diff) <= 50 && !c.cur).sort((a, b) => Math.abs(a.diff) - Math.abs(b.diff)).slice(0, 20).map(c => c.i)), near = c => c.cur || top20.has(c.i); // Hala's v4 library adds 100+ close matches: show the 20 closest, the rest under All
  const far = mx.all ? rows.filter(c => !near(c)) : [], shown = rows.filter(near).concat(far.length ? [{ fold: 1 }] : [], far);
  const old = $('.sheet'), top = old && keepTop ? old.scrollTop : 0;
  sheet('<div class="h2">' + esc(t('mixTitle', { m: slotName(mx.slot).toLowerCase() })) + '</div><p class="small muted b" style="margin:4px 0 0">' + esc(t('mixSub', { k: fmt(mx.list.find(c => c.cur) ? mx.list.find(c => c.cur).k : 0) })) + '</p>' +
    '<div class="row" style="margin-top:10px"><button class="chip" data-act="mixAll" data-v="0" aria-pressed="' + !mx.all + '">' + esc(t('within50')) + '</button><button class="chip" data-act="mixAll" data-v="1" aria-pressed="' + mx.all + '">' + esc(t('allMeals', { m: slotName(slotGroup(mx.slot) === 'snack' ? 'snack1' : mx.slot).toLowerCase() })) + '</button></div>' +
    '<div class="stack" style="margin-top:12px;gap:10px">' + shown.map(c => c.fold ? '<div class="mix-fold">' + esc(t('mixFold')) + '</div>' : '<button class="opt' + (mx.sel === c.i ? ' sel' : '') + '" data-act="mixPick" data-i="' + c.i + '" aria-pressed="' + (mx.sel === c.i) + '">' + lArt(c.o, 46, '#FFF4B8') + '<span class="flex1"><span class="b block">' + ((store.get('favs', []) || []).includes((c.o.title || '').toLowerCase()) ? '★ ' : '') + esc(ttl(c.o)) + '</span>' + (c.cur ? '<span class="small muted b">' + esc(t('current')) + '</span>' : kitchenChip(c.o) ? '<span class="block" style="margin-top:2px">' + kitchenChip(c.o).replace('class="kt', 'style="margin:0" class="kt') + '</span>' : '') + '</span><span class="end"><b class="block">' + fmt(c.k) + ' ' + esc(t('cal')) + '</b><span class="tiny b ' + (Math.abs(c.diff) < 1 ? 'green-ink' : 'saff-ink2') + '">' + (Math.abs(c.diff) < 1 ? esc(t('same')) : (c.diff > 0 ? '+' : '') + fmt(c.diff) + ' ' + esc(t('cal'))) + '</span></span>' + (mx.sel === c.i ? '<span class="seltick">' + UI.check + '</span>' : '') + '</button>').join('') + '</div>' +
    '<div class="mixfoot" id="mixFoot">' + mixFootHTML() + '</div>');
  if (top) { const sh = $('.sheet'); if (sh) sh.scrollTop = top; }
}
// Picking an option only highlights it and shows the Confirm button; the list stays where it is.
function pickMix(i) {
  const mx = ui.mix, al = $('#mixAlways'); if (al) mx.always = al.checked;
  mx.sel = i;
  document.querySelectorAll('.sheet .opt[data-act=mixPick]').forEach(el => {
    const on = Number(el.dataset.i) === i; el.classList.toggle('sel', on); el.setAttribute('aria-pressed', on);
    const tk = el.querySelector('.seltick'); if (on && !tk) el.insertAdjacentHTML('beforeend', '<span class="seltick">' + UI.check + '</span>'); if (!on && tk) tk.remove();
  });
  const ft = $('#mixFoot'); if (ft) ft.innerHTML = mixFootHTML();
}
function applyMix() {
  const mx = ui.mix, c = mx.list[mx.sel]; if (!c || c.cur) { closeSheet(); return; }
  const always = mx.date ? !!($('#mixAlways') && $('#mixAlways').checked) : true;
  askBalance(mx, c, always);
}
function setChoice(mx, slot, src, always) {
  const pid = plan().id;
  const sameMeal = !src.p && !src.alt && src.d === mx.d && src.s === slot;
  if (always) {
    S.choices[pid] = S.choices[pid] || {}; S.choices[pid][mx.d] = S.choices[pid][mx.d] || {};
    S.choices[pid][mx.d][slot] = sameMeal ? src.o : src;
    if (mx.date) { const l = lg(mx.date); delete l.swaps[slot]; }
  } else {
    const l = lg(mx.date); l.swaps[slot] = src;
  }
}
function commitSwap(mx, c, always, changes) {
  setChoice(mx, mx.slot, c.src, always);
  (changes || []).forEach(ch => setChoice(mx, ch.slot, ch.y.src, always));
  Object.keys(dblCache).forEach(k => delete dblCache[k]);
  save('choices', 'logs'); closeSheet(); toast(t(changes && changes.length ? 'balDone' : 'swapped')); render();
}
// Lock meals you like and shuffle the rest of the day. Swaps keep about the same calories, then the day is evened out.
function rerollDay(date) {
  const d = dayInfo(date).d, l = lg(date); l.locks = l.locks || {};
  const free = mealsFor(date, d).filter(x => !l.locks[x.slot] && !x.done && !(x.r.opt && x.r.opt.flex));
  if (!free.length) { toast(t('rerollNone')); return; }
  free.forEach(x => {
    const r = candsFor(x.slot, date, d); if (!r) return;
    let pool = r.list.filter(c => !c.cur && Math.abs(c.diff) <= 10 && !c.src.p);
    if (!pool.length) pool = r.list.filter(c => !c.cur && Math.abs(c.diff) <= 10);
    if (pool.length) l.swaps[x.slot] = pool[Math.floor(Math.random() * pool.length)].src;
  });
  const ms = mealsFor(date, d), delta = ms.reduce((a, x) => a + x.k, 0) - target();
  if (Math.abs(delta) > 15) {
    let best = null;
    free.forEach(x => { const cur = ms.find(z => z.slot === x.slot); const r = candsFor(x.slot, date, d); if (!r || !cur) return; r.list.forEach(c => { const res = Math.abs(delta + c.k - cur.k); if (!best || res < best.res) best = { res, slot: x.slot, src: c.src }; }); });
    if (best && best.res < Math.abs(delta)) l.swaps[best.slot] = best.src;
  }
  Object.keys(dblCache).forEach(k => delete dblCache[k]);
  save('logs'); toast(t('rerolled')); render();
}
// Keep the day on target: after a swap, look for other options for the meals not eaten yet (fewest changes first).
const BAL_OK = 15;
function balanceFor(mx, c) {
  const ms = mealsFor(mx.date, mx.d), tgt = target();
  const curK = (ms.find(x => x.slot === mx.slot) || { k: 0 }).k;
  const total = ms.reduce((a, x) => a + x.k, 0) - curK + c.k, delta = total - tgt;
  const out = { delta, total, changes: [], resid: delta };
  if (Math.abs(delta) <= 15) return out;
  const want = delta > 0 ? -1 : 1;
  const rows = ms.filter(x => x.slot !== mx.slot && !x.done && !(x.r.opt && x.r.opt.flex)).map(x => {
    const r = candsFor(x.slot, mx.date, mx.d);
    const L = r ? r.list.filter(y => !y.cur && Math.sign(y.k - x.k) === want).sort((a, b) => Math.abs(delta + (a.k - x.k)) - Math.abs(delta + (b.k - x.k))).slice(0, 30) : [];
    return { x, L };
  }).filter(r => r.L.length);
  let best = null;
  const score = (resid, picks) => Math.abs(resid) + 6 * picks.length + picks.filter(p => p.y.src.p).length * 3;
  const keep = new Set(ms.filter(x => x.slot !== mx.slot).map(x => (x.r.opt.title || '').toLowerCase()).concat([(c.o.title || '').toLowerCase()]));
  const consider = picks => {
    const tl = picks.map(p => (p.y.o.title || '').toLowerCase()); if (new Set(tl).size < tl.length) return;
    const others = new Set([...keep].filter(x => !picks.some(p => (p.x.r.opt.title || '').toLowerCase() === x))); if (tl.some(x => others.has(x))) return; { const fin = ms.map(x => { const pk = picks.find(p => p.x.slot === x.slot); return { slot: x.slot, opt: x.slot === mx.slot ? c.o : pk ? pk.y.o : x.r.opt, r: x.r }; }); if (lunchDinnerClash(fin)) return; } const resid = delta + picks.reduce((a, p) => a + p.y.k - p.x.k, 0); const sc = score(resid, picks); if (!best || sc < best.sc) best = { sc, resid, picks }; };
  const n = rows.length;
  for (let i = 0; i < n; i++) for (const a of rows[i].L) consider([{ x: rows[i].x, y: a }]);
  if (!best || Math.abs(best.resid) > BAL_OK) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (const a of rows[i].L) for (const b of rows[j].L) consider([{ x: rows[i].x, y: a }, { x: rows[j].x, y: b }]);
  if (!best || Math.abs(best.resid) > BAL_OK) for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) for (let k = j + 1; k < n; k++) for (const a of rows[i].L.slice(0, 15)) for (const b of rows[j].L.slice(0, 15)) for (const e of rows[k].L.slice(0, 15)) consider([{ x: rows[i].x, y: a }, { x: rows[j].x, y: b }, { x: rows[k].x, y: e }]);
  if (best && Math.abs(best.resid) < Math.abs(delta)) { out.changes = best.picks.map(p => ({ slot: p.x.slot, x: p.x, y: p.y })); out.resid = best.resid; }
  return out;
}
function askBalance(mx, c, always) {
  const b = balanceFor(mx, c);
  if (Math.abs(b.delta) <= 15) { commitSwap(mx, c, always, []); return; }
  ui.bal = { mx, c, always, b };
  const tgt = target(), m = slotName(mx.slot).toLowerCase(), ok = Math.abs(b.resid) <= BAL_OK;
  let h = '<div class="h2">' + esc(t(ok ? 'balTitle' : (b.delta > 0 ? 'overTitle' : 'underTitle'), { t: fmt(tgt) })) + '</div>' +
    '<p class="small b" style="margin:6px 0 0">' + esc(t(b.delta > 0 ? 'balMore' : 'balLess', { m, n: fmt(Math.abs(b.delta)) })) + '</p>';
  if (b.changes.length) h += '<p class="b" style="margin:12px 0 6px">' + esc(t(ok ? 'balSuggest' : 'balPartial')) + '</p><div class="stack" style="gap:8px">' + b.changes.map(ch => '<div class="opt">' + lArt(ch.y.o, 46, '#FFF4B8') + '<span class="flex1"><span class="small muted b block">' + esc(slotName(ch.slot)) + '</span><span class="b block">' + esc(ttl(ch.y.o)) + '</span><span class="small muted">' + esc(t('insteadOf', { a: dispTitle(ch.x) })) + '</span></span><span class="end"><b class="block">' + fmt(ch.y.k) + '</b><span class="tiny b saff-ink2">' + (ch.y.k - ch.x.k > 0 ? '+' : '') + fmt(ch.y.k - ch.x.k) + '</span></span></div>').join('') + '</div>';
  h += ok ? '<p class="note good">' + esc(t('balAfter', { k: fmt(tgt + b.resid) })) + '</p>' : '<p class="note warn">' + esc(t(b.resid > 0 ? 'overNote' : 'underNote', { k: fmt(tgt + b.resid), n: fmt(Math.abs(b.resid)), t: fmt(tgt) })) + '</p>';
  h += '<div class="stack" style="margin-top:14px">' + (b.changes.length ? '<button class="btn pri block" data-act="balYes">' + esc(t(ok ? 'balYes' : 'balYesPart')) + '</button>' : '') +
    '<button class="btn ' + (b.changes.length ? 'sec' : 'pri') + ' block" data-act="balJust">' + esc(ok || b.changes.length ? t('balJust', { m }) : t('balAnyway')) + '</button>' +
    '<button class="btn ghost block" data-act="balCancel">' + esc(t('cancel')) + '</button></div>';
  sheet(h);
}
function openRecipe(id) {
  const r = plan().recipes.find(x => x.id === id);
  if (!r) return;
  sheet('<div class="row">' + foodTile(pickIcon(r.name), 34, 54) + '<div class="flex1"><div class="h2">' + esc(lang() === 'ar' && r.ar ? r.ar : tr(r.name)) + '</div><div class="small muted b">' + esc(lang() === 'ar' ? String(r.time || '').replace(/\bmins?\b/g, 'دقيقة').replace(/\bhours?\b|\bhrs?\b/g, 'ساعة') : r.time) + '</div></div></div>' +
    '<p class="note info">' + esc(t('recipeNote')) + '</p>' +
    (r.ingredients.length ? '<div class="h3" style="margin-top:14px">' + esc(t('ingredients')) + '</div><ul class="items">' + r.ingredients.map(i => '<li><span>' + esc(tr(i)) + '</span></li>').join('') + '</ul>' : '') +
    (r.method ? '<div class="h3" style="margin-top:14px">' + esc(t('method')) + '</div><p>' + esc(lang() === 'ar' && r.ar_m ? r.ar_m : tr(r.method)) + '</p>' : '') +
    (r.tip ? '<p class="note good"><b>' + esc(t('tip')) + ':</b> ' + esc(lang() === 'ar' && r.ar_t ? r.ar_t : tr(r.tip)) + '</p>' : '') +
    '<button class="btn sec block" style="margin-top:12px" data-act="closeSheet">' + esc(t('close')) + '</button>');
}
function openFlex() {
  const p = plan();
  sheet('<div class="h2">' + esc(t('flexMeals')) + '</div><p class="small muted b">' + esc(t('flexIntro')) + '</p><div class="stack" style="gap:10px;margin-top:10px">' + p.flex.map(f => '<div class="card"><div class="row between"><span class="h3">' + esc(tr(f.name)) + '</span>' + (f.kcal ? '<b>' + fmt(f.kcal) + ' ' + esc(t('kcal')) + '</b>' : '') + '</div>' + (f.what ? '<div class="small">' + esc(tr(f.what)) + '</div>' : '') + (f.portion ? '<div class="small muted b">' + esc(tr(f.portion)) + '</div>' : '') + '</div>').join('') + '</div>' +
    ((p.flexRules || []).length ? '<ul class="tips">' + p.flexRules.map(r => '<li>' + esc(tr(r).replace(/^[•\s]+/, '')) + '</li>').join('') + '</ul>' : '') + '<button class="btn sec block" style="margin-top:12px" data-act="closeSheet">' + esc(t('close')) + '</button>');
}
function notifState() {
  if (!('Notification' in window)) return 'blocked';
  if (Notification.permission === 'granted') return 'granted';
  if (Notification.permission === 'denied' || S.settings.notifyBlocked) return 'blocked';
  return 'default';
}
async function askNotify() {
  try {
    if (!('Notification' in window)) throw 0;
    const r = await Notification.requestPermission();
    S.settings.notifyBlocked = r !== 'granted';
    toast(t(r === 'granted' ? 'notifOn' : 'notifBlocked'));
  } catch (e) { S.settings.notifyBlocked = true; toast(t('notifBlocked')); }
  save('settings'); render();
}
function templateCSV() {
  return 'Day,Meal,Option,Dish,Items,kcal\n' +
    'Day 1,Breakfast,1,Boiled eggs plate,"3 boiled eggs; 1 cup cucumber and tomato; ½ whole-wheat pita (30 g)",350\n' +
    'Day 1,Snack 1,1,Yogurt and fruit,"170 g plain low-fat yogurt; ½ small apple",140\n' +
    'Day 1,Lunch,1,Chicken and rice,"120 g grilled chicken breast; ⅓ cup cooked rice; 2 cups salad; 1 tsp olive oil",335\n' +
    'Day 1,Lunch,2,Fasolia w rez,"¾ cup white beans; 50 g lean beef; ⅓ cup cooked rice",335\n' +
    'Day 1,Snack 2,1,Carrots and hummus,"1 medium carrot; 2 tbsp hummus",120\n' +
    'Day 1,Dinner,1,Lentils and halloumi,"½ cup cooked lentils; 70 g light halloumi; 2 cups salad",370\n';
}
function backupJSON() { return JSON.stringify({ app: 'forkyeah', v: 2, saved: new Date().toISOString(), settings: S.settings, plans: S.plans.filter(p => !p.builtin), choices: S.choices, kover: S.kover, medits: S.medits, logs: S.logs, weights: S.weights, goal: S.goal, gro: S.gro, badges: S.badges, kind: K, buddy: BD }); }
function restoreJSON(txt) {
  let o; try { o = JSON.parse(txt); } catch (e) { o = null; }
  if (!o || o.app !== 'forkyeah') { toast(t('restoreBad')); return; }
  S.settings = Object.assign({}, DEF, o.settings || {});
  S.plans = BPLANS.concat((o.plans || []).filter(p => p && p.days && !p.builtin));
  ['choices', 'kover', 'medits', 'logs', 'gro', 'badges'].forEach(k => { S[k] = o[k] || {}; });
  S.weights = o.weights || []; S.goal = o.goal || null;
  if (o.kind) { Object.assign(K, { n: 1, used: [], earned: [] }, o.kind); saveKind(); }
  if (o.buddy) { Object.assign(BD, BUDDY_DEF, o.buddy); saveBuddy(); }
  save('settings', 'plans', 'choices', 'kover', 'medits', 'logs', 'weights', 'goal', 'gro', 'badges');
  toast(t('restoreOk')); render();
}
function groceryText() {
  const { g, rg, shown: items } = groItems();
  let s = 'Shawki · ' + t('avgFor', { n: rg.n }) + '\n';
  GCATS.forEach(([cid, en0, ar0]) => { const en = LL(en0, ar0);
    const list = items.filter(e => e.cat === cid && !g.checked[e.id]);
    if (list.length) s += '\n' + en + '\n' + list.map(e => '- ' + nm(e) + ' (' + e.qty + (e.price != null ? ', ' + money(e.price) : '') + ')').join('\n') + '\n';
  });
  const ex = g.extra.filter(e => !g.checked[e.id]);
  if (ex.length) s += '\n' + ex.map(e => '- ' + e.name).join('\n') + '\n';
  return s;
}
async function handlePlanFile(file) {
  if (!file) return;
  try { reviewPlan(await FYParse.parseFile(file.name, await file.arrayBuffer(), FYParse.browserInflate)); }
  catch (e) { toast(t('fileErr')); }
}
function reviewPlan(p) {
  ui.pending = p;
  if (!p.days.length) { sheet('<div class="h2">' + esc(t('reviewTitle')) + '</div><p class="note warn">' + esc(t('reviewNone')) + '</p><button class="btn pri block" data-act="template">' + esc(t('template')) + '</button>'); return; }
  const meals = p.days.reduce((s, d) => s + d.meals.length, 0), d0 = p.days[0];
  p.double = (p.notes || []).some(n => /double\s*(1|one)?\s*snack/i.test(n));
  sheet('<div class="h2">' + esc(t('reviewTitle')) + '</div><form data-form="review"><label class="field"><span>' + esc(t('reviewName')) + '</span><input class="inp" id="rvName" value="' + esc(p.name) + '" required></label>' +
    '<label class="field"><span>' + esc(t('reviewTarget')) + '</span><input class="inp" id="rvT" type="number" inputmode="numeric" min="800" max="5000" step="10" value="' + esc(p.target || '') + '" placeholder="1500"></label>' +
    '<p class="small b">' + esc(t(p.days.length === 1 ? 'reviewFound1' : 'reviewFound', { d: p.days.length, m: meals, r: p.recipes.length, f: p.flex.length, s: p.swaps.length })) + '</p>' +
    '<div class="card"><div class="small muted b">' + esc(d0.label) + '</div><ul class="items">' + d0.meals.map(m => '<li><span><b>' + esc(slotName(m.slot)) + '</b> · ' + esc(ttl(m.options[0])) + '</span><span class="muted">' + (m.options[0].kcal ? fmt(m.options[0].kcal) : '—') + '</span></li>').join('') + '</ul></div>' +
    '<div class="row" style="margin-top:14px"><button class="btn sec flex1" type="button" data-act="closeSheet">' + esc(t('cancel')) + '</button><button class="btn pri flex1" type="submit">' + esc(t('reviewSave')) + '</button></div></form>');
}

/* ---------- steps from the phone ---------- */
const ARTIFACT_URL = 'https://claude.ai/artifact/7As3DkFSHfkH1k35iqEu2r';
const stepsLink = () => (inFrame ? ARTIFACT_URL : location.href.split('#')[0]) + '#steps-';
function openConnect() {
  const steps = t('iphoneSteps').split('|');
  sheet('<div class="h2">' + esc(t('connectTitle')) + '</div><p class="small muted b">' + esc(t('connectIntro')) + '</p>' +
    '<div class="card"><div class="row">' + UI.apple + '<span class="h3">' + esc(t('iphoneTitle')) + '</span></div><ol class="steps-list">' + steps.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>' +
    '<label class="field"><span>' + esc(t('yourLink')) + '</span><input class="inp" id="linkBox" readonly value="' + esc(stepsLink()) + '"></label><button class="btn saffb block" style="margin-top:10px" data-act="copyLink">' + esc(t('copyLink')) + '</button>' +
    '<p class="tiny muted b">' + esc(t('iphoneAuto')) + '</p></div>' +
    '<div class="card"><div class="row">' + UI.android + '<span class="h3">' + esc(t('androidTitle')) + '</span></div><p class="small b">' + esc(t('androidBody')) + '</p></div>' +
    '<button class="btn sec block" style="margin-top:14px" data-act="closeSheet">' + esc(t('close')) + '</button>');
}
function readStepsHash() {
  const mm = location.hash.match(/^#steps-(\d{1,6})/);
  if (!mm) return false;
  const l = lg(today()), before = l.steps || 0;
  l.steps = parseInt(mm[1], 10); save('logs');
  try { history.replaceState(null, '', '#today'); } catch (e) { }
  ui.tab = 'today';
  setTimeout(() => { if (before < S.settings.stepsGoal && l.steps >= S.settings.stepsGoal) pop('limoun', t('stepsGoalTitle'), t('stepsGoalBody'), '#7A9A3A'); else toast(t('stepsSynced', { n: fmt(l.steps) })); checkBadges(); }, 600);
  return true;
}

/* ---------- reminders ---------- */
function checkReminders() {
  if (!S.settings.onboarded || !unlocked() || noPlan()) return;
  if ($('.remind')) return; // one at a time: a new reminder never replaces one you haven't answered
  const date = today(), m = dayModel(date);
  if (m.info.preview) return;
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes(), l = lg(date);
  for (const x of m.meals) {
    const tm = toMin(x.time);
    if (!x.done && !l.notified[x.slot] && nowMin >= tm && nowMin < tm + 120) {
      l.notified[x.slot] = true; save('logs');
      const title = t('remindTitle', { m: slotName(x.slot) }), body = ttl(x.r.opt) + ' · ' + fmt(x.k) + ' ' + t('kcal');
      try { if (notifState() === 'granted') new Notification(title, { body, tag: 'fy-' + x.slot }); } catch (e) { }
      const el = document.createElement('div');
      el.className = 'remind'; el.setAttribute('role', 'alert'); el.style.top = 'calc(' + Math.round(window.scrollY || 0) + 'px + 10px + env(safe-area-inset-top))';
      el.innerHTML = '<div class="row">' + buddySvg(BD, 48) + '<div class="flex1"><b>' + esc(title) + '</b><div class="small">' + esc(body) + '</div></div></div><div class="row" style="margin-top:10px"><button class="btn sec sm flex1" data-act="remLater">' + esc(t('later')) + '</button><button class="btn pri sm flex1" data-act="remDone" data-slot="' + x.slot + '">' + esc(t('iAteIt')) + '</button></div>';
      document.body.appendChild(el);
      return;
    }
  }
  const banner = (key, title, body, act, btn) => {
    if (l.notified[key]) return false;
    l.notified[key] = true; save('logs');
    try { if (notifState() === 'granted') new Notification(title, { body, tag: 'fy-' + key }); } catch (e) { }
    const el = document.createElement('div'); el.className = 'remind'; el.setAttribute('role', 'alert'); el.style.top = 'calc(' + Math.round(window.scrollY || 0) + 'px + 10px + env(safe-area-inset-top))';
    el.innerHTML = '<div class="row">' + buddySvg(BD, 48) + '<div class="flex1"><b>' + esc(title) + '</b><div class="small">' + esc(body) + '</div></div></div><div class="row" style="margin-top:10px"><button class="btn sec sm flex1" data-act="remLater">' + esc(t('later')) + '</button><button class="btn pri sm flex1" data-act="' + act + '">' + esc(btn) + '</button></div>';
    document.body.appendChild(el); return true;
  };
  const wt = toMin(S.settings.weighTime || '07:30');
  if (nowMin >= wt && nowMin < wt + 180 && !S.weights.some(w => w.d === date) && banner('weigh', t('remWeighTitle'), t('remWeighBody'), 'remWeigh', t('logWeight'))) return;
  const lt = toMin(S.settings.logTime || '09:00');
  if (nowMin >= lt && nowMin < lt + 180 && !Object.values(l.done || {}).some(Boolean) && banner('logm', t('remLogTitle'), t('remLogBody'), 'remToday', t('openToday'))) return;
  const monday = addDays(date, -((now.getDay() + 6) % 7));
  if (now.getDay() === 1 && nowMin >= 360 && !S.photos.some(p => p.date >= monday)) banner('photo', t('remPhotoTitle'), t('remPhotoBody'), 'remPhoto', t('takePhoto'));
}
function remindersICS() {
  const d0 = today().replace(/-/g, ''), stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const dow = new Date().getDay(), mon = addDays(today(), (8 - dow) % 7 === 0 ? 0 : (8 - dow) % 7).replace(/-/g, '');
  const ev = (uid, hm, title, rule) => ['BEGIN:VEVENT', 'UID:shawki-' + uid + '@shawki', 'DTSTAMP:' + stamp, 'DTSTART:' + (/BYDAY=MO/.test(rule) ? mon : d0) + 'T' + hm.replace(':', '') + '00', 'DURATION:PT10M', 'RRULE:' + rule, 'SUMMARY:' + title, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + title, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
  const evs = SLOT_ORDER.filter(s2 => plan().days.some(d => d.meals.some(m => m.slot === s2))).map(s2 => ev(s2, S.settings.times[s2] || DEFAULT_TIMES[s2], 'Shawki: ' + slotName(s2), 'FREQ=DAILY'));
  evs.push(ev('weigh', S.settings.weighTime || '07:30', 'Shawki: ' + t('remWeighTitle'), 'FREQ=DAILY'));
  evs.push(ev('log', S.settings.logTime || '09:00', 'Shawki: ' + t('remLogTitle'), 'FREQ=DAILY'));
  evs.push(ev('photo', '06:00', 'Shawki: ' + t('remPhotoTitle'), 'FREQ=WEEKLY;BYDAY=MO'));
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Shawki//Reminders//EN', 'CALSCALE:GREGORIAN'].concat(evs, ['END:VCALENDAR']).join('\r\n') + '\r\n';
}

/* ---------- events ---------- */
document.addEventListener('click', async e => {
  const wi = e.target.closest('[data-wi]');
  if (wi) { ui.wSel = Number(wi.getAttribute('data-wi')); drawWeight(); return; }
  const b = e.target.closest('[data-act]');
  if (!b) return;
  const a = b.dataset.act, st = S.settings;
  switch (a) {
    case 'tab': closeSheet(); go(b.dataset.v); break;
    case 'greet': tipSeed++; greet(true); break;
    case 'tip': tipSeed++; render(); break;
    case 'buddy': openBuddy(); break;
    case 'mvOpen': mvIntro(b.dataset.v); break;
    case 'mvLib': mvLibrary(); break;
    case 'mvWhere': ui.mvWhere = b.dataset.v; if (document.querySelector('.sheet')) mvLibrary(); else render(); break;
    case 'mvGo': mvStart(b.dataset.v); break;
    case 'mvDid': { const w = mvById(b.dataset.v); if (w) mvFinishSheet({ id: w.id, min: mvMins(w) }); break; }
    case 'mvFeel': closeSheet(); mvCelebrate(b.dataset.v); break;
    case 'mvFeelPick': { const i = $('#mvMinIn'); if (i) ui.mvMin = parseInt(i.value, 10) || ui.mvMin; ui.mvFeel = ui.mvFeel === b.dataset.v ? '' : b.dataset.v; mvLogSheet(); break; }
    case 'mvPause': mvToggle(); break;
    case 'mvPrev': mvJump(-1); break;
    case 'mvNextBtn': mvJump(1); break;
    case 'mvFinish': mvFinishEarly(); break;
    case 'mvSound': if (MVP) { MVP.sound = !MVP.sound; store.set('mvSound', MVP.sound); mvSoundBtn(); } break;
    case 'mvLog': mvLogSheet(); break;
    case 'mvType': { const i = $('#mvMinIn'); if (i) ui.mvMin = parseInt(i.value, 10) || ui.mvMin; ui.mvType = b.dataset.v; mvLogSheet(); break; }
    case 'mvMinQ': { const i = $('#mvMinIn'); if (i) i.value = b.dataset.v; ui.mvMin = Number(b.dataset.v); break; }
    case 'mvDel': { const l = lg(today()); l.moves = (l.moves || []).filter((m, i) => i !== Number(b.dataset.i)); save('logs'); render(); break; }
    case 'budColor': case 'budShape': case 'budHat': {
      if (b.getAttribute('aria-disabled') === 'true') { toast(t('hatLocked')); break; }
      const ni = $('#budName'); if (ni) BD.name = ni.value.trim().slice(0, 20);
      BD[{ budColor: 'color', budShape: 'shape', budHat: 'hat' }[a]] = b.dataset.v; saveBuddy(); openBuddy(); break; }
    case 'budDone': { const ni = $('#budName'); if (ni) BD.name = ni.value.trim().slice(0, 20); saveBuddy(); closeSheet(); render(); break; }
    case 'anotherTip': tipSeed++; greet(true); break;
    case 'closeScene': { const s = b.closest('.scene'); if (s) s.remove(); render(); break; }
    case 'toggle': if (b.dataset.close) closeSheet(); toggleMeal(b.dataset.slot); break;
    case 'mealSheet': openMealSheet(b.dataset.slot); break;
    case 'kitchen': {
      const k = S.settings.kitchens = (S.settings.kitchens || []).slice(), v = b.dataset.v, i = k.indexOf(v);
      if (i >= 0) k.splice(i, 1); else k.push(v);
      b.setAttribute('aria-pressed', String(i < 0)); save('settings'); break;
    }
    case 'lang': {
      const st = S.settings;
      if (!st.onboarded) { const n = $('#wName'), bn = $('#wBuddy'), c = $('#wCal'); if (n) st.name = n.value.trim().slice(0, 40); if (bn && bn.value.trim()) { BD.name = bn.value.trim().slice(0, 20); saveBuddy(); } if (c) st.target = Number(c.value) || st.target; }
      st.lang = b.dataset.v === 'ar' ? 'ar' : 'en'; save('settings'); render(); break;
    }
    case 'ateSome': ateSomeSheet(b.dataset.slot); break;
    case 'atePart': atePart(b.dataset.slot, Number(b.dataset.v)); break;
    case 'expand': { const k = b.dataset.k; ui.open.has(k) ? ui.open.delete(k) : ui.open.add(k); render(); break; }
    case 'mix': closeSheet(); openMix(b.dataset.slot, b.dataset.date || null, b.dataset.d != null ? Number(b.dataset.d) : null); break;
    case 'mixAll': ui.mix.all = b.dataset.v === '1'; drawMix(); break;
    case 'openReminders': sheet(remindersSheetHTML()); break;
    case 'closeSheet': closeSheet(); break;
    case 'mixPick': pickMix(Number(b.dataset.i)); break;
    case 'mixApply': applyMix(); break;
    case 'balYes': if (ui.bal) commitSwap(ui.bal.mx, ui.bal.c, ui.bal.always, ui.bal.b.changes); break;
    case 'balJust': if (ui.bal) commitSwap(ui.bal.mx, ui.bal.c, ui.bal.always, []); break;
    case 'balCancel': if (ui.bal) { ui.mix = ui.bal.mx; drawMix(); } break;
    case 'mixFav': { const c = ui.mix.list[ui.mix.sel]; if (!c) break; const k = (c.o.title || '').toLowerCase(); let fv = store.get('favs', []) || []; fv = fv.includes(k) ? fv.filter(x => x !== k) : fv.concat([k]); store.set('favs', fv); const al = $('#mixAlways'); if (al) ui.mix.always = al.checked; drawMix(true); break; }
    case 'part': {
      const slot = b.dataset.slot, c = b.dataset.c, i = Number(b.dataset.i), d = Number(b.dataset.d), date = b.dataset.date || null, pid = plan().id;
      const always = !date || ($('#partAlways') && $('#partAlways').checked);
      if (always) { S.choices[pid] = S.choices[pid] || {}; const dd = S.choices[pid][d] = S.choices[pid][d] || {}; (dd[slot + '#p'] = dd[slot + '#p'] || {})[c] = i; if (date) { const l = lg(date); if (l.parts && l.parts[slot]) delete l.parts[slot][c]; } }
      else { const l = lg(date); l.parts = l.parts || {}; (l.parts[slot] = l.parts[slot] || {})[c] = i; }
      save('choices', 'logs');
      if (date && $('.sheet')) { const keep = always; openMealSheet(slot, date); if (keep && $('#partAlways')) $('#partAlways').checked = true; } else render();
      break;
    }
    case 'recipe': openRecipe(b.dataset.id); break;
    case 'flex': openFlex(); break;
    case 'flexpick': { const l = lg(b.dataset.date), i = Number(b.dataset.i); l.flex = l.flex === i ? null : i; save('logs'); closeSheet(); render(); break; }
    case 'switchDay': {
      const info = dayInfo(today());
      sheet('<div class="h2">' + esc(t('switchTitle')) + '</div><p class="small muted b">' + esc(t('switchHint')) + '</p><div class="chips">' + plan().days.map((d, i) => '<button class="chip" data-act="setDay" data-i="' + i + '" aria-pressed="' + (info.d === i) + '">' + esc(t('dayN', { d: i + 1 })) + '</button>').join('') + '</div>');
      break;
    }
    case 'setDay': { const l = lg(today()); l.day = Number(b.dataset.i); save('logs'); closeSheet(); render(); break; }
    case 'water': {
      const l = lg(today()), i = Number(b.dataset.i), before = l.water; l.water = l.water === i ? i - 1 : i; save('logs');
      const goal = glassesGoal();
      if (before < goal && l.water >= goal) pop('mayya', t('sipTitle'), t('waterDone'), '#5AB4E5');
      else if (before < goal / 2 && l.water >= goal / 2 && l.water < goal) pop('mayya', t('sipTitle'), t('waterHalf', { n: goal - l.water }), '#5AB4E5');
      checkBadges(); render(); break;
    }
    case 'qWater': { const l = lg(today()), goal = glassesGoal(), before = l.water || 0; l.water = before + 1; save('logs'); if (before < goal && l.water >= goal) pop('mayya', t('sipTitle'), t('waterDone'), '#5AB4E5'); else toast(t('glassAdded', { n: l.water, g: goal })); checkBadges(); render(); break; }
    case 'qPath': { const p = $('#path'); if (p) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); break; }
    case 'shieldInfo': sheet('<div class="h2">' + esc(t('shieldInfoTitle')) + '</div><div class="row" style="margin:12px 0">' + plantSvg(0, '#5AB4E5', 54, { shield: true }) + '<p class="b" style="margin:0">' + esc(t('shieldInfoBody', { n: K.n, e: SHIELD_EVERY, m: MAX_SHIELDS })) + '</p></div><button class="btn pri block" data-act="closeSheet">' + esc(t('gotIt')) + '</button>'); break;
    case 'connect': openConnect(); break;
    case 'copyLink': { const link = stepsLink(); try { await navigator.clipboard.writeText(link); toast(t('copied')); } catch (err) { const i = $('#linkBox'); if (i) { i.select(); } toast(t('copyManual')); } break; }
    case 'steps': {
      const l = lg(today());
      sheet('<div class="h2">' + esc(t('stepsTitle')) + '</div><p class="small muted b">' + esc(t('stepsSheetHint')) + '</p><form data-form="steps"><label class="field"><span>' + esc(t('steps')) + '</span><input class="inp" id="stepsIn" type="number" inputmode="numeric" min="0" max="100000" value="' + esc(l.steps || '') + '" data-autofocus></label><button class="btn pri block" style="margin-top:14px" type="submit">' + esc(t('save')) + '</button></form><div class="hr"></div><p class="small b" style="margin:0 0 6px">' + esc(t('stepsImportTitle')) + '</p><p class="tiny muted b" style="margin:0 0 8px">' + esc(t('stepsImportHint')) + '</p><label class="btn sec block">' + UI.feet + esc(t('stepsImportBtn')) + '<input type="file" class="sr" id="stepsFile" multiple accept=".csv,.json,.tsv,.txt,text/csv,application/json"></label>');
      break;
    }
    case 'quick': openQty({ n: b.dataset.n, k: Number(b.dataset.k), icon: b.dataset.icon }); break;
    case 'addFood': { const f = FOOD_DB[Number(b.dataset.i)]; if (f) openQty({ n: nm(f), k: f.k, icon: f.icon }); break; }
    case 'qtyStep': { const i = $('#qN'); if (i) { i.value = Math.max(Number(i.min) || 0.5, (Number(i.value) || 0) + Number(b.dataset.v)); qtyLive(); } break; }
    case 'qtyAdd': { const q = ui.qty, v = Number($('#qN').value) || 0; if (!q || v <= 0) break; const k = q.per100 ? q.per100 * v / 100 : q.k * v; addExtra(q.per100 ? q.n + ' (' + v + ' g)' : (v === 1 ? q.n : q.n + ' × ' + fmtNum(v)), Math.round(k), q.icon); break; }
    case 'offSearch': offSearch(); break;
    case 'scan': openScan(); break;
    case 'label': openLabel(); break;
    case 'a2hsHide': st.a2hsDone = true; save('settings'); render(); break;
    case 'a2hsInstall': if (installEvt) { installEvt.prompt(); try { await installEvt.userChoice; } catch (err) { } installEvt = null; st.a2hsDone = true; save('settings'); render(); } break;
    case 'offPick': { const r = (ui.off || [])[Number(b.dataset.i)]; if (r) openQty({ n: r.n, per100: r.k100, icon: pickIcon(r.n), serving: r.serving }); break; }
    case 'customExtra':
      sheet('<div class="h2">' + esc(t('customTitle')) + '</div><form data-form="extra"><label class="field"><span>' + esc(t('whatWasIt')) + '</span><input class="inp" id="exN" value="' + esc(b.dataset.n || '') + '" required' + (b.dataset.n ? '' : ' data-autofocus') + '></label><label class="field"><span>' + esc(t('howManyKcal')) + '</span><input class="inp" id="exK" type="number" inputmode="numeric" min="0" max="3000" required' + (b.dataset.n ? ' data-autofocus' : '') + '></label><p class="tiny muted b">' + esc(t('kcalHelp')) + '</p><button class="btn pri block" style="margin-top:14px" type="submit">' + esc(t('add')) + '</button></form>');
      break;
    case 'delExtra': { const l = lg(today()); l.extras.splice(Number(b.dataset.i), 1); save('logs'); render(); break; }
    case 'planDate': ui.planDate = b.dataset.v; render(); break;
    case 'planWeek': ui.planWeek += Number(b.dataset.v); { const t0 = pISO(today()); ui.planDate = addDays(today(), -((t0.getDay() + 6) % 7) + 7 * ui.planWeek + (ui.planWeek ? 0 : (t0.getDay() + 6) % 7)); } render(); break;
    case 'kcalEdit': {
      const src = { d: Number(b.dataset.d), s: b.dataset.s, o: Number(b.dataset.o) }, o = optAt(src);
      ui.kedit = src;
      sheet('<div class="h2">' + esc(t('editKcal')) + '</div><p class="small muted b">' + esc(o ? ttl(o) : '') + '</p><p class="tiny muted b">' + esc(t('editKcalHint')) + '</p><form data-form="kcal"><label class="field"><span>' + esc(t('kcal')) + '</span><input class="inp" id="kIn" type="number" inputmode="numeric" min="0" max="3000" value="' + baseK(src) + '" data-autofocus></label><div class="row" style="margin-top:14px"><button class="btn sec flex1" type="button" data-act="kcalReset">' + esc(t('reset')) + '</button><button class="btn pri flex1" type="submit">' + esc(t('save')) + '</button></div></form>');
      break;
    }
    case 'editMeal': {
      const src = { d: Number(b.dataset.d), s: b.dataset.s, o: Number(b.dataset.o) }, o = optAt(src); if (!o) break;
      ui.medit = src; const ed = S.medits[editKey(src)] || {};
      sheet('<div class="h2">' + esc(t('editMeal')) + '</div><p class="tiny muted b">' + esc(t('editMealHint')) + '</p><form data-form="editMeal">' +
        (o.parts ? o.parts.map(p => '<div class="small b" style="margin:10px 0 4px">' + esc(p.label) + '</div>' + p.ch.map((c, q) => '<input class="inp" style="margin-bottom:8px" data-emc="' + esc(p.c + '.' + q) + '" maxlength="120" value="' + esc(((ed.ch || {})[p.c + '.' + q]) || c) + '">').join('')).join('') :
          '<label class="field"><span>' + esc(t('mealName')) + '</span><input class="inp" id="emT" maxlength="80" value="' + esc(ed.title || o.title) + '"></label><div class="small b" style="margin:10px 0 4px">' + esc(t('mealParts')) + '</div>' + o.items.map((it, q) => '<input class="inp" style="margin-bottom:8px" data-emi="' + q + '" maxlength="120" value="' + esc((ed.items && ed.items[q]) || it.text) + '">').join('')) +
        '<label class="field"><span>' + esc(t('kcal')) + '</span><input class="inp" id="emK" type="number" inputmode="numeric" min="0" max="3000" value="' + baseK(src) + '"></label>' +
        '<div class="row" style="margin-top:14px"><button class="btn sec flex1" type="button" data-act="editMealReset">' + esc(t('editReset')) + '</button><button class="btn pri flex1" type="submit">' + esc(t('save')) + '</button></div></form>');
      break;
    }
    case 'editMealReset': { const k = ui.medit; if (k) { delete S.medits[editKey(k)]; const pid = plan().id; if (S.kover[pid]) delete S.kover[pid][k.d + '.' + k.s + '.' + k.o]; save('medits', 'kover'); } Object.keys(dblCache).forEach(q => delete dblCache[q]); closeSheet(); render(); break; }
    case 'kcalReset': { const pid = plan().id, k = ui.kedit; if (S.kover[pid] && k) delete S.kover[pid][k.d + '.' + k.s + '.' + k.o]; save('kover'); closeSheet(); render(); break; }
    case 'groDays': st.groDays = Number(b.dataset.v); save('settings'); render(); break;
    case 'gro': { const { g } = groState(); g.checked[b.dataset.id] = !g.checked[b.dataset.id]; const { shown } = groItems(); const all = shown.map(e => e.id).concat(g.extra.map(e => e.id)); g.complete = all.length > 0 && all.every(id => g.checked[id]); save('gro'); if (g.complete) checkBadges(); const y = ($('.sheet') || {}).scrollTop || 0; openShop(); const sh = $('.sheet'); if (sh) sh.scrollTop = y; break; }
    case 'shopNow': openShop(); break;
    case 'groHide': { const { g } = groState(); g.hidden = g.hidden || {}; g.hidden[b.dataset.id] = true; save('gro'); render(); break; }
    case 'groLow': { st.lowStaples = Object.assign({}, st.lowStaples, { [b.dataset.id]: groState().wk }); save('settings'); toast(t('lowAdded')); render(); break; }
    case 'groShow': { const { g } = groState(); if (g.hidden) delete g.hidden[b.dataset.id]; save('gro'); render(); break; }
    case 'delGro': { const { g } = groState(); g.extra = g.extra.filter(x => x.id !== b.dataset.id); save('gro'); render(); break; }
    case 'copyList': { const txt = groceryText(); try { await navigator.clipboard.writeText(txt); toast(t('copied')); } catch (err) { sheet('<div class="h2">' + esc(t('copyList')) + '</div><textarea class="inp" rows="14" readonly>' + esc(txt) + '</textarea>'); } break; }
    case 'wRange': ui.wRange = Number(b.dataset.v); ui.wSel = null; render(); break;
    case 'weigh':
      sheet('<div class="h2">' + esc(t('logWeight')) + '</div><p class="small muted b">' + esc(t('weighHint')) + '</p><form data-form="weight"><div class="grid2"><label class="field"><span>' + esc(t('kg')) + '</span><input class="inp" id="wKg" type="number" inputmode="decimal" step="0.1" min="20" max="400" required data-autofocus></label><input id="wDate" type="hidden" value="' + today() + '"></div><label class="field"><span>' + esc(t('goalW')) + '</span><input class="inp" id="wGoal" type="number" inputmode="decimal" step="0.1" value="' + esc(S.goal || '') + '"></label>' + (S.settings.height ? '' : '<label class="field"><span>' + esc(t('height')) + '</span><input class="inp" id="wH" type="number" inputmode="numeric" min="120" max="230" placeholder="cm"></label><p class="tiny muted b">' + esc(t('heightWhy')) + '</p>') + '<p class="note bad" id="wErr" role="alert" hidden></p>' +
        (S.weights.length ? '<div class="small muted b" style="margin-top:12px">' + esc(t('history')) + '</div>' + S.weights.slice().sort((x, y) => x.d < y.d ? 1 : -1).slice(0, 6).map(w => '<div class="srow"><span class="flex1">' + esc(prettyDate(w.d)) + '</span><b>' + w.kg + '</b><button class="iconbtn" type="button" data-act="delW" data-d="' + esc(w.d) + '" aria-label="' + esc(t('remove')) + '">' + UI.x + '</button></div>').join('') : '') +
        '<button class="btn pri block" style="margin-top:14px" type="submit">' + esc(t('save')) + '</button></form>');
      break;
    case 'delW': S.weights = S.weights.filter(w => w.d !== b.dataset.d); save('weights'); closeSheet(); render(); break;
    case 'photoView': openPhoto(Number(b.dataset.i)); break;
    case 'delPhoto': try { await PDB.del(b.dataset.w); } catch (err) { } S.photos = S.photos.filter(p => p.week !== b.dataset.w); if ($('.photosheet')) { if (S.photos.length) openPhoto(Math.min(ui.photoI || 0, S.photos.length - 1)); else closeSheet(); } render(); break;
    case 'cal': { const base = ui.calPend != null ? ui.calPend : target(); ui.calPend = Math.min(MAX_KCAL, Math.max(MIN_KCAL, base + Number(b.dataset.v))); render(); break; }
    case 'calCancel': ui.calPend = null; render(); break;
    case 'calOk': { if (ui.calPend == null) break; st.target = ui.calPend; ui.calPend = null; if (!planById(st.activePlan) || planById(st.activePlan).builtin) st.activePlan = null; ui.planDate = null; ui.planWeek = 0; save('settings'); toast(t('calSaved', { k: fmt(st.target) })); render(); break; }
    case 'useLevel': st.activePlan = null; if (!Number(st.target)) st.target = 1400; save('settings'); render(); break;
    case 'restart': sheet('<div class="h2">' + esc(t('restartPlan')) + '</div><p>' + esc(t('restartBody')) + '</p><div class="row" style="margin-top:14px"><button class="btn sec flex1" data-act="closeSheet">' + esc(t('cancel')) + '</button><button class="btn pri flex1" data-act="restartYes">' + esc(t('restartYes')) + '</button></div>'); break;
    case 'restartYes': st.start = today(); save('settings'); closeSheet(); toast(t('restarted')); render(); break;
    case 'foodAll': { const c = FOOD_CATS.find(x => x.id === b.dataset.cat); if (!c) break; const all = c.foods.every(fd => st.excl[fd[0]]); c.foods.forEach(fd => { if (all) delete st.excl[fd[0]]; else if (!st.excl[fd[0]]) st.excl[fd[0]] = 'dislike'; }); ui.open.add('cat:' + c.id); Object.keys(dblCache).forEach(k => delete dblCache[k]); save('settings'); render(); break; }
    case 'retryPlans': loadBundle().then(ok => { if (!ok) toast(t('codeNet')); render(); }); break;
    case 'remToday': b.closest('.remind').remove(); go('today'); break;
    case 'oopsFix': { if (st.excl) Object.keys(st.excl).forEach(id => { const f = FOODS.find(x => x.id === id); if (!f || !(f.kw instanceof RegExp)) delete st.excl[id]; }); if (Array.isArray(st.custom)) st.custom = st.custom.filter(c => c && typeof c.label === 'string'); ui.sheet = null; ui.open = new Set(); const a2 = planById(st.activePlan); if (!a2) st.activePlan = null; if (!(Number(st.target) >= MIN_KCAL)) st.target = 1400; ui.calPend = null; ui.planDate = null; save('settings'); go('today'); break; }
    case 'habit': { const l = lg(today()); l.habits = l.habits || {}; l.habits[b.dataset.k] = !l.habits[b.dataset.k]; save('logs'); checkBadges(); render(); break; }
    case 'lock': { const l = lg(b.dataset.date); l.locks = l.locks || {}; l.locks[b.dataset.slot] = !l.locks[b.dataset.slot]; save('logs'); render(); break; }
    case 'reroll': rerollDay(b.dataset.date); break;
    case 'groToday': ui.planDate = null; render(); break;
    case 'calReset': st.target = plan().tier || planBase(); save('settings'); render(); break;
    case 'notify': askNotify(); break;
    case 'food': { const id = b.dataset.id, cur = st.excl[id]; const nx = !cur ? 'dislike' : cur === 'dislike' ? 'allergy' : null; if (nx) st.excl[id] = nx; else delete st.excl[id]; save('settings'); render(); break; }
    case 'cfood': { const c = st.custom.find(x => x.id === b.dataset.id); if (c) c.mode = c.mode === 'dislike' ? 'allergy' : 'dislike'; save('settings'); render(); break; }
    case 'cdel': st.custom = st.custom.filter(x => x.id !== b.dataset.id); save('settings'); render(); break;
    case 'usePlan': st.activePlan = b.dataset.id; st.target = null; ui.planDate = null; ui.planWeek = 0; save('settings'); render(); break;
    case 'delPlan': S.plans = S.plans.filter(p => p.id !== b.dataset.id); if (st.activePlan === b.dataset.id) st.activePlan = null; save('plans', 'settings'); render(); break;
    case 'template': saveFile('shawki-template.csv', templateCSV(), 'text/csv'); break;
    case 'backup': saveFile('shawki-backup-' + today() + '.json', backupJSON(), 'application/json'); break;
    case 'wipe': sheet('<div class="h2" id="sheetH">' + esc(t('startOver')) + '</div><p>' + esc(t('wipeConfirm')) + '</p><div class="row" style="margin-top:14px"><button class="btn sec flex1" data-act="closeSheet">' + esc(t('cancel')) + '</button><button class="btn danger flex1" data-act="wipeYes">' + esc(t('deleteAll')) + '</button></div>'); break;
    case 'wipeYes':
      try { Object.keys(localStorage).filter(x => x.startsWith('fy2:')).forEach(x => localStorage.removeItem(x)); } catch (err) { }
      for (const x in mem) delete mem[x];
      try { await PDB.clear(); } catch (err) { }
      location.reload(); break;
    case 'closeSheet': closeSheet(); break;
    case 'remLater': b.closest('.remind').remove(); break;
    case 'remWeigh': b.closest('.remind').remove(); go('progress'); setTimeout(() => { const w = $('[data-act=weigh]'); if (w) w.click(); }, 200); break;
    case 'remPhoto': b.closest('.remind').remove(); go('progress'); break;
    case 'calendar': saveFile('shawki-reminders.ics', remindersICS(), 'text/calendar'); break;
    case 'remDone': b.closest('.remind').remove(); if (!lg(today()).done[b.dataset.slot]) toggleMeal(b.dataset.slot); break;
  }
});
document.addEventListener('submit', async e => {
  const f = e.target.closest('[data-form]'); if (!f) return;
  e.preventDefault();
  const k = f.dataset.form, st = S.settings;
  if (k === 'signup') { submitSignup(); return; }
  if (k === 'labelAdd') { const n = $('#lbN').value.trim(), kk = Number($('#lbK').value) || 0, g = ui.labelPer ? (Number($('#lbG').value) || 100) : 0; if (n) addExtra(g ? n + ' (' + g + ' g)' : n, g ? kk * g / 100 : kk); return; }
  if (k === 'extra') { const n = $('#exN').value.trim(), kc = $('#exK').value; if (ui.scanCode && n && kc !== '') { const c = store.get('codes', {}) || {}; c[ui.scanCode] = { n, k: Math.round(Number(kc)) }; store.set('codes', c); ui.scanCode = null; } if (n && kc !== '') addExtra(n, kc); }
  else if (k === 'scanManual') { stopScan(); lookupBarcode($('#scanIn').value); }
  else if (k === 'ateKcal') { const v = parseInt($('#ateK').value, 10), x = dayModel(today()).meals.find(m => m.slot === f.dataset.slot); if (!x || !isFinite(v) || v < 1) { toast(t('mvNeedMin2')); return; } atePart(x.slot, Math.min(1, v / x.k)); }
  else if (k === 'mvLog') { const v = parseInt($('#mvMinIn').value, 10); if (!isFinite(v) || v < 1) { toast(t('mvNeedMin')); return; } const min = Math.min(600, v), ty = ui.mvType || 'walk'; ui.mvMin = min; closeSheet(); mvAdd(Object.assign({ id: 'other', n: t((MV_OTHER.find(x => x[0] === ty) || MV_OTHER[0])[1]), min }, ui.mvFeel ? { feel: ui.mvFeel } : {})); ui.mvFeel = ''; }
  else if (k === 'steps') { const v = parseInt($('#stepsIn').value, 10); const l = lg(today()); const before = l.steps || 0; l.steps = isFinite(v) ? Math.max(0, v) : null; save('logs'); closeSheet(); if (before < st.stepsGoal && (l.steps || 0) >= st.stepsGoal) pop('limoun', t('stepsGoalTitle'), t('stepsGoalBody'), '#7A9A3A'); checkBadges(); render(); }
  else if (k === 'editMeal') {
    const s = ui.medit, o = s && optAt(s); if (!o) return;
    const key = editKey(s), pid = plan().id, kv = $('#emK').value;
    if (o.parts) {
      const ch = {}; document.querySelectorAll('[data-emc]').forEach(i => { const [c, q] = i.dataset.emc.split('.'), pp = o.parts.find(x => x.c === c); if (pp && i.value.trim() && i.value.trim() !== pp.ch[Number(q)]) ch[i.dataset.emc] = i.value.trim(); });
      if (Object.keys(ch).length) S.medits[key] = { ch }; else delete S.medits[key];
    } else {
    const items = [...document.querySelectorAll('[data-emi]')].map(i => i.value.trim()), same = items.every((v, q) => v === o.items[q].text), title = $('#emT').value.trim();
    if (same && (!title || title === o.title)) delete S.medits[key]; else S.medits[key] = { title: title && title !== o.title ? title : '', items: same ? null : items.map((v, q) => (v && v !== o.items[q].text ? v : '')) };
    }
    S.kover[pid] = S.kover[pid] || {}; const kk = s.d + '.' + s.s + '.' + s.o; if (kv === '' || Number(kv) === (o.kcal || 0)) delete S.kover[pid][kk]; else S.kover[pid][kk] = Math.max(0, Math.round(Number(kv)));
    save('medits', 'kover'); Object.keys(dblCache).forEach(q => delete dblCache[q]); closeSheet(); render(); toast(t('saved'));
  }
  else if (k === 'kcal') { const pid = plan().id, v = $('#kIn').value, s = ui.kedit; S.kover[pid] = S.kover[pid] || {}; const key = s.d + '.' + s.s + '.' + s.o; if (v === '') delete S.kover[pid][key]; else S.kover[pid][key] = Math.max(0, Math.round(Number(v))); save('kover'); closeSheet(); render(); }
  else if (k === 'addGro') { const v = $('#groNew').value.trim(); if (!v) return; const { g } = groState(); v.split(/\s*[,\n]\s*/).filter(Boolean).forEach(x => g.extra.push({ id: 'x' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: x.slice(0, 60) })); g.complete = false; save('gro'); render(); setTimeout(() => { const i = $('#groNew'); if (i) i.focus(); }, 0); }
  else if (k === 'weight') {
    const v = parseFloat($('#wKg').value), d = $('#wDate').value || today(), gl = parseFloat($('#wGoal').value);
    const hIn = $('#wH') ? parseFloat($('#wH').value) : NaN;
    if (hIn >= 120 && hIn <= 230) { st.height = Math.round(hIn); save('settings'); }
    if (!(v > 20 && v < 400)) return;
    if (isFinite(gl)) {
      const h = Number(st.height) / 100, minG = h ? Math.ceil(18.5 * h * h) : 0;
      const err = $('#wErr'), say = m => { if (err) { err.textContent = m; err.hidden = false; } };
      if (!h) { say(t('goalNeedsHeight')); return; }
      if (gl < minG) { say(t('goalTooLow', { k: minG })); return; }
    }
    S.goal = isFinite(gl) ? Math.round(gl * 10) / 10 : null;
    S.weights = S.weights.filter(w => w.d !== d); S.weights.push({ d, kg: Math.round(v * 10) / 10 });
    save('weights', 'goal'); closeSheet(); checkBadges(); render();
    if (tooFast()) scene('<div class="sc-body">' + charFig('batata', 180) + '<div class="bubble big"><b>' + esc(t('fastTitle')) + '</b><p>' + esc(t('fastBody')) + '</p></div></div><div class="sc-foot"><button class="btn pri block" data-act="closeScene">' + esc(t('okThanks')) + '</button></div>', 'cream');
    else toast(t('weightSaved'));
  }
  else if (k === 'addFood') { const v = $('#foodNew').value.trim(); if (!v) return; st.custom = st.custom || []; st.custom.push({ id: 'c' + Date.now().toString(36), label: v.slice(0, 40), mode: 'dislike' }); save('settings'); render(); }
  else if (k === 'review') { const p = ui.pending; if (!p) return; p.name = $('#rvName').value.trim() || p.name; const tv = parseInt($('#rvT').value, 10); if (tv > 0) p.target = tv; S.plans.push(p); st.activePlan = p.id; st.target = null; ui.pending = null; ui.planDate = null; ui.planWeek = 0; save('plans', 'settings'); closeSheet(); toast(t('saved')); go('today'); }
});
document.addEventListener('change', async e => {
  const el = e.target, st = S.settings;
  if (el.dataset && el.dataset.set) {
    const key = el.dataset.set; let v = el.value;
    if (key === 'height') { if (v !== '' && (Number(v) < 120 || Number(v) > 230)) { toast(t('heightRange')); el.value = st.height || ''; return; } v = v === '' ? null : Math.round(Number(v)); }
    if (key === 'waterL') v = Math.round(Number(v) * 4) / 4;
    if (key === 'stepsGoal') v = Math.round(Number(v));
    if (key === 'start' && !v) return;
    if (el.type === 'checkbox') v = el.checked;
    st[key] = v; save('settings'); render();
  } else if (el.dataset && el.dataset.time) {
    st.times[el.dataset.time] = el.value || DEFAULT_TIMES[el.dataset.time];
    const l = lg(today()); delete l.notified[el.dataset.time]; save('settings', 'logs');
  } else if (el.id === 'planIn') { await handlePlanFile(el.files[0]); el.value = ''; }
  else if (el.id === 'stepsFile') { if (el.files.length) await handleStepsFiles([...el.files]); el.value = ''; }
  else if (el.id === 'labelIn') { const f = el.files[0]; if (f) await handleLabel(f); el.value = ''; }
  else if (el.id === 'restoreIn') { const f = el.files[0]; if (f) restoreJSON(await f.text()); el.value = ''; }
  else if (el.classList && el.classList.contains('photo-in')) {
    const f = el.files[0]; if (!f) return;
    try {
      const rec = { week: cycleStart(today()), date: today(), data: await shrinkImage(f) };
      try { await PDB.put(rec); } catch (err) { }
      S.photos = S.photos.filter(p => p.week !== rec.week).concat([rec]).sort((a, b) => a.week < b.week ? -1 : 1);
      checkBadges(); toast(t('photoSaved')); render();
    } catch (err) { toast(t('fileErr')); }
  }
});
document.addEventListener('input', e => {
  const el = e.target;
  if (el.id === 'foodQ') { ui.q = el.value; const r = $('#foodRes'); if (r) r.innerHTML = foodResults(); }
  else if (el.dataset && (el.dataset.set === 'waterL' || el.dataset.set === 'stepsGoal')) {
    const lab = el.previousElementSibling && el.previousElementSibling.lastElementChild;
    if (lab) lab.textContent = el.dataset.set === 'waterL' ? el.value + ' L' : fmt(el.value);
  }
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeSheet(); const s = $('.scene'); if (s) s.remove(); }
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[data-wi]')) { e.preventDefault(); ui.wSel = Number(e.target.getAttribute('data-wi')); drawWeight(); const c = $('[data-wi="' + ui.wSel + '"]'); if (c) c.focus(); }
  if (e.key === 'Enter' && e.target.id === 'foodQ') { e.preventDefault(); const first = $('#foodRes .res'); if (first) first.click(); }
});
document.addEventListener('toggle', e => { const d = e.target; if (d.matches && d.matches('details.cat')) { const k = 'cat:' + d.dataset.cat; d.open ? ui.open.add(k) : ui.open.delete(k); } }, true);
window.addEventListener('popstate', () => {
  if (ignorePop) { ignorePop = false; const f = afterPop; afterPop = null; if (f) f(); return; }
  if ($('.sheet-bg')) { removeSheet(); if (lastFocus && lastFocus.isConnected) try { lastFocus.focus({ preventScroll: true }); } catch (e) { } return; }
  const sc = $('.scene'); if (sc) sc.remove();
  const h = location.hash.slice(1) || 'today'; if (TABS.some(x => x[0] === h) && h !== ui.tab) { ui.tab = h; render(); window.scrollTo(0, 0); }
});
window.addEventListener('hashchange', () => { if (readStepsHash()) { render(); return; } const h = location.hash.slice(1); if (TABS.some(x => x[0] === h) && h !== ui.tab) { ui.tab = h; render(); } });

/* ---------- prices (data/prices.json, made from the price sheet tools/prices.csv) ---------- */
function applyPrices(pj) {
  if (!pj || !pj.items) return;
  CANON.forEach(c => { const v = pj.items[c.id]; if (!v) return; if (!c.buy) { if (!v.t) return; c.buy = v.t === 'kg' ? { t: 'kg', perKg: v.perKg, step: 250 } : { t: v.t, price: v.price, size: v.size, uses: 1 }; if (!c.buy.size) delete c.buy.size; return; } if (v.perKg && c.buy.t === 'kg') c.buy.perKg = v.perKg; if (v.price && c.buy.t !== 'kg') c.buy.price = v.price; if (v.size && c.buy.t !== 'kg') c.buy.size = v.size; });
  if (pj.date) PRICE_SOURCE.date = pj.date;
}
applyPrices(store.get('prices', null));
if (!inFrame) fetch('data/prices.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(pj => { if (pj && pj.items) { store.set('prices', pj); applyPrices(pj); if (ui.tab === 'groceries') render(); } }).catch(() => { });

/* ---------- start ---------- */
loadBundle().then(() => {
const synced = readStepsHash();
const h0 = location.hash.slice(1);
if (TABS.some(x => x[0] === h0)) ui.tab = h0;
ui.shieldsUsed = useShields();
render();
if (S.settings.onboarded && ui.tab === 'today' && !synced) greet();
loadPhotos().then(checkBadges);
setInterval(checkReminders, 20000);
setTimeout(checkReminders, 3000);
});
let lastDay = today();
setInterval(() => { if (today() !== lastDay) { lastDay = today(); lastStage = null; useShields(); render(); } }, 60000);
window.__fy.fn = { candsFor, setChoice, protFam, plan, resolve, excluded, hitsIn, optText, dayWarnings, mealsFor, dayInfo, inkOn, lg, today, render, CANON, openLabel, parseLabel };
}
