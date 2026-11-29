/* Fork Yeah plan parser: reads .xlsx / .csv in the browser (or Node, with an injected inflate) and finds a meal plan in it. */
(function (root) {
  'use strict';

  // ---------- ZIP + XLSX ----------
  function u16(b, o) { return b[o] | (b[o + 1] << 8); }
  function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }

  async function unzip(buf, inflateRaw) {
    const b = new Uint8Array(buf);
    let eocd = -1;
    for (let i = b.length - 22; i >= Math.max(0, b.length - 70000); i--) {
      if (u32(b, i) === 0x06054b50) { eocd = i; break; }
    }
    if (eocd < 0) throw new Error('not-zip');
    const count = u16(b, eocd + 10);
    let p = u32(b, eocd + 16);
    const out = {};
    const dec = new TextDecoder('utf-8');
    for (let n = 0; n < count; n++) {
      if (u32(b, p) !== 0x02014b50) break;
      const method = u16(b, p + 10), csize = u32(b, p + 20);
      const nl = u16(b, p + 28), el = u16(b, p + 30), cl = u16(b, p + 32);
      const lho = u32(b, p + 42);
      const name = dec.decode(b.subarray(p + 46, p + 46 + nl));
      p += 46 + nl + el + cl;
      if (!/\.(xml|rels)$/i.test(name)) continue;
      const lnl = u16(b, lho + 26), lel = u16(b, lho + 28);
      const start = lho + 30 + lnl + lel;
      const data = b.subarray(start, start + csize);
      let raw;
      if (method === 0) raw = data;
      else if (method === 8) raw = await inflateRaw(data);
      else continue;
      out[name.replace(/^\/+/, '')] = dec.decode(raw);
    }
    return out;
  }

  function decodeXml(s) {
    return s.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (m, e) => {
      if (e[0] === '#') return String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
      return { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" }[e.toLowerCase()];
    });
  }
  function textOf(xml) {
    let s = '';
    const re = /<t(?:\s[^>]*)?>([\s\S]*?)<\/t>|<t(?:\s[^>]*)?\/>/g;
    let m;
    const clean = xml.replace(/<rPh[\s\S]*?<\/rPh>/g, '');
    while ((m = re.exec(clean))) s += m[1] ? decodeXml(m[1]) : '';
    return s;
  }
  function colIndex(ref) {
    const letters = (ref.match(/^[A-Z]+/i) || ['A'])[0].toUpperCase();
    let n = 0;
    for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
    return n - 1;
  }

  function xlsxToSheets(files) {
    const wb = files['xl/workbook.xml'];
    if (!wb) throw new Error('not-xlsx');
    const rels = files['xl/_rels/workbook.xml.rels'] || '';
    const relMap = {};
    rels.replace(/<Relationship\b([^>]*)\/?>/g, (m, a) => {
      const id = (a.match(/\bId="([^"]+)"/) || [])[1];
      const t = (a.match(/\bTarget="([^"]+)"/) || [])[1];
      if (id && t) relMap[id] = t.replace(/^\/?xl\//, '').replace(/^\//, '');
      return m;
    });
    const shared = [];
    const ss = files['xl/sharedStrings.xml'];
    if (ss) ss.replace(/<si>([\s\S]*?)<\/si>/g, (m, inner) => { shared.push(textOf(inner)); return m; });
    const sheets = [];
    wb.replace(/<sheet\b([^>]*)\/?>/g, (m, a) => {
      const name = decodeXml((a.match(/\bname="([^"]*)"/) || [])[1] || 'Sheet');
      const rid = (a.match(/\br:id="([^"]+)"/) || a.match(/\bid="([^"]+)"/) || [])[1];
      const target = relMap[rid];
      const xml = target && (files['xl/' + target] || files[target]);
      if (!xml) return m;
      const rows = [];
      const rowRe = /<row\b([^>]*)>([\s\S]*?)<\/row>/g;
      let rm, autoR = 0;
      while ((rm = rowRe.exec(xml))) {
        const rAttr = (rm[1].match(/\br="(\d+)"/) || [])[1];
        const r = rAttr ? parseInt(rAttr, 10) - 1 : autoR;
        autoR = r + 1;
        const row = [];
        const cRe = /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g;
        let cm, autoC = 0;
        while ((cm = cRe.exec(rm[2]))) {
          const ca = cm[1], inner = cm[2] || '';
          const ref = (ca.match(/\br="([A-Z]+)\d*"/i) || [])[1];
          const c = ref ? colIndex(ref) : autoC;
          autoC = c + 1;
          const t = (ca.match(/\bt="([^"]+)"/) || [])[1];
          let v = '';
          const vm = inner.match(/<v>([\s\S]*?)<\/v>/);
          if (t === 's') v = vm ? (shared[parseInt(vm[1], 10)] || '') : '';
          else if (t === 'inlineStr') v = textOf(inner);
          else if (t === 'b') v = vm ? (vm[1] === '1' ? 'TRUE' : 'FALSE') : '';
          else v = vm ? decodeXml(vm[1]) : '';
          if (v !== '') row[c] = String(v);
        }
        rows[r] = row;
      }
      for (let i = 0; i < rows.length; i++) if (!rows[i]) rows[i] = [];
      sheets.push({ name, rows });
      return m;
    });
    return sheets;
  }

  function parseCSV(text) {
    const delim = (text.split('\n')[0].match(/\t/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? '\t'
      : (text.split('\n')[0].match(/;/g) || []).length > (text.split('\n')[0].match(/,/g) || []).length ? ';' : ',';
    const rows = []; let row = [], f = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) {
        if (ch === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += ch;
      } else if (ch === '"') q = true;
      else if (ch === delim) { row.push(f); f = ''; }
      else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(f); rows.push(row); row = []; f = '';
      } else f += ch;
    }
    if (f !== '' || row.length) { row.push(f); rows.push(row); }
    return [{ name: 'Sheet1', rows: rows.map(r => r.map(c => c.trim()).map(c => c === '' ? undefined : c)) }];
  }

  // ---------- helpers ----------
  const S = v => (v == null ? '' : String(v)).trim();
  const BULLET = /^[•\-–·*●▪◦]+\s*/;
  const DAYNAMES = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const DAY_RE = /^(day\s*\d{1,2}\b|(mon|tues|wednes|thurs|fri|satur|sun)day\b|(الاثنين|الثلاثاء|الأربعاء|الخميس|الجمعة|السبت|الأحد)|اليوم\s*\d+)/i;

  function parseKcal(v) {
    const s = S(v).replace(/(\d),(\d{3})/g, '$1$2');
    if (!s) return null;
    const range = s.match(/(\d+(?:\.\d+)?)\s*[-–—]\s*(\d+(?:\.\d+)?)/);
    if (range) return Math.round(parseFloat(range[2]));
    const m = s.match(/\d+(?:\.\d+)?/);
    return m ? Math.round(parseFloat(m[0])) : null;
  }
  function isKcalCell(v) {
    const s = S(v);
    return /^[≈~±]?\s*\d[\d,.]*(\s*[-–—]\s*\d[\d,.]*)?\s*(k?cal(ories)?)?$/i.test(s);
  }

  function slotOf(label) {
    const s = S(label).toLowerCase().replace(/\s+/g, ' ');
    if (!s || s.length > 40) return null;
    let slot = null;
    if (/^(breakfast|فطور|ترويقة|الفطور)/.test(s)) slot = 'breakfast';
    else if (/^(lunch|غداء|الغداء)/.test(s)) slot = 'lunch';
    else if (/^(dinner|supper|عشاء|العشاء)/.test(s)) slot = 'dinner';
    else if (/^(snack|سناك|وجبة خفيفة)/.test(s)) {
      const n = s.match(/(\d)/);
      if (/morning|am\b|صباح/.test(s)) slot = 'snack1';
      else if (/afternoon|evening|pm\b|بعد الظهر|مساء/.test(s)) slot = 'snack2';
      else slot = n ? 'snack' + n[1] : 'snack';
    } else if (/^(mid-?morning)/.test(s)) slot = 'snack1';
    else if (/^(mid-?afternoon)/.test(s)) slot = 'snack2';
    if (!slot) return null;
    const opt = s.match(/option\s*(\d)|خيار\s*(\d)/);
    return { slot, option: opt ? parseInt(opt[1] || opt[2], 10) - 1 : 0 };
  }

  function splitTop(s, sepRe) {
    // split on separator outside parentheses
    const out = []; let depth = 0, cur = '';
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '(') depth++;
      if (ch === ')') depth = Math.max(0, depth - 1);
      if (depth === 0 && sepRe.test(ch)) { out.push(cur); cur = ''; continue; }
      cur += ch;
    }
    out.push(cur);
    return out.map(x => x.trim()).filter(Boolean);
  }

  function parseItem(text) {
    const t = text.replace(BULLET, '').replace(/^\+\s*/, '').replace(/([a-z])(\d+\s*(?:cups?|g|tbsp|tsp)\b)/gi, '$1 $2').trim();
    let name = t, qty = '';
    const colon = t.indexOf(':');
    if (colon > 0 && colon < t.length - 1) { name = t.slice(0, colon).trim(); qty = t.slice(colon + 1).trim(); }
    else {
      const lead = t.match(/^((?:\d+(?:[.,]\d+)?|[½¼¾⅓⅔])(?:\s*[-\/]\s*\d+)?\s*(?:g|kg|ml|l|cups?|tbsp|tsp|slices?|pieces?|small|medium|large|bags?|full|eggs?)?\b\.?)\s+(.*)$/i);
      if (lead) { qty = lead[1].trim(); name = lead[2].trim(); }
      else {
        const trail = t.match(/^(.*?[a-z؀-ۿ)])\s+((?:\d|[½¼¾⅓⅔]).*)$/i);
        if (trail) { name = trail[1].trim(); qty = trail[2].trim(); }
      }
    }
    if (/\s(or|and|\+)$/i.test(name)) { name = t; qty = ''; }
    return { text: t, name: name.replace(/\s{2,}/g, ' '), qty };
  }

  function parseMealText(raw) {
    let text = S(raw).replace(/\r/g, '');
    let recipe = null;
    text = text.replace(/\(\s*recipe\s+([A-Z]{1,2}\d{1,2})\s*\)/i, (m, id) => { recipe = id.toUpperCase(); return ''; });
    let kcal = null;
    text = text.replace(/\(\s*[≈~]?\s*(\d[\d,]*)\s*k?cal\s*\)/i, (m, n) => { kcal = parseKcal(n); return ''; });
    const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
    let title = '', itemLines = [];
    if (!lines.length) return { title: '', recipe, items: [], kcal };
    if (lines.length > 1 && !BULLET.test(lines[0])) {
      title = lines[0].replace(/[:\s]+$/, '').trim();
      itemLines = lines.slice(1);
    } else itemLines = lines;
    let items = [];
    itemLines.forEach(l => {
      const clean = l.replace(BULLET, '').trim();
      const plus = splitTop(clean, /\+/);
      if (BULLET.test(l)) { items.push(clean); return; }
      plus.forEach(piece => {
        const parts = splitTop(piece, /,/);
        if (parts.length > 1 && parts.filter(x => /\d|[½¼¾⅓⅔]/.test(x)).length >= 2) parts.forEach(x => items.push(x));
        else items.push(piece);
      });
    });
    items = items.map(parseItem).filter(i => i.text);
    if (!title) {
      if (items.length === 1) title = items[0].text;
      else title = items.slice(0, 2).map(i => i.name).join(' + ');
    }
    title = title.replace(/\s{2,}/g, ' ').replace(/[:\s]+$/, '');
    return { title, recipe, items, kcal };
  }

  // ---------- meal plan detection ----------
  function scoreMealSheet(sheet) {
    let slots = 0, days = 0;
    sheet.rows.forEach(r => (r || []).forEach(c => {
      if (slotOf(c)) slots++;
      if (DAY_RE.test(S(c)) && S(c).length < 30) days++;
    }));
    const nameBonus = /menu|plan|meal|week|diet|قائمة|خطة/i.test(sheet.name) ? 5 : 0;
    return slots * 2 + days + nameBonus;
  }

  function dayLabel(s, i) {
    const t = S(s);
    const m = t.match(/day\s*(\d+)/i);
    if (m) return 'Day ' + parseInt(m[1], 10);
    const dn = DAYNAMES.find(d => t.toLowerCase().startsWith(d.slice(0, 3)));
    if (dn) return dn[0].toUpperCase() + dn.slice(1);
    return t || 'Day ' + (i + 1);
  }

  function normalizeSnackSlots(meals) {
    // map generic 'snack' to snack1 / snack2 / snack3 in order of appearance
    let n = 0;
    const used = new Set(meals.map(m => m.slot));
    meals.forEach(m => {
      if (m.slot === 'snack') {
        n++;
        let s = 'snack' + n;
        while (used.has(s)) { n++; s = 'snack' + n; }
        m.slot = s; used.add(s);
      }
    });
    return meals;
  }

  function addOption(day, slot, optIdx, mealText, kcal) {
    const parsed = parseMealText(mealText);
    if (!parsed.title && !parsed.items.length) return;
    let meal = day.meals.find(m => m.slot === slot);
    if (!meal) { meal = { slot, options: [] }; day.meals.push(meal); }
    const opt = { title: parsed.title, recipe: parsed.recipe, items: parsed.items, kcal: kcal != null ? kcal : parsed.kcal };
    if (/\b(flex|cheat|free)\s*meal\b/i.test(parsed.title)) opt.flex = true;
    if (optIdx > meal.options.length) optIdx = meal.options.length;
    meal.options[optIdx] ? meal.options.push(opt) : (meal.options[optIdx] = opt);
  }

  function parseBlockLayout(sheet) {
    const days = [];
    let day = null, snackCount = 0;
    sheet.rows.forEach(row => {
      row = row || [];
      for (let j = 0; j < row.length; j++) {
        const c = S(row[j]);
        if (!c) continue;
        if (DAY_RE.test(c) && c.length < 30 && !slotOf(c)) {
          day = { label: dayLabel(c, days.length), meals: [], kcal: null };
          for (let k = j + 1; k < row.length; k++) { const kc = parseKcal(row[k]); if (kc && kc > 300) { day.kcal = kc; break; } }
          days.push(day); snackCount = 0;
          break;
        }
        const so = slotOf(c);
        if (so && day) {
          let slot = so.slot;
          if (slot === 'snack') { snackCount++; slot = 'snack' + snackCount; }
          // find text then kcal after it
          let text = null, kcal = null, k = j + 1;
          for (; k < row.length; k++) {
            const v = S(row[k]);
            if (!v) continue;
            if (slotOf(v)) break;
            if (text == null && !isKcalCell(v)) { text = v; continue; }
            if (text != null && isKcalCell(v)) { kcal = parseKcal(v); k++; break; }
            if (text != null) break;
          }
          if (text) addOption(day, slot, so.option, text, kcal);
          j = k - 1;
        }
      }
    });
    return days.filter(d => d.meals.length);
  }

  function parseGridLayout(sheet) {
    // days across columns, meals down rows
    for (let r = 0; r < sheet.rows.length; r++) {
      const row = sheet.rows[r] || [];
      const dayCols = [];
      row.forEach((c, j) => { if (DAY_RE.test(S(c)) && S(c).length < 30) dayCols.push(j); });
      if (dayCols.length < 3) continue;
      const days = dayCols.map((j, i) => ({ label: dayLabel(row[j], i), meals: [], kcal: null, col: j }));
      let snackCount = 0;
      for (let rr = r + 1; rr < sheet.rows.length; rr++) {
        const rw = sheet.rows[rr] || [];
        const lab = rw.slice(0, dayCols[0]).map(S).find(Boolean);
        const so = slotOf(lab);
        if (!so) continue;
        let slot = so.slot;
        if (slot === 'snack') { snackCount++; slot = 'snack' + snackCount; }
        days.forEach(d => { const v = S(rw[d.col]); if (v) addOption(d, slot, so.option, v, null); });
      }
      return days.filter(d => d.meals.length).map(d => { delete d.col; return d; });
    }
    return [];
  }

  function findHeader(rows, groups, maxScan) {
    for (let r = 0; r < Math.min(rows.length, maxScan || 15); r++) {
      const row = (rows[r] || []).map(c => S(c).toLowerCase());
      const map = {};
      let hits = 0;
      for (const key in groups) {
        const j = row.findIndex(c => c && groups[key].test(c));
        if (j >= 0) { map[key] = j; hits++; }
      }
      if (hits >= 2) return { row: r, map };
    }
    return null;
  }

  function parseLongLayout(sheet) {
    const h = findHeader(sheet.rows, { day: /^(day|يوم)/, meal: /^(meal|slot|وجبة)/, dish: /^(dish|food|what|title|name|menu|طبق|الأكل)/, items: /^(items|ingredients|portion|details)/, kcal: /(kcal|cal|calor|سعر)/, option: /^(option|خيار)/ }, 10);
    if (!h || h.map.day == null || h.map.meal == null) return [];
    const days = [], byLabel = {};
    for (let r = h.row + 1; r < sheet.rows.length; r++) {
      const rw = sheet.rows[r] || [];
      const dl = S(rw[h.map.day]); const so = slotOf(rw[h.map.meal]);
      if (!dl || !so) continue;
      const label = /^\d+$/.test(dl) ? 'Day ' + dl : dayLabel(dl, days.length);
      let day = byLabel[label];
      if (!day) { day = byLabel[label] = { label, meals: [], kcal: null }; days.push(day); }
      const dish = h.map.dish != null ? S(rw[h.map.dish]) : '';
      const items = h.map.items != null ? S(rw[h.map.items]) : '';
      const optIdx = h.map.option != null && parseInt(S(rw[h.map.option]), 10) > 0 ? parseInt(S(rw[h.map.option]), 10) - 1 : (day.meals.find(m => m.slot === so.slot) ? day.meals.find(m => m.slot === so.slot).options.length : 0);
      const text = dish && items ? dish + '\n' + items.split(/\s*[;|]\s*|\n/).map(x => '• ' + x).join('\n') : (dish || items);
      const slot = so.slot === 'snack' ? (day.meals.some(m => m.slot === 'snack1') && !day.meals.some(m => m.slot === 'snack2') && optIdx === 0 ? 'snack2' : 'snack1') : so.slot;
      addOption(day, slot, optIdx, text, h.map.kcal != null ? parseKcal(rw[h.map.kcal]) : null);
    }
    return days;
  }

  // ---------- other sections ----------
  function parseRecipes(sheets) {
    for (const sh of sheets) {
      const h = findHeader(sh.rows, { id: /^(no\.?|#|code|id|ref)$/, name: /^(recipe|dish|name|وصفة)/, time: /^(time|prep|وقت)/, ingredients: /^(ingredient|مكونات)/, method: /^(method|instruction|direction|steps|preparation|طريقة)/, tip: /^(tip|note|نصيحة)/ }, 15);
      if (!h || h.map.name == null || (h.map.ingredients == null && h.map.method == null)) continue;
      const out = [];
      for (let r = h.row + 1; r < sh.rows.length; r++) {
        const rw = sh.rows[r] || [];
        const name = S(rw[h.map.name]);
        if (!name) continue;
        const g = k => (h.map[k] != null ? S(rw[h.map[k]]) : '');
        out.push({ id: (g('id') || 'R' + (out.length + 1)).toUpperCase(), name, time: g('time'), ingredients: g('ingredients').split(/\s*;\s*|\n/).filter(Boolean), method: g('method'), tip: g('tip') });
      }
      if (out.length) return out;
    }
    return [];
  }

  function parseFlex(sheets) {
    for (const sh of sheets) {
      if (!/flex|cheat|free meal|treat|social/i.test(sh.name)) continue;
      const h = findHeader(sh.rows, { option: /^(option|meal|choice|name)/, what: /^(what|description|eat)/, portion: /^(portion|guide|amount)/, kcal: /(kcal|cal)/ }, 12);
      if (!h) continue;
      const out = [], rules = [];
      for (let r = h.row + 1; r < sh.rows.length; r++) {
        const rw = sh.rows[r] || [];
        const name = h.map.option != null ? S(rw[h.map.option]) : '';
        if (name && (h.map.what == null || S(rw[h.map.what]) || S(rw[h.map.portion]))) {
          out.push({ name, what: h.map.what != null ? S(rw[h.map.what]) : '', portion: h.map.portion != null ? S(rw[h.map.portion]) : '', kcal: h.map.kcal != null ? parseKcal(rw[h.map.kcal]) : null });
        } else {
          const t = (rw || []).map(S).filter(Boolean).join(' ').replace(BULLET, '');
          if (t && t.length > 25 && !/rules$/i.test(t)) rules.push(t);
        }
      }
      if (out.length) return { options: out, rules };
    }
    return { options: [], rules: [] };
  }

  function parseSwaps(sheets) {
    for (const sh of sheets) {
      if (!/swap|exchange|substitut|بدائل/i.test(sh.name)) continue;
      const h = findHeader(sh.rows, { group: /^(group|category|type)/, option: /^(option|food|item)/, portion: /^(portion|amount|serving)/, kcal: /(kcal|cal)/ }, 12);
      if (!h || h.map.option == null) continue;
      const out = []; let group = '';
      for (let r = h.row + 1; r < sh.rows.length; r++) {
        const rw = sh.rows[r] || [];
        if (h.map.group != null && S(rw[h.map.group])) group = S(rw[h.map.group]);
        const option = S(rw[h.map.option]);
        if (!option) continue;
        out.push({ group: group || 'Other', option, portion: h.map.portion != null ? S(rw[h.map.portion]) : '', kcal: h.map.kcal != null ? parseKcal(rw[h.map.kcal]) : null });
      }
      if (out.length) return out;
    }
    return [];
  }

  const PRIVATE = /permission|whatsapp|instagram|prize|draw|@|\+\d{3}|tag |join your|send me|photo of the scale|privately|points/i;
  function parseTips(sheets, mealSheet) {
    const tips = [];
    for (const sh of sheets) {
      if (sh === mealSheet || /recipe|grocery|shopping|swap|flex/i.test(sh.name)) continue;
      sh.rows.forEach(rw => {
        rw = rw || [];
        const cells = rw.map(S).filter(Boolean);
        if (cells.length === 2 && BULLET.test(cells[0] + ' ') && cells[0].length <= 2) {
          const t = cells[1];
          if (t.length > 20 && !PRIVATE.test(t) && !/^[\w ]{3,30}:\s{2,}/.test(t)) tips.push(t);
        }
      });
    }
    return tips.slice(0, 30);
  }

  function findTarget(sheets, filename) {
    const fname = S(filename).replace(/^[0-9a-f]{6,}-/i, '');
    const fm = fname.match(/(\d{3,4})\s*[_ -]?\s*k?cal/i) || fname.match(/(?:^|[^\d])(\d{4})(?:[^\d]|$)/);
    if (fm) { const n = parseInt(fm[1], 10); if (n >= 900 && n <= 4500) return n; }
    let best = null;
    for (const sh of sheets) {
      for (const rw of sh.rows.slice(0, 12)) {
        for (const c of rw || []) {
          const s = S(c).replace(/(\d),(\d{3})/g, '$1$2');
          const m = s.match(/(\d{3,4})\s*(?:k?cal)?\s*\+\s*(\d{2,3})\s*k?cal/i) || s.match(/(\d{3,4})\s*k?cal/i);
          if (m) {
            const n = parseInt(m[1], 10) + (m[2] ? parseInt(m[2], 10) : 0);
            if (n >= 900 && n <= 4500) { best = n; break; }
          }
        }
        if (best) break;
      }
      if (best) break;
    }
    return best;
  }

  function findSource(sheets) {
    for (const sh of sheets.slice(0, 2)) for (const rw of sh.rows.slice(0, 6)) for (const c of rw || []) {
      const s = S(c);
      const m = s.match(/((?:dietitian|dietician|nutritionist|coach|dr\.?)\s+[^|,\n]{3,40})/i);
      if (m) return m[1].trim();
    }
    return '';
  }

  function findNotes(sheet) {
    const notes = [];
    if (!sheet) return notes;
    sheet.rows.slice(0, 4).forEach(rw => (rw || []).forEach(c => {
      const s = S(c);
      if (s.includes(':') && s.length < 70 && !/dietitian|kcal|\||@|\+\d/i.test(s)) notes.push(s);
    }));
    return notes;
  }

  function analyze(sheets, filename) {
    const ranked = sheets.map(sh => ({ sh, score: scoreMealSheet(sh) })).sort((a, b) => b.score - a.score);
    let days = [], mealSheet = null;
    for (const { sh, score } of ranked) {
      if (score < 3) break;
      const tries = [parseLongLayout(sh), parseGridLayout(sh), parseBlockLayout(sh)];
      const pick = tries.sort((a, b) => b.reduce((s, d) => s + d.meals.length, 0) - a.reduce((s, d) => s + d.meals.length, 0))[0];
      if (pick.length && pick.reduce((s, d) => s + d.meals.length, 0) >= 2) { days = pick; mealSheet = sh; break; }
    }
    const order = ['breakfast', 'snack1', 'lunch', 'snack2', 'dinner', 'snack3', 'snack4'];
    days.forEach(d => {
      normalizeSnackSlots(d.meals);
      d.meals.forEach(m => { m.options = m.options.filter(Boolean); });
      d.meals.sort((a, b) => order.indexOf(a.slot) - order.indexOf(b.slot));
      if (!d.kcal) d.kcal = d.meals.reduce((s, m) => s + ((m.options[0] && m.options[0].kcal) || 0), 0) || null;
    });
    const flex = parseFlex(sheets);
    const base = S(filename).replace(/\.[a-z0-9]+$/i, '').replace(/^[0-9a-f]{6,}-/i, '').replace(/[_]+/g, ' ').trim();
    return {
      id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: base || 'My plan',
      source: findSource(sheets),
      target: findTarget(sheets, filename),
      notes: findNotes(mealSheet),
      days,
      recipes: parseRecipes(sheets),
      flex: flex.options,
      flexRules: flex.rules,
      swaps: parseSwaps(sheets),
      tips: parseTips(sheets, mealSheet),
      created: new Date().toISOString().slice(0, 10)
    };
  }

  async function parseFile(name, buffer, inflateRaw) {
    if (/\.(csv|tsv|txt)$/i.test(name)) return analyze(parseCSV(new TextDecoder().decode(buffer)), name);
    const files = await unzip(buffer, inflateRaw);
    return analyze(xlsxToSheets(files), name);
  }

  async function browserInflate(data) {
    const ds = new DecompressionStream('deflate-raw');
    const stream = new Blob([data]).stream().pipeThrough(ds);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }

  root.FYParse = { parseFile, analyze, parseCSV, xlsxToSheets, unzip, parseMealText, parseKcal, slotOf, browserInflate };
  if (typeof module !== 'undefined') module.exports = root.FYParse;
})(typeof window !== 'undefined' ? window : globalThis);
