import caminho from "@/assets/caminho-assessor.jpg";
import encontrar from "@/assets/encontrar-imoveis.jpg";
import analisar from "@/assets/analisar-imovel.jpg";
import calcular from "@/assets/calcular-custos.jpg";
import arrematar from "@/assets/arrematar.jpg";
import clientes from "@/assets/conseguir-clientes.jpg";
import pratique from "@/assets/pratique-imoveis.jpg";
import acessiveis from "@/assets/imoveis-150-mil.jpg";
import venda from "@/assets/venda-direta.jpg";
import financiamento from "@/assets/financiamento.jpg";
import flipping from "@/assets/house-flipping.jpg";
import canal from "@/assets/canal-lanceflix.jpg";
import caixa from "@/assets/leilao-caixa.jpg";
import erros from "@/assets/erros-leilao.jpg";
import mentoria from "@/assets/assessora-leiloes.jpg";
import piloto from "@/assets/episodio-piloto.jpg";

export type CatalogItem = {
  id: string;
  title: string;
  description: string;
  image: string;
  category: "Episódio" | "Temporada" | "Imóveis" | "Canal" | "Mentoria";
  href: string;
  action: string;
  tag?: string;
  progress?: number;
  seasonNumber?: number;
};

export type SeriesEpisode = CatalogItem & {
  category: "Episódio";
  seasonNumber: number;
  chapterNumber: number;
  sourceChapterId: string;
  videoUrl?: string;
};

export type SeriesSeason = CatalogItem & {
  category: "Temporada";
  seasonNumber: number;
  episodes: SeriesEpisode[];
};

export const seriesTitle = "Bastidores do Leilão";
export const seriesPath = "/serie/bastidores-do-leilao";
const propertySearch = "https://larimobi.com/";
const channel = propertySearch;

type ChapterDefinition = [id: string, title: string, description: string];
function season(number: number, title: string, description: string, image: string, chapters: ChapterDefinition[]): SeriesSeason {
  return {
    id: `temporada-${number}`, title, description, image, category: "Temporada", seasonNumber: number,
    href: `${seriesPath}?temporada=${number}`, action: "Ver episódios", tag: `TEMPORADA ${number}`,
    episodes: chapters.map(([id, episodeTitle, episodeDescription], index) => ({
      id, title: episodeTitle, description: episodeDescription,
      image: id === "caminho" ? mentoria : id === "piloto" ? piloto : image,
      category: "Episódio", seasonNumber: number, chapterNumber: index + 1,
      sourceChapterId: `g${String(number).padStart(2, "0")}c${index + 1}`,
      href: `/assistir/${id}`, action: "Ver episódio",
    })),
  };
}

// One source module per season and one source chapter per episode, in original order.
// Existing favorite IDs remain attached to real episodes; no video is marked ready without an asset.
export const journey: SeriesSeason[] = [
  season(1, "Primeiros passos na assessoria", "Os fundamentos da atuação: oportunidades, responsabilidades, contratos, honorários e confiança.", caminho, [
    ["caminho", "De onde vem o desconto?", "Entenda como dívidas, retomadas e a busca por compradores influenciam os preços — sem confundir desconto com compra segura."],
    ["g01c2", "Do perfil do cliente à entrega das chaves", "Conheça o papel de quem orienta o comprador e as diferenças entre assessoria, leiloeiro, advocacia e corretagem."],
    ["g01c3", "Até onde vai a sua atuação", "Reconheça os limites profissionais e os momentos de envolver advogado ou corretor, sem prometer resultados."],
    ["g01c4", "Acordos que protegem os dois lados", "Defina escopo, pagamento, exclusões e cuidados com os dados do cliente em um contrato revisado por advogado."],
    ["g01c5", "O valor da sua orientação", "Compare honorários fixos, percentuais do lance e da economia, com condições claras antes de iniciar o trabalho."],
    ["g01c6", "Confiança construída no dia a dia", "Transparência, sigilo e uma rotina consistente ajudam a manter o cliente informado antes e depois de cada decisão."],
  ]),
  season(2, "No radar das oportunidades", "Da origem da oferta à seleção de imóveis: modalidades, fontes de pesquisa e leitura dos anúncios.", encontrar, [
    ["encontrar", "Da dívida ao anúncio", "Acompanhe os caminhos que levam uma propriedade ao leilão e por que sua origem muda os cuidados da compra."],
    ["g02c2", "Dois caminhos, cuidados diferentes", "Compare leilões judiciais e extrajudiciais para identificar quais regras e verificações se aplicam."],
    ["g02c3", "As portas de entrada na Caixa", "Diferencie as modalidades de venda da Caixa e o que observar em cada oportunidade."],
    ["g02c4", "Seu mapa de fontes confiáveis", "Organize os locais de pesquisa e uma frequência de consulta para acompanhar ofertas sem depender de uma única fonte."],
    ["g02c5", "O que o anúncio conta — e o que falta", "Interprete os campos da oferta e separe as informações que ainda precisam ser confirmadas nos documentos."],
    ["g02c6", "Uma seleção que combina com o cliente", "Use orçamento, objetivo e perfil de compra para transformar a pesquisa em uma lista curta de opções."],
  ]),
  season(3, "Vistoria antes da oferta", "Documentos, dívidas, ocupação e mercado reunidos para avaliar riscos e comunicar uma decisão.", analisar, [
    ["analisar", "As perguntas antes de qualquer lance", "Estruture a análise com informações documentadas e critérios para avaliar cada ponto de atenção."],
    ["g03c2", "Nas entrelinhas do edital", "Percorra as condições do leilão, os prazos e as responsabilidades assumidas ao apresentar uma oferta."],
    ["g03c3", "A história registrada na matrícula", "Observe registros e averbações e identifique questões que exigem validação jurídica."],
    ["g03c4", "Quem responde pelas pendências?", "Investigue dívidas e restrições conforme o edital e a modalidade, levando as dúvidas jurídicas a um advogado."],
    ["g03c5", "O imóvel tem ocupantes: e agora?", "Considere situação de ocupação, direitos, prazos e possíveis custos antes de planejar a posse."],
    ["g03c6", "Preço de hoje, possibilidade de saída", "Compare propriedades semelhantes na região para avaliar o mercado e a facilidade de revenda ou locação."],
    ["g03c7", "Uma decisão com motivos claros", "Reúna as verificações em uma recomendação fundamentada: avançar, buscar validação ou não seguir."],
  ]),
  season(4, "O investimento por completo", "As despesas da aquisição, o custo do tempo e os critérios para definir um limite de oferta.", calcular, [
    ["calcular", "Muito além do valor do lance", "Enxergue as diferentes partes do investimento e organize a conta completa antes da disputa."],
    ["piloto", "Cada despesa no seu lugar", "Identifique os custos recorrentes da compra e confirme os valores aplicáveis à cidade e à operação."],
    ["g04c3", "Pendências que mudam o orçamento", "Apure IPTU e condomínio em atraso com documentos atualizados antes de fechar a estimativa."],
    ["g04c4", "Reserva para a posse e a reforma", "Planeje os itens mais incertos com margem financeira e um caminho definido antes de ofertar."],
    ["g04c5", "Crédito e FGTS: condições para avaliar", "Verifique quando financiamento e FGTS podem ser usados e quais despesas exigem recursos próprios."],
    ["g04c6", "O preço de esperar e de revender", "Inclua o tempo até ocupar, alugar ou vender e as despesas da estratégia de saída."],
    ["g04c7", "Seu limite antes da disputa", "Transforme a estimativa em um teto de lance que respeite o orçamento e o objetivo do cliente."],
  ]),
  season(5, "Da oferta à conquista", "Cadastro, disputa, pagamento, registro e posse: o percurso até a entrega do imóvel.", arrematar, [
    ["arrematar", "Pronto para participar", "Confira cadastro, documentos e prazos de habilitação antes do dia do leilão."],
    ["g05c2", "A disputa na tela", "Conheça a dinâmica dos lances online e mantenha o limite planejado mesmo nos minutos finais."],
    ["g05c3", "Arrematou: os próximos compromissos", "Organize pagamentos e documentos para cumprir os prazos previstos após o encerramento."],
    ["g05c4", "A compra chega ao registro", "Acompanhe as etapas necessárias para que a propriedade conste em nome do comprador na matrícula."],
    ["g05c5", "O caminho até a posse", "Siga o planejamento de ocupação e desocupação com os profissionais adequados e estimativas realistas."],
    ["g05c6", "A entrega e o que vem depois", "Finalize o acompanhamento, confirme as pendências resolvidas e cuide do relacionamento após as chaves."],
  ]),
  season(6, "Conexões que viram negócios", "Posicionamento, conversas, diagnóstico e proposta para conquistar clientes com transparência.", clientes, [
    ["clientes", "Por que o comprador busca orientação", "Entenda como falta de tempo e receio de errar criam demanda por um serviço bem definido."],
    ["g06c2", "Os primeiros contatos estão perto", "Explore sua rede, indicações e conteúdo que demonstre seu trabalho sem promessas de ganhos."],
    ["g06c3", "Uma conversa que abre espaço", "Aborde novos contatos com perguntas e escuta, antes de apresentar uma oferta de serviço."],
    ["g06c4", "Entenda o momento de quem compra", "Investigue objetivos, recursos e necessidade de crédito para avaliar a prontidão do cliente."],
    ["g06c5", "Da necessidade à proposta", "Apresente escopo e condições alinhados ao diagnóstico e responda às dúvidas com clareza."],
    ["g06c6", "Um atendimento que gera indicações", "Cultive reputação e relacionamento com entregas consistentes e clientes bem informados."],
  ]),
];

export const episodes = journey.flatMap((item) => item.episodes);
export function getEpisode(id: string) { return episodes.find((item) => item.id === id); }
export function getSeason(number: number) { return journey.find((item) => item.seasonNumber === number); }
export function isVideoReady(episode: SeriesEpisode) { return Boolean(episode.videoUrl?.trim()); }
export function parseSeason(value: unknown): number {
  const number = typeof value === "string" || typeof value === "number" ? Number(value) : NaN;
  return getSeason(number)?.seasonNumber ?? 1;
}

export const properties: CatalogItem[] = [
  { id: "pratique", title: "Seu laboratório de oportunidades", description: "Explore ofertas de diferentes regiões do país, com indicadores e descontos para comparar.", image: pratique, category: "Imóveis", href: propertySearch, action: "Explorar ofertas", tag: "ACESSO LIVRE" },
  { id: "acessiveis", title: "Seleção até R$ 150 mil", description: "Uma seleção com teto de R$ 150 mil para colocar possibilidades e orçamento lado a lado.", image: acessiveis, category: "Imóveis", href: `${propertySearch}?preco_max=150000`, action: "Explorar ofertas" },
  { id: "venda", title: "Compra por venda direta", description: "Conheça as propriedades negociadas pela modalidade direta de compra.", image: venda, category: "Imóveis", href: `${propertySearch}?tipo_venda=direta`, action: "Explorar ofertas" },
  { id: "financiamento", title: "Opções para financiar", description: "Confira as ofertas que permitem avaliar a aquisição por financiamento.", image: financiamento, category: "Imóveis", href: `${propertySearch}?financiamento=1`, action: "Explorar ofertas" },
  { id: "moradia", title: "Um lugar para chamar de seu", description: "Explore o catálogo Larimobi com foco em moradia e compare localização, orçamento e condições de posse.", image: caminho, category: "Imóveis", href: propertySearch, action: "Explorar ofertas" },
  { id: "renda", title: "No radar da locação", description: "Pesquise no catálogo Larimobi e avalie a demanda por aluguel e as despesas de cada propriedade.", image: encontrar, category: "Imóveis", href: propertySearch, action: "Explorar ofertas" },
  { id: "renovar", title: "Potencial para transformar", description: "Explore propriedades no Larimobi considerando reforma, custos e possibilidades de revenda, sem garantia de retorno.", image: flipping, category: "Imóveis", href: propertySearch, action: "Explorar ofertas" },
  { id: "caixa-imoveis", title: "Caixa no seu radar", description: "Consulte o catálogo Larimobi e confira a origem e a modalidade de cada anúncio antes de avançar.", image: caixa, category: "Imóveis", href: propertySearch, action: "Explorar ofertas" },
  { id: "comparar", title: "Compare antes de decidir", description: "Coloque as ofertas do Larimobi lado a lado e investigue preços de referência, documentos e ocupação.", image: analisar, category: "Imóveis", href: propertySearch, action: "Explorar ofertas" },
  { id: "planejar", title: "Uma compra dentro do plano", description: "Explore o catálogo Larimobi com um limite de investimento que inclua despesas, reserva e prazo de compra.", image: calcular, category: "Imóveis", href: propertySearch, action: "Explorar ofertas" },
];

export const onAir: CatalogItem[] = [
  { id: "flipping", title: "Renovar, valorizar, revender", description: "Na seleção do canal, a transformação de propriedades como caminho para a revenda.", image: flipping, category: "Canal", href: channel, action: "Sintonizar canal", tag: "EM EXIBIÇÃO" },
  { id: "canal", title: "Lanceflix sem pausa", description: "Imóveis, investimentos e leilões em uma programação que acompanha você a qualquer hora.", image: canal, category: "Canal", href: channel, action: "Sintonizar canal" },
  { id: "caixa", title: "Por dentro dos leilões da Caixa", description: "Conheça o cenário das propriedades ofertadas pela Caixa na seleção de conteúdos do canal.", image: caixa, category: "Canal", href: channel, action: "Sintonizar canal" },
  { id: "erros", title: "Armadilhas para evitar", description: "Situações que pedem atenção antes de investir, reunidas na programação sobre leilões.", image: erros, category: "Canal", href: channel, action: "Sintonizar canal" },
];

export const mentorship: CatalogItem = {
  id: "mentoria", title: "Lanceflix Avançado", description: "Aprofunde sua atuação em assessoria, com acompanhamento da Lanceflix e foco na trajetória rumo ao sucesso nos leilões.",
  image: mentoria, category: "Mentoria", action: "Conhecer a mentoria",
  href: "https://wa.me/5511953213950?text=" + encodeURIComponent("Oi! Estou acompanhando a série Bastidores do Leilão no Lanceflix e gostaria de conhecer a mentoria Lanceflix Avançado. Quais são os próximos passos?"),
};

/** Vídeos simulados servidos como arquivos estáticos (demonstração), por episódio. */
export const simulatedVideos: Record<string, { src: string; poster: string; introEnd: number; duration: number }> = {
  caminho: { src: "/videos/bastidores-t1e1.mp4", poster: "/videos/bastidores-t1e1.jpg", introEnd: 5, duration: 68 },
};
/** Trailer sem textos para o destaque da página inicial. */
export const heroTrailer = { src: "/videos/bastidores-trailer.mp4", poster: "/videos/bastidores-t1e1.jpg" };
export const mentorshipSalesPath = "/mentoria" as const;

export const pilot = episodes.find((item) => item.id === "piloto");
export const catalog: CatalogItem[] = [...journey, ...episodes, ...properties, ...onAir, mentorship];

export function searchCatalog(query: string): CatalogItem[] {
  const normalize = (text: string) => text.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
  const term = normalize(query.trim());
  return term ? catalog.filter((item) => normalize(`${item.title} ${item.category} ${item.description} ${item.seasonNumber ? `${seriesTitle} ${getSeason(item.seasonNumber)?.title}` : ""}`).includes(term)) : catalog;
}