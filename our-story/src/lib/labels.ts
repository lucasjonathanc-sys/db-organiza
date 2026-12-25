export type Opt = readonly [value: string, label: string];
export const PROJECT: Opt[] = [["wedding", "Casamento"], ["honeymoon", "Lua de mel"], ["home", "Casa"], ["personal", "Dia a dia"]];
export const RSVP: Opt[] = [["not_invited", "Não convidado"], ["pending", "Convite pendente"], ["sent", "Convite enviado"], ["confirmed", "Confirmado"], ["declined", "Recusado"], ["awaiting", "Aguardando resposta"]];
export const PARTY_ROLE: Opt[] = [["groomsman", "Padrinho"], ["bridesmaid", "Madrinha"], ["parent", "Pai ou mãe"], ["flower_girl", "Dama"], ["page_boy", "Pajem"], ["other", "Outra função"]];
export const INVITE: Opt[] = [["not_invited", "Não convidado"], ["pending", "Convite pendente"], ["sent", "Convite entregue"]];
export const CONFIRM: Opt[] = [["awaiting", "Aguardando"], ["confirmed", "Confirmado"], ["declined", "Recusou"]];
export const DEAL: Opt[] = [["researching", "Pesquisando"], ["negotiating", "Em negociação"], ["awaiting_approval", "Aguardando aprovação"], ["contracted", "Contratado"], ["partially_paid", "Parcialmente pago"], ["paid", "Totalmente pago"], ["cancelled", "Cancelado"]];
export const STAGE: Opt[] = [["estimated", "Estimado"], ["quoted", "Orçado"], ["negotiated", "Negociado"], ["contracted", "Contratado"], ["paid", "Pago"], ["cancelled", "Cancelado"]];
export const PRIORITY: Opt[] = [["high", "Alta"], ["medium", "Média"], ["low", "Baixa"]];
export const TASK: Opt[] = [["todo", "Não iniciado"], ["doing", "Em andamento"], ["waiting", "Aguardando terceiros"], ["done", "Concluído"]];
export const TASK_ALL: Opt[] = [...TASK, ["late", "Atrasado"]];
export const INSPIRATION: Opt[] = [["decoration", "Decoração"], ["dress", "Vestido"], ["suit", "Traje"], ["invites", "Convites"], ["cake", "Bolo"], ["flowers", "Flores"], ["ceremony", "Cerimônia"], ["photo", "Fotografia"], ["venues", "Espaços"], ["honeymoon", "Lua de mel"], ["home", "Casa"]];
export const DOC: Opt[] = [["contract", "Contrato"], ["quote", "Orçamento"], ["proof", "Comprovante"], ["receipt", "Recibo"], ["civil", "Documentação civil"], ["ceremony", "Documento da cerimônia"], ["reservation", "Reserva"], ["ticket", "Passagem"], ["lodging", "Hospedagem"], ["insurance", "Seguro"], ["other", "Outro"]];
export const BOOKING: Opt[] = [["flight", "Voo"], ["lodging", "Hospedagem"], ["transport", "Transporte público"], ["ticket", "Ingresso"], ["tour", "Passeio"], ["restaurant", "Restaurante"], ["insurance", "Seguro"], ["other", "Outro"]];
export const BOOKING_STAGE: Opt[] = [["researching", "Pesquisando"], ["booked", "Reservado"], ["cancelled", "Cancelado"]];
export const ROOM: Opt[] = [["living_room", "Sala"], ["kitchen", "Cozinha"], ["bedroom", "Quarto"], ["bathroom", "Banheiro"], ["laundry", "Lavanderia"], ["office", "Escritório"], ["other", "Outros"]];
export const HOME_KIND: Opt[] = [["furniture", "Móvel"], ["appliance", "Eletrodoméstico"], ["utensil", "Utensílio"], ["decor", "Decoração"], ["other", "Outro"]];
export const HOME_STATUS: Opt[] = [["wanted", "Desejado"], ["quoting", "Orçando"], ["bought", "Comprado"], ["delivered", "Entregue"], ["cancelled", "Desistimos"]];
export const GOAL: Opt[] = [["wedding", "Casamento"], ["honeymoon", "Lua de mel"], ["home", "Montagem da casa"], ["furniture", "Móveis"], ["appliances", "Eletrodomésticos"], ["emergency", "Reserva de emergência"], ["other", "Outro objetivo"]];
export const MEMORY: Opt[] = [["moment", "Momento especial"], ["date", "Data importante"], ["trip", "Viagem"], ["engagement", "Noivado"], ["preparation", "Preparativos"], ["message", "Mensagem"], ["achievement", "Conquista"], ["diary", "Diário"]];
export const PAYMENT: Opt[] = ["Pix", "Cartão de crédito", "Cartão de débito", "Boleto", "Transferência", "Dinheiro", "Outro"].map(x => [x, x]);
export const RECURRENCE: Opt[] = [["none", "Não se repete"], ["monthly", "Todo mês"], ["yearly", "Todo ano"]];
export const CEREMONY: Opt[] = ["Religiosa", "Civil", "Religiosa e civil", "Simbólica", "Outra"].map(x => [x, x]);
export const CITIES = ["Santos", "São Vicente", "Guarujá", "Praia Grande", "Cubatão", "Bertioga", "Mongaguá", "Itanhaém"];
export const CURRENCY: Opt[] = [["BRL", "Real (BRL)"], ["EUR", "Euro (EUR)"], ["USD", "Dólar (USD)"], ["GBP", "Libra (GBP)"]];
export const GIFT_LIST: Opt[] = [["shower", "Chá de panela"], ["wedding", "Casamento"]];
export const NOTICE: Opt[] = [["payment", "Pagamentos"], ["overdue", "Contas vencidas"], ["installment", "Parcelas"], ["task", "Tarefas"], ["visit", "Visitas"], ["contract", "Contratos pendentes"], ["document", "Documentos"], ["goal", "Metas financeiras"], ["date", "Datas importantes"], ["booking", "Reservas"], ["gift", "Presentes"]];
export const ENTITY: Record<string, string> = {
  couples: "Perfil do casal", couple_members: "Casal", wedding_profiles: "Perfil do casamento", budget_categories: "Categoria", guest_groups: "Grupo de convidados",
  guests: "Convidado", wedding_parties: "Padrinhos", vendors: "Fornecedor", vendor_quotes: "Orçamento", vendor_contracts: "Contrato", installments: "Parcela",
  vendor_visits: "Visita", planned_expenses: "Despesa futura", financial_goals: "Meta", honeymoon_trips: "Viagem", honeymoon_itinerary: "Roteiro",
  honeymoon_bookings: "Reserva", honeymoon_prices: "Preço pesquisado", home_items: "Item da casa", home_item_quotes: "Orçamento da casa",
  financial_transactions: "Lançamento", savings_contributions: "Reserva conjunta", tasks: "Tarefa", checklist_items: "Checklist", inspiration_images: "Inspiração",
  inspiration_comments: "Comentário", wedding_schedule: "Cronograma do dia", day_contacts: "Contato do dia", share_links: "Link compartilhado", gift_lists: "Lista de presentes", gifts: "Presente", gift_offers: "Preço de presente", gift_reservations: "Presente escolhido", memories: "Lembrança", documents: "Documento",
};
export const label = (o: Opt[], v: string | null | undefined) => o.find(x => x[0] === v)?.[1] ?? v ?? "—";
