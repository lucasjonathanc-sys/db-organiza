import { authed, bad } from "@/lib/server/api";
import { getJson, ServiceError } from "@/lib/server/places";
export const GET = authed(async req => {
  const de = (new URL(req.url).searchParams.get("de") ?? "").toUpperCase();
  if (!/^[A-Z]{3}$/.test(de) || de === "BRL") return bad("Moeda inválida.");
  const r = await getJson(`${process.env.CAMBIO_URL || "https://api.frankfurter.dev/v1"}/latest?base=${de}&symbols=BRL`, { next: { revalidate: 3600 } } as RequestInit);
  if (typeof r.rates?.BRL !== "number") throw new ServiceError("Cotação indisponível agora.");
  return { rate: r.rates.BRL, date: r.date, source: "Banco Central Europeu (Frankfurter)" };
});
