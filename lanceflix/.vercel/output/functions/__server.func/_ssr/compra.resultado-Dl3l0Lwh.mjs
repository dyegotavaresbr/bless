import { _ as createFileRoute, g as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compra.resultado-Dl3l0Lwh.js
var $$splitComponentImporter = () => import("./compra.resultado-B315gKgL.mjs");
var Route = createFileRoute("/compra/resultado")({
	staticData: { sitemap: false },
	validateSearch: (search) => ({ session_id: typeof search["session_id"] === "string" && /^cs_[a-zA-Z0-9_]{1,240}$/.test(search["session_id"]) ? search["session_id"] : void 0 }),
	head: () => ({ meta: [
		{ title: "Resultado da compra · Lanceflix" },
		{
			name: "description",
			content: "Confira a confirmação da sua compra e o acesso permanente à série Bastidores do Leilão."
		},
		{
			name: "robots",
			content: "noindex"
		},
		{
			property: "og:title",
			content: "Resultado da compra · Lanceflix"
		},
		{
			property: "og:description",
			content: "Confirmação do pagamento e acesso à sua série Lanceflix."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
