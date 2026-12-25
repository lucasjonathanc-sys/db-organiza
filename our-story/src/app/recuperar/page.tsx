import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth";
import { RecoverForm } from "@/components/auth-forms";
export const metadata: Metadata = { title: "Recuperar senha" };
export default function Page() { return <AuthShell title="Recuperar senha" sub="Enviamos um link para você criar outra."><Suspense><RecoverForm /></Suspense></AuthShell>; }
