"""Builds data/plans.json (v9, compact: each plan keeps its kitchen dishes once in "lib", one list per meal; the app adds them to every day when it loads) from Hala's "Lighter, protein-first plans" (rules Doc, items 23-29, George's yes 15 Dec).
Five sample days (1,200 to 2,000 kcal). The app scales portions from the nearest day to the person's target.
Day 1 of each level is Hala's own day for that level. Days 2 to 5 use her other days' meals, with each meal's
portions scaled to this level's calories for that meal (so swaps stay within the same calories and keep their protein).
Values: USDA FoodData Central as listed in Hala's Doc (kcal, protein g per ingredient)."""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# ingredient: (qty, unit, en, ar, kcal, protein)
def I(q, u, en, ar, k, p): return dict(q=q, u=u, en=en, ar=ar, k=k, p=p)
EGG = lambda n: I(n, 'egg', 'egg', 'بيض', 72 * n, 6 * n)
DAYS = {
 1200: dict(kit='Levant and Mediterranean', meals=[
  ('breakfast', 'Egg on toast with tomato', 'بيض على التوست مع طماطم', 'egg', [EGG(1), I(2, 'slices', 'whole-wheat bread', 'خبز قمح كامل', 162, 8), I(1, '', 'tomato', 'طماطم', 22, 1), I(1, 'cup', 'cucumber', 'خيار', 16, 1)]),
  ('snack1', 'Apple and half a banana', 'تفاحة ونصف موزة', 'apple', [I(1, '', 'apple', 'تفاحة', 95, 0), I(0.5, '', 'banana', 'موزة', 53, 1)]),
  ('lunch', 'Grilled chicken, rice and salad', 'دجاج مشوي مع أرز وسلطة', 'chicken', [I(100, 'g', 'grilled chicken breast', 'صدر دجاج مشوي', 165, 31), I(0.5, 'cup', 'cooked rice', 'أرز مطبوخ', 102, 2), I(2, 'cups', 'salad', 'سلطة', 50, 2), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0)]),
  ('snack2', 'Veg sticks and almonds', 'أصابع خضار ولوز', 'nuts', [I(1, 'cup', 'cucumber', 'خيار', 16, 1), I(0.25, 'cup', 'carrot', 'جزر', 13, 0), I(10, 'nuts', 'almonds', 'لوز', 69, 3)]),
  ('dinner', 'Lentil and tuna salad', 'سلطة عدس وتونة', 'fish', [I(0.5, 'cup', 'cooked lentils', 'عدس مطبوخ', 115, 9), I(85, 'g', 'tuna in water', 'تونة بالماء', 99, 22), I(2, 'cups', 'salad', 'سلطة', 50, 2), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0), I(0.25, 'cup', 'carrot', 'جزر', 13, 0), I(1, 'cup', 'lettuce', 'خس', 8, 1)])]),
 1400: dict(kit='Egypt, Gulf and Mediterranean', meals=[
  ('breakfast', 'Ful with eggs', 'فول مع بيض', 'bowl', [I(0.5, 'cup', 'ful medames', 'فول مدمّس', 94, 7), EGG(2), I(30, 'g', 'whole-wheat pita', 'خبز عربي أسمر', 80, 3), I(1, '', 'tomato', 'طماطم', 22, 1), I(1, 'cup', 'cucumber', 'خيار', 16, 1)]),
  ('snack1', 'An apple', 'تفاحة', 'apple', [I(1, '', 'apple', 'تفاحة', 95, 0)]),
  ('lunch', 'Grilled chicken, rice and salad', 'دجاج مشوي مع أرز وسلطة', 'chicken', [I(130, 'g', 'grilled chicken breast', 'صدر دجاج مشوي', 215, 40), I(0.5, 'cup', 'cooked rice', 'أرز مطبوخ', 102, 2), I(2, 'cups', 'salad', 'سلطة', 50, 2), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0)]),
  ('snack2', 'A date and almonds', 'تمرة ولوز', 'nuts', [I(1, '', 'Medjool date', 'تمرة مجدول', 66, 0), I(10, 'nuts', 'almonds', 'لوز', 69, 3)]),
  ('dinner', 'Baked salmon with potato and veg', 'سلمون مخبوز مع بطاطا وخضار', 'fish', [I(100, 'g', 'salmon', 'سلمون', 206, 22), I(100, 'g', 'potato', 'بطاطا', 88, 2), I(1, 'cup', 'green beans', 'فاصوليا خضراء', 44, 2), I(1, 'cup', 'cauliflower', 'قرنبيط', 29, 2), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0)])]),
 1600: dict(kit='Turkish, Gulf and Italian', meals=[
  ('breakfast', 'Eggs, feta and pita', 'بيض وفيتا وخبز عربي', 'egg', [EGG(2), I(60, 'g', 'whole-wheat pita', 'خبز عربي أسمر', 160, 6), I(30, 'g', 'feta', 'جبنة فيتا', 79, 4), I(1, '', 'tomato', 'طماطم', 22, 1), I(1, 'cup', 'cucumber', 'خيار', 16, 1)]),
  ('snack1', 'Berries and almonds', 'توت ولوز', 'berries', [I(0.5, 'cup', 'blueberries', 'توت أزرق', 42, 1), I(10, 'nuts', 'almonds', 'لوز', 69, 3)]),
  ('lunch', 'Chicken, rice, chickpeas and salad', 'دجاج وأرز وحمّص حب وسلطة', 'chicken', [I(130, 'g', 'grilled chicken breast', 'صدر دجاج مشوي', 215, 40), I(0.75, 'cup', 'cooked rice', 'أرز مطبوخ', 153, 3), I(0.25, 'cup', 'chickpeas', 'حمّص حب', 67, 4), I(2, 'cups', 'salad', 'سلطة', 50, 2), I(0.25, 'cup', 'carrot', 'جزر', 13, 0), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0)]),
  ('snack2', 'Half a banana and a date', 'نصف موزة وتمرة', 'banana', [I(0.5, '', 'banana', 'موزة', 53, 1), I(1, '', 'Medjool date', 'تمرة مجدول', 66, 0)]),
  ('dinner', 'Tuna pasta with broccoli', 'معكرونة بالتونة مع بروكلي', 'pasta', [I(85, 'g', 'tuna in water', 'تونة بالماء', 99, 22), I(0.5, 'cup', 'cooked pasta', 'معكرونة مطبوخة', 111, 4), I(0.5, 'cup', 'tomato sauce', 'صلصة طماطم', 30, 1), I(1, 'tbsp', 'parmesan', 'بارميزان', 21, 2), I(2, 'cups', 'broccoli', 'بروكلي', 110, 8), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0)])]),
 1800: dict(kit='Mexican and Levant', meals=[
  ('breakfast', 'Eggs with black bean tacos', 'بيض مع تاكو الفاصوليا السوداء', 'egg', [EGG(2), I(2, '', 'corn tortillas', 'خبز تورتيا ذرة', 114, 4), I(0.5, 'cup', 'black beans', 'فاصوليا سوداء', 114, 8), I(0.25, 'cup', 'salsa', 'صلصة سالسا', 20, 1)]),
  ('snack1', 'Apple and almonds', 'تفاحة ولوز', 'apple', [I(1, '', 'apple', 'تفاحة', 95, 0), I(10, 'nuts', 'almonds', 'لوز', 69, 3)]),
  ('lunch', 'Chicken, pita, salad and hummus', 'دجاج وخبز عربي وسلطة وحمّص', 'chicken', [I(130, 'g', 'grilled chicken breast', 'صدر دجاج مشوي', 215, 40), I(60, 'g', 'whole-wheat pita', 'خبز عربي أسمر', 160, 6), I(2, 'cups', 'salad', 'سلطة', 50, 2), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0), I(2, 'tbsp', 'hummus', 'حمّص', 70, 2)]),
  ('snack2', 'Veg sticks, a date and an apple', 'أصابع خضار وتمرة وتفاحة', 'apple', [I(2, 'cups', 'cucumber', 'خيار', 32, 2), I(0.25, 'cup', 'carrot', 'جزر', 13, 0), I(1, '', 'Medjool date', 'تمرة مجدول', 66, 0), I(1, '', 'apple', 'تفاحة', 95, 0)]),
  ('dinner', 'Salmon, potato and green beans', 'سلمون وبطاطا وفاصوليا خضراء', 'fish', [I(120, 'g', 'salmon', 'سلمون', 247, 27), I(150, 'g', 'potato', 'بطاطا', 132, 3), I(1, 'cup', 'green beans', 'فاصوليا خضراء', 44, 2), I(2, 'tsp', 'olive oil', 'زيت زيتون', 80, 0)])]),
 2000: dict(kit='Everyday, Gulf and Mediterranean', meals=[
  ('breakfast', 'Oats with milk, eggs and banana', 'شوفان بالحليب مع بيض وموز', 'bowl', [I(40, 'g', 'oats', 'شوفان', 156, 5), I(1, 'cup', 'low-fat milk', 'حليب قليل الدسم', 102, 8), EGG(2), I(0.5, '', 'banana', 'موزة', 53, 1)]),
  ('snack1', 'Apple and almonds', 'تفاحة ولوز', 'apple', [I(1, '', 'apple', 'تفاحة', 95, 0), I(10, 'nuts', 'almonds', 'لوز', 69, 3)]),
  ('lunch', 'Chicken and rice with chickpeas and hummus', 'دجاج وأرز مع حمّص حب وحمّص بطحينة', 'chicken', [I(130, 'g', 'grilled chicken breast', 'صدر دجاج مشوي', 215, 40), I(0.75, 'cup', 'cooked rice', 'أرز مطبوخ', 153, 3), I(0.25, 'cup', 'chickpeas', 'حمّص حب', 67, 4), I(2, 'cups', 'salad', 'سلطة', 50, 2), I(1, 'cup', 'cucumber', 'خيار', 16, 1), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0), I(2, 'tbsp', 'hummus', 'حمّص', 70, 2)]),
  ('snack2', 'Dates and almonds', 'تمر ولوز', 'nuts', [I(2, '', 'Medjool dates', 'تمر مجدول', 132, 0), I(10, 'nuts', 'almonds', 'لوز', 69, 3)]),
  ('dinner', 'Salmon, potato and lots of veg', 'سلمون وبطاطا وخضار كثيرة', 'fish', [I(120, 'g', 'salmon', 'سلمون', 247, 27), I(150, 'g', 'potato', 'بطاطا', 132, 3), I(1, 'cup', 'green beans', 'فاصوليا خضراء', 44, 2), I(1, 'cup', 'broccoli', 'بروكلي', 55, 4), I(1, 'cup', 'cauliflower', 'قرنبيط', 29, 2), I(1, '', 'tomato', 'طماطم', 22, 1), I(1, 'tsp', 'olive oil', 'زيت زيتون', 40, 0)])]),
}
FR = {0.25: '¼', 0.5: '½', 0.75: '¾'}
def rq(v, u, q0):
    if u == 'g': return max(5, round(v / 5) * 5)
    if u in ('egg', 'nuts', 'slices', 'slice'): return max(1, round(v))
    if u == '': return (max(0.25, round(v * 4) / 4) if q0 < 0.5 else max(0.5, round(v * 2) / 2)) if q0 % 1 else max(1, round(v))
    return max(0.25, round(v * 4) / 4)
def fmtq(q, u):
    if u == 'g': return str(int(q))
    w = int(q); fr = q - w
    return (str(w) if w else ('' if fr else '0')) + FR.get(fr, '')
UNIT_EN = {'cup': ('cup', 'cups'), 'cups': ('cup', 'cups'), 'tsp': ('tsp', 'tsp'), 'tbsp': ('tbsp', 'tbsp'), 'slices': ('slice', 'slices'), 'slice': ('slice', 'slices'), 'g': ('g', 'g')}
UNIT_AR = {'cup': 'كوب', 'cups': 'كوب', 'tsp': 'ملعقة صغيرة', 'tbsp': 'ملعقة كبيرة', 'slices': 'شريحة', 'slice': 'شريحة', 'g': 'غ'}
def item_text(ing, f):
    v = rq(ing['q'] * f, ing['u'], ing['q']); q = fmtq(v, ing['u']); u = ing['u']; n = ing['en']
    if u == '' and v <= 1 and n.endswith('s') and not n.endswith('ss'): n = n[:-1]  # 1 corn tortilla, not tortillas
    if u == 'egg': en = q + (' egg' if v <= 1.25 else ' eggs'); ar = q + ' ' + ('بيضة' if v <= 1.25 else 'بيضات')
    elif u == 'g': en = n + ' ' + q + ' g'; ar = ing['ar'] + ' ' + q + ' غ'
    elif u == 'nuts': en = q + ' ' + n; ar = q + ' حبات ' + ing['ar']
    elif u == '': en = q + ' ' + n; ar = q + ' ' + ing['ar']
    else:
        one, many = UNIT_EN[u]; en = q + ' ' + (one if v <= 1 else many) + ' ' + n; ar = q + ' ' + UNIT_AR[u] + ' ' + ing['ar']
    return en, ar, v / ing['q']
KT = {'Ful with eggs': 'egypt', 'Eggs with black bean tacos': 'mexican', 'Tuna pasta with broccoli': 'italian', 'Baked salmon with potato and veg': 'med', 'Salmon, potato and green beans': 'med', 'Salmon, potato and lots of veg': 'med', 'Lentil and tuna salad': 'med', 'Grilled chicken, rice and salad': 'gulf', 'Chicken, rice, chickpeas and salad': 'gulf', 'Chicken and rice with chickpeas and hummus': 'gulf', 'Chicken, pita, salad and hummus': 'levant', 'Eggs, feta and pita': 'turkish', 'Egg on toast with tomato': 'every', 'Oats with milk, eggs and banana': 'every'}
ART = {'Ful with eggs': 'k_egypt', 'Eggs with black bean tacos': 'k_mexican', 'Tuna pasta with broccoli': 'k_italian', 'Baked salmon with potato and veg': 'a_fish', 'Salmon, potato and green beans': 'a_fish', 'Salmon, potato and lots of veg': 'a_fish', 'Lentil and tuna salad': 'salad', 'Grilled chicken, rice and salad': 'salad', 'Chicken, rice, chickpeas and salad': 'k_gulf', 'Chicken and rice with chickpeas and hummus': 'k_gulf', 'Chicken, pita, salad and hummus': 'k_levant', 'Eggs, feta and pita': 'menemen', 'Egg on toast with tomato': 'menemen', 'Oats with milk, eggs and banana': 'k_every', 'Berries and almonds': 'yogurt', 'Veg sticks and almonds': 'a_veg', 'Veg sticks, a date and an apple': 'a_veg'}
def meal_opt(m, f, lvl):
    slot, ten, tar, icon, ings = m
    items, tr, k, p = [], {}, 0, 0
    for g in ings:
        en, ar, ff = item_text(g, f(g) if callable(f) else f); items.append({'text': en, 'name': en, 'qty': ''}); tr[en] = ar; tr.setdefault(g['en'], g['ar'])  # the food's own name, for the grocery list
        k += g['k'] * ff; p += g['p'] * ff
    tr[ten] = tar
    return {'title': ten, 'kt': KT.get(ten, 'every'), 'art': ART.get(ten, 'apple'), 'items': items, 'kcal': int(round(k)), 'protein': int(round(p)), 'icon': icon, 'from': 'hala-%d' % lvl}, tr
def recipe_of(o, ar, steps_en, steps_ar, mins, trx):
    rid = 'R-' + re.sub(r'[^a-z0-9]+', '-', o['title'].lower()).strip('-')
    m_en, m_ar = ' '.join(steps_en), ' '.join(steps_ar)
    trx[m_en] = m_ar
    return {'id': rid, 'name': o['title'], 'ar': ar, 'time': '%d min' % mins if mins else '2 min', 'ingredients': [i['text'] for i in o['items']], 'method': m_en, 'tip': ''}
LEVELS = [1200, 1400, 1600, 1800, 2000, 2200, 2400, 2600]
SLOTGRP = {'breakfast': 'breakfast', 'lunch': 'lunch', 'dinner': 'dinner', 'snack1': 'snack', 'snack2': 'snack'}
def build():
    from kitchen_lib import LIB, OWN, FRUIT_AR, NEW_FROM
    plans, tiers, trx = [], {}, {}
    lv = sorted(DAYS)
    base_of = lambda L: min(L, 2000)
    for L in LEVELS:
        B = base_of(L); grow = L / B
        own = DAYS[B]['meals']; days = []; recipes = {}; lib = {}
        order = [B] + [x for x in lv if x != B]
        for di, src in enumerate(order):
            meals = []
            for si, m in enumerate(DAYS[src]['meals']):
                want_k = sum(g['k'] for g in own[si][4]) * grow
                opts = []
                # this day's meal first, then the same meal from Hala's other days as swaps:
                # only where portions change by 20% or less, and the result stays within 10% of the calories (Hala's swap rule)
                for src2 in [src] + [x for x in order if x != src]:
                    mm = DAYS[src2]['meals'][si]; bk = sum(g['k'] for g in mm[4]); f = want_k / bk
                    if src2 != B and not (0.7 <= f <= 1.4): continue
                    o, tr = meal_opt(mm, f, L)
                    if abs(o['kcal'] - want_k) > want_k * 0.1 or any(x['title'] == o['title'] for x in opts): continue
                    if o['title'] in OWN:
                        se, sa, mins = OWN[o['title']]; r = recipes.get(o['title']) or recipe_of(o, mm[2], se, sa, mins, trx)
                        recipes.setdefault(o['title'], r); o['recipe'] = r['id']
                    trx.update(tr); opts.append(o)
                if not opts:
                    o, tr = meal_opt(own[si], grow, L); trx.update(tr); opts.append(o)
                # Hala's kitchen library: each dish sized to this meal's calories (George, Dec 18: kitchens must change the meals)
                grp = SLOTGRP[m[0]]
                if si not in lib:
                    lib[si] = []; seen = set()
                    for li, d in enumerate(LIB):
                        if not (d[0] == grp or (grp in ('lunch', 'dinner') and d[0] in ('lunch', 'dinner'))) or d[1] in seen: continue
                        seen.add(d[1]); bk = sum(g['k'] for g in d[5]); f0 = want_k / bk
                        if not (0.4 <= f0 <= 2.6): continue
                        # try a few nearby sizes so whole eggs and slices still land on this meal's calories
                        best = None
                        DISC = ('egg', '', 'slices', 'slice', 'nuts')
                        ck = sum(g['k'] for g in d[5] if g['u'] not in DISC)
                        for st in (0, .05, -.05, .1, -.1, .15, -.15, .2, -.2, .3, -.3):
                            fa = f0 * (1 + st)
                            # whole eggs, slices and pieces first, then grams and cups fill the rest of the calories
                            dk = sum(g['k'] * rq(g['q'] * fa, g['u'], g['q']) / g['q'] for g in d[5] if g['u'] in DISC)
                            fb = min(2.5, max(0.5, (want_k - dk) / ck)) if ck else fa
                            for f in (fa, (lambda fa, fb: lambda g: fa if g['u'] in DISC else fb)(fa, fb)):
                                o, tr = meal_opt((m[0], d[1], d[2], 'bowl', d[5]), f, L)
                                if best is None or abs(o['kcal'] - want_k) < abs(best[0]['kcal'] - want_k): best = (o, tr)
                        o, tr = best
                        if abs(o['kcal'] - want_k) > want_k * 0.1: continue
                        o['kt'] = d[3]; o['art'] = d[4]; o['from'] = 'new-unchecked' if li >= NEW_FROM else 'hala-lib'
                        steps = next((x for x in LIB if x[1] == d[1] and x[6]), None)
                        if steps:
                            r = recipes.get(d[1]) or recipe_of(o, d[2], steps[6], steps[7], steps[8], trx)
                            recipes.setdefault(d[1], r); o['recipe'] = r['id']
                        trx.update(tr); lib[si].append(o)
                meals.append({'slot': m[0], 'options': opts})
            days.append({'label': 'Day %d' % (di + 1), 'meals': meals})
        pid = 'hp%d' % L
        plans.append({'id': pid, 'name': '{:,} calories'.format(L), 'source': 'Hala, protein-first plans', 'target': L, 'estimated': False, 'builtin': True, 'tier': L, 'main': True, 'alts': {}, 'recipes': list(recipes.values()), 'flex': [], 'flexRules': [], 'swaps': [], 'notes': [], 'lib': [lib.get(i, []) for i in range(len(own))], 'tips': ['Protein mostly at lunch and dinner.', 'Half the plate is vegetables at lunch and dinner.', 'Lentils, chickpeas or beans at least 3 times a week.'], 'days': days})
        tiers[str(L)] = pid
    old = json.load(open(os.path.join(ROOT, 'data', 'plans.json'), encoding='utf-8'))
    import subprocess
    trp = json.loads(subprocess.run(['git', '-C', ROOT, 'show', '36640a8:data/plans.json'], capture_output=True, text=True).stdout)['tr']['trp']
    trx.update(FRUIT_AR)
    for t in ['Build your plate']: pass
    for pl in plans:
        for o in [o for day in pl['days'] for m in day['meals'] for o in m['options']] + [o for l in pl['lib'] for o in l]:
            for it in o['items']: it.pop('name', None); it.pop('qty', None)
    out = {'v': 10, 'compact': 1, 'created': '2026-12-18', 'plans': plans, 'tiers': tiers, 'fruit': old.get('fruit', []), 'tr': {'trx': trx, 'trp': trp}}
    json.dump(out, open(os.path.join(ROOT, 'data', 'plans.json'), 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    for i, L in enumerate(LEVELS):
        d0 = plans[i]['days'][0]['meals']
        print(L, sum(m['options'][0]['kcal'] for m in d0), 'kcal', 'lib', [len(x) for x in plans[i]['lib']], 'recipes', len(plans[i]['recipes']))
if __name__ == '__main__': build()
