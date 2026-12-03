import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { c as resolveCatalog } from "./catalog-management-DOtVtgCp.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/catalog-read.server-BwZeRuh4.js
async function readPublishedCatalog() {
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	const url = process.env["SUPABASE_URL"];
	if (!key || !url) throw new Error("Catálogo indisponível.");
	const result = await createClient(url, key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			storage: void 0
		},
		global: { fetch: (input, init) => {
			const headers = new Headers(init?.headers);
			if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
			headers.set("apikey", key);
			return fetch(input, {
				...init,
				headers
			});
		} }
	}).from("catalog_entries").select("*");
	if (result.error) throw new Error("Catálogo indisponível.");
	return resolveCatalog(result.data);
}
//#endregion
export { readPublishedCatalog };
