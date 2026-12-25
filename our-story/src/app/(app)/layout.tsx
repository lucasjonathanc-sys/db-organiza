import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Shell } from "@/components/shell";
import { Loading } from "@/components/ui";
import { CoupleProvider } from "@/lib/data";
import { loadCouple } from "@/lib/session";
export default async function Layout({ children }: { children: React.ReactNode }) {
  const data = await loadCouple();
  if (!data || !data.couple.onboarding_done) redirect("/comecar");
  return <CoupleProvider initial={data}><Shell><Suspense fallback={<Loading />}>{children}</Suspense></Shell></CoupleProvider>;
}
