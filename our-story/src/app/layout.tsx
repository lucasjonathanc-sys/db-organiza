import "@fontsource-variable/imbue/standard.css";
import "@fontsource-variable/instrument-sans/wdth.css";
import type { Metadata, Viewport } from "next";
import { Worker } from "@/components/install";
import { Feedback } from "@/components/ui";
import { QueryProvider } from "@/lib/data";
import "./globals.css";
export const metadata: Metadata = { title: { default: "Our Story 2028", template: "%s · Our Story 2028" }, description: "O casamento, as finanças e a vida a dois, em um só lugar.", robots: { index: false, follow: false }, appleWebApp: { capable: true, title: "Our Story", statusBarStyle: "black-translucent" } };
export const viewport: Viewport = { themeColor: "#722F42", width: "device-width", initialScale: 1, viewportFit: "cover" };
export default function Root({ children }: { children: React.ReactNode }) {
  return <html lang="pt-BR"><body><Worker /><QueryProvider><Feedback>{children}</Feedback></QueryProvider></body></html>;
}
