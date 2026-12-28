INSERT INTO public.regional_dishes(
 slug,name,local_name,description,region_id,state_id,category_id,food_type,meal_types,
 home_context,staple_ingredients,cooking_method,source_name,source_url,editorial_status,is_published
)
SELECT seed.slug,seed.name,seed.local_name,seed.description,s.region_id,s.id,c.id,seed.food_type,
 seed.meal_types,seed.home_context,seed.ingredients,seed.method,
 'FSSAI Eat Right India Thali – regional food context',
 'https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf',
 'needs_local_review',true
FROM (VALUES
 ('khaman-dhokla','Khaman Dhokla','ખમણ ઢોકળા','A soft, savoury steamed gram-flour snack finished with mustard seeds, curry leaves and fresh coriander.','gujarat','breakfast-tiffin','vegetarian',ARRAY['breakfast','snack']::text[],'breakfast_tiffin',ARRAY['gram flour','yogurt or lemon','mustard seeds','curry leaves','green chilli']::text[],'Steamed gram-flour cake'),
 ('delhi-samosa','North Indian Samosa','समोसा','A crisp pastry filled with spiced potato and peas, often prepared at home for tea-time or gatherings.','delhi','snacks','vegetarian',ARRAY['snack']::text[],'everyday_table',ARRAY['wheat flour','potato','peas','cumin','green chilli']::text[],'Stuffed and fried pastry'),
 ('vada-pav','Vada Pav','वडापाव','A spiced potato fritter tucked into a soft pav bun with chutneys, associated with Mumbai and Maharashtra home-style snacking.','maharashtra','snacks','vegetarian',ARRAY['breakfast','snack']::text[],'everyday_table',ARRAY['potato','gram flour','pav bun','garlic chutney','green chilli']::text[],'Potato fritter in bread'),
 ('puttu','Puttu','പുട്ട്','Steamed cylinders of ground rice layered with coconut, commonly served with kadala curry, banana or other sides.','kerala','breakfast-tiffin','vegetarian',ARRAY['breakfast']::text[],'breakfast_tiffin',ARRAY['rice flour','coconut','water','salt']::text[],'Layered rice flour steamed in a mould'),
 ('gujarati-chaas','Gujarati Chaas','છાશ','A lightly spiced salted buttermilk served chilled with home meals, especially in warm weather.','gujarat','drinks-cooling','vegetarian',ARRAY['lunch','dinner']::text[],'seasonal',ARRAY['yogurt','water','cumin','ginger','coriander']::text[],'Whisked savoury buttermilk'),
 ('punjabi-lassi','Punjabi Lassi','ਲੱਸੀ','A thick yogurt drink blended plain or sweetened, often served chilled with a meal.','punjab','drinks-cooling','vegetarian',ARRAY['breakfast','snack']::text[],'everyday_table',ARRAY['yogurt','water or milk','sugar','cardamom']::text[],'Whisked yogurt drink'),
 ('neer-mor','Neer Mor','நீர் மோர்','A thin, salted buttermilk seasoned with ginger, green chilli and curry leaves, served cool in Tamil homes.','tamil-nadu','drinks-cooling','vegetarian',ARRAY['lunch','snack']::text[],'seasonal',ARRAY['yogurt','water','ginger','green chilli','curry leaves']::text[],'Seasoned diluted buttermilk'),
 ('sambharam','Sambharam','സംഭാരം','Kerala-style spiced buttermilk with ginger, curry leaves and green chilli, traditionally served chilled.','kerala','drinks-cooling','vegetarian',ARRAY['lunch','snack']::text[],'seasonal',ARRAY['yogurt','water','ginger','curry leaves','green chilli']::text[],'Spiced buttermilk'),
 ('aam-panna','Aam Panna','आम पन्ना','A tangy-sweet summer cooler made from cooked raw mango, cumin and mint.','rajasthan','drinks-cooling','vegetarian',ARRAY['snack']::text[],'seasonal',ARRAY['raw mango','sugar or jaggery','roasted cumin','mint','black salt']::text[],'Cooked mango cooler'),
 ('solkadhi','Solkadhi','सोलकढी','A cool Konkan drink made with kokum and coconut milk, often served alongside meals.','maharashtra','drinks-cooling','vegetarian',ARRAY['lunch','dinner']::text[],'everyday_table',ARRAY['kokum','coconut milk','garlic','green chilli','coriander']::text[],'Kokum and coconut-milk cooler'),
 ('aam-pora-shorbot','Aam Pora Shorbot','আম পোড়া শরবত','A Bengali summer drink made with roasted raw mango, black salt and roasted spices.','west-bengal','drinks-cooling','vegetarian',ARRAY['snack']::text[],'seasonal',ARRAY['raw mango','black salt','roasted cumin','sugar','mint']::text[],'Roasted mango cooler'),
 ('kosambari','Kosambari','ಕೋಸಂಬರಿ','A fresh Karnataka salad of soaked lentils, cucumber, coconut and lemon, finished with a light tempering.','karnataka','salads-raw','vegetarian',ARRAY['lunch','snack']::text[],'everyday_table',ARRAY['moong dal','cucumber','coconut','lemon','coriander']::text[],'Fresh lentil and vegetable salad'),
 ('kachumber','Kachumber Salad','कचूम्बर','A simple fresh salad of chopped cucumber, tomato and onion with lemon and herbs.','delhi','salads-raw','vegetarian',ARRAY['lunch','dinner']::text[],'everyday_table',ARRAY['cucumber','tomato','onion','lemon','coriander']::text[],'Fresh chopped salad'),
 ('koshimbir','Maharashtrian Koshimbir','कोशिंबीर','A cooling side salad of cucumber or other seasonal vegetables with yogurt, peanuts and coriander.','maharashtra','salads-raw','vegetarian',ARRAY['lunch','dinner']::text[],'everyday_table',ARRAY['cucumber','yogurt','peanuts','coriander','cumin']::text[],'Fresh yogurt-based salad'),
 ('andhra-avakaya','Avakaya','ఆవకాయ','A bold Andhra raw-mango pickle with mustard, chilli and oil, matured for use as a meal accompaniment.','andhra-pradesh','pickle-preserves','vegetarian',ARRAY['lunch','dinner']::text[],'seasonal',ARRAY['raw mango','mustard powder','red chilli','salt','sesame oil']::text[],'Oil-cured mango pickle'),
 ('khorisa-pickle','Khorisa Pickle','খৰিচা','A fermented bamboo-shoot preparation used as a pungent accompaniment in Assamese cooking.','assam','pickle-preserves','vegetarian',ARRAY['lunch','dinner']::text[],'seasonal',ARRAY['bamboo shoot','salt','mustard oil','chilli']::text[],'Fermented bamboo-shoot preserve'),
 ('inji-puli','Inji Puli','ഇഞ്ചി പുളി','A sweet-sour Kerala ginger and tamarind preserve served as an accompaniment with rice meals and festive sadya.','kerala','pickle-preserves','vegetarian',ARRAY['lunch','dinner']::text[],'festival_or_occasion',ARRAY['ginger','tamarind','jaggery','green chilli','curry leaves']::text[],'Sweet-sour ginger preserve'),
 ('gajar-gobhi-shalgam-achar','Punjabi Gajar Gobhi Shalgam Achar','ਗਾਜਰ ਗੋਭੀ ਸ਼ਲਗਮ ਦਾ ਅਚਾਰ','A winter pickle of carrot, cauliflower and turnip with mustard and warming spices.','punjab','pickle-preserves','vegetarian',ARRAY['lunch','dinner']::text[],'seasonal',ARRAY['carrot','cauliflower','turnip','mustard seeds','mustard oil']::text[],'Seasonal mixed vegetable pickle')
) AS seed(slug,name,local_name,description,state_slug,category_slug,food_type,meal_types,home_context,ingredients,method)
JOIN public.states s ON s.slug=seed.state_slug
JOIN public.dish_categories c ON c.slug=seed.category_slug
ON CONFLICT(slug) DO NOTHING;

UPDATE public.regional_dishes SET
 image_url='https://upload.wikimedia.org/wikipedia/commons/7/78/Idli_Dosa_with_sambar.jpg',
 image_alt='South Indian breakfast plate with idli, dosa, sambar and chutneys',
 image_credit='Anugya..Chidar / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Idli_Dosa_with_sambar.jpg',
 image_license='CC BY-SA 4.0',
 image_status='verified'
WHERE slug='idli-sambar';

UPDATE public.regional_dishes SET
 image_url='https://upload.wikimedia.org/wikipedia/commons/f/f5/Gujarati_Dhokla.jpg',
 image_alt='Gujarati dhokla pieces served on a white plate',
 image_credit='Sojanya / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Gujarati_Dhokla.jpg',
 image_license='CC BY-SA 4.0',
 image_status='verified'
WHERE slug='khaman-dhokla';

UPDATE public.regional_dishes SET
 image_url='https://upload.wikimedia.org/wikipedia/commons/d/d8/Bengali_fish_curry.jpg',
 image_alt='Bengali freshwater fish curry made with rohu',
 image_credit='Rohitkhan5 / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Bengali_fish_curry.jpg',
 image_license='CC BY-SA 4.0',
 image_status='verified'
WHERE slug='macher-jhol';

UPDATE public.regional_dishes SET
 image_url='https://upload.wikimedia.org/wikipedia/commons/2/25/Briyani_food.jpg',
 image_alt='A serving of biryani rice with spices',
 image_credit='ArulkumarRajamani / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Briyani_food.jpg',
 image_license='CC0 1.0',
 image_status='verified'
WHERE slug='hyderabadi-biryani';

UPDATE public.regional_dishes SET
 image_url='https://upload.wikimedia.org/wikipedia/commons/2/2c/Rajasthani_Dal_Bati_churma.jpg',
 image_alt='Traditional Rajasthani dal baati churma with baked wheat baati and lentil dal',
 image_credit='Nirmalbansal62 / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Rajasthani_Dal_Bati_churma.jpg',
 image_license='CC BY-SA 4.0',
 image_status='verified'
WHERE slug='dal-baati-churma';

UPDATE public.regional_dishes SET
 image_url='https://upload.wikimedia.org/wikipedia/commons/7/7a/Puttu_-_Kerala_food.jpg',
 image_alt='Steamed Kerala puttu rice cylinders with coconut',
 image_credit='Ramesh NG / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Puttu_-_Kerala_food.jpg',
 image_license='CC BY-SA 2.0',
 image_status='verified'
WHERE slug='puttu';

UPDATE public.regional_dishes SET
 image_url='https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Vada_Pav-Indian_street_food.JPG/1280px-Vada_Pav-Indian_street_food.JPG',
 image_alt='Mumbai vada pav served with chutney',
 image_credit='Rutvi Mistry / Wikimedia Commons',
 image_source_url='https://commons.wikimedia.org/wiki/File:Vada_Pav-Indian_street_food.JPG',
 image_license='CC BY-SA 4.0',
 image_status='verified'
WHERE slug='vada-pav';
