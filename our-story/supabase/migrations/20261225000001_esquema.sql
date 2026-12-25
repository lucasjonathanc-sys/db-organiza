-- OUR STORY 2028: tabelas, chaves e índices.
-- Toda tabela de conteúdo tem (couple_id, id) único, e as referências entre elas são
-- compostas: uma linha nunca aponta para dados de outro casal.

create schema if not exists private;
grant usage on schema private to authenticated, service_role;

-- ───────────── Pessoas e casal ─────────────
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  name text not null default '',
  avatar_path text,
  created_at timestamptz not null default now()
);

create table public.couples (
  id uuid primary key default gen_random_uuid(),
  name text not null default '',
  engagement_date date,
  honeymoon_destination text,
  initial_budget numeric(14,2) check (initial_budget >= 0),
  savings_goal numeric(14,2) check (savings_goal >= 0),
  monthly_savings_target numeric(14,2) check (monthly_savings_target >= 0),
  annual_savings_target numeric(14,2) check (annual_savings_target >= 0),
  honeymoon_budget numeric(14,2) check (honeymoon_budget >= 0),
  home_budget numeric(14,2) check (home_budget >= 0),
  onboarding_step int not null default 0,
  onboarding_done boolean not null default false,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.couple_members (
  couple_id uuid not null references public.couples(id) on delete cascade,
  user_id uuid not null unique references public.users(id) on delete cascade,
  monthly_target numeric(14,2) check (monthly_target >= 0),
  dashboard_config jsonb not null default '{}',
  notification_prefs jsonb not null default '{}',
  joined_at timestamptz not null default now(),
  primary key (couple_id, user_id)
);

create table public.couple_invites (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  invited_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  accepted_at timestamptz
);
create index on public.couple_invites (couple_id);

-- ───────────── Casamento ─────────────
create table public.wedding_profiles (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null unique references public.couples(id) on delete cascade,
  wedding_date date,
  wedding_time time,
  venue text,
  address text,
  city text,
  lat double precision,
  lng double precision,
  ceremony_type text,
  style text,
  estimated_guests int check (estimated_guests >= 0),
  palette text[] not null default array['#722F42','#E8D8C3'],
  notes text,
  rain_plan text,
  reference_paths text[] not null default '{}'
);

create table public.budget_categories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  project text not null check (project in ('wedding','honeymoon','home','personal')),
  name text not null check (length(trim(name)) > 0),
  planned_amount numeric(14,2) check (planned_amount >= 0),
  sort int not null default 100,
  unique (couple_id, project, name)
);

create table public.guest_groups (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  unique (couple_id, name)
);

create table public.guests (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  phone text,
  email text,
  category text,
  group_id uuid,
  is_child boolean not null default false,
  companions int not null default 0 check (companions between 0 and 50),
  children int not null default 0 check (children between 0 and 50),
  dietary text,
  accessibility text,
  notes text,
  rsvp text not null default 'not_invited'
    check (rsvp in ('not_invited','pending','sent','confirmed','declined','awaiting'))
);

create table public.wedding_parties (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  role text not null default 'groomsman'
    check (role in ('groomsman','bridesmaid','parent','flower_girl','page_boy','other')),
  special_role text,
  phone text,
  email text,
  photo_path text,
  relation text,
  pair_id uuid,
  invite_status text not null default 'not_invited' check (invite_status in ('not_invited','pending','sent')),
  confirmation text not null default 'awaiting' check (confirmation in ('awaiting','confirmed','declined')),
  gift text,
  gift_delivered boolean not null default false,
  notes text
);

-- ───────────── Fornecedores ─────────────
create table public.vendors (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  category_id uuid,
  is_venue boolean not null default false,
  address text,
  city text,
  lat double precision,
  lng double precision,
  phone text,
  email text,
  website text,
  instagram text,
  photo_path text,
  photo_url text,
  capacity int check (capacity >= 0),
  published_price numeric(14,2) check (published_price >= 0),
  services text,
  rating numeric(2,1) check (rating between 0 and 5),
  rating_count int check (rating_count >= 0),
  differentials text,
  source text,
  source_url text,
  external_id text,
  consulted_at date,
  verified boolean not null default false,
  verified_notes text,
  favorite boolean not null default false,
  status text not null default 'researching'
    check (status in ('researching','negotiating','awaiting_approval','contracted','partially_paid','paid','cancelled')),
  notes text,
  unique (couple_id, external_id)
);

create table public.vendor_quotes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  vendor_id uuid not null,
  description text not null check (length(trim(description)) > 0),
  amount numeric(14,2) not null check (amount >= 0),
  included text,
  quoted_on date,
  valid_until date,
  notes text
);

create table public.vendor_contracts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  vendor_id uuid,
  vendor_name text not null check (length(trim(vendor_name)) > 0),
  service text,
  project text not null default 'wedding' check (project in ('wedding','honeymoon','home','personal')),
  category_id uuid,
  contact text,
  initial_quote numeric(14,2) check (initial_quote >= 0),
  negotiated_amount numeric(14,2) check (negotiated_amount >= 0),
  contracted_amount numeric(14,2) check (contracted_amount >= 0),
  status text not null default 'negotiating'
    check (status in ('researching','negotiating','awaiting_approval','contracted','partially_paid','paid','cancelled')),
  signed_on date,
  notes text
);

create table public.installments (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  contract_id uuid not null,
  number int not null check (number >= 0),           -- 0 = entrada
  amount numeric(14,2) not null check (amount > 0),
  due_date date not null,
  paid_at date,                                      -- mantido pelo gatilho dos lançamentos
  unique (contract_id, number)
);

create table public.vendor_visits (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  vendor_id uuid not null,
  visit_date date not null,
  visit_time time,
  address text,
  participants text,
  questions text,
  impressions text,
  photo_paths text[] not null default '{}',
  quoted_amount numeric(14,2) check (quoted_amount >= 0),
  next_steps text,
  done boolean not null default false
);

-- ───────────── Financeiro ─────────────
create table public.planned_expenses (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  description text not null check (length(trim(description)) > 0),
  project text not null default 'wedding' check (project in ('wedding','honeymoon','home','personal')),
  category_id uuid,
  stage text not null default 'estimated'
    check (stage in ('estimated','quoted','negotiated','contracted','paid','cancelled')),
  estimated_amount numeric(14,2) check (estimated_amount >= 0),
  quoted_amount numeric(14,2) check (quoted_amount >= 0),
  negotiated_amount numeric(14,2) check (negotiated_amount >= 0),
  contracted_amount numeric(14,2) check (contracted_amount >= 0),
  expected_on date,
  contract_id uuid,                                  -- com contrato, o valor passa a contar só no contrato
  notes text
);

create table public.financial_goals (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  kind text not null default 'other'
    check (kind in ('wedding','honeymoon','home','furniture','appliances','emergency','other')),
  target_amount numeric(14,2) not null check (target_amount > 0),
  initial_amount numeric(14,2) not null default 0 check (initial_amount >= 0),
  deadline date,
  notes text
);

create table public.honeymoon_trips (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  destinations text,
  start_date date,
  end_date date,
  period_note text,
  days int check (days between 1 and 90),
  adults int not null default 2 check (adults between 1 and 20),
  budget_economy numeric(14,2) check (budget_economy >= 0),
  budget_comfort numeric(14,2) check (budget_comfort >= 0),
  premises text,
  emergency_reserve numeric(14,2) check (emergency_reserve >= 0),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create table public.honeymoon_itinerary (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  trip_id uuid not null,
  day int not null check (day between 1 and 90),
  sort int not null default 0,
  start_time time,
  title text not null check (length(trim(title)) > 0),
  place text,
  city text,
  lat double precision,
  lng double precision,
  optional boolean not null default false,
  done boolean not null default false,
  notes text
);

create table public.honeymoon_bookings (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  trip_id uuid not null,
  kind text not null check (kind in ('flight','lodging','transport','ticket','tour','restaurant','insurance','other')),
  title text not null check (length(trim(title)) > 0),
  provider text,
  stage text not null default 'researching' check (stage in ('researching','booked','cancelled')),
  starts_on date,
  ends_on date,
  start_time time,
  address text,
  lat double precision,
  lng double precision,
  price numeric(14,2) check (price >= 0),
  currency text not null default 'BRL' check (currency ~ '^[A-Z]{3}$'),
  exchange_rate numeric(14,6) check (exchange_rate > 0),
  price_brl numeric(14,2) generated always as (
    case when currency = 'BRL' then price else round(price * exchange_rate, 2) end) stored,
  category_id uuid,
  confirmation_code text,
  cancel_until date,
  source text,
  source_url text,
  consulted_at date,
  notes text
);

create table public.honeymoon_prices (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  trip_id uuid not null,
  item text not null check (length(trim(item)) > 0),
  kind text not null default 'flight' check (kind in ('flight','lodging','transport','ticket','tour','restaurant','insurance','other')),
  option_name text,
  price numeric(14,2) not null check (price >= 0),
  currency text not null default 'BRL' check (currency ~ '^[A-Z]{3}$'),
  consulted_at date not null default (now() at time zone 'America/Sao_Paulo')::date,
  source text not null check (length(trim(source)) > 0),
  source_url text,
  notes text
);

create table public.home_items (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  room text not null default 'living_room'
    check (room in ('living_room','kitchen','bedroom','bathroom','laundry','office','other')),
  kind text not null default 'furniture' check (kind in ('furniture','appliance','utensil','decor','other')),
  category_id uuid,
  product text,
  store text,
  link text,
  quantity int not null default 1 check (quantity > 0),
  price numeric(14,2) check (price >= 0),            -- total do item
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  status text not null default 'wanted' check (status in ('wanted','quoting','bought','delivered','cancelled')),
  delivery_on date,
  warranty_until date,
  notes text
);

create table public.home_item_quotes (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  home_item_id uuid not null,
  store text not null check (length(trim(store)) > 0),
  product text,
  price numeric(14,2) not null check (price >= 0),
  link text,
  consulted_at date not null default (now() at time zone 'America/Sao_Paulo')::date
);

create table public.financial_transactions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  type text not null default 'expense' check (type in ('expense','income')),
  description text not null check (length(trim(description)) > 0),
  amount numeric(14,2) not null check (amount > 0),
  date date not null,                                -- pagamento, ou vencimento se pendente
  status text not null default 'paid' check (status in ('paid','pending')),
  project text not null default 'wedding' check (project in ('wedding','honeymoon','home','personal')),
  category_id uuid,
  responsible_id uuid references public.users(id) on delete set null,   -- nulo = os dois
  payment_method text,
  recurrence text not null default 'none' check (recurrence in ('none','monthly','yearly')),
  series_id uuid,
  series_number int,
  series_total int,
  from_savings boolean not null default false,
  contract_id uuid,
  installment_id uuid unique,
  planned_expense_id uuid,
  booking_id uuid,
  home_item_id uuid,
  notes text,
  -- um lançamento quita no máximo um compromisso
  check (num_nonnulls(contract_id, planned_expense_id, booking_id, home_item_id) <= 1),
  check (installment_id is null or contract_id is not null),
  check (type = 'expense' or num_nonnulls(contract_id, planned_expense_id, booking_id, home_item_id) = 0)
);

create table public.savings_contributions (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  type text not null default 'deposit' check (type in ('deposit','withdrawal')),
  amount numeric(14,2) not null check (amount > 0),
  date date not null default (now() at time zone 'America/Sao_Paulo')::date,
  member_id uuid references public.users(id) on delete set null,        -- nulo = conjunta
  goal_id uuid,
  reason text,
  transaction_id uuid unique,                        -- retirada criada por "pago com a reserva"
  check (type = 'deposit' or length(trim(coalesce(reason,''))) > 0)
);

-- ───────────── Organização ─────────────
create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  parent_id uuid,
  project text not null default 'wedding' check (project in ('wedding','honeymoon','home','personal')),
  category_id uuid,
  vendor_id uuid,
  assignee_id uuid references public.users(id) on delete set null,      -- nulo = os dois
  start_date date,
  due_date date,
  priority text not null default 'medium' check (priority in ('low','medium','high')),
  status text not null default 'todo' check (status in ('todo','doing','waiting','done')),
  suggestion_key text,
  completed_at timestamptz,
  notes text,
  unique (couple_id, suggestion_key),
  check (parent_id is distinct from id)
);

create table public.checklist_items (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  list text not null check (list in ('packing','wedding_day','transport','trip_docs')),
  title text not null check (length(trim(title)) > 0),
  owner_id uuid references public.users(id) on delete set null,
  done boolean not null default false,
  sort int not null default 0
);

create table public.inspiration_images (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  photo_path text not null,
  folder text,
  category text not null default 'decoration',
  caption text,
  link text,
  favorite boolean not null default false,
  notes text
);

create table public.inspiration_comments (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  image_id uuid not null,
  body text not null check (length(trim(body)) between 1 and 2000)
);

create table public.wedding_schedule (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  start_time time not null,
  after_midnight boolean not null default false,
  end_time time,
  activity text not null check (length(trim(activity)) > 0),
  responsible text,
  location text,
  vendor_id uuid,
  emergency_contact text,
  notes text
);

create table public.day_contacts (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  name text not null check (length(trim(name)) > 0),
  role text,
  phone text not null check (length(trim(phone)) > 0),
  emergency boolean not null default false
);

create table public.share_links (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  include_contacts boolean not null default false,
  expires_at timestamptz not null default now() + interval '90 days'
);

create table public.memories (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  kind text not null default 'moment'
    check (kind in ('moment','date','trip','engagement','preparation','message','achievement','diary')),
  date date not null default (now() at time zone 'America/Sao_Paulo')::date,
  body text,
  photo_paths text[] not null default '{}',
  visibility text not null default 'shared' check (visibility in ('shared','private'))
);

create table public.documents (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  title text not null check (length(trim(title)) > 0),
  kind text not null default 'other'
    check (kind in ('contract','quote','proof','receipt','civil','ceremony','reservation','ticket','lodging','insurance','other')),
  folder text,
  file_path text not null,
  file_name text,
  mime_type text,
  file_size bigint,
  expires_on date,
  category_id uuid,
  vendor_id uuid,
  contract_id uuid,
  quote_id uuid,
  transaction_id uuid,
  task_id uuid,
  booking_id uuid,
  home_item_id uuid,
  notes text
);

-- ───────────── Avisos e histórico ─────────────
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  key text not null,
  kind text not null,
  title text not null,
  body text,
  due_on date,
  link text,
  read_by uuid[] not null default '{}',
  created_at timestamptz not null default now(),
  unique (couple_id, key)
);

create table public.activity_logs (
  id bigint generated always as identity primary key,
  couple_id uuid not null references public.couples(id) on delete cascade,
  actor_id uuid,
  actor_name text,
  action text not null check (action in ('insert','update','delete')),
  entity text not null,
  entity_id uuid,
  label text,
  changes jsonb,
  created_at timestamptz not null default now()
);
create index on public.activity_logs (couple_id, created_at desc);
create index on public.activity_logs (couple_id, entity_id);

-- ───────────── Colunas de autoria, unicidade composta e índices comuns ─────────────
do $$
declare t text;
begin
  foreach t in array array[
    'wedding_profiles','budget_categories','guest_groups','guests','wedding_parties','vendors','vendor_quotes',
    'vendor_contracts','installments','vendor_visits','planned_expenses','financial_goals','honeymoon_trips',
    'honeymoon_itinerary','honeymoon_bookings','honeymoon_prices','home_items','home_item_quotes',
    'financial_transactions','savings_contributions','tasks','checklist_items','inspiration_images',
    'inspiration_comments','wedding_schedule','day_contacts','share_links','memories','documents']
  loop
    execute format('alter table public.%I
      add column created_at timestamptz not null default now(),
      add column updated_at timestamptz not null default now(),
      add column created_by uuid references public.users(id) on delete set null,
      add column updated_by uuid references public.users(id) on delete set null,
      add unique (couple_id, id)', t);
  end loop;
end $$;

-- ───────────── Chaves estrangeiras compostas (mesmo casal) ─────────────
do $$
declare r record;
begin
  for r in select * from (values
    ('guests','group_id','guest_groups','n'),
    ('wedding_parties','pair_id','wedding_parties','n'),
    ('vendors','category_id','budget_categories','n'),
    ('vendor_quotes','vendor_id','vendors','c'),
    ('vendor_contracts','vendor_id','vendors','n'),
    ('vendor_contracts','category_id','budget_categories','n'),
    ('installments','contract_id','vendor_contracts','c'),
    ('vendor_visits','vendor_id','vendors','c'),
    ('planned_expenses','category_id','budget_categories','n'),
    ('planned_expenses','contract_id','vendor_contracts','n'),
    ('honeymoon_itinerary','trip_id','honeymoon_trips','c'),
    ('honeymoon_bookings','trip_id','honeymoon_trips','c'),
    ('honeymoon_bookings','category_id','budget_categories','n'),
    ('honeymoon_prices','trip_id','honeymoon_trips','c'),
    ('home_items','category_id','budget_categories','n'),
    ('home_item_quotes','home_item_id','home_items','c'),
    ('financial_transactions','category_id','budget_categories','n'),
    -- compromisso com pagamento registrado não pode ser apagado: o dinheiro já saiu
    ('financial_transactions','contract_id','vendor_contracts','r'),
    ('financial_transactions','installment_id','installments','r'),
    ('financial_transactions','planned_expense_id','planned_expenses','r'),
    ('financial_transactions','booking_id','honeymoon_bookings','r'),
    ('financial_transactions','home_item_id','home_items','r'),
    ('savings_contributions','goal_id','financial_goals','n'),
    ('savings_contributions','transaction_id','financial_transactions','c'),
    ('tasks','parent_id','tasks','c'),
    ('tasks','category_id','budget_categories','n'),
    ('tasks','vendor_id','vendors','n'),
    ('inspiration_comments','image_id','inspiration_images','c'),
    ('wedding_schedule','vendor_id','vendors','n'),
    ('documents','category_id','budget_categories','n'),
    ('documents','vendor_id','vendors','n'),
    ('documents','contract_id','vendor_contracts','n'),
    ('documents','quote_id','vendor_quotes','n'),
    ('documents','transaction_id','financial_transactions','n'),
    ('documents','task_id','tasks','n'),
    ('documents','booking_id','honeymoon_bookings','n'),
    ('documents','home_item_id','home_items','n')
  ) as v(tab, col, ref, del)
  loop
    execute format('alter table public.%I add constraint %I foreign key (couple_id, %I) references public.%I (couple_id, id) %s',
      r.tab, r.tab || '_' || r.col || '_fkey', r.col, r.ref,
      case r.del when 'c' then 'on delete cascade'
                 when 'n' then format('on delete set null (%I)', r.col)
                 else 'on delete no action deferrable initially deferred' end);
    execute format('create index on public.%I (couple_id, %I)', r.tab, r.col);
  end loop;
end $$;

create index on public.financial_transactions (couple_id, date);
create index on public.financial_transactions (couple_id, status, date);
create index on public.savings_contributions (couple_id, date);
create index on public.installments (couple_id, due_date);
create index on public.tasks (couple_id, status, due_date);
create index on public.vendor_visits (couple_id, visit_date);
create index on public.memories (couple_id, date);
create index on public.notifications (couple_id, due_on);
