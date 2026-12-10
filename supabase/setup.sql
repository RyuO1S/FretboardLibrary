-- Fretboard Library: one table of saved progressions, each row private to the person who saved it.
-- Run this in your Supabase project (safe to run again): SQL Editor → New query → paste → Run.

create table if not exists public.progressions (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null check (char_length(id) between 1 and 40),
  name       text not null check (char_length(name) between 1 and 60),
  data       jsonb not null check (pg_column_size(data) < 200000),
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.progressions enable row level security;

-- Each signed-in person can only see and change their own rows.
-- (Dropped first, so running this file again does no harm.)
drop policy if exists "read own progressions"   on public.progressions;
drop policy if exists "add own progressions"    on public.progressions;
drop policy if exists "change own progressions" on public.progressions;
drop policy if exists "delete own progressions" on public.progressions;
create policy "read own progressions"   on public.progressions for select using (auth.uid() = user_id);
create policy "add own progressions"    on public.progressions for insert with check (auth.uid() = user_id);
create policy "change own progressions" on public.progressions for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own progressions" on public.progressions for delete using (auth.uid() = user_id);

-- Let signed-in people reach the table through the Data API (the rules above still limit them to their own rows).
-- Signed-out visitors get no access at all. This works whether or not "Grant API access to new tables automatically" was ticked.
revoke all on public.progressions from anon;
grant select, insert, update, delete on public.progressions to authenticated;
