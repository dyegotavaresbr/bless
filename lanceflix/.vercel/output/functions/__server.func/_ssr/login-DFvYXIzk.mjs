import { _ as createFileRoute, g as lazyRouteComponent } from "../_libs/@tanstack/react-router+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-DFvYXIzk.js
function oauthReturnPath(value) {
	if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || /[\\\u0000-\u001f\u007f]/.test(value)) return "/";
	const origin = "https://app.invalid";
	try {
		const target = new URL(value, origin);
		if (target.origin !== origin || target.pathname.startsWith("//")) return "/";
		return target.pathname + target.search + target.hash;
	} catch {
		return "/";
	}
}
var $$splitComponentImporter = () => import("./login-Bd3chpAC.mjs");
var Route = createFileRoute("/login")({
	ssr: false,
	staticData: { sitemap: false },
	validateSearch: (search) => ({ next: oauthReturnPath(search["next"]) }),
	head: () => ({ meta: [
		{ title: "Conectar sua conta · Lanceflix" },
		{
			name: "description",
			content: "Entre na sua conta Lanceflix para conectar um assistente."
		},
		{
			property: "og:title",
			content: "Conectar sua conta · Lanceflix"
		},
		{
			property: "og:description",
			content: "Acesso seguro à sua conta Lanceflix."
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
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
//#endregion
export { oauthReturnPath as n, Route as t };
