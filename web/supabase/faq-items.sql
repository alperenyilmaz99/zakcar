-- Panelden eklenen sıkça sorulan sorular.
-- Supabase SQL Editor'da bir kez çalıştırın.

create table if not exists public.site_faq_items (
  id uuid primary key default gen_random_uuid(),
  question text not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create index if not exists site_faq_items_created_idx on public.site_faq_items (created_at desc);

alter table public.site_faq_items enable row level security;

drop policy if exists site_faq_items_public_read on public.site_faq_items;
create policy site_faq_items_public_read on public.site_faq_items
  for select
  using (true);

drop policy if exists site_faq_items_staff_write on public.site_faq_items;
create policy site_faq_items_staff_write on public.site_faq_items
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select on public.site_faq_items to anon, authenticated;
grant insert, update, delete on public.site_faq_items to authenticated;
