import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthShell } from "@/components/auth";
import { PasswordForm } from "@/components/auth-forms";
export const metadata: Metadata = { title: "Nova senha" };
export default function Page() { return <AuthShell title="Nova senha" sub="Escolha uma senha que só você conheça."><Suspense><PasswordForm /></Suspense></AuthShell>; }
