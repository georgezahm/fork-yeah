"""Kitchen library for the protein-first plans (Hala's rules Doc: "Arab favourites library" and "World kitchens").
Each dish: slot group, English and Arabic name, kitchen tag, picture, ingredients and a short recipe.
Ingredient tuple: (qty, unit, English, Arabic, kcal, protein g). kcal come from Hala's Doc (USDA FoodData Central);
protein is the USDA value for the same amount, rounded.
The plan builder sizes each dish to the calories of the meal it stands in for, on every plan level."""

def I(q, u, en, ar, k, p): return dict(q=q, u=u, en=en, ar=ar, k=k, p=p)
EGG = lambda n: I(n, 'egg', 'egg', 'بيض', 72 * n, 6 * n)
OIL = lambda n: I(n, 'tsp', 'olive oil', 'زيت زيتون', 40 * n, 0)
RICE = lambda c, kc, p: I(c, 'cup', 'cooked rice', 'أرز مطبوخ', kc, p)
CHK = lambda g: I(g, 'g', 'grilled chicken breast', 'صدر دجاج مشوي', round(1.65 * g), round(0.31 * g))
SALAD = I(2, 'cups', 'salad', 'سلطة', 50, 2)

# (slot group, en, ar, kitchen, art, ingredients, steps en, steps ar, minutes)
LIB = [
 # Gulf
 ('lunch', 'Chicken kabsa', 'كبسة دجاج', 'gulf', 'k_gulf', [RICE(0.75, 153, 3), CHK(130), OIL(1), I(0.5, 'cup', 'tomato and onion', 'طماطم وبصل', 30, 1), I(0.25, 'cup', 'daqqus tomato sauce', 'صلصة دقوس', 15, 0), SALAD],
  ['Soften the onion and tomato in the oil with kabsa spices.', 'Add the rice and water, cook covered until soft.', 'Grill the chicken and serve on the rice with daqqus and salad.'],
  ['حمّر البصل والطماطم بالزيت مع بهارات الكبسة.', 'أضف الأرز والماء واتركه مغطى حتى ينضج.', 'اشوِ الدجاج وقدّمه فوق الأرز مع الدقوس والسلطة.'], 35),
 ('lunch', 'Lamb machboos', 'مجبوس لحم', 'gulf', 'k_gulf', [I(100, 'g', 'lean lamb', 'لحم غنم قليل الدهن', 191, 25), RICE(0.75, 153, 3), OIL(1), I(0.5, 'cup', 'tomato and onion', 'طماطم وبصل', 30, 1), SALAD],
  ['Brown the lamb in the oil with onion and machboos spices.', 'Add tomato and water, simmer until the lamb is tender.', 'Cook the rice in the broth and serve with salad.'],
  ['حمّر اللحم بالزيت مع البصل وبهارات المجبوس.', 'أضف الطماطم والماء واتركه حتى يطرى.', 'اطبخ الأرز في المرق وقدّمه مع السلطة.'], 60),
 ('lunch', 'Grilled hammour with rice', 'هامور مشوي مع أرز', 'gulf', 'a_fish', [I(180, 'g', 'hammour', 'هامور', 212, 45), RICE(0.75, 153, 3), OIL(1), SALAD],
  ['Rub the fish with the oil, lemon and spices.', 'Grill 4 to 5 minutes a side.', 'Serve with the rice and salad.'],
  ['ادهن السمك بالزيت والليمون والبهارات.', 'اشوِه ٤ إلى ٥ دقائق لكل جهة.', 'قدّمه مع الأرز والسلطة.'], 20),
 ('dinner', 'Grilled hammour with rice', 'هامور مشوي مع أرز', 'gulf', 'a_fish', [I(180, 'g', 'hammour', 'هامور', 212, 45), RICE(0.75, 153, 3), OIL(1), SALAD], None, None, 20),
 ('lunch', 'Saleeg with chicken', 'سليق بالدجاج', 'gulf', 'k_gulf', [I(0.75, 'cup', 'rice cooked in broth', 'أرز مطبوخ بالمرق', 153, 3), I(0.5, 'cup', 'low-fat milk', 'حليب قليل الدسم', 51, 4), I(120, 'g', 'chicken breast', 'صدر دجاج', 198, 37), I(1, 'tsp', 'ghee', 'سمن', 41, 0)],
  ['Boil the chicken with cardamom and bay leaf, keep the broth.', 'Cook the rice in the broth, then stir in the milk until creamy.', 'Top with the chicken and the ghee.'],
  ['اسلق الدجاج مع الهيل وورق الغار واحتفظ بالمرق.', 'اطبخ الأرز في المرق ثم أضف الحليب وحرّك حتى يصبح كريمياً.', 'ضع الدجاج فوقه مع السمن.'], 45),
 ('dinner', 'Harees with chicken', 'هريس بالدجاج', 'gulf', 'k_gulf', [I(1, 'cup', 'cooked cracked wheat', 'قمح مجروش مطبوخ', 151, 6), I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31), I(1, 'tsp', 'ghee', 'سمن', 41, 0)],
  ['Soak the wheat, then cook it with the chicken and water until very soft.', 'Beat it smooth with a wooden spoon.', 'Serve with the ghee on top.'],
  ['انقع القمح ثم اطبخه مع الدجاج والماء حتى يطرى جداً.', 'اضربه بملعقة خشب حتى ينعم.', 'قدّمه مع السمن على الوجه.'], 60),
 ('dinner', 'Jareesh with chicken', 'جريش بالدجاج', 'gulf', 'k_gulf', [I(1, 'cup', 'cooked crushed wheat', 'جريش مطبوخ', 151, 6), I(60, 'g', 'chicken breast', 'صدر دجاج', 99, 19), I(0.5, 'cup', 'low-fat yogurt', 'لبن زبادي قليل الدسم', 76, 6), I(0.25, 'cup', 'onion', 'بصل', 16, 0), OIL(1)],
  ['Cook the crushed wheat with the chicken and water until soft.', 'Stir in the yogurt off the heat.', 'Top with onion softened in the oil.'],
  ['اطبخ الجريش مع الدجاج والماء حتى يطرى.', 'أضف الزبادي بعد إطفاء النار.', 'زيّنه بالبصل المحمّر بالزيت.'], 50),
 ('breakfast', 'Balaleet with egg', 'بلاليط مع بيض', 'gulf', 'k_gulf', [I(0.5, 'cup', 'cooked vermicelli', 'شعيرية مطبوخة', 110, 4), EGG(1), OIL(1), I(1, 'tsp', 'sugar', 'سكر', 16, 0)],
  ['Boil the vermicelli with saffron and cardamom, drain.', 'Toss with the oil and sugar.', 'Top with a thin omelette.'],
  ['اسلق الشعيرية مع الزعفران والهيل وصفّها.', 'قلّبها مع الزيت والسكر.', 'ضع فوقها عجة رقيقة.'], 15),
 ('breakfast', 'Shakshuka with bread', 'شكشوكة مع خبز', 'gulf', 'menemen', [EGG(2), I(1, 'cup', 'cooked tomato, pepper and onion', 'طماطم وفلفل وبصل مطبوخة', 50, 2), OIL(1), I(30, 'g', 'whole-wheat bread', 'خبز قمح كامل', 80, 4)],
  ['Cook the onion, pepper and tomato in the oil until soft.', 'Make two holes and crack in the eggs.', 'Cover until the eggs set. Eat with the bread.'],
  ['اطبخ البصل والفلفل والطماطم بالزيت حتى تطرى.', 'اعمل حفرتين واكسر البيض فيهما.', 'غطِّها حتى ينضج البيض وكُلها مع الخبز.'], 15),
 ('snack', 'Dates and laban', 'تمر ولبن', 'gulf', 'apple', [I(3, '', 'small dates', 'تمرات صغيرة', 60, 1), I(0.67, 'cup', 'low-fat yogurt drink', 'لبن قليل الدسم', 65, 5)], None, None, 0),
 # Levant
 ('lunch', 'Maqluba with chicken', 'مقلوبة بالدجاج', 'levant', 'k_levant', [RICE(0.75, 153, 3), I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31), I(1, 'cup', 'baked eggplant', 'باذنجان بالفرن', 35, 1), I(1, 'cup', 'baked cauliflower', 'قرنبيط بالفرن', 29, 2), OIL(2), I(0.25, 'cup', 'low-fat yogurt', 'لبن زبادي قليل الدسم', 38, 3)],
  ['Bake the eggplant and cauliflower with half the oil.', 'Layer chicken, vegetables and rice in a pot, add water and cook covered.', 'Flip onto a plate and serve with the yogurt.'],
  ['اخبز الباذنجان والقرنبيط مع نصف الزيت.', 'رتّب الدجاج والخضار والأرز في قدر، أضف الماء واطبخها مغطاة.', 'اقلبها في صحن وقدّمها مع الزبادي.'], 50),
 ('lunch', 'Musakhan, light', 'مسخّن خفيف', 'levant', 'k_levant', [I(45, 'g', 'whole-wheat Arabic bread', 'خبز عربي أسمر', 120, 4), I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31), I(0.5, 'cup', 'onion', 'بصل', 32, 1), OIL(2), SALAD],
  ['Cook the sliced onion in the oil with sumac until soft.', 'Roast the chicken with sumac.', 'Spread the onion on the bread, add the chicken and warm in the oven. Salad on the side.'],
  ['اطبخ البصل المقطّع بالزيت مع السماق حتى يطرى.', 'اشوِ الدجاج مع السماق.', 'افرد البصل على الخبز وضع الدجاج وسخّنه بالفرن. السلطة جانباً.'], 35),
 # Egypt and North Africa
 ('lunch', 'Koshari, light', 'كشري خفيف', 'egypt', 'k_egypt', [I(0.5, 'cup', 'cooked lentils', 'عدس مطبوخ', 114, 9), I(0.5, 'cup', 'cooked rice', 'أرز مطبوخ', 102, 2), I(0.25, 'cup', 'cooked pasta', 'معكرونة مطبوخة', 55, 2), I(0.25, 'cup', 'chickpeas', 'حمّص حب', 67, 4), I(0.5, 'cup', 'tomato sauce', 'صلصة طماطم', 30, 1), I(1, 'tbsp', 'crispy onion', 'بصل مقرمش', 30, 0), SALAD],
  ['Cook the lentils, rice and pasta.', 'Warm the tomato sauce with garlic, cumin and a little vinegar.', 'Layer everything, add the chickpeas and crispy onion. Salad on the side.'],
  ['اطبخ العدس والأرز والمعكرونة.', 'سخّن صلصة الطماطم مع الثوم والكمون وقليل من الخل.', 'رتّب الطبقات وأضف الحمص والبصل المقرمش. السلطة جانباً.'], 40),
 ('lunch', 'Molokhia with chicken', 'ملوخية بالدجاج', 'egypt', 'k_egypt', [I(1.5, 'cups', 'cooked molokhia', 'ملوخية مطبوخة', 48, 4), I(120, 'g', 'chicken breast', 'صدر دجاج', 198, 37), RICE(0.75, 153, 3), OIL(1)],
  ['Boil the chicken, keep the broth.', 'Cook the molokhia in the broth with garlic and coriander fried in the oil.', 'Serve with the chicken and rice.'],
  ['اسلق الدجاج واحتفظ بالمرق.', 'اطبخ الملوخية في المرق مع الثوم والكزبرة المقلية بالزيت.', 'قدّمها مع الدجاج والأرز.'], 40),
 ('lunch', 'Couscous with chicken and vegetables', 'كسكس بالدجاج والخضار', 'egypt', 'k_egypt', [I(1, 'cup', 'cooked couscous', 'كسكس مطبوخ', 176, 6), I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31), I(1.5, 'cups', 'carrot and courgette', 'جزر وكوسا', 60, 2), I(0.25, 'cup', 'chickpeas', 'حمّص حب', 67, 4), OIL(1)],
  ['Simmer the chicken, carrot, courgette and chickpeas with spices.', 'Pour hot broth over the couscous and cover for 5 minutes.', 'Fluff with the oil and top with the stew.'],
  ['اطبخ الدجاج والجزر والكوسا والحمص مع البهارات.', 'اسكب المرق الساخن على الكسكس وغطّه ٥ دقائق.', 'فكّكه بالزيت وضع اليخنة فوقه.'], 40),
 # Mediterranean
 ('lunch', 'Greek salad with chicken', 'سلطة يونانية بالدجاج', 'med', 'salad', [CHK(100), I(2, 'cups', 'tomato and cucumber', 'طماطم وخيار', 50, 2), I(30, 'g', 'feta', 'جبنة فيتا', 79, 4), I(5, '', 'olives', 'زيتونات', 25, 0), OIL(2)],
  ['Grill the chicken and slice it.', 'Chop the tomato and cucumber, add the olives and feta.', 'Dress with the oil, lemon and oregano.'],
  ['اشوِ الدجاج وقطّعه شرائح.', 'قطّع الطماطم والخيار وأضف الزيتون والفيتا.', 'تبّلها بالزيت والليمون والزعتر البري.'], 15),
 # Italian
 ('lunch', 'Pasta al pomodoro with tuna', 'معكرونة بصلصة الطماطم والتونة', 'italian', 'k_italian', [I(1, 'cup', 'cooked pasta', 'معكرونة مطبوخة', 221, 8), I(0.5, 'cup', 'tomato sauce', 'صلصة طماطم', 30, 1), I(85, 'g', 'tuna in water', 'تونة بالماء', 99, 22), OIL(1), I(1, 'tbsp', 'parmesan', 'بارميزان', 21, 2)],
  ['Boil the pasta.', 'Warm the tomato sauce with garlic and the oil, stir in the tuna.', 'Toss with the pasta and top with parmesan.'],
  ['اسلق المعكرونة.', 'سخّن الصلصة مع الثوم والزيت وأضف التونة.', 'قلّبها مع المعكرونة ورشّ البارميزان.'], 20),
 ('dinner', 'Chicken cacciatora with pasta', 'دجاج كاتشياتورا مع معكرونة', 'italian', 'k_italian', [I(120, 'g', 'chicken breast', 'صدر دجاج', 198, 37), I(0.5, 'cup', 'tomato sauce', 'صلصة طماطم', 30, 1), I(5, '', 'olives', 'زيتونات', 25, 0), OIL(1), I(0.5, 'cup', 'cooked pasta', 'معكرونة مطبوخة', 111, 4)],
  ['Brown the chicken in the oil.', 'Add the tomato sauce, olives and herbs, simmer 20 minutes.', 'Serve over the pasta.'],
  ['حمّر الدجاج بالزيت.', 'أضف الصلصة والزيتون والأعشاب واتركه ٢٠ دقيقة.', 'قدّمه فوق المعكرونة.'], 35),
 # Turkish
 ('breakfast', 'Menemen', 'منمن', 'turkish', 'menemen', [EGG(2), I(1, 'cup', 'tomato and pepper', 'طماطم وفلفل', 25, 1), OIL(1), I(1, 'slice', 'whole-wheat bread', 'خبز قمح كامل', 81, 4)],
  ['Soften the pepper and tomato in the oil.', 'Stir in the eggs gently until just set.', 'Eat with the bread.'],
  ['ليّن الفلفل والطماطم بالزيت.', 'أضف البيض وحرّك بهدوء حتى ينضج.', 'كُله مع الخبز.'], 12),
 ('lunch', 'Red lentil soup with bread', 'شوربة عدس أحمر مع خبز', 'turkish', 'k_turkish', [I(0.75, 'cup', 'cooked red lentils', 'عدس أحمر مطبوخ', 171, 13), I(0.25, 'cup', 'onion', 'بصل', 16, 0), I(0.25, 'cup', 'carrot', 'جزر', 13, 0), OIL(1), I(1, 'slice', 'whole-wheat bread', 'خبز قمح كامل', 81, 4)],
  ['Soften the onion and carrot in the oil.', 'Add the lentils, water and cumin, simmer 20 minutes.', 'Blend smooth, add lemon, eat with the bread.'],
  ['ليّن البصل والجزر بالزيت.', 'أضف العدس والماء والكمون واتركه ٢٠ دقيقة.', 'اخلطه حتى ينعم وأضف الليمون وكُله مع الخبز.'], 30),
 # Persian
 ('lunch', 'Kabab koobideh with rice', 'كباب كوبيده مع أرز', 'persian', 'k_persian', [I(100, 'g', 'lean minced beef', 'لحم بقر مفروم قليل الدهن', 217, 26), RICE(0.5, 102, 2), I(1, '', 'grilled tomato', 'طماطم مشوية', 22, 1)],
  ['Mix the beef with grated onion, salt and pepper.', 'Shape onto skewers and grill 8 to 10 minutes.', 'Serve with the rice and grilled tomato.'],
  ['اخلط اللحم مع البصل المبشور والملح والفلفل.', 'شكّله على أسياخ واشوِه ٨ إلى ١٠ دقائق.', 'قدّمه مع الأرز والطماطم المشوية.'], 25),
 ('dinner', 'Ghormeh sabzi with rice', 'قورمه سبزي مع أرز', 'persian', 'k_persian', [I(80, 'g', 'lean beef', 'لحم بقر قليل الدهن', 174, 21), I(0.25, 'cup', 'kidney beans', 'فاصوليا حمراء', 56, 4), I(1, 'cup', 'herbs and onion', 'أعشاب وبصل', 16, 1), OIL(2), RICE(0.5, 102, 2)],
  ['Brown the beef and onion in the oil.', 'Add the chopped herbs, beans, dried lime and water, simmer 1 hour.', 'Serve with the rice.'],
  ['حمّر اللحم والبصل بالزيت.', 'أضف الأعشاب المفرومة والفاصوليا والليمون الأسود والماء واتركه ساعة.', 'قدّمه مع الأرز.'], 75),
 # Indian
 ('lunch', 'Dal with rice', 'دال مع أرز', 'indian', 'k_indian', [I(1, 'cup', 'cooked lentils', 'عدس مطبوخ', 228, 18), I(0.25, 'cup', 'onion', 'بصل', 16, 0), I(0.5, 'cup', 'tomato', 'طماطم', 30, 1), OIL(1), RICE(0.5, 102, 2)],
  ['Cook the lentils with turmeric until soft.', 'Fry the onion, tomato, cumin and garlic in the oil and stir in.', 'Serve with the rice.'],
  ['اطبخ العدس مع الكركم حتى يطرى.', 'اقلِ البصل والطماطم والكمون والثوم بالزيت وأضفها إليه.', 'قدّمه مع الأرز.'], 30),
 ('dinner', 'Chicken tikka with rice and raita', 'دجاج تكا مع أرز ورايتا', 'indian', 'curry', [I(120, 'g', 'chicken breast', 'صدر دجاج', 198, 37), I(2, 'tbsp', 'yogurt marinade', 'تتبيلة زبادي', 19, 2), RICE(0.5, 102, 2), I(0.25, 'cup', 'yogurt and cucumber raita', 'رايتا زبادي وخيار', 44, 3)],
  ['Marinate the chicken in the yogurt and tikka spices.', 'Grill or bake until cooked through.', 'Serve with the rice and raita.'],
  ['تبّل الدجاج بالزبادي وبهارات التكا.', 'اشوِه أو اخبزه حتى ينضج.', 'قدّمه مع الأرز والرايتا.'], 30),
 # East Asian
 ('lunch', 'Chicken and vegetable stir-fry with rice', 'دجاج سوتيه بالخضار مع أرز', 'eastasian', 'stirfry', [I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31), I(1, 'cup', 'broccoli and peppers', 'بروكلي وفلفل', 55, 3), OIL(2), I(1, 'tbsp', 'soy sauce', 'صلصة صويا', 9, 1), I(0.67, 'cup', 'cooked rice', 'أرز مطبوخ', 136, 3)],
  ['Stir-fry the chicken strips in the oil.', 'Add the vegetables and cook 3 minutes, keep them crisp.', 'Add the soy sauce and serve on the rice.'],
  ['قلِّب شرائح الدجاج بالزيت على نار قوية.', 'أضف الخضار ٣ دقائق لتبقى مقرمشة.', 'أضف الصويا وقدّمه فوق الأرز.'], 20),
 ('dinner', 'Tofu and vegetable stir-fry', 'توفو سوتيه بالخضار', 'eastasian', 'stirfry', [I(150, 'g', 'firm tofu', 'توفو صلب', 216, 26), I(1, 'cup', 'broccoli and peppers', 'بروكلي وفلفل', 55, 3), OIL(1), I(1, 'tbsp', 'soy sauce', 'صلصة صويا', 9, 1), RICE(0.5, 102, 2)],
  ['Press the tofu dry and cut it into cubes.', 'Brown it in the oil, add the vegetables for 3 minutes.', 'Add the soy sauce and serve with the rice.'],
  ['جفّف التوفو وقطّعه مكعبات.', 'حمّره بالزيت وأضف الخضار ٣ دقائق.', 'أضف الصويا وقدّمه مع الأرز.'], 20),
 ('lunch', 'Salmon rice bowl', 'وعاء أرز بالسلمون', 'eastasian', 'bluebowl', [I(100, 'g', 'salmon', 'سلمون', 206, 22), RICE(0.5, 102, 2), I(1, 'cup', 'cucumber', 'خيار', 16, 1), I(1, 'tbsp', 'soy sauce', 'صلصة صويا', 9, 1)],
  ['Bake or pan-cook the salmon.', 'Flake it over the rice.', 'Add sliced cucumber and the soy sauce.'],
  ['اخبز السلمون أو اطبخه في المقلاة.', 'فتّته فوق الأرز.', 'أضف الخيار المقطّع والصويا.'], 20),
 # Mexican and Latin
 ('lunch', 'Chicken burrito bowl', 'وعاء بوريتو بالدجاج', 'mexican', 'k_mexican', [I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31), I(0.5, 'cup', 'black beans', 'فاصوليا سوداء', 114, 8), RICE(0.5, 102, 2), I(0.25, 'cup', 'salsa', 'صلصة سالسا', 20, 1), I(0.25, '', 'avocado', 'أفوكادو', 80, 1), I(1, 'cup', 'lettuce', 'خس', 8, 1)],
  ['Grill the chicken with cumin and paprika, then slice.', 'Warm the beans.', 'Build the bowl: rice, beans, chicken, lettuce, salsa and avocado.'],
  ['اشوِ الدجاج مع الكمون والبابريكا وقطّعه.', 'سخّن الفاصوليا.', 'رتّب الوعاء: أرز، فاصوليا، دجاج، خس، سالسا وأفوكادو.'], 25),
 # American
 ('lunch', 'Chicken and avocado sandwich', 'ساندويتش دجاج وأفوكادو', 'american', 'k_american', [I(2, 'slices', 'whole-wheat bread', 'خبز قمح كامل', 162, 8), I(80, 'g', 'chicken breast', 'صدر دجاج', 132, 25), I(0.25, '', 'avocado', 'أفوكادو', 80, 1), I(1, 'cup', 'lettuce and tomato', 'خس وطماطم', 13, 1)],
  ['Grill the chicken and slice it.', 'Mash the avocado on the bread.', 'Add the chicken, lettuce and tomato.'],
  ['اشوِ الدجاج وقطّعه شرائح.', 'اهرس الأفوكادو على الخبز.', 'أضف الدجاج والخس والطماطم.'], 15),
 ('dinner', 'Grilled chicken salad', 'سلطة دجاج مشوي', 'american', 'salad', [I(120, 'g', 'chicken breast', 'صدر دجاج', 198, 37), I(2, 'cups', 'lettuce', 'خس', 16, 2), I(0.5, 'cup', 'cherry tomatoes', 'طماطم كرزية', 13, 1), I(0.25, 'cup', 'corn', 'ذرة', 39, 1), OIL(2)],
  ['Grill the chicken and slice it.', 'Toss the lettuce, tomatoes and corn.', 'Add the chicken and dress with the oil and lemon.'],
  ['اشوِ الدجاج وقطّعه.', 'اخلط الخس والطماطم والذرة.', 'أضف الدجاج وتبّلها بالزيت والليمون.'], 15),
 # African
 ('lunch', 'Jollof rice with chicken', 'أرز جولوف بالدجاج', 'african', 'k_african', [I(0.67, 'cup', 'cooked rice', 'أرز مطبوخ', 136, 3), I(0.5, 'cup', 'tomato sauce', 'صلصة طماطم', 30, 1), I(0.25, 'cup', 'onion', 'بصل', 16, 0), OIL(2), I(100, 'g', 'chicken breast', 'صدر دجاج', 165, 31)],
  ['Cook the onion in the oil, add the tomato sauce, thyme and paprika.', 'Stir in the rice and water, cook covered until soft.', 'Serve with the grilled chicken.'],
  ['اطبخ البصل بالزيت وأضف صلصة الطماطم والزعتر والبابريكا.', 'أضف الأرز والماء واتركه مغطى حتى ينضج.', 'قدّمه مع الدجاج المشوي.'], 40),
 ('dinner', 'Grilled fish with plantain', 'سمك مشوي مع موز الجنة', 'african', 'k_african', [I(120, 'g', 'white fish', 'سمك أبيض', 156, 26), I(0.5, '', 'boiled plantain', 'موز الجنة مسلوق', 104, 1), I(1, 'cup', 'tomato and onion salad', 'سلطة طماطم وبصل', 25, 1), OIL(1)],
  ['Rub the fish with the oil and spices and grill it.', 'Boil the plantain until soft.', 'Serve with the tomato and onion salad.'],
  ['ادهن السمك بالزيت والبهارات واشوِه.', 'اسلق موز الجنة حتى يطرى.', 'قدّمه مع سلطة الطماطم والبصل.'], 25),
 ('lunch', 'Misir wot with rice', 'مسر وات مع أرز', 'african', 'k_african', [I(0.75, 'cup', 'cooked red lentils', 'عدس أحمر مطبوخ', 171, 13), I(0.25, 'cup', 'onion', 'بصل', 16, 0), OIL(2), RICE(0.5, 102, 2)],
  ['Cook the onion slowly in the oil with berbere spice.', 'Add the lentils and water, simmer until thick.', 'Serve with the rice.'],
  ['اطبخ البصل على نار هادئة بالزيت مع بهارات البربري.', 'أضف العدس والماء واتركه حتى يتكثّف.', 'قدّمه مع الأرز.'], 35),
 # Everyday breakfasts
 ('breakfast', 'Greek yogurt with berries and almonds', 'زبادي يوناني بالتوت واللوز', 'every', 'yogurt', [I(170, 'g', 'non-fat Greek yogurt', 'زبادي يوناني خالي الدسم', 100, 17), I(0.5, 'cup', 'blueberries', 'توت أزرق', 42, 1), I(10, 'nuts', 'almonds', 'لوز', 69, 3), I(1, 'tsp', 'honey', 'عسل', 21, 0)],
  ['Spoon the yogurt into a bowl.', 'Top with the berries and almonds.', 'Add the honey.'],
  ['ضع الزبادي في وعاء.', 'أضف التوت واللوز.', 'أضف العسل.'], 3),
 ('breakfast', 'Eggs on toast with avocado', 'بيض على توست مع أفوكادو', 'every', 'menemen', [EGG(2), I(1, 'slice', 'whole-wheat toast', 'توست قمح كامل', 81, 4), I(0.25, '', 'avocado', 'أفوكادو', 80, 1), I(1, '', 'tomato', 'طماطم', 12, 1)],
  ['Toast the bread.', 'Boil or scramble the eggs with no butter.', 'Mash the avocado on the toast and add the eggs and tomato.'],
  ['حمّص الخبز.', 'اسلق البيض أو اخفقه بدون زبدة.', 'اهرس الأفوكادو على التوست وأضف البيض والطماطم.'], 10),
]

# Recipes for the plan's own meals (Hala's 5 days).
OWN = {
 'Egg on toast with tomato': (['Boil or scramble the egg with no butter.', 'Toast the bread.', 'Serve with the sliced tomato and cucumber.'], ['اسلق البيضة أو اخفقها بدون زبدة.', 'حمّص الخبز.', 'قدّمها مع الطماطم والخيار.'], 10),
 'Ful with eggs': (['Warm the ful with lemon, cumin and garlic.', 'Boil the eggs.', 'Serve with the pita, tomato and cucumber.'], ['سخّن الفول مع الليمون والكمون والثوم.', 'اسلق البيض.', 'قدّمه مع الخبز والطماطم والخيار.'], 15),
 'Eggs, feta and pita': (['Boil or scramble the eggs.', 'Crumble the feta.', 'Serve with the pita, tomato and cucumber.'], ['اسلق البيض أو اخفقه.', 'فتّت الفيتا.', 'قدّمه مع الخبز والطماطم والخيار.'], 10),
 'Eggs with black bean tacos': (['Warm the black beans with cumin.', 'Scramble the eggs.', 'Fill the warm tortillas and top with salsa.'], ['سخّن الفاصوليا السوداء مع الكمون.', 'اخفق البيض واطبخه.', 'احشُ التورتيا الدافئة وأضف السالسا.'], 15),
 'Oats with milk, eggs and banana': (['Cook the oats in the milk for 3 to 5 minutes.', 'Boil the eggs.', 'Slice the banana on the oats.'], ['اطبخ الشوفان بالحليب ٣ إلى ٥ دقائق.', 'اسلق البيض.', 'قطّع الموز فوق الشوفان.'], 10),
 'Grilled chicken, rice and salad': (['Season the chicken and grill it 5 to 6 minutes a side.', 'Cook the rice.', 'Serve with the salad dressed with the oil and lemon.'], ['تبّل الدجاج واشوِه ٥ إلى ٦ دقائق لكل جهة.', 'اطبخ الأرز.', 'قدّمه مع السلطة متبّلة بالزيت والليمون.'], 25),
 'Chicken, rice, chickpeas and salad': (['Grill the chicken.', 'Cook the rice and warm the chickpeas.', 'Serve with the salad and carrot, dressed with the oil.'], ['اشوِ الدجاج.', 'اطبخ الأرز وسخّن الحمص.', 'قدّمه مع السلطة والجزر متبّلة بالزيت.'], 25),
 'Chicken, pita, salad and hummus': (['Grill the chicken with garlic and lemon.', 'Warm the pita.', 'Serve with the salad and hummus.'], ['اشوِ الدجاج مع الثوم والليمون.', 'سخّن الخبز.', 'قدّمه مع السلطة والحمص.'], 20),
 'Chicken and rice with chickpeas and hummus': (['Grill the chicken.', 'Cook the rice with the chickpeas.', 'Serve with the salad, cucumber and hummus.'], ['اشوِ الدجاج.', 'اطبخ الأرز مع الحمص.', 'قدّمه مع السلطة والخيار والحمص.'], 25),
 'Lentil and tuna salad': (['Cook the lentils and let them cool.', 'Mix with the drained tuna, salad, carrot and lettuce.', 'Dress with the oil and lemon.'], ['اطبخ العدس واتركه يبرد.', 'اخلطه مع التونة المصفاة والسلطة والجزر والخس.', 'تبّلها بالزيت والليمون.'], 20),
 'Baked salmon with potato and veg': (['Bake the potato at 200 °C for 25 minutes.', 'Add the salmon and vegetables with the oil for 12 to 15 minutes.', 'Squeeze lemon on top.'], ['اخبز البطاطا على ٢٠٠ درجة ٢٥ دقيقة.', 'أضف السلمون والخضار مع الزيت ١٢ إلى ١٥ دقيقة.', 'اعصر الليمون فوقه.'], 40),
 'Salmon, potato and green beans': (['Boil the potato.', 'Bake the salmon with the oil for 12 to 15 minutes.', 'Steam the green beans and serve together.'], ['اسلق البطاطا.', 'اخبز السلمون مع الزيت ١٢ إلى ١٥ دقيقة.', 'اطبخ الفاصوليا بالبخار وقدّمها معاً.'], 30),
 'Salmon, potato and lots of veg': (['Boil the potato.', 'Bake the salmon with the oil for 12 to 15 minutes.', 'Steam the beans, broccoli and cauliflower, add the tomato.'], ['اسلق البطاطا.', 'اخبز السلمون مع الزيت ١٢ إلى ١٥ دقيقة.', 'اطبخ الفاصوليا والبروكلي والقرنبيط بالبخار وأضف الطماطم.'], 30),
 'Tuna pasta with broccoli': (['Boil the pasta and the broccoli.', 'Warm the tomato sauce with the oil and stir in the tuna.', 'Toss together and top with parmesan.'], ['اسلق المعكرونة والبروكلي.', 'سخّن الصلصة مع الزيت وأضف التونة.', 'اخلطها معاً ورشّ البارميزان.'], 20),
}

# Arabic for the "What counts as 1 fruit" table
FRUIT_AR = {'Apple': 'تفاحة', 'Dried apple': 'تفاح مجفف', 'Apricot': 'مشمش', 'Dried apricot': 'مشمش مجفف', 'Cherry': 'كرز', 'Dates': 'تمر', 'Figs': 'تين',
 'Fruit salad without added sugar': 'سلطة فواكه بدون سكر مضاف', 'Grapes': 'عنب', 'Orange': 'برتقالة', 'Kiwi': 'كيوي', 'Pomegranate seeds': 'حب رمان', 'Watermelon': 'بطيخ',
 'Banana': 'موزة', 'Mango': 'مانجو', 'Peach': 'دراق', 'Clementine': 'يوسفي', 'Pear': 'إجاصة', 'Pineapple': 'أناناس', 'Strawberries': 'فراولة', 'Fresh orange juice': 'عصير برتقال طازج',
 'Fresh apple juice': 'عصير تفاح طازج', 'Carrot juice': 'عصير جزر', 'Blueberries': 'توت أزرق',
 '1 average': '1 متوسطة', '4 portions': '4 قطع', '12': '12', '3 portions': '3 حبات', '2 portions': '2 حبة', '1/2 cup': '½ كوب', '17 small': '17 حبة صغيرة', '1 small': '1 صغيرة',
 '2 slices': '2 شريحة', '1/2 portion': 'نصف حبة', '2 medium': '2 متوسطة', '1 medium': '1 متوسطة', '3 slices': '3 شرائح', '16': '16', '1 cup': '1 كوب'}
