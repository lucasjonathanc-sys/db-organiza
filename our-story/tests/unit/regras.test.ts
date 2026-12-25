import { describe, expect, it } from "vitest";
import { addMonths, fmtDate, parseMoney, safeUrl } from "@/lib/format";
import { budgetByCategory, buildSeries, commitments, monthlyAverage, neededPerMonth, savingsBalance, savingsByMonth, totals, type FinanceData } from "@/lib/finance";
import { countPeople, findDuplicates } from "@/lib/guests";
import { suggestTasks } from "@/lib/tasks";
import { NO_WHEN, planDate, whenLabel } from "@/lib/when";

const base = { project: "wedding", category_id: "cat" };
const d = (o: object = {}) => ({ contracts: [], planned: [], bookings: [], homeItems: [], transactions: [], ...o }) as unknown as FinanceData;
const tx = (o: object) => ({ type: "expense", status: "paid", ...base, contract_id: null, planned_expense_id: null, booking_id: null, home_item_id: null, ...o });

describe("dinheiro e datas", () => {
  it("mostra o dia do aparelho, não o do servidor", () => {
    const tz = process.env.TZ; process.env.TZ = "America/Sao_Paulo";
    expect([fmtDate("2028-06-10"), fmtDate("2026-12-25T01:15:00+00:00")]).toEqual(["10/06/2028", "24/12/2026"]);
    process.env.TZ = tz;
  });
  it("lê valores brasileiros", () => {
    expect([parseMoney("1.234,56"), parseMoney("R$ 15.000"), parseMoney("99.90"), parseMoney("0,1"), parseMoney("abc"), parseMoney("")]).toEqual([1234.56, 15000, 99.9, 0.1, null, null]);
  });
  it("ajusta o fim do mês", () => expect([addMonths("2028-01-31", 1), addMonths("2027-01-31", 1), addMonths("2027-12-15", 1), addMonths("2028-01-10", -1)]).toEqual(["2028-02-29", "2027-02-28", "2028-01-15", "2027-12-10"]));
  it("recusa links perigosos", () => { expect(safeUrl("javascript:alert(1)")).toBeNull(); expect(safeUrl("site.com")).toBe("https://site.com/"); });
});

describe("não contar duas vezes", () => {
  const planned = { id: "p", ...base, description: "Foto", stage: "estimated", estimated_amount: 5000, quoted_amount: null, negotiated_amount: null, contracted_amount: null, contract_id: null };
  const contract = { id: "k", ...base, vendor_name: "Foto", status: "contracted", contracted_amount: 4800 };
  it("a despesa muda de etapa e o total acompanha", () => {
    expect(totals(d({ planned: [planned] }))).toMatchObject({ estimated: 5000, pending: 0, forecast: 5000 });
    expect(totals(d({ planned: [{ ...planned, stage: "quoted", quoted_amount: 5200 }] })).forecast).toBe(5200);
    expect(totals(d({ planned: [{ ...planned, stage: "contracted", contracted_amount: 4800 }] }))).toMatchObject({ estimated: 0, pending: 4800, forecast: 4800 });
  });
  it("vinculada ao contrato, só o contrato conta", () => {
    expect(totals(d({ planned: [{ ...planned, contract_id: "k" }], contracts: [contract] })).forecast).toBe(4800);
    expect(totals(d({ planned: [{ ...planned, contract_id: "k" }], contracts: [{ ...contract, status: "negotiating" }] })).forecast).toBe(5000);
    expect(totals(d({ planned: [{ ...planned, contract_id: "k" }], contracts: [{ ...contract, status: "cancelled" }] })).forecast).toBe(5000);
  });
  it("pagar move de pendente para pago sem mudar a previsão", () => {
    const t = totals(d({ contracts: [contract], transactions: [tx({ amount: 1800, contract_id: "k" })] }));
    expect(t).toMatchObject({ paid: 1800, pending: 3000, forecast: 4800 });
  });
  it("opções de reserva em pesquisa não somam", () => {
    const b = { id: "b", category_id: null, title: "Hotel", price_brl: 3000, starts_on: null };
    expect(commitments(d({ bookings: [{ ...b, stage: "researching" }, { ...b, id: "b2", stage: "booked" }] })).map(x => x.id)).toEqual(["b2"]);
  });
  it("aponta estouro do orçamento", () => {
    const [l] = budgetByCategory([{ id: "cat", project: "wedding", name: "Foto", planned_amount: 4000, sort: 1 }] as never, d({ contracts: [contract] }), "wedding");
    expect(l).toMatchObject({ diff: -800, over: true });
  });
  it("soma centavos sem erro", () => expect(totals(d({ transactions: [tx({ amount: 0.1 }), tx({ amount: 0.2 })] })).paid).toBe(0.3));
});

describe("poupança e parcelas", () => {
  const s = (type: string, amount: number, date: string) => ({ type, amount, date, member_id: null, goal_id: null }) as never;
  const xs = [s("deposit", 500, "2027-01-05"), s("deposit", 700, "2027-02-05"), s("withdrawal", 200, "2027-02-20"), s("deposit", 50, "2027-03-01")];
  it("saldo, evolução e média", () => {
    expect(savingsBalance(xs)).toBe(1050);
    expect(savingsByMonth(xs, ["2027-01", "2027-02"]).map(x => x.balance)).toEqual([500, 1000]);
    expect(monthlyAverage(xs, "2027-03")).toBe(500);
    expect(monthlyAverage([], "2027-03")).toBeNull();
  });
  it("quanto falta por mês", () => expect([neededPerMonth(1000, 100, 9), neededPerMonth(100, 200, 3), neededPerMonth(100, 0, 0)]).toEqual([100, 0, 100]));
  it("parcelas fecham o total e recorrência repete", () => {
    const p = buildSeries({ amount: 100, date: "2027-01-31", mode: "installments", count: 3 });
    expect(p.map(x => x.amount)).toEqual([33.33, 33.33, 33.34]); expect(p[1].date).toBe("2027-02-28");
    expect(buildSeries({ amount: 100, date: "2027-01-31", mode: "yearly", count: 2 })[1]).toMatchObject({ amount: 100, date: "2028-01-31" });
  });
});

describe("convidados e tarefas", () => {
  it("separa adultos e crianças", () => expect(countPeople([{ is_child: false, companions: 1, children: 2 }, { is_child: true, companions: 0, children: 0 }])).toEqual({ adults: 2, children: 3, total: 5 }));
  it("acha duplicados", () => {
    const r = findDuplicates([{ id: "1", name: "José  Silva", phone: "(13) 99999-0000", email: null }, { id: "2", name: "jose silva", phone: null, email: null }, { id: "3", name: "Z", phone: "5513999990000", email: null }]);
    expect([...r.keys()].sort()).toEqual(["1", "2", "3"]);
  });
  it("sugestões cabem entre hoje e o casamento, em ordem", () => {
    for (const w of ["2028-06-10", "2027-03-01", "2027-01-20"]) {
      const t = suggestTasks(w, "2026-12-25");
      expect(t.every(x => x.due > "2026-12-25" && x.due <= w)).toBe(true);
      expect(t.map(x => x.due)).toEqual(t.map(x => x.due).toSorted());
    }
  });
});

describe("data aproximada", () => {
  const w = (o: object) => ({ ...NO_WHEN, ...o }), now = "2026-12-25";
  it("escreve só o que se sabe", () => expect([whenLabel(w({})), whenLabel(w({ wedding_year: 2028 })), whenLabel(w({ wedding_year: 2028, wedding_period: 2 })), whenLabel(w({ wedding_year: 2028, wedding_period: 2, wedding_month: 6 })), whenLabel(w({ wedding_date: "2028-06-10", wedding_year: 2028 }))]).toEqual([null, "2028", "entre abril e junho de 2028", "junho de 2028", "10 de junho de 2028"]));
  it("planeja para o começo do período, nunca para o passado", () => expect([planDate(w({}), now), planDate(w({ wedding_year: 2028 }), now), planDate(w({ wedding_year: 2028, wedding_period: 4 }), now), planDate(w({ wedding_year: 2026, wedding_period: 4 }), now)]).toEqual([null, "2028-01-01", "2028-10-01", "2026-12-31"]));
});
