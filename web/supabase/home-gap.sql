-- Anasayfadaki segment altı metin. id = tr satırı kaydedildiğini tutar.
-- Supabase Dashboard → SQL Editor → bir kez çalıştırın

create table if not exists public.site_home_gap (
  id text primary key,
  title text not null default '',
  p1 text not null default '',
  p2 text not null default '',
  lead text not null default '',
  close text not null default '',
  items jsonb not null default '[]'::jsonb
);

alter table public.site_home_gap enable row level security;

drop policy if exists site_home_gap_public_read on public.site_home_gap;
create policy site_home_gap_public_read on public.site_home_gap
  for select
  using (true);

drop policy if exists site_home_gap_staff_write on public.site_home_gap;
create policy site_home_gap_staff_write on public.site_home_gap
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select on public.site_home_gap to anon, authenticated;
grant insert, update, delete on public.site_home_gap to authenticated;
