"""Turn the price sheet (tools/prices.csv) into data/prices.json for the app.
   Edit the sheet in Excel or Google Sheets, save as CSV, then run python3 tools/build.py.
   Row 1: updated date, store, currency. Row 2: column names. One row per grocery item.
   sold_as: kg (price is per kg), pack / count (price per pack, size in g or pieces), piece / each (price per piece).
   Leave price_usd empty to keep the app's built-in price."""
import csv, json, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def convert():
    src = os.path.join(ROOT, 'tools', 'prices.csv')
    if not os.path.exists(src): return None
    with open(src, encoding='utf-8-sig', newline='') as f:
        rows = list(csv.reader(f))
    meta = dict(zip(rows[0][0::2], rows[0][1::2]))
    head = [h.strip() for h in rows[1]]
    items = {}
    for r in rows[2:]:
        d = dict(zip(head, [x.strip() for x in r]))
        if not d.get('id') or not d.get('price_usd'): continue
        try: price = round(float(d['price_usd']), 2)
        except ValueError: continue
        t = (d.get('sold_as') or '').lower()
        if t == 'kg': items[d['id']] = {'t': 'kg', 'perKg': price}
        elif t:
            v = {'t': t, 'price': price}
            try: v['size'] = float(d['size']) if d.get('size') else None
            except ValueError: v['size'] = None
            if v['size'] is None: v.pop('size')
            items[d['id']] = v
    out = {'store': meta.get('store', ''), 'date': meta.get('updated', ''), 'currency': meta.get('currency', 'USD'), 'items': items}
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
    with open(os.path.join(ROOT, 'data', 'prices.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, indent=1); f.write('\n')
    return len(items)

if __name__ == '__main__':
    print('prices:', convert(), 'items')
