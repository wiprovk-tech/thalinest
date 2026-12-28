-- ThaliNest starter catalogue and planner idempotency constraints.
-- Starter quantities are illustrative estimates and must be reviewed before production use.
begin;

create unique index if not exists uq_meal_plans_user_week
  on public.meal_plans(user_id, start_date, end_date);

create unique index if not exists uq_grocery_list_items_list_ingredient
  on public.grocery_list_items(grocery_list_id, ingredient_id);

insert into public.ingredients (name, category, default_unit) values
  ('Rice','grains','g'),('Toor dal','pulses','g'),('Carrot','vegetables','g'),('Beans','vegetables','g'),
  ('Tamarind','spices','g'),('Bisi bele bath powder','spices','g'),('Dosa batter','batter','g'),
  ('Potatoes','vegetables','g'),('Onion','vegetables','g'),('Green chilli','vegetables','g'),
  ('Red chutney','condiments','g'),('Curry leaves','herbs','g'),('Basmati rice','grains','g'),
  ('Mixed vegetables','vegetables','g'),('Yoghurt','dairy','g'),('Mint','herbs','g'),
  ('Biryani masala','spices','g'),('Moong dal','pulses','g'),('Black pepper','spices','g'),
  ('Cumin','spices','g'),('Ginger','vegetables','g'),('Cashews','nuts','g'),('Ghee','dairy','g'),
  ('Chicken','meat','g'),('Tomato','vegetables','g'),('Fennel seeds','spices','g'),
  ('Chickpeas (dry)','pulses','g'),('Chole masala','spices','g'),('Coriander leaves','herbs','g')
on conflict (name) do update set category = excluded.category, default_unit = excluded.default_unit;

insert into public.recipes (
  slug,name,description,region_id,state_id,cuisine_id,food_type,meal_types,categories,image_url,
  servings,prep_minutes,cook_minutes,difficulty,source_name,is_featured,is_published
)
select v.slug,v.name,v.description,r.id,s.id,c.id,v.food_type,v.meal_types,
  array['daily_life','starter','editorial_review_pending'],v.image_url,v.servings,
  v.prep_minutes,v.cook_minutes,v.difficulty,
  'ThaliNest starter estimates — editorial validation required',true,true
from (values
  ('bisi-bele-bath','Bisi Bele Bath','A comforting Karnataka rice, lentil and vegetable dish with a fragrant spice blend.','south-indian','karnataka',null::text,'vegetarian',array['lunch']::text[],'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=900&q=85',4,15,35,'medium'),
  ('mysore-masala-dosa','Mysore Masala Dosa','Crisp dosa with a gently spiced potato filling and red chutney.','south-indian','karnataka','mysorean','vegetarian',array['breakfast']::text[],'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=85',2,10,20,'medium'),
  ('hyderabadi-veg-biryani','Hyderabadi Veg Dum Biryani','Layered fragrant rice, vegetables, herbs and warming whole spices.','south-indian','telangana','hyderabadi','vegetarian',array['lunch','dinner']::text[],'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=85',4,25,40,'hard'),
  ('ven-pongal','Ven Pongal','Soft rice and moong dal seasoned with pepper, cumin, ginger and cashews.','south-indian','tamil-nadu','tamil','vegetarian',array['breakfast']::text[],'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=900&q=85',3,5,25,'easy'),
  ('chettinad-chicken','Chettinad Chicken','A bold Tamil Nadu chicken curry with roasted spices and curry leaves.','south-indian','tamil-nadu','chettinad','non_vegetarian',array['lunch','dinner']::text[],'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=85',4,20,35,'medium'),
  ('punjabi-chole','Punjabi Chole','Slow-simmered chickpeas in a tangy, deeply spiced North Indian gravy.','north-indian','punjab','punjabi','vegetarian',array['lunch','dinner']::text[],'https://images.unsplash.com/photo-1626132647523-66f5bf380027?auto=format&fit=crop&w=900&q=85',4,15,45,'medium')
) as v(slug,name,description,region_slug,state_slug,cuisine_slug,food_type,meal_types,image_url,servings,prep_minutes,cook_minutes,difficulty)
join public.food_regions r on r.slug=v.region_slug
join public.states s on s.slug=v.state_slug
left join public.cuisines c on c.slug=v.cuisine_slug
on conflict (slug) do update set
  name=excluded.name,description=excluded.description,region_id=excluded.region_id,state_id=excluded.state_id,
  cuisine_id=excluded.cuisine_id,food_type=excluded.food_type,meal_types=excluded.meal_types,
  image_url=excluded.image_url,servings=excluded.servings,prep_minutes=excluded.prep_minutes,
  cook_minutes=excluded.cook_minutes,difficulty=excluded.difficulty,source_name=excluded.source_name,
  is_featured=excluded.is_featured,is_published=excluded.is_published;

insert into public.recipe_ingredients (recipe_id,ingredient_id,quantity,unit,quantity_note,sort_order)
select r.id,i.id,v.quantity,'g','Starter estimate; verify before production use.',v.sort_order
from (values
  ('bisi-bele-bath','Rice',200::numeric,1),('bisi-bele-bath','Toor dal',80,2),('bisi-bele-bath','Carrot',100,3),('bisi-bele-bath','Beans',80,4),('bisi-bele-bath','Tamarind',15,5),('bisi-bele-bath','Bisi bele bath powder',25,6),
  ('mysore-masala-dosa','Dosa batter',400,1),('mysore-masala-dosa','Potatoes',250,2),('mysore-masala-dosa','Onion',60,3),('mysore-masala-dosa','Green chilli',5,4),('mysore-masala-dosa','Red chutney',30,5),('mysore-masala-dosa','Curry leaves',3,6),
  ('hyderabadi-veg-biryani','Basmati rice',300,1),('hyderabadi-veg-biryani','Mixed vegetables',300,2),('hyderabadi-veg-biryani','Onion',150,3),('hyderabadi-veg-biryani','Yoghurt',100,4),('hyderabadi-veg-biryani','Mint',10,5),('hyderabadi-veg-biryani','Biryani masala',20,6),
  ('ven-pongal','Rice',180,1),('ven-pongal','Moong dal',80,2),('ven-pongal','Black pepper',3,3),('ven-pongal','Cumin',3,4),('ven-pongal','Ginger',10,5),('ven-pongal','Cashews',20,6),('ven-pongal','Ghee',30,7),
  ('chettinad-chicken','Chicken',700,1),('chettinad-chicken','Onion',150,2),('chettinad-chicken','Tomato',150,3),('chettinad-chicken','Curry leaves',4,4),('chettinad-chicken','Fennel seeds',6,5),('chettinad-chicken','Black pepper',5,6),
  ('punjabi-chole','Chickpeas (dry)',250,1),('punjabi-chole','Onion',150,2),('punjabi-chole','Tomato',150,3),('punjabi-chole','Ginger',15,4),('punjabi-chole','Chole masala',20,5),('punjabi-chole','Coriander leaves',10,6)
) as v(recipe_slug,ingredient_name,quantity,sort_order)
join public.recipes r on r.slug=v.recipe_slug
join public.ingredients i on i.name=v.ingredient_name
on conflict (recipe_id,ingredient_id,sort_order) do update set
  quantity=excluded.quantity,unit=excluded.unit,quantity_note=excluded.quantity_note;

insert into public.recipe_steps (recipe_id,step_number,instruction)
select r.id,v.step_number,v.instruction
from (values
  ('bisi-bele-bath',1,'Wash and cook rice and toor dal until soft.'),('bisi-bele-bath',2,'Cook the vegetables with tamarind and the spice powder.'),('bisi-bele-bath',3,'Combine rice and dal with the vegetables; simmer until creamy.'),('bisi-bele-bath',4,'Finish with a tempering and serve hot.'),
  ('mysore-masala-dosa',1,'Prepare the potato masala.'),('mysore-masala-dosa',2,'Spread dosa batter thinly on a hot pan.'),('mysore-masala-dosa',3,'Apply red chutney and add the potato masala.'),('mysore-masala-dosa',4,'Fold and serve with sambar and chutney.'),
  ('hyderabadi-veg-biryani',1,'Parboil basmati rice with whole spices.'),('hyderabadi-veg-biryani',2,'Prepare the vegetable masala.'),('hyderabadi-veg-biryani',3,'Layer rice, vegetables, herbs and fried onions.'),('hyderabadi-veg-biryani',4,'Seal and cook on low heat until fragrant.'),
  ('ven-pongal',1,'Roast moong dal lightly.'),('ven-pongal',2,'Cook rice and dal together until soft.'),('ven-pongal',3,'Prepare a ghee tempering with pepper, cumin, ginger and cashews.'),('ven-pongal',4,'Mix and serve warm.'),
  ('chettinad-chicken',1,'Roast and grind the whole spices.'),('chettinad-chicken',2,'Sauté onion, tomato and curry leaves.'),('chettinad-chicken',3,'Add chicken and the spice mixture.'),('chettinad-chicken',4,'Cook until the chicken is tender and the gravy thickens.'),
  ('punjabi-chole',1,'Soak chickpeas and cook until tender.'),('punjabi-chole',2,'Prepare an onion, tomato and spice masala.'),('punjabi-chole',3,'Add chickpeas and simmer to blend flavours.'),('punjabi-chole',4,'Finish with coriander and serve.')
) as v(recipe_slug,step_number,instruction)
join public.recipes r on r.slug=v.recipe_slug
on conflict (recipe_id,step_number) do update set instruction=excluded.instruction;

grant select on public.ingredients,public.recipes,public.recipe_ingredients,public.recipe_steps to anon,authenticated;
grant select,insert,update,delete on public.meal_plans,public.planned_meals,public.planned_meal_recipes,public.grocery_lists,public.grocery_list_items to authenticated;

commit;
