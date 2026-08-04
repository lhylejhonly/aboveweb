-- Run in Supabase SQL Editor
-- Adds email-on-first-login notification infrastructure

-- Table to track whether a user has already received the login email
create table if not exists public.login_notification_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  first_login_sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.login_notification_state enable row level security;

create policy "Users can read their own login notification state"
  on public.login_notification_state
  for select
  using (auth.uid() = user_id);

create policy "Users can upsert their own login notification state"
  on public.login_notification_state
  for insert
  with check (auth.uid() = user_id);

create policy "Users can update their own login notification state"
  on public.login_notification_state
  for update
  using (auth.uid() = user_id);

-- Optional: Add a preference column if you want to respect account_security
-- (Not required; if it doesn't exist, trigger will still work but won't check preferences.)
alter table public.profiles
  add column if not exists account_security boolean not null default true;

