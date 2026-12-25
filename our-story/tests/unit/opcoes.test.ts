import { expect, it } from "vitest";
import { estimate, fit, OPTIONS } from "@/lib/options";
const by = (n: string) => OPTIONS.find(o => o.name === n)!;
it("toda opção tem fonte https, nome único e faixa coerente", () => {
  expect(new Set(OPTIONS.map(o => o.id)).size).toBe(OPTIONS.length);
  for (const o of OPTIONS) { expect(new URL(o.url).protocol).toBe("https:"); if (o.to) expect(o.to).toBeGreaterThan(o.price!); if (o.cap) expect(o.cap[1]).toBeGreaterThan(o.cap[0]); }
});
it("calcula por convidado, por convite e pelo serviço inteiro", () => {
  expect(estimate(by("Buffet Mário"), 100)).toBe(14000); expect(estimate(by("Preciosa Conviteria"), 101)).toBe(408); expect(estimate(by("Canuto Films"), null)).toBe(3500);
  expect(estimate(by("Buffet Mário"), null)).toBeNull(); expect(estimate(by("OBar Bartenders"), 100)).toBeNull(); expect(estimate(by("Atmosphera"), 100)).toBeNull();
});
it("compara com o planejado e com a capacidade", () => {
  expect(fit(by("Buffet Mário"), 100, 14000)).toBe("fits"); expect(fit(by("Buffet Mário"), 100, 13999)).toBe("over"); expect(fit(by("Buffet Mário"), 60, 99999)).toBe("size"); expect(fit(by("Canuto Films"), 100, null)).toBe("unknown");
});
