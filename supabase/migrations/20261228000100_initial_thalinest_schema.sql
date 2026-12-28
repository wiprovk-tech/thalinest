-- ThaliNest initial schema for the previously empty public schema.
-- Creates the core food catalogue and private household planning tables.
-- All public-schema tables enable Row Level Security.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

create table public.food_regions (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.states (
  id bigint generated always as identity primary key,
  country_code text not null default 'IN',
  name text not null,
  slug text not null unique,
  region_id bigint not null references public.food_regions(id),
  is_union_territory boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.cities (
  id bigint generated always as identity primary key,
  state_id bigint not null references public.states(id) on delete cascade,
  name text not null,
  slug text not null,
  created_at timestamptz not null default now(),
  unique (state_id, slug)
);

create table public.cuisines (
  id bigint generated always as identity primary key,
  state_id bigint references public.states(id) on delete set null,
  city_id bigint references public.cities(id) on delete set null,
  name text not null,
  slug text not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.ingredients (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null default 'other',
  default_unit text,
  created_at timestamptz not null default now()
);

create table public.recipes (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  description text,
  region_id bigint references public.food_regions(id) on delete set null,
  state_id bigint references public.states(id) on delete set null,
  city_id bigint references public.cities(id) on delete set null,
  cuisine_id bigint references public.cuisines(id) on delete set null,
  food_type text not null check (food_type in ('vegetarian', 'egg', 'non_vegetarian')),
  meal_types text[] not null default '{}',
  categories text[] not null default '{daily_life}',
  image_url text,
  servings integer not null default 2 check (servings between 1 and 100),
  prep_minutes integer check (prep_minutes is null or prep_minutes >= 0),
  cook_minutes integer check (cook_minutes is null or cook_minutes >= 0),
  difficulty text check (difficulty is null or difficulty in ('easy', 'medium', 'hard')),
  nutrition jsonb not null default '{}'::jsonb,
  source_name text,
  source_url text,
  is_featured boolean not null default false,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.recipe_ingredients (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  ingredient_id uuid not null references public.ingredients(id),
  quantity numeric(12,3) check (quantity is null or quantity >= 0),
  unit text not null,
  quantity_note text,
  sort_order integer not null default 0,
  unique (recipe_id, ingredient_id, sort_order)
);

create table public.recipe_steps (
  id uuid primary key default gen_random_uuid(),
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  step_number integer not null check (step_number > 0),
  instruction text not null,
  duration_minutes integer check (duration_minutes is null or duration_minutes >= 0),
  unique (recipe_id, step_number)
);

create table public.user_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  city_id bigint references public.cities(id) on delete set null,
  household_size integer not null default 2 check (household_size between 1 and 100),
  preferred_region_ids bigint[] not null default '{}',
  preferred_state_ids bigint[] not null default '{}',
  preferred_cuisine_ids bigint[] not null default '{}',
  food_preference text not null default 'all' check (food_preference in ('all', 'vegetarian', 'egg', 'non_vegetarian')),
  preferred_categories text[] not null default '{}',
  excluded_ingredients text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.saved_recipes (
  user_id uuid not null references auth.users(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, recipe_id)
);

create table public.meal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null default 'My meal plan',
  start_date date not null,
  end_date date not null,
  servings integer not null default 2 check (servings between 1 and 100),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date >= start_date)
);

create table public.planned_meals (
  id uuid primary key default gen_random_uuid(),
  meal_plan_id uuid not null references public.meal_plans(id) on delete cascade,
  meal_date date not null,
  meal_slot text not null check (meal_slot in ('breakfast', 'lunch', 'snack', 'dinner')),
  notes text,
  created_at timestamptz not null default now(),
  unique (meal_plan_id, meal_date, meal_slot)
);

create table public.planned_meal_recipes (
  id uuid primary key default gen_random_uuid(),
  planned_meal_id uuid not null references public.planned_meals(id) on delete cascade,
  recipe_id uuid not null references public.recipes(id),
  servings integer not null default 2 check (servings between 1 and 100),
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  unique (planned_meal_id, recipe_id)
);

create table public.pantry_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id) on delete set null,
  custom_name text,
  quantity numeric(12,3) not null default 0 check (quantity >= 0),
  unit text not null,
  expiry_date date,
  storage_location text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ingredient_id is not null or nullif(trim(custom_name), '') is not null)
);

create table public.grocery_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  meal_plan_id uuid references public.meal_plans(id) on delete set null,
  title text not null default 'My grocery list',
  status text not null default 'active' check (status in ('active', 'completed', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.grocery_list_items (
  id uuid primary key default gen_random_uuid(),
  grocery_list_id uuid not null references public.grocery_lists(id) on delete cascade,
  ingredient_id uuid references public.ingredients(id) on delete set null,
  custom_name text,
  quantity numeric(12,3) check (quantity is null or quantity >= 0),
  unit text,
  category text not null default 'other',
  is_purchased boolean not null default false,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ingredient_id is not null or nullif(trim(custom_name), '') is not null)
);

create index idx_states_region on public.states(region_id, sort_order);
create index idx_cities_state on public.cities(state_id, name);
create index idx_cuisines_state on public.cuisines(state_id, name);
create index idx_recipes_published on public.recipes(is_published, is_featured);
create index idx_recipes_state on public.recipes(state_id);
create index idx_recipes_cuisine on public.recipes(cuisine_id);
create index idx_recipe_ingredients_recipe on public.recipe_ingredients(recipe_id);
create index idx_recipe_steps_recipe on public.recipe_steps(recipe_id, step_number);
create index idx_meal_plans_user_dates on public.meal_plans(user_id, start_date, end_date);
create index idx_planned_meals_plan_date on public.planned_meals(meal_plan_id, meal_date);
create index idx_pantry_user_expiry on public.pantry_items(user_id, expiry_date);
create index idx_grocery_lists_user_status on public.grocery_lists(user_id, status);
create index idx_grocery_items_list on public.grocery_list_items(grocery_list_id);

create trigger set_recipes_updated_at before update on public.recipes for each row execute function public.set_updated_at();
create trigger set_user_profiles_updated_at before update on public.user_profiles for each row execute function public.set_updated_at();
create trigger set_meal_plans_updated_at before update on public.meal_plans for each row execute function public.set_updated_at();
create trigger set_pantry_items_updated_at before update on public.pantry_items for each row execute function public.set_updated_at();
create trigger set_grocery_lists_updated_at before update on public.grocery_lists for each row execute function public.set_updated_at();
create trigger set_grocery_items_updated_at before update on public.grocery_list_items for each row execute function public.set_updated_at();

insert into public.food_regions (name, slug, sort_order) values
  ('North Indian', 'north-indian', 1), ('South Indian', 'south-indian', 2),
  ('East Indian', 'east-indian', 3), ('West Indian', 'west-indian', 4),
  ('Central Indian', 'central-indian', 5), ('Northeast Indian', 'northeast-indian', 6)
on conflict (slug) do update set name = excluded.name, sort_order = excluded.sort_order;

insert into public.states (country_code, name, slug, region_id, is_union_territory, sort_order)
select 'IN', v.name, v.slug, r.id, v.is_ut, v.sort_order
from (values
  ('Andhra Pradesh','andhra-pradesh','south-indian',false,1),
  ('Arunachal Pradesh','arunachal-pradesh','northeast-indian',false,2),
  ('Assam','assam','northeast-indian',false,3),
  ('Bihar','bihar','east-indian',false,4),
  ('Chhattisgarh','chhattisgarh','central-indian',false,5),
  ('Goa','goa','west-indian',false,6),
  ('Gujarat','gujarat','west-indian',false,7),
  ('Haryana','haryana','north-indian',false,8),
  ('Himachal Pradesh','himachal-pradesh','north-indian',false,9),
  ('Jharkhand','jharkhand','east-indian',false,10),
  ('Karnataka','karnataka','south-indian',false,11),
  ('Kerala','kerala','south-indian',false,12),
  ('Madhya Pradesh','madhya-pradesh','central-indian',false,13),
  ('Maharashtra','maharashtra','west-indian',false,14),
  ('Manipur','manipur','northeast-indian',false,15),
  ('Meghalaya','meghalaya','northeast-indian',false,16),
  ('Mizoram','mizoram','northeast-indian',false,17),
  ('Nagaland','nagaland','northeast-indian',false,18),
  ('Odisha','odisha','east-indian',false,19),
  ('Punjab','punjab','north-indian',false,20),
  ('Rajasthan','rajasthan','north-indian',false,21),
  ('Sikkim','sikkim','northeast-indian',false,22),
  ('Tamil Nadu','tamil-nadu','south-indian',false,23),
  ('Telangana','telangana','south-indian',false,24),
  ('Tripura','tripura','northeast-indian',false,25),
  ('Uttar Pradesh','uttar-pradesh','north-indian',false,26),
  ('Uttarakhand','uttarakhand','north-indian',false,27),
  ('West Bengal','west-bengal','east-indian',false,28),
  ('Andaman and Nicobar Islands','andaman-and-nicobar-islands','east-indian',true,29),
  ('Chandigarh','chandigarh','north-indian',true,30),
  ('Dadra and Nagar Haveli and Daman and Diu','dadra-and-nagar-haveli-and-daman-and-diu','west-indian',true,31),
  ('Delhi','delhi','north-indian',true,32),
  ('Jammu and Kashmir','jammu-and-kashmir','north-indian',true,33),
  ('Ladakh','ladakh','north-indian',true,34),
  ('Lakshadweep','lakshadweep','south-indian',true,35),
  ('Puducherry','puducherry','south-indian',true,36)
) as v(name, slug, region_slug, is_ut, sort_order)
join public.food_regions r on r.slug = v.region_slug
on conflict (slug) do update set
  name = excluded.name, region_id = excluded.region_id,
  is_union_territory = excluded.is_union_territory, sort_order = excluded.sort_order;

insert into public.cities (state_id, name, slug)
select s.id, v.name, v.slug
from (values
  ('telangana','Hyderabad','hyderabad'), ('karnataka','Mysuru','mysuru'),
  ('karnataka','Mangaluru','mangaluru'), ('karnataka','Udupi','udupi'),
  ('karnataka','Madikeri','madikeri'), ('tamil-nadu','Chennai','chennai'),
  ('tamil-nadu','Karaikudi','karaikudi'), ('tamil-nadu','Coimbatore','coimbatore'),
  ('kerala','Kozhikode','kozhikode'), ('kerala','Kochi','kochi'),
  ('punjab','Amritsar','amritsar'), ('uttar-pradesh','Lucknow','lucknow'),
  ('west-bengal','Kolkata','kolkata'), ('maharashtra','Mumbai','mumbai'),
  ('maharashtra','Pune','pune'), ('gujarat','Ahmedabad','ahmedabad'), ('goa','Panaji','panaji')
) as v(state_slug, name, slug)
join public.states s on s.slug = v.state_slug
on conflict (state_id, slug) do nothing;

insert into public.cuisines (state_id, city_id, name, slug, description)
select s.id, c.id, v.name, v.slug, v.description
from (values
  ('telangana','hyderabad','Hyderabadi','hyderabadi','Hyderabadi culinary traditions and dishes.'),
  ('karnataka','mysuru','Mysorean','mysorean','Food traditions associated with Mysuru.'),
  ('karnataka','mangaluru','Mangalorean','mangalorean','Coastal Karnataka food traditions.'),
  ('karnataka','udupi','Udupi','udupi','Udupi vegetarian culinary traditions.'),
  ('karnataka','madikeri','Coorg','coorg','Kodava and Coorg food traditions.'),
  ('tamil-nadu','karaikudi','Chettinad','chettinad','Chettinad dishes associated with the Chettinad region.'),
  ('tamil-nadu','coimbatore','Kongunadu','kongunadu','Kongunadu food traditions.'),
  ('tamil-nadu','chennai','Tamil','tamil','Tamil Nadu regional home cooking.'),
  ('kerala','kozhikode','Malabar','malabar','Malabar food traditions.'),
  ('punjab','amritsar','Punjabi','punjabi','Punjabi food traditions.'),
  ('uttar-pradesh','lucknow','Awadhi','awadhi','Awadhi culinary traditions.'),
  ('west-bengal','kolkata','Bengali','bengali','Bengali food traditions.'),
  ('maharashtra','mumbai','Maharashtrian','maharashtrian','Maharashtrian regional cooking.'),
  ('gujarat','ahmedabad','Gujarati','gujarati','Gujarati food traditions.'),
  ('goa','panaji','Goan','goan','Goan coastal and regional cooking.')
) as v(state_slug, city_slug, name, slug, description)
join public.states s on s.slug = v.state_slug
left join public.cities c on c.state_id = s.id and c.slug = v.city_slug
on conflict (slug) do update set
  state_id = excluded.state_id, city_id = excluded.city_id,
  name = excluded.name, description = excluded.description;

alter table public.food_regions enable row level security;
alter table public.states enable row level security;
alter table public.cities enable row level security;
alter table public.cuisines enable row level security;
alter table public.ingredients enable row level security;
alter table public.recipes enable row level security;
alter table public.recipe_ingredients enable row level security;
alter table public.recipe_steps enable row level security;
alter table public.user_profiles enable row level security;
alter table public.saved_recipes enable row level security;
alter table public.meal_plans enable row level security;
alter table public.planned_meals enable row level security;
alter table public.planned_meal_recipes enable row level security;
alter table public.pantry_items enable row level security;
alter table public.grocery_lists enable row level security;
alter table public.grocery_list_items enable row level security;

create policy "active food regions are readable" on public.food_regions
for select to anon, authenticated using (is_active = true);
create policy "active states are readable" on public.states
for select to anon, authenticated using (is_active = true);
create policy "cities are readable" on public.cities
for select to anon, authenticated using (true);
create policy "active cuisines are readable" on public.cuisines
for select to anon, authenticated using (is_active = true);
create policy "ingredients are readable" on public.ingredients
for select to anon, authenticated using (true);
create policy "published recipes are readable" on public.recipes
for select to anon, authenticated using (is_published = true);
create policy "published recipe ingredients are readable" on public.recipe_ingredients
for select to anon, authenticated using (
  exists (select 1 from public.recipes r where r.id = recipe_id and r.is_published = true)
);
create policy "published recipe steps are readable" on public.recipe_steps
for select to anon, authenticated using (
  exists (select 1 from public.recipes r where r.id = recipe_id and r.is_published = true)
);

create policy "users manage their own profile" on public.user_profiles
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "users manage their saved recipes" on public.saved_recipes
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "users manage their meal plans" on public.meal_plans
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "users manage meals in their plans" on public.planned_meals
for all to authenticated
using (exists (select 1 from public.meal_plans p where p.id = meal_plan_id and p.user_id = (select auth.uid())))
with check (exists (select 1 from public.meal_plans p where p.id = meal_plan_id and p.user_id = (select auth.uid())));
create policy "users manage recipes in their planned meals" on public.planned_meal_recipes
for all to authenticated
using (exists (
  select 1 from public.planned_meals pm
  join public.meal_plans p on p.id = pm.meal_plan_id
  where pm.id = planned_meal_id and p.user_id = (select auth.uid())
))
with check (exists (
  select 1 from public.planned_meals pm
  join public.meal_plans p on p.id = pm.meal_plan_id
  where pm.id = planned_meal_id and p.user_id = (select auth.uid())
));
create policy "users manage their pantry" on public.pantry_items
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "users manage their grocery lists" on public.grocery_lists
for all to authenticated
using ((select auth.uid()) = user_id)
with check ((select auth.uid()) = user_id);
create policy "users manage items in their grocery lists" on public.grocery_list_items
for all to authenticated
using (exists (select 1 from public.grocery_lists gl where gl.id = grocery_list_id and gl.user_id = (select auth.uid())))
with check (exists (select 1 from public.grocery_lists gl where gl.id = grocery_list_id and gl.user_id = (select auth.uid())));

grant select on public.food_regions, public.states, public.cities, public.cuisines,
  public.ingredients, public.recipes, public.recipe_ingredients, public.recipe_steps
to anon, authenticated;
grant select, insert, update, delete on public.user_profiles, public.saved_recipes,
  public.meal_plans, public.planned_meals, public.planned_meal_recipes,
  public.pantry_items, public.grocery_lists, public.grocery_list_items
to authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;
