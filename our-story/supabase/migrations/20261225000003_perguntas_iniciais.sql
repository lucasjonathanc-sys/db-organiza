-- Perguntas iniciais: nomes, papel de cada um e data aproximada do casamento.

alter table public.couples
  add column bride_name text check (length(bride_name) <= 80),
  add column groom_name text check (length(groom_name) <= 80);
alter table public.couple_members add column role text check (role in ('bride','groom'));
alter table public.wedding_profiles
  add column wedding_year int check (wedding_year between 2000 and 2100),
  add column wedding_period int check (wedding_period between 1 and 4),   -- 1 = janeiro a março … 4 = outubro a dezembro
  add column wedding_month int check (wedding_month between 1 and 12);
grant update (bride_name, groom_name) on public.couples to authenticated;
grant update (role) on public.couple_members to authenticated;

-- "Marina e Teo" acompanha os nomes, a não ser que o casal tenha escolhido outra forma.
create function private.pair_name(a text, b text) returns text language sql immutable set search_path = ''
as $$ select concat_ws(' e ', nullif(trim(a),''), nullif(trim(b),'')) $$;
create function private.couple_name() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (new.bride_name, new.groom_name) is distinct from (old.bride_name, old.groom_name) and new.name = old.name
     and old.name in ('', private.pair_name(old.bride_name, old.groom_name)) then
    new.name := private.pair_name(new.bride_name, new.groom_name);
  end if;
  return new;
end $$;
create trigger couple_name before update on public.couples for each row execute function private.couple_name();

-- Um é a noiva e o outro é o noivo: a resposta de um define a do outro, inclusive de quem entra depois.
create function private.pair_role() returns trigger language plpgsql security definer set search_path = '' as $$
declare r text := new.role;
begin
  if r is null then
    select case role when 'bride' then 'groom' when 'groom' then 'bride' end into r
      from public.couple_members where couple_id = new.couple_id and user_id <> new.user_id;
    if r is not null then update public.couple_members set role = r where user_id = new.user_id; end if;
  else
    update public.couple_members set role = case r when 'bride' then 'groom' else 'bride' end
      where couple_id = new.couple_id and user_id <> new.user_id and role is distinct from case r when 'bride' then 'groom' else 'bride' end;
  end if;
  return null;
end $$;
create trigger pair_role after insert or update of role on public.couple_members for each row execute function private.pair_role();

-- A resposta mais precisa manda: o dia define o mês, e o mês define a época.
create function private.wedding_when() returns trigger language plpgsql set search_path = '' as $$
begin
  if new.wedding_date is not null then
    new.wedding_year := extract(year from new.wedding_date); new.wedding_month := extract(month from new.wedding_date);
  end if;
  if new.wedding_year is null then new.wedding_month := null; new.wedding_period := null; end if;
  if new.wedding_month is not null then new.wedding_period := (new.wedding_month + 2) / 3; end if;
  return new;
end $$;
create trigger wedding_when before insert or update on public.wedding_profiles for each row execute function private.wedding_when();
-- perfis que já tinham data
update public.wedding_profiles set wedding_date = wedding_date where wedding_date is not null;

-- A viagem nasce com "segunda quinzena de junho de 2028". Se o casamento for em outra época, esse texto deixa de valer.
create function private.trip_follows() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.wedding_year <> 2028 or new.wedding_period <> 2 or new.wedding_month <> 6 then
    update public.honeymoon_trips set period_note = 'Depois do casamento, datas a definir'
      where couple_id = new.couple_id and start_date is null and period_note = 'Segunda quinzena de junho de 2028';
  end if;
  if new.wedding_year <> 2028 then
    update public.honeymoon_trips set name = 'Portugal e França' where couple_id = new.couple_id and name = 'Portugal e França 2028';
  end if;
  return null;
end $$;
create trigger trip_follows after update of wedding_year, wedding_period, wedding_month, wedding_date on public.wedding_profiles
  for each row execute function private.trip_follows();

revoke execute on all functions in schema private from public, anon;
