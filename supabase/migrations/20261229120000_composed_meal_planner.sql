begin;

-- Tag existing dishes as either a complete plate or a main that needs accompaniments.
update public.recipes
set categories = array_remove(array_remove(array_remove(array_remove(
  categories, 'meal_role_main'), 'meal_role_complete'), 'meal_role_staple'), 'meal_role_side')
where is_published = true;

update public.recipes
set categories = array_append(categories, 'meal_role_complete')
where is_published = true
  and lower(name) in (
    'bisi bele bath', 'hyderabadi veg dum biryani', 'kongunadu arisi paruppu sadam',
    'litti chokha', 'puttu with kadala curry', 'chandigarh naan with chana',
    'gujarati dal dhokli', 'ragi mudde with saaru', 'pithla bhakri',
    'dal baati churma', 'vegetable thukpa', 'khasi jadoh',
    'awadhi mutton dum biryani', 'ladakhi paba with tangtur',
    'haryanvi bajra roti with bathua raita', 'monpa zan millet porridge', 'sattu paratha'
  );

-- Any other published lunch/dinner guide is a main dish and will be completed
-- with a staple, a vegetable, and a suitable accompaniment.
update public.recipes
set categories = array_append(categories, 'meal_role_main')
where is_published = true
  and meal_types && array['lunch','dinner']::text[]
  and not categories @> array['meal_role_complete']::text[]
  and not categories @> array['planner_component']::text[];

-- Reusable building blocks are kept out of recipe discovery but participate in
-- planning and grocery aggregation like normal recipes.
with component_data as (
  select * from jsonb_to_recordset($components$[
    {"slug":"planner-steamed-rice","name":"Steamed Rice","description":"Plain steamed rice, portioned as the staple for a complete lunch or dinner plate.","food_type":"vegetarian","meal_types":["lunch","dinner"],"categories":["planner_component","meal_role_staple"],"servings":4,"prep":5,"cook":20,"difficulty":"easy","ingredients":[{"name":"Raw rice","category":"grains","quantity":300,"unit":"g"}],"steps":["Rinse the rice until the water runs mostly clear.","Add fresh water and cook until the grains are tender and separate.","Rest covered for five minutes, then fluff gently and serve hot."]},
    {"slug":"planner-whole-wheat-chapati","name":"Whole Wheat Chapati","description":"Soft whole-wheat chapatis to serve with a regional curry or vegetable dish.","food_type":"vegetarian","meal_types":["lunch","dinner"],"categories":["planner_component","meal_role_staple"],"servings":4,"prep":20,"cook":15,"difficulty":"easy","ingredients":[{"name":"Whole wheat flour","category":"grains","quantity":300,"unit":"g"},{"name":"Cooking oil","category":"oils","quantity":10,"unit":"ml"},{"name":"Salt","category":"other","quantity":4,"unit":"g"}],"steps":["Mix flour and salt; add water gradually and knead into a soft dough.","Rest the dough for 15 minutes, then divide into eight balls.","Roll each ball thinly and cook on a hot tawa, turning until cooked on both sides.","Brush lightly with oil if desired and keep covered until serving."]},
    {"slug":"planner-seasonal-vegetable-poriyal","name":"Seasonal Vegetable Poriyal","description":"A simple beans-and-carrot poriyal with coconut, included as the vegetable side for a balanced plate.","food_type":"vegetarian","meal_types":["lunch","dinner"],"categories":["planner_component","meal_role_side"],"servings":4,"prep":10,"cook":15,"difficulty":"easy","ingredients":[{"name":"Beans","category":"vegetables","quantity":180,"unit":"g"},{"name":"Carrot","category":"vegetables","quantity":180,"unit":"g"},{"name":"Fresh coconut","category":"other","quantity":25,"unit":"g"},{"name":"Mustard seeds","category":"spices","quantity":3,"unit":"g"},{"name":"Curry leaves","category":"herbs","quantity":3,"unit":"g"},{"name":"Cooking oil","category":"oils","quantity":15,"unit":"ml"},{"name":"Salt","category":"other","quantity":4,"unit":"g"}],"steps":["Wash and finely chop the beans and carrot.","Temper mustard seeds and curry leaves in hot oil.","Add the vegetables, salt and a splash of water; cover and cook until just tender.","Finish with fresh coconut and serve as a side."]},
    {"slug":"planner-seasonal-vegetable-sabzi","name":"Seasonal Vegetable Sabzi","description":"A homestyle carrot, potato and tomato sabzi to accompany a North or Central Indian meal.","food_type":"vegetarian","meal_types":["lunch","dinner"],"categories":["planner_component","meal_role_side"],"servings":4,"prep":10,"cook":20,"difficulty":"easy","ingredients":[{"name":"Carrot","category":"vegetables","quantity":150,"unit":"g"},{"name":"Potato","category":"vegetables","quantity":180,"unit":"g"},{"name":"Tomato","category":"vegetables","quantity":100,"unit":"g"},{"name":"Onion","category":"vegetables","quantity":60,"unit":"g"},{"name":"Cumin","category":"spices","quantity":3,"unit":"g"},{"name":"Turmeric","category":"spices","quantity":2,"unit":"g"},{"name":"Coriander leaves","category":"herbs","quantity":8,"unit":"g"},{"name":"Cooking oil","category":"oils","quantity":18,"unit":"ml"},{"name":"Salt","category":"other","quantity":4,"unit":"g"}],"steps":["Wash and cut the vegetables into even pieces.","Heat oil and temper cumin; sauté onion until softened.","Add tomato, turmeric, salt and the vegetables with a splash of water.","Cover and cook until tender; finish with coriander leaves."]},
    {"slug":"planner-tomato-rasam","name":"Tomato Rasam","description":"A light pepper-and-cumin tomato rasam served alongside rice and a main dish.","food_type":"vegetarian","meal_types":["lunch","dinner"],"categories":["planner_component","meal_role_side"],"servings":4,"prep":8,"cook":12,"difficulty":"easy","ingredients":[{"name":"Tomato","category":"vegetables","quantity":180,"unit":"g"},{"name":"Tamarind","category":"spices","quantity":10,"unit":"g"},{"name":"Cumin","category":"spices","quantity":3,"unit":"g"},{"name":"Black pepper","category":"spices","quantity":2,"unit":"g"},{"name":"Garlic","category":"vegetables","quantity":8,"unit":"g"},{"name":"Curry leaves","category":"herbs","quantity":3,"unit":"g"},{"name":"Coriander leaves","category":"herbs","quantity":8,"unit":"g"},{"name":"Cooking oil","category":"oils","quantity":8,"unit":"ml"},{"name":"Salt","category":"other","quantity":4,"unit":"g"}],"steps":["Soak tamarind in warm water and extract a light juice.","Crush cumin, pepper and garlic coarsely.","Simmer tomato, tamarind water, salt and the crushed spices until the raw smell fades.","Finish with a tempering, curry leaves and coriander; serve hot."]},
    {"slug":"planner-plain-curd","name":"Plain Curd","description":"A cool bowl of plain curd as a simple accompaniment to a spiced meal.","food_type":"vegetarian","meal_types":["lunch","dinner"],"categories":["planner_component","meal_role_side"],"servings":4,"prep":2,"cook":0,"difficulty":"easy","ingredients":[{"name":"Yogurt","category":"dairy","quantity":300,"unit":"g"}],"steps":["Whisk the curd briefly until smooth.","Chill until serving and portion into small bowls alongside the meal."]}
  ]$components$::jsonb) as x(
    slug text,name text,description text,food_type text,meal_types text[],categories text[],
    servings integer,prep integer,cook integer,difficulty text,ingredients jsonb,steps jsonb
  )
),
upserted as (
  insert into public.recipes(slug,name,description,food_type,meal_types,categories,servings,prep_minutes,cook_minutes,difficulty,is_featured,is_published)
  select slug,name,description,food_type,meal_types,categories,servings,prep,cook,difficulty,false,true
  from component_data
  on conflict (slug) do update set name=excluded.name,description=excluded.description,
    food_type=excluded.food_type,meal_types=excluded.meal_types,categories=excluded.categories,
    servings=excluded.servings,prep_minutes=excluded.prep_minutes,cook_minutes=excluded.cook_minutes,
    difficulty=excluded.difficulty,is_published=true,updated_at=now()
  returning id,slug
),
ingredient_source as (
  select u.id as recipe_id,j.value->>'name' as ingredient_name,
    coalesce(j.value->>'category','other') as category,
    coalesce(j.value->>'unit','g') as unit,(j.value->>'quantity')::numeric as quantity,
    j.ordinality::integer as sort_order
  from upserted u join component_data d on d.slug=u.slug
  cross join lateral jsonb_array_elements(d.ingredients) with ordinality as j(value,ordinality)
),
upserted_ingredients as (
  insert into public.ingredients(name,category,default_unit)
  select ingredient_name,min(category),min(unit) from ingredient_source group by ingredient_name
  on conflict (name) do update
    set default_unit=coalesce(ingredients.default_unit,excluded.default_unit)
  returning id,name
),
ingredient_links as (
  insert into public.recipe_ingredients(recipe_id,ingredient_id,quantity,unit,sort_order)
  select src.recipe_id,ing.id,src.quantity,src.unit,src.sort_order
  from ingredient_source src join upserted_ingredients ing on ing.name=src.ingredient_name
  on conflict (recipe_id,ingredient_id,sort_order) do update
    set quantity=excluded.quantity,unit=excluded.unit
  returning recipe_id
),
step_source as (
  select u.id as recipe_id,j.ordinality::integer as step_number,j.value #>> '{}' as instruction
  from upserted u join component_data d on d.slug=u.slug
  cross join lateral jsonb_array_elements(d.steps) with ordinality as j(value,ordinality)
),
step_links as (
  insert into public.recipe_steps(recipe_id,step_number,instruction)
  select recipe_id,step_number,instruction from step_source
  on conflict (recipe_id,step_number) do update set instruction=excluded.instruction
  returning recipe_id
)
select (select count(*) from upserted) as components_seeded,
       (select count(distinct recipe_id) from ingredient_links) as components_with_ingredients,
       (select count(distinct recipe_id) from step_links) as components_with_steps;

create or replace function public.save_weekly_meal_plan(
  p_start_date date, p_end_date date, p_servings integer, p_assignments jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_plan_id uuid;
  v_assignment jsonb;
  v_meal_date date;
  v_meal_slot text;
  v_recipe_id uuid;
  v_recipe_servings integer;
  v_selection_source text;
  v_planned_meal_id uuid;
begin
  if v_user_id is null then
    raise exception 'Sign in to save a meal plan' using errcode = '28000';
  end if;
  if p_start_date is null or p_end_date <> p_start_date + 6 then
    raise exception 'A weekly plan must cover exactly seven days' using errcode = '22023';
  end if;
  if p_servings is null or p_servings < 1 or p_servings > 100 then
    raise exception 'Servings must be between 1 and 100' using errcode = '22023';
  end if;
  if p_assignments is null or pg_catalog.jsonb_typeof(p_assignments) <> 'array' then
    raise exception 'Assignments must be a JSON array' using errcode = '22023';
  end if;

  insert into public.meal_plans (user_id, title, start_date, end_date, servings)
  values (v_user_id, 'Weekly meal plan', p_start_date, p_end_date, p_servings)
  on conflict (user_id, start_date, end_date)
  do update set servings = excluded.servings, updated_at = pg_catalog.now()
  returning id into v_plan_id;

  for v_assignment in
    select value from pg_catalog.jsonb_array_elements(p_assignments) as item(value)
  loop
    v_meal_date := (v_assignment ->> 'meal_date')::date;
    v_meal_slot := v_assignment ->> 'meal_slot';
    v_recipe_id := (v_assignment ->> 'recipe_id')::uuid;
    v_recipe_servings := coalesce((v_assignment ->> 'servings')::integer, p_servings);
    v_selection_source := coalesce(v_assignment ->> 'selection_source', 'manual');

    if v_meal_date < p_start_date or v_meal_date > p_end_date then
      raise exception 'A planned meal date is outside this week' using errcode = '22023';
    end if;
    if v_meal_slot not in ('breakfast', 'lunch', 'dinner') then
      raise exception 'Unsupported meal slot: %', v_meal_slot using errcode = '22023';
    end if;
    if v_recipe_servings < 1 or v_recipe_servings > 100 then
      raise exception 'Recipe servings must be between 1 and 100' using errcode = '22023';
    end if;
    if v_selection_source not in ('manual','daily_suggestion') then
      raise exception 'Unsupported recipe selection source' using errcode = '22023';
    end if;
    if not exists (select 1 from public.recipes r where r.id = v_recipe_id and r.is_published = true) then
      raise exception 'Selected recipe is not available' using errcode = '22023';
    end if;
  end loop;

  delete from public.planned_meals pm
  where pm.meal_plan_id = v_plan_id
    and not exists (
      select 1 from pg_catalog.jsonb_array_elements(p_assignments) as item(value)
      where (item.value ->> 'meal_date')::date = pm.meal_date
        and item.value ->> 'meal_slot' = pm.meal_slot
    );

  for v_assignment in
    select distinct on ((value ->> 'meal_date'), (value ->> 'meal_slot')) value
    from pg_catalog.jsonb_array_elements(p_assignments) as item(value)
    order by (value ->> 'meal_date'), (value ->> 'meal_slot')
  loop
    v_meal_date := (v_assignment ->> 'meal_date')::date;
    v_meal_slot := v_assignment ->> 'meal_slot';
    insert into public.planned_meals (meal_plan_id, meal_date, meal_slot)
    values (v_plan_id, v_meal_date, v_meal_slot)
    on conflict (meal_plan_id, meal_date, meal_slot)
    do update set notes = null
    returning id into v_planned_meal_id;
  end loop;

  delete from public.planned_meal_recipes pmr
  where pmr.planned_meal_id in (
    select pm.id from public.planned_meals pm where pm.meal_plan_id = v_plan_id
  );

  insert into public.planned_meal_recipes (planned_meal_id, recipe_id, servings, sort_order, selection_source)
  select pm.id, (item.value ->> 'recipe_id')::uuid,
    coalesce((item.value ->> 'servings')::integer, p_servings),
    (item.ordinality - 1)::integer,
    coalesce(item.value ->> 'selection_source', 'manual')
  from pg_catalog.jsonb_array_elements(p_assignments) with ordinality as item(value,ordinality)
  join public.planned_meals pm
    on pm.meal_plan_id = v_plan_id
   and pm.meal_date = (item.value ->> 'meal_date')::date
   and pm.meal_slot = item.value ->> 'meal_slot'
  on conflict (planned_meal_id, recipe_id)
  do update set servings=excluded.servings,sort_order=excluded.sort_order,selection_source=excluded.selection_source;

  return v_plan_id;
end;
$$;

revoke all on function public.save_weekly_meal_plan(date,date,integer,jsonb) from public, anon;
grant execute on function public.save_weekly_meal_plan(date,date,integer,jsonb) to authenticated;

commit;
