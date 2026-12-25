import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth";
import { SignupForm } from "@/components/auth-forms";
export const metadata: Metadata = { title: "Criar conta" };
export default function Page() { return <AuthShell title="Criar conta" sub="Cada um tem o próprio acesso. O espaço é dos dois."><Suspense><SignupForm /></Suspense></AuthShell>; }
