-- ============================================================
-- Covo — complete database setup (run once, top to bottom)
-- Generated from migrations/ + seed/ in order.
-- Paste the whole file into the Supabase SQL Editor and Run.
-- ============================================================


-- ---------- 0001_init.sql ----------
-- Covo initial schema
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


-- ---------- 0005_user_deletion.sql ----------
-- Account deletion was impossible for anyone who had pledged.
--
-- profiles.id cascades from auth.users, but pledges.user_id referenced
-- profiles(id) with no ON DELETE clause (Postgres defaults to NO ACTION),
-- so a pledge blocked the profile delete, which blocked the auth user
-- delete. Same for referred_by_user_id added in 0002.
--
-- Beyond being an operational annoyance, this made the DPDP right to
-- erasure unimplementable for exactly the users who matter most.

-- A deleted account's pledge must not keep counting toward a pool
-- threshold — we can't deliver a car to an account that no longer exists,
-- and an inflated count is what we negotiate against.
alter table pledges
  drop constraint pledges_user_id_fkey,
  add constraint pledges_user_id_fkey
    foreign key (user_id) references profiles (id) on delete cascade;

-- A referrer leaving shouldn't delete the pledges they brought in — those
-- are real buyers. Just drop the attribution.
alter table pledges
  drop constraint pledges_referred_by_user_id_fkey,
  add constraint pledges_referred_by_user_id_fkey
    foreign key (referred_by_user_id) references profiles (id) on delete set null;


-- ---------- 0006_bootstrap_admin.sql ----------
-- Grants admin to the very first account created, then disables itself.
--
-- Avoids the chicken-and-egg of needing SQL access to create the first
-- admin on every fresh environment (staging, a reset, a new project).
-- Self-closing: once any admin exists the condition is false forever, so
-- signup #2 cannot inherit it. Every admin after the first is deliberate.
--
-- Safe to apply to a populated database — if an admin already exists it
-- simply never fires.

create or replace function bootstrap_first_admin()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if not exists (select 1 from profiles where role = 'admin') then
    update profiles set role = 'admin' where id = new.id;
  end if;
  return new;
end;
$$;

drop trigger if exists on_profile_created_bootstrap_admin on profiles;

create trigger on_profile_created_bootstrap_admin
  after insert on profiles
  for each row execute procedure bootstrap_first_admin();


-- ---------- 0007_pool_minimum.sql ----------
-- "threshold" now means *minimum viable to negotiate*, not a cap.
--
-- Pools were never capped — join_pool accepts pledges while a pool is
-- 'collecting' or 'threshold_reached' — but per-car numbers of 15–25 made
-- pools slow to reach a negotiating position, and the UI read "14/10" like
-- an overflow rather than a win.
--
-- Default everything to 10. The column stays so a specific model can be
-- raised later if dealer economics for that segment demand it.

alter table car_models
  alter column default_threshold set default 10;

alter table car_models
  add constraint car_models_threshold_minimum
  check (default_threshold >= 1);

-- Bring the existing catalogue down to the new minimum. Leaves anything
-- already below 10 alone.
update car_models
set default_threshold = 10
where default_threshold > 10;

-- Existing pools keep their own threshold column; align the open ones so
-- buyers aren't looking at two different numbers for the same car.
update pools
set threshold = 10, updated_at = now()
where threshold > 10
  and status in ('collecting', 'threshold_reached');

-- A pool that now meets the minimum should reflect that immediately.
update pools p
set status = 'threshold_reached', updated_at = now()
where p.status = 'collecting'
  and (
    select count(*) from pledges
    where pledges.pool_id = p.id and pledges.status != 'withdrawn'
  ) >= p.threshold;


-- ---------- 0008_admin_guardrails.sql ----------
-- Guardrails for granting admin.
--
-- Admins can read every buyer's name, phone, email and the dealer quotes
-- they shared in confidence. Granting it by mis-clicking a toggle in a long
-- user list is a realistic way to leak all of that, so:
--   1. admins can change roles at all (they previously could not)
--   2. the last admin can never be demoted — no lock-out
--   3. nobody can change their own role — no self-promotion
--   4. every role change is logged, enforced in the database

-- 1. Admins need update rights on other profiles. The existing policy only
--    allowed updating your own row, so role changes silently failed.
create policy "profiles_update_admin" on profiles
  for update using (is_admin()) with check (is_admin());

-- ---------------------------------------------------------------------------
-- Audit log
-- ---------------------------------------------------------------------------
create table admin_audit_log (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references profiles (id) on delete set null,
  action text not null,
  target_user_id uuid references profiles (id) on delete set null,
  detail jsonb,
  created_at timestamptz not null default now()
);

create index admin_audit_log_created_idx on admin_audit_log (created_at desc);

alter table admin_audit_log enable row level security;

-- Readable by admins only. No insert policy: rows are written by the
-- security-definer trigger below, so the log cannot be forged from the app.
create policy "audit_select_admin" on admin_audit_log
  for select using (is_admin());

-- ---------------------------------------------------------------------------
-- Role-change protection + logging
-- ---------------------------------------------------------------------------
create function guard_role_change()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  if old.role is not distinct from new.role then
    return new;
  end if;

  -- No self-promotion or self-demotion. Prevents both privilege escalation
  -- and an admin accidentally locking themselves out.
  if new.id = auth.uid() then
    raise exception 'You cannot change your own role';
  end if;

  -- Never leave the platform with zero admins.
  if old.role = 'admin' and new.role <> 'admin' then
    if (select count(*) from profiles where role = 'admin') <= 1 then
      raise exception 'Cannot remove the last remaining admin';
    end if;
  end if;

  insert into admin_audit_log (actor_id, action, target_user_id, detail)
  values (
    auth.uid(),
    'role_change',
    new.id,
    jsonb_build_object('from', old.role, 'to', new.role, 'email', new.email)
  );

  return new;
end;
$$;

create trigger on_profile_role_change
  before update of role on profiles
  for each row execute procedure guard_role_change();


-- ---------- 0009_target_month_window.sql ----------
-- Pledges must target a future month, within 6 months.
--
-- Enforced in join_pool rather than only in the form: the RPC is callable
-- directly with the anon key, so a crafted request could otherwise open a
-- pool for the current month (already too late to negotiate) or for a date
-- years out.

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
  v_month date := date_trunc('month', p_target_month)::date;
  v_first_allowed date := (date_trunc('month', now()) + interval '1 month')::date;
  v_last_allowed date := (date_trunc('month', now()) + interval '6 months')::date;
begin
  if auth.uid() is null then
    raise exception 'Must be authenticated to pledge';
  end if;

  if v_month < v_first_allowed then
    raise exception 'Pick a month from next month onwards';
  end if;

  if v_month > v_last_allowed then
    raise exception 'Pledges can only be made up to 6 months ahead';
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
  values (p_car_model_id, p_city_id, v_month, v_threshold)
  on conflict (car_model_id, city_id, target_month) do nothing;

  select id into v_pool_id
  from pools
  where car_model_id = p_car_model_id
    and city_id = p_city_id
    and target_month = v_month;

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


-- ---------- 0010_car_spec_filters.sql ----------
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


-- ---------- 0011_chat_leads.sql ----------
-- Contact details Covi (the assistant) collects during a chat.
--
-- Deliberately separate from `profiles`: these are people who talked to the
-- bot without necessarily signing up, so there's no auth user to hang them
-- off. When someone is logged in we still record user_id so the two can be
-- joined later.

create table chat_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),

  -- What the assistant collected. Only name is required; the bot is told to
  -- take whatever the person offers rather than interrogate them.
  full_name text not null,
  phone text,
  email text,
  city text,
  -- Free text: which car, which month, what they asked about.
  interest text,

  -- Set when the chat happened in a logged-in session.
  user_id uuid references auth.users(id) on delete set null,

  -- The conversation that produced the lead, so an admin can see the
  -- context rather than a bare name and number.
  transcript jsonb,

  -- Admin workflow.
  status text not null default 'new',
  notes text,

  constraint chat_leads_status_valid
    check (status in ('new', 'contacted', 'closed')),
  -- At least one way to reach them, or the row is useless.
  constraint chat_leads_reachable
    check (phone is not null or email is not null),
  constraint chat_leads_phone_shape
    check (phone is null or phone ~ '^[0-9+][0-9 ()-]{7,19}$'),
  constraint chat_leads_email_shape
    check (email is null or email ~ '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$')
);

create index chat_leads_created_at_idx on chat_leads (created_at desc);
create index chat_leads_status_idx on chat_leads (status);

alter table chat_leads enable row level security;

-- Anyone may leave their details — the chat is open to logged-out visitors,
-- and the whole point is to capture someone before they have an account.
-- Insert only: a visitor can write a lead but can never read one back, so
-- this is not a way to enumerate other people's contact details.
create policy chat_leads_insert_anyone on chat_leads
  for insert with check (true);

-- Reading and working the leads is admin-only.
create policy chat_leads_select_admin on chat_leads
  for select using (is_admin());

create policy chat_leads_update_admin on chat_leads
  for update using (is_admin()) with check (is_admin());

create policy chat_leads_delete_admin on chat_leads
  for delete using (is_admin());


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
