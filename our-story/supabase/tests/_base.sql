-- Ajudantes usados por todos os testes (tudo dentro de uma transação desfeita no fim).
create schema t; grant usage on schema t to public;
create function t.usuario(p_email text, p_nome text) returns uuid language plpgsql security definer as $$
declare i uuid := gen_random_uuid(); begin
  insert into auth.users (id, instance_id, aud, role, email, email_confirmed_at, raw_user_meta_data)
  values (i, '00000000-0000-0000-0000-000000000000', 'authenticated','authenticated', p_email, now(), jsonb_build_object('name', p_nome));
  return i; end $$;
create function t.como(p uuid) returns void language plpgsql as $$ begin
  perform set_config('request.jwt.claims', jsonb_build_object('sub', p, 'role','authenticated')::text, true);
  perform set_config('role', 'authenticated', true); end $$;
create function t.ok(c boolean, m text) returns void language plpgsql as $$ begin
  if c is not true then raise exception 'FALHOU: %', m; end if; raise notice 'ok - %', m; end $$;
create function t.falha(q text, m text) returns void language plpgsql as $$ begin
  begin execute q; set constraints all immediate; exception when others then raise notice 'ok - % (%)', m, sqlerrm; return; end;
  raise exception 'FALHOU (deveria recusar): %', m; end $$;
create table t.v (k text primary key, id uuid); grant all on t.v to public;
create function t.g(p text) returns uuid language sql as $$ select id from t.v where k = p $$;
