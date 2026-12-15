/* Shawki data: foods you don't eat, grocery canon with La Valeur prices, extra-food list, tips, badges */
const PRICE_SOURCE = { store: 'La Valeur Mazraat Yachouh', date: '2026-11-29', currency: 'USD' };

const FOOD_CATS = [
  { id: 'seafood', en: 'Seafood', ar: '', foods: [
    ['salmon', 'Salmon', '', /\bsalmon\b/],
    ['tuna', 'Tuna', '', /\btuna\b/],
    ['fish', 'Fish and sushi', '', /\bfish\b|hammour|sea ?bass|sultan ibrahim|sushi|\bmaki\b|nigiri/],
    ['shrimp', 'Shrimp', '', /shrimps?|prawns?/],
    ['shellfish', 'Shellfish and squid', '', /\bcrabs?\b|calamari|squid|lobster|mussels?|oysters?|clams?/]
  ] },
  { id: 'meat', en: 'Red meat', ar: '', foods: [
    ['beef', 'Beef and burgers', '', /\bbeef\b|steak|\blahme?h?\b|burger/],
    ['minced', 'Kafta, kibbe and minced meat', '', /minced|kafta|kofta|kibbe|kebbe|habra|meat ?balls?|daoud/],
    ['lamb', 'Lamb', '', /\blamb\b|kharouf/],
    ['pork', 'Pork', '', /\bpork\b|bacon|\bham\b|salami/]
  ] },
  { id: 'poultry', en: 'Chicken and turkey', ar: '', foods: [
    ['chicken', 'Chicken (taouk, shawarma)', '', /chicken|taouk|tawook|tawouk|escalo?pe|fajita|shawarma/],
    ['turkey', 'Turkey', '', /\bturkey\b/]
  ] },
  { id: 'eggs', en: 'Eggs', ar: '', foods: [
    ['eggs', 'Eggs and omelets (also cakes, pancakes, mayo)', '', /\beggs?\b|omelet|(?<!rice )\bcakes?\b|pancakes?|crepes?|\bmayo|brioche|muffins?/]
  ] },
  { id: 'dairy', en: 'Milk and yogurt', ar: '', foods: [
    ['milk', 'Milk and laban (also pudding, milk chocolate, lattes)', '', /\bmilk\b|\blaban\b|pudding|chocolate|choco|latte|cappuccino|\bcream\b|bechamel|béchamel/],
    ['yogurt', 'Yogurt', '', /yogh?o?u?rt?\b/],
    ['labneh', 'Labneh', '', /labne/]
  ] },
  { id: 'cheese', en: 'Cheese', ar: '', foods: [
    ['halloumi', 'Halloumi', '', /hall?oum/],
    ['akkawi', 'Akkawi', '', /akk?awi/],
    ['feta', 'Feta', '', /\bfeta\b/],
    ['mozzarella', 'Mozzarella', '', /mozz?arell?a/],
    ['cottage', 'Cottage cheese', '', /cottage/],
    ['cheese', 'Other cheese (slices, parmesan)', '', /\bcheese\b|bihar|\bmoni\b|parmesan/]
  ] },
  { id: 'grains', en: 'Bread, grains and potato', ar: '', foods: [
    ['bread', 'Bread, pita and toast', '', /bread|\babaa\b|\bpita\b|toast|tannour|sourdough|tortilla|\bbuns?\b/],
    ['rice', 'Rice', '', /\brice\b(?! ?cakes?)|\brez+\b/],
    ['ricecake', 'Rice cakes', '', /rice ?cakes?/],
    ['pasta', 'Pasta', '', /pasta|spaghetti|penne|macaroni/],
    ['quinoa', 'Quinoa', '', /quinoa/],
    ['bulgur', 'Burghul and freekeh', '', /bulgh?ur|burghul|freekeh|tabbouleh/],
    ['potato', 'Potatoes', '', /potato|batata|wedges|\bfries\b/],
    ['gluten', 'Gluten (wheat, bread, pasta, cakes, oats)', '', /bread|\babaa\b|\bpita\b|toast|tannour|sourdough|tortilla|\bbuns?\b|wheat|flour|pasta|spaghetti|penne|macaroni|noodles?|bulgh?ur|burghul|freekeh|tabbouleh|couscous|(?<!rice )\bcakes?\b|biscuits?|cookies?|crackers?|ka.?ak|man.?ou?she|croissant|\boats?\b|granola|muesli|cereal|pancakes?|muffins?|wraps?/]
  ] },
  { id: 'legumes', en: 'Beans and lentils', ar: '', foods: [
    ['lentils', 'Lentils and mujadara', '', /lentils?|mjadara|mujadd?ara/],
    ['chickpeas', 'Chickpeas and hummus', '', /chickpeas?|hummus|hommos|falafel/],
    ['beans', 'Beans, peas and edamame', '', /\bbeans?\b|fasolia|edamame|termous|lupin|bazella|\bpeas\b/]
  ] },
  { id: 'nuts', en: 'Nuts', ar: '', foods: [
    ['almonds', 'Almonds', '', /almonds?/],
    ['walnuts', 'Walnuts', '', /walnuts?/],
    ['peanuts', 'Peanuts and peanut butter', '', /peanuts?/],
    ['nuts', 'Other nuts and pesto', '', /mixed nuts|cashews?|pistachios?|pesto|hazelnuts?/],
    ['sesame', 'Sesame (tahini, hummus, za’atar, halawa)', '', /sesame|tahin|tarator|za.?atar|hummus|hommos|halawa|halva|baba ?gh?an|moutabb?al|mutabb?al|falafel/]
  ] },
  { id: 'fruit', en: 'Fruit', ar: '', foods: [
    ['banana', 'Banana', '', /bananas?/],
    ['apple', 'Apple', '', /\bapples?\b/],
    ['citrus', 'Oranges and clementines', '', /\boranges?\b|clementines?|mandarins?|grapefruit/],
    ['dates', 'Dates', '', /\bdates?\b/],
    ['berries', 'Berries', '', /berr(y|ies)/]
  ] },
  { id: 'veg', en: 'Vegetables', ar: '', foods: [
    ['mushrooms', 'Mushrooms', '', /mushrooms?/],
    ['kale', 'Kale', '', /\bkale\b/],
    ['spinach', 'Spinach', '', /spinach/],
    ['broccoli', 'Broccoli', '', /broccoli/],
    ['pepper', 'Bell peppers', '', /bell peppers?|capsicum/],
    ['zucchini', 'Zucchini', '', /zucchini|courgette|kousa/],
    ['onion', 'Onion and garlic', '', /onions?|garlic|\btoum\b/],
    ['tomato', 'Tomatoes', '', /tomato/],
    ['avocado', 'Avocado', '', /avocado/],
    ['olives', 'Olives', '', /\bolives\b|\bolive\b(?!\s*oil)/],
    ['mloukhieh', 'Mloukhieh', '', /mloukh|molokh/]
  ] },
  { id: 'sweets', en: 'Sweets and snacks', ar: '', foods: [
    ['chocolate', 'Chocolate (Choco Prince, Tarbouch)', '', /chocolate|choco|cadbury|tarbouch|mignonette/],
    ['pudding', 'Pudding and cake', '', /pudding|(?<!rice )\bcakes?\b/],
    ['lightpops', 'Light ice pops', '', /light pops?|ice pops?/],
    ['grapeful', 'Grapeful protein bar', '', /grapeful|protein bar/],
    ['popcorn', 'Popcorn', '', /popcorn/],
    ['puffs', 'Protein puffs', '', /protein puffs?/]
  ] }
];
const FOODS = [];
FOOD_CATS.forEach(c => c.foods.forEach(f => FOODS.push({ id: f[0], en: f[1], ar: f[2], kw: f[3], cat: c.id })));

const FALLBACK_SWAPS = {
  seafood: ['Grilled chicken breast, 120 g cooked', 'Lean beef, 100 g cooked', '2 eggs'],
  meat: ['Grilled chicken breast, 120 g cooked', 'Grilled white fish, 150 g cooked', 'Cooked lentils, ½ cup + 1 egg'],
  poultry: ['Lean beef, 100 g cooked', 'Grilled white fish, 150 g cooked', '2 eggs + 30 g feta'],
  eggs: ['Light labneh, 3 tbsp', 'Light halloumi, 40 g', 'Turkey breast, 60 g'],
  dairy: ['2 eggs', 'Light halloumi, 40 g', 'Hummus, 3 tbsp'],
  cheese: ['2 eggs', 'Light labneh, 3 tbsp', 'Turkey breast, 60 g'],
  grains: ['Potato, 100 g boiled', 'Rice cakes, 2', 'Quinoa, ⅓ cup cooked'],
  legumes: ['Quinoa, ⅓ cup cooked', 'Grilled chicken breast, 90 g cooked', 'Bulgur, ½ cup cooked'],
  nuts: ['Avocado, ¼ small', 'Olive oil, 1 tsp', 'Tahini, 1 tsp'],
  fruit: ['Another medium fruit (apple, orange, pear)', '1 cup grapes', '2 clementines'],
  veg: ['Cucumber, lettuce or any salad vegetable', 'Zucchini or green beans', 'Carrot sticks'],
  sweets: ['1 fruit + 6 almonds', 'Low-fat yogurt, 170 g + cinnamon', 'Rice cake + 1 tsp peanut butter']
};

/* Grocery canon.
   buy: kg  = sold by weight (perKg, step g, each = grams per piece)
        pack = sold in a pack (size g or ml, price, raw = cooked-to-raw factor)
        count = eggs (size per pack, price)
        piece = a head or bunch (price, uses = meals one piece covers)
        each = single packaged item (price)
   use: grams for one use when the menu gives no amount */
const GCATS = [
  ['protein', 'Protein', ''], ['dairy', 'Dairy and cheese', ''], ['grains', 'Bread and grains', ''],
  ['legumes', 'Beans and lentils', ''], ['veg', 'Vegetables and herbs', ''], ['fruit', 'Fruit', ''],
  ['nuts', 'Nuts and oils', ''], ['pantry', 'Pantry and sauces', ''], ['treats', 'Treats', ''], ['other', 'Other', '']
];
const UNIT_WORD = { popcorn: ['cup', 'cups'], lightpops: ['pop', 'pops'], grapeful: ['bar', 'bars'], puffs: ['bag', 'bags'], pudding: ['pot', 'pots'], tarbouch: ['bar', 'bars'] };
const CANON = [
  ['chicken', 'Chicken breast', '', 'protein', /chicken|taouk|tawook|tawouk|escalo?pe|fajita|shawarma/, 'chicken', { t: 'kg', perKg: 10.60, step: 250 }, 130],
  ['turkey', 'Turkey breast slices', '', 'protein', /\bturkey\b/, 'meat', { t: 'pack', size: 200, price: 8.99 }, 60],
  ['minced', 'Lean minced meat', '', 'protein', /minced|kafta|kofta|kibbe|habra|meat ?balls?/, 'meat', { t: 'kg', perKg: 10.00, step: 250 }, 120],
  ['beef', 'Lean beef', '', 'protein', /\bbeef\b|\blahme?h?\b|burger patty/, 'meat', { t: 'kg', perKg: 11.00, step: 250 }, 100],
  ['salmon', 'Salmon', '', 'protein', /\bsalmon\b/, 'fish', null, 120],
  ['tuna', 'Tuna in water', '', 'protein', /\btuna\b/, 'fish', null, 80],
  ['fish', 'White fish', '', 'protein', /\bfish\b/, 'fish', null, 150],
  ['shrimp', 'Shrimp', '', 'protein', /shrimps?|prawns?/, 'fish', null, 150],
  ['eggs', 'Eggs', '', 'protein', /\beggs?\b|omelet/, 'egg', { t: 'count', size: 6, price: 1.44 }, 0],
  ['greek', 'Plain Greek yogurt', '', 'dairy', /greek yogh?o?u?rt?/, 'yogurt', { t: 'pack', size: 170, price: 1.41 }, 170],
  ['yogurt', 'Plain low-fat yogurt (laban)', '', 'dairy', /yogh?o?u?rt?\b|\blaban\b/, 'yogurt', { t: 'pack', size: 1000, price: 2.57 }, 170],
  ['labneh', 'Labneh', '', 'dairy', /labne/, 'bowl', { t: 'pack', size: 450, price: 3.16 }, 50],
  ['halloumi', 'Light halloumi', '', 'dairy', /hall?oum/, 'cheese', { t: 'pack', size: 200, price: 3.41 }, 50],
  ['akkawi', 'Light akkawi', '', 'dairy', /akk?awi/, 'cheese', { t: 'pack', size: 200, price: 3.07 }, 50],
  ['feta', 'Feta cheese', '', 'dairy', /\bfeta\b/, 'cheese', { t: 'pack', size: 400, price: 2.70 }, 40],
  ['mozzarella', 'Light mozzarella', '', 'dairy', /mozz?arell?a/, 'cheese', { t: 'pack', size: 200, price: 2.52 }, 40],
  ['cottage', 'Low-fat cottage cheese', '', 'dairy', /cottage/, 'bowl', null, 100],
  ['cheese', 'Light cheese slices', '', 'dairy', /bihar|\bmoni\b|cheese slices?|\bcheese\b/, 'cheese', null, 20],
  ['tortilla', 'Tortilla or oat bread', '', 'grains', /wraps?\b|tortilla|oat bread/, 'bread', { t: 'pack', size: 340, price: 1.84 }, 40],
  ['bun', 'Burger buns', '', 'grains', /burger bun|\bbuns?\b/, 'bread', null, 30],
  ['toast', 'Whole-grain toast', '', 'grains', /\btoasts?\b/, 'bread', null, 30],
  ['bread', 'Whole-wheat bread (abaa, pita)', '', 'grains', /bread|\babaa\b|\bpita\b|tannour|sourdough|markouk|choufen|shoufen|rghif|\bkaak\b/, 'bread', { t: 'pack', size: 450, price: 1.50 }, 40],
  ['ricecake', 'Plain rice cakes', '', 'grains', /rice ?cakes?/, 'ricecake', null, 0],
  ['rice', 'Rice', '', 'grains', /\brice\b|\brez+\b/, 'rice', { t: 'pack', size: 1000, price: 1.47, raw: 0.35 }, 80],
  ['quinoa', 'Quinoa', '', 'grains', /quinoa/, 'rice', { t: 'pack', size: 500, price: 4.63, raw: 0.37 }, 60],
  ['pasta', 'Whole-wheat pasta', '', 'grains', /pasta|spaghetti|penne|macaroni|noodles/, 'pasta', { t: 'pack', size: 500, price: 2.32, raw: 0.4 }, 100],
  ['bulgur', 'Burghul', '', 'grains', /bulgh?ur|burghou?l|tabbouleh/, 'rice', { t: 'pack', size: 900, price: 1.32, raw: 0.4 }, 30],
  ['potato', 'Potatoes', '', 'grains', /potato|batata|wedges/, 'potato', { t: 'kg', perKg: 1.56, step: 500, each: 200 }, 120],
  ['mjadara', 'Mujadara (lentils and rice or burghul)', '', 'legumes', /mjadara|mujadd?ara|mudardara/, 'lentils', null, 220],
  ['lentils', 'Lentils', '', 'legumes', /lentils?/, 'lentils', { t: 'pack', size: 900, price: 1.66, raw: 0.4 }, 100],
  ['foul', 'Fava beans (foul)', '', 'legumes', /\bfoul\b|\bfool\b|fava/, 'lentils', null, 150],
  ['chickpeas', 'Chickpeas', '', 'legumes', /chickpeas?/, 'lentils', { t: 'pack', size: 900, price: 2.01, raw: 0.45 }, 60],
  ['hummus', 'Hummus', '', 'legumes', /hummus|hommos/, 'hummus', { t: 'pack', size: 400, price: 1.52 }, 30],
  ['whitebeans', 'White beans (fasolia)', '', 'legumes', /white beans|fasolia/, 'lentils', { t: 'pack', size: 1000, price: 2.50, raw: 0.45 }, 130],
  ['peas', 'Peas (bazella)', '', 'legumes', /bazella|\bpeas\b/, 'leaf', { t: 'kg', perKg: 3.34, step: 500 }, 80],
  ['edamame', 'Edamame', '', 'legumes', /edamame/, 'leaf', null, 130],
  ['termous', 'Termous', '', 'legumes', /termous|lupin/, 'lentils', null, 150],
  ['tomsauce', 'Tomato sauce', '', 'pantry', /tomato sauce/, 'jar', null, 100],
  ['salad', 'Lettuce and salad greens', '', 'veg', /lettuce|salad|fattoush/, 'leaf', { t: 'piece', price: 1.28, uses: 3 }, 0],
  ['cucumber', 'Cucumbers', '', 'veg', /cucumbe?r?s?\b|cucumbe/, 'cucumber', { t: 'kg', perKg: 1.96, step: 500, each: 120 }, 80],
  ['tomato', 'Tomatoes', '', 'veg', /tomato/, 'tomato', { t: 'kg', perKg: 2.38, step: 500, each: 150 }, 80],
  ['carrot', 'Carrots', '', 'veg', /carrots?/, 'carrot', { t: 'kg', perKg: 1.12, step: 500, each: 100 }, 100],
  ['onion', 'Onions', '', 'veg', /onions?/, 'onion', { t: 'kg', perKg: 1.22, step: 500, each: 150 }, 50],
  ['garlic', 'Garlic', '', 'veg', /garlic|\btoum\b/, 'onion', { t: 'piece', price: 2.23, uses: 10 }, 0],
  ['zucchini', 'Zucchini', '', 'veg', /zucchini/, 'cucumber', { t: 'kg', perKg: 2.28, step: 500, each: 150 }, 80],
  ['pepper', 'Bell peppers', '', 'veg', /bell peppers?/, 'pepper', { t: 'kg', perKg: 3.48, step: 500, each: 170 }, 80],
  ['broccoli', 'Broccoli', '', 'veg', /broccoli/, 'broccoli', { t: 'kg', perKg: 3.34, step: 500 }, 90],
  ['spinach', 'Spinach', '', 'veg', /spinach/, 'leaf', { t: 'kg', perKg: 2.22, step: 500 }, 50],
  ['mushrooms', 'Mushrooms', '', 'veg', /mushrooms?/, 'mushroom', { t: 'pack', size: 200, price: 1.90 }, 50],
  ['kale', 'Kale', '', 'veg', /\bkale\b/, 'leaf', { t: 'piece', price: 1.11, uses: 2 }, 0],
  ['mloukhieh', 'Mloukhieh', '', 'veg', /mloukh/, 'leaf', null, 200],
  ['herbs', 'Parsley and mint', '', 'veg', /parsley|\bmint\b|herbs/, 'leaf', null, 0],
  ['radish', 'Radishes', '', 'veg', /radish/, 'tomato', null, 0],
  ['lemon', 'Lemons', '', 'veg', /lemons?/, 'lemon', { t: 'kg', perKg: 1.42, step: 500, each: 100 }, 30],
  ['avocado', 'Avocado', '', 'veg', /avocado|guacamole/, 'avocado', { t: 'kg', perKg: 4.88, step: 500, each: 200 }, 30],
  ['warak', 'Vine leaves (warak inab)', '', 'veg', /warak|vine leaves|grape leaves/, 'leaf', null, 0],
  ['vegmix', 'Mixed vegetables', '', 'veg', /\bveg(?:gie|etable)?s?\b|\bstew\b|leafy greens/, 'leaf', null, 150],
  ['cranberries', 'Dried cranberries', '', 'fruit', /cranberr/, 'berries', null, 20],
  ['berries', 'Berries', '', 'fruit', /berr(y|ies)/, 'berries', { t: 'pack', size: 125, price: 5.30 }, 75],
  ['banana', 'Bananas', '', 'fruit', /bananas?/, 'banana', { t: 'kg', perKg: 0.90, step: 500, each: 120 }, 0],
  ['apple', 'Apples', '', 'fruit', /\bapples?\b/, 'apple', { t: 'kg', perKg: 2.42, step: 500, each: 150 }, 0],
  ['orange', 'Oranges', '', 'fruit', /\boranges?\b/, 'orange', { t: 'kg', perKg: 1.60, step: 500, each: 180 }, 0],
  ['clementine', 'Clementines', '', 'fruit', /clementines?/, 'orange', { t: 'kg', perKg: 1.68, step: 500, each: 80 }, 0],
  ['dates', 'Dates', '', 'fruit', /\bdates?\b/, 'dates', { t: 'kg', perKg: 1.26, step: 500, each: 10 }, 0],
  ['fruitany', 'Fruit of your choice', '', 'fruit', /\bfruits?\b(?! salad)/, 'apple', null, 0],
  ['almonds', 'Almonds', '', 'nuts', /almonds?/, 'nuts', { t: 'pack', size: 100, price: 4.39 }, 12],
  ['walnuts', 'Walnuts', '', 'nuts', /walnuts?/, 'nuts', { t: 'pack', size: 200, price: 2.69 }, 12],
  ['mixednuts', 'Mixed nuts', '', 'nuts', /mixed nuts/, 'nuts', { t: 'pack', size: 35, price: 0.76 }, 20],
  ['pb', 'Peanut butter', '', 'nuts', /peanut butter/, 'jar', null, 15],
  ['seeds', 'Mixed seeds', '', 'nuts', /\bseeds\b/, 'nuts', null, 5],
  ['oil', 'Olive oil', '', 'nuts', /olive oil|\boil\b/, 'oil', { t: 'pack', size: 500, price: 7.38 }, 5],
  ['olives', 'Olives', '', 'nuts', /\bolives?\b/, 'olive', { t: 'pack', size: 500, price: 0.56 }, 20],
  ['pesto', 'Pesto', '', 'pantry', /pesto/, 'jar', null, 5],
  ['zaatar', 'Za’atar', '', 'pantry', /za.?atar/, 'jar', null, 3],
  ['sumac', 'Sumac', '', 'pantry', /sumac/, 'jar', { t: 'pack', size: 50, price: 1.84 }, 2],
  ['mustard', 'Mustard', '', 'pantry', /mustard/, 'jar', null, 5],
  ['ketchup', 'Ketchup', '', 'pantry', /ketchup/, 'jar', null, 5],
  ['salsa', 'Salsa', '', 'pantry', /salsa/, 'jar', null, 30],
  ['pickles', 'Pickles', '', 'pantry', /pickles?/, 'jar', null, 30],
  ['balsamic', 'Balsamic vinegar', '', 'pantry', /balsamic/, 'jar', null, 5],
  ['darkchoc', 'Dark chocolate', '', 'treats', /dark chocolate|mignonette/, 'choco', { t: 'each', price: 1.71 }, 0],
  ['chocoprince', 'Choco Prince', '', 'treats', /choco ?prince/, 'choco', { t: 'count', size: 6, price: 2.47 }, 0],
  ['cadbury', 'Cadbury snack', '', 'treats', /cadbury/, 'choco', { t: 'each', price: 0.81 }, 0],
  ['tarbouch', 'Tarbouch', '', 'treats', /tarbouch/, 'choco', null, 0],
  ['popcorn', 'Popcorn', '', 'treats', /popcorn/, 'popcorn', null, 0],
  ['lightpops', 'Light ice pops', '', 'treats', /light (?:ice )?pops?|ice pops?/, 'pudding', null, 0],
  ['grapeful', 'Grapeful protein bar', '', 'treats', /grapeful|protein bar/, 'choco', null, 0],
  ['pudding', 'Pudding (Ehrmann)', '', 'treats', /pudding/, 'pudding', { t: 'each', price: 2.99 }, 0],
  ['puffs', 'Protein puffs', '', 'treats', /protein puffs?/, 'popcorn', null, 0],
  ['cake', 'Homemade plain cake', '', 'treats', /plain cake/, 'pudding', null, 0]
].map(a => ({ id: a[0], en: a[1], ar: a[2], cat: a[3], kw: a[4], icon: a[5], buy: a[6], use: a[7] }));

/* Extra foods: about 1,000 typical portions, approximate calories */
const FOOD_DB = (/*FOODS*/).map(a => ({ en: a[0], ar: '', k: a[1], icon: a[2] }));

/* Shawki's tips. Picked by context, never by AI. */
const TIPS = {
  morning: [
    ['Morning! A glass of water before breakfast wakes up your body.', ''],
    ['Breakfast first, phone second. Your day starts better that way.', ''],
    ['Eat slowly this morning. It takes 20 minutes to feel full.', ''],
    ['Today is a new plate. Yesterday is done.', ''],
    ['Take the stairs once today. Small wins count.', ''],
    ['Pack your snack now so you are ready at 11.', '']
  ],
  midday: [
    ['Lunch time is coming. Fill half your plate with salad.', ''],
    ['Feeling tired? Try a 10-minute walk after lunch.', ''],
    ['Thirsty often feels like hungry. Drink water first.', ''],
    ['You are doing great. Keep the rhythm going.', ''],
    ['Lemon and spices add taste with no extra calories.', '']
  ],
  evening: [
    ['Evening! Dinner is light today. Enjoy every bite.', ''],
    ['Try to finish eating 2 to 3 hours before bed.', ''],
    ['Good sleep helps you lose weight. Aim for 7 hours.', ''],
    ['Craving something sweet? A cup of tea with cinnamon helps.', ''],
    ['Look at what you did today. That is progress.', '']
  ],
  water: [
    ['Your water is behind. Grab a glass now.', ''],
    ['Keep a bottle on your desk. You will drink more without trying.', ''],
    ['Halfway on water. Keep sipping.', '']
  ],
  steps: [
    ['A short walk now gets you closer to your steps goal.', ''],
    ['Walk while you talk on the phone. Easy steps.', ''],
    ['Park a bit further today. Extra steps for free.', '']
  ],
  streak: [
    ['{n} days in a row. That is a real habit forming.', ''],
    ['Your streak is {n} days. Let us make it {m}.', '']
  ],
  back: [
    ['Welcome back! One missed day changes nothing. Start with breakfast.', ''],
    ['Good to see you again. Today counts more than yesterday.', '']
  ],
  done: [
    ['All plates done today. Proud of you!', ''],
    ['Full day done. Rest well, tomorrow is another good one.', '']
  ],
  general: [
    ['Cook once, eat twice. Make extra chicken for tomorrow.', ''],
    ['Measure your oil with a spoon. Oil adds up fast.', ''],
    ['Weigh yourself once a week, same day, same time.', ''],
    ['Plan your flex meal for your biggest social night.', ''],
    ['Shopping today? Stick to your list and skip the snack aisle.', ''],
    ['Grilled, baked or boiled beats fried every time.', ''],
    ['Use a smaller plate. Same food, feels like more.', ''],
    ['Protein at every meal keeps you full longer.', '']
  ]
};
// More tips (written ahead of time, no AI in the app). [English, Lebanese Arabic]
const TIPS_MORE = {
  morning: [
    ['Put tomorrow’s breakfast in the fridge tonight. Mornings get easier.', ''],
    ['Sit down for breakfast, even for five minutes.', ''],
    ['Add cucumber and tomato to breakfast. More crunch, same calories.', ''],
    ['Weigh in before breakfast, then forget the number for the day.', ''],
    ['Coffee is fine. Keep the sugar on the side, or skip it.', ''],
    ['A protein breakfast keeps you full until your snack.', ''],
    ['Pack your morning snack before you leave the house.', ''],
    ['Start small today: one good meal, then the next.', ''],
    ['Boiled eggs keep for 4 days in the fridge. Make a batch.', ''],
    ['Labneh with za’atar is a classic. Measure the oil with a spoon.', ''],
    ['Open the curtains and drink a glass of water. Good start.', ''],
    ['Late night yesterday? Breakfast still comes first.', ''],
    ['Plan where you’ll eat lunch today. It helps you stick to it.', ''],
    ['Whole grain bread keeps you full longer than white.', ''],
    ['Stretch for two minutes while the kettle boils.', ''],
    ['Check today’s meals in Plan so nothing surprises you.', ''],
  ],
  midday: [
    ['Eat lunch away from your screen. You’ll notice when you’re full.', ''],
    ['Start lunch with the salad, then the rest.', ''],
    ['Ordering out? Grilled beats fried. Ask for sauce on the side.', ''],
    ['Hungry before lunch? Drink water first, then decide.', ''],
    ['Half your plate vegetables, a quarter protein, a quarter carbs.', ''],
    ['A ten-minute walk after lunch helps you feel lighter.', ''],
    ['Stew days are great days. Go easy on the rice.', ''],
    ['Put your fork down between bites. Lunch tastes better slowly.', ''],
    ['Pickles and lemon add flavour for almost no calories.', ''],
    ['Working late? Take your afternoon snack with you.', ''],
    ['If a meal didn’t go to plan, the next one is a fresh start.', ''],
    ['Leftovers count. Tick the meal if it matches your plan.', ''],
    ['Fresh herbs make any salad better: mint, parsley, coriander.', ''],
    ['Tired after lunch? A glass of water and a short walk help.', ''],
  ],
  evening: [
    ['Dinner done? Brush your teeth. It tells your brain the kitchen is closed.', ''],
    ['Tomorrow’s lunch: pack it tonight while you clean up.', ''],
    ['Craving something sweet? Herbal tea first, then see.', ''],
    ['Eat dinner at the table, not on the sofa.', ''],
    ['Try to finish dinner 3 hours before you sleep.', ''],
    ['Going out tonight? Look at the menu before you go.', ''],
    ['Good sleep helps weight loss. Phone down 30 minutes before bed.', ''],
    ['Check tomorrow’s menu and take out what you need from the freezer.', ''],
    ['Light dinner, good sleep, easier morning.', ''],
    ['Watching TV? Keep snacks in the kitchen, not next to you.', ''],
    ['Write down one thing that went well today.', ''],
    ['Family dinner? Serve yourself first, with your portion.', ''],
    ['Still hungry after dinner? Cucumber or carrot sticks are free.', ''],
    ['Tomorrow is a new day on your plan. Rest well.', ''],
  ],
  water: [
    ['Keep a bottle on your desk. You’ll drink without thinking.', ''],
    ['A glass of water with every meal adds up fast.', ''],
    ['Add lemon, mint or cucumber to your water for taste.', ''],
    ['Thirsty often feels like hungry. Drink first.', ''],
    ['Halfway through the day? Aim for half your water too.', ''],
    ['Tea without sugar counts towards your water.', ''],
    ['Hot outside? Drink a little more today.', ''],
    ['Set a glass of water next to your bed for the morning.', ''],
    ['Tap a glass on Today each time you finish one.', ''],
    ['Sparkling water without sugar is fine too.', ''],
  ],
  steps: [
    ['Take the stairs today, even one floor.', ''],
    ['Walk while you talk on the phone. Easy steps.', ''],
    ['Park a little further away. Every step counts.', ''],
    ['A 15-minute walk is about 1,500 to 2,000 steps.', ''],
    ['Invite a friend for a walk instead of a coffee.', ''],
    ['Walk to the shop for the small things on your list.', ''],
    ['Stand up and move for two minutes every hour.', ''],
    ['Evening walks help you sleep better too.', ''],
    ['Put on music and walk until two songs end.', ''],
    ['Short on steps? A walk around the block after dinner helps.', ''],
  ],
  streak: [
    ['{n} days in a row. Small steps, every day.', ''],
    ['{n} days and going. You make it look easy.', ''],
    ['{n} days in a row. Your future self says thanks.', ''],
    ['{n} days strong. Keep the chain going today.', ''],
    ['{n} days! Habits are built exactly like this.', ''],
    ['{n} days in a row. Celebrate with something that isn’t food.', ''],
  ],
  back: [
    ['Good to see you. Just tick your next meal.', ''],
    ['Nobody is perfect. Today is what counts.', ''],
    ['Back again. Your plan is right where you left it.', ''],
    ['A break happens. Let’s pick up with the next meal.', ''],
    ['Welcome back! Drink a glass of water and look at today’s plan.', ''],
    ['Off days don’t undo good weeks. Keep going.', ''],
  ],
  done: [
    ['Every meal ticked. That’s a great day.', ''],
    ['Day done, just as planned. Rest well tonight.', ''],
    ['Full day logged. Tomorrow, same again?', ''],
    ['That’s how it’s done. See you tomorrow.', ''],
    ['All five meals today. Your plan is working with you.', ''],
    ['You finished the day on plan. Be proud of that.', ''],
  ],
  general: [
    ['Shop with your list. It saves money and calories.', ''],
    ['Don’t shop hungry. Have your snack first.', ''],
    ['Keep fruit where you can see it, and sweets out of sight.', ''],
    ['Use a smaller plate. The same food looks like more.', ''],
    ['Measure oil with a spoon. That’s where calories hide.', ''],
    ['Grill, bake or steam. Frying adds a lot of calories.', ''],
    ['Weigh yourself once a week, same day, same time.', ''],
    ['Weight goes up and down day to day. Watch the trend.', ''],
    ['Take your weekly photo in the same spot and light.', ''],
    ['Don’t like a meal? Use Mix and match to swap it.', ''],
    ['Mark foods you don’t eat in Settings. Meals change to match.', ''],
    ['Lock a meal you love, then shuffle the rest of the day.', ''],
    ['Cook rice or quinoa for 3 days at once.', ''],
    ['Marinate chicken on Sunday for the week.', ''],
    ['Chop salad vegetables ahead. Salads happen when they’re ready.', ''],
    ['Sauces and dips add up. Use a spoon, not a pour.', ''],
    ['Eating out? Share a dessert or skip it.', ''],
    ['At gatherings, fill your plate once with salad first.', ''],
    ['Juice is sugar without the fibre. Eat the fruit instead.', ''],
    ['Nuts are healthy but small portions count. Count them out.', ''],
    ['Plain yogurt plus fruit beats flavoured yogurt.', ''],
    ['Read labels: calories per portion, not per pack.', ''],
    ['Hungry between meals? Raw vegetables are free.', ''],
    ['Sleep 7 to 8 hours. Tired days are hungry days.', ''],
    ['Stress eating? Walk, call someone, or drink tea first.', ''],
    ['Progress is more than kilos: clothes, energy and sleep count too.', ''],
    ['Plan your flex meal for the day you’ll go out.', ''],
    ['Your grocery list follows your plan. Shop once a week.', ''],
    ['Tap × on grocery items you already have at home.', ''],
    ['Taking a medication or have a condition? Check your plan with your doctor.', ''],
    ['One slow week isn’t failure. Keep showing up.', ''],
    ['Back up your data in Settings once in a while.', ''],
  ],
};
Object.keys(TIPS_MORE).forEach(k => { TIPS[k] = (TIPS[k] || []).concat(TIPS_MORE[k]); });


const BADGES = [
  // id, name EN, name AR, unit EN, unit AR, colour, glyph, levels
  ['first', 'Meal ticker', '', 'meals ticked', '', '#D2572B', 'plate', [1, 25, 100, 300]],
  ['fullday', 'Clean sweep', '', 'full days', '', '#D2572B', 'check', [1, 7, 30, 90]],
  ['streak', 'Streak', '', 'days in a row', '', '#F2A93B', 'flame', [3, 7, 21, 60]],
  ['water', 'Well watered', '', 'days at your water goal', '', '#5AB4E5', 'drop', [1, 7, 30, 90]],
  ['steps', 'Step it up', '', 'days at your steps goal', '', '#7A9A3A', 'steps', [1, 7, 30, 90]],
  ['weigh', 'On the scale', '', 'weigh-ins', '', '#7A9A3A', 'scale', [1, 10, 30, 60]],
  ['kg', 'Lighter', '', 'kg since Day 1', '', '#7A9A3A', 'scale', [1, 3, 5, 10]],
  ['photo', 'Snapshot', '', 'weekly photos', '', '#8A6BBE', 'camera', [1, 4, 12, 26]],
  ['cart', 'Cart champion', '', 'full shopping lists', '', '#8A6BBE', 'cart', [1, 4, 12, 26]],
  ['habit', 'Mindful eater', '', 'mindful days', '', '#D2572B', 'plate', [1, 7, 21, 60]]
];
const TIER_NAMES = [['Bronze', ''], ['Silver', ''], ['Gold', ''], ['Platinum', '']];
