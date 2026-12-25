// Opções reais, com a página de origem de cada uma. Nada aqui foi confirmado com o fornecedor:
// o preço é o "a partir de" publicado, lido em buscas na data de CONSULTED. Sem preço publicado, fica null.
export const CONSULTED = "2026-12-25";
/** total: serviço inteiro · pessoa: por convidado · convite: 1 a cada 2 convidados · lembranca: 1 por convidado · noite: diária em euro · solto: a fonte não diz a unidade */
export type Unit = "total" | "pessoa" | "convite" | "lembranca" | "noite" | "solto";
export type Option = { id: string; project: "wedding" | "home" | "honeymoon"; group: string; name: string; city: string; price: number | null; to: number | null; unit: Unit; cap: [number, number] | null; address: string | null; phone: string | null; url: string; source: string; note: string | null; kind?: string; room?: string };
type X = { to?: number; unit?: Unit; cap?: [number, number]; at?: string; tel?: string; note?: string };
const C = "https://www.casamentos.com.br/";
const w = (group: string, name: string, city: string, price: number | null, path: string, x: X = {}): Option => {
  const url = path.startsWith("http") ? path : C + path;
  return { id: "op:" + name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-"), project: "wedding", group, name, city, price, to: x.to ?? null, unit: x.unit ?? "total", cap: x.cap ?? null, address: x.at ?? null, phone: x.tel ?? null, url, source: path.startsWith("http") ? new URL(url).hostname.replace(/^www\./, "") : "Casamentos.com.br", note: x.note ?? null };
};
const M = "https://www.magazineluiza.com.br/";
const h = (group: string, kind: string, room: string, name: string, price: number, path: string, note?: string): Option => ({ ...w(group, name, "Loja on-line", price, path.startsWith("http") ? path : M + path, { note }), project: "home", kind, room, source: path.startsWith("http") ? "Portal 6" : "Magazine Luiza" });
const l = (name: string, city: string, price: number, url: string, at?: string): Option => ({ ...w("Hospedagem", name, city, price, url, { unit: "noite", at }), project: "honeymoon" });
const E = "Espaço e salão", B = "Buffet", P: X = { unit: "pessoa" };

export const OPTIONS: Option[] = [
  w(E, "Brasil - Espaço para Eventos", "Santos", 2000, "salao-casamento/brasil-espaco-para-eventos--e378713", { cap: [80, 200] }),
  w(E, "Espaço Sainte Claire", "Santos", 2400, "salao-casamento/espaco-sainte-claire--e247001", { cap: [1, 160], at: "Av. Dr. Bernardino de Campos, 79, Vila Belmiro", note: "Anúncio antigo: confirmem se o valor ainda vale." }),
  w(E, "Espaço Alta Cabana", "Santos", 3900, "salao-casamento/espaco-alta-cabana--e152509", { cap: [30, 150], at: "Av. Washington Luiz, 53", note: "Bar, lounge, pista de dança e camarim." }),
  w(E, "Centro Espanhol de Santos", "Santos", 4070, "salao-casamento/centro-espanhol-de-santos--e149349", { cap: [100, 500] }),
  w(E, "Docks Eventos", "Santos", 10500, "espaco-casamento/sao-paulo-estado/santos", { to: 18500, cap: [80, 1300] }),
  w(E, "Arena Club", "Santos", 12000, "salao-casamento/arena-club--e215994", { cap: [50, 1800], at: "Av. Pinheiro Machado, 33", note: "O anúncio fala em 300 pessoas sentadas." }),
  w(E, "Villa Armazém", "Santos", 250, "espaco-casamento/sao-paulo-estado/santos", { ...P, cap: [20, 100], note: "Casarão de 1910 no centro. O preço é do cardápio." }),
  w(E, "Casa Guarujá", "Guarujá", 1500, "casa-para-casamento/casa-guaruja--e154875", { cap: [25, 250], at: "Av. Miguel Stefano, 1700" }),
  w(E, "Guaiubas House", "Guarujá", 6000, "casa-para-casamento/guaiubas-house--e423477", { cap: [5, 40], at: "Av. Ariovaldo Reis, 297, Praia do Guaiúba", note: "Tem hospedagem para até 8 pessoas." }),
  w(E, "Grand Hotel Guarujá", "Guarujá", 6500, "hotel-casamento/grand-hotel-guaruja--e154860", { cap: [1, 100] }),
  w(E, "Dk Espaço Prime", "Guarujá", 9000, "salao-casamento/dk-espaco-prime--e318260", { cap: [60, 400], at: "Av. Miguel Stefano, 4544, Enseada", note: "De frente para o mar. O anúncio também cita pacotes a partir de R$ 5.000." }),
  w(E, "Casa 80", "Guarujá", 15000, "casa-para-casamento/casa-80--e357004", { cap: [30, 180], at: "Rua das Seringueiras, 80", note: "Em frente ao mar." }),
  w(E, "Casa Grande Hotel", "Guarujá", 478, "hotel-casamento/casa-grande-hotel--e265384", { ...P, cap: [20, 800], note: "O preço é do cardápio e muda com a temporada." }),
  w(E, "Atmosphera", "Guarujá", null, "salao-casamento/atmosphera--e155652", { cap: [100, 500], at: "Rua Buenos Aires, 784, Centro", note: "A uma quadra da Igreja Matriz." }),
  w(E, "Salão de Festas Porto & Ventos", "Guarujá", null, "salao-casamento/salao-de-festas-porto-&-ventos--e206080", { cap: [50, 400], at: "Rua Antônio da Quinta, 52" }),
  w(E, "Mansão da Ilha", "São Vicente", 5700, "salao-casamento/mansao-da-ilha--e79686", { cap: [1, 200], note: "Outra página do mesmo site mostra R$ 5.124." }),
  w(E, "Espaço Celebrar", "São Vicente", null, "salao-casamento/espaco-celebrar--e319284", { note: "Só o espaço ou completo, com buffet e decoração." }),
  w(E, "Salão Omega", "Praia Grande", 48, "salao-casamento/salao-omega--e149813", { ...P, cap: [70, 200], note: "O preço é do cardápio. Também aluga só o espaço." }),
  w(E, "Recanto Lua Nua", "Bertioga", 5000, "salao-casamento/recanto-lua-nua--e289325", { cap: [20, 200], note: "Ao lado da praia, com cerimônia na areia." }),
  w(E, "Alamanda Festas", "Itanhaém", 1900, "chacara-casamento/alamanda-festas--e261129", { cap: [50, 400], note: "Jardim, pergolado para a cerimônia, piscina e salão coberto." }),
  w(E, "Maximo's Eventos", "Itanhaém", null, "salao-casamento/maximos-eventos--e353364", { cap: [30, 150] }),
  w(B, "Buffet JC Praia Grande", "Praia Grande", 35, "buffet-casamento/buffet-jc-praia-grande--e151150", { ...P, to: 100, cap: [50, 600] }),
  w(B, "Gaúcho Buffet de Carnes", "Santos", 40, "buffet-casamento/gaucho-buffet-de-carnes--e106951", { ...P, note: "Outra página do mesmo site mostra R$ 160. Atende a Baixada." }),
  w(B, "Recanto Buffet", "Praia Grande", 45, "buffet-casamento/recanto-buffet--e154000", { ...P, to: 100, note: "Tem locais em Praia Grande, São Vicente e Mongaguá." }),
  w(B, "Buffet Sampaio", "Santos", 75, "salao-casamento/buffet-sampaio--e107189", { ...P, cap: [80, 220], note: "Tem salão próprio." }),
  w(B, "Denis Eventos e Buffet", "Guarujá", 95, "casa-para-casamento/denis-eventos-e-buffet--e179137", { ...P, to: 150, cap: [50, 400] }),
  w(B, "Buffet Orion", "Santos", 95, "buffet-casamento/buffet-orion--e107481", { ...P, cap: [100, 300], at: "Rua Cel. Joaquim Montenegro, 21, Ponta da Praia" }),
  w(B, "Buffet Mário", "Santos", 140, "salao-casamento/buffet-mario--e70937", { ...P, cap: [100, 250] }),
  w(B, "Buffet Flor de Sal Gastronomia", "Santos", 158, "buffet-casamento/buffet-flor-de-sal-gastronomia--e429763", { ...P, cap: [50, 9999] }),
  w(B, "Buffet Boulevard", "Santos", 160, "buffet-casamento/buffet-boulevard--e149348", { ...P, to: 300, cap: [1, 200], note: "Salão próprio sem custo adicional, segundo o anúncio." }),
  w("Fotografia", "Victor Oliveira Fotografia", "São Vicente", 1800, "fotografo-casamento/victor-oliveira-fotografia--e182547"),
  w("Fotografia", "Fabiano Andrade Fotografia", "Santos", 2188, "fotografo-casamento/fabiano-andrade-fotografia--e151077", { note: "Apareceu na busca por Santos: confirmem a cidade." }),
  w("Fotografia", "Adriano Cardoso", "Santos", 3000, "fotografo-casamento/adriano-cardoso--e114827"),
  w("Fotografia", "Foto Embaré", "Santos", 3500, "fotografo-casamento/foto-embare--e163851", { at: "Centro" }),
  w("Filmagem", "Estudio Gospel Prime", "Guarujá", 1000, "filmagem-casamento/estudio-gospel-prime--e145419"),
  w("Filmagem", "Clay Xavier Vídeo Criativo", "São Vicente", 1200, "filmagem-casamento/clay-xavier-video-criativo--e122712", { to: 5500 }),
  w("Filmagem", "Diego Produções e Eventos", "São Vicente", 1800, "filmagem-casamento/diego-producoes-e-eventos--e307168"),
  w("Filmagem", "Andarilhos Films", "Guarujá", 2000, "filmagem-casamento/andarilhos-films--e232133"),
  w("Filmagem", "Studio A foto e Vídeo", "São Vicente", 2500, "filmagem-casamento/studio-a-foto-e-video--e128379", { to: 3500 }),
  w("Filmagem", "Canuto Films", "Santos", 3500, "filmagem-casamento/canuto-films--e217606"),
  w("Filmagem", "CW Filmes", "Santos", 5900, "filmagem-casamento/cw-filmes--e157571", { to: 17000 }),
  w("Decoração", "Fest Arte Decorações", "Santos", 2400, "decoracao-casamento/fest-arte-decoracoes--e70942", { note: "Trabalhos sob medida. Atende a Baixada." }),
  w("Decoração", "Armazém das Flores", "Santos", 5000, "decoracao-casamento/armazem-das-flores-santos--e115939"),
  w("Decoração", "Vou Casar Decoração", "Santos", 9000, "decoracao-casamento/vou-casar-decoracao--e149878"),
  w("Decoração", "Luiza Dória Ambientação", "Santos", 12000, "decoracao-casamento/luiza-doria-ambientacao-e-decoracao-de-festas--e86927"),
  w("Flores", "Mil Manias", "Santos", null, "https://floriculturamilmanias.com.br/", { at: "R. Dom Duarte Leopoldo e Silva, 11, Marapé", note: "Atende casamentos com antecedência." }),
  w("Flores", "Flor de Lótus", "Santos", null, "https://floriculturaflordelotus.com/", { at: "Rua Joaquim Távora, 525, Marapé" }),
  w("Flores", "Sublime Flores e Presentes", "Santos", null, "https://sublimefloricultura.com.br/", { at: "R. Comendador Martins, 276, Encruzilhada", tel: "(13) 99797-5721" }),
  w("Assessoria e cerimonial", "Lyvia Gregório Assessoria", "Praia Grande", 1100, "cerimonialista/lyvia-gregorio-assessoria-em-eventos--e248283", { to: 5000 }),
  w("Assessoria e cerimonial", "Kelly Cris Assessoria", "Guarujá", 1500, "cerimonialista/kelly-cris-assessoria--e433936", { to: 2200 }),
  w("Assessoria e cerimonial", "Passione Assessoria", "Praia Grande", 1500, "cerimonialista/passione-assessoria--e128109", { to: 6500 }),
  w("Assessoria e cerimonial", "Camila Silva Assessoria", "Praia Grande", 1700, "cerimonialista/camila-silva-assessoria--e331668", { to: 5000 }),
  w("Assessoria e cerimonial", "Juliana Martins Assessoria", "Santos", 3200, "cerimonialista/juliana-martins-assessoria-de-eventos--e135348"),
  w("Assessoria e cerimonial", "Fernanda Ferreira Assessoria", "Santos", 3800, "cerimonialista/fernanda-ferreira-assessoria--e370157"),
  w("Assessoria e cerimonial", "Cris Festas", "Guarujá", 5600, "cerimonialista/cris-festas--e158548"),
  w("Celebrante", "Letícia Martins Celebrante", "Santos", 800, "celebrante/leticia-martins-celebrante--e252837", { note: "Atende em Santos." }),
  w("Celebrante", "Celebrare Casamentos", "Santos", 1300, "celebrante/celebrare-casamentos--e130245", { to: 1900 }),
  w("Música, DJ e banda", "Áthrios Band", "Guarujá", 600, "musica-de-casamento/athrios-band--e113342"),
  w("Música, DJ e banda", "Banda Just Dance", "Santos", 700, "musica-de-casamento/banda-just-dance--e246553"),
  w("Música, DJ e banda", "Banda Fantasy Santos", "Santos", 800, "musica-de-casamento/banda-fantasy-santos--e109441", { at: "Centro" }),
  w("Música, DJ e banda", "Banda The Jhonnes", "Santos", 1000, "musica-de-casamento/banda-the-jhonnes--e148131"),
  w("Música, DJ e banda", "HS Eventos", "São Vicente", 1200, "musica-de-casamento/hs-eventos--e175321", { note: "Outra página do mesmo site mostra R$ 700." }),
  w("Vestido", "Boutique do Aluguel", "Santos", 200, "atelier-noiva/boutique-do-aluguel--e87974", { to: 9500, at: "Av. Washington Luiz, 175", note: "Outra lista traz a R. Pasteur, 102: confirmem o endereço." }),
  w("Vestido", "Santos Maison", "Santos", 250, "atelier-noiva/santos-maison--e119607", { to: 12000, at: "Av. Dr. Bernardino de Campos, 523", note: "Aluguel e compra." }),
  w("Vestido", "M Maison Santos", "Santos", 650, "roupas-para-festa/m-maison-santos--e284539", { to: 8900, at: "Av. Washington Luiz, 374", note: "Venda e aluguel, noiva e festa." }),
  w("Vestido", "Santa Gata", "Santos", 160, "atelier-noiva/santa-gata--e256437", { note: "Anúncio de uns cinco anos: confirmem valor e endereço." }),
  w("Traje do noivo", "Rigor Traje", "Santos", null, "https://br.need.tips/empresa/sao-paulo/santos/roupas-aluguel/rigor-traje/1491979", { at: "Av. Marechal Deodoro, 45, Gonzaga", tel: "(13) 3284-9374" }),
  w("Traje do noivo", "Styllus a Rigor", "São Vicente", null, "https://miasposa.com.br/locacao-e-aluguel-de-trajes-masculinos-para-festas-em-santos-sao-vicente-praia-grande-cubatao-guaruja-mia-sposa/", { at: "R. João Ramalho, 520, Centro", tel: "(13) 3304-7840" }),
  w("Traje do noivo", "LizaBethe Noivas e Noivos", "São Vicente", null, "https://lizabethenoivasenoivos.com.br/", { at: "Rua XV de Novembro, 25, Centro", tel: "(13) 3469-9004", note: "Trajes para noivo, padrinhos e madrinhas." }),
  w("Beleza e maquiagem", "Thais Mendes Beleza de Noiva", "Santos", 1900, "beleza-noivas/thais-mendes-beleza-de-noiva--e180271"),
  w("Convites e papelaria", "Preciosa Conviteria", "Santos", 8, "convites-de-casamento/sao-paulo-estado/santos", { unit: "convite", to: 30 }),
  w("Lembrancinhas", "Ateliê Papel Encantado", "Santos", 5, "convites-de-casamento/atelie-papel-encantado--e181595", { unit: "lembranca", note: "Também faz convites." }),
  w("Bolo e doces", "Cravo Confeitaria & Boulangerie", "Santos", null, "https://www.cravoconfeitaria.com.br/", { at: "Rua Tocantins, 142, Gonzaga", note: "Bolos autorais, bem-casados e doces finos." }),
  w("Bolo e doces", "Doce Requintes", "Santos", 2, "doces-casamento/doce-requintes--e122245", { unit: "solto", at: "Boqueirão", note: "Doces finos para casamento." }),
  w("Bartender", "OBar Bartenders", "Santos", 15, "bebidas-casamento/obar-bartenders--e83195", { unit: "solto", at: "Av. Pedro Lessa, 1446" }),
  w("Bartender", "Divas Bartender", "Santos", 22, "bebidas-casamento/divas-bartender--e179086", { unit: "solto", to: 48, at: "Rua Dr. Carvalho de Mendonça, 426, sala 25" }),
  w("Bartender", "Drinks Bartender", "Santos", 25, "bebidas-casamento/drinks-bartender--e113633", { unit: "solto", to: 65, note: "Atende a Baixada e o litoral. Confirmem a sede." }),

  h("Eletrodomésticos", "appliance", "kitchen", "Geladeira Brastemp BRM44H 375 L", 2699.9, "busca/geladeira+frost+free+375+litros/", "Preço no Pix."),
  h("Eletrodomésticos", "appliance", "kitchen", "Geladeira Consul CRM53MB 455 L", 2799, "https://portal6.com.br/2026/11/26/geladeira-frost-free-na-black-friday-2026-quanto-custam-os-mesmos-modelos-na-havan-no-magalu-e-nas-casas-bahia/", "Preço no Pix no Magalu, na Black Friday de 2026."),
  h("Eletrodomésticos", "appliance", "kitchen", "Geladeira LG GN-B372PFM 375 L", 2824.29, "busca/geladeira+frost+free+375+litros/", "Preço no Pix."),
  h("Eletrodomésticos", "appliance", "kitchen", "Fogão Atlas Mônaco Plus 4 bocas", 599.4, "fogao-4-bocas/eletrodomesticos/s/ed/fg4b/"),
  h("Eletrodomésticos", "appliance", "kitchen", "Fogão Electrolux FE4IG 4 bocas", 1399, "selecao/lu100/?page=6"),
  h("Eletrodomésticos", "appliance", "kitchen", "Cooktop de indução Philco PCT04P", 1399.9, "busca/cooktop+inducao+4+bocas/"),
  h("Eletrodomésticos", "appliance", "laundry", "Lava e seca Midea Storm Wash LSD11X 11 kg", 3399, "busca/lava+seca+11kg/", "Preço no Pix."),
  h("Eletrodomésticos", "appliance", "laundry", "Lava e seca Samsung 11 kg Inverter", 4139.9, "busca/lava+e+seca+samsung+11kg/", "Preço no Pix."),
  h("Móveis", "furniture", "living_room", "Sofá retrátil Livia 3 lugares 1,80 m", 1299.9, "busca/sofa+retratil+3+lugares/"),
  h("Móveis", "furniture", "living_room", "Sofá Cama inBox Compact 1,80 m", 1332, "busca/sofa+retratil+3+lugares/"),
  h("Móveis", "furniture", "bedroom", "Cama box queen Hellen City Pillow Top", 1439, "busca/cama+box+queen+mola+ensacada/"),
  h("Móveis", "furniture", "bedroom", "Cama box queen Inducol molas ensacadas", 1665.56, "busca/cama+box+queen+mola+ensacada/"),
  h("Móveis", "furniture", "kitchen", "Mesa Talita Madesa com 4 cadeiras", 423.19, "busca/conjunto+mesa+jantar+4+cadeiras/"),
  h("Móveis", "furniture", "kitchen", "Mesa Camélia de vidro com 4 cadeiras", 594.99, "busca/conjunto+mesa+jantar+4+cadeiras/"),
  h("Utensílios", "utensil", "kitchen", "Aparelho de jantar Oxford Mendi Marfim 30 peças", 399.9, "busca/aparelho+jantar+30+pecas+oxford/"),
  h("Utensílios", "utensil", "kitchen", "Aparelho de jantar Tramontina Floralis 30 peças", 456.17, "busca/aparelho+de+jantar+30+pecas/", "Preço no Pix."),

  l("My Story Hotel Rossio", "Lisboa", 185, "https://hoteisrecomendados.com/guias/hoteis-3-estrelas-lisboa-precos-avaliacoes/"),
  l("Rossio Plaza Hotel", "Lisboa", 205, "https://hoteisrecomendados.com/guias/hoteis-3-estrelas-lisboa-precos-avaliacoes/"),
  l("Be Poet Baixa Hotel", "Lisboa", 211, "https://hoteisrecomendados.com/guias/hoteis-3-estrelas-lisboa-precos-avaliacoes/"),
  l("Hôtel de France Quartier Latin", "Paris", 73, "https://besthotel.net/fr/hotel/defranceparis", "108 rue Monge"),
  l("Hôtel Quartier Latin", "Paris", 95, "https://hotelcentre.fr/hotel/quartierlatinparis", "9 rue des Écoles"),
  l("Paris Art Hotel Quartier Latin", "Paris", 152, "https://www.hotelaparis.com/hotel-charme-paris/quartier-latin/paris-art-hotel-quartier-latin-by-malone.html", "1 rue des Écoles"),
];

/** Quanto a opção custaria para este casamento, no mínimo. Null quando a fonte não permite calcular. */
export function estimate(o: Option, guests: number | null): number | null {
  if (o.price == null) return null;
  if (o.unit === "total") return o.price;
  if (!guests || o.unit === "noite" || o.unit === "solto") return null;
  return Math.round(o.price * (o.unit === "convite" ? Math.ceil(guests / 2) : guests) * 100) / 100;
}
export type Fit = "fits" | "over" | "size" | "unknown";
export function fit(o: Option, guests: number | null, planned: number | null | undefined): Fit {
  if (guests && o.cap && (guests < o.cap[0] || guests > o.cap[1])) return "size";
  const e = estimate(o, guests);
  return e == null || planned == null ? "unknown" : e <= planned ? "fits" : "over";
}
