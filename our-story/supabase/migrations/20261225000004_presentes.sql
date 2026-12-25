-- Listas de presentes (chá de panela e casamento): preços por loja, cupons, link público e reservas dos convidados.

create table public.gift_lists (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  kind text not null check (kind in ('shower','wedding')),
  title text not null check (length(trim(title)) between 1 and 120),
  message text check (length(message) <= 1000),
  event_date date,
  place text check (length(place) <= 300),
  opens_on date,                                      -- antes deste dia o link só avisa quando abre
  published boolean not null default false,
  delivery_note text check (length(delivery_note) <= 500), -- só aparece para quem escolhe um presente
  token uuid not null unique default gen_random_uuid(),
  unique (couple_id, kind)
);
create table public.gifts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  list_id uuid not null,
  home_item_id uuid,
  name text not null check (length(trim(name)) between 1 and 200),
  details text check (length(details) <= 500),
  quantity int not null default 1 check (quantity between 1 and 100),
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  target_price numeric(14,2) check (target_price >= 0),
  image_url text check (image_url ~ '^https://'),
  received boolean not null default false
);
create table public.gift_offers (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  gift_id uuid not null,
  source text not null default 'manual' check (source in ('manual','mercado_livre','shopee','lomadee')),
  external_id text check (length(external_id) <= 200),
  store text not null check (length(trim(store)) between 1 and 120),
  title text check (length(title) <= 400),
  url text not null check (url ~* '^https?://' and length(url) <= 2000),
  price numeric(14,2) check (price > 0),
  list_price numeric(14,2) check (list_price > 0),
  lowest_price numeric(14,2),                         -- menor preço já visto, mantido pelo banco
  coupon_code text check (length(coupon_code) <= 60),
  coupon_percent numeric(5,2) check (coupon_percent > 0 and coupon_percent <= 100),
  coupon_amount numeric(14,2) check (coupon_amount > 0),
  coupon_until date,
  coupon_note text check (length(coupon_note) <= 400),
  available boolean not null default true,
  checked_at timestamptz not null default now(),
  check (source = 'manual' or external_id is not null),
  unique (gift_id, source, external_id)
);
create table public.gift_reservations (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  gift_id uuid not null,
  name text not null check (length(trim(name)) between 1 and 80),
  message text check (length(message) <= 500),
  quantity int not null default 1 check (quantity between 1 and 100),
  thanked boolean not null default false,
  token uuid not null unique default gen_random_uuid() -- só o aparelho de quem escolheu guarda; serve para desfazer
);

do $$ declare t text; begin
  foreach t in array array['gift_lists','gifts','gift_offers','gift_reservations'] loop
    execute format('alter table public.%I
      add column created_at timestamptz not null default now(), add column updated_at timestamptz not null default now(),
      add column created_by uuid references public.users(id) on delete set null,
      add column updated_by uuid references public.users(id) on delete set null,
      add unique (couple_id, id), alter column couple_id set default private.my_couple_id()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('create policy casal on public.%I for all to authenticated
      using (couple_id = (select private.my_couple_id())) with check (couple_id = (select private.my_couple_id()))', t);
    execute format('create trigger a_stamp before insert or update on public.%I for each row execute function private.stamp()', t);
    if t <> 'gift_offers' then
      execute format('create trigger z_log after insert or update or delete on public.%I for each row execute function private.log_activity()', t);
    end if;
  end loop;
end $$;
alter table public.gifts add foreign key (couple_id, list_id) references public.gift_lists (couple_id, id) on delete cascade,
  add foreign key (couple_id, home_item_id) references public.home_items (couple_id, id) on delete set null (home_item_id);
alter table public.gift_offers add foreign key (couple_id, gift_id) references public.gifts (couple_id, id) on delete cascade;
alter table public.gift_reservations add foreign key (couple_id, gift_id) references public.gifts (couple_id, id) on delete cascade;
create index on public.gifts (list_id); create index on public.gifts (home_item_id);
create index on public.gift_offers (couple_id, gift_id); create index on public.gift_reservations (couple_id, gift_id);

-- A consulta automática de preço não enche o histórico: só entra o que uma pessoa mudou.
create trigger z_log after insert or delete on public.gift_offers for each row execute function private.log_activity();
create trigger z_log_edit after update on public.gift_offers for each row
  when ((old.store, old.url, old.source) is distinct from (new.store, new.url, new.source)
    or (new.source = 'manual' and (old.price, old.coupon_code) is distinct from (new.price, new.coupon_code)))
  execute function private.log_activity();

create function private.offer_lowest() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' then new.lowest_price := new.price;
  -- outro produto ou outra loja: o histórico de preço recomeça
  elsif (new.url, new.external_id) is distinct from (old.url, old.external_id) then new.lowest_price := new.price;
  else new.lowest_price := least(old.lowest_price, new.price); end if;
  return new;
end $$;
create trigger b_lowest before insert or update on public.gift_offers for each row execute function private.offer_lowest();

-- Dois convidados ao mesmo tempo: a linha do presente é travada, então nunca passa da quantidade pedida.
create function private.reservation_fits() returns trigger language plpgsql security definer set search_path = '' as $$
declare g public.gifts; used int;
begin
  select * into g from public.gifts where id = new.gift_id and couple_id = new.couple_id for update;
  if g.id is null then raise exception 'Este presente não está mais na lista' using errcode = '23514'; end if;
  select coalesce(sum(quantity), 0) into used from public.gift_reservations where gift_id = g.id and id <> new.id;
  if used + new.quantity > g.quantity then
    raise exception 'Este presente já foi escolhido por outra pessoa' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger c_fits before insert or update of quantity, gift_id on public.gift_reservations for each row execute function private.reservation_fits();

-- ───────────── Link público ─────────────
-- Nunca devolve quem escolheu cada presente, o preço-alvo nem o endereço de entrega.
create function public.shared_gift_list(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select case when l.opens_on > private.today() and l.couple_id is distinct from private.my_couple_id()
    then jsonb_build_object('open', false, 'title', l.title, 'couple', c.name, 'opens_on', l.opens_on)
    else jsonb_build_object('open', true, 'title', l.title, 'couple', c.name, 'opens_on', l.opens_on, 'message', l.message,
      'event_date', l.event_date, 'place', l.place,
      'gifts', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'details', g.details, 'priority', g.priority,
          'image_url', g.image_url, 'quantity', g.quantity,
          'left', case when g.received then 0 else g.quantity - coalesce((select sum(r.quantity) from public.gift_reservations r where r.gift_id = g.id), 0) end,
          'offers', coalesce((select jsonb_agg(jsonb_build_object('id', o.id, 'source', o.source, 'store', o.store, 'title', o.title, 'url', o.url,
              'price', o.price, 'list_price', o.list_price, 'lowest_price', o.lowest_price, 'coupon_code', o.coupon_code, 'coupon_percent', o.coupon_percent,
              'coupon_amount', o.coupon_amount, 'coupon_until', o.coupon_until, 'coupon_note', o.coupon_note, 'available', o.available, 'checked_at', o.checked_at))
            from public.gift_offers o where o.gift_id = g.id), '[]')) order by g.name)
        from public.gifts g where g.list_id = l.id), '[]')) end
  from public.gift_lists l join public.couples c on c.id = l.couple_id
  where l.token = p_token and (l.published or l.couple_id = private.my_couple_id())
$$;

create function public.reserve_gift(p_token uuid, p_gift uuid, p_name text, p_quantity int default 1, p_message text default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l public.gift_lists; t uuid;
begin
  select * into l from public.gift_lists where token = p_token and published and coalesce(opens_on, private.today()) <= private.today();
  if l.id is null then raise exception 'Esta lista não está aberta' using errcode = '42501'; end if;
  if not exists (select 1 from public.gifts where id = p_gift and list_id = l.id and not received) then
    raise exception 'Este presente não está mais na lista' using errcode = '23514';
  end if;
  if length(trim(coalesce(p_name, ''))) = 0 then raise exception 'Escreva o seu nome' using errcode = '23514'; end if;
  insert into public.gift_reservations (couple_id, gift_id, name, quantity, message)
  values (l.couple_id, p_gift, trim(p_name), p_quantity, nullif(trim(p_message), '')) returning token into t;
  return jsonb_build_object('token', t, 'delivery_note', l.delivery_note);
end $$;

create function public.cancel_gift(p_reservation uuid) returns boolean
language sql security definer set search_path = '' as $$
  with d as (delete from public.gift_reservations where token = p_reservation returning 1) select exists (select 1 from d)
$$;

-- ───────────── Avisos ─────────────
alter function private.compute_notifications(uuid) rename to compute_notifications_base;
create function private.compute_notifications(cid uuid)
returns table (key text, kind text, title text, body text, due_on date, link text)
language sql stable security definer set search_path = '' as $$
  select * from private.compute_notifications_base(cid)
  union all
  select 'gopen:'||l.id||':'||l.opens_on, 'gift', 'Hora de compartilhar: '||l.title,
    case when l.published then null else 'O link ainda está desligado' end, l.opens_on, '/presentes'||case when l.kind = 'wedding' then '?aba=wedding' else '' end
  from public.gift_lists l where l.couple_id = cid and l.opens_on between private.today() - 7 and private.today() + 30
  union all
  select 'gres:'||r.id, 'gift', left(r.name, 80)||' escolheu: '||g.name, null, null, '/presentes'||case when l.kind = 'wedding' then '?aba=wedding' else '' end
  from public.gift_reservations r join public.gifts g on g.id = r.gift_id join public.gift_lists l on l.id = g.list_id
  where r.couple_id = cid and r.created_by is null and r.created_at > now() - interval '30 days'
  union all
  select 'gprice:'||g.id||':'||b.p, 'gift', 'Preço bom: '||g.name, b.store||', '||replace(to_char(b.p, 'FM999999990.00'), '.', ','), null,
    '/presentes'||case when l.kind = 'wedding' then '?aba=wedding' else '' end
  from public.gifts g join public.gift_lists l on l.id = g.list_id cross join lateral (
    select o.store, round(greatest(0, case when o.coupon_code is null or o.coupon_until < private.today() then o.price
      else o.price * (1 - coalesce(o.coupon_percent, 0) / 100) - coalesce(o.coupon_amount, 0) end), 2) p
    from public.gift_offers o where o.gift_id = g.id and o.available and o.price is not null
      and o.checked_at > now() - case when o.source = 'manual' then interval '14 days' else interval '3 days' end order by 2 limit 1) b
  where g.couple_id = cid and not g.received and b.p <= g.target_price
$$;

revoke execute on all functions in schema private from public, anon;
revoke execute on function public.shared_gift_list(uuid), public.reserve_gift(uuid, uuid, text, int, text), public.cancel_gift(uuid) from public;
grant execute on function public.shared_gift_list(uuid), public.reserve_gift(uuid, uuid, text, int, text), public.cancel_gift(uuid) to anon, authenticated, service_role;
