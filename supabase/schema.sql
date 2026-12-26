-- Tswaanda · Naturday operations
-- Run this in the Supabase SQL editor for the project that will hold the shared tracker.
--
-- The tracker stores its whole saved state in one JSONB row. This keeps the
-- schema simple and lets the existing app calculations continue unchanged.
-- Only signed-in users can read or write it; anonymous access is removed.

create table if not exists public.ops_state (
  id text primary key,
  state jsonb not null default '{}'::jsonb,
  rev bigint not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.ops_state enable row level security;

-- Remove anonymous access. Signed-in team members use the policies below.
revoke all on table public.ops_state from anon;
grant select, insert, update, delete on table public.ops_state to authenticated;

drop policy if exists "ops_state_read_authenticated" on public.ops_state;
create policy "ops_state_read_authenticated"
  on public.ops_state
  for select
  to authenticated
  using (true);

drop policy if exists "ops_state_insert_authenticated" on public.ops_state;
create policy "ops_state_insert_authenticated"
  on public.ops_state
  for insert
  to authenticated
  with check (true);

drop policy if exists "ops_state_update_authenticated" on public.ops_state;
create policy "ops_state_update_authenticated"
  on public.ops_state
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "ops_state_delete_authenticated" on public.ops_state;
create policy "ops_state_delete_authenticated"
  on public.ops_state
  for delete
  to authenticated
  using (true);

-- The app creates this row if it is missing; this makes a fresh project
-- immediately readable after the SQL is applied.
insert into public.ops_state (id, state, rev)
values ('main', '{}'::jsonb, 0)
on conflict (id) do nothing;

-- In Supabase Authentication settings, turn off public sign-ups and add the
-- team's email/password users from Authentication → Users → Add user.
-- The app has no sign-up form on purpose.
