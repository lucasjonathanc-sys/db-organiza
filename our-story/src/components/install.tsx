"use client";
import { Share, SquarePlus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { IconButton } from "./ui";
export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;
export const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/** Registra o service worker, que só cuida do visual e do aviso de falta de internet. */
export function Worker() { useEffect(() => { if (process.env.NODE_ENV === "production") navigator.serviceWorker?.register("/sw.js").catch(() => {}); }, []); return null; }
/** Passo a passo para pôr o app na Tela de Início do iPhone. */
export function InstallHint({ always }: { always?: boolean }) {
  const [show, setShow] = useState(false);
  useEffect(() => { setShow(!isInstalled() && (always || (isIOS() && localStorage.getItem("instalar") !== "nao"))); }, [always]);
  if (!show) return always ? <p className="text-suave">O app já está instalado neste aparelho.</p> : null;
  return <aside className="nao-imprimir mb-5 flex items-start gap-3 rounded-card bg-bege p-4"><div className="min-w-0 flex-1"><p className="font-titulo text-xl font-semibold text-vinho">Deixe o app na Tela de Início</p>
    <ol className="mt-1 space-y-1 text-sm"><li>1. No Safari, toque em <Share className="inline size-4 align-text-bottom" aria-hidden /> <b>Compartilhar</b>.</li><li>2. Escolha <SquarePlus className="inline size-4 align-text-bottom" aria-hidden /> <b>Adicionar à Tela de Início</b>.</li><li>3. Abra pelo ícone e entre com seu e-mail e senha.</li></ol></div>
    {!always && <IconButton icon={X} label="Dispensar" onClick={() => { localStorage.setItem("instalar", "nao"); setShow(false); }} />}</aside>;
}
