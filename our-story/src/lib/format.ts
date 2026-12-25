export const brl = (v: number | null | undefined, casas = 2) =>
  v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: casas, maximumFractionDigits: casas });
export const money = (v: number | null | undefined, currency = "BRL") =>
  v == null ? "—" : v.toLocaleString("pt-BR", { style: "currency", currency });
export const brlShort = (v: number) =>
  Math.abs(v) >= 10000 ? `R$ ${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : brl(v, 0);

/** Aceita "1.234,56", "1234,56", "1234.56" e "R$ 1.234". Devolve null se não for um valor. */
export function parseMoney(s: string): number | null {
  let t = s.replace(/[R$\s\u00a0]/g, "");
  if (!t) return null;
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
  if (!/^-?\d+(\.\d+)?$/.test(t)) return null;
  return Math.round(Number(t) * 100) / 100;
}
export const moneyInput = (v: number | null | undefined) =>
  v == null ? "" : v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Datas são sempre "AAAA-MM-DD" locais: nada de new Date("2028-06-15"), que vira o dia anterior no Brasil.
export const toISO = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const today = () => toISO(new Date());
/** Data pura vira dia local; instante com hora é convertido para o fuso do aparelho. */
export const parseDate = (s: string) => { if (s.length > 10) return new Date(s); const [y, m, d] = s.slice(0, 10).split("-").map(Number); return new Date(y, m - 1, d); };
export const addDays = (s: string, n: number) => { const d = parseDate(s); d.setDate(d.getDate() + n); return toISO(d); };
export function addMonths(s: string, n: number) {
  const d = parseDate(s), day = d.getDate();
  const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate();
  return toISO(new Date(d.getFullYear(), d.getMonth() + n, Math.min(day, last)));
}
export const daysBetween = (a: string, b: string) => Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86400000);
export const monthsBetween = (a: string, b: string) => {
  const x = parseDate(a), y = parseDate(b);
  return (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth();
};
export const fmtDate = (s: string | null | undefined, o: Intl.DateTimeFormatOptions = { day: "2-digit", month: "2-digit", year: "numeric" }) =>
  s ? parseDate(s).toLocaleDateString("pt-BR", o) : "—";
export const fmtLong = (s: string) => fmtDate(s, { day: "numeric", month: "long", year: "numeric" });
export const fmtMonth = (s: string) => fmtDate(s + "-01", { month: "short", year: "2-digit" }).replace(". de ", "/").replace(" de ", "/");
export const fmtTime = (s: string | null | undefined) => (s ? s.slice(0, 5) : "");
export const fmtDateTime = (s: string) => new Date(s).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", year: "2-digit", hour: "2-digit", minute: "2-digit" });
export const relDays = (s: string) => {
  const n = daysBetween(today(), s);
  return n === 0 ? "hoje" : n === 1 ? "amanhã" : n === -1 ? "ontem" : n > 0 ? `em ${n} dias` : `há ${-n} dias`;
};
export const norm = (s: string | null | undefined) => (s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
export const digits = (s: string | null | undefined) => (s ?? "").replace(/\D/g, "");
export const waLink = (phone: string) => { const d = digits(phone); return `https://wa.me/${d.length <= 11 ? "55" + d : d}`; };
/** Só http(s): um link salvo nunca pode virar javascript:. */
export const safeUrl = (s: string | null | undefined) => {
  if (!s) return null;
  try { const u = new URL(/^[a-z][a-z0-9+.-]*:/i.test(s) ? s : `https://${s}`); return /^https?:$/.test(u.protocol) ? u.href : null; } catch { return null; }
};
export const igLink = (s: string) => (s.includes("/") ? safeUrl(s) : `https://instagram.com/${s.replace(/^@/, "")}`);
