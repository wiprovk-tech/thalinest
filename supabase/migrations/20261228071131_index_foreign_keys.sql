-- Add covering indexes for foreign keys flagged by Supabase performance advisors.
create index if not exists idx_cuisines_city on public.cuisines(city_id);
create index if not exists idx_grocery_list_items_ingredient on public.grocery_list_items(ingredient_id);
create index if not exists idx_grocery_lists_meal_plan on public.grocery_lists(meal_plan_id);
create index if not exists idx_pantry_items_ingredient on public.pantry_items(ingredient_id);
create index if not exists idx_planned_meal_recipes_recipe on public.planned_meal_recipes(recipe_id);
create index if not exists idx_recipe_ingredients_ingredient on public.recipe_ingredients(ingredient_id);
create index if not exists idx_recipes_city on public.recipes(city_id);
create index if not exists idx_recipes_region on public.recipes(region_id);
create index if not exists idx_saved_recipes_recipe on public.saved_recipes(recipe_id);
create index if not exists idx_user_profiles_city on public.user_profiles(city_id);
