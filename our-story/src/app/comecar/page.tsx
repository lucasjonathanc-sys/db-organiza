import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth";
import { PasteInvite } from "@/components/invite";
import { CreateCouple, Onboarding } from "@/components/onboarding";
import { CoupleProvider } from "@/lib/data";
import { loadCouple } from "@/lib/session";
export const metadata: Metadata = { title: "Começar" };
export default async function Page() {
  const data = await loadCouple();
  if (data?.couple.onboarding_done) redirect("/painel");
  if (data) return <CoupleProvider initial={data}><Onboarding /></CoupleProvider>;
  return <AuthShell title="Vamos começar" sub="Algumas perguntas rápidas sobre vocês dois, e o app já começa com a cara do casamento de vocês. O que ainda não souberem, é só pular."><CreateCouple /><PasteInvite /></AuthShell>;
}
