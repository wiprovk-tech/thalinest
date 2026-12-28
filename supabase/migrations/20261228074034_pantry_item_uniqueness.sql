-- Enforce one pantry quantity row per user, ingredient and unit.
-- NULL ingredient_id rows (custom items) remain independently insertable.
create unique index if not exists uq_pantry_items_user_ingredient_unit
  on public.pantry_items(user_id, ingredient_id, unit);
