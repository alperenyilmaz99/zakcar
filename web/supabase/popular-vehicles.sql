-- Anasayfa popüler araç şeridi. __ready satırı listenin kaydedildiğini tutar.
-- Supabase Dashboard → SQL Editor → bir kez çalıştırın

create table if not exists public.site_popular_vehicles (
  slug text primary key,
  sort_order integer not null
);

alter table public.site_popular_vehicles enable row level security;

drop policy if exists site_popular_vehicles_public_read on public.site_popular_vehicles;
create policy site_popular_vehicles_public_read on public.site_popular_vehicles
  for select
  using (true);

drop policy if exists site_popular_vehicles_staff_write on public.site_popular_vehicles;
create policy site_popular_vehicles_staff_write on public.site_popular_vehicles
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select on public.site_popular_vehicles to anon, authenticated;
grant insert, update, delete on public.site_popular_vehicles to authenticated;
