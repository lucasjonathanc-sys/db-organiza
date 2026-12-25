"use client";
import { PageHeader, Tabs, useTab } from "@/components/ui";
import { ContractList } from "@/components/contracts";
import { Budget, Overview, Planned, Reports, Savings, Transactions } from "@/components/finance";
const TABS = [["geral", "Visão geral"], ["poupanca", "Poupança"], ["lancamentos", "Lançamentos"], ["contratos", "Contratos"], ["futuras", "Despesas futuras"], ["orcamento", "Orçamento"], ["relatorios", "Relatórios"]] as const;
export default function Page() {
  const t = useTab<string>("geral");
  return <><PageHeader title="Financeiro" sub="O que está guardado, o que já foi pago e o que ainda vem pela frente." /><Tabs tabs={TABS} label="Seções do financeiro" />
    {t === "poupanca" ? <Savings /> : t === "lancamentos" ? <Transactions /> : t === "contratos" ? <ContractList /> : t === "futuras" ? <Planned /> : t === "orcamento" ? <Budget /> : t === "relatorios" ? <Reports /> : <Overview />}</>;
}
