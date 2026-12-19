-- Panel yöneticisi, e-posta ve şifre ile personel hesabı açar.
-- Supabase SQL Editor'da bir kez çalıştırın.

create or replace function public.create_panel_user(
  p_email text,
  p_password text,
  p_full_name text,
  p_role text default 'operasyon'
)
returns jsonb
language plpgsql
security definer
set search_path = public, auth, extensions
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := trim(coalesce(p_full_name, ''));
  v_role public.staff_role;
  v_id uuid;
  v_existed boolean := false;
begin
  if not exists (
    select 1
    from public.staff_profiles s
    where s.id = auth.uid()
      and s.is_active
      and s.role = 'admin'
  ) then
    raise exception 'Yalnızca yönetici personel ekleyebilir.';
  end if;

  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 160 then
    raise exception 'Geçerli bir e-posta girin.';
  end if;
  if p_password is null or char_length(p_password) < 6 or char_length(p_password) > 72 then
    raise exception 'Şifre 6 ile 72 karakter arasında olmalı.';
  end if;
  if char_length(v_name) < 2 or char_length(v_name) > 80 then
    raise exception 'Ad soyad gerekli.';
  end if;
  if coalesce(p_role, '') not in ('admin', 'operasyon', 'saha') then
    raise exception 'Geçersiz rol.';
  end if;
  v_role := p_role::public.staff_role;

  select id into v_id
  from auth.users
  where lower(email) = v_email
    and deleted_at is null
  limit 1;

  if v_id is null then
    v_id := gen_random_uuid();
    insert into auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      '00000000-0000-0000-0000-000000000000',
      v_id,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt(p_password, extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('full_name', v_name),
      now(),
      now(),
      '',
      '',
      '',
      ''
    );
  else
    v_existed := true;
    update auth.users
    set
      encrypted_password = extensions.crypt(p_password, extensions.gen_salt('bf')),
      email_confirmed_at = coalesce(email_confirmed_at, now()),
      raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('full_name', v_name),
      updated_at = now()
    where id = v_id;
  end if;

  if not exists (
    select 1 from auth.identities where user_id = v_id and provider = 'email'
  ) then
    insert into auth.identities (
      user_id,
      identity_data,
      provider,
      provider_id,
      last_sign_in_at,
      created_at,
      updated_at
    ) values (
      v_id,
      jsonb_build_object('sub', v_id::text, 'email', v_email, 'email_verified', true),
      'email',
      v_id::text,
      now(),
      now(),
      now()
    );
  end if;

  insert into public.staff_profiles (id, full_name, email, role, is_active)
  values (v_id, v_name, v_email, v_role, true)
  on conflict (id) do update set
    full_name = excluded.full_name,
    email = excluded.email,
    role = excluded.role,
    is_active = true,
    updated_at = now();

  return jsonb_build_object('id', v_id, 'updated', v_existed);
end;
$$;

revoke all on function public.create_panel_user(text, text, text, text) from public, anon, authenticated;
grant execute on function public.create_panel_user(text, text, text, text) to authenticated;
