-- Isolamento por casal, autoria, histórico, regras financeiras, convites, avisos e arquivos.

create function private.today() returns date language sql stable set search_path = ''
as $$ select (now() at time zone 'America/Sao_Paulo')::date $$;

-- Cada pessoa pertence a um único casal (couple_members.user_id é único).
create function private.my_couple_id() returns uuid
language sql stable security definer set search_path = ''
as $$ select couple_id from public.couple_members where user_id = auth.uid() $$;

create function private.is_mate(p_user uuid) returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.couple_members m
        where m.user_id = p_user and m.couple_id = private.my_couple_id()) $$;

-- ───────────── Perfil criado junto com o login ─────────────
create function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.users (id, email, name)
  values (new.id, lower(new.email), left(coalesce(new.raw_user_meta_data->>'name',''), 120))
  on conflict (id) do update set email = excluded.email;
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function private.handle_new_user();
create trigger on_auth_user_email after update of email on auth.users
  for each row when (old.email is distinct from new.email) execute function private.handle_new_user();

-- ───────────── Autoria e validação de pessoas ─────────────
create function private.stamp() returns trigger
language plpgsql security definer set search_path = '' as $$
declare j jsonb; k text; v uuid;
begin
  if tg_op = 'INSERT' then
    new.created_at := now();
    new.created_by := auth.uid();
  else
    if new.couple_id is distinct from old.couple_id or new.id is distinct from old.id then
      raise exception 'O registro não pode mudar de casal' using errcode = '42501';
    end if;
    new.created_at := old.created_at;
    -- quando a conta do autor é apagada, a chave estrangeira precisa conseguir limpar a coluna
    if new.created_by is not null then new.created_by := old.created_by; end if;
  end if;
  new.updated_at := now();
  if auth.uid() is not null then new.updated_by := auth.uid(); end if;

  j := to_jsonb(new);
  foreach k in array array['responsible_id','member_id','assignee_id','owner_id'] loop
    v := (j->>k)::uuid;
    if v is not null and not exists (
      select 1 from public.couple_members where couple_id = new.couple_id and user_id = v) then
      raise exception 'A pessoa indicada não faz parte do casal' using errcode = '23514';
    end if;
  end loop;
  return new;
end $$;

-- ───────────── Histórico ─────────────
-- As inserções em activity_logs também são o sinal do tempo real: o app recarrega a tabela citada.
create function private.log_activity() returns trigger
language plpgsql security definer set search_path = '' as $$
declare
  o jsonb; n jsonb; d jsonb; diff jsonb; cid uuid; act text := lower(tg_op); lbl text;
begin
  if tg_op <> 'INSERT' then o := to_jsonb(old); end if;
  if tg_op <> 'DELETE' then n := to_jsonb(new); end if;
  d := coalesce(n, o);
  cid := case when tg_table_name = 'couples' then (d->>'id')::uuid else (d->>'couple_id')::uuid end;
  if not exists (select 1 from public.couples where id = cid) then return null; end if;

  if tg_table_name = 'memories' and (coalesce(o->>'visibility','private') = 'private') and d->>'visibility' = 'private' then
    return null;                                     -- registro privado não deixa rastro
  end if;

  lbl := coalesce(d->>'title', d->>'name', d->>'vendor_name', d->>'description', d->>'activity', d->>'item', d->>'caption', d->>'reason');

  if tg_op = 'UPDATE' then
    select jsonb_object_agg(e.key, jsonb_build_object('de', o->e.key, 'para', e.value)) into diff
    from jsonb_each(n) e
    where e.value is distinct from o->e.key
      and e.key not in ('updated_at','updated_by','created_at','created_by');
    if diff is null then return null; end if;
    if tg_table_name = 'memories' and o->>'visibility' is distinct from n->>'visibility' then
      diff := null;                                  -- não expõe o que era ou passou a ser privado
      if n->>'visibility' = 'private' then act := 'delete'; lbl := 'Lembrança tornada privada';
      else act := 'insert'; end if;
    end if;
  elsif tg_op = 'DELETE' then
    diff := jsonb_strip_nulls(o - array['updated_at','updated_by','created_at','created_by','couple_id','token']);
  end if;

  insert into public.activity_logs (couple_id, actor_id, actor_name, action, entity, entity_id, label, changes)
  values (cid, auth.uid(), (select u.name from public.users u where u.id = auth.uid()),
          act, tg_table_name, (d->>'id')::uuid, left(lbl, 200), diff);
  return null;
end $$;

create function private.log_member() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'UPDATE' and new.monthly_target is not distinct from old.monthly_target then return null; end if;
  insert into public.activity_logs (couple_id, actor_id, actor_name, action, entity, entity_id, label, changes)
  select new.couple_id, auth.uid(), a.name, lower(tg_op), 'couple_members', new.user_id, u.name,
    case when tg_op = 'UPDATE' then jsonb_build_object('monthly_target', jsonb_build_object('de', old.monthly_target, 'para', new.monthly_target)) end
  from public.users u left join public.users a on a.id = auth.uid() where u.id = new.user_id;
  return null;
end $$;
create trigger log after insert or update on public.couple_members for each row execute function private.log_member();

create function private.touch_couple() returns trigger language plpgsql set search_path = ''
as $$ begin new.updated_at := now(); return new; end $$;
create trigger touch before update on public.couples for each row execute function private.touch_couple();
create trigger log after insert or update on public.couples for each row execute function private.log_activity();

-- ───────────── RLS em todas as tabelas de conteúdo ─────────────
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
    execute format('alter table public.%I alter column couple_id set default private.my_couple_id()', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    if t not in ('memories','inspiration_comments') then
      execute format('create policy casal on public.%I for all to authenticated
        using (couple_id = (select private.my_couple_id()))
        with check (couple_id = (select private.my_couple_id()))', t);
    end if;
    execute format('create trigger a_stamp before insert or update on public.%I for each row execute function private.stamp()', t);
    execute format('create trigger z_log after insert or update or delete on public.%I for each row execute function private.log_activity()', t);
  end loop;
end $$;

create policy ler on public.memories for select to authenticated
  using (couple_id = (select private.my_couple_id()) and (visibility = 'shared' or created_by = (select auth.uid())));
create policy criar on public.memories for insert to authenticated
  with check (couple_id = (select private.my_couple_id()) and created_by = (select auth.uid()));
-- só quem escreveu pode tornar privada
create policy editar on public.memories for update to authenticated
  using (couple_id = (select private.my_couple_id()) and (visibility = 'shared' or created_by = (select auth.uid())))
  with check (couple_id = (select private.my_couple_id()) and (visibility = 'shared' or created_by = (select auth.uid())));
create policy apagar on public.memories for delete to authenticated
  using (couple_id = (select private.my_couple_id()) and (visibility = 'shared' or created_by = (select auth.uid())));

create policy ler on public.inspiration_comments for select to authenticated
  using (couple_id = (select private.my_couple_id()));
create policy criar on public.inspiration_comments for insert to authenticated
  with check (couple_id = (select private.my_couple_id()));
create policy editar on public.inspiration_comments for update to authenticated
  using (couple_id = (select private.my_couple_id()) and created_by = (select auth.uid()))
  with check (couple_id = (select private.my_couple_id()));
create policy apagar on public.inspiration_comments for delete to authenticated
  using (couple_id = (select private.my_couple_id()) and created_by = (select auth.uid()));

-- Tabelas de identidade: escrita restrita por coluna; criação só pelas funções abaixo.
do $$ declare t text; begin
  foreach t in array array['users','couples','couple_members','couple_invites','notifications','activity_logs'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;

grant update (name, avatar_path) on public.users to authenticated;
grant update (name, engagement_date, honeymoon_destination, initial_budget, savings_goal, monthly_savings_target,
  annual_savings_target, honeymoon_budget, home_budget, onboarding_step, onboarding_done) on public.couples to authenticated;
grant update (monthly_target, dashboard_config, notification_prefs) on public.couple_members to authenticated;
grant delete on public.couple_invites to authenticated;

create policy ler on public.users for select to authenticated using (id = (select auth.uid()) or private.is_mate(id));
create policy editar on public.users for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy ler on public.couples for select to authenticated using (id = (select private.my_couple_id()));
create policy editar on public.couples for update to authenticated
  using (id = (select private.my_couple_id())) with check (id = (select private.my_couple_id()));
create policy ler on public.couple_members for select to authenticated using (couple_id = (select private.my_couple_id()));
create policy editar on public.couple_members for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy ler on public.couple_invites for select to authenticated using (couple_id = (select private.my_couple_id()));
create policy apagar on public.couple_invites for delete to authenticated
  using (couple_id = (select private.my_couple_id()) and accepted_at is null);
create policy ler on public.notifications for select to authenticated using (couple_id = (select private.my_couple_id()));
create policy ler on public.activity_logs for select to authenticated using (couple_id = (select private.my_couple_id()));

-- ───────────── Regras financeiras ─────────────
create function private.contract_paid(p uuid) returns numeric
language sql stable security definer set search_path = ''
as $$ select coalesce(sum(amount),0) from public.financial_transactions where contract_id = p and status = 'paid' $$;

-- Pago/parcialmente pago é sempre consequência dos lançamentos, nunca de digitação.
create function private.contract_status() returns trigger
language plpgsql security definer set search_path = '' as $$
declare paid numeric; total numeric;
begin
  if new.status = 'cancelled' then return new; end if;
  paid := private.contract_paid(new.id);
  total := coalesce(new.contracted_amount, new.negotiated_amount, new.initial_quote);
  if new.status in ('contracted','partially_paid','paid') and total is null then
    raise exception 'Informe o valor contratado' using errcode = '23514';
  end if;
  if paid > 0 then
    new.status := case when paid >= total then 'paid' else 'partially_paid' end;
  elsif new.status in ('partially_paid','paid') then
    new.status := 'contracted';
  end if;
  return new;
end $$;
create trigger b_status before insert or update on public.vendor_contracts
  for each row execute function private.contract_status();

create function private.contract_to_vendor() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.vendor_id is not null and (tg_op = 'INSERT' or new.status is distinct from old.status or new.vendor_id is distinct from old.vendor_id) then
    update public.vendors set status = new.status where id = new.vendor_id and status is distinct from new.status;
  end if;
  return null;
end $$;
create trigger c_vendor after insert or update on public.vendor_contracts
  for each row execute function private.contract_to_vendor();

create function private.planned_stage() returns trigger
language plpgsql security definer set search_path = '' as $$
declare paid numeric; total numeric;
begin
  if new.stage = 'cancelled' then return new; end if;
  select coalesce(sum(amount),0) into paid from public.financial_transactions where planned_expense_id = new.id and status = 'paid';
  total := coalesce(new.contracted_amount, new.negotiated_amount, new.quoted_amount, new.estimated_amount);
  if paid > 0 and (total is null or paid >= total) then new.stage := 'paid';
  elsif new.stage = 'paid' then
    new.stage := case when new.contracted_amount is not null then 'contracted' when new.negotiated_amount is not null then 'negotiated'
                      when new.quoted_amount is not null then 'quoted' else 'estimated' end;
  end if;
  return new;
end $$;
create trigger b_stage before insert or update on public.planned_expenses
  for each row execute function private.planned_stage();

alter table public.financial_transactions add constraint vinculado_e_pago
  check (status = 'paid' or num_nonnulls(contract_id, planned_expense_id, booking_id, home_item_id) = 0);

create function private.check_transaction() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if new.installment_id is not null and not exists (
    select 1 from public.installments where id = new.installment_id and contract_id = new.contract_id) then
    raise exception 'A parcela não pertence a este contrato' using errcode = '23514';
  end if;
  if new.planned_expense_id is not null and exists (
    select 1 from public.planned_expenses where id = new.planned_expense_id and contract_id is not null) then
    raise exception 'Esta despesa está vinculada a um contrato: registre o pagamento no contrato' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger b_check before insert or update on public.financial_transactions
  for each row execute function private.check_transaction();

create function private.sync_transaction() returns trigger
language plpgsql security definer set search_path = '' as $$
declare o public.financial_transactions; n public.financial_transactions;
begin
  if tg_op <> 'INSERT' then o := old; end if;
  if tg_op <> 'DELETE' then n := new; end if;

  if o.installment_id is not null and o.installment_id is distinct from n.installment_id then
    update public.installments set paid_at = null where id = o.installment_id;
  end if;
  if n.installment_id is not null then
    update public.installments set paid_at = n.date where id = n.installment_id and paid_at is distinct from n.date;
  end if;
  -- o "update" vazio faz os gatilhos recalcularem o status
  update public.vendor_contracts set updated_at = now() where id in (o.contract_id, n.contract_id);
  update public.planned_expenses set updated_at = now() where id in (o.planned_expense_id, n.planned_expense_id);

  -- "pago com a reserva" mantém uma retirada correspondente na poupança
  if n.id is not null then
    if n.from_savings and n.status = 'paid' and n.type = 'expense' then
      insert into public.savings_contributions (couple_id, type, amount, date, member_id, reason, transaction_id)
      values (n.couple_id, 'withdrawal', n.amount, n.date, n.responsible_id, 'Pagamento: ' || n.description, n.id)
      on conflict (transaction_id) do update
        set amount = excluded.amount, date = excluded.date, member_id = excluded.member_id, reason = excluded.reason;
    else
      delete from public.savings_contributions where transaction_id = n.id;
    end if;
  end if;
  return null;
end $$;
create trigger c_sync after insert or update or delete on public.financial_transactions
  for each row execute function private.sync_transaction();

create function private.symmetric_pair() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if pg_trigger_depth() > 1 then return null; end if;
  if tg_op = 'UPDATE' and new.pair_id is not distinct from old.pair_id then return null; end if;
  if new.pair_id = new.id then raise exception 'Escolha outra pessoa para o par' using errcode = '23514'; end if;
  update public.wedding_parties set pair_id = null
    where couple_id = new.couple_id and id <> new.id and (pair_id = new.id or pair_id = new.pair_id) and id is distinct from new.pair_id;
  if new.pair_id is not null then
    update public.wedding_parties set pair_id = new.id where id = new.pair_id;
  end if;
  return null;
end $$;
create trigger c_pair after insert or update of pair_id on public.wedding_parties
  for each row execute function private.symmetric_pair();

create function private.task_done() returns trigger language plpgsql set search_path = '' as $$
begin
  new.completed_at := case when new.status <> 'done' then null
    when tg_op = 'UPDATE' and old.status = 'done' then old.completed_at else now() end;
  return new;
end $$;
create trigger b_done before insert or update on public.tasks for each row execute function private.task_done();

-- Entrada + parcelas iguais; os centavos que sobram ficam na última.
create function public.generate_installments(p_contract uuid, p_down numeric, p_down_date date, p_count int, p_first_due date)
returns void language plpgsql set search_path = '' as $$
declare total numeric; rest numeric; each numeric; i int;
begin
  select coalesce(contracted_amount, negotiated_amount, initial_quote) into total
    from public.vendor_contracts where id = p_contract for update;
  if total is null then raise exception 'Informe o valor contratado antes de gerar as parcelas' using errcode = '23514'; end if;
  if exists (select 1 from public.financial_transactions where contract_id = p_contract) then
    raise exception 'Já existem pagamentos neste contrato: ajuste as parcelas uma a uma' using errcode = '23514';
  end if;
  p_down := coalesce(p_down, 0); p_count := coalesce(p_count, 0);
  if p_down < 0 or p_down > total then raise exception 'A entrada não pode ser maior que o total' using errcode = '23514'; end if;
  if p_count < 0 or p_count > 120 then raise exception 'Use de 0 a 120 parcelas' using errcode = '23514'; end if;
  rest := total - p_down;
  if rest > 0 and p_count = 0 then raise exception 'Informe o número de parcelas para o saldo' using errcode = '23514'; end if;
  delete from public.installments where contract_id = p_contract;
  if p_down > 0 then
    insert into public.installments (contract_id, number, amount, due_date) values (p_contract, 0, p_down, p_down_date);
  end if;
  if rest > 0 then
    each := trunc(rest / p_count, 2);
    if each <= 0 then raise exception 'Parcelas demais para este valor' using errcode = '23514'; end if;
    for i in 1..p_count loop
      insert into public.installments (contract_id, number, amount, due_date)
      values (p_contract, i, case when i = p_count then rest - each * (p_count - 1) else each end,
              (p_first_due + make_interval(months => i - 1))::date);
    end loop;
  end if;
end $$;

-- ───────────── Casal e convites ─────────────
create function private.seed_couple(cid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.wedding_profiles (couple_id) values (cid);
  insert into public.budget_categories (couple_id, project, name, sort)
  select cid, 'wedding', n, o from unnest(array[
    'Espaço e salão','Buffet','Cerimônia','Igreja','Celebrante','Assessoria e cerimonial','Fotografia','Filmagem',
    'Decoração','Flores','Vestido','Traje do noivo','Beleza e maquiagem','Convites e papelaria','Bolo e doces',
    'Música, DJ e banda','Iluminação e sonorização','Mobiliário','Bartender','Lembrancinhas','Transporte','Segurança',
    'Hospedagem','Outros serviços']) with ordinality x(n,o)
  union all
  select cid, 'honeymoon', n, o from unnest(array['Passagens','Hospedagem','Alimentação','Transporte','Ingressos','Disney',
    'Seguro','Compras','Despesas adicionais','Emergência']) with ordinality x(n,o)
  union all
  select cid, 'home', n, o from unnest(array['Móveis','Eletrodomésticos','Utensílios','Decoração','Outros']) with ordinality x(n,o)
  union all
  select cid, 'personal', n, o from unnest(array['Alimentação','Transporte','Lazer','Reserva de emergência','Outros']) with ordinality x(n,o);
end $$;

-- Premissas informadas no pedido do casal; tudo editável.
create function private.seed_trip(cid uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare tid uuid;
begin
  insert into public.honeymoon_trips (couple_id, name, destinations, period_note, days, adults, budget_economy, budget_comfort, premises)
  values (cid, 'Portugal e França 2028', 'Portugal e França', 'Segunda quinzena de junho de 2028', 8, 2, 15000, 18000,
    'Sem aluguel de carro. Idiomas: português e inglês. Viagem romântica e turística.') returning id into tid;
  insert into public.honeymoon_itinerary (couple_id, trip_id, day, sort, title, city, optional, notes)
  select cid, tid, * from (values
    (1,1,'Praça do Comércio','Lisboa',false,null), (1,2,'Rua Augusta','Lisboa',false,null),
    (2,1,'Sé de Lisboa','Lisboa',false,null), (2,2,'Alfama','Lisboa',false,null), (2,3,'Miradouro de Santa Luzia','Lisboa',false,null),
    (2,4,'Castelo de São Jorge','Lisboa',false,null), (2,5,'Chiado','Lisboa',false,null),
    (3,1,'Palácio da Pena','Sintra',false,null), (3,2,'Centro histórico de Sintra','Sintra',false,null), (3,3,'Quinta da Regaleira','Sintra',true,null),
    (4,1,'Mosteiro dos Jerónimos','Lisboa',false,null), (4,2,'Pastéis de Belém','Lisboa',false,null),
    (4,3,'Padrão dos Descobrimentos','Lisboa',false,null), (4,4,'Torre de Belém','Lisboa',false,'Por fora'),
    (5,1,'Voo Lisboa → Paris','Lisboa',false,null), (5,2,'Passeio leve','Paris',false,null),
    (6,1,'Trocadéro','Paris',false,null), (6,2,'Torre Eiffel','Paris',false,'Por fora'), (6,3,'Rio Sena','Paris',false,null),
    (6,4,'Champs-Élysées','Paris',false,null), (6,5,'Arco do Triunfo','Paris',false,null),
    (7,1,'Disneyland Paris','Marne-la-Vallée',false,'Prioridade para o Disneyland Park; comparar ingresso de um ou dois parques'),
    (8,1,'Retorno ao Brasil','Paris',false,null)) v(d,s,t,c,o,n);
end $$;

create function public.create_couple(p_name text default '') returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  if private.my_couple_id() is not null then raise exception 'Você já faz parte de um casal' using errcode = '23505'; end if;
  insert into public.couples (name, created_by, honeymoon_destination)
    values (left(coalesce(p_name,''),120), auth.uid(), 'Portugal e França') returning id into cid;
  insert into public.couple_members (couple_id, user_id) values (cid, auth.uid());
  perform private.seed_couple(cid);
  perform private.seed_trip(cid);
  delete from public.activity_logs where couple_id = cid and entity in ('budget_categories','honeymoon_itinerary','wedding_profiles');
  return cid;
end $$;

create function private.max_two() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.couples where id = new.couple_id for update;
  if (select count(*) from public.couple_members where couple_id = new.couple_id) >= 2 then
    raise exception 'Este casal já tem duas pessoas' using errcode = '23514';
  end if;
  return new;
end $$;
create trigger max_two before insert on public.couple_members for each row execute function private.max_two();

-- O convite é um código secreto de uso único: vale para quem o recebeu do parceiro.
-- Não depende do e-mail, que não é verificado no cadastro.
create function public.create_invite() returns uuid
language plpgsql security definer set search_path = '' as $$
declare cid uuid := private.my_couple_id(); tk uuid;
begin
  if cid is null then raise exception 'Crie o espaço do casal primeiro' using errcode = '42501'; end if;
  if (select count(*) from public.couple_members where couple_id = cid) >= 2 then
    raise exception 'Este casal já tem duas pessoas' using errcode = '23514'; end if;
  delete from public.couple_invites where couple_id = cid and accepted_at is null;   -- só um convite válido por vez
  insert into public.couple_invites (couple_id, invited_by) values (cid, auth.uid()) returning token into tk;
  return tk;
end $$;

create function public.invite_info(p_token uuid) returns table (couple_name text, invited_by text)
language sql stable security definer set search_path = '' as $$
  select c.name, u.name from public.couple_invites i join public.couples c on c.id = i.couple_id left join public.users u on u.id = i.invited_by
  where i.token = p_token and i.accepted_at is null and i.expires_at > now() and i.couple_id is distinct from private.my_couple_id()
$$;

create function public.accept_invite(p_token uuid, p_discard_mine boolean default false) returns uuid
language plpgsql security definer set search_path = '' as $$
declare inv public.couple_invites; mine uuid := private.my_couple_id();
begin
  if auth.uid() is null then raise exception 'Entre na sua conta' using errcode = '42501'; end if;
  select * into inv from public.couple_invites where token = p_token for update;
  if inv.id is null then raise exception 'Convite não encontrado' using errcode = '42501'; end if;
  if mine = inv.couple_id then
    if inv.accepted_at is not null then return mine; end if;
    raise exception 'Este convite é para o seu par: abra-o na conta dele' using errcode = '23514';
  end if;
  if inv.accepted_at is not null then raise exception 'Este convite já foi usado' using errcode = '23514'; end if;
  if inv.expires_at < now() then raise exception 'Este convite expirou: peça um novo' using errcode = '23514'; end if;
  if mine is not null then
    if not p_discard_mine then raise exception 'Você já tem um espaço próprio' using errcode = 'P0001', hint = 'has_couple'; end if;
    if (select count(*) from public.couple_members where couple_id = mine) > 1 then
      raise exception 'Você já faz parte de outro casal' using errcode = '23514'; end if;
    delete from public.couples where id = mine;
  end if;
  insert into public.couple_members (couple_id, user_id) values (inv.couple_id, auth.uid());
  update public.couple_invites set accepted_at = now() where id = inv.id;
  return inv.couple_id;
end $$;

-- ───────────── Sessões ─────────────
create function public.my_sessions() returns table (id uuid, created_at timestamptz, last_seen timestamptz, user_agent text, ip text, current boolean)
language sql stable security definer set search_path = '' as $$
  select s.id, s.created_at, coalesce(s.refreshed_at at time zone 'utc', s.updated_at, s.created_at), s.user_agent, host(s.ip),
         s.id::text = coalesce(auth.jwt()->>'session_id','')
  from auth.sessions s where s.user_id = auth.uid() and (s.not_after is null or s.not_after > now()) order by 3 desc
$$;
create function public.revoke_session(p_id uuid) returns void
language sql security definer set search_path = '' as $$
  delete from auth.sessions where id = p_id and user_id = auth.uid()
$$;

-- ───────────── Cronograma compartilhado (link público, só leitura) ─────────────
create function public.shared_schedule(p_token uuid) returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'couple', c.name, 'date', w.wedding_date, 'venue', w.venue, 'address', w.address, 'rain_plan', w.rain_plan,
    'items', coalesce((select jsonb_agg(jsonb_build_object('start', s.start_time, 'end', s.end_time, 'activity', s.activity,
        'responsible', s.responsible, 'location', s.location, 'vendor', v.name, 'notes', s.notes,
        'emergency', case when l.include_contacts then s.emergency_contact end) order by s.after_midnight, s.start_time)
      from public.wedding_schedule s left join public.vendors v on v.id = s.vendor_id where s.couple_id = c.id), '[]'),
    'contacts', case when l.include_contacts then coalesce((select jsonb_agg(jsonb_build_object('name', d.name, 'role', d.role,
        'phone', d.phone, 'emergency', d.emergency) order by d.emergency desc, d.name)
      from public.day_contacts d where d.couple_id = c.id), '[]') end)
  from public.share_links l join public.couples c on c.id = l.couple_id left join public.wedding_profiles w on w.couple_id = c.id
  where l.token = p_token and l.expires_at > now()
$$;

-- ───────────── Avisos ─────────────
create function private.compute_notifications(cid uuid)
returns table (key text, kind text, title text, body text, due_on date, link text)
language sql stable security definer set search_path = '' as $$
  with t as (select private.today() as d)
  select 'inst:'||i.id||':'||i.due_date, case when i.due_date < d then 'overdue' else 'installment' end,
    case when i.due_date < d then 'Parcela vencida: ' else 'Parcela a vencer: ' end || c.vendor_name,
    case when i.number = 0 then 'Entrada' else 'Parcela '||i.number end, i.due_date, '/financeiro?aba=contratos'
  from t, public.installments i join public.vendor_contracts c on c.id = i.contract_id
  where i.couple_id = cid and i.paid_at is null and c.status in ('contracted','partially_paid','paid') and i.due_date <= d + 30
  union all
  select 'tx:'||x.id||':'||x.date, case when x.date < d then 'overdue' else 'payment' end,
    case when x.date < d then 'Conta vencida: ' else 'Conta a pagar: ' end || x.description, null, x.date, '/financeiro?aba=lancamentos'
  from t, public.financial_transactions x where x.couple_id = cid and x.status = 'pending' and x.type = 'expense' and x.date <= d + 30
  union all
  select 'task:'||k.id||':'||k.due_date||case when k.due_date < d then ':late' else '' end, 'task',
    case when k.due_date < d then 'Tarefa atrasada: ' else 'Tarefa próxima: ' end || k.title, null, k.due_date, '/cronograma'
  from t, public.tasks k where k.couple_id = cid and k.status <> 'done' and k.due_date <= d + 30
  union all
  select 'visit:'||v.id||':'||v.visit_date, 'visit', 'Visita: '||n.name, to_char(v.visit_time,'HH24:MI'), v.visit_date, '/fornecedores?aba=visitas'
  from t, public.vendor_visits v join public.vendors n on n.id = v.vendor_id
  where v.couple_id = cid and not v.done and v.visit_date between d and d + 30
  union all
  select 'contract:'||c.id, 'contract', 'Contrato aguardando aprovação: '||c.vendor_name, null, null, '/financeiro?aba=contratos'
  from public.vendor_contracts c where c.couple_id = cid and c.status = 'awaiting_approval'
  union all
  select 'doc:'||o.id||':'||o.expires_on, 'document', case when o.expires_on < d then 'Documento vencido: ' else 'Documento vence em breve: ' end||o.title,
    null, o.expires_on, '/documentos'
  from t, public.documents o where o.couple_id = cid and o.expires_on <= d + 30
  union all
  select 'goal:'||g.id||':'||case when s.v >= g.target_amount then 'ok' else g.deadline::text end, 'goal',
    case when s.v >= g.target_amount then 'Meta alcançada: ' else 'Prazo da meta chegando: ' end||g.name, null,
    case when s.v >= g.target_amount then null else g.deadline end, '/metas'
  from t, public.financial_goals g cross join lateral (
    select g.initial_amount + coalesce(sum(case when type = 'deposit' then amount else -amount end),0) v
    from public.savings_contributions where goal_id = g.id) s
  where g.couple_id = cid and (s.v >= g.target_amount or g.deadline <= d + 30)
  union all
  select 'wedding:'||w.wedding_date||':'||m, 'date', case when m = 0 then 'Hoje é o grande dia' else 'Faltam menos de '||m||' dias para o casamento' end,
    null, w.wedding_date, '/dia'
  from t, public.wedding_profiles w cross join lateral (
    select min(x) m from unnest(array[0,7,30,90,180,365]) x where x >= w.wedding_date - d) q
  where w.couple_id = cid and w.wedding_date >= d and m is not null
  union all
  select 'book:'||b.id||':'||b.starts_on, 'booking', 'Reserva próxima: '||b.title, b.provider, b.starts_on, '/lua-de-mel?aba=reservas'
  from t, public.honeymoon_bookings b where b.couple_id = cid and b.stage = 'booked' and b.starts_on between d and d + 30
  union all
  select 'bookc:'||b.id||':'||b.cancel_until, 'booking', 'Prazo para cancelar sem custo: '||b.title, b.provider, b.cancel_until, '/lua-de-mel?aba=reservas'
  from t, public.honeymoon_bookings b where b.couple_id = cid and b.stage = 'booked' and b.cancel_until between d and d + 30
  union all
  select 'deliv:'||h.id||':'||h.delivery_on, 'date', 'Entrega prevista: '||h.name, h.store, h.delivery_on, '/casa'
  from t, public.home_items h where h.couple_id = cid and h.status = 'bought' and h.delivery_on between d and d + 30
$$;

create function private.refresh_notifications(cid uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  perform pg_advisory_xact_lock(hashtext('avisos'), hashtext(cid::text));
  insert into public.notifications (couple_id, key, kind, title, body, due_on, link)
  select cid, n.key, n.kind, n.title, n.body, n.due_on, n.link from private.compute_notifications(cid) n
  on conflict (couple_id, key) do update set kind = excluded.kind, title = excluded.title, body = excluded.body,
    due_on = excluded.due_on, link = excluded.link;
  delete from public.notifications x where x.couple_id = cid
    and not exists (select 1 from private.compute_notifications(cid) n where n.key = x.key);
end $$;

create function public.refresh_my_notifications() returns void
language plpgsql security definer set search_path = '' as $$
begin if private.my_couple_id() is not null then perform private.refresh_notifications(private.my_couple_id()); end if; end $$;

create function public.refresh_all_notifications() returns void
language plpgsql security definer set search_path = '' as $$
declare c uuid; begin for c in select id from public.couples loop perform private.refresh_notifications(c); end loop; end $$;

create function public.mark_notifications(p_ids uuid[], p_read boolean default true) returns void
language sql security definer set search_path = '' as $$
  update public.notifications set read_by = case when p_read then array_append(array_remove(read_by, auth.uid()), auth.uid())
    else array_remove(read_by, auth.uid()) end
  where id = any(p_ids) and couple_id = private.my_couple_id()
$$;

-- ───────────── Permissões das funções ─────────────
revoke execute on all functions in schema private from public, anon;
grant execute on function private.my_couple_id(), private.is_mate(uuid), private.today() to authenticated;
do $$ declare f regprocedure; begin
  for f in select p.oid::regprocedure from pg_proc p where p.pronamespace = 'public'::regnamespace
    and p.proname in ('generate_installments','create_couple','create_invite','invite_info','accept_invite','my_sessions','revoke_session',
      'shared_schedule','refresh_my_notifications','refresh_all_notifications','mark_notifications')
  loop
    execute format('revoke execute on function %s from public, anon, authenticated', f);
    if f::text not like '%refresh_all%' then execute format('grant execute on function %s to authenticated', f); end if;
    execute format('grant execute on function %s to service_role', f);
  end loop;
end $$;
grant execute on function public.shared_schedule(uuid) to anon;

-- ───────────── Arquivos ─────────────
-- Caminhos: <casal>/<pasta>/<arquivo>  ou  <casal>/privado/<pessoa>/<arquivo>
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('casal', 'casal', false, 26214400, array['image/jpeg','image/png','image/webp','image/gif','image/heic','image/heif','application/pdf',
  'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet','text/plain','text/csv'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "arquivos do casal" on storage.objects for all to authenticated
using (bucket_id = 'casal' and (storage.foldername(name))[1] = (select private.my_couple_id())::text
  and ((storage.foldername(name))[2] is distinct from 'privado' or (storage.foldername(name))[3] = (select auth.uid())::text))
with check (bucket_id = 'casal' and (storage.foldername(name))[1] = (select private.my_couple_id())::text
  and ((storage.foldername(name))[2] is distinct from 'privado' or (storage.foldername(name))[3] = (select auth.uid())::text));

-- ───────────── Tempo real ─────────────
alter publication supabase_realtime add table public.activity_logs, public.notifications;
