-- ============================================================
-- DEMO DATA — NOT FOR PRODUCTION
-- ============================================================
-- Adds extra variants to three models so the grouped "Select your variant"
-- UI has something to expand. Variant NAMES are real trim levels; the
-- PRICES ARE INVENTED PLACEHOLDERS and are not current ex-showroom Delhi
-- figures.
--
-- Deliberately kept out of supabase/setup.sql so it is never run by
-- accident. Delete these rows before launch:
--
--   delete from car_models
--   where (brand, model) in (('Hyundai','i20'), ('Tata','Nexon'), ('Hyundai','Creta'))
--     and variant not in ('Sportz', 'Creative', 'SX');
--
-- ============================================================

insert into car_models (brand, model, variant, fuel_type, body_type, base_price, default_threshold) values
  -- Hyundai i20
  ('Hyundai', 'i20', 'Era',      'Petrol', 'Hatchback',  725000, 25),
  ('Hyundai', 'i20', 'Magna',    'Petrol', 'Hatchback',  815000, 25),
  ('Hyundai', 'i20', 'Asta',     'Petrol', 'Hatchback',  995000, 25),
  ('Hyundai', 'i20', 'Asta (O)', 'Petrol', 'Hatchback', 1075000, 20),

  -- Tata Nexon
  ('Tata', 'Nexon', 'Smart',    'Petrol', 'SUV',  800000, 20),
  ('Tata', 'Nexon', 'Pure',     'Petrol', 'SUV',  875000, 20),
  ('Tata', 'Nexon', 'Fearless', 'Petrol', 'SUV', 1125000, 20),
  ('Tata', 'Nexon', 'Pure Diesel', 'Diesel', 'SUV', 1035000, 20),

  -- Hyundai Creta
  ('Hyundai', 'Creta', 'E',      'Petrol', 'SUV', 1100000, 15),
  ('Hyundai', 'Creta', 'EX',     'Petrol', 'SUV', 1235000, 15),
  ('Hyundai', 'Creta', 'S',      'Petrol', 'SUV', 1380000, 15),
  ('Hyundai', 'Creta', 'SX (O)', 'Diesel', 'SUV', 1795000, 15)
on conflict (brand, model, variant) do nothing;
