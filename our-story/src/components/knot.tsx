"use client";
import { useEffect, useRef, useState } from "react";
import { knot, type KnotOptions } from "@/lib/knot";
import { cx } from "./style";
/** Nó vivo: aperta conforme `p` e responde ao dedo. Sem WebGL, ou com movimento reduzido, fica parado. */
export function Knot({ p, from = 0, className, ...o }: Omit<KnotOptions, "still"> & { className?: string }) {
  const el = useRef<HTMLCanvasElement>(null), k = useRef<ReturnType<typeof knot>>(null), opts = useRef({ p, from, ...o }), [flat, setFlat] = useState(false);
  useEffect(() => {
    const c = el.current; if (!c) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches, n = knot(c, { ...opts.current, still }); if (!n) { setFlat(true); return; }
    k.current = n; n.size();
    const ro = new ResizeObserver(n.size), io = new IntersectionObserver(([e]) => n.show(e.isIntersecting)); ro.observe(c); io.observe(c);
    if (still) return () => { ro.disconnect(); io.disconnect(); n.end(); };
    const up = () => n.up(); c.addEventListener("pointerdown", n.down); c.addEventListener("pointermove", n.move); c.addEventListener("pointerleave", up); addEventListener("pointerup", up); addEventListener("pointercancel", up);
    return () => { ro.disconnect(); io.disconnect(); c.removeEventListener("pointerdown", n.down); c.removeEventListener("pointermove", n.move); c.removeEventListener("pointerleave", up); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); n.end(); };
  }, []);
  useEffect(() => { opts.current.p = p; k.current?.set(p); }, [p]);
  // a caixa dita o tamanho: sem ela, o desenho empurraria o layout a cada ajuste
  return <div aria-hidden className={cx("relative overflow-clip", className)}>{flat
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src="/no.webp" alt="" className="absolute inset-0 size-full object-cover" /> : <canvas ref={el} className="absolute inset-0 size-full touch-pan-y" />}</div>;
}
