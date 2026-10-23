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
