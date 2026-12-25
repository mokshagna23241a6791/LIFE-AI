-- Review-only schema for the future dedicated MOKSHAGNA AI Supabase project.
-- Do not apply to an unrelated database. Use the actual user JWT, never a service key.
begin;
create table public.mokshagna_workspace_snapshots (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision uuid not null default gen_random_uuid(),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  constraint snapshot_valid check (
    case jsonb_typeof(payload)
      when 'array' then jsonb_array_length(payload) <= 100 and octet_length(payload::text) <= 1500000
      when 'object' then coalesce(
        payload->>'format' = 'mokshagna-encrypted-backup-v1'
        and payload->>'kdf' = 'PBKDF2-SHA256'
        and payload->'iterations' = '600000'::jsonb
        and payload->>'cipher' = 'AES-256-GCM'
        and jsonb_typeof(payload->'salt') = 'string'
        and jsonb_typeof(payload->'iv') = 'string'
        and jsonb_typeof(payload->'data') = 'string'
        and length(payload->>'salt') = 24
        and length(payload->>'iv') = 16
        and length(payload->>'data') between 24 and 1600024
        and octet_length(payload::text) <= 1700000
        and (payload - array['format','kdf','iterations','cipher','salt','iv','data']) = '{}'::jsonb, false)
      else false
    end
  )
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
