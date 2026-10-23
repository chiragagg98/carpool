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
