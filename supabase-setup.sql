-- Plant notebook: run this once in Supabase (SQL Editor > New query > paste > Run).
-- Each signed-in person can only see and change their own plants and photos.

create table if not exists public.plants (
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id         text not null,
  data       jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

alter table public.plants enable row level security;
grant select, insert, update, delete on public.plants to authenticated;

drop policy if exists "read own plants"   on public.plants;
drop policy if exists "add own plants"    on public.plants;
drop policy if exists "change own plants" on public.plants;
drop policy if exists "delete own plants" on public.plants;
create policy "read own plants"   on public.plants for select to authenticated using (user_id = (select auth.uid()));
create policy "add own plants"    on public.plants for insert to authenticated with check (user_id = (select auth.uid()));
create policy "change own plants" on public.plants for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "delete own plants" on public.plants for delete to authenticated using (user_id = (select auth.uid()));

-- live updates between devices
do $$ begin
  alter publication supabase_realtime add table public.plants;
exception when duplicate_object then null; end $$;

-- private photo storage: each person gets a folder named after their user id
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;

drop policy if exists "read own photos"   on storage.objects;
drop policy if exists "add own photos"    on storage.objects;
drop policy if exists "change own photos" on storage.objects;
drop policy if exists "delete own photos" on storage.objects;
create policy "read own photos"   on storage.objects for select to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "add own photos"    on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "change own photos" on storage.objects for update to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "delete own photos" on storage.objects for delete to authenticated
  using (bucket_id = 'photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
