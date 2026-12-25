import { describe, expect, it } from "vitest";
import { cleared, nextNode, rank, regionsOf, score, type Node } from "@/lib/journey";
const s = (id: string, day: number, sort: number, title: string, city: string | null, o = {}) => ({ id, day, sort, title, city, optional: false, done: false, missions: 0, created_at: "", lat: null, lng: null, place: null, notes: null, couple_id: "", trip_id: "", start_time: null, ...o }) as never;
const prep = { id: "p", title: "Passagens", day: 0, optional: false, done: true, missions: 0, todo: null, art: "mala", at: null, city: null, place: null, notes: null, prep: { href: "", how: "" } } as Node;
const list = [s("c", 2, 1, "Quinta da Regaleira", "Sintra", { optional: true }), s("a", 1, 1, "Praça do Comércio", "Lisboa", { done: true, missions: 5 }), s("b", 1, 2, "Lugar novo", "Lisboa"), s("d", 3, 1, "Voo Lisboa → Paris", "Lisboa"), s("e", 4, 1, "Alfama", "Lisboa"), s("f", 5, 1, "Retorno ao Brasil", "Paris")];
describe("jornada", () => {
  const r = regionsOf(list, [prep]);
  it("separa fases por cidade e voo, na ordem dos dias", () => expect(r.map(x => x.name)).toEqual(["Antes de embarcar", "Lisboa", "Sintra", "No ar", "Lisboa", "De volta para casa"]));
  it("próximo objetivo pula o opcional e o que já foi feito", () => expect(nextNode(r)?.id).toBe("b"));
  it("pontua paradas e missões", () => { expect(score(r)).toBe(30); expect(rank(30).name).toBe("De malas prontas"); expect(rank(9999).next).toBeNull(); });
  it("fase só fecha com as obrigatórias feitas", () => { expect(cleared(r[0])).toBe(true); expect(cleared(r[1])).toBe(false); expect(cleared(r[2])).toBe(false); });
  it("lugar desconhecido também tem missões, e o conhecido tem posição", () => { expect(r[1].nodes[1].todo).toHaveLength(3); expect(r[1].nodes[0].at?.[0]).toBeCloseTo(38.7, 1); });
});
