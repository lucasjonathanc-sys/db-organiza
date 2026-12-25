import type { Row } from "./db";
import { addDays, addMonths, daysBetween, today } from "./format";
export const isLate = (t: Pick<Row<"tasks">, "status" | "due_date">, now = today()) => t.status !== "done" && !!t.due_date && t.due_date < now;
export const effStatus = (t: Pick<Row<"tasks">, "status" | "due_date">) => (isLate(t) ? "late" : t.status);

/** [chave, título, categoria, meses antes do casamento] */
export const SUGGESTIONS: [string, string, string | null, number][] = [
  ["orcamento", "Definir o orçamento total e a divisão por categoria", null, 18],
  ["convidados", "Montar a primeira lista de convidados", null, 18],
  ["espaco", "Visitar e escolher o espaço", "Espaço e salão", 15],
  ["assessoria", "Escolher assessoria ou cerimonial", "Assessoria e cerimonial", 15],
  ["igreja", "Reservar a igreja ou o local da cerimônia", "Igreja", 14],
  ["foto", "Contratar fotografia", "Fotografia", 12],
  ["video", "Contratar filmagem", "Filmagem", 12],
  ["buffet", "Fazer degustações e fechar o buffet", "Buffet", 12],
  ["musica", "Contratar música da cerimônia e da festa", "Música, DJ e banda", 11],
  ["decor", "Definir decoração e flores", "Decoração", 10],
  ["padrinhos", "Convidar padrinhos e madrinhas", null, 10],
  ["passaporte", "Conferir a validade dos passaportes para a lua de mel", null, 10],
  ["vestido", "Escolher o vestido", "Vestido", 9],
  ["convites", "Criar o convite e a papelaria", "Convites e papelaria", 8],
  ["passagens", "Comparar e comprar as passagens da lua de mel", null, 7],
  ["traje", "Escolher o traje do noivo", "Traje do noivo", 6],
  ["bolo", "Escolher bolo e doces", "Bolo e doces", 6],
  ["luz", "Fechar iluminação e som", "Iluminação e sonorização", 6],
  ["civil", "Consultar o cartório sobre prazos e documentos do casamento civil", null, 6],
  ["beleza", "Fazer o teste de cabelo e maquiagem", "Beleza e maquiagem", 4],
  ["lembranca", "Encomendar lembrancinhas", "Lembrancinhas", 4],
  ["enviar", "Enviar os convites", "Convites e papelaria", 3],
  ["entrada", "Dar entrada na habilitação no cartório", null, 2],
  ["rsvp", "Confirmar presenças", null, 1],
  ["mapa", "Definir a disposição das mesas", null, 1],
  ["roteiro", "Fechar o cronograma do dia com os fornecedores", null, 1],
  ["prova", "Fazer a última prova das roupas", "Vestido", 1],
  ["malas", "Preparar as malas da lua de mel", null, 0.5],
  ["finais", "Conferir os pagamentos finais", null, 0.5],
];
/** Datas ideais que já passaram são redistribuídas entre hoje e o casamento, na mesma ordem. */
export function suggestTasks(wedding: string, now = today()) {
  const ideal = SUGGESTIONS.map(([key, title, category, m]) => ({ key, title, category, due: m >= 1 ? addMonths(wedding, -m) : addDays(wedding, -Math.round(m * 30)) }));
  const past = ideal.filter(x => x.due <= now).length, left = daysBetween(now, wedding);
  if (left <= 0) return ideal.map(x => ({ ...x, due: wedding, adjusted: true }));
  const firstOk = ideal.find(x => x.due > now)?.due ?? wedding, span = Math.max(1, daysBetween(now, firstOk));
  let i = 0;
  return ideal.map(x => (x.due > now ? { ...x, adjusted: false } : { ...x, due: addDays(now, Math.max(1, Math.round((span * ++i) / (past + 1)))), adjusted: true }));
}
