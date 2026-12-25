"use client";
import { Stage } from "@/components/stage";
import { Button } from "@/components/ui";
export default function Err({ reset }: { reset: () => void }) { return <main className="largo"><Stage full p={0} title="Algo saiu do roteiro"><p className="mb-6">Seus dados estão salvos. Tente carregar a página de novo.</p><Button variant="secondary" onClick={reset}>Tentar de novo</Button></Stage></main>; }
