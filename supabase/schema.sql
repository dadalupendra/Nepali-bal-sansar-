-- OPTIONAL FUTURE CLOUD SYNC. Not deployed and not used by the current GitHub Pages app.
-- Run only after explicit parent-auth and privacy design review.
-- Requires Supabase Auth; each row belongs to the authenticated parent.

create table if not exists public.parent_progress (
  parent_id uuid primary key references auth.users(id) on delete cascade,
  progress jsonb not null default '{"stars":0,"played":0,"lessons":[]}'::jsonb,
  unlocked jsonb not null default '[]'::jsonb,
  mission_wins jsonb not null default '[]'::jsonb,
  updated_at timestamptz not null default now(),
  constraint progress_is_object check (jsonb_typeof(progress) = 'object'),
  constraint unlocked_is_array check (jsonb_typeof(unlocked) = 'array'),
  constraint wins_is_array check (jsonb_typeof(mission_wins) = 'array'),
  constraint progress_under_100kb check (octet_length(progress::text) < 100000),
  constraint unlocked_under_100kb check (octet_length(unlocked::text) < 100000),
  constraint wins_under_100kb check (octet_length(mission_wins::text) < 100000)
);

alter table public.parent_progress enable row level security;

revoke all on public.parent_progress from anon;
grant select, insert, update, delete on public.parent_progress to authenticated;

create policy "Parent reads own progress"
  on public.parent_progress for select to authenticated
  using ((select auth.uid()) = parent_id);

create policy "Parent inserts own progress"
  on public.parent_progress for insert to authenticated
  with check ((select auth.uid()) = parent_id);

create policy "Parent updates own progress"
  on public.parent_progress for update to authenticated
  using ((select auth.uid()) = parent_id)
  with check ((select auth.uid()) = parent_id);

create policy "Parent deletes own progress"
  on public.parent_progress for delete to authenticated
  using ((select auth.uid()) = parent_id);

-- No child name, birth date, email, location or profile is stored in this table.
-- A production sync API must also validate field shapes and sizes server-side.
