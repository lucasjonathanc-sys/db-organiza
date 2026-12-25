import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth";
import { LoginForm } from "@/components/auth-forms";
export const metadata: Metadata = { title: "Entrar" };
export default function Page() { return <AuthShell title="Entrar" sub="Que bom ver você de novo."><Suspense><LoginForm /></Suspense></AuthShell>; }
