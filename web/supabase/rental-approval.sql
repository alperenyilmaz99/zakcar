-- Rezervasyon onayı ve belge görselleri
-- Supabase Dashboard → SQL Editor → bir kez çalıştırın

alter table public.rentals add column if not exists approved_at timestamptz;

create table if not exists public.rental_documents (
  id uuid primary key default gen_random_uuid(),
  rental_id uuid not null references public.rentals (id) on delete cascade,
  kind text not null,
  storage_path text not null,
  created_at timestamptz not null default now(),
  constraint rental_documents_kind_check check (kind in ('identity', 'license', 'ticket')),
  constraint rental_documents_rental_kind_key unique (rental_id, kind)
);

create index if not exists rental_documents_rental_idx on public.rental_documents (rental_id);

alter table public.rental_documents enable row level security;

drop policy if exists rental_documents_staff on public.rental_documents;
create policy rental_documents_staff on public.rental_documents
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select, insert, update, delete on public.rental_documents to authenticated;

create or replace view public.v_rentals_board as
select
  r.id,
  r.pnr,
  r.status,
  r.start_at,
  r.end_at,
  r.daily_price_try,
  r.deposit_try,
  r.total_price_try,
  r.flight_number,
  r.notes,
  r.created_at,
  c.full_name as customer_name,
  c.phone as customer_phone,
  c.email as customer_email,
  c.license_no as customer_license_no,
  fv.plate,
  fv.fleet_code,
  vm.name as vehicle_name,
  po.name as pickup_office,
  doff.name as dropoff_office,
  r.approved_at
from public.rentals r
join public.customers c on c.id = r.customer_id
join public.fleet_vehicles fv on fv.id = r.fleet_vehicle_id
join public.vehicle_models vm on vm.id = fv.model_id
left join public.offices po on po.id = r.pickup_office_id
left join public.offices doff on doff.id = r.dropoff_office_id;

alter view public.v_rentals_board set (security_invoker = true);
grant select on public.v_rentals_board to authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'rental-documents',
  'rental-documents',
  false,
  8388608,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/heic', 'image/heif', 'application/pdf']
)
on conflict (id) do update
set public = false,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists rental_docs_staff_read on storage.objects;
create policy rental_docs_staff_read on storage.objects
  for select to authenticated
  using (bucket_id = 'rental-documents' and public.is_staff());

drop policy if exists rental_docs_staff_insert on storage.objects;
create policy rental_docs_staff_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'rental-documents' and public.is_staff());

drop policy if exists rental_docs_staff_update on storage.objects;
create policy rental_docs_staff_update on storage.objects
  for update to authenticated
  using (bucket_id = 'rental-documents' and public.is_staff())
  with check (bucket_id = 'rental-documents' and public.is_staff());

drop policy if exists rental_docs_staff_delete on storage.objects;
create policy rental_docs_staff_delete on storage.objects
  for delete to authenticated
  using (bucket_id = 'rental-documents' and public.is_staff());
