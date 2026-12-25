import type { ReactNode } from "react";
import { Brand } from "./brand";
import { Knot } from "./knot";
import { cx } from "./style";
/** Entrada do app: o nó de um lado, a pergunta em cima dele e o formulário na folha clara. */
export function AuthShell({ title, sub, top, p = 0.85, children, step }: { title: string; top?: ReactNode; sub?: ReactNode; children: ReactNode; p?: number; step?: number }) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] bg-off lg:grid-cols-[minmax(0,1.25fr)_minmax(26rem,1fr)] lg:grid-rows-1">
      <div className={cx("palco flex flex-col justify-between px-[1.125rem] pb-6 pt-[max(1rem,env(safe-area-inset-top))] sm:px-10 lg:sticky lg:top-0 lg:h-dvh lg:p-12", step == null ? "min-h-[58svh]" : "min-h-[52svh]")}>
        <div className="pointer-events-none relative flex min-h-11 items-center justify-between gap-3 *:pointer-events-auto"><Brand light />{top}</div>
        <Knot p={p} from={Math.max(0, p - 0.5)} zoom={1.02} className="-mx-[1.125rem] min-h-40 flex-1 sm:-mx-10 lg:-mx-12" />
        <div key={step} className="pointer-events-none relative"><h1 className={cx("subir max-w-[13ch] [overflow-wrap:anywhere]", title.length > 24 ? "text-[clamp(2.7rem,11.5vw,5.6rem)]" : "text-[clamp(3.6rem,16vw,8.5rem)]")} style={{ lineHeight: 0.9 }}><span>{title}</span></h1>{sub && <p className="mt-3 max-w-md text-bege">{sub}</p>}</div>
      </div>
      <div className="flex justify-center px-[1.125rem] py-8 sm:px-10 lg:items-center lg:py-14"><div key={step} className="surge w-full max-w-md">{children}</div></div>
    </main>
  );
}
