//#region node_modules/.nitro/vite/services/ssr/assets/catalog-D5xuvLsm.js
var caminho_assessor_default = "/assets/caminho-assessor-7nKE8jLZ.jpg";
var encontrar_imoveis_default = "/assets/encontrar-imoveis-CUpvglke.jpg";
var analisar_imovel_default = "/assets/analisar-imovel-BNZJXhnv.jpg";
var calcular_custos_default = "/assets/calcular-custos-lVbxKFSL.jpg";
var arrematar_default = "/assets/arrematar-D7u4jGTV.jpg";
var conseguir_clientes_default = "/assets/conseguir-clientes-Cl29DvyA.jpg";
var pratique_imoveis_default = "/assets/pratique-imoveis-Brph5A-d.jpg";
var imoveis_150_mil_default = "/assets/imoveis-150-mil-BUC1jvWv.jpg";
var venda_direta_default = "/assets/venda-direta-BT31OWG-.jpg";
var financiamento_default = "/assets/financiamento-CDeNn-jh.jpg";
var house_flipping_default = "/assets/house-flipping-Bo8GVkfF.jpg";
var canal_lanceflix_default = "/assets/canal-lanceflix-BepoeDeR.jpg";
var leilao_caixa_default = "/assets/leilao-caixa-47IRalJ0.jpg";
var erros_leilao_default = "/assets/erros-leilao-ia-chkU5.jpg";
var assessora_leiloes_default = "/assets/assessora-leiloes-BgCG4UUI.jpg";
var episodio_piloto_default = "/assets/episodio-piloto-DrHTju1G.jpg";
var seriesTitle = "Bastidores do Leilão";
var seriesPath = "/serie/bastidores-do-leilao";
var propertySearch = "https://larimobi.com/";
var channel = propertySearch;
function season(number, title, description, image, chapters) {
	return {
		id: `temporada-${number}`,
		title,
		description,
		image,
		category: "Temporada",
		seasonNumber: number,
		href: `${seriesPath}?temporada=${number}`,
		action: "Ver episódios",
		tag: `TEMPORADA ${number}`,
		episodes: chapters.map(([id, episodeTitle, episodeDescription], index) => ({
			id,
			title: episodeTitle,
			description: episodeDescription,
			image: id === "caminho" ? assessora_leiloes_default : id === "piloto" ? episodio_piloto_default : image,
			category: "Episódio",
			seasonNumber: number,
			chapterNumber: index + 1,
			sourceChapterId: `g${String(number).padStart(2, "0")}c${index + 1}`,
			href: `/assistir/${id}`,
			action: "Ver episódio"
		}))
	};
}
var journey = [
	season(1, "Primeiros passos na assessoria", "Os fundamentos da atuação: oportunidades, responsabilidades, contratos, honorários e confiança.", caminho_assessor_default, [
		[
			"caminho",
			"De onde vem o desconto?",
			"Entenda como dívidas, retomadas e a busca por compradores influenciam os preços — sem confundir desconto com compra segura."
		],
		[
			"g01c2",
			"Do perfil do cliente à entrega das chaves",
			"Conheça o papel de quem orienta o comprador e as diferenças entre assessoria, leiloeiro, advocacia e corretagem."
		],
		[
			"g01c3",
			"Até onde vai a sua atuação",
			"Reconheça os limites profissionais e os momentos de envolver advogado ou corretor, sem prometer resultados."
		],
		[
			"g01c4",
			"Acordos que protegem os dois lados",
			"Defina escopo, pagamento, exclusões e cuidados com os dados do cliente em um contrato revisado por advogado."
		],
		[
			"g01c5",
			"O valor da sua orientação",
			"Compare honorários fixos, percentuais do lance e da economia, com condições claras antes de iniciar o trabalho."
		],
		[
			"g01c6",
			"Confiança construída no dia a dia",
			"Transparência, sigilo e uma rotina consistente ajudam a manter o cliente informado antes e depois de cada decisão."
		]
	]),
	season(2, "No radar das oportunidades", "Da origem da oferta à seleção de imóveis: modalidades, fontes de pesquisa e leitura dos anúncios.", encontrar_imoveis_default, [
		[
			"encontrar",
			"Da dívida ao anúncio",
			"Acompanhe os caminhos que levam uma propriedade ao leilão e por que sua origem muda os cuidados da compra."
		],
		[
			"g02c2",
			"Dois caminhos, cuidados diferentes",
			"Compare leilões judiciais e extrajudiciais para identificar quais regras e verificações se aplicam."
		],
		[
			"g02c3",
			"As portas de entrada na Caixa",
			"Diferencie as modalidades de venda da Caixa e o que observar em cada oportunidade."
		],
		[
			"g02c4",
			"Seu mapa de fontes confiáveis",
			"Organize os locais de pesquisa e uma frequência de consulta para acompanhar ofertas sem depender de uma única fonte."
		],
		[
			"g02c5",
			"O que o anúncio conta — e o que falta",
			"Interprete os campos da oferta e separe as informações que ainda precisam ser confirmadas nos documentos."
		],
		[
			"g02c6",
			"Uma seleção que combina com o cliente",
			"Use orçamento, objetivo e perfil de compra para transformar a pesquisa em uma lista curta de opções."
		]
	]),
	season(3, "Vistoria antes da oferta", "Documentos, dívidas, ocupação e mercado reunidos para avaliar riscos e comunicar uma decisão.", analisar_imovel_default, [
		[
			"analisar",
			"As perguntas antes de qualquer lance",
			"Estruture a análise com informações documentadas e critérios para avaliar cada ponto de atenção."
		],
		[
			"g03c2",
			"Nas entrelinhas do edital",
			"Percorra as condições do leilão, os prazos e as responsabilidades assumidas ao apresentar uma oferta."
		],
		[
			"g03c3",
			"A história registrada na matrícula",
			"Observe registros e averbações e identifique questões que exigem validação jurídica."
		],
		[
			"g03c4",
			"Quem responde pelas pendências?",
			"Investigue dívidas e restrições conforme o edital e a modalidade, levando as dúvidas jurídicas a um advogado."
		],
		[
			"g03c5",
			"O imóvel tem ocupantes: e agora?",
			"Considere situação de ocupação, direitos, prazos e possíveis custos antes de planejar a posse."
		],
		[
			"g03c6",
			"Preço de hoje, possibilidade de saída",
			"Compare propriedades semelhantes na região para avaliar o mercado e a facilidade de revenda ou locação."
		],
		[
			"g03c7",
			"Uma decisão com motivos claros",
			"Reúna as verificações em uma recomendação fundamentada: avançar, buscar validação ou não seguir."
		]
	]),
	season(4, "O investimento por completo", "As despesas da aquisição, o custo do tempo e os critérios para definir um limite de oferta.", calcular_custos_default, [
		[
			"calcular",
			"Muito além do valor do lance",
			"Enxergue as diferentes partes do investimento e organize a conta completa antes da disputa."
		],
		[
			"piloto",
			"Cada despesa no seu lugar",
			"Identifique os custos recorrentes da compra e confirme os valores aplicáveis à cidade e à operação."
		],
		[
			"g04c3",
			"Pendências que mudam o orçamento",
			"Apure IPTU e condomínio em atraso com documentos atualizados antes de fechar a estimativa."
		],
		[
			"g04c4",
			"Reserva para a posse e a reforma",
			"Planeje os itens mais incertos com margem financeira e um caminho definido antes de ofertar."
		],
		[
			"g04c5",
			"Crédito e FGTS: condições para avaliar",
			"Verifique quando financiamento e FGTS podem ser usados e quais despesas exigem recursos próprios."
		],
		[
			"g04c6",
			"O preço de esperar e de revender",
			"Inclua o tempo até ocupar, alugar ou vender e as despesas da estratégia de saída."
		],
		[
			"g04c7",
			"Seu limite antes da disputa",
			"Transforme a estimativa em um teto de lance que respeite o orçamento e o objetivo do cliente."
		]
	]),
	season(5, "Da oferta à conquista", "Cadastro, disputa, pagamento, registro e posse: o percurso até a entrega do imóvel.", arrematar_default, [
		[
			"arrematar",
			"Pronto para participar",
			"Confira cadastro, documentos e prazos de habilitação antes do dia do leilão."
		],
		[
			"g05c2",
			"A disputa na tela",
			"Conheça a dinâmica dos lances online e mantenha o limite planejado mesmo nos minutos finais."
		],
		[
			"g05c3",
			"Arrematou: os próximos compromissos",
			"Organize pagamentos e documentos para cumprir os prazos previstos após o encerramento."
		],
		[
			"g05c4",
			"A compra chega ao registro",
			"Acompanhe as etapas necessárias para que a propriedade conste em nome do comprador na matrícula."
		],
		[
			"g05c5",
			"O caminho até a posse",
			"Siga o planejamento de ocupação e desocupação com os profissionais adequados e estimativas realistas."
		],
		[
			"g05c6",
			"A entrega e o que vem depois",
			"Finalize o acompanhamento, confirme as pendências resolvidas e cuide do relacionamento após as chaves."
		]
	]),
	season(6, "Conexões que viram negócios", "Posicionamento, conversas, diagnóstico e proposta para conquistar clientes com transparência.", conseguir_clientes_default, [
		[
			"clientes",
			"Por que o comprador busca orientação",
			"Entenda como falta de tempo e receio de errar criam demanda por um serviço bem definido."
		],
		[
			"g06c2",
			"Os primeiros contatos estão perto",
			"Explore sua rede, indicações e conteúdo que demonstre seu trabalho sem promessas de ganhos."
		],
		[
			"g06c3",
			"Uma conversa que abre espaço",
			"Aborde novos contatos com perguntas e escuta, antes de apresentar uma oferta de serviço."
		],
		[
			"g06c4",
			"Entenda o momento de quem compra",
			"Investigue objetivos, recursos e necessidade de crédito para avaliar a prontidão do cliente."
		],
		[
			"g06c5",
			"Da necessidade à proposta",
			"Apresente escopo e condições alinhados ao diagnóstico e responda às dúvidas com clareza."
		],
		[
			"g06c6",
			"Um atendimento que gera indicações",
			"Cultive reputação e relacionamento com entregas consistentes e clientes bem informados."
		]
	])
];
var episodes = journey.flatMap((item) => item.episodes);
function getSeason(number) {
	return journey.find((item) => item.seasonNumber === number);
}
function isVideoReady(episode) {
	return Boolean(episode.videoUrl?.trim());
}
function parseSeason(value) {
	return getSeason(typeof value === "string" || typeof value === "number" ? Number(value) : NaN)?.seasonNumber ?? 1;
}
var properties = [
	{
		id: "pratique",
		title: "Seu laboratório de oportunidades",
		description: "Explore ofertas de diferentes regiões do país, com indicadores e descontos para comparar.",
		image: pratique_imoveis_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas",
		tag: "ACESSO LIVRE"
	},
	{
		id: "acessiveis",
		title: "Seleção até R$ 150 mil",
		description: "Uma seleção com teto de R$ 150 mil para colocar possibilidades e orçamento lado a lado.",
		image: imoveis_150_mil_default,
		category: "Imóveis",
		href: `${propertySearch}?preco_max=150000`,
		action: "Explorar ofertas"
	},
	{
		id: "venda",
		title: "Compra por venda direta",
		description: "Conheça as propriedades negociadas pela modalidade direta de compra.",
		image: venda_direta_default,
		category: "Imóveis",
		href: `${propertySearch}?tipo_venda=direta`,
		action: "Explorar ofertas"
	},
	{
		id: "financiamento",
		title: "Opções para financiar",
		description: "Confira as ofertas que permitem avaliar a aquisição por financiamento.",
		image: financiamento_default,
		category: "Imóveis",
		href: `${propertySearch}?financiamento=1`,
		action: "Explorar ofertas"
	},
	{
		id: "moradia",
		title: "Um lugar para chamar de seu",
		description: "Explore o catálogo Larimobi com foco em moradia e compare localização, orçamento e condições de posse.",
		image: caminho_assessor_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas"
	},
	{
		id: "renda",
		title: "No radar da locação",
		description: "Pesquise no catálogo Larimobi e avalie a demanda por aluguel e as despesas de cada propriedade.",
		image: encontrar_imoveis_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas"
	},
	{
		id: "renovar",
		title: "Potencial para transformar",
		description: "Explore propriedades no Larimobi considerando reforma, custos e possibilidades de revenda, sem garantia de retorno.",
		image: house_flipping_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas"
	},
	{
		id: "caixa-imoveis",
		title: "Caixa no seu radar",
		description: "Consulte o catálogo Larimobi e confira a origem e a modalidade de cada anúncio antes de avançar.",
		image: leilao_caixa_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas"
	},
	{
		id: "comparar",
		title: "Compare antes de decidir",
		description: "Coloque as ofertas do Larimobi lado a lado e investigue preços de referência, documentos e ocupação.",
		image: analisar_imovel_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas"
	},
	{
		id: "planejar",
		title: "Uma compra dentro do plano",
		description: "Explore o catálogo Larimobi com um limite de investimento que inclua despesas, reserva e prazo de compra.",
		image: calcular_custos_default,
		category: "Imóveis",
		href: propertySearch,
		action: "Explorar ofertas"
	}
];
var onAir = [
	{
		id: "flipping",
		title: "Renovar, valorizar, revender",
		description: "Na seleção do canal, a transformação de propriedades como caminho para a revenda.",
		image: house_flipping_default,
		category: "Canal",
		href: channel,
		action: "Sintonizar canal",
		tag: "EM EXIBIÇÃO"
	},
	{
		id: "canal",
		title: "Lanceflix sem pausa",
		description: "Imóveis, investimentos e leilões em uma programação que acompanha você a qualquer hora.",
		image: canal_lanceflix_default,
		category: "Canal",
		href: channel,
		action: "Sintonizar canal"
	},
	{
		id: "caixa",
		title: "Por dentro dos leilões da Caixa",
		description: "Conheça o cenário das propriedades ofertadas pela Caixa na seleção de conteúdos do canal.",
		image: leilao_caixa_default,
		category: "Canal",
		href: channel,
		action: "Sintonizar canal"
	},
	{
		id: "erros",
		title: "Armadilhas para evitar",
		description: "Situações que pedem atenção antes de investir, reunidas na programação sobre leilões.",
		image: erros_leilao_default,
		category: "Canal",
		href: channel,
		action: "Sintonizar canal"
	}
];
var mentorship = {
	id: "mentoria",
	title: "Lanceflix Avançado",
	description: "Aprofunde sua atuação em assessoria, com acompanhamento da Lanceflix e foco na trajetória rumo ao sucesso nos leilões.",
	image: assessora_leiloes_default,
	category: "Mentoria",
	action: "Conhecer a mentoria",
	href: "https://wa.me/5511953213950?text=" + encodeURIComponent("Oi! Estou acompanhando a série Bastidores do Leilão no Lanceflix e gostaria de conhecer a mentoria Lanceflix Avançado. Quais são os próximos passos?")
};
var pilot = episodes.find((item) => item.id === "piloto");
var catalog = [
	...journey,
	...episodes,
	...properties,
	...onAir,
	mentorship
];
//#endregion
export { mentorship as a, pilot as c, journey as i, properties as l, catalog as n, onAir as o, isVideoReady as r, parseSeason as s, assessora_leiloes_default as t, seriesTitle as u };
