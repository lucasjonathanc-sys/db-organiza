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
  return <AuthShell title="Vamos começar" sub="Criamos um espaço privado, só de vocês dois. Você pode preencher aos poucos e mudar tudo depois."><CreateCouple /><PasteInvite /></AuthShell>;
}
