// Weekly La Valeur price refresh (run by .github/workflows/prices.yml, Sundays).
// Opens the store's category pages in a headless browser, reads product names and prices,
// matches them to the grocery items in src/data.js, and writes data/prices.json.
// Safe by design: if fewer than 15 items match, nothing is written and the app keeps its built-in prices.
import fs from 'node:fs';
import { chromium } from 'playwright';

const BASE = 'https://lavaleursupermarche.com/shop/stores/2/Mazraat%20Yachouh';
const CATS = ['categories/9', 'categories/12', 'categories/6', 'categories/4', 'categories/7', 'categories/5', 'categories/16', 'categories/24'];

// Load the grocery list (CANON) from src/data.js without running the rest of the file.
const src = fs.readFileSync(new URL('../src/data.js', import.meta.url), 'utf8');
const block = src.slice(src.indexOf('const CANON = ['), src.indexOf('}));', src.indexOf('const CANON = [')) + 4);
const CANON = new Function(block + '; return CANON;')();

const num = s => parseFloat(String(s).replace(',', '.'));
function sizeOf(name) { // grams (or ml) and pieces from a product name
  const t = name.toLowerCase();
  let m = t.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilo)\b/); if (m) return { g: num(m[1]) * 1000 };
  m = t.match(/(\d+(?:[.,]\d+)?)\s*(g|gr|grams?|ml)\b/); if (m) return { g: num(m[1]) };
  m = t.match(/(\d+(?:[.,]\d+)?)\s*(l|lt|liters?|litres?)\b/); if (m) return { g: num(m[1]) * 1000 };
  m = t.match(/(\d+)\s*(pcs|pieces|eggs|x)\b/); if (m) return { n: parseInt(m[1], 10) };
  return {};
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
const products = [];
for (const c of CATS) {
  try {
    await page.goto(BASE + '/' + c, { waitUntil: 'networkidle', timeout: 60000 });
    for (let i = 0; i < 12; i++) { await page.mouse.wheel(0, 2500); await page.waitForTimeout(700); }
    const rows = await page.evaluate(() => {
      const out = [];
      document.querySelectorAll('a, div, li, article').forEach(el => {
        const txt = (el.innerText || '').trim();
        if (txt.length < 6 || txt.length > 160 || el.children.length > 12) return;
        const prices = txt.match(/\$\s?\d+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?\s?\$/g);
        if (!prices || prices.length > 2) return;
        const lines = txt.split('\n').map(s => s.trim()).filter(s => s && !/\$/.test(s) && !/add to cart|out of stock/i.test(s));
        if (!lines.length) return;
        out.push({ name: lines.sort((a, b) => b.length - a.length)[0], price: parseFloat(prices[prices.length - 1].replace(/[$\s]/g, '')), out: /out of stock/i.test(txt) });
      });
      return out;
    });
    rows.forEach(r => { if (r.price > 0 && !r.out && !products.some(p => p.name === r.name)) products.push(r); });
  } catch (e) { console.log('skip', c, e.message); }
}
await browser.close();
console.log('products read:', products.length);

const result = {};
for (const c of CANON) {
  if (!c.buy) continue;
  const hits = products.filter(p => c.kw.test(p.name.toLowerCase()));
  const vals = [];
  hits.forEach(p => {
    const s = sizeOf(p.name), b = c.buy;
    if (b.t === 'kg' && s.g) vals.push(p.price / s.g * 1000);
    else if (b.t === 'pack' && s.g) vals.push(p.price / s.g * b.size);
    else if (b.t === 'count' && s.n) vals.push(p.price / s.n * b.size);
    else if ((b.t === 'piece' || b.t === 'each') && !s.g) vals.push(p.price);
  });
  if (!vals.length) continue;
  vals.sort((a, b) => a - b);
  const mid = vals.slice(Math.floor(vals.length * 0.2), Math.ceil(vals.length * 0.8) || 1); // drop the extremes
  const avg = Math.round(mid.reduce((a, b) => a + b, 0) / mid.length * 100) / 100;
  const old = c.buy.t === 'kg' ? c.buy.perKg : c.buy.price;
  if (old && (avg > old * 3 || avg < old / 3)) continue; // ignore wild matches
  result[c.id] = c.buy.t === 'kg' ? { perKg: avg } : { price: avg };
}
const n = Object.keys(result).length;
console.log('items priced:', n);
if (n < 15) { console.log('Too few matches; keeping the current prices.'); process.exit(0); }
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync(new URL('../data/prices.json', import.meta.url), JSON.stringify({ store: 'La Valeur Mazraat Yachouh', date: today, currency: 'USD', items: result }, null, 1) + '\n');
console.log('wrote data/prices.json');
