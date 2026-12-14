-- Araç modelleri sayfasındaki sınıf içi sıra.
-- Supabase Dashboard → SQL Editor → bir kez çalıştırın

create table if not exists public.site_vehicle_order (
  slug text primary key,
  sort_order integer not null
);

alter table public.site_vehicle_order enable row level security;

drop policy if exists site_vehicle_order_public_read on public.site_vehicle_order;
create policy site_vehicle_order_public_read on public.site_vehicle_order
  for select
  using (true);

drop policy if exists site_vehicle_order_staff_write on public.site_vehicle_order;
create policy site_vehicle_order_staff_write on public.site_vehicle_order
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select on public.site_vehicle_order to anon, authenticated;
grant insert, update, delete on public.site_vehicle_order to authenticated;
