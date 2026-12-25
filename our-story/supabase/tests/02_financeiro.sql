insert into t.v values ('ana', t.usuario('ana@teste.dev','Ana'));
select t.como(t.g('ana'));
select public.create_couple('A');
insert into public.vendors(name) values ('Salão'); insert into t.v select 'v', id from public.vendors;
insert into public.vendor_contracts(vendor_id,vendor_name,contracted_amount,status) values (t.g('v'),'Salão',1000,'contracted');
insert into t.v select 'c', id from public.vendor_contracts;
select t.ok((select status from public.vendors)='contracted','fornecedor acompanha o contrato');
select public.generate_installments(t.g('c'), 100, '2027-01-31', 7, '2027-01-31');
select t.ok((select sum(amount) from public.installments)=1000,'entrada + parcelas = total');
select t.ok((select amount from public.installments where number=7)=128.58,'centavos na última');
select t.ok((select due_date from public.installments where number=2)='2027-02-28','vencimento ajustado ao fim do mês');
insert into public.financial_transactions(description,amount,date,contract_id,installment_id,from_savings)
  select 'Entrada',100,'2027-01-30',contract_id,id,true from public.installments where number=0;
select t.ok((select status from public.vendor_contracts)='partially_paid','parcialmente pago');
select t.ok((select status from public.vendors)='partially_paid','fornecedor parcialmente pago');
select t.ok((select paid_at from public.installments where number=0)='2027-01-30','parcela marcada');
select t.ok((select amount from public.savings_contributions where type='withdrawal')=100,'retirada criada na reserva');
select t.falha($$insert into public.financial_transactions(description,amount,date,contract_id,installment_id) select 'dup',100,'2027-01-30',contract_id,id from public.installments where number=0$$,'pagar a mesma parcela duas vezes');
select t.falha(format('select public.generate_installments(%L,0,null,2,''2027-01-01'')',t.g('c')),'regerar parcelas com pagamento');
select t.falha('delete from public.vendor_contracts','apagar contrato com pagamento');
select t.falha($$insert into public.financial_transactions(description,amount,date,status,contract_id) select 'x',1,'2027-01-01','pending',id from public.vendor_contracts$$,'pendente vinculado contaria em dobro');
update public.financial_transactions set amount=1000;
select t.ok((select status from public.vendor_contracts)='paid','totalmente pago');
select t.ok((select amount from public.savings_contributions where type='withdrawal')=1000,'retirada acompanha o valor');
delete from public.financial_transactions;
select t.ok((select status from public.vendor_contracts)='contracted','volta a contratado');
select t.ok((select paid_at from public.installments where number=0) is null,'parcela reaberta');
select t.ok((select count(*) from public.savings_contributions)=0,'retirada desfeita');
delete from public.vendor_contracts;
select t.ok(true,'contrato sem pagamento pode ser apagado');
-- despesa prevista
insert into public.planned_expenses(description,stage,estimated_amount) values ('Flores','paid',300);
select t.ok((select stage from public.planned_expenses)='estimated','não vira paga sem lançamento');
insert into public.financial_transactions(description,amount,date,planned_expense_id) select 'Flores',300,'2027-01-01',id from public.planned_expenses;
select t.ok((select stage from public.planned_expenses)='paid','vira paga com o lançamento');
select t.falha($$insert into public.savings_contributions(type,amount) values ('withdrawal',5)$$,'retirada sem motivo');
-- avisos
insert into public.financial_transactions(description,amount,date,status) values ('Luz',50,private.today()-1,'pending'),('Net',50,private.today()+5,'pending'),('Longe',50,private.today()+90,'pending');
select public.refresh_my_notifications();
select t.ok((select count(*) from public.notifications)=2,'avisos de vencida e a vencer');
select public.mark_notifications(array(select id from public.notifications));
select public.refresh_my_notifications();
select t.ok((select bool_and(cardinality(read_by)=1) from public.notifications),'lido continua lido após atualizar');
update public.financial_transactions set status='paid' where description='Luz';
select public.refresh_my_notifications();
select t.ok((select count(*) from public.notifications)=1,'aviso resolvido some');
-- pares
insert into public.wedding_parties(name) values ('P1'),('P2'),('P3');
update public.wedding_parties set pair_id=(select id from public.wedding_parties where name='P2') where name='P1';
select t.ok((select p.name from public.wedding_parties a join public.wedding_parties p on p.id=a.pair_id where a.name='P2')='P1','par é recíproco');
update public.wedding_parties set pair_id=(select id from public.wedding_parties where name='P2') where name='P3';
select t.ok((select pair_id from public.wedding_parties where name='P1') is null,'par anterior é liberado');
update public.wedding_parties set pair_id=null where name='P3';
select t.ok((select pair_id from public.wedding_parties where name='P2') is null,'desfazer vale para os dois');
-- casal inteiro pode ser removido
reset role; delete from public.financial_transactions where description='x'; delete from public.couples;
select t.ok((select count(*) from public.financial_transactions)=0,'remoção do casal em cascata');
