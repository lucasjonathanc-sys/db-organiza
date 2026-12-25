import type { ReactNode } from "react";
import { Brand } from "./brand";
import { Knot } from "./knot";
import { cx } from "./style";
/** Abertura das páginas públicas e de aviso. `full` ocupa a tela inteira. */
export function Stage({ title, children, full, p = 0.9 }: { title: string; children?: ReactNode; full?: boolean; p?: number }) {
  return <header className={cx("palco flex flex-col justify-between", full ? "min-h-dvh" : "min-h-[72svh]")}>
    <div className="dentro relative pt-[max(1.25rem,env(safe-area-inset-top))]"><Brand light /></div>
    <Knot p={p} zoom={1.02} className="min-h-40 w-full flex-1" />
    <div className="dentro pointer-events-none relative pb-8 *:pointer-events-auto"><h1 className={cx("subir max-w-[13ch] [overflow-wrap:anywhere]", title.length > 24 ? "text-[clamp(3rem,13vw,7rem)]" : "text-[clamp(4.2rem,18vw,10rem)]")} style={{ lineHeight: 0.86 }}><span>{title}</span></h1><div className="mt-4 max-w-xl text-bege">{children}</div></div></header>;
}
