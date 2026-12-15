"""Lebanese meal library for Shawki (v3).

Adds Lebanese breakfasts, lunches, dinners and snacks to every built-in plan as
extra swap options ("alts"), sized to each plan's own meal sizes.

Calories per portion use standard reference values (USDA FoodData Central,
SR Legacy / FNDDS) for each ingredient. Team record: everything this script
adds carries "from": "lb" in plans.json; Imane's original meals are untouched.
Run:  python3 tools/lebanese_lib.py
"""
import json, statistics, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PLANS = ROOT / 'data' / 'plans.json'

# kcal per unit (USDA FDC reference values, rounded)
K = {
    'bread_q': 40,       # 1/4 medium whole-wheat Arabic bread (15 g), 266 kcal/100 g
    'oil_tsp': 40,       # olive oil, 1 tsp (4.5 g)
    'tahini_tbsp': 89,   # tahini, 1 tbsp (15 g)
    'hummus_tbsp': 25,   # hummus, 1 tbsp (15 g), 166 kcal/100 g
    'labneh_tbsp': 20,   # light labneh, 1 tbsp (20 g), ~100 kcal/100 g
    'foul_qcup': 47,     # cooked fava beans, 1/4 cup (43 g), 110 kcal/100 g
    'egg': 72,           # 1 large egg
    'halloumi_10g': 23,  # light halloumi, 10 g (~230 kcal/100 g)
    'zaatar_tbsp': 16,   # za'atar mix, 1 tbsp (6 g)
    'veg_cup': 25,       # 1 cup tomato and cucumber
    'chicken_10g': 16.5, # grilled chicken breast, cooked, 10 g (165 kcal/100 g)
    'kafta_10g': 21.7,   # 90% lean minced beef, cooked, 10 g (217 kcal/100 g)
    'beef_10g': 21.7,
    'fish_10g': 13,      # white fish (sea bream), baked, 10 g (~130 kcal/100 g)
    'bulgur_qcup': 38,   # cooked burghul, 1/4 cup (45 g)
    'rice_qcup': 51,     # cooked rice, 1/4 cup (40 g)
    'lentil_qcup': 57,   # cooked lentils, 1/4 cup (50 g)
    'chickpea_qcup': 67, # cooked chickpeas, 1/4 cup (41 g)
    'moghrabieh_qcup': 48, # cooked pearl couscous, 1/4 cup (40 g)
    'potato_50g': 44,    # potato, boiled or baked, 50 g (87 kcal/100 g)
    'greenbeans_cup': 44,
    'eggplant_cup': 35,
    'spinach_cup': 41,   # cooked spinach
    'dandelion_cup': 35, # cooked dandelion greens (hindbeh)
    'tomsauce_hcup': 30, # tomato sauce, 1/2 cup
    'onion_qcup': 16,
    'yogurt_qcup': 38,   # low-fat yogurt or laban, 1/4 cup (61 g), 63 kcal/100 g
    'ayran_cup': 90,     # laban ayran, 1 cup (240 ml)
    'olives5': 25,       # 5 green olives
    'shanklish_10g': 25, # shanklish, 10 g (~250 kcal/100 g)
    'date_small': 20,    # 1 small date (7 g)
    'walnut_half': 13,
    'lupini_qcup': 50,   # cooked termous, 1/4 cup (42 g)
    'pomegranate_qcup': 36,
    'qudameh_10g': 37,   # roasted chickpeas (qudameh), 10 g
    'cucumber': 12,      # 1 cucumber (100 g)
    'fattoush_cup': 25,  # fattoush vegetables, 1 cup (no bread, no oil)
    'tabbouleh_cup': 60, # tabbouleh (parsley, tomato, 2 tbsp burghul), 1 cup, no oil
    'sumac': 0, 'herbs': 0, 'lemon': 0, 'garlic': 0, 'spices': 0,
}

def q(n):
    """Pretty amount: 0.25 steps as fractions."""
    whole, frac = int(n), round(n - int(n), 2)
    f = {0: '', 0.25: '¼', 0.5: '½', 0.75: '¾'}.get(frac, '')
    return (str(whole) if whole else '') + f or '0'

# Each component: (name, unit_key, base_amount, fmt, flex=(min, max, step) or None)
# fmt builds the qty text from the amount.
def cup(a): return q(a / 4) + (' cups' if a / 4 > 1 else ' cup')
def grams(a): return str(int(a * 10)) + ' g'
def tsp(a): return q(a) + ' tsp'
def tbsp(a): return q(a) + ' tbsp'
def bread(a): return str(int(a * 15)) + ' g (' + q(a / 4) + (' small loaves)' if a / 4 > 1 else ' small loaf)')
PLURAL = {'egg': 'eggs', 'cucumber': 'cucumbers', 'small date': 'small dates', 'walnut half': 'walnut halves'}
def cnt(word):
    one = {v: k for k, v in PLURAL.items()}.get(word, word)
    return lambda a: q(a) + ' ' + (one if a <= 1 else PLURAL.get(one, one))
def plain(text):
    return lambda a: text

DISHES = {
 'breakfast': [
  ('lb-foul', 'Foul moudammas bowl', '5 min', [
     ('Fava beans (foul), cooked', 'foul_qcup', 2, cup, (1, 6, 1)),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Lemon, garlic and cumin', 'lemon', 1, plain('to taste'), None),
     ('Tomato and cucumber', 'veg_cup', 1, plain('1 cup'), None),
     ('Mint and parsley', 'herbs', 1, plain('a handful'), None),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (1, 10, 1)),
   ], 'Warm the foul with a splash of water. Crush half of it, then add lemon, garlic and cumin. Pour the olive oil on top and eat with the vegetables and bread.', 'Rinse canned foul well to cut the salt.'),
  ('lb-labneh', 'Labneh and za’atar plate', '3 min', [
     ('Light labneh', 'labneh_tbsp', 3, tbsp, (2, 10, 1)),
     ('Za’atar', 'zaatar_tbsp', 1, tbsp, None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Tomato and cucumber', 'veg_cup', 1, plain('1 cup'), None),
     ('Mint', 'herbs', 1, plain('a few leaves'), None),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (1, 10, 1)),
   ], 'Spread the labneh on a plate, drizzle the olive oil and sprinkle the za’atar. Serve with the vegetables, mint and bread.', 'Dip the bread in the za’atar instead of pouring more oil.'),
  ('lb-bayd', 'Eggs with tomato (bayd w banadoura)', '10 min', [
     ('Eggs', 'egg', 2, cnt('eggs'), (1, 4, 1)),
     ('Tomato, chopped', 'veg_cup', 1, plain('1 cup'), None),
     ('Onion, chopped', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 10, 1)),
   ], 'Soften the onion in the olive oil, add the tomato and cook for 3 minutes. Crack in the eggs and stir gently until just set. Season with salt, pepper and a pinch of sumac.', 'A non-stick pan lets you keep the oil to one teaspoon.'),
  ('lb-halloumi', 'Grilled halloumi breakfast', '8 min', [
     ('Light halloumi, grilled', 'halloumi_10g', 5, grams, (3, 10, 1)),
     ('Tomato and cucumber', 'veg_cup', 1, plain('1 cup'), None),
     ('Olives', 'olives5', 1, plain('5 olives'), None),
     ('Mint', 'herbs', 1, plain('a few leaves'), None),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (1, 10, 1)),
   ], 'Grill the halloumi slices in a dry pan for 1 to 2 minutes on each side. Serve with the vegetables, olives, mint and bread.', 'Soak the halloumi in water for 10 minutes to make it less salty.'),
  ('lb-fatteh', 'Light fatteh hummus', '10 min', [
     ('Chickpeas, cooked', 'chickpea_qcup', 2, cup, (1, 4, 1)),
     ('Plain low-fat yogurt', 'yogurt_qcup', 2, cup, None),
     ('Tahini', 'tahini_tbsp', 0.5, plain('½ tbsp'), None),
     ('Garlic and lemon', 'garlic', 1, plain('to taste'), None),
     ('Whole-wheat Arabic bread, toasted', 'bread_q', 1, bread, (1, 6, 1)),
   ], 'Break the toasted bread into a bowl. Add the warm chickpeas. Mix the yogurt with the tahini, garlic and lemon, pour it on top and finish with cumin and paprika.', 'Toast the bread in the oven instead of frying it.'),
 ],
 'lunch': [
  ('lb-taouk', 'Shish taouk plate with fattoush', '25 min', [
     ('Chicken breast (taouk), grilled', 'chicken_10g', 10, grams, (8, 26, 1)),
     ('Fattoush salad', 'fattoush_cup', 2, plain('2 cups'), None),
     ('Olive oil in dressing', 'oil_tsp', 1, tsp, None),
     ('Hummus', 'hummus_tbsp', 2, tbsp, (1, 6, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 10, 1)),
   ], 'Marinate the chicken cubes in yogurt, lemon, garlic and paprika, then grill or bake at 220 °C for 15 minutes. Toss the fattoush with sumac, lemon and the olive oil.', 'Bake the bread pieces for the fattoush instead of frying them.'),
  ('lb-loubieh', 'Loubieh bi zeit with laban', '30 min', [
     ('Green beans', 'greenbeans_cup', 2, plain('2 cups'), None),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Onion and garlic', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, None),
     ('Plain low-fat yogurt (laban)', 'yogurt_qcup', 2, cup, (2, 6, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 2, bread, (1, 10, 1)),
   ], 'Soften the onion and garlic in the olive oil, add the beans and stir for 5 minutes. Add the tomato sauce and a little water, then simmer for 20 minutes until soft. Eat warm or at room temperature.', 'Make a big pot: it tastes even better the next day.'),
  ('lb-samkeh', 'Samkeh harra (spicy baked fish)', '30 min', [
     ('White fish fillet, baked', 'fish_10g', 15, grams, (10, 30, 1)),
     ('Tahini', 'tahini_tbsp', 1, tbsp, None),
     ('Tomato, pepper and onion', 'veg_cup', 1, plain('1 cup'), None),
     ('Coriander, garlic and chilli', 'herbs', 1, plain('to taste'), None),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 10, 1)),
   ], 'Bake the fish at 200 °C for 15 minutes. Mix the tahini with lemon and water into a sauce, warm it with the vegetables, coriander, garlic and chilli, and pour it over the fish.', 'Any white fish works: sea bream, hammour or sole.'),
  ('lb-adas', 'Shorbet adas with fattoush', '35 min', [
     ('Red lentils, cooked', 'lentil_qcup', 4, cup, (3, 10, 1)),
     ('Onion and carrot', 'onion_qcup', 2, plain('½ cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Fattoush salad', 'fattoush_cup', 2, plain('2 cups'), None),
     ('Lemon and cumin', 'lemon', 1, plain('to taste'), None),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 10, 1)),
   ], 'Soften the onion and carrot in the olive oil, add the lentils, cumin and water, and simmer for 25 minutes. Blend until smooth and serve with lemon and the fattoush.', 'Keep a few portions in the freezer for busy days.'),
  ('lb-moghrabieh', 'Light moghrabieh with chicken', '40 min', [
     ('Chicken breast, cooked', 'chicken_10g', 10, grams, (8, 24, 1)),
     ('Moghrabieh (pearl couscous), cooked', 'moghrabieh_qcup', 2, cup, (1, 10, 1)),
     ('Chickpeas, cooked', 'chickpea_qcup', 1, cup, None),
     ('Baby onions', 'onion_qcup', 2, plain('½ cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
   ], 'Simmer the chicken with cinnamon, caraway and a bay leaf. Cook the moghrabieh in some of the broth, then stir in the chickpeas and the onions softened in the olive oil.', 'Skim the fat off the broth before you use it.'),
  ('lb-kafta', 'Kafta bil saynieh (light)', '45 min', [
     ('Lean kafta (minced beef with parsley and onion)', 'kafta_10g', 10, grams, (8, 22, 1)),
     ('Potato, sliced', 'potato_50g', 2, lambda a: str(int(a * 50)) + ' g', (1, 10, 1)),
     ('Tomato, sliced', 'veg_cup', 1, plain('1 cup'), None),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Salad with lemon', 'veg_cup', 1, plain('2 cups'), None),
   ], 'Press the kafta into a tray, cover with potato and tomato slices, pour over the tomato sauce and bake at 200 °C for 35 minutes.', 'Bake the potatoes instead of frying them first.'),
  ('lb-sheikh', 'Sheikh el mehshi (light)', '50 min', [
     ('Eggplant, baked', 'eggplant_cup', 2, plain('2 cups'), None),
     ('Lean minced beef', 'beef_10g', 8, grams, (6, 20, 1)),
     ('Onion and seven spices', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 10, 1)),
   ], 'Bake the eggplants whole until soft, split them and fill with the beef cooked with onion and seven spices. Pour the tomato sauce over and bake for 15 minutes. Serve with the rice.', 'Baking instead of frying the eggplant saves about 200 calories.'),
  ('lb-sbanekh', 'Yakhnet sbanekh (spinach stew)', '35 min', [
     ('Spinach', 'spinach_cup', 2, plain('2 cups cooked'), None),
     ('Lean beef cubes', 'beef_10g', 8, grams, (6, 20, 1)),
     ('Onion and coriander', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 10, 1)),
   ], 'Brown the beef and onion in the olive oil, add water and simmer for 20 minutes. Add the spinach and coriander, cook for 5 more minutes and finish with lemon.', 'Frozen spinach works just as well.'),
 ],
 'dinner': [
  ('lb-tabbouleh', 'Tabbouleh with grilled halloumi', '15 min', [
     ('Tabbouleh (with burghul)', 'tabbouleh_cup', 2, plain('2 cups'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Light halloumi, grilled', 'halloumi_10g', 5, grams, (3, 10, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 6, 1)),
   ], 'Chop the parsley, mint, tomato and onion finely, then mix with the soaked burghul, lemon and the olive oil. Grill the halloumi in a dry pan and serve on the side.', 'Use lettuce leaves to scoop the tabbouleh.'),
  ('lb-fattoush-chicken', 'Fattoush with grilled chicken', '15 min', [
     ('Fattoush salad', 'fattoush_cup', 3, plain('3 cups'), None),
     ('Olive oil in dressing', 'oil_tsp', 1, tsp, None),
     ('Chicken breast, grilled', 'chicken_10g', 10, grams, (6, 22, 1)),
     ('Whole-wheat Arabic bread, baked', 'bread_q', 1, bread, (0, 6, 1)),
   ], 'Toss the vegetables with sumac, lemon, pomegranate molasses and the olive oil. Top with sliced grilled chicken and the baked bread pieces.', 'Add the bread just before eating so it stays crunchy.'),
  ('lb-shanklish', 'Shanklish salad', '10 min', [
     ('Shanklish', 'shanklish_10g', 4, grams, (3, 10, 1)),
     ('Tomato, onion and parsley', 'veg_cup', 2, plain('2 cups'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Eggs, boiled', 'egg', 1, cnt('egg'), (0, 2, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 6, 1)),
   ], 'Crumble the shanklish over the chopped tomato, onion and parsley, then drizzle with the olive oil. Serve with the egg and bread.', 'Shanklish is salty: drink an extra glass of water.'),
  ('lb-hindbeh', 'Hindbeh bi zeit with labneh', '25 min', [
     ('Dandelion greens (hindbeh), cooked', 'dandelion_cup', 2, plain('2 cups'), None),
     ('Onion, caramelised', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, None),
     ('Light labneh', 'labneh_tbsp', 3, tbsp, (2, 10, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 10, 1)),
   ], 'Boil the greens for 5 minutes, squeeze out the water and chop. Brown the onion slowly in the olive oil, mix half into the greens and scatter the rest on top. Serve with lemon, labneh and bread.', 'Spinach or chard work if you can’t find hindbeh.'),
  ('lb-khiyar', 'Laban bi khiyar with eggs', '8 min', [
     ('Plain low-fat yogurt', 'yogurt_qcup', 4, cup, (3, 10, 1)),
     ('Cucumber', 'cucumber', 1, cnt('cucumber'), None),
     ('Garlic and dried mint', 'garlic', 1, plain('to taste'), None),
     ('Eggs, boiled', 'egg', 2, cnt('eggs'), (1, 4, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 6, 1)),
   ], 'Grate or dice the cucumber and stir it into the yogurt with crushed garlic, dried mint and salt. Serve cold with the eggs and bread.', 'Great on hot summer nights.'),
  ('lb-batata', 'Baked batata harra with eggs', '30 min', [
     ('Potato, cubed and baked', 'potato_50g', 3, lambda a: str(int(a * 50)) + ' g', (2, 10, 1)),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Coriander, garlic and chilli', 'herbs', 1, plain('to taste'), None),
     ('Eggs', 'egg', 2, cnt('eggs'), (1, 4, 1)),
     ('Salad with lemon', 'veg_cup', 1, plain('2 cups'), None),
   ], 'Toss the potato cubes with the olive oil and bake at 220 °C for 25 minutes. Stir in coriander, garlic and chilli. Serve with eggs cooked the way you like and the salad.', 'Baking instead of deep-frying cuts most of the fat.'),
 ],
 'snack': [
  ('lb-dates', 'Dates + Walnuts', '1 min', [
     ('Dates', 'date_small', 2, cnt('small dates'), (1, 6, 1)),
     ('Walnuts', 'walnut_half', 2, cnt('walnut halves'), (1, 10, 1)),
   ], None, None),
  ('lb-termous', 'Termous with lemon', '1 min', [
     ('Termous (lupini), cooked', 'lupini_qcup', 2, cup, (1, 6, 1)),
     ('Lemon and cumin', 'lemon', 1, plain('to taste'), None),
   ], None, None),
  ('lb-ayran', 'Ayran + Cucumber', '2 min', [
     ('Laban ayran (yogurt drink)', 'ayran_cup', 1, plain('1 cup'), None),
     ('Cucumber', 'cucumber', 1, cnt('cucumber'), (1, 2, 1)),
     ('Walnuts', 'walnut_half', 0, cnt('walnut halves'), (0, 6, 1)),
   ], None, None),
  ('lb-pom', 'Yogurt with pomegranate', '2 min', [
     ('Plain low-fat yogurt', 'yogurt_qcup', 2, cup, (2, 6, 1)),
     ('Pomegranate seeds', 'pomegranate_qcup', 1, cup, (1, 2, 1)),
   ], None, None),
  ('lb-qudameh', 'Qudameh (roasted chickpeas)', '1 min', [
     ('Roasted chickpeas (qudameh)', 'qudameh_10g', 3, grams, (2, 6, 1)),
     ('Cucumber', 'cucumber', 1, cnt('cucumber'), None),
   ], None, None),
  ('lb-labcuc', 'Labneh, cucumber and za’atar', '2 min', [
     ('Light labneh', 'labneh_tbsp', 2, tbsp, (2, 5, 1)),
     ('Cucumber', 'cucumber', 1, cnt('cucumber'), None),
     ('Za’atar', 'zaatar_tbsp', 1, tbsp, (0, 1, 1)),
   ], None, None),
 ],
}

def build(dish, target):
    rid, title, time_, comps, method, tip = dish
    amts = [c[2] for c in comps]
    kc = lambda: sum(K[c[1]] * a for c, a in zip(comps, amts))
    # first scale every flexible part by the same factor, so the plate keeps its balance
    fixed = sum(K[c[1]] * c[2] for c in comps if not c[4])
    flexk = sum(K[c[1]] * c[2] for c in comps if c[4])
    if flexk:
        fac = max(0.3, (target - fixed) / flexk)
        for i, c in enumerate(comps):
            if c[4]:
                lo, hi, st = c[4]
                amts[i] = min(hi, max(lo, round(c[2] * fac / st) * st))
    # adjust flexible parts one step at a time towards the target, in order
    for _ in range(200):
        diff = target - kc()
        moves = []
        for i, c in enumerate(comps):
            if not c[4]: continue
            lo, hi, st = c[4]
            if diff > 0 and amts[i] + st <= hi: moves.append((abs(diff - K[c[1]] * st), i, st))
            if diff < 0 and amts[i] - st >= lo: moves.append((abs(diff + K[c[1]] * st), i, -st))
        if not moves: break
        best = min(moves)
        if best[0] >= abs(diff): break
        amts[best[1]] += best[2]
    items = []
    for c, a in zip(comps, amts):
        if a <= 0: continue
        qty = c[3](a)
        items.append({'text': c[0] + ': ' + qty, 'name': c[0], 'qty': qty})
    return {'title': title, 'recipe': 'R-' + rid, 'items': items, 'kcal': int(round(kc() / 5) * 5), 'from': 'lb'}, abs(target - kc())

def recipe(dish, opt):
    rid, title, time_, comps, method, tip = dish
    return {'id': 'R-' + rid, 'name': title, 'time': time_, 'ingredients': [i['text'].replace(': ', ', ', 1) for i in opt['items']], 'method': method or '', 'tip': tip or ''}

def main():
    d = json.loads(PLANS.read_text(encoding='utf-8'))
    report = []
    for p in d['plans']:
        # drop an earlier run
        p['alts'] = {s: [o for o in v if o.get('from') != 'lb'] for s, v in (p.get('alts') or {}).items()}
        p['recipes'] = [r for r in p['recipes'] if not str(r.get('id', '')).startswith('R-lb-')]
        sizes = {}
        for day in p['days']:
            for m in day['meals']:
                for o in m['options']:
                    if o.get('kcal'): sizes.setdefault(m['slot'], []).append(o['kcal'])
        med = {s: statistics.median(v) for s, v in sizes.items()}
        for slot, grp in (('breakfast', 'breakfast'), ('lunch', 'lunch'), ('dinner', 'dinner'), ('snack1', 'snack'), ('snack2', 'snack')):
            if slot not in med: continue
            for dish in DISHES[grp]:
                opt, off = build(dish, med[slot])
                if off > 50: continue  # can't size it well for this plan
                p['alts'].setdefault(slot, []).append(opt)
                if not any(r['id'] == opt['recipe'] for r in p['recipes']) and dish[4]:
                    p['recipes'].append(recipe(dish, opt))
                if not dish[4]: opt.pop('recipe')
                report.append((p['id'], slot, opt['title'], opt['kcal'], med[slot]))
    d['v'] = max(d.get('v', 1), 4)
    PLANS.write_text(json.dumps(d, ensure_ascii=False), encoding='utf-8')
    for r in report: print(*r)
    print(len(report), 'options added')

if __name__ == '__main__':
    main()
