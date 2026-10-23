-- ============================================================
-- CarPool — complete database setup (run once, top to bottom)
-- Generated from migrations/ + seed/ in order.
-- Paste the whole file into the Supabase SQL Editor and Run.
-- ============================================================


-- ---------- 0001_init.sql ----------
-- CarPool initial schema
-- Run this in the Supabase SQL editor (or `supabase db push`) once a project exists.

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type app_role as enum ('user', 'admin');
create type pool_status as enum (
  'collecting',
  'threshold_reached',
  'negotiating',
  'deal_secured',
  'completed',
  'cancelled'
);
create type pledge_status as enum ('pledged', 'confirmed', 'withdrawn');

-- ---------------------------------------------------------------------------
-- Cities — pilot is Delhi-only. Expanding later is a data change, not a
-- schema change: just insert a new row and set is_active = true.
-- ---------------------------------------------------------------------------
create table cities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

insert into cities (name, is_active) values ('Delhi', true);

-- ---------------------------------------------------------------------------
-- Profiles — extends auth.users with app-specific fields + role.
-- ---------------------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  email text,
  phone text,
  city_id uuid references cities (id),
  role app_role not null default 'user',
  created_at timestamptz not null default now()
);

-- Auto-create a profile row whenever a new auth user signs up. Mirrors email
-- onto profiles so admins can see pledge contact info with a plain table
-- query instead of needing service-role access to auth.users.
create function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, new.raw_user_meta_data ->> 'full_name', new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ---------------------------------------------------------------------------
-- Car catalogue — curated by admins (or bulk CSV import), not scraped.
-- ---------------------------------------------------------------------------
create table car_models (
  id uuid primary key default gen_random_uuid(),
  brand text not null,
  model text not null,
  variant text not null,
  fuel_type text,
  body_type text,
  base_price numeric(12, 2) not null,
  image_url text,
  default_threshold int not null default 20,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (brand, model, variant)
);

-- ---------------------------------------------------------------------------
-- Pools — one row per (car_model, city, target_month) combination.
-- Auto-created the first time someone pledges into that combination.
-- ---------------------------------------------------------------------------
create table pools (
  id uuid primary key default gen_random_uuid(),
  car_model_id uuid not null references car_models (id),
  city_id uuid not null references cities (id),
  target_month date not null,
  threshold int not null,
  status pool_status not null default 'collecting',
  discount_percent numeric(5, 2),
  final_price numeric(12, 2),
  deadline date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (car_model_id, city_id, target_month)
);

-- ---------------------------------------------------------------------------
-- Pledges — a user's interest in a specific pool.
-- ---------------------------------------------------------------------------
create table pledges (
  id uuid primary key default gen_random_uuid(),
  pool_id uuid not null references pools (id),
  user_id uuid not null references profiles (id),
  status pledge_status not null default 'pledged',
  budget_notes text,
  created_at timestamptz not null default now(),
  unique (pool_id, user_id)
);

create index pledges_pool_id_idx on pledges (pool_id);
create index pledges_user_id_idx on pledges (user_id);
create index pools_status_idx on pools (status);

-- ---------------------------------------------------------------------------
-- join_pool — atomic "find or create pool, then pledge" entrypoint.
-- Called by authenticated users; enforces active city/car checks server-side
-- so the Delhi-only restriction can't be bypassed by calling the API directly.
-- ---------------------------------------------------------------------------
create function join_pool(
  p_car_model_id uuid,
  p_city_id uuid,
  p_target_month date,
  p_budget_notes text default null
)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  v_pool_id uuid;
  v_threshold int;
  v_pledge_count int;
begin
  if auth.uid() is null then
    raise exception 'Must be authenticated to pledge';
  end if;

  if not exists (select 1 from cities where id = p_city_id and is_active) then
    raise exception 'City is not open for pooling yet';
  end if;

  select default_threshold into v_threshold
  from car_models
  where id = p_car_model_id and is_active;

  if v_threshold is null then
    raise exception 'Car model is not available for pooling';
  end if;

  insert into pools (car_model_id, city_id, target_month, threshold)
  values (p_car_model_id, p_city_id, p_target_month, v_threshold)
  on conflict (car_model_id, city_id, target_month) do nothing;

  select id into v_pool_id
  from pools
  where car_model_id = p_car_model_id
    and city_id = p_city_id
    and target_month = p_target_month;

  if (select status from pools where id = v_pool_id) not in ('collecting', 'threshold_reached') then
    raise exception 'This pool is no longer accepting pledges';
  end if;

  insert into pledges (pool_id, user_id, budget_notes)
  values (v_pool_id, auth.uid(), p_budget_notes)
  on conflict (pool_id, user_id) do nothing;

  select count(*) into v_pledge_count
  from pledges
  where pool_id = v_pool_id and status != 'withdrawn';

  update pools
  set status = 'threshold_reached', updated_at = now()
  where id = v_pool_id and status = 'collecting' and v_pledge_count >= threshold;

  return v_pool_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------
alter table profiles enable row level security;
alter table cities enable row level security;
alter table car_models enable row level security;
alter table pools enable row level security;
alter table pledges enable row level security;

-- Helper: is the current user an admin?
create function is_admin()
returns boolean
language sql
security definer set search_path = public
stable
as $$
  select exists (
    select 1 from profiles where id = auth.uid() and role = 'admin'
  );
$$;

-- profiles
create policy "profiles_select_own_or_admin" on profiles
  for select using (id = auth.uid() or is_admin());
create policy "profiles_update_own" on profiles
  for update using (id = auth.uid());

-- cities — public read of active cities, admin-only writes
create policy "cities_select_active_or_admin" on cities
  for select using (is_active or is_admin());
create policy "cities_write_admin" on cities
  for all using (is_admin()) with check (is_admin());

-- car_models — public read of active models, admin-only writes
create policy "car_models_select_active_or_admin" on car_models
  for select using (is_active or is_admin());
create policy "car_models_write_admin" on car_models
  for all using (is_admin()) with check (is_admin());

-- pools — public read (progress bars are not sensitive), admin-only direct writes
-- (normal join flow goes through join_pool(), which is security definer)
create policy "pools_select_all" on pools
  for select using (true);
create policy "pools_write_admin" on pools
  for update using (is_admin()) with check (is_admin());

-- pledges — a user sees their own pledges; admins see everyone's (needed to
-- contact pledged users and negotiate with the dealership)
create policy "pledges_select_own_or_admin" on pledges
  for select using (user_id = auth.uid() or is_admin());
create policy "pledges_update_own_or_admin" on pledges
  for update using (user_id = auth.uid() or is_admin());

-- ---------------------------------------------------------------------------
-- pool_summary — convenience view joining a pool with its car, city, and
-- live pledge count. security_invoker means it runs with the querying
-- user's RLS, not the view owner's, so it never leaks inactive/admin-only
-- rows to anonymous users.
-- ---------------------------------------------------------------------------
create view pool_summary
  with (security_invoker = true)
as
select
  p.id,
  p.status,
  p.threshold,
  p.discount_percent,
  p.final_price,
  p.target_month,
  p.deadline,
  p.created_at,
  cm.id as car_model_id,
  cm.brand,
  cm.model,
  cm.variant,
  cm.image_url,
  cm.base_price,
  c.id as city_id,
  c.name as city_name,
  coalesce(pl.pledge_count, 0) as pledge_count
from pools p
join car_models cm on cm.id = p.car_model_id
join cities c on c.id = p.city_id
left join lateral (
  select count(*) as pledge_count
  from pledges
  where pledges.pool_id = p.id and pledges.status != 'withdrawn'
) pl on true;

-- ---------- 0002_referrals.sql ----------
-- Phase 2: referral tracking. A user's pledge becomes shareable — anyone who
-- joins the same pool through their link is attributed back to them.

alter table pledges
  add column referred_by_user_id uuid references profiles (id);

create index pledges_referred_by_idx on pledges (referred_by_user_id);

-- Replace join_pool to accept an optional referrer. CREATE OR REPLACE keeps
-- the existing signature's first four params backward compatible — callers
-- that don't know about referrals keep working unchanged.
create or replace function join_pool(
  p_car_model_id uuid,
  p_city_id uuid,
  p_target_month date,
  p_budget_notes text default null,
  p_referred_by_user_id uuid default null
)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  v_pool_id uuid;
  v_threshold int;
  v_pledge_count int;
  v_referrer uuid;
begin
  if auth.uid() is null then
    raise exception 'Must be authenticated to pledge';
  end if;

  if not exists (select 1 from cities where id = p_city_id and is_active) then
    raise exception 'City is not open for pooling yet';
  end if;

  select default_threshold into v_threshold
  from car_models
  where id = p_car_model_id and is_active;

  if v_threshold is null then
    raise exception 'Car model is not available for pooling';
  end if;

  insert into pools (car_model_id, city_id, target_month, threshold)
  values (p_car_model_id, p_city_id, p_target_month, v_threshold)
  on conflict (car_model_id, city_id, target_month) do nothing;

  select id into v_pool_id
  from pools
  where car_model_id = p_car_model_id
    and city_id = p_city_id
    and target_month = p_target_month;

  if (select status from pools where id = v_pool_id) not in ('collecting', 'threshold_reached') then
    raise exception 'This pool is no longer accepting pledges';
  end if;

  -- A referrer only counts if they're a real, different user already
  -- pledged into this same pool — otherwise silently ignore it rather than
  -- erroring the whole pledge over a bad/self-referral link.
  if p_referred_by_user_id is not null and p_referred_by_user_id != auth.uid() then
    select user_id into v_referrer
    from pledges
    where pool_id = v_pool_id and user_id = p_referred_by_user_id and status != 'withdrawn';
  end if;

  insert into pledges (pool_id, user_id, budget_notes, referred_by_user_id)
  values (v_pool_id, auth.uid(), p_budget_notes, v_referrer)
  on conflict (pool_id, user_id) do nothing;

  select count(*) into v_pledge_count
  from pledges
  where pool_id = v_pool_id and status != 'withdrawn';

  update pools
  set status = 'threshold_reached', updated_at = now()
  where id = v_pool_id and status = 'collecting' and v_pledge_count >= threshold;

  return v_pool_id;
end;
$$;

-- ---------- 0003_signup_phone.sql ----------
-- Phone becomes a required signup field, captured via user metadata at
-- signup time (same path full_name already uses).
create or replace function handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, phone)
  values (
    new.id,
    new.raw_user_meta_data ->> 'full_name',
    new.email,
    new.raw_user_meta_data ->> 'phone'
  );
  return new;
end;
$$;

-- ---------- 0004_pledge_details.sql ----------
-- Richer pledge intake. These fields give the team real negotiating context
-- (how many buyers need finance, how many bring an exchange, what the dealer
-- already quoted them) without collecting a full delivery address — that is
-- only taken once a buyer accepts an offer, per the privacy promise shown at
-- signup.

alter table pledges
  add column needs_financing boolean,
  add column has_exchange boolean,
  add column pincode text,
  add column current_quote numeric(12, 2),
  add column current_quote_dealer text;

-- Delhi pincodes are 6 digits; keep it loose enough for future cities but
-- reject obvious junk.
alter table pledges
  add constraint pledges_pincode_format
  check (pincode is null or pincode ~ '^[1-9][0-9]{5}$');

alter table pledges
  add constraint pledges_current_quote_positive
  check (current_quote is null or current_quote > 0);

create or replace function join_pool(
  p_car_model_id uuid,
  p_city_id uuid,
  p_target_month date,
  p_budget_notes text default null,
  p_referred_by_user_id uuid default null,
  p_needs_financing boolean default null,
  p_has_exchange boolean default null,
  p_pincode text default null,
  p_current_quote numeric default null,
  p_current_quote_dealer text default null
)
returns uuid
language plpgsql
security definer set search_path = public
as $$
declare
  v_pool_id uuid;
  v_threshold int;
  v_pledge_count int;
  v_referrer uuid;
begin
  if auth.uid() is null then
    raise exception 'Must be authenticated to pledge';
  end if;

  if not exists (select 1 from cities where id = p_city_id and is_active) then
    raise exception 'City is not open for pooling yet';
  end if;

  select default_threshold into v_threshold
  from car_models
  where id = p_car_model_id and is_active;

  if v_threshold is null then
    raise exception 'Car model is not available for pooling';
  end if;

  insert into pools (car_model_id, city_id, target_month, threshold)
  values (p_car_model_id, p_city_id, p_target_month, v_threshold)
  on conflict (car_model_id, city_id, target_month) do nothing;

  select id into v_pool_id
  from pools
  where car_model_id = p_car_model_id
    and city_id = p_city_id
    and target_month = p_target_month;

  if (select status from pools where id = v_pool_id) not in ('collecting', 'threshold_reached') then
    raise exception 'This pool is no longer accepting pledges';
  end if;

  if p_referred_by_user_id is not null and p_referred_by_user_id != auth.uid() then
    select user_id into v_referrer
    from pledges
    where pool_id = v_pool_id and user_id = p_referred_by_user_id and status != 'withdrawn';
  end if;

  insert into pledges (
    pool_id, user_id, budget_notes, referred_by_user_id,
    needs_financing, has_exchange, pincode, current_quote, current_quote_dealer
  )
  values (
    v_pool_id, auth.uid(), p_budget_notes, v_referrer,
    p_needs_financing, p_has_exchange, p_pincode, p_current_quote, p_current_quote_dealer
  )
  on conflict (pool_id, user_id) do nothing;

  select count(*) into v_pledge_count
  from pledges
  where pool_id = v_pool_id and status != 'withdrawn';

  update pools
  set status = 'threshold_reached', updated_at = now()
  where id = v_pool_id and status = 'collecting' and v_pledge_count >= threshold;

  return v_pool_id;
end;
$$;


-- ---------- seed/seed_car_models.sql ----------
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
