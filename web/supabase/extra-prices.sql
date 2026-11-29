-- Paket günlük ücretleri.
-- Supabase Dashboard → SQL Editor → bir kez çalıştırın.
-- Rezervasyon kaydının da bu tutarı kullanması için ardından web/supabase/booking.sql dosyasını yeniden çalıştırın.

create table if not exists public.site_extra_prices (
  id text primary key,
  daily_try numeric(12, 2) not null check (daily_try >= 0)
);

alter table public.site_extra_prices enable row level security;

drop policy if exists site_extra_prices_public_read on public.site_extra_prices;
create policy site_extra_prices_public_read on public.site_extra_prices
  for select
  using (true);

drop policy if exists site_extra_prices_staff_write on public.site_extra_prices;
create policy site_extra_prices_staff_write on public.site_extra_prices
  for all to authenticated
  using (public.is_staff())
  with check (public.is_staff());

grant select on public.site_extra_prices to anon, authenticated;
grant insert, update, delete on public.site_extra_prices to authenticated;

create or replace function public.extra_daily_try(p_id text, p_fallback numeric)
returns numeric
language plpgsql
stable
as $$
declare
  v_amount numeric;
begin
  select daily_try into v_amount from public.site_extra_prices where id = p_id;
  return coalesce(v_amount, p_fallback);
exception
  when undefined_table then
    return p_fallback;
end;
$$;

grant execute on function public.extra_daily_try(text, numeric) to anon, authenticated;
