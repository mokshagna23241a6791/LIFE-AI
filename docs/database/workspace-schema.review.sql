-- Review-only schema for the future dedicated MOKSHAGNA AI Supabase project.
-- Do not apply to an unrelated database. Use the actual user JWT, never a service key.
begin;
create table public.mokshagna_workspace_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  constraint snapshot_array check (jsonb_typeof(payload) = 'array'),
  constraint snapshot_size check (octet_length(payload::text) <= 1500000),
  constraint snapshot_count check (jsonb_array_length(payload) <= 100)
);
alter table public.mokshagna_workspace_snapshots enable row level security;
alter table public.mokshagna_workspace_snapshots force row level security;
revoke all on public.mokshagna_workspace_snapshots from public, anon, authenticated;
grant select, insert, update, delete on public.mokshagna_workspace_snapshots to authenticated;
create policy snapshot_read on public.mokshagna_workspace_snapshots for select to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false');
create policy snapshot_insert on public.mokshagna_workspace_snapshots for insert to authenticated
with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false');
create policy snapshot_update on public.mokshagna_workspace_snapshots for update to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false')
with check ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false');
create policy snapshot_delete on public.mokshagna_workspace_snapshots for delete to authenticated
using ((select auth.uid()) = user_id and coalesce((select auth.jwt()->>'is_anonymous'),'false') = 'false');
commit;
