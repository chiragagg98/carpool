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
