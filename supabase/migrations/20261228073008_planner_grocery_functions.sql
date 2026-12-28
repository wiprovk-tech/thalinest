-- Secure, ownership-scoped weekly planner and grocery calculator RPCs.
-- Both functions are SECURITY INVOKER: existing RLS policies remain in force.
begin;

create unique index if not exists uq_grocery_lists_user_plan_status
  on public.grocery_lists(user_id, meal_plan_id, status);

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

  delete from public.planned_meals pm
  where pm.meal_plan_id = v_plan_id
    and not exists (
      select 1 from pg_catalog.jsonb_array_elements(p_assignments) as item(value)
      where (item.value ->> 'meal_date')::date = pm.meal_date
        and item.value ->> 'meal_slot' = pm.meal_slot
    );

  for v_assignment in
    select value from pg_catalog.jsonb_array_elements(p_assignments) as item(value)
  loop
    v_meal_date := (v_assignment ->> 'meal_date')::date;
    v_meal_slot := v_assignment ->> 'meal_slot';
    v_recipe_id := (v_assignment ->> 'recipe_id')::uuid;
    v_recipe_servings := coalesce((v_assignment ->> 'servings')::integer, p_servings);

    if v_meal_date < p_start_date or v_meal_date > p_end_date then
      raise exception 'A planned meal date is outside this week' using errcode = '22023';
    end if;
    if v_meal_slot not in ('breakfast', 'lunch', 'dinner') then
      raise exception 'Unsupported meal slot: %', v_meal_slot using errcode = '22023';
    end if;
    if v_recipe_servings < 1 or v_recipe_servings > 100 then
      raise exception 'Recipe servings must be between 1 and 100' using errcode = '22023';
    end if;
    if not exists (select 1 from public.recipes r where r.id = v_recipe_id and r.is_published = true) then
      raise exception 'Selected recipe is not available' using errcode = '22023';
    end if;

    insert into public.planned_meals (meal_plan_id, meal_date, meal_slot)
    values (v_plan_id, v_meal_date, v_meal_slot)
    on conflict (meal_plan_id, meal_date, meal_slot)
    do update set notes = null
    returning id into v_planned_meal_id;

    delete from public.planned_meal_recipes where planned_meal_id = v_planned_meal_id;
    insert into public.planned_meal_recipes (planned_meal_id, recipe_id, servings, sort_order)
    values (v_planned_meal_id, v_recipe_id, v_recipe_servings, 0);
  end loop;

  return v_plan_id;
end;
$$;

create or replace function public.build_grocery_list_from_plan(p_plan_id uuid)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_list_id uuid;
  v_plan_start date;
begin
  if v_user_id is null then
    raise exception 'Sign in to create a saved grocery list' using errcode = '28000';
  end if;

  select mp.start_date into v_plan_start
  from public.meal_plans mp
  where mp.id = p_plan_id and mp.user_id = v_user_id;
  if not found then
    raise exception 'Weekly plan not found' using errcode = 'P0002';
  end if;

  insert into public.grocery_lists (user_id, meal_plan_id, title, status)
  values (v_user_id, p_plan_id, 'Groceries for week of ' || v_plan_start::text, 'active')
  on conflict (user_id, meal_plan_id, status)
  do update set title = excluded.title, updated_at = pg_catalog.now()
  returning id into v_list_id;

  with recipe_requirements as (
    select
      ri.ingredient_id,
      case pg_catalog.lower(pg_catalog.btrim(ri.unit))
        when 'kg' then 'g' when 'gram' then 'g' when 'grams' then 'g' when 'g' then 'g'
        when 'l' then 'ml' when 'litre' then 'ml' when 'litres' then 'ml' when 'ml' then 'ml'
        when 'pcs' then 'piece' when 'pieces' then 'piece' when 'pc' then 'piece'
        else pg_catalog.lower(pg_catalog.btrim(ri.unit))
      end as normalized_unit,
      pg_catalog.sum(
        ri.quantity * pmr.servings::numeric / pg_catalog.greatest(r.servings, 1)::numeric
        * case pg_catalog.lower(pg_catalog.btrim(ri.unit))
            when 'kg' then 1000 when 'l' then 1000 when 'litre' then 1000 when 'litres' then 1000
            else 1
          end
      ) as required_quantity
    from public.planned_meal_recipes pmr
    join public.planned_meals pm on pm.id = pmr.planned_meal_id
    join public.meal_plans mp on mp.id = pm.meal_plan_id
    join public.recipes r on r.id = pmr.recipe_id
    join public.recipe_ingredients ri on ri.recipe_id = r.id
    where mp.id = p_plan_id and mp.user_id = v_user_id and ri.quantity is not null
    group by ri.ingredient_id, normalized_unit
  ),
  pantry_quantities as (
    select
      pi.ingredient_id,
      case pg_catalog.lower(pg_catalog.btrim(pi.unit))
        when 'kg' then 'g' when 'gram' then 'g' when 'grams' then 'g' when 'g' then 'g'
        when 'l' then 'ml' when 'litre' then 'ml' when 'litres' then 'ml' when 'ml' then 'ml'
        when 'pcs' then 'piece' when 'pieces' then 'piece' when 'pc' then 'piece'
        else pg_catalog.lower(pg_catalog.btrim(pi.unit))
      end as normalized_unit,
      pg_catalog.sum(
        pi.quantity * case pg_catalog.lower(pg_catalog.btrim(pi.unit))
          when 'kg' then 1000 when 'l' then 1000 when 'litre' then 1000 when 'litres' then 1000
          else 1
        end
      ) as pantry_quantity
    from public.pantry_items pi
    where pi.user_id = v_user_id and pi.ingredient_id is not null
    group by pi.ingredient_id, normalized_unit
  ),
  final_quantities as (
    select req.ingredient_id, req.normalized_unit,
      pg_catalog.greatest(req.required_quantity - pg_catalog.coalesce(pantry.pantry_quantity, 0), 0)::numeric(12,3) as quantity
    from recipe_requirements req
    left join pantry_quantities pantry
      on pantry.ingredient_id = req.ingredient_id and pantry.normalized_unit = req.normalized_unit
  )
  insert into public.grocery_list_items (grocery_list_id, ingredient_id, quantity, unit, category)
  select v_list_id, fq.ingredient_id, fq.quantity, fq.normalized_unit, i.category
  from final_quantities fq
  join public.ingredients i on i.id = fq.ingredient_id
  on conflict (grocery_list_id, ingredient_id)
  do update set quantity = excluded.quantity, unit = excluded.unit,
    category = excluded.category, updated_at = pg_catalog.now();

  delete from public.grocery_list_items gli
  where gli.grocery_list_id = v_list_id
    and gli.ingredient_id is not null
    and not exists (
      select 1
      from public.planned_meal_recipes pmr
      join public.planned_meals pm on pm.id = pmr.planned_meal_id
      join public.meal_plans mp on mp.id = pm.meal_plan_id
      join public.recipe_ingredients ri on ri.recipe_id = pmr.recipe_id
      where mp.id = p_plan_id and mp.user_id = v_user_id
        and ri.ingredient_id = gli.ingredient_id and ri.quantity is not null
    );

  return v_list_id;
end;
$$;

revoke all on function public.save_weekly_meal_plan(date,date,integer,jsonb) from public, anon;
revoke all on function public.build_grocery_list_from_plan(uuid) from public, anon;
grant execute on function public.save_weekly_meal_plan(date,date,integer,jsonb) to authenticated;
grant execute on function public.build_grocery_list_from_plan(uuid) to authenticated;

commit;
