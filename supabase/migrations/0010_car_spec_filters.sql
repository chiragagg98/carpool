-- Transmission and seating, so the browse filters in the new design have
-- something real to filter on. Nullable: existing rows keep working, and
-- the UI only renders a filter once at least one car carries that value,
-- so there are never dead dropdowns.

alter table car_models
  add column transmission text,
  add column seating smallint;

alter table car_models
  add constraint car_models_seating_sane
  check (seating is null or (seating between 2 and 10));
