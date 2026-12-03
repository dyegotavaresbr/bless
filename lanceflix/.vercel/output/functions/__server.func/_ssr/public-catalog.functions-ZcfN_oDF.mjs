import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { c as resolveCatalog, n as defaultEntries } from "./catalog-management-DOtVtgCp.mjs";
import { t as accessPlan } from "./access-plan-DBjQL9jI.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/public-catalog.functions-ZcfN_oDF.js
var readPublicCatalog_createServerFn_handler = createServerRpc({
	id: "0a0351741c4946d11b2913c23beaa273dc900c03f9098738a962bade53d0e160",
	name: "readPublicCatalog",
	filename: "src/lib/public-catalog.functions.ts"
}, (opts) => readPublicCatalog.__executeServer(opts));
var readPublicCatalog = createServerFn({ method: "GET" }).handler(readPublicCatalog_createServerFn_handler, async () => {
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	const url = process.env["SUPABASE_URL"];
	if (!key || !url) throw new Error("Le catalogue est indisponible.");
	const client = createClient(url, key, {
		auth: {
			persistSession: false,
			autoRefreshToken: false,
			storage: void 0
		},
		global: { fetch: (input, init) => {
			const headers = new Headers(init?.headers);
			if (headers.get("Authorization") === `Bearer ${key}` && key.startsWith("sb_")) headers.delete("Authorization");
			headers.set("apikey", key);
			return fetch(input, {
				...init,
				headers
			});
		} }
	});
	const [entries, prices] = await Promise.all([client.from("catalog_entries").select("*"), client.from("plan_settings").select("environment,amount")]);
	if (entries.error || prices.error) throw new Error("O catálogo não está disponível agora.");
	const rows = entries.data;
	return {
		...resolveCatalog(rows.length ? rows : defaultEntries),
		prices: {
			sandbox: prices.data.find((row) => row.environment === "sandbox")?.amount ?? accessPlan.amount,
			live: prices.data.find((row) => row.environment === "live")?.amount ?? accessPlan.amount
		}
	};
});
//#endregion
export { readPublicCatalog_createServerFn_handler };
