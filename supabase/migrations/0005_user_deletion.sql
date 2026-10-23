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
