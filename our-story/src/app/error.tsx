"use client";
import { Button } from "@/components/ui";
export default function Err({ reset }: { reset: () => void }) { return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="text-5xl">Algo saiu do roteiro</h1><p className="mb-6 mt-2 text-suave">Seus dados estão salvos. Tente carregar a página de novo.</p><Button onClick={reset}>Tentar de novo</Button></div></main>; }
