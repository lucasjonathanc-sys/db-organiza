import type { Row } from "./db";
import { norm } from "./format";
export type Scene = "casa" | "lisboa" | "sintra" | "voo" | "paris" | "parque" | "volta" | "outro";
export type Art = "mala" | "arco" | "se" | "casas" | "castelo" | "bonde" | "pena" | "vila" | "poco" | "mosteiro" | "pastel" | "padrao" | "torre" | "aviao" | "eiffel" | "barco" | "triunfo" | "magico" | "fonte" | "bandeira";
type Place = { at?: [number, number]; art: Art; do: [string, string, string] };
/** Paradas conhecidas: posição aproximada, para medir a distância, e missões ligadas ao que existe no lugar. */
const PLACES: Record<string, Place> = {
  "praca do comercio": { at: [38.7075, -9.1364], art: "arco", do: ["Achar o rei a cavalo no meio da praça", "Molhar a mão no Tejo, no Cais das Colunas", "Primeira foto dos dois em Portugal"] },
  "rua augusta": { at: [38.7107, -9.1371], art: "arco", do: ["Passar juntos por baixo do arco", "Escolher um desenho da calçada para copiar em casa", "Dividir o primeiro doce da viagem"] },
  "se de lisboa": { at: [38.7098, -9.1326], art: "se", do: ["Esperar o bonde passar em frente e fotografar", "Achar a rosácea", "Fazer um pedido para o primeiro ano"] },
  alfama: { at: [38.7118, -9.13], art: "casas", do: ["Se perder de propósito por dez minutos", "Achar a janela com o varal mais bonito", "Descobrir de onde vem um fado"] },
  "miradouro de santa luzia": { at: [38.7118, -9.1302], art: "casas", do: ["Achar o painel de azulejos da praça antes do terremoto", "Foto com os telhados ao fundo", "Contar quantos barcos há no rio"] },
  "castelo de sao jorge": { at: [38.7139, -9.1335], art: "castelo", do: ["Achar um pavão", "Dar a volta pela muralha", "Apontar lá de cima onde vocês estão dormindo"] },
  chiado: { at: [38.7106, -9.1421], art: "bonde", do: ["Sentar ao lado de Fernando Pessoa", "Comprar um postal e escrever para vocês mesmos", "Tomar um café em pé, no balcão"] },
  "palacio da pena": { at: [38.7876, -9.3906], art: "pena", do: ["Achar o Tritão que guarda a porta", "Escolher a torre em que cada um moraria", "Foto com o amarelo e o vermelho juntos"] },
  "centro historico de sintra": { at: [38.797, -9.3906], art: "vila", do: ["Achar as duas chaminés gigantes", "Provar um travesseiro ou uma queijada", "Achar uma porta para levar na lembrança"] },
  "quinta da regaleira": { at: [38.7963, -9.396], art: "poco", do: ["Descer o poço em espiral de mãos dadas", "Sair pelo túnel sem voltar", "Achar a passagem de pedras sobre a água"] },
  "mosteiro dos jeronimos": { at: [38.6979, -9.2068], art: "mosteiro", do: ["Achar uma corda esculpida na pedra", "Achar o túmulo de Vasco da Gama", "Escolher a coluna mais bonita"] },
  "pasteis de belem": { at: [38.6975, -9.2033], art: "pastel", do: ["Comer um com canela e outro sem", "Votar no melhor doce da viagem até aqui", "Levar uma caixa para mais tarde"] },
  "padrao dos descobrimentos": { at: [38.6936, -9.2057], art: "padrao", do: ["Achar o Brasil no mapa do chão", "Imitar a pose de uma das figuras", "Pisar os dois na rosa dos ventos"] },
  "torre de belem": { at: [38.6916, -9.216], art: "torre", do: ["Procurar o rinoceronte de pedra", "Foto com a torre na palma da mão", "Ver o sol descer no rio"] },
  trocadero: { at: [48.8616, 2.2893], art: "fonte", do: ["Fazer a foto clássica da torre", "Refazer a mesma foto de um jeito bobo", "Primeiro bonjour dito pelos dois"] },
  "torre eiffel": { at: [48.8584, 2.2945], art: "eiffel", do: ["Ver a torre piscar na virada da hora, à noite", "Ficar bem embaixo e olhar para cima", "Repetir os votos em uma frase"] },
  "rio sena": { at: [48.86, 2.32], art: "barco", do: ["Beijo embaixo de uma ponte", "Acenar para um barco e receber resposta", "Escolher a ponte de vocês"] },
  "champs-elysees": { at: [48.8698, 2.3078], art: "bandeira", do: ["Andar um quarteirão falando só francês inventado", "Dividir um macaron", "Escolher a vitrine mais exagerada"] },
  "arco do triunfo": { at: [48.8738, 2.295], art: "triunfo", do: ["Achar a chama acesa", "Contar as avenidas que saem dali", "Usar a passagem subterrânea, nunca a rua"] },
  "disneyland paris": { at: [48.8722, 2.7758], art: "magico", do: ["Foto na frente do castelo", "Um escolhe o brinquedo mais calmo, o outro o mais radical", "Ficar até as luzes da noite"] },
};
const ANY: [string, string, string] = ["Uma foto dos dois", "Provar algo que nunca provaram", "Guardar uma lembrança pequena"];
const FLY: [string, string, string] = ["Trocar de lugar para os dois verem a janela", "Escolher a música da decolagem", "Escrever a melhor cena da viagem até aqui"];
export type Node = { id: string; title: string; sub?: string; day: number; optional: boolean; done: boolean; prep?: { href: string; how: string }; missions: number; todo: [string, string, string] | null; art: Art; at: [number, number] | null; city: string | null; place: string | null; notes: string | null };
export type Region = { key: string; name: string; scene: Scene; nodes: Node[] };

const isFlight = (t: string) => /^(voo|retorno|volta ao)/i.test(t.trim()), isBack = (t: string) => /^(retorno|volta ao)/i.test(t.trim());
const sceneOf = (c: string): Scene => (/lisboa/.test(c) ? "lisboa" : /sintra/.test(c) ? "sintra" : /marne|disney/.test(c) ? "parque" : /paris/.test(c) ? "paris" : "outro");
export function stopNode(x: Row<"honeymoon_itinerary">): Node {
  const p = PLACES[norm(x.title)], fly = isFlight(x.title);
  return { id: x.id, title: x.title, day: x.day, optional: x.optional, done: x.done, missions: x.missions ?? 0, todo: p?.do ?? (fly ? FLY : ANY), art: p?.art ?? (fly ? "aviao" : "bandeira"), at: x.lat != null && x.lng != null ? [x.lat, x.lng] : (p?.at ?? null), city: x.city, place: x.place, notes: x.notes };
}
/** Uma fase por trecho seguido na mesma cidade; voos são fases próprias. */
export function regionsOf(stops: Row<"honeymoon_itinerary">[], prep: Node[]): Region[] {
  const out: Region[] = prep.length ? [{ key: "prep", name: "Antes de embarcar", scene: "casa", nodes: prep }] : [];
  for (const x of [...stops].sort((a, b) => a.day - b.day || a.sort - b.sort || a.created_at.localeCompare(b.created_at))) {
    const fly = isFlight(x.title), name = fly ? (isBack(x.title) ? "De volta para casa" : "No ar") : (x.city ?? "Parada livre"), scene: Scene = fly ? (isBack(x.title) ? "volta" : "voo") : sceneOf(norm(x.city ?? "")), last = out.at(-1);
    if (last && last.name === name && last.key !== "prep") last.nodes.push(stopNode(x)); else out.push({ key: x.id, name, scene, nodes: [stopNode(x)] });
  }
  return out;
}
/** Próximo objetivo: a primeira parada obrigatória em aberto. */
export const nextNode = (rs: Region[]) => { const all = rs.flatMap(r => r.nodes); return all.find(n => !n.done && !n.optional) ?? null; };
export const bits = (n: number) => [0, 1, 2].filter(i => n & (1 << i)).length;
/** 10 por parada, 5 por missão. */
export const score = (rs: Region[]) => rs.flatMap(r => r.nodes).reduce((a, n) => a + (n.done ? 10 : 0) + (n.prep ? 0 : bits(n.missions) * 5), 0);
export const cleared = (r: Region) => r.nodes.filter(n => !n.optional).every(n => n.done) && r.nodes.some(n => n.done);
const RANKS: [number, string][] = [[0, "Sonhadores"], [20, "De malas prontas"], [70, "Turistas curiosos"], [180, "Exploradores"], [330, "Donos do mapa"], [480, "Lendas da lua de mel"]];
export const rank = (s: number) => { const i = RANKS.findLastIndex(r => s >= r[0]); return { name: RANKS[i][1], from: RANKS[i][0], next: RANKS[i + 1] ?? null }; };
