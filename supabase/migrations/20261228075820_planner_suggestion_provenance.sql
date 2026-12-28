ALTER TABLE public.planned_meal_recipes
  ADD COLUMN selection_source text NOT NULL DEFAULT 'manual'
  CONSTRAINT planned_meal_recipes_selection_source_check
  CHECK (selection_source IN ('manual', 'daily_suggestion'));

CREATE OR REPLACE FUNCTION public.save_weekly_meal_plan(
  p_start_date date,
  p_end_date date,
  p_servings integer,
  p_assignments jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path TO ''
AS $function$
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
    if v_selection_source not in ('manual', 'daily_suggestion') then
      raise exception 'Unsupported selection source: %', v_selection_source using errcode = '22023';
    end if;
    if not exists (
      select 1 from public.recipes r
      where r.id = v_recipe_id and r.is_published = true
    ) then
      raise exception 'Selected recipe is not available' using errcode = '22023';
    end if;

    insert into public.planned_meals (meal_plan_id, meal_date, meal_slot)
    values (v_plan_id, v_meal_date, v_meal_slot)
    on conflict (meal_plan_id, meal_date, meal_slot)
    do update set notes = null
    returning id into v_planned_meal_id;

    delete from public.planned_meal_recipes
    where planned_meal_id = v_planned_meal_id;

    insert into public.planned_meal_recipes (
      planned_meal_id, recipe_id, servings, sort_order, selection_source
    )
    values (
      v_planned_meal_id, v_recipe_id, v_recipe_servings, 0, v_selection_source
    );
  end loop;

  return v_plan_id;
end;
$function$;
