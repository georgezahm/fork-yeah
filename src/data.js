/* Shawki data: foods you don't eat, grocery canon with La Valeur prices, extra-food list, tips, badges */
const PRICE_SOURCE = { store: 'La Valeur Mazraat Yachouh', date: '2026-11-29', currency: 'USD' };

const FOOD_CATS = [
  { id: 'seafood', en: 'Seafood', ar: 'ثمار البحر', foods: [
    ['salmon', 'Salmon', 'سلمون', /\bsalmon\b/],
    ['tuna', 'Tuna', 'تونة', /\btuna\b/],
    ['fish', 'Fish and sushi', 'سمك وسوشي', /\bfish\b|hammour|sea ?bass|sultan ibrahim|sushi|\bmaki\b|nigiri/],
    ['shrimp', 'Shrimp', 'قريدس', /shrimps?|prawns?/],
    ['shellfish', 'Shellfish and squid', 'محار وحبّار', /\bcrabs?\b|calamari|squid|lobster|mussels?|oysters?|clams?/]
  ] },
  { id: 'meat', en: 'Red meat', ar: 'لحوم حمراء', foods: [
    ['beef', 'Beef and burgers', 'لحم بقر وبرغر', /\bbeef\b|steak|\blahme?h?\b|burger/],
    ['minced', 'Kafta, kibbe and minced meat', 'كفتة وكبة ولحمة مفرومة', /minced|kafta|kofta|kibbe|kebbe|habra|meat ?balls?|daoud/],
    ['lamb', 'Lamb', 'لحم غنم', /\blamb\b|kharouf/],
    ['pork', 'Pork', 'لحم خنزير', /\bpork\b|bacon|\bham\b|salami/]
  ] },
  { id: 'poultry', en: 'Chicken and turkey', ar: 'دجاج وحبش', foods: [
    ['chicken', 'Chicken (taouk, shawarma)', 'دجاج (طاووق، شاورما)', /chicken|taouk|tawook|tawouk|escalo?pe|fajita|shawarma/],
    ['turkey', 'Turkey', 'حبش', /\bturkey\b/]
  ] },
  { id: 'eggs', en: 'Eggs', ar: 'بيض', foods: [
    ['eggs', 'Eggs and omelets', 'بيض وعجة', /\beggs?\b|omelet/]
  ] },
  { id: 'dairy', en: 'Milk and yogurt', ar: 'حليب ولبن', foods: [
    ['milk', 'Milk and laban', 'حليب ولبن', /\bmilk\b|\blaban\b/],
    ['yogurt', 'Yogurt', 'لبن زبادي', /yogh?o?u?rt?\b/],
    ['labneh', 'Labneh', 'لبنة', /labne/]
  ] },
  { id: 'cheese', en: 'Cheese', ar: 'أجبان', foods: [
    ['halloumi', 'Halloumi', 'حلوم', /hall?oum/],
    ['akkawi', 'Akkawi', 'عكاوي', /akk?awi/],
    ['feta', 'Feta', 'فيتا', /\bfeta\b/],
    ['mozzarella', 'Mozzarella', 'موزاريلا', /mozz?arell?a/],
    ['cottage', 'Cottage cheese', 'جبنة قريش', /cottage/],
    ['cheese', 'Other cheese (slices, parmesan)', 'أجبان أخرى', /\bcheese\b|bihar|\bmoni\b|parmesan/]
  ] },
  { id: 'grains', en: 'Bread, grains and potato', ar: 'خبز وحبوب وبطاطا', foods: [
    ['bread', 'Bread, pita and toast', 'خبز وتوست', /bread|\babaa\b|\bpita\b|toast|tannour|sourdough|tortilla|\bbuns?\b/],
    ['rice', 'Rice', 'رز', /\brice\b(?! ?cakes?)|\brez+\b/],
    ['ricecake', 'Rice cakes', 'كعك الرز', /rice ?cakes?/],
    ['pasta', 'Pasta', 'معكرونة', /pasta|spaghetti|penne|macaroni/],
    ['quinoa', 'Quinoa', 'كينوا', /quinoa/],
    ['bulgur', 'Bulgur and freekeh', 'برغل وفريكة', /bulgh?ur|burghul|freekeh|tabbouleh/],
    ['potato', 'Potatoes', 'بطاطا', /potato|batata|wedges|\bfries\b/]
  ] },
  { id: 'legumes', en: 'Beans and lentils', ar: 'بقوليات', foods: [
    ['lentils', 'Lentils and mjadara', 'عدس ومجدرة', /lentils?|mjadara/],
    ['chickpeas', 'Chickpeas and hummus', 'حمص', /chickpeas?|hummus|hommos|falafel/],
    ['beans', 'Beans, peas and edamame', 'فاصوليا وبازيلا', /\bbeans?\b|fasolia|edamame|termous|lupin|bazella|\bpeas\b/]
  ] },
  { id: 'nuts', en: 'Nuts', ar: 'مكسرات', foods: [
    ['almonds', 'Almonds', 'لوز', /almonds?/],
    ['walnuts', 'Walnuts', 'جوز', /walnuts?/],
    ['peanuts', 'Peanuts and peanut butter', 'فول سوداني', /peanuts?/],
    ['nuts', 'Other nuts and pesto', 'مكسرات أخرى وبيستو', /mixed nuts|cashews?|pistachios?|pesto|hazelnuts?/]
  ] },
  { id: 'fruit', en: 'Fruit', ar: 'فواكه', foods: [
    ['banana', 'Banana', 'موز', /bananas?/],
    ['apple', 'Apple', 'تفاح', /\bapples?\b/],
    ['citrus', 'Oranges and clementines', 'ليمون حلو وأفندي', /\boranges?\b|clementines?|mandarins?|grapefruit/],
    ['dates', 'Dates', 'تمر', /\bdates?\b/],
    ['berries', 'Berries', 'توت', /berr(y|ies)/]
  ] },
  { id: 'veg', en: 'Vegetables', ar: 'خضار', foods: [
    ['mushrooms', 'Mushrooms', 'فطر', /mushrooms?/],
    ['kale', 'Kale', 'كرنب', /\bkale\b/],
    ['spinach', 'Spinach', 'سبانخ', /spinach/],
    ['broccoli', 'Broccoli', 'بروكولي', /broccoli/],
    ['pepper', 'Bell peppers', 'فليفلة', /bell peppers?|capsicum/],
    ['zucchini', 'Zucchini', 'كوسا', /zucchini|courgette|kousa/],
    ['onion', 'Onion and garlic', 'بصل وثوم', /onions?|garlic|\btoum\b/],
    ['tomato', 'Tomatoes', 'بندورة', /tomato/],
    ['avocado', 'Avocado', 'أفوكادو', /avocado/],
    ['olives', 'Olives', 'زيتون', /\bolives?\b/],
    ['mloukhieh', 'Mloukhieh', 'ملوخية', /mloukh|molokh/]
  ] },
  { id: 'sweets', en: 'Sweets and snacks', ar: 'حلويات وسناكات', foods: [
    ['chocolate', 'Chocolate (Choco Prince, Tarbouch)', 'شوكولا', /chocolate|choco|cadbury|tarbouch|mignonette/],
    ['pudding', 'Pudding and cake', 'بودينغ وكيك', /pudding|(?<!rice )\bcakes?\b/],
    ['popcorn', 'Popcorn', 'بوشار', /popcorn/],
    ['puffs', 'Protein puffs', 'بروتين بافس', /protein puffs?/]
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
  ['protein', 'Protein', 'بروتين'], ['dairy', 'Dairy and cheese', 'ألبان وأجبان'], ['grains', 'Bread and grains', 'خبز وحبوب'],
  ['legumes', 'Beans and lentils', 'بقوليات'], ['veg', 'Vegetables and herbs', 'خضار وأعشاب'], ['fruit', 'Fruit', 'فواكه'],
  ['nuts', 'Nuts and oils', 'مكسرات وزيوت'], ['pantry', 'Pantry and sauces', 'مونة وصلصات'], ['treats', 'Treats', 'حلو'], ['other', 'Other', 'غير ذلك']
];
const CANON = [
  ['chicken', 'Chicken breast', 'صدر دجاج', 'protein', /chicken|taouk|tawook|tawouk|escalo?pe|fajita|shawarma/, 'chicken', { t: 'kg', perKg: 10.60, step: 250 }, 130],
  ['turkey', 'Turkey breast slices', 'شرائح حبش', 'protein', /\bturkey\b/, 'meat', { t: 'pack', size: 200, price: 8.99 }, 60],
  ['minced', 'Lean minced meat', 'لحمة مفرومة', 'protein', /minced|kafta|kofta|kibbe|habra|meat ?balls?/, 'meat', { t: 'kg', perKg: 10.00, step: 250 }, 120],
  ['beef', 'Lean beef', 'لحم بقر', 'protein', /\bbeef\b|\blahme?h?\b|burger patty/, 'meat', { t: 'kg', perKg: 11.00, step: 250 }, 100],
  ['salmon', 'Salmon', 'سلمون', 'protein', /\bsalmon\b/, 'fish', null, 120],
  ['tuna', 'Tuna in water', 'تونة بالماء', 'protein', /\btuna\b/, 'fish', null, 80],
  ['fish', 'White fish', 'سمك أبيض', 'protein', /\bfish\b/, 'fish', null, 150],
  ['shrimp', 'Shrimp', 'قريدس', 'protein', /shrimps?|prawns?/, 'fish', null, 150],
  ['eggs', 'Eggs', 'بيض', 'protein', /\beggs?\b|omelet/, 'egg', { t: 'count', size: 6, price: 1.44 }, 0],
  ['greek', 'Plain Greek yogurt', 'لبن يوناني', 'dairy', /greek yogh?o?u?rt?/, 'yogurt', { t: 'pack', size: 170, price: 1.41 }, 170],
  ['yogurt', 'Plain low-fat yogurt (laban)', 'لبن قليل الدسم', 'dairy', /yogh?o?u?rt?\b|\blaban\b/, 'yogurt', { t: 'pack', size: 1000, price: 2.57 }, 170],
  ['labneh', 'Labneh', 'لبنة', 'dairy', /labne/, 'bowl', { t: 'pack', size: 450, price: 3.16 }, 50],
  ['halloumi', 'Light halloumi', 'حلوم لايت', 'dairy', /hall?oum/, 'cheese', { t: 'pack', size: 200, price: 3.41 }, 50],
  ['akkawi', 'Light akkawi', 'عكاوي لايت', 'dairy', /akk?awi/, 'cheese', { t: 'pack', size: 200, price: 3.07 }, 50],
  ['feta', 'Feta cheese', 'جبنة فيتا', 'dairy', /\bfeta\b/, 'cheese', { t: 'pack', size: 400, price: 2.70 }, 40],
  ['mozzarella', 'Light mozzarella', 'موزاريلا لايت', 'dairy', /mozz?arell?a/, 'cheese', { t: 'pack', size: 200, price: 2.52 }, 40],
  ['cottage', 'Low-fat cottage cheese', 'جبنة قريش', 'dairy', /cottage/, 'bowl', null, 100],
  ['cheese', 'Light cheese slices', 'شرائح جبنة لايت', 'dairy', /bihar|\bmoni\b|cheese slices?|\bcheese\b/, 'cheese', null, 20],
  ['tortilla', 'Tortilla or oat bread', 'تورتيلا أو خبز شوفان', 'grains', /wraps?\b|tortilla|oat bread/, 'bread', { t: 'pack', size: 340, price: 1.84 }, 40],
  ['bun', 'Burger buns', 'خبز برغر', 'grains', /burger bun|\bbuns?\b/, 'bread', null, 30],
  ['toast', 'Whole-grain toast', 'توست حبوب كاملة', 'grains', /\btoast\b/, 'bread', null, 30],
  ['bread', 'Whole-wheat bread (abaa, pita)', 'خبز قمح كامل', 'grains', /bread|\babaa\b|\bpita\b|tannour|sourdough|markouk|choufen|shoufen|rghif|\bkaak\b/, 'bread', { t: 'pack', size: 450, price: 1.50 }, 40],
  ['ricecake', 'Plain rice cakes', 'كعك الرز', 'grains', /rice ?cakes?/, 'ricecake', null, 0],
  ['rice', 'Rice', 'رز', 'grains', /\brice\b|\brez+\b/, 'rice', { t: 'pack', size: 1000, price: 1.47, raw: 0.35 }, 80],
  ['quinoa', 'Quinoa', 'كينوا', 'grains', /quinoa/, 'rice', { t: 'pack', size: 500, price: 4.63, raw: 0.37 }, 60],
  ['pasta', 'Whole-wheat pasta', 'معكرونة قمح كامل', 'grains', /pasta|spaghetti|penne|macaroni|noodles/, 'pasta', { t: 'pack', size: 500, price: 2.32, raw: 0.4 }, 100],
  ['bulgur', 'Bulgur', 'برغل', 'grains', /bulgh?ur|burghul|tabbouleh/, 'rice', { t: 'pack', size: 900, price: 1.32, raw: 0.4 }, 30],
  ['potato', 'Potatoes', 'بطاطا', 'grains', /potato|batata|wedges/, 'potato', { t: 'kg', perKg: 1.56, step: 500, each: 200 }, 120],
  ['mjadara', 'Mjadara (lentils and rice or bulgur)', 'مجدرة', 'legumes', /mjadara|mujadara|mudardara/, 'lentils', null, 220],
  ['lentils', 'Lentils', 'عدس', 'legumes', /lentils?/, 'lentils', { t: 'pack', size: 900, price: 1.66, raw: 0.4 }, 100],
  ['foul', 'Fava beans (foul)', 'فول', 'legumes', /\bfoul\b|\bfool\b|fava/, 'lentils', null, 150],
  ['chickpeas', 'Chickpeas', 'حمص حب', 'legumes', /chickpeas?/, 'lentils', { t: 'pack', size: 900, price: 2.01, raw: 0.45 }, 60],
  ['hummus', 'Hummus', 'حمص بطحينة', 'legumes', /hummus|hommos/, 'hummus', { t: 'pack', size: 400, price: 1.52 }, 30],
  ['whitebeans', 'White beans (fasolia)', 'فاصوليا بيضاء', 'legumes', /white beans|fasolia/, 'lentils', { t: 'pack', size: 1000, price: 2.50, raw: 0.45 }, 130],
  ['peas', 'Peas (bazella)', 'بازيلا', 'legumes', /bazella|\bpeas\b/, 'leaf', { t: 'kg', perKg: 3.34, step: 500 }, 80],
  ['edamame', 'Edamame', 'إدامامي', 'legumes', /edamame/, 'leaf', null, 130],
  ['termous', 'Termous', 'ترمس', 'legumes', /termous|lupin/, 'lentils', null, 150],
  ['tomsauce', 'Tomato sauce', 'صلصة بندورة', 'pantry', /tomato sauce/, 'jar', null, 100],
  ['salad', 'Lettuce and salad greens', 'خس وخضار سلطة', 'veg', /lettuce|salad|fattoush/, 'leaf', { t: 'piece', price: 1.28, uses: 3 }, 0],
  ['cucumber', 'Cucumbers', 'خيار', 'veg', /cucumbe?r?s?\b|cucumbe/, 'cucumber', { t: 'kg', perKg: 1.96, step: 500, each: 120 }, 80],
  ['tomato', 'Tomatoes', 'بندورة', 'veg', /tomato/, 'tomato', { t: 'kg', perKg: 2.38, step: 500, each: 150 }, 80],
  ['carrot', 'Carrots', 'جزر', 'veg', /carrots?/, 'carrot', { t: 'kg', perKg: 1.12, step: 500, each: 100 }, 100],
  ['onion', 'Onions', 'بصل', 'veg', /onions?/, 'onion', { t: 'kg', perKg: 1.22, step: 500, each: 150 }, 50],
  ['garlic', 'Garlic', 'ثوم', 'veg', /garlic|\btoum\b/, 'onion', { t: 'piece', price: 2.23, uses: 10 }, 0],
  ['zucchini', 'Zucchini', 'كوسا', 'veg', /zucchini/, 'cucumber', { t: 'kg', perKg: 2.28, step: 500, each: 150 }, 80],
  ['pepper', 'Bell peppers', 'فليفلة', 'veg', /bell peppers?/, 'pepper', { t: 'kg', perKg: 3.48, step: 500, each: 170 }, 80],
  ['broccoli', 'Broccoli', 'بروكولي', 'veg', /broccoli/, 'broccoli', { t: 'kg', perKg: 3.34, step: 500 }, 90],
  ['spinach', 'Spinach', 'سبانخ', 'veg', /spinach/, 'leaf', { t: 'kg', perKg: 2.22, step: 500 }, 50],
  ['mushrooms', 'Mushrooms', 'فطر', 'veg', /mushrooms?/, 'mushroom', { t: 'pack', size: 200, price: 1.90 }, 50],
  ['kale', 'Kale', 'كرنب', 'veg', /\bkale\b/, 'leaf', { t: 'piece', price: 1.11, uses: 2 }, 0],
  ['mloukhieh', 'Mloukhieh', 'ملوخية', 'veg', /mloukh/, 'leaf', null, 200],
  ['herbs', 'Parsley and mint', 'بقدونس ونعنع', 'veg', /parsley|\bmint\b|herbs/, 'leaf', null, 0],
  ['radish', 'Radishes', 'فجل', 'veg', /radish/, 'tomato', null, 0],
  ['lemon', 'Lemons', 'حامض', 'veg', /lemons?/, 'lemon', { t: 'kg', perKg: 1.42, step: 500, each: 100 }, 30],
  ['avocado', 'Avocado', 'أفوكادو', 'veg', /avocado/, 'avocado', { t: 'kg', perKg: 4.88, step: 500, each: 200 }, 30],
  ['vegmix', 'Mixed vegetables', 'خضار مشكّلة', 'veg', /\bveg(?:gie|etable)?s?\b|\bstew\b|leafy greens/, 'leaf', null, 150],
  ['cranberries', 'Dried cranberries', 'توت بري مجفف', 'fruit', /cranberr/, 'berries', null, 20],
  ['berries', 'Berries', 'توت', 'fruit', /berr(y|ies)/, 'berries', { t: 'pack', size: 125, price: 5.30 }, 75],
  ['banana', 'Bananas', 'موز', 'fruit', /bananas?/, 'banana', { t: 'kg', perKg: 0.90, step: 500, each: 120 }, 0],
  ['apple', 'Apples', 'تفاح', 'fruit', /\bapples?\b/, 'apple', { t: 'kg', perKg: 2.42, step: 500, each: 150 }, 0],
  ['orange', 'Oranges', 'ليمون حلو', 'fruit', /\boranges?\b/, 'orange', { t: 'kg', perKg: 1.60, step: 500, each: 180 }, 0],
  ['clementine', 'Clementines', 'أفندي', 'fruit', /clementines?/, 'orange', { t: 'kg', perKg: 1.68, step: 500, each: 80 }, 0],
  ['dates', 'Dates', 'تمر', 'fruit', /\bdates?\b/, 'dates', { t: 'kg', perKg: 1.26, step: 500, each: 10 }, 0],
  ['fruitany', 'Fruit of your choice', 'فاكهة على ذوقك', 'fruit', /\bfruits?\b(?! salad)/, 'apple', null, 0],
  ['almonds', 'Almonds', 'لوز', 'nuts', /almonds?/, 'nuts', { t: 'pack', size: 100, price: 4.39 }, 12],
  ['walnuts', 'Walnuts', 'جوز', 'nuts', /walnuts?/, 'nuts', { t: 'pack', size: 200, price: 2.69 }, 12],
  ['mixednuts', 'Mixed nuts', 'مكسرات مشكلة', 'nuts', /mixed nuts/, 'nuts', { t: 'pack', size: 35, price: 0.76 }, 20],
  ['pb', 'Peanut butter', 'زبدة فول سوداني', 'nuts', /peanut butter/, 'jar', null, 15],
  ['seeds', 'Mixed seeds', 'بزورات مشكّلة', 'nuts', /\bseeds\b/, 'nuts', null, 5],
  ['oil', 'Olive oil', 'زيت زيتون', 'nuts', /olive oil|\boil\b/, 'oil', { t: 'pack', size: 500, price: 7.38 }, 5],
  ['olives', 'Olives', 'زيتون', 'nuts', /\bolives?\b/, 'olive', { t: 'pack', size: 500, price: 0.56 }, 20],
  ['pesto', 'Pesto', 'بيستو', 'pantry', /pesto/, 'jar', null, 5],
  ['zaatar', 'Za’atar', 'زعتر', 'pantry', /za.?atar/, 'jar', null, 3],
  ['sumac', 'Sumac', 'سماق', 'pantry', /sumac/, 'jar', { t: 'pack', size: 50, price: 1.84 }, 2],
  ['mustard', 'Mustard', 'خردل', 'pantry', /mustard/, 'jar', null, 5],
  ['ketchup', 'Ketchup', 'كاتشب', 'pantry', /ketchup/, 'jar', null, 5],
  ['salsa', 'Salsa', 'صلصة سالسا', 'pantry', /salsa/, 'jar', null, 30],
  ['pickles', 'Pickles', 'كبيس', 'pantry', /pickles?/, 'jar', null, 30],
  ['balsamic', 'Balsamic vinegar', 'خل بلسميك', 'pantry', /balsamic/, 'jar', null, 5],
  ['darkchoc', 'Dark chocolate', 'شوكولا داكنة', 'treats', /dark chocolate|mignonette/, 'choco', { t: 'each', price: 1.71 }, 0],
  ['chocoprince', 'Choco Prince', 'شوكو برنس', 'treats', /choco ?prince/, 'choco', { t: 'count', size: 6, price: 2.47 }, 0],
  ['cadbury', 'Cadbury snack', 'كادبوري', 'treats', /cadbury/, 'choco', { t: 'each', price: 0.81 }, 0],
  ['tarbouch', 'Tarbouch', 'طربوش', 'treats', /tarbouch/, 'choco', null, 0],
  ['popcorn', 'Popcorn', 'بوشار', 'treats', /popcorn/, 'popcorn', null, 0],
  ['pudding', 'Pudding (Ehrmann)', 'بودينغ', 'treats', /pudding/, 'pudding', { t: 'each', price: 2.99 }, 0],
  ['puffs', 'Protein puffs', 'بروتين بافس', 'treats', /protein puffs?/, 'popcorn', null, 0],
  ['cake', 'Homemade plain cake', 'كيك بيتي', 'treats', /plain cake/, 'pudding', null, 0]
].map(a => ({ id: a[0], en: a[1], ar: a[2], cat: a[3], kw: a[4], icon: a[5], buy: a[6], use: a[7] }));

/* Extra foods: about 1,000 typical portions, approximate calories */
const FOOD_DB = (/*FOODS*/).map(a => ({ en: a[0], ar: '', k: a[1], icon: a[2] }));

/* Shawki's tips. Picked by context, never by AI. */
const TIPS = {
  morning: [
    ['Morning! A glass of water before breakfast wakes up your body.', 'صباح الخير! كبّاية مي قبل الفطور بتفيّق جسمك.'],
    ['Breakfast first, phone second. Your day starts better that way.', 'الفطور أول، والتلفون بعدين. نهارك بيبلش أحسن.'],
    ['Eat slowly this morning. It takes 20 minutes to feel full.', 'كول على مهلك. الشبع بياخد 20 دقيقة.'],
    ['Today is a new plate. Yesterday is done.', 'اليوم صحن جديد. مبارح خلص.'],
    ['Take the stairs once today. Small wins count.', 'طلاع الدرج مرة اليوم. الإنجازات الصغيرة بتحسب.'],
    ['Pack your snack now so you are ready at 11.', 'حضّر السناك هلق لتكون جاهز عالـ11.']
  ],
  midday: [
    ['Lunch time is coming. Fill half your plate with salad.', 'قرب الغدا. عبّي نص صحنك سلطة.'],
    ['Feeling tired? Try a 10-minute walk after lunch.', 'تعبان؟ جرّب مشوار 10 دقايق بعد الغدا.'],
    ['Thirsty often feels like hungry. Drink water first.', 'العطش أوقات بيشبه الجوع. اشرب مي أول.'],
    ['You are doing great. Keep the rhythm going.', 'ماشي تمام. كفّي على هالإيقاع.'],
    ['Lemon and spices add taste with no extra calories.', 'الحامض والبهارات بيزيدوا طعمة بلا سعرات.']
  ],
  evening: [
    ['Evening! Dinner is light today. Enjoy every bite.', 'مسا الخير! العشا خفيف اليوم. استمتع بكل لقمة.'],
    ['Try to finish eating 2 to 3 hours before bed.', 'حاول تخلص أكل قبل النوم بساعتين لتلاتة.'],
    ['Good sleep helps you lose weight. Aim for 7 hours.', 'النوم المنيح بيساعد بالتنحيف. حاول 7 ساعات.'],
    ['Craving something sweet? A cup of tea with cinnamon helps.', 'بدك شي حلو؟ كبّاية شاي مع قرفة بتساعد.'],
    ['Look at what you did today. That is progress.', 'شوف شو عملت اليوم. هيدا تقدّم.']
  ],
  water: [
    ['Your water is behind. Grab a glass now.', 'المي ناقصة. خود كبّاية هلق.'],
    ['Keep a bottle on your desk. You will drink more without trying.', 'خلّي قنينة مي عالمكتب. رح تشرب أكتر بلا ما تنتبه.'],
    ['Halfway on water. Keep sipping.', 'وصلت لنص المي. كفّي.']
  ],
  steps: [
    ['A short walk now gets you closer to your steps goal.', 'مشوار قصير هلق بيقرّبك من هدف الخطوات.'],
    ['Walk while you talk on the phone. Easy steps.', 'امشي وإنت عم تحكي عالتلفون. خطوات سهلة.'],
    ['Park a bit further today. Extra steps for free.', 'صفّ السيارة أبعد شوي اليوم. خطوات زيادة ببلاش.']
  ],
  streak: [
    ['{n} days in a row. That is a real habit forming.', '{n} أيام ورا بعض. هيدي عادة عم تتكوّن.'],
    ['Your streak is {n} days. Let us make it {m}.', 'سلسلتك {n} أيام. يلا نخليها {m}.']
  ],
  back: [
    ['Welcome back! One missed day changes nothing. Start with breakfast.', 'أهلا فيك! يوم واحد ما بيغيّر شي. بلّش بالفطور.'],
    ['Good to see you again. Today counts more than yesterday.', 'منيح إنك رجعت. اليوم أهم من مبارح.']
  ],
  done: [
    ['All plates done today. Proud of you!', 'خلصت كل الصحون اليوم. فخورين فيك!'],
    ['Full day done. Rest well, tomorrow is another good one.', 'خلص النهار كامل. ارتاح، بكرا نهار حلو كمان.']
  ],
  general: [
    ['Cook once, eat twice. Make extra chicken for tomorrow.', 'اطبخ مرة وكول مرتين. زيد دجاج لبكرا.'],
    ['Measure your oil with a spoon. Oil adds up fast.', 'قيس الزيت بالمعلقة. الزيت بيزيد بسرعة.'],
    ['Weigh yourself once a week, same day, same time.', 'اوزن حالك مرة بالأسبوع، نفس اليوم ونفس الوقت.'],
    ['Plan your flex meal for your biggest social night.', 'خطط وجبتك الحرة لأكبر سهرة عندك.'],
    ['Shopping today? Stick to your list and skip the snack aisle.', 'رايح تتسوق؟ التزم باللائحة وما تمرق بقسم السناكات.'],
    ['Grilled, baked or boiled beats fried every time.', 'المشوي والمخبوز والمسلوق أحسن من المقلي دايما.'],
    ['Use a smaller plate. Same food, feels like more.', 'استعمل صحن أصغر. نفس الأكل، بيبين أكتر.'],
    ['Protein at every meal keeps you full longer.', 'البروتين بكل وجبة بيخليك شبعان أكتر.']
  ]
};

const BADGES = [
  // id, name EN, name AR, unit EN, unit AR, colour, glyph, levels
  ['first', 'Meal ticker', 'مسجّل الوجبات', 'meals ticked', 'وجبة مسجّلة', '#D2572B', 'plate', [1, 25, 100, 300]],
  ['fullday', 'Clean sweep', 'نهار كامل', 'full days', 'نهار كامل', '#D2572B', 'check', [1, 7, 30, 90]],
  ['streak', 'Streak', 'ورا بعض', 'days in a row', 'يوم ورا بعض', '#F2A93B', 'flame', [3, 7, 21, 60]],
  ['water', 'Well watered', 'مرتوي', 'days at your water goal', 'يوم بهدف المي', '#5AB4E5', 'drop', [1, 7, 30, 90]],
  ['steps', 'Step it up', 'خطوة لقدام', 'days at your steps goal', 'يوم بهدف الخطوات', '#7A9A3A', 'steps', [1, 7, 30, 90]],
  ['weigh', 'On the scale', 'عالميزان', 'weigh-ins', 'وزنة', '#7A9A3A', 'scale', [1, 10, 30, 60]],
  ['kg', 'Lighter', 'أخف', 'kg since Day 1', 'كغ من أول يوم', '#7A9A3A', 'scale', [1, 3, 5, 10]],
  ['photo', 'Snapshot', 'صورة', 'weekly photos', 'صورة أسبوعية', '#8A6BBE', 'camera', [1, 4, 12, 26]],
  ['cart', 'Cart champion', 'بطل التسوق', 'full shopping lists', 'لائحة تسوق كاملة', '#8A6BBE', 'cart', [1, 4, 12, 26]]
];
const TIER_NAMES = [['Bronze', 'برونزي'], ['Silver', 'فضي'], ['Gold', 'ذهبي'], ['Platinum', 'بلاتيني']];
