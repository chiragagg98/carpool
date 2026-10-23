-- Starter catalogue for the Delhi pilot.
-- PRICES ARE APPROXIMATE PLACEHOLDERS — verify current ex-showroom Delhi
-- pricing before going live, then adjust via the admin "Edit car" screen.
-- Run after 0001_init.sql.

insert into car_models (brand, model, variant, fuel_type, body_type, base_price, default_threshold) values
  ('Maruti Suzuki', 'Swift', 'VXI', 'Petrol', 'Hatchback', 799000, 25),
  ('Maruti Suzuki', 'Baleno', 'Zeta', 'Petrol', 'Hatchback', 949000, 25),
  ('Hyundai', 'i20', 'Sportz', 'Petrol', 'Hatchback', 899000, 25),
  ('Hyundai', 'Creta', 'SX', 'Petrol', 'SUV', 1549000, 15),
  ('Tata', 'Nexon', 'Creative', 'Petrol', 'SUV', 949000, 20),
  ('Tata', 'Punch', 'Adventure', 'Petrol', 'SUV', 799000, 20),
  ('Kia', 'Seltos', 'HTX', 'Petrol', 'SUV', 1599000, 15),
  ('Mahindra', 'XUV 3XO', 'MX2', 'Petrol', 'SUV', 849000, 20),
  ('Honda', 'City', 'V', 'Petrol', 'Sedan', 1249000, 20),
  ('Toyota', 'Glanza', 'V', 'Petrol', 'Hatchback', 899000, 25)
on conflict (brand, model, variant) do nothing;
