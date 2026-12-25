// Sem "use client": usado também por páginas do servidor.
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANT: Record<Variant, string> = {
  primary: "bg-vinho text-branco hover:bg-vinho-escuro",
  secondary: "bg-bege text-vinho-escuro hover:bg-fio",
  ghost: "text-vinho hover:bg-bege-claro",
  danger: "bg-erro text-branco hover:brightness-90",
};
export const btn = (v: Variant = "primary", small = false) =>
  cx("inline-flex items-center justify-center gap-2 rounded-md font-semibold transition-colors disabled:opacity-55 whitespace-nowrap", small ? "min-h-10 px-3.5 text-sm" : "min-h-12 px-5 text-base", VARIANT[v]);
