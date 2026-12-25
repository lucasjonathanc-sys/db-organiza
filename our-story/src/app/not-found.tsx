import Link from "next/link";
import { btn } from "@/components/style";
export default function NotFound() { return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="text-5xl">Página não encontrada</h1><p className="mb-6 mt-2 text-suave">Este endereço não existe ou mudou de lugar.</p><Link href="/painel" className={btn()}>Ir para o início</Link></div></main>; }
