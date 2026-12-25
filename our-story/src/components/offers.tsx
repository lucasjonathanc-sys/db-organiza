import { Tag } from "lucide-react";
import { couponOk, discount, finalPrice, isStale, type Offer } from "@/lib/gifts";
import { brl, fmtDate } from "@/lib/format";
/** Preço, cupom e o que ainda precisa ser conferido. Usado pelo casal e pelos convidados. */
export function OfferPrice({ o, day, now }: { o: Offer; day: string; now: number }) {
  const f = finalPrice(o, day), c = couponOk(o, day), off = discount(o, day), known = c && (o.coupon_percent || o.coupon_amount);
  if (!o.available) return <span className="block text-sm text-suave">Indisponível na última consulta</span>;
  return <span className="block min-w-0">
    <span className="num font-semibold text-marrom">{f == null ? "Preço na loja" : brl(f)}</span>{known && <span className="num ml-1.5 text-[13px] text-suave line-through">{brl(o.price)}</span>}{off >= 5 && <span className="num ml-1.5 text-[13px] font-medium text-ok">{off}% abaixo do preço cheio</span>}
    {c && <span className="mt-0.5 block text-[13px] text-marrom"><Tag className="mr-1 inline size-3.5 text-vinho" />Cupom <b className="select-all">{o.coupon_code}</b>{o.coupon_until && ` até ${fmtDate(o.coupon_until)}`}{!known && ", confira o desconto na loja"}{o.coupon_note && <span className="block text-suave">{o.coupon_note}</span>}</span>}
    {f != null && <span className="block text-[13px] text-suave">Visto em {fmtDate(o.checked_at)}{isStale(o, now) && ", pode ter mudado"}</span>}
  </span>;
}
