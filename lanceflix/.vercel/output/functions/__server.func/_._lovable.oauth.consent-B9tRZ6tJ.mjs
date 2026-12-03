import { K as redirect, _ as createFileRoute, g as lazyRouteComponent } from "./_libs/@tanstack/react-router+[...].mjs";
import { t as supabase } from "./_ssr/client-CY6HrWqs.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-B9tRZ6tJ.js
var $$splitComponentImporter = () => import("./_._lovable.oauth.consent-CljorN6z.mjs");
var $$splitErrorComponentImporter = () => import("./_._lovable.oauth.consent-Cm_9Emwp.mjs");
var Route = createFileRoute("/.lovable/oauth/consent")({
	ssr: false,
	staticData: { sitemap: false },
	validateSearch: (search) => ({ authorization_id: typeof search["authorization_id"] === "string" ? search["authorization_id"] : "" }),
	head: () => ({ meta: [
		{ title: "Autorizar assistente · Lanceflix" },
		{
			name: "description",
			content: "Revise e autorize a conexão de um assistente à sua conta Lanceflix."
		},
		{
			property: "og:title",
			content: "Autorizar assistente · Lanceflix"
		},
		{
			property: "og:description",
			content: "Você decide quais conexões autorizar à sua conta."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		},
		{
			name: "robots",
			content: "noindex"
		}
	] }),
	beforeLoad: async ({ search, location }) => {
		if (!search.authorization_id) throw new Error("Solicitação de conexão inválida. Abra uma nova conexão no seu assistente.");
		const { data, error } = await supabase.auth.getSession();
		if (error) throw new Error("Não foi possível conferir sua conta. Tente novamente.");
		if (!data.session) throw redirect({
			to: "/login",
			search: { next: location.pathname + location.searchStr + location.hash }
		});
	},
	loaderDeps: ({ search }) => search,
	loader: async ({ deps: search }) => {
		const { data, error } = await supabase.auth.oauth.getAuthorizationDetails(search.authorization_id);
		if (error || !data) throw new Error("Esta solicitação expirou ou não está disponível. Inicie a conexão novamente no assistente.");
		if ("redirect_url" in data && data.redirect_url) throw redirect({ href: data.redirect_url });
		return data;
	},
	errorComponent: lazyRouteComponent($$splitErrorComponentImporter, "errorComponent"),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { Route as t };
