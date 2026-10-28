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
