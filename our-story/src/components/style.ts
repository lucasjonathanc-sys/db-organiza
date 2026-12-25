// Sem "use client": usado também por páginas do servidor.
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

export type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANT: Record<Variant, string> = {
  primary: "bg-vinho text-branco hover:bg-vinho-escuro",
  secondary: "border border-fio bg-branco text-marrom hover:border-vinho hover:text-vinho",
  ghost: "text-vinho hover:bg-bege-claro",
  danger: "bg-erro text-branco hover:brightness-90",
};
export const btn = (v: Variant = "primary", small = false) =>
  cx("inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors disabled:opacity-55 whitespace-nowrap", small ? "min-h-9 px-3.5 text-sm" : "min-h-11 px-5 text-[15px]", VARIANT[v]);
