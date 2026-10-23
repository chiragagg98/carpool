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
