/* Shawki data: foods you don't eat, grocery canon with La Valeur prices, extra-food list, tips, badges */
const PRICE_SOURCE = { store: 'La Valeur Mazraat Yachouh', date: '2026-11-29', currency: 'USD' };

const FOOD_CATS = [
  { id: 'seafood', en: 'Seafood', ar: 'مأكولات بحرية', foods: [
    ['salmon', 'Salmon', 'سلمون', /\bsalmon\b/],
    ['tuna', 'Tuna', 'تونة', /\btuna\b/],
    ['fish', 'Fish and sushi', 'سمك وسوشي', /\bfish\b|hammour|sea ?bass|sultan ibrahim|sushi|\bmaki\b|nigiri/],
    ['shrimp', 'Shrimp', 'قريدس (روبيان)', /shrimps?|prawns?/],
    ['shellfish', 'Shellfish and squid', 'محار وحبّار', /\bcrabs?\b|calamari|squid|lobster|mussels?|oysters?|clams?/]
  ] },
  { id: 'meat', en: 'Red meat', ar: 'لحوم حمراء', foods: [
    ['beef', 'Beef and burgers', 'لحم بقر وبرغر', /\bbeef\b|steak|\blahme?h?\b|burger/],
    ['minced', 'Kafta, kibbe and minced meat', 'كفتة وكبة ولحم مفروم', /minced|kafta|kofta|kibbe|kebbe|habra|meat ?balls?|daoud/],
    ['lamb', 'Lamb', 'لحم غنم', /\blamb\b|kharouf/],
    ['pork', 'Pork', 'لحم خنزير', /\bpork\b|bacon|\bham\b|salami/]
  ] },
  { id: 'poultry', en: 'Chicken and turkey', ar: 'دجاج وديك رومي', foods: [
    ['chicken', 'Chicken (taouk, shawarma)', 'دجاج (طاووق، شاورما)', /chicken|taouk|tawook|tawouk|escalo?pe|fajita|shawarma/],
    ['turkey', 'Turkey', 'ديك رومي', /\bturkey\b/]
  ] },
  { id: 'eggs', en: 'Eggs', ar: 'بيض', foods: [
    ['eggs', 'Eggs and omelets (also cakes, pancakes, mayo)', 'بيض وأومليت (وأيضاً الكيك والبانكيك والمايونيز)', /\beggs?\b|omelet|(?<!rice )\bcakes?\b|pancakes?|crepes?|\bmayo|brioche|muffins?/]
  ] },
  { id: 'dairy', en: 'Milk and yogurt', ar: 'حليب وزبادي', foods: [
    ['milk', 'Milk and laban (also pudding, milk chocolate, lattes)', 'حليب ولبن (وأيضاً المهلبية وشوكولا الحليب واللاتيه)', /\bmilk\b|\blaban\b|pudding|chocolate|choco|latte|cappuccino|\bcream\b|bechamel|béchamel/],
    ['yogurt', 'Yogurt', 'زبادي', /yogh?o?u?rt?\b/],
    ['labneh', 'Labneh', 'لبنة', /labne/]
  ] },
  { id: 'cheese', en: 'Cheese', ar: 'أجبان', foods: [
    ['halloumi', 'Halloumi', 'حلوم', /hall?oum/],
    ['akkawi', 'Akkawi', 'عكاوي', /akk?awi/],
    ['feta', 'Feta', 'فيتا', /\bfeta\b/],
    ['mozzarella', 'Mozzarella', 'موزاريلا', /mozz?arell?a/],
    ['cottage', 'Cottage cheese', 'جبنة قريش (كوتج)', /cottage/],
    ['cheese', 'Other cheese (slices, parmesan)', 'أجبان أخرى (شرائح، بارميزان)', /\bcheese\b|bihar|\bmoni\b|parmesan/]
  ] },
  { id: 'grains', en: 'Bread, grains and potato', ar: 'خبز وحبوب وبطاطا', foods: [
    ['bread', 'Bread, pita and toast', 'خبز وكعك وتوست', /bread|\babaa\b|\bpita\b|toast|tannour|sourdough|tortilla|\bbuns?\b/],
    ['rice', 'Rice', 'أرز', /\brice\b(?! ?cakes?)|\brez+\b/],
    ['ricecake', 'Rice cakes', 'كعك الأرز', /rice ?cakes?/],
    ['pasta', 'Pasta', 'معكرونة', /pasta|spaghetti|penne|macaroni/],
    ['quinoa', 'Quinoa', 'كينوا', /quinoa/],
    ['bulgur', 'Burghul and freekeh', 'برغل وفريكة', /bulgh?ur|burghul|freekeh|tabbouleh/],
    ['potato', 'Potatoes', 'بطاطا', /potato|batata|wedges|\bfries\b/],
    ['gluten', 'Gluten (wheat, bread, pasta, cakes, oats)', 'غلوتين (قمح، خبز، معكرونة، كيك، شوفان)', /bread|\babaa\b|\bpita\b|toast|tannour|sourdough|tortilla|\bbuns?\b|wheat|flour|pasta|spaghetti|penne|macaroni|noodles?|bulgh?ur|burghul|freekeh|tabbouleh|couscous|(?<!rice )\bcakes?\b|biscuits?|cookies?|crackers?|ka.?ak|man.?ou?she|croissant|\boats?\b|granola|muesli|cereal|pancakes?|muffins?|wraps?/]
  ] },
  { id: 'legumes', en: 'Beans and lentils', ar: 'بقوليات وعدس', foods: [
    ['lentils', 'Lentils and mujadara', 'عدس ومجدّرة', /lentils?|mjadara|mujadd?ara/],
    ['chickpeas', 'Chickpeas and hummus', 'حمّص', /chickpeas?|hummus|hommos|falafel/],
    ['beans', 'Beans, peas and edamame', 'فاصوليا وبازيلاء وإدامامي', /\bbeans?\b|fasolia|edamame|termous|lupin|bazella|\bpeas\b/]
  ] },
  { id: 'nuts', en: 'Nuts', ar: 'مكسرات', foods: [
    ['almonds', 'Almonds', 'لوز', /almonds?/],
    ['walnuts', 'Walnuts', 'جوز', /walnuts?/],
    ['peanuts', 'Peanuts and peanut butter', 'فول سوداني وزبدته', /peanuts?/],
    ['nuts', 'Other nuts and pesto', 'مكسرات أخرى وبيستو', /mixed nuts|cashews?|pistachios?|pesto|hazelnuts?/],
    ['sesame', 'Sesame (tahini, hummus, za’atar, halawa)', 'سمسم (طحينة، حمّص، زعتر، حلاوة)', /sesame|tahin|tarator|za.?atar|hummus|hommos|halawa|halva|baba ?gh?an|moutabb?al|mutabb?al|falafel/]
  ] },
  { id: 'fruit', en: 'Fruit', ar: 'فواكه', foods: [
    ['banana', 'Banana', 'موز', /bananas?/],
    ['apple', 'Apple', 'تفاح', /\bapples?\b/],
    ['citrus', 'Oranges and clementines', 'برتقال وأفندي', /\boranges?\b|clementines?|mandarins?|grapefruit/],
    ['dates', 'Dates', 'تمر', /\bdates?\b/],
    ['berries', 'Berries', 'توتيات', /berr(y|ies)/]
  ] },
  { id: 'veg', en: 'Vegetables', ar: 'خضار', foods: [
    ['mushrooms', 'Mushrooms', 'فطر', /mushrooms?/],
    ['kale', 'Kale', 'كيل', /\bkale\b/],
    ['spinach', 'Spinach', 'سبانخ', /spinach/],
    ['broccoli', 'Broccoli', 'بروكلي', /broccoli/],
    ['pepper', 'Bell peppers', 'فليفلة حلوة', /bell peppers?|capsicum/],
    ['zucchini', 'Zucchini', 'كوسا', /zucchini|courgette|kousa/],
    ['onion', 'Onion and garlic', 'بصل وثوم', /onions?|garlic|\btoum\b/],
    ['tomato', 'Tomatoes', 'طماطم', /tomato/],
    ['avocado', 'Avocado', 'أفوكادو', /avocado/],
    ['olives', 'Olives', 'زيتون', /\bolives\b|\bolive\b(?!\s*oil)/],
    ['mloukhieh', 'Mloukhieh', 'ملوخية', /mloukh|molokh/]
  ] },
  { id: 'sweets', en: 'Sweets and snacks', ar: 'حلويات وسناكات', foods: [
    ['chocolate', 'Chocolate (Choco Prince, Tarbouch)', 'شوكولا (شوكو برنس، طربوش)', /chocolate|choco|cadbury|tarbouch|mignonette/],
    ['pudding', 'Pudding and cake', 'مهلبية وكيك', /pudding|(?<!rice )\bcakes?\b/],
    ['lightpops', 'Light ice pops', 'بوظة مثلّجة خفيفة', /light pops?|ice pops?/],
    ['grapeful', 'Grapeful protein bar', 'لوح بروتين غريبفول', /grapeful|protein bar/],
    ['popcorn', 'Popcorn', 'فوشار', /popcorn/],
    ['puffs', 'Protein puffs', 'سناك بروتين منفوخ', /protein puffs?/]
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
  ['legumes', 'Beans and lentils', 'بقوليات وعدس'], ['veg', 'Vegetables and herbs', 'خضار وأعشاب'], ['fruit', 'Fruit', 'فواكه'],
  ['nuts', 'Nuts and oils', 'مكسرات وزيوت'], ['pantry', 'Pantry and sauces', 'مؤونة وصلصات'], ['treats', 'Treats', 'حلويات'], ['other', 'Other', 'أخرى']
];
const UNIT_WORD = { popcorn: ['cup', 'cups'], lightpops: ['pop', 'pops'], grapeful: ['bar', 'bars'], puffs: ['bag', 'bags'], pudding: ['pot', 'pots'], tarbouch: ['bar', 'bars'] };
const CANON = [
  ['chicken', 'Chicken breast', 'صدر دجاج', 'protein', /chicken|taouk|tawook|tawouk|escalo?pe|fajita|shawarma/, 'chicken', { t: 'kg', perKg: 10.60, step: 250 }, 130],
  ['turkey', 'Turkey breast slices', 'شرائح صدر ديك رومي', 'protein', /\bturkey\b/, 'meat', { t: 'pack', size: 200, price: 8.99 }, 60],
  ['minced', 'Lean minced meat', 'لحم مفروم قليل الدهن', 'protein', /minced|kafta|kofta|kibbe|habra|meat ?balls?/, 'meat', { t: 'kg', perKg: 10.00, step: 250 }, 120],
  ['beef', 'Lean beef', 'لحم بقر قليل الدهن', 'protein', /\bbeef\b|\blahme?h?\b|burger patty/, 'meat', { t: 'kg', perKg: 11.00, step: 250 }, 100],
  ['salmon', 'Salmon', 'سلمون', 'protein', /\bsalmon\b/, 'fish', { t: 'pack', size: 400, price: 9.50 }, 120],
  ['tuna', 'Tuna in water', 'تونة بالماء', 'protein', /\btuna\b/, 'fish', { t: 'count', size: 1, price: 1.85 }, 80],
  ['fish', 'White fish', 'سمك أبيض', 'protein', /\bfish\b/, 'fish', null, 150],
  ['shrimp', 'Shrimp', 'قريدس (روبيان)', 'protein', /shrimps?|prawns?/, 'fish', null, 150],
  ['eggs', 'Eggs', 'بيض', 'protein', /\beggs?\b|omelet/, 'egg', { t: 'count', size: 6, price: 1.44 }, 0],
  ['greek', 'Plain Greek yogurt', 'زبادي يوناني سادة', 'dairy', /greek yogh?o?u?rt?/, 'yogurt', { t: 'pack', size: 170, price: 1.41 }, 170],
  ['yogurt', 'Plain low-fat yogurt (laban)', 'زبادي قليل الدسم سادة', 'dairy', /yogh?o?u?rt?\b|\blaban\b/, 'yogurt', { t: 'pack', size: 1000, price: 2.57 }, 170],
  ['labneh', 'Labneh', 'لبنة', 'dairy', /labne/, 'bowl', { t: 'pack', size: 450, price: 3.16 }, 50],
  ['halloumi', 'Light halloumi', 'حلوم لايت', 'dairy', /hall?oum/, 'cheese', { t: 'pack', size: 200, price: 3.41 }, 50],
  ['akkawi', 'Light akkawi', 'عكاوي لايت', 'dairy', /akk?awi/, 'cheese', { t: 'pack', size: 200, price: 3.07 }, 50],
  ['feta', 'Feta cheese', 'جبنة فيتا', 'dairy', /\bfeta\b/, 'cheese', { t: 'pack', size: 400, price: 2.70 }, 40],
  ['parmesan', 'Parmesan', 'جبنة بارميزان', 'dairy', /parmesan/, 'cheese', { t: 'pack', size: 200, price: 4.20 }, 5],
  ['milk', 'Low-fat milk', 'حليب قليل الدسم', 'dairy', /\bmilk\b/, 'yogurt', { t: 'pack', size: 1000, price: 1.60 }, 240],
  ['mozzarella', 'Light mozzarella', 'موزاريلا لايت', 'dairy', /mozz?arell?a/, 'cheese', { t: 'pack', size: 200, price: 2.52 }, 40],
  ['cottage', 'Low-fat cottage cheese', 'جبنة قريش قليلة الدسم', 'dairy', /cottage/, 'bowl', null, 100],
  ['cheese', 'Light cheese slices', 'شرائح جبنة لايت', 'dairy', /bihar|\bmoni\b|cheese slices?|\bcheese\b/, 'cheese', null, 20],
  ['oats', 'Oats', 'شوفان', 'grains', /\boats?\b(?! bread)/, 'bread', { t: 'pack', size: 500, price: 2.40 }, 80],
  ['tortilla', 'Tortilla or oat bread', 'تورتيلا أو خبز شوفان', 'grains', /wraps?\b|tortilla|oat bread/, 'bread', { t: 'pack', size: 340, price: 1.84 }, 40],
  ['bun', 'Burger buns', 'خبز برغر', 'grains', /burger bun|\bbuns?\b/, 'bread', null, 30],
  ['toast', 'Whole-grain toast', 'توست حبوب كاملة', 'grains', /\btoasts?\b/, 'bread', null, 30],
  ['bread', 'Whole-wheat bread (abaa, pita)', 'خبز قمح كامل (أسمر)', 'grains', /bread|\babaa\b|\bpita\b|tannour|sourdough|markouk|choufen|shoufen|rghif|\bkaak\b/, 'bread', { t: 'pack', size: 450, price: 1.50 }, 40],
  ['ricecake', 'Plain rice cakes', 'كعك أرز سادة', 'grains', /rice ?cakes?/, 'ricecake', null, 0],
  ['rice', 'Rice', 'أرز', 'grains', /\brice\b|\brez+\b/, 'rice', { t: 'pack', size: 1000, price: 1.47, raw: 0.35 }, 80],
  ['quinoa', 'Quinoa', 'كينوا', 'grains', /quinoa/, 'rice', { t: 'pack', size: 500, price: 4.63, raw: 0.37 }, 60],
  ['pasta', 'Whole-wheat pasta', 'معكرونة قمح كامل', 'grains', /pasta|spaghetti|penne|macaroni|noodles/, 'pasta', { t: 'pack', size: 500, price: 2.32, raw: 0.4 }, 100],
  ['bulgur', 'Burghul', 'برغل', 'grains', /bulgh?ur|burghou?l|tabbouleh/, 'rice', { t: 'pack', size: 900, price: 1.32, raw: 0.4 }, 30],
  ['potato', 'Potatoes', 'بطاطا', 'grains', /potato|batata|wedges/, 'potato', { t: 'kg', perKg: 1.56, step: 500, each: 200 }, 120],
  ['mjadara', 'Mujadara (lentils and rice or burghul)', 'مجدّرة (عدس مع أرز أو برغل)', 'legumes', /mjadara|mujadd?ara|mudardara/, 'lentils', null, 220],
  ['lentils', 'Lentils', 'عدس', 'legumes', /lentils?/, 'lentils', { t: 'pack', size: 900, price: 1.66, raw: 0.4 }, 100],
  ['foul', 'Fava beans (foul)', 'فول مدمّس', 'legumes', /\bfoul\b|\bfool\b|fava|\bful\b/, 'lentils', { t: 'pack', size: 400, price: 1.20 }, 150],
  ['chickpeas', 'Chickpeas', 'حمّص حب', 'legumes', /chickpeas?/, 'lentils', { t: 'pack', size: 900, price: 2.01, raw: 0.45 }, 60],
  ['hummus', 'Hummus', 'حمّص بطحينة', 'legumes', /hummus|hommos/, 'hummus', { t: 'pack', size: 400, price: 1.52 }, 30],
  ['whitebeans', 'White beans (fasolia)', 'فاصوليا بيضاء', 'legumes', /white beans|fasolia/, 'lentils', { t: 'pack', size: 1000, price: 2.50, raw: 0.45 }, 130],
  ['peas', 'Peas (bazella)', 'بازيلاء', 'legumes', /bazella|\bpeas\b/, 'leaf', { t: 'kg', perKg: 3.34, step: 500 }, 80],
  ['edamame', 'Edamame', 'إدامامي', 'legumes', /edamame/, 'leaf', null, 130],
  ['termous', 'Termous', 'ترمس', 'legumes', /termous|lupin/, 'lentils', null, 150],
  ['tomsauce', 'Tomato sauce', 'صلصة طماطم', 'pantry', /tomato sauce/, 'jar', { t: 'pack', size: 500, price: 1.30 }, 100],
  ['salad', 'Lettuce and salad greens', 'خس وخضار سلطة', 'veg', /lettuce|salad|fattoush/, 'leaf', { t: 'piece', price: 1.28, uses: 3 }, 0],
  ['cucumber', 'Cucumbers', 'خيار', 'veg', /cucumbe?r?s?\b|cucumbe/, 'cucumber', { t: 'kg', perKg: 1.96, step: 500, each: 120 }, 80],
  ['tomato', 'Tomatoes', 'طماطم', 'veg', /tomato/, 'tomato', { t: 'kg', perKg: 2.38, step: 500, each: 150 }, 80],
  ['carrot', 'Carrots', 'جزر', 'veg', /carrots?/, 'carrot', { t: 'kg', perKg: 1.12, step: 500, each: 100 }, 100],
  ['onion', 'Onions', 'بصل', 'veg', /onions?/, 'onion', { t: 'kg', perKg: 1.22, step: 500, each: 150 }, 50],
  ['garlic', 'Garlic', 'ثوم', 'veg', /garlic|\btoum\b/, 'onion', { t: 'piece', price: 2.23, uses: 10 }, 0],
  ['zucchini', 'Zucchini', 'كوسا', 'veg', /zucchini/, 'cucumber', { t: 'kg', perKg: 2.28, step: 500, each: 150 }, 80],
  ['pepper', 'Bell peppers', 'فليفلة حلوة', 'veg', /bell peppers?/, 'pepper', { t: 'kg', perKg: 3.48, step: 500, each: 170 }, 80],
  ['broccoli', 'Broccoli', 'بروكلي', 'veg', /broccoli/, 'broccoli', { t: 'kg', perKg: 3.34, step: 500 }, 90],
  ['cauliflower', 'Cauliflower', 'قرنبيط', 'veg', /cauliflower/, 'broccoli', { t: 'piece', price: 2.10, uses: 4 }, 100],
  ['greenbeans', 'Green beans', 'فاصوليا خضراء', 'veg', /green beans?/, 'leaf', { t: 'kg', perKg: 3.10, step: 500 }, 110],
  ['spinach', 'Spinach', 'سبانخ', 'veg', /spinach/, 'leaf', { t: 'kg', perKg: 2.22, step: 500 }, 50],
  ['mushrooms', 'Mushrooms', 'فطر', 'veg', /mushrooms?/, 'mushroom', { t: 'pack', size: 200, price: 1.90 }, 50],
  ['kale', 'Kale', 'كيل', 'veg', /\bkale\b/, 'leaf', { t: 'piece', price: 1.11, uses: 2 }, 0],
  ['mloukhieh', 'Mloukhieh', 'ملوخية', 'veg', /mloukh/, 'leaf', null, 200],
  ['herbs', 'Parsley and mint', 'بقدونس ونعناع', 'veg', /parsley|\bmint\b|herbs/, 'leaf', null, 0],
  ['radish', 'Radishes', 'فجل', 'veg', /radish/, 'tomato', null, 0],
  ['lemon', 'Lemons', 'ليمون', 'veg', /lemons?/, 'lemon', { t: 'kg', perKg: 1.42, step: 500, each: 100 }, 30],
  ['avocado', 'Avocado', 'أفوكادو', 'veg', /avocado|guacamole/, 'avocado', { t: 'kg', perKg: 4.88, step: 500, each: 200 }, 30],
  ['warak', 'Vine leaves (warak inab)', 'ورق عنب', 'veg', /warak|vine leaves|grape leaves/, 'leaf', null, 0],
  ['vegmix', 'Mixed vegetables', 'خضار مشكّلة', 'veg', /\bveg(?:gie|etable)?s?\b|\bstew\b|leafy greens/, 'leaf', null, 150],
  ['cranberries', 'Dried cranberries', 'توت بري مجفف', 'fruit', /cranberr/, 'berries', null, 20],
  ['berries', 'Berries', 'توتيات', 'fruit', /berr(y|ies)/, 'berries', { t: 'pack', size: 125, price: 5.30 }, 75],
  ['banana', 'Bananas', 'موز', 'fruit', /bananas?/, 'banana', { t: 'kg', perKg: 0.90, step: 500, each: 120 }, 0],
  ['apple', 'Apples', 'تفاح', 'fruit', /\bapples?\b/, 'apple', { t: 'kg', perKg: 2.42, step: 500, each: 150 }, 0],
  ['orange', 'Oranges', 'برتقال', 'fruit', /\boranges?\b/, 'orange', { t: 'kg', perKg: 1.60, step: 500, each: 180 }, 0],
  ['clementine', 'Clementines', 'أفندي (يوسفي)', 'fruit', /clementines?/, 'orange', { t: 'kg', perKg: 1.68, step: 500, each: 80 }, 0],
  ['dates', 'Dates', 'تمر', 'fruit', /\bdates?\b/, 'dates', { t: 'kg', perKg: 1.26, step: 500, each: 10 }, 0],
  ['fruitany', 'Fruit of your choice', 'فاكهة من اختيارك', 'fruit', /\bfruits?\b(?! salad)/, 'apple', null, 0],
  ['almonds', 'Almonds', 'لوز', 'nuts', /almonds?/, 'nuts', { t: 'pack', size: 100, price: 4.39 }, 12],
  ['walnuts', 'Walnuts', 'جوز', 'nuts', /walnuts?/, 'nuts', { t: 'pack', size: 200, price: 2.69 }, 12],
  ['mixednuts', 'Mixed nuts', 'مكسرات مشكّلة', 'nuts', /mixed nuts/, 'nuts', { t: 'pack', size: 35, price: 0.76 }, 20],
  ['pb', 'Peanut butter', 'زبدة فول سوداني', 'nuts', /peanut butter/, 'jar', null, 15],
  ['seeds', 'Mixed seeds', 'بذور مشكّلة', 'nuts', /\bseeds\b/, 'nuts', null, 5],
  ['oil', 'Olive oil', 'زيت زيتون', 'nuts', /olive oil|\boil\b/, 'oil', { t: 'pack', size: 500, price: 7.38 }, 5],
  ['olives', 'Olives', 'زيتون', 'nuts', /\bolives?\b/, 'olive', { t: 'pack', size: 500, price: 0.56 }, 20],
  ['pesto', 'Pesto', 'بيستو', 'pantry', /pesto/, 'jar', null, 5],
  ['zaatar', 'Za’atar', 'زعتر', 'pantry', /za.?atar/, 'jar', null, 3],
  ['sumac', 'Sumac', 'سمّاق', 'pantry', /sumac/, 'jar', { t: 'pack', size: 50, price: 1.84 }, 2],
  ['mustard', 'Mustard', 'خردل', 'pantry', /mustard/, 'jar', null, 5],
  ['ketchup', 'Ketchup', 'كاتشب', 'pantry', /ketchup/, 'jar', null, 5],
  ['salsa', 'Salsa', 'صلصة سالسا', 'pantry', /salsa/, 'jar', null, 30],
  ['pickles', 'Pickles', 'مخللات', 'pantry', /pickles?/, 'jar', null, 30],
  ['balsamic', 'Balsamic vinegar', 'خل بلسميك', 'pantry', /balsamic/, 'jar', null, 5],
  ['darkchoc', 'Dark chocolate', 'شوكولا داكنة', 'treats', /dark chocolate|mignonette/, 'choco', { t: 'each', price: 1.71 }, 0],
  ['chocoprince', 'Choco Prince', 'شوكو برنس', 'treats', /choco ?prince/, 'choco', { t: 'count', size: 6, price: 2.47 }, 0],
  ['cadbury', 'Cadbury snack', 'سناك كادبوري', 'treats', /cadbury/, 'choco', { t: 'each', price: 0.81 }, 0],
  ['tarbouch', 'Tarbouch', 'طربوش', 'treats', /tarbouch/, 'choco', null, 0],
  ['popcorn', 'Popcorn', 'فوشار', 'treats', /popcorn/, 'popcorn', null, 0],
  ['lightpops', 'Light ice pops', 'بوظة مثلّجة خفيفة', 'treats', /light (?:ice )?pops?|ice pops?/, 'pudding', null, 0],
  ['grapeful', 'Grapeful protein bar', 'لوح بروتين غريبفول', 'treats', /grapeful|protein bar/, 'choco', null, 0],
  ['pudding', 'Pudding (Ehrmann)', 'مهلبية (إيرمان)', 'treats', /pudding/, 'pudding', { t: 'each', price: 2.99 }, 0],
  ['puffs', 'Protein puffs', 'سناك بروتين منفوخ', 'treats', /protein puffs?/, 'popcorn', null, 0],
  ['cake', 'Homemade plain cake', 'كيك بيتي سادة', 'treats', /plain cake/, 'pudding', null, 0]
].map(a => ({ id: a[0], en: a[1], ar: a[2], cat: a[3], kw: a[4], icon: a[5], buy: a[6], use: a[7] }));

/* Extra foods: about 1,000 typical portions, approximate calories */
const FOOD_DB = (/*FOODS*/).map(a => ({ en: a[0], ar: '', k: a[1], icon: a[2] }));

/* Shawki's tips. Picked by context, never by AI. */
const TIPS = {
  morning: [
    ['Morning! A glass of water before breakfast wakes up your body.', 'صباح الخير! كوب ماء قبل الفطور يوقظ الجسم.'],
    ['Breakfast first, phone second. Your day starts better that way.', 'الفطور أولاً ثم الهاتف. هكذا يبدأ اليوم أفضل.'],
    ['Eat slowly this morning. It takes 20 minutes to feel full.', 'الأكل ببطء هذا الصباح يساعد. الشعور بالشبع يحتاج 20 دقيقة.'],
    ['Today is a new plate. Yesterday is done.', 'اليوم صحن جديد. الأمس انتهى.'],
    ['Take the stairs once today. Small wins count.', 'الدرج مرة واحدة اليوم. الانتصارات الصغيرة تُحسب.'],
    ['Pack your snack now so you are ready at 11.', 'تحضير السناك الآن يجعلنا جاهزين عند الساعة 11.']
  ],
  midday: [
    ['Lunch time is coming. Fill half your plate with salad.', 'الغداء قريب. نصف الصحن سلطة فكرة ممتازة.'],
    ['Feeling tired? Try a 10-minute walk after lunch.', 'تعب؟ مشي 10 دقائق بعد الغداء يساعد.'],
    ['Thirsty often feels like hungry. Drink water first.', 'العطش يشبه الجوع أحياناً. الماء أولاً.'],
    ['You are doing great. Keep the rhythm going.', 'أداء رائع. نكمل على نفس الإيقاع.'],
    ['Lemon and spices add taste with no extra calories.', 'الليمون والبهارات تعطي طعماً بلا سعرات إضافية.']
  ],
  evening: [
    ['Evening! Dinner is light today. Enjoy every bite.', 'مساء الخير! العشاء خفيف اليوم. بالهناء.'],
    ['Try to finish eating 2 to 3 hours before bed.', 'الأفضل إنهاء الأكل قبل النوم بساعتين إلى ثلاث.'],
    ['Good sleep helps you lose weight. Aim for 7 hours.', 'النوم الجيد يساعد على خسارة الوزن. الهدف 7 ساعات.'],
    ['Craving something sweet? A cup of tea with cinnamon helps.', 'رغبة بشيء حلو؟ كوب شاي بالقرفة يساعد.'],
    ['Look at what you did today. That is progress.', 'نظرة على ما تمّ اليوم: هذا تقدّم.']
  ],
  water: [
    ['Your water is behind. Grab a glass now.', 'الماء متأخر قليلاً. كوب الآن؟'],
    ['Keep a bottle on your desk. You will drink more without trying.', 'قنينة ماء على المكتب تعني شرباً أكثر بلا مجهود.'],
    ['Halfway on water. Keep sipping.', 'نصف هدف الماء تمّ. رشفة بعد رشفة.']
  ],
  steps: [
    ['A short walk now gets you closer to your steps goal.', 'مشية قصيرة الآن تقرّبنا من هدف الخطوات.'],
    ['Walk while you talk on the phone. Easy steps.', 'المشي أثناء المكالمات = خطوات سهلة.'],
    ['Park a bit further today. Extra steps for free.', 'ركن السيارة أبعد قليلاً اليوم. خطوات إضافية مجاناً.']
  ],
  streak: [
    ['{n} days in a row. That is a real habit forming.', '{n} أيام متتالية. هذه عادة حقيقية تتكوّن.'],
    ['Your streak is {n} days. Let us make it {m}.', 'السلسلة وصلت {n} أيام. نجعلها {m}؟']
  ],
  back: [
    ['Welcome back! One missed day changes nothing. Start with breakfast.', 'أهلاً بالعودة! يوم واحد فائت لا يغيّر شيئاً. نبدأ بالفطور.'],
    ['Good to see you again. Today counts more than yesterday.', 'سعداء برؤيتك من جديد. اليوم أهم من الأمس.']
  ],
  done: [
    ['All plates done today. Proud of you!', 'كل الوجبات تمّت اليوم. فخورون بك!'],
    ['Full day done. Rest well, tomorrow is another good one.', 'يوم كامل تمّ. راحة جميلة، والغد يوم جيد آخر.']
  ],
  general: [
    ['Cook once, eat twice. Make extra chicken for tomorrow.', 'طبخة واحدة لوجبتين: دجاج إضافي لغداء الغد.'],
    ['Measure your oil with a spoon. Oil adds up fast.', 'ملعقة لقياس الزيت. الزيت يتراكم بسرعة.'],
    ['Weigh yourself once a week, same day, same time.', 'الوزن مرة في الأسبوع، نفس اليوم ونفس الوقت.'],
    ['Plan your flex meal for your biggest social night.', 'الوجبة الحرّة تُخطَّط لأكبر سهرة في الأسبوع.'],
    ['Shopping today? Stick to your list and skip the snack aisle.', 'تسوّق اليوم؟ القائمة أولاً، وممرّ السناكات لاحقاً… أو أبداً.'],
    ['Grilled, baked or boiled beats fried every time.', 'المشوي أو المخبوز أو المسلوق أفضل من المقلي دائماً.'],
    ['Use a smaller plate. Same food, feels like more.', 'صحن أصغر: نفس الأكل ويبدو أكثر.'],
    ['Protein at every meal keeps you full longer.', 'البروتين في كل وجبة يطيل الشبع.']
  ]
};
// More tips (written ahead of time, no AI in the app). [English, Lebanese Arabic]
const TIPS_MORE = {
  morning: [
    ['Put tomorrow’s breakfast in the fridge tonight. Mornings get easier.', 'فطور الغد في البراد من الليلة. الصباح يصبح أسهل.'],
    ['Sit down for breakfast, even for five minutes.', 'الجلوس للفطور، ولو خمس دقائق.'],
    ['Add cucumber and tomato to breakfast. More crunch, same calories.', 'خيار وطماطم مع الفطور: قرمشة أكثر، نفس السعرات.'],
    ['Weigh in before breakfast, then forget the number for the day.', 'الوزن قبل الفطور، ثم ننسى الرقم بقية اليوم.'],
    ['Coffee is fine. Keep the sugar on the side, or skip it.', 'القهوة لا مشكلة فيها. السكر جانباً أو بلا سكر.'],
    ['A protein breakfast keeps you full until your snack.', 'فطور غني بالبروتين يُشبع حتى موعد السناك.'],
    ['Pack your morning snack before you leave the house.', 'سناك الصباح في الحقيبة قبل الخروج من البيت.'],
    ['Start small today: one good meal, then the next.', 'بداية صغيرة اليوم: وجبة جيدة، ثم التالية.'],
    ['Boiled eggs keep for 4 days in the fridge. Make a batch.', 'البيض المسلوق يبقى 4 أيام في البراد. دفعة واحدة تكفي.'],
    ['Labneh with za’atar is a classic. Measure the oil with a spoon.', 'لبنة مع زعتر: كلاسيكية. الزيت بالملعقة.'],
    ['Open the curtains and drink a glass of water. Good start.', 'فتح الستائر وكوب ماء: بداية جميلة.'],
    ['Late night yesterday? Breakfast still comes first.', 'سهرة طويلة أمس؟ الفطور يبقى أولاً.'],
    ['Plan where you’ll eat lunch today. It helps you stick to it.', 'تحديد مكان الغداء مسبقاً يساعد على الالتزام.'],
    ['Whole grain bread keeps you full longer than white.', 'خبز الحبوب الكاملة يُشبع أطول من الأبيض.'],
    ['Stretch for two minutes while the kettle boils.', 'تمطّط دقيقتين بينما يغلي الماء.'],
    ['Check today’s meals in Plan so nothing surprises you.', 'نظرة على وجبات اليوم في الخطة، فلا مفاجآت.'],
  ],
  midday: [
    ['Eat lunch away from your screen. You’ll notice when you’re full.', 'الغداء بعيداً عن الشاشة يساعد على ملاحظة الشبع.'],
    ['Start lunch with the salad, then the rest.', 'نبدأ الغداء بالسلطة، ثم الباقي.'],
    ['Ordering out? Grilled beats fried. Ask for sauce on the side.', 'طلب من الخارج؟ المشوي أفضل من المقلي، والصلصة جانباً.'],
    ['Hungry before lunch? Drink water first, then decide.', 'جوع قبل الغداء؟ الماء أولاً، ثم القرار.'],
    ['Half your plate vegetables, a quarter protein, a quarter carbs.', 'نصف الصحن خضار، ربعه بروتين، وربعه نشويات.'],
    ['A ten-minute walk after lunch helps you feel lighter.', 'مشي عشر دقائق بعد الغداء يعطي إحساساً بالخفّة.'],
    ['Stew days are great days. Go easy on the rice.', 'أيام الطبخ المطبوخ جميلة. الأرز بكمية معتدلة.'],
    ['Put your fork down between bites. Lunch tastes better slowly.', 'الشوكة جانباً بين اللقمات. الغداء ألذّ ببطء.'],
    ['Pickles and lemon add flavour for almost no calories.', 'المخلل والليمون نكهة بلا سعرات تقريباً.'],
    ['Working late? Take your afternoon snack with you.', 'عمل حتى وقت متأخر؟ سناك العصر يرافقك.'],
    ['If a meal didn’t go to plan, the next one is a fresh start.', 'وجبة لم تمشِ كما خُطّط؟ الوجبة التالية بداية جديدة.'],
    ['Leftovers count. Tick the meal if it matches your plan.', 'البواقي تُحسب. نسجّل الوجبة إذا طابقت الخطة.'],
    ['Fresh herbs make any salad better: mint, parsley, coriander.', 'الأعشاب الطازجة تجعل أي سلطة أطيب: نعناع، بقدونس، كزبرة.'],
    ['Tired after lunch? A glass of water and a short walk help.', 'تعب بعد الغداء؟ كوب ماء ومشية قصيرة يساعدان.'],
  ],
  evening: [
    ['Dinner done? Brush your teeth. It tells your brain the kitchen is closed.', 'انتهى العشاء؟ تنظيف الأسنان يخبر الدماغ أن المطبخ أُغلق.'],
    ['Tomorrow’s lunch: pack it tonight while you clean up.', 'غداء الغد: يُجهَّز الليلة أثناء الترتيب.'],
    ['Craving something sweet? Herbal tea first, then see.', 'رغبة بالحلو؟ شاي أعشاب أولاً، ثم نرى.'],
    ['Eat dinner at the table, not on the sofa.', 'العشاء على الطاولة، لا على الكنبة.'],
    ['Try to finish dinner 3 hours before you sleep.', 'الأفضل إنهاء العشاء قبل النوم بثلاث ساعات.'],
    ['Going out tonight? Look at the menu before you go.', 'خروج الليلة؟ نظرة على المنيو قبل الذهاب.'],
    ['Good sleep helps weight loss. Phone down 30 minutes before bed.', 'النوم الجيد يساعد على خسارة الوزن. الهاتف جانباً قبل النوم بنصف ساعة.'],
    ['Check tomorrow’s menu and take out what you need from the freezer.', 'نظرة على منيو الغد وإخراج ما يلزم من الفريزر.'],
    ['Light dinner, good sleep, easier morning.', 'عشاء خفيف، نوم جيد، صباح أسهل.'],
    ['Watching TV? Keep snacks in the kitchen, not next to you.', 'وقت التلفاز؟ السناكات تبقى في المطبخ، لا بجانبك.'],
    ['Write down one thing that went well today.', 'شيء واحد مشى بشكل جيد اليوم يستحق أن يُكتب.'],
    ['Family dinner? Serve yourself first, with your portion.', 'عشاء عائلي؟ نغرف حصّتنا أولاً.'],
    ['Still hungry after dinner? Cucumber or carrot sticks are free.', 'جوع بعد العشاء؟ أصابع الخيار أو الجزر مجانية.'],
    ['Tomorrow is a new day on your plan. Rest well.', 'غداً يوم جديد في الخطة. نوماً هنيئاً.'],
  ],
  water: [
    ['Keep a bottle on your desk. You’ll drink without thinking.', 'قنينة على المكتب: شرب بلا تفكير.'],
    ['A glass of water with every meal adds up fast.', 'كوب ماء مع كل وجبة يتراكم بسرعة.'],
    ['Add lemon, mint or cucumber to your water for taste.', 'ليمون أو نعناع أو خيار في الماء للنكهة.'],
    ['Thirsty often feels like hungry. Drink first.', 'العطش يشبه الجوع أحياناً. الشرب أولاً.'],
    ['Halfway through the day? Aim for half your water too.', 'منتصف النهار؟ الهدف نصف الماء أيضاً.'],
    ['Tea without sugar counts towards your water.', 'الشاي بلا سكر يُحسب من الماء.'],
    ['Hot outside? Drink a little more today.', 'حرّ في الخارج؟ ماء أكثر قليلاً اليوم.'],
    ['Set a glass of water next to your bed for the morning.', 'كوب ماء بجانب السرير للصباح.'],
    ['Tap a glass on Today each time you finish one.', 'ضغطة على كوب في صفحة اليوم بعد كل كوب.'],
    ['Sparkling water without sugar is fine too.', 'المياه الفوّارة بلا سكر لا بأس بها أيضاً.'],
  ],
  steps: [
    ['Take the stairs today, even one floor.', 'الدرج اليوم، ولو طابقاً واحداً.'],
    ['Walk while you talk on the phone. Easy steps.', 'المشي أثناء المكالمات = خطوات سهلة.'],
    ['Park a little further away. Every step counts.', 'ركن السيارة أبعد قليلاً. كل خطوة تُحسب.'],
    ['A 15-minute walk is about 1,500 to 2,000 steps.', 'مشي 15 دقيقة ≈ 1500 إلى 2000 خطوة.'],
    ['Invite a friend for a walk instead of a coffee.', 'مشية مع صديق بدل القهوة؟'],
    ['Walk to the shop for the small things on your list.', 'المشي إلى الدكان للأغراض الصغيرة في القائمة.'],
    ['Stand up and move for two minutes every hour.', 'دقيقتان من الحركة كل ساعة.'],
    ['Evening walks help you sleep better too.', 'مشية المساء تساعد على نوم أفضل أيضاً.'],
    ['Put on music and walk until two songs end.', 'موسيقى ومشي حتى تنتهي أغنيتان.'],
    ['Short on steps? A walk around the block after dinner helps.', 'الخطوات قليلة؟ لفّة حول الحيّ بعد العشاء تساعد.'],
  ],
  streak: [
    ['{n} days in a row. Small steps, every day.', '{n} أيام متتالية. خطوات صغيرة كل يوم.'],
    ['{n} days and going. You make it look easy.', '{n} أيام ومستمرّون. تبدو سهلة!'],
    ['{n} days in a row. Your future self says thanks.', '{n} أيام متتالية. نسخة المستقبل منك تشكرك.'],
    ['{n} days strong. Keep the chain going today.', '{n} أيام بقوة. نكمل السلسلة اليوم.'],
    ['{n} days! Habits are built exactly like this.', '{n} أيام! هكذا تُبنى العادات تماماً.'],
    ['{n} days in a row. Celebrate with something that isn’t food.', '{n} أيام متتالية. احتفال بشيء غير الأكل؟'],
  ],
  back: [
    ['Good to see you. Just tick your next meal.', 'سعداء برؤيتك. فقط الوجبة التالية.'],
    ['Nobody is perfect. Today is what counts.', 'لا أحد كامل. اليوم هو المهم.'],
    ['Back again. Your plan is right where you left it.', 'عودة جميلة. الخطة في مكانها كما تُركت.'],
    ['A break happens. Let’s pick up with the next meal.', 'الاستراحة تحصل. نكمل مع الوجبة التالية.'],
    ['Welcome back! Drink a glass of water and look at today’s plan.', 'أهلاً بالعودة! كوب ماء ونظرة على خطة اليوم.'],
    ['Off days don’t undo good weeks. Keep going.', 'الأيام الصعبة لا تمحو الأسابيع الجيدة. نكمل.'],
  ],
  done: [
    ['Every meal ticked. That’s a great day.', 'كل وجبة تمّت. يوم رائع.'],
    ['Day done, just as planned. Rest well tonight.', 'اليوم تمّ كما خُطّط. نوماً هنيئاً.'],
    ['Full day logged. Tomorrow, same again?', 'يوم كامل مسجَّل. غداً مثله؟'],
    ['That’s how it’s done. See you tomorrow.', 'هكذا تكون! نلتقي غداً.'],
    ['All five meals today. Your plan is working with you.', 'كل الوجبات الخمس اليوم. الخطة تعمل معك.'],
    ['You finished the day on plan. Be proud of that.', 'اليوم انتهى على الخطة. هذا يستحق الفخر.'],
  ],
  general: [
    ['Shop with your list. It saves money and calories.', 'التسوّق بالقائمة يوفّر المال والسعرات.'],
    ['Don’t shop hungry. Have your snack first.', 'لا تسوّق على جوع. السناك أولاً.'],
    ['Keep fruit where you can see it, and sweets out of sight.', 'الفاكهة أمام العين، والحلويات بعيداً عنها.'],
    ['Use a smaller plate. The same food looks like more.', 'صحن أصغر: نفس الأكل يبدو أكثر.'],
    ['Measure oil with a spoon. That’s where calories hide.', 'الزيت بالملعقة. هناك تختبئ السعرات.'],
    ['Grill, bake or steam. Frying adds a lot of calories.', 'شوي أو خَبز أو بخار. القلي يضيف الكثير من السعرات.'],
    ['Weigh yourself once a week, same day, same time.', 'الوزن مرة في الأسبوع، نفس اليوم ونفس الوقت.'],
    ['Weight goes up and down day to day. Watch the trend.', 'الوزن يصعد وينزل يومياً. الاتجاه هو المهم.'],
    ['Take your weekly photo in the same spot and light.', 'صورة الأسبوع في نفس المكان ونفس الإضاءة.'],
    ['Don’t like a meal? Use Mix and match to swap it.', 'وجبة لا تعجبك؟ «بدّل» يغيّرها.'],
    ['Mark foods you don’t eat in Settings. Meals change to match.', 'الأطعمة التي لا تؤكل تُحدَّد في الإعدادات، والوجبات تتغيّر معها.'],
    ['Lock a meal you love, then shuffle the rest of the day.', 'وجبة مفضّلة؟ قفلها، ثم خلط بقية اليوم.'],
    ['Cook rice or quinoa for 3 days at once.', 'أرز أو كينوا لثلاثة أيام دفعة واحدة.'],
    ['Marinate chicken on Sunday for the week.', 'تتبيل الدجاج يوم الأحد لكل الأسبوع.'],
    ['Chop salad vegetables ahead. Salads happen when they’re ready.', 'تقطيع خضار السلطة مسبقاً. السلطة تحصل عندما تكون جاهزة.'],
    ['Sauces and dips add up. Use a spoon, not a pour.', 'الصلصات والتغميسات تتراكم. بالملعقة لا بالسكب.'],
    ['Eating out? Share a dessert or skip it.', 'عشاء في الخارج؟ حلوى مشتركة أو بدونها.'],
    ['At gatherings, fill your plate once with salad first.', 'في العزائم: صحن واحد يبدأ بالسلطة.'],
    ['Juice is sugar without the fibre. Eat the fruit instead.', 'العصير سكر بلا ألياف. الفاكهة نفسها أفضل.'],
    ['Nuts are healthy but small portions count. Count them out.', 'المكسرات صحية لكن الحصة صغيرة. بالعدد.'],
    ['Plain yogurt plus fruit beats flavoured yogurt.', 'زبادي سادة مع فاكهة أفضل من الزبادي المنكّه.'],
    ['Read labels: calories per portion, not per pack.', 'قراءة الملصق: السعرات للحصة، لا للعلبة كلها.'],
    ['Hungry between meals? Raw vegetables are free.', 'جوع بين الوجبات؟ الخضار النيئة مجانية.'],
    ['Sleep 7 to 8 hours. Tired days are hungry days.', 'نوم 7 إلى 8 ساعات. أيام التعب أيام جوع.'],
    ['Stress eating? Walk, call someone, or drink tea first.', 'أكل بسبب التوتر؟ مشي، اتصال بأحد، أو شاي أولاً.'],
    ['Progress is more than kilos: clothes, energy and sleep count too.', 'التقدّم أكثر من الكيلوغرامات: الملابس والطاقة والنوم تُحسب أيضاً.'],
    ['Plan your flex meal for the day you’ll go out.', 'الوجبة الحرّة ليوم الخروج.'],
    ['Your grocery list follows your plan. Shop once a week.', 'قائمة المشتريات تتبع الخطة. تسوّق مرة في الأسبوع.'],
    ['Tap × on grocery items you already have at home.', 'ضغطة × على الأغراض الموجودة في البيت.'],
    ['Taking a medication or have a condition? Check your plan with your doctor.', 'دواء أو حالة صحية؟ مراجعة الخطة مع الطبيب فكرة جيدة.'],
    ['One slow week isn’t failure. Keep showing up.', 'أسبوع بطيء ليس فشلاً. الاستمرار هو الأهم.'],
    ['Back up your data in Settings once in a while.', 'نسخة احتياطية من البيانات في الإعدادات من وقت لآخر.'],
  ],
};
Object.keys(TIPS_MORE).forEach(k => { TIPS[k] = (TIPS[k] || []).concat(TIPS_MORE[k]); });


const BADGES = [
  // id, name EN, name AR, unit EN, unit AR, colour, glyph, levels
  ['first', 'Meal ticker', 'ملك الصحون', 'meals ticked', 'وجبة مسجّلة', '#D2572B', 'plate', [1, 25, 100, 300]],
  ['fullday', 'Clean sweep', 'يوم كامل', 'full days', 'أيام كاملة', '#D2572B', 'check', [1, 7, 30, 90]],
  ['streak', 'Streak', 'السلسلة', 'days in a row', 'أيام متتالية', '#F2A93B', 'flame', [3, 7, 21, 60]],
  ['water', 'Well watered', 'ارتواء', 'days at your water goal', 'أيام بهدف الماء', '#5AB4E5', 'drop', [1, 7, 30, 90]],
  ['steps', 'Step it up', 'خطوة خطوة', 'days at your steps goal', 'أيام بهدف الخطوات', '#7A9A3A', 'steps', [1, 7, 30, 90]],
  ['weigh', 'On the scale', 'على الميزان', 'weeks with a weigh-in', 'أسابيع فيها وزن', '#7A9A3A', 'scale', [1, 4, 12, 26]],
  ['photo', 'Snapshot', 'لقطة', 'weekly photos', 'صور أسبوعية', '#8A6BBE', 'camera', [1, 4, 12, 26]],
  ['cart', 'Cart champion', 'بطل التسوّق', 'full shopping lists', 'قوائم مشتريات كاملة', '#8A6BBE', 'cart', [1, 4, 12, 26]],
  ['habit', 'Mindful eater', 'أكل بوعي', 'mindful days', 'أيام بوعي', '#D2572B', 'plate', [1, 7, 21, 60]],
  ['move', 'On the move', 'في حركة', 'days with 10+ active minutes', 'أيام فيها 10+ دقائق حركة', '#2E9E8F', 'move', [1, 7, 30, 90]]
];
const TIER_NAMES = [['Bronze', 'برونزي'], ['Silver', 'فضّي'], ['Gold', 'ذهبي'], ['Platinum', 'بلاتيني']];
