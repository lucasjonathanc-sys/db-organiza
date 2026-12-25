import { describe, expect, it } from "vitest";
import { bestOffer, discount, finalPrice, parsePaste, productRef, storeOf, type Offer } from "@/lib/gifts";
const now = Date.parse("2028-03-10T12:00:00Z"), day = "2028-03-10", ago = (d: number) => new Date(now - d * 864e5).toISOString();
const o = (x: Partial<Offer>): Offer => ({ id: "1", source: "manual", store: "A", title: null, url: "https://a.com", price: 100, list_price: null, lowest_price: null, coupon_code: null, coupon_percent: null, coupon_amount: null, coupon_until: null, coupon_note: null, available: true, checked_at: ago(0), ...x });
describe("melhor preço", () => {
  it("aplica cupom válido e ignora o vencido", () => {
    expect(finalPrice(o({ price: 299.9, coupon_code: "X", coupon_percent: 10 }), day)).toBe(269.91);
    expect(finalPrice(o({ coupon_code: "X", coupon_amount: 15, coupon_until: day }), day)).toBe(85);
    expect(finalPrice(o({ coupon_code: "X", coupon_amount: 15, coupon_until: "2028-03-09" }), day)).toBe(100);
    expect(finalPrice(o({ coupon_code: "X", coupon_amount: 150 }), day)).toBe(0);
    expect(finalPrice(o({ price: null }), day)).toBeNull();
  });
  it("escolhe o mais barato entre os recentes e disponíveis", () => {
    const xs = [o({ id: "caro", price: 120 }), o({ id: "cupom", price: 110, coupon_code: "X", coupon_percent: 20 }), o({ id: "velho", price: 10, checked_at: ago(20) }), o({ id: "fora", price: 5, available: false }), o({ id: "sem", price: null }), o({ id: "auto", source: "shopee", price: 20, checked_at: ago(4) })];
    expect(bestOffer(xs, day, now)?.id).toBe("cupom");
    expect(bestOffer(xs.filter(x => x.id === "velho" || x.id === "sem"), day, now)?.id).toBe("velho");
    expect(bestOffer([o({ available: false })], day, now)).toBeUndefined();
  });
  it("calcula o desconto sobre o preço cheio", () => { expect(discount(o({ price: 75, list_price: 100 }), day)).toBe(25); expect(discount(o({}), day)).toBe(0); });
});
describe("links das lojas", () => {
  it("reconhece a loja e o produto", () => {
    expect(storeOf("https://produto.mercadolivre.com.br/MLB-1")).toBe("Mercado Livre"); expect(storeOf("https://amzn.to/abc")).toBe("Amazon"); expect(storeOf("https://falsamazon.com.br")).toBe("falsamazon.com.br"); expect(storeOf("javascript:alert(1)")).toBeNull();
    expect(productRef("https://www.mercadolivre.com.br/jogo/p/MLB123?x=1")).toEqual({ source: "mercado_livre", external_id: "MLB123" });
    expect(productRef("https://shopee.com.br/Jogo-i.11.22?sp=1")).toEqual({ source: "shopee", external_id: "11:22" }); expect(productRef("https://www.amazon.com.br/dp/B0")).toBeNull();
  });
  it("lê a lista colada", () => {
    expect(parsePaste("- Jogo de panelas https://amzn.to/x\n\n2. Liquidificador\nhttps://shopee.com.br/a-i.1.2\n1 Ferro\nhttps://www.magazineluiza.com.br/jogo-de-copos-6-pecas/p/1/")).toEqual([{ name: "Jogo de panelas", url: "https://amzn.to/x" }, { name: "Liquidificador", url: "https://shopee.com.br/a-i.1.2" }, { name: "1 Ferro", url: "https://www.magazineluiza.com.br/jogo-de-copos-6-pecas/p/1/" }]);
    expect(parsePaste("https://www.magazineluiza.com.br/jogo-de-copos-6-pecas/p/1/")[0].name).toBe("Jogo de copos 6 pecas"); expect(parsePaste("  \n")).toEqual([]);
  });
});
