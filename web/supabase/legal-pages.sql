-- Panelden bilgilendirme sayfalarının metnini güncellemek için.
-- Supabase SQL Editor'da bir kez çalıştırın.

create table if not exists public.site_legal_pages (
  id text not null check (id in ('terms', 'contract', 'privacy', 'kvkk')),
  locale text not null check (locale in ('tr', 'en', 'de', 'ar', 'ru')),
  blocks jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (id, locale)
);

alter table public.site_legal_pages enable row level security;

drop policy if exists site_legal_pages_public_read on public.site_legal_pages;
create policy site_legal_pages_public_read on public.site_legal_pages
  for select
  using (true);

drop policy if exists site_legal_pages_staff_write on public.site_legal_pages;
create policy site_legal_pages_staff_write on public.site_legal_pages
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select on public.site_legal_pages to anon, authenticated;
grant insert, update, delete on public.site_legal_pages to authenticated;
