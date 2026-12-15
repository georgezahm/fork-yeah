"""Lebanese meal library for Shawki (v3).

Adds Lebanese breakfasts, lunches, dinners and snacks to every built-in plan as
extra swap options ("alts"), sized to each plan's own meal sizes.

Calories per portion use standard reference values (USDA FoodData Central,
SR Legacy / FNDDS) for each ingredient. Team record: everything this script
adds carries "from": "lb" in plans.json; Imane's original meals are untouched.
Run:  python3 tools/lebanese_lib.py
"""
import json, os, statistics, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
PLANS = ROOT / 'data' / 'plans.json'

# kcal per unit (USDA FDC reference values, rounded)
K = {
    'bread_q': 40,       # 1/4 medium whole-wheat Arabic bread (15 g), 266 kcal/100 g
    'oil_tsp': 40,       # olive oil, 1 tsp (4.5 g)
    'tahini_tbsp': 89,   # tahini, 1 tbsp (15 g)
    'hummus_tbsp': 35,   # hummus with tahini, 1 tbsp (~15 g); 2 tbsp ≈ 70 (Hala's table)
    'labneh_tbsp': 20,   # light labneh, 1 tbsp (20 g), ~100 kcal/100 g
    'foul_qcup': 47,     # cooked fava beans, 1/4 cup (43 g), 110 kcal/100 g
    'egg': 72,           # 1 large egg
    'halloumi_10g': 23,  # light halloumi, 10 g (~230 kcal/100 g)
    'zaatar_tbsp': 20,   # za'atar mix with sesame, 1 tbsp (brand labels ~20)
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
    'salad_2cup': 50,    # 2 cups mixed salad with lemon
    'lamb_10g': 19.1,    # lean lamb, cooked, 10 g (191 kcal/100 g)
    'hammour_10g': 11.8, # grouper (hammour), cooked, 10 g (118 kcal/100 g)
    'wheat_qcup': 38,    # cooked cracked or crushed wheat, 1/4 cup (151 per cup)
    'milk_qcup': 25.5,   # low-fat milk, 1/4 cup
    'ghee_tsp': 41,      # ghee, 1 tsp
    'vermicelli_qcup': 55, # cooked vermicelli, 1/4 cup
    'sugar_tsp': 16,
    'molokhia_hcup': 16, # cooked molokhia, 1/2 cup
    'couscous_qcup': 44, # cooked couscous, 1/4 cup
    'carrot_hcup': 20,   # cooked carrot and courgette, 1/2 cup
    'pasta_qcup': 55,    # cooked pasta, 1/4 cup
    'crispyonion_tbsp': 30,
    'cauli_cup': 29,     # baked cauliflower, 1 cup
    'tomonion_hcup': 30, # cooked tomato and onion, 1/2 cup
    'daqqus_qcup': 15,   # daqqus tomato sauce, 1/4 cup
    'labandrink_cup': 98, # low-fat laban drink, 1 cup (Gulf)
    'pasta_hcup': 110,   # cooked pasta, 1/2 cup (221 per cup)
    'tuna_10g': 11.6,    # tuna in water, 10 g (99 per 85 g)
    'parmesan_tbsp': 21,
    'salmon_10g': 20.6,  # salmon, cooked, 10 g (206 per 100 g)
    'tofu_10g': 14.4,    # firm tofu, 10 g
    'broccoli_cup': 55,  # broccoli and peppers, cooked, 1 cup
    'soy_tbsp': 9,
    'blackbeans_qcup': 57, # black beans, cooked, 1/4 cup
    'kidney_qcup': 56,   # kidney beans, cooked, 1/4 cup
    'tortilla': 57,      # 1 medium corn tortilla
    'salsa_qcup': 20,
    'avocado_8th': 40,   # 1/8 avocado
    'feta_10g': 26.3,    # feta, 10 g
    'plantain_qtr': 52,  # boiled plantain, 1/4
    'oats_10g': 39,      # oats, dry, 10 g
    'milk_cup': 102,     # low-fat milk, 1 cup
    'banana_half': 53,
    'greekyog_170': 100, # plain non-fat Greek yogurt, 170 g
    'blueberry_hcup': 42,
    'almond': 6.9,       # 1 almond
    'honey_tsp': 21,
    'wwbread_slice': 81, # whole-wheat bread, 1 slice
    'lettuce_cup': 8,
    'tomato': 22,        # 1 medium tomato
    'corn_qcup': 39,
    'redlentil_qcup': 57, # cooked red lentils, 1/4 cup
    'potato_50g_b': 44,
    'cherrytom_hcup': 13,
    'cucumber_small': 6,
    'yogmarinade': 19,   # 2 tbsp yogurt marinade
    'eggwhite': 17,
    'potato_50': 44,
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
  ('lb-manoushe', 'Mini manoushe za’atar', '8 min', [
     ('Whole-wheat Arabic bread', 'bread_q', 4, bread, (3, 8, 1)),
     ('Za’atar', 'zaatar_tbsp', 1, tbsp, None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Tomato and cucumber', 'veg_cup', 1, plain('1 cup'), None),
     ('Light labneh', 'labneh_tbsp', 2, tbsp, (1, 6, 1)),
   ], 'Mix the za’atar with the olive oil and spread it thinly over the bread. Warm it in a hot pan or the oven for 3 to 4 minutes until crisp at the edges. Serve with the labneh, tomato and cucumber.', 'A thin layer of za’atar paste goes a long way: brush it on rather than pouring.'),
  ('ar-balaleet', 'Balaleet', '15 min', [
     ('Vermicelli, cooked', 'vermicelli_qcup', 2, cup, (1, 4, 1)),
     ('Egg, as a thin omelette', 'egg', 1, cnt('egg'), (1, 3, 1)),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Sugar', 'sugar_tsp', 1, tsp, (0, 1, 1)),
     ('Saffron and cardamom', 'spices', 1, plain('a pinch'), None),
   ], 'Boil the vermicelli, drain it and toss it with the oil, sugar, saffron and cardamom. Cook the egg as a thin omelette and lay it on top.', 'Cardamom and saffron bring the sweetness, so the sugar can stay small.'),
  ('ar-shakshuka', 'Shakshuka', '15 min', [
     ('Eggs', 'egg', 2, cnt('eggs'), (1, 4, 1)),
     ('Tomato, pepper and onion, cooked', 'veg_cup', 2, plain('1 cup'), None),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Cumin and paprika', 'spices', 1, plain('to taste'), None),
     ('Whole-wheat bread', 'bread_q', 2, bread, (0, 6, 1)),
   ], 'Soften the onion and pepper in the oil, add the tomato and spices and simmer for 5 minutes. Make small wells, crack in the eggs, cover and cook until set.', 'Use more pepper and tomato for a bigger pan without more calories.'),
 ],
 'lunch': [
  ('lb-taouk', 'Shish taouk plate with fattoush', '25 min', [
     ('Chicken breast (taouk), grilled', 'chicken_10g', 10, grams, (8, 26, 1)),
     ('Fattoush salad', 'fattoush_cup', 2, plain('2 cups'), None),
     ('Olive oil in dressing', 'oil_tsp', 1, tsp, None),
     ('Hummus', 'hummus_tbsp', 2, tbsp, (1, 6, 1)),
     ('Whole-wheat Arabic bread', 'bread_q', 1, bread, (0, 10, 1)),
   ], 'Marinate the chicken cubes in yogurt, lemon, garlic and paprika, then grill or bake at 220 °C for 15 minutes. Toss the fattoush with sumac, lemon and the olive oil.', 'Bake the bread pieces for the fattoush instead of frying them.'),
  ('lb-loubieh', 'Loubieh bi zeit with yogurt', '30 min', [
     ('Green beans', 'greenbeans_cup', 2, plain('2 cups'), None),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Onion and garlic', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, None),
     ('Plain low-fat yogurt', 'yogurt_qcup', 2, cup, (2, 6, 1)),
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
  ('ar-kabsa', 'Chicken kabsa', '45 min', [
     ('Rice, cooked', 'rice_qcup', 3, cup, (1, 5, 1)),
     ('Skinless chicken breast', 'chicken_10g', 13, grams, (8, 20, 1)),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Tomato and onion', 'tomonion_hcup', 1, plain('½ cup'), None),
     ('Daqqus tomato sauce', 'daqqus_qcup', 1, plain('¼ cup'), None),
     ('Kabsa spices, dried lime', 'spices', 1, plain('to taste'), None),
     ('Salad with lemon', 'salad_2cup', 1, plain('2 cups'), None),
   ], 'Brown the onion in the oil, add the chicken, tomato and kabsa spices with a dried lime and cover with water. Cook for 20 minutes, add the rice and cook until tender. Serve with daqqus and salad.', 'Keep the rice to the cup in the plan: a shared platter is much bigger.'),
  ('ar-machboos', 'Lamb machboos', '60 min', [
     ('Lean lamb', 'lamb_10g', 10, grams, (6, 16, 1)),
     ('Rice, cooked', 'rice_qcup', 3, cup, (1, 5, 1)),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Tomato and onion', 'tomonion_hcup', 1, plain('½ cup'), None),
     ('Baharat and dried lime', 'spices', 1, plain('to taste'), None),
     ('Salad with lemon', 'salad_2cup', 1, plain('2 cups'), None),
   ], 'Brown the lamb and onion in the oil, add the tomato, baharat and dried lime and simmer in water until tender. Cook the rice in the broth and serve with salad.', 'Trim the fat off the lamb before cooking.'),
  ('ar-hammour', 'Grilled hammour with rice', '25 min', [
     ('Hammour fillet, grilled', 'hammour_10g', 18, grams, (10, 26, 1)),
     ('Rice, cooked', 'rice_qcup', 3, cup, (1, 5, 1)),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Lemon, garlic and cumin', 'lemon', 1, plain('to taste'), None),
     ('Salad with lemon', 'salad_2cup', 1, plain('2 cups'), None),
   ], 'Rub the fish with lemon, garlic, cumin and the oil. Grill or bake at 200 °C for 12 to 15 minutes. Serve with the rice and salad.', 'Any white fish works: sea bream or hamour.'),
  ('ar-saleeg', 'Saleeg', '45 min', [
     ('Rice cooked in broth', 'rice_qcup', 3, cup, (1, 5, 1)),
     ('Low-fat milk', 'milk_qcup', 2, plain('½ cup'), None),
     ('Skinless chicken breast', 'chicken_10g', 12, grams, (8, 18, 1)),
     ('Ghee', 'ghee_tsp', 1, tsp, None),
   ], 'Boil the chicken with cardamom and bay leaf. Cook the rice in that broth, then stir in the milk until creamy. Top with the chicken and the ghee.', 'Brown the chicken in the oven instead of in ghee.'),
  ('ar-maqluba', 'Maqluba', '60 min', [
     ('Rice, cooked', 'rice_qcup', 3, cup, (1, 5, 1)),
     ('Skinless chicken breast', 'chicken_10g', 10, grams, (6, 16, 1)),
     ('Eggplant, baked', 'eggplant_cup', 1, plain('1 cup'), None),
     ('Cauliflower, baked', 'cauli_cup', 1, plain('1 cup'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, None),
     ('Plain low-fat yogurt', 'yogurt_qcup', 1, cup, None),
   ], 'Bake the eggplant and cauliflower with the oil instead of frying. Layer the chicken, vegetables and rice in a pot with the spices and broth, cook until done and flip onto a plate. Serve with yogurt.', 'Baking the vegetables saves a lot of oil.'),
  ('ar-musakhan', 'Light musakhan', '35 min', [
     ('Whole-wheat Arabic bread', 'bread_q', 3, bread, (1, 6, 1)),
     ('Skinless chicken breast', 'chicken_10g', 10, grams, (6, 16, 1)),
     ('Onion, sliced', 'onion_qcup', 2, plain('½ cup'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, None),
     ('Sumac', 'sumac', 1, plain('1 tbsp'), None),
     ('Salad with lemon', 'salad_2cup', 1, plain('2 cups'), None),
   ], 'Cook the onion slowly in the oil with the sumac. Bake the chicken with sumac and spices. Spread the onion on the bread, add the chicken and warm in the oven for 5 minutes.', 'A good sprinkle of sumac gives the flavour without extra oil.'),
  ('ar-koshari', 'Light koshari', '40 min', [
     ('Lentils, cooked', 'lentil_qcup', 2, cup, (1, 4, 1)),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 4, 1)),
     ('Pasta, cooked', 'pasta_qcup', 1, cup, (0, 2, 1)),
     ('Chickpeas, cooked', 'chickpea_qcup', 1, cup, None),
     ('Tomato sauce with garlic and vinegar', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Crispy onion', 'crispyonion_tbsp', 1, tbsp, None),
     ('Salad with lemon', 'salad_2cup', 1, plain('2 cups'), None),
   ], 'Mix the lentils, rice, pasta and chickpeas in a bowl. Pour the hot tomato sauce on top and finish with the crispy onion. Serve with salad.', 'Bake the onion until crisp instead of frying it.'),
  ('ar-molokhia', 'Molokhia with chicken', '40 min', [
     ('Molokhia, cooked', 'molokhia_hcup', 3, plain('1½ cups'), None),
     ('Skinless chicken breast', 'chicken_10g', 12, grams, (8, 18, 1)),
     ('Rice, cooked', 'rice_qcup', 3, cup, (1, 5, 1)),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Garlic and coriander', 'garlic', 1, plain('to taste'), None),
   ], 'Simmer the molokhia in chicken broth. Fry the garlic and coriander in the oil and stir it in. Serve with the chicken and rice.', 'Use the broth from boiling the chicken: lots of flavour, no extra fat.'),
  ('ar-couscous', 'Couscous with chicken and vegetables', '35 min', [
     ('Couscous, cooked', 'couscous_qcup', 4, cup, (2, 6, 1)),
     ('Skinless chicken breast', 'chicken_10g', 10, grams, (6, 16, 1)),
     ('Carrot and courgette, cooked', 'carrot_hcup', 3, plain('1½ cups'), None),
     ('Chickpeas, cooked', 'chickpea_qcup', 1, cup, None),
     ('Oil', 'oil_tsp', 1, tsp, None),
   ], 'Simmer the chicken, vegetables and chickpeas in a spiced broth. Pour some hot broth over the couscous, cover for 5 minutes and fluff it. Serve together.', 'Fill half the plate with the vegetables.'),
  ('lb-mujaddara', 'Mujaddara bowl with salad', '40 min', [
     ('Brown lentils, cooked', 'lentil_qcup', 4, cup, (3, 8, 1)),
     ('Bulgur, cooked', 'bulgur_qcup', 2, cup, (1, 4, 1)),
     ('Caramelised onion', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, None),
     ('Salad with lemon', 'fattoush_cup', 2, plain('2 cups'), None),
     ('Plain low-fat yogurt', 'yogurt_qcup', 1, cup, (1, 4, 1)),
   ], 'Slice the onion thinly and cook it slowly in the olive oil until deep golden. Simmer the lentils for 15 minutes, add the bulgur, cumin and water, and cook covered until soft. Top with the onion and serve with the salad and yogurt.', 'Cook the onion slowly in a little oil and a splash of water: it browns without needing more oil.'),
 ],
 'dinner': [
  ('ar-harees', 'Harees', '60 min', [
     ('Cracked wheat, cooked', 'wheat_qcup', 4, plain('1 cup'), (2, 6, 1)),
     ('Skinless chicken breast', 'chicken_10g', 10, grams, (6, 14, 1)),
     ('Ghee', 'ghee_tsp', 1, tsp, None),
     ('Cinnamon and cardamom', 'spices', 1, plain('a pinch'), None),
   ], 'Cook the soaked wheat and chicken slowly in water until soft, then beat it smooth. Top with the ghee and a pinch of cinnamon.', 'A slow cooker makes this easy.'),
  ('ar-jareesh', 'Jareesh', '50 min', [
     ('Crushed wheat, cooked', 'wheat_qcup', 4, plain('1 cup'), (2, 6, 1)),
     ('Skinless chicken breast', 'chicken_10g', 6, grams, (4, 12, 1)),
     ('Plain low-fat yogurt', 'yogurt_qcup', 2, cup, None),
     ('Onion', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Oil', 'oil_tsp', 1, tsp, None),
   ], 'Cook the crushed wheat with the chicken and broth until soft, then stir in the yogurt. Top with onion softened in the oil.', 'Stir in the yogurt off the heat so it stays creamy.'),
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
  ('ar-datelaban', 'Dates and laban drink', '1 min', [
     ('Small dates (sukkari or khalas)', 'date_small', 3, cnt('small dates'), (1, 5, 1)),
     ('Low-fat laban drink', 'labandrink_cup', 1, plain('1 cup'), None),
   ], None, None),
  ('lb-termous', 'Termous with lemon', '1 min', [
     ('Termous (lupini), cooked', 'lupini_qcup', 2, cup, (1, 6, 1)),
     ('Lemon and cumin', 'lemon', 1, plain('to taste'), None),
   ], None, None),
  ('lb-ayran', 'Ayran + Cucumber', '2 min', [
     ('Ayran (laban drink)', 'ayran_cup', 1, plain('1 cup'), None),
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

# World kitchens (Hala's doc, USDA FDC per-ingredient values). Halal by default.
WORLD = {
 'breakfast': [
  ('w-menemen', 'Menemen', '15 min', [
     ('Eggs', 'egg', 2, cnt('egg'), None),
     ('Tomato and pepper', 'veg_cup', 1, plain('1 cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Whole-wheat bread', 'wwbread_slice', 1, lambda a: q(a) + (' slices' if a > 1 else ' slice'), (0.5, 3, 0.5)),
   ], 'Soften the pepper in the oil, add the chopped tomato and cook until saucy. Stir in the eggs gently until just set.', 'Use ripe tomatoes for the sweetest taste.'),
  ('w-huevos', 'Egg and black bean tacos', '10 min', [
     ('Corn tortillas', 'tortilla', 2, lambda a: q(a) + (' tortillas' if a > 1 else ' tortilla'), (1, 3, 1)),
     ('Eggs', 'egg', 2, cnt('egg'), (1, 3, 1)),
     ('Black beans, cooked', 'blackbeans_qcup', 1, cup, None),
     ('Salsa', 'salsa_qcup', 1, plain('¼ cup'), None),
   ], 'Warm the tortillas in a dry pan. Scramble the eggs, warm the beans and fill the tortillas. Top with salsa.', None),
  ('w-oats', 'Oatmeal with milk and banana', '5 min', [
     ('Oats', 'oats_10g', 4, grams, (3, 6, 1)),
     ('Low-fat milk', 'milk_cup', 1, plain('1 cup'), None),
     ('Banana', 'banana_half', 1, plain('½'), None),
   ], 'Simmer the oats in the milk for 4 minutes, stirring. Top with sliced banana.', None),
  ('w-greekyog', 'Greek yogurt with berries and almonds', '2 min', [
     ('Plain non-fat Greek yogurt', 'greekyog_170', 1, plain('170 g'), None),
     ('Blueberries', 'blueberry_hcup', 1, plain('½ cup'), None),
     ('Almonds', 'almond', 10, lambda a: str(int(a)) + ' almonds', (5, 20, 1)),
     ('Honey', 'honey_tsp', 1, tsp, (0, 1, 1)),
   ], None, None),
  ('w-eggtoast', 'Eggs on toast with avocado', '8 min', [
     ('Eggs', 'egg', 2, cnt('egg'), None),
     ('Whole-wheat toast', 'wwbread_slice', 1, lambda a: q(a) + (' slices' if a > 1 else ' slice'), (1, 2, 1)),
     ('Avocado', 'avocado_8th', 2, lambda a: {1: '⅛', 2: '¼', 3: '⅜', 4: '½'}.get(int(a), '¼'), (1, 4, 1)),
     ('Tomato slices', 'tomato', 0.5, plain('½ tomato'), None),
   ], None, None),
 ],
 'lunch': [
  ('w-greeksalad', 'Greek salad with chicken', '10 min', [
     ('Chicken breast, grilled', 'chicken_10g', 10, grams, (6, 16, 1)),
     ('Tomato and cucumber', 'veg_cup', 2, plain('2 cups'), None),
     ('Feta', 'feta_10g', 3, grams, (1, 3, 1)),
     ('Olives', 'olives5', 1, plain('5'), None),
     ('Olive oil', 'oil_tsp', 2, tsp, (1, 2, 1)),
   ], 'Chop the tomato and cucumber, add the olives and feta, dress with the oil and oregano, and top with sliced grilled chicken.', None),
  ('w-pastatuna', 'Pasta al pomodoro with tuna', '15 min', [
     ('Pasta, cooked', 'pasta_qcup', 4, cup, (2, 6, 1)),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Tuna in water', 'tuna_10g', 8.5, lambda a: str(int(a * 10)) + ' g', None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Parmesan', 'parmesan_tbsp', 1, tbsp, None),
   ], 'Warm the sauce with the oil, stir in the drained tuna and the cooked pasta, and finish with parmesan.', None),
  ('w-mercimek', 'Red lentil soup (mercimek)', '30 min', [
     ('Red lentils, cooked', 'redlentil_qcup', 3, cup, (2, 5, 1)),
     ('Onion', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Carrot', 'carrot_hcup', 0.65, plain('¼ cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Whole-wheat bread', 'wwbread_slice', 1, lambda a: q(a) + (' slices' if a > 1 else ' slice'), (0, 2, 1)),
   ], 'Soften the onion and carrot in the oil, add the lentils and water and simmer for 20 minutes. Blend smooth and serve with lemon.', None),
  ('w-koobideh', 'Kabab koobideh with rice', '25 min', [
     ('Lean minced beef, grilled', 'beef_10g', 10, grams, (7, 14, 1)),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 4, 1)),
     ('Grilled tomato', 'tomato', 1, plain('1'), None),
     ('Salad with lemon', 'salad_2cup', 1, plain('2 cups'), None),
   ], 'Mix the beef with grated onion and pepper, press onto skewers and grill. Serve with rice and grilled tomato.', None),
  ('w-dal', 'Dal with rice', '30 min', [
     ('Lentils, cooked', 'lentil_qcup', 4, cup, (2, 5, 1)),
     ('Onion', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Tomato', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 3, 1)),
   ], 'Cook the onion in the oil with cumin and turmeric, add tomato and the lentils, and simmer until thick. Serve with rice.', None),
  ('w-stirfry', 'Chicken and vegetable stir-fry with rice', '20 min', [
     ('Chicken breast', 'chicken_10g', 10, grams, (7, 14, 1)),
     ('Broccoli and peppers', 'broccoli_cup', 1, plain('1 cup'), None),
     ('Oil', 'oil_tsp', 2, tsp, (1, 2, 1)),
     ('Soy sauce', 'soy_tbsp', 1, tbsp, None),
     ('Rice, cooked', 'rice_qcup', 2.67, lambda a: '⅔ cup' if a > 2.5 else cup(a), (2, 3, 1)),
   ], 'Stir-fry the chicken in hot oil, add the vegetables and soy sauce and toss for 3 minutes. Serve over rice.', None),
  ('w-salmonbowl', 'Salmon rice bowl', '15 min', [
     ('Salmon, cooked', 'salmon_10g', 10, grams, (7, 13, 1)),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 3, 1)),
     ('Cucumber', 'cucumber_small', 1, plain('½'), None),
     ('Soy sauce', 'soy_tbsp', 1, tbsp, None),
   ], 'Bake or pan-sear the salmon, flake it over the rice and add sliced cucumber and soy sauce.', None),
  ('w-burrito', 'Chicken burrito bowl', '20 min', [
     ('Chicken breast, grilled', 'chicken_10g', 10, grams, (6, 13, 1)),
     ('Black beans, cooked', 'blackbeans_qcup', 2, cup, (1, 2, 1)),
     ('Rice, cooked', 'rice_qcup', 2, cup, (0, 3, 1)),
     ('Salsa', 'salsa_qcup', 1, plain('¼ cup'), None),
     ('Avocado', 'avocado_8th', 2, lambda a: {1: '⅛', 2: '¼'}.get(int(a), '¼'), (1, 2, 1)),
     ('Lettuce', 'lettuce_cup', 1, plain('1 cup'), None),
   ], 'Layer rice, beans, lettuce and sliced chicken in a bowl. Top with salsa and avocado.', None),
  ('w-sandwich', 'Chicken and avocado sandwich', '5 min', [
     ('Whole-wheat bread', 'wwbread_slice', 2, lambda a: q(a) + (' slices' if a > 1 else ' slice'), (1, 2, 1)),
     ('Chicken breast, cooked', 'chicken_10g', 8, grams, (6, 12, 1)),
     ('Avocado', 'avocado_8th', 2, lambda a: {1: '⅛', 2: '¼'}.get(int(a), '¼'), None),
     ('Lettuce and tomato', 'lettuce_cup', 1.6, plain('a few slices'), None),
   ], None, None),
  ('w-jollof', 'Jollof rice with chicken', '40 min', [
     ('Rice, cooked', 'rice_qcup', 2.67, lambda a: '⅔ cup' if a > 2.5 else cup(a), (2, 4, 1)),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Onion', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Oil', 'oil_tsp', 2, tsp, (1, 2, 1)),
     ('Chicken breast', 'chicken_10g', 10, grams, (7, 13, 1)),
   ], 'Cook the onion in the oil, add tomato sauce and spices, stir in the rice and water and simmer until soft. Serve with grilled chicken.', None),
  ('w-misirwot', 'Misir wot', '30 min', [
     ('Red lentils, cooked', 'redlentil_qcup', 3, cup, (2, 5, 1)),
     ('Onion', 'onion_qcup', 1, plain('¼ cup'), None),
     ('Oil', 'oil_tsp', 2, tsp, (1, 2, 1)),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 3, 1)),
   ], 'Cook the onion slowly in the oil with berbere spice, add the lentils and water and simmer until thick. Serve with rice.', None),
 ],
 'dinner': [
  ('w-salmonpot', 'Baked salmon with potato and green beans', '30 min', [
     ('Salmon, baked', 'salmon_10g', 12, grams, (8, 14, 1)),
     ('Potato, baked', 'potato_50g', 3, lambda a: str(int(a * 50)) + ' g', (1, 4, 1)),
     ('Green beans', 'greenbeans_cup', 1, plain('1 cup'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
   ], 'Bake the salmon and sliced potato at 200°C for 20 minutes. Steam the green beans and drizzle everything with the oil.', None),
  ('w-cacciatora', 'Chicken alla cacciatora with pasta', '35 min', [
     ('Chicken breast', 'chicken_10g', 12, grams, (8, 14, 1)),
     ('Tomato sauce', 'tomsauce_hcup', 1, plain('½ cup'), None),
     ('Olives', 'olives5', 1, plain('5'), None),
     ('Olive oil', 'oil_tsp', 1, tsp, None),
     ('Pasta, cooked', 'pasta_qcup', 2, cup, (0, 4, 1)),
   ], 'Brown the chicken in the oil, add tomato sauce, olives and herbs and simmer for 20 minutes. Serve with pasta.', None),
  ('w-ghormeh', 'Ghormeh sabzi with rice', '60 min', [
     ('Lean beef', 'beef_10g', 8, grams, (6, 10, 1)),
     ('Kidney beans, cooked', 'kidney_qcup', 1, cup, None),
     ('Herbs and onion', 'onion_qcup', 1, plain('1 cup'), None),
     ('Oil', 'oil_tsp', 2, tsp, (1, 2, 1)),
     ('Rice, cooked', 'rice_qcup', 2, cup, (1, 3, 1)),
   ], 'Fry the herbs and onion in the oil, add the beef, dried lime and water and simmer slowly. Add the beans for the last 20 minutes. Serve with rice.', None),
  ('w-tikka', 'Chicken tikka with rice and raita', '30 min', [
     ('Chicken breast', 'chicken_10g', 12, grams, (8, 14, 1)),
     ('Yogurt marinade', 'yogmarinade', 1, plain('2 tbsp'), None),
     ('Rice, cooked', 'rice_qcup', 2, cup, (0, 3, 1)),
     ('Raita (yogurt and cucumber)', 'yogurt_qcup', 1, plain('¼ cup'), None),
   ], 'Marinate the chicken in yogurt and tikka spices, then grill or bake until charred. Serve with rice and raita.', None),
  ('w-tofu', 'Tofu and vegetable stir-fry', '20 min', [
     ('Firm tofu', 'tofu_10g', 15, grams, (10, 20, 1)),
     ('Broccoli and peppers', 'broccoli_cup', 1, plain('1 cup'), None),
     ('Oil', 'oil_tsp', 1, tsp, None),
     ('Soy sauce', 'soy_tbsp', 1, tbsp, None),
     ('Rice, cooked', 'rice_qcup', 2, cup, (0, 3, 1)),
   ], 'Press and cube the tofu, sear it in the oil, add the vegetables and soy sauce and toss. Serve with rice.', None),
  ('w-chixsalad', 'Grilled chicken salad', '15 min', [
     ('Chicken breast, grilled', 'chicken_10g', 12, grams, (8, 16, 1)),
     ('Lettuce', 'lettuce_cup', 2, plain('2 cups'), None),
     ('Cherry tomatoes', 'cherrytom_hcup', 1, plain('½ cup'), None),
     ('Corn', 'corn_qcup', 1, cup, (0, 2, 1)),
     ('Olive oil', 'oil_tsp', 2, tsp, (1, 2, 1)),
   ], None, None),
  ('w-fishplantain', 'Grilled fish with boiled plantain', '25 min', [
     ('White fish, grilled', 'fish_10g', 12, grams, (8, 16, 1)),
     ('Boiled plantain', 'plantain_qtr', 2, lambda a: {1: '¼', 2: '½', 3: '¾'}.get(int(a), '½'), (1, 3, 1)),
     ('Tomato and onion salad', 'veg_cup', 1, plain('1 cup'), None),
     ('Oil', 'oil_tsp', 1, tsp, None),
   ], 'Season and grill the fish. Boil the plantain in salted water until tender and serve with the salad.', None),
 ],
}
WORLD_AR = {'w-menemen': 'منمن', 'w-huevos': 'تاكو بالبيض والفاصوليا السوداء', 'w-oats': 'شوفان بالحليب والموز', 'w-greekyog': 'زبادي يوناني بالتوت واللوز', 'w-eggtoast': 'بيض على توست مع أفوكادو',
 'w-greeksalad': 'سلطة يونانية بالدجاج', 'w-pastatuna': 'معكرونة بصلصة الطماطم والتونة', 'w-mercimek': 'شوربة عدس أحمر', 'w-koobideh': 'كباب كوبيده مع أرز', 'w-dal': 'دال مع أرز', 'w-stirfry': 'دجاج سوتيه بالخضار مع أرز',
 'w-salmonbowl': 'وعاء أرز بالسلمون', 'w-burrito': 'وعاء بوريتو بالدجاج', 'w-sandwich': 'ساندويتش دجاج وأفوكادو', 'w-jollof': 'أرز جولوف بالدجاج', 'w-misirwot': 'مسر وات',
 'w-salmonpot': 'سلمون بالفرن مع بطاطا وفاصوليا خضراء', 'w-cacciatora': 'دجاج كاتشياتورا مع معكرونة', 'w-ghormeh': 'قورمه سبزي مع أرز', 'w-tikka': 'دجاج تكا مع أرز ورايتا', 'w-tofu': 'توفو سوتيه بالخضار', 'w-chixsalad': 'سلطة دجاج مشوي', 'w-fishplantain': 'سمك مشوي مع موز الجنة'}
WORLD_KT = {'w-menemen': 'turkish', 'w-mercimek': 'turkish', 'w-huevos': 'latin', 'w-burrito': 'latin', 'w-oats': 'breakfasts', 'w-greekyog': 'breakfasts', 'w-eggtoast': 'breakfasts',
 'w-greeksalad': 'med', 'w-salmonpot': 'med', 'w-pastatuna': 'italian', 'w-cacciatora': 'italian', 'w-koobideh': 'persian', 'w-ghormeh': 'persian', 'w-dal': 'indian', 'w-tikka': 'indian',
 'w-stirfry': 'eastasian', 'w-tofu': 'eastasian', 'w-salmonbowl': 'eastasian', 'w-sandwich': 'american', 'w-chixsalad': 'american', 'w-jollof': 'african', 'w-fishplantain': 'african', 'w-misirwot': 'african'}
for _g, _v in WORLD.items(): DISHES[_g].extend(_v)

AR = {
 'lb-foul': 'فول مدمّس', 'lb-labneh': 'صحن لبنة وزعتر', 'lb-bayd': 'بيض بالطماطم', 'lb-halloumi': 'فطور حلوم مشوي', 'lb-fatteh': 'فتّة حمّص خفيفة', 'lb-manoushe': 'منقوشة زعتر',
 'lb-taouk': 'شيش طاووق مع فتوش', 'lb-loubieh': 'لوبية بزيت مع زبادي', 'lb-samkeh': 'سمكة حرّة', 'lb-adas': 'شوربة عدس مع فتوش', 'lb-moghrabieh': 'مغربية بالدجاج', 'lb-kafta': 'كفتة بالصينية', 'lb-sheikh': 'شيخ المحشي', 'lb-sbanekh': 'يخنة سبانخ', 'lb-mujaddara': 'مجدّرة مع سلطة',
 'lb-tabbouleh': 'تبّولة مع حلوم مشوي', 'lb-fattoush-chicken': 'فتوش مع دجاج مشوي', 'lb-shanklish': 'سلطة شنكليش', 'lb-hindbeh': 'هندباء بزيت مع لبنة', 'lb-khiyar': 'لبن بخيار مع بيض', 'lb-batata': 'بطاطا حرّة بالفرن مع بيض',
 'lb-dates': 'تمر وجوز', 'lb-termous': 'ترمس بالليمون', 'lb-ayran': 'عيران وخيار', 'lb-pom': 'زبادي مع رمّان', 'lb-qudameh': 'قضامة', 'lb-labcuc': 'لبنة وخيار وزعتر',
 'ar-balaleet': 'بلاليط', 'ar-shakshuka': 'شكشوكة', 'ar-kabsa': 'كبسة دجاج', 'ar-machboos': 'مجبوس لحم', 'ar-hammour': 'هامور مشوي مع رز', 'ar-saleeg': 'سليق', 'ar-maqluba': 'مقلوبة', 'ar-musakhan': 'مسخّن خفيف',
 'ar-koshari': 'كشري خفيف', 'ar-molokhia': 'ملوخية بالدجاج', 'ar-couscous': 'كسكس بالدجاج والخضار', 'ar-harees': 'هريس', 'ar-jareesh': 'جريش', 'ar-datelaban': 'تمر ولبن',
}
KT = dict(WORLD_KT); KT.update({'ar-balaleet': 'gulf', 'ar-kabsa': 'gulf', 'ar-machboos': 'gulf', 'ar-hammour': 'gulf', 'ar-saleeg': 'gulf', 'ar-harees': 'gulf', 'ar-jareesh': 'gulf', 'ar-datelaban': 'gulf', 'ar-shakshuka': 'egypt',
      'ar-koshari': 'egypt', 'ar-molokhia': 'egypt', 'ar-couscous': 'egypt', 'lb-foul': 'egypt',
      'lb-dates': 'every', 'lb-pom': 'every', 'lb-bayd': 'every'})
AR.update(WORLD_AR)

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
    return {'title': title, 'ar': AR.get(rid, ''), 'kt': KT.get(rid, 'levant'), 'recipe': 'R-' + rid, 'items': items, 'kcal': int(round(kc() / 5) * 5), 'from': 'lb'}, abs(target - kc())

def recipe(dish, opt):
    rid, title, time_, comps, method, tip = dish
    return {'id': 'R-' + rid, 'name': title, 'ar': AR.get(rid, ''), 'time': time_, 'ingredients': [i['text'].replace(': ', ', ', 1) for i in opt['items']], 'method': method or '', 'tip': tip or ''}

def main():
    d = json.loads(PLANS.read_text(encoding='utf-8'))
    report = []
    for p in d['plans']:
        # drop an earlier run
        p['alts'] = {s: [o for o in v if o.get('from') != 'lb'] for s, v in (p.get('alts') or {}).items()}
        p['recipes'] = [r for r in p['recipes'] if not str(r.get('id', '')).startswith(('R-lb-', 'R-ar-', 'R-w-'))]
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
    d['v'] = max(d.get('v', 1), 6)
    arp = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'ar_food.json')
    if os.path.exists(arp): d['tr'] = json.load(open(arp, encoding='utf-8'))
    PLANS.write_text(json.dumps(d, ensure_ascii=False), encoding='utf-8')
    for r in report: print(*r)
    print(len(report), 'options added')

if __name__ == '__main__':
    main()
