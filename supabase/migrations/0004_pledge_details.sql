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
