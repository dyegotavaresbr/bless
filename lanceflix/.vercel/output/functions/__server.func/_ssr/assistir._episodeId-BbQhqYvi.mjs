import { Y as notFound, _ as createFileRoute, g as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as seriesTitle } from "./catalog-D5xuvLsm.mjs";
import { c as publicCatalogOptions } from "./student-provider-BIuJdWpv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistir._episodeId-BbQhqYvi.js
var $$splitComponentImporter = () => import("./assistir._episodeId-NENPyM2y.mjs");
var $$splitNotFoundComponentImporter = () => import("./assistir._episodeId-yC8YHkkx.mjs");
var Route = createFileRoute("/assistir/$episodeId")({
	staticData: { sitemap: true },
	loader: async ({ context, params }) => {
		const episode = (await context.queryClient.ensureQueryData(publicCatalogOptions)).episodes.find((item) => item.id === params.episodeId);
		if (!episode) throw notFound();
		return { episode };
	},
	head: ({ loaderData }) => {
		const episode = loaderData?.episode;
		const title = episode ? `${episode.title} · ${seriesTitle} · Lanceflix` : "Episódio não encontrado · Lanceflix";
		const description = episode?.description ?? "Este episódio não faz parte da seleção Lanceflix.";
		return { meta: [
			{ title },
			{
				name: "description",
				content: description
			},
			{
				property: "og:title",
				content: title
			},
			{
				property: "og:description",
				content: description
			},
			{
				property: "og:type",
				content: "video.episode"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		] };
	},
	notFoundComponent: lazyRouteComponent($$splitNotFoundComponentImporter, "notFoundComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
