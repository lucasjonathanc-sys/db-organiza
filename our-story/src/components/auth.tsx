import type { ReactNode } from "react";
import { Brand } from "./brand";
export function AuthShell({ title, sub, top, children }: { title: string; top?: ReactNode; sub?: ReactNode; children: ReactNode }) {
  return (
    <main className="grid min-h-dvh grid-rows-[auto_1fr] lg:grid-rows-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="relative flex flex-col justify-between overflow-hidden bg-vinho p-6 text-branco sm:p-10 lg:p-14">
        <Brand light />
        <svg aria-hidden viewBox="0 0 400 260" className="pointer-events-none absolute -right-24 top-1/2 hidden w-[130%] -translate-y-1/2 text-bege opacity-20 lg:block" fill="none" stroke="currentColor"><circle cx="160" cy="130" r="100" /><circle cx="250" cy="130" r="100" /></svg>
        <p className="relative mt-6 hidden max-w-md font-titulo text-5xl leading-[1.08] lg:block">O casamento, a viagem, a casa. <em className="text-bege">Tudo o que vocês estão construindo.</em></p>
      </div>
      <div className="flex items-start justify-center px-5 py-10 sm:px-10 lg:items-center"><div className="surge w-full max-w-md">{top}<h1 className="text-[2.6rem] font-medium">{title}</h1>{sub && <p className="mt-2 text-suave">{sub}</p>}<div className="mt-7">{children}</div></div></div>
    </main>
  );
}
