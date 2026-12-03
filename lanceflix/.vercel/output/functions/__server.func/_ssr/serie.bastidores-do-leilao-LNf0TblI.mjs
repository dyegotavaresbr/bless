import { _ as createFileRoute, g as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serie.bastidores-do-leilao-LNf0TblI.js
var $$splitComponentImporter = () => import("./serie.bastidores-do-leilao-f88A6jqq.mjs");
var Route = createFileRoute("/serie/bastidores-do-leilao")({
	staticData: { sitemap: true },
	validateSearch: (search) => {
		const n = Number(search["temporada"]);
		return Number.isInteger(n) && n > 0 && n <= 100 ? { temporada: n } : {};
	},
	head: () => ({ meta: [
		{ title: "Bastidores do Leilão · Temporadas e episódios · Lanceflix" },
		{
			name: "description",
			content: "A série completa sobre assessoria de leilões: seis temporadas, da pesquisa de imóveis ao atendimento de clientes, com um episódio para cada capítulo."
		},
		{
			property: "og:title",
			content: "Bastidores do Leilão · Todas as temporadas"
		},
		{
			property: "og:description",
			content: "Explore as temporadas e os episódios de Bastidores do Leilão no Lanceflix."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
