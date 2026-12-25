import Link from "next/link";
import { Stage } from "@/components/stage";
import { btn } from "@/components/style";
export default function NotFound() { return <main><Stage full p={0} title="Página não encontrada"><p className="mb-6">Este endereço não existe ou mudou de lugar.</p><Link href="/painel" className={btn("secondary")}>Ir para o início</Link></Stage></main>; }
