-- Additional traditional sweet and festival/home preparations for regional coverage.
WITH seed(slug,name,local_name,description,state_slug,food_type,meal_types,home_context,ingredients,method,source_name,source_url) AS (
  VALUES
  ('sakkarai-pongal','Sakkarai Pongal','சக்கரை பொங்கல்','A sweet rice-and-lentil preparation made with jaggery, ghee and nuts, especially associated with harvest and temple occasions.','tamil-nadu','vegetarian',ARRAY['breakfast','snack']::text[],'festival_or_occasion',ARRAY['rice','moong dal','jaggery','ghee','cashews','cardamom']::text[],'Rice and lentils cooked with jaggery','Incredible India – Tamil Nadu regional food guide','https://www.incredibleindia.gov.in/en/tamil-nadu/chennai/a-foodies-guide-to-trying-local'),
  ('ada-pradhaman','Ada Pradhaman','അട പ്രഥമൻ','A Kerala payasam made with rice ada, jaggery and coconut milk, often served at festive meals.','kerala','vegetarian',ARRAY['snack']::text[],'festival_or_occasion',ARRAY['rice ada','jaggery','coconut milk','ghee','cardamom']::text[],'Slow-simmered sweet pudding','FSSAI – Eat Right India Thali','https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf'),
  ('sukhdi','Sukhdi','સુખડી','A simple Gujarati sweet made with wheat flour, jaggery and ghee; commonly prepared at home.','gujarat','vegetarian',ARRAY['snack']::text[],'everyday_table',ARRAY['whole wheat flour','jaggery','ghee']::text[],'Roasted flour bound with melted jaggery','FSSAI – Eat Right India Thali','https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf'),
  ('puran-poli','Puran Poli','पुरणपोळी','A stuffed sweet flatbread filled with cooked chana dal and jaggery, prepared for festivals and family occasions.','maharashtra','vegetarian',ARRAY['breakfast','snack']::text[],'festival_or_occasion',ARRAY['wheat flour','chana dal','jaggery','cardamom','ghee']::text[],'Sweet pulse-stuffed griddle flatbread','FSSAI – Eat Right India Thali','https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf'),
  ('payesh','Payesh','পায়েস','A Bengali rice pudding commonly prepared with milk, rice and sugar or jaggery for celebrations and home occasions.','west-bengal','vegetarian',ARRAY['snack']::text[],'festival_or_occasion',ARRAY['rice','milk','sugar or jaggery','cardamom','nuts']::text[],'Slow-cooked milk and rice pudding','FSSAI – Eat Right India Thali','https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf'),
  ('chenna-poda','Chhena Poda','ଛେନା ପୋଡ଼','A baked Odisha sweet made with chhena, sugar and cardamom, traditionally browned to develop a caramelised crust.','odisha','vegetarian',ARRAY['snack']::text[],'festival_or_occasion',ARRAY['chhena','sugar','semolina','cardamom','ghee']::text[],'Baked fresh-cheese dessert','Incredible India – Odisha regional dishes','https://www.incredibleindia.gov.in/en/odisha/puri/15-famous-dishes-of-odisha-to-try-while-visiting-puri'),
  ('thekua','Thekua','ठेकुआ','A wheat-flour and jaggery sweet biscuit traditionally prepared for Chhath and shared at home.','bihar','vegetarian',ARRAY['snack']::text[],'festival_or_occasion',ARRAY['wheat flour','jaggery','ghee','fennel']::text[],'Hand-shaped and fried sweet biscuit','FSSAI – Eat Right India Thali','https://fssai.gov.in/docs/knowledge-hub/books/Eat-Right-India-Thali-English.pdf'),
  ('til-pitha','Til Pitha','তিল পিঠা','An Assamese rice-flour roll filled with sesame and jaggery, associated with Magh Bihu and home preparation.','assam','vegetarian',ARRAY['breakfast','snack']::text[],'festival_or_occasion',ARRAY['rice flour','sesame seeds','jaggery']::text[],'Rice-flour roll with sesame-jaggery filling','Incredible India – Assam','https://www.incredibleindia.gov.in/en/assam')
)
INSERT INTO public.regional_dishes(
 slug,name,local_name,description,region_id,state_id,category_id,food_type,meal_types,
 home_context,staple_ingredients,cooking_method,source_name,source_url,editorial_status,is_published
)
SELECT seed.slug,seed.name,seed.local_name,seed.description,s.region_id,s.id,c.id,seed.food_type,seed.meal_types,
 seed.home_context,seed.ingredients,seed.method,seed.source_name,seed.source_url,'needs_local_review',true
FROM seed
JOIN public.states s ON s.slug=seed.state_slug
JOIN public.dish_categories c ON c.slug='sweets-festival'
ON CONFLICT (slug) DO UPDATE SET
 name=EXCLUDED.name,local_name=EXCLUDED.local_name,description=EXCLUDED.description,
 region_id=EXCLUDED.region_id,state_id=EXCLUDED.state_id,category_id=EXCLUDED.category_id,
 food_type=EXCLUDED.food_type,meal_types=EXCLUDED.meal_types,home_context=EXCLUDED.home_context,
 staple_ingredients=EXCLUDED.staple_ingredients,cooking_method=EXCLUDED.cooking_method,
 source_name=EXCLUDED.source_name,source_url=EXCLUDED.source_url,
 editorial_status='needs_local_review',is_published=true,updated_at=now();
