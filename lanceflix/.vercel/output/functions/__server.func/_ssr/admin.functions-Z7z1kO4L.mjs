import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-wqW-A2kS.mjs";
import { f as objectType, l as enumType, p as stringType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { s as planPriceSchema, t as catalogEntrySchema } from "./catalog-management-DOtVtgCp.mjs";
import { t as accessPlan } from "./access-plan-DBjQL9jI.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin.functions-Z7z1kO4L.js
var readAdminAccess_createServerFn_handler = createServerRpc({
	id: "c494443bc06855812ab9838e28569bc99c0b174e337ef5452f2a6f784c8336c7",
	name: "readAdminAccess",
	filename: "src/lib/admin.functions.ts"
}, (opts) => readAdminAccess.__executeServer(opts));
var readAdminAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(readAdminAccess_createServerFn_handler, async ({ context }) => {
	const result = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "admin"
	});
	return { allowed: !result.error && result.data === true };
});
var readAdminData_createServerFn_handler = createServerRpc({
	id: "5812ea6d40b3de9e7f076904c2aa0e5810fc052aa263dd5a6e6ef557390129e5",
	name: "readAdminData",
	filename: "src/lib/admin.functions.ts"
}, (opts) => readAdminData.__executeServer(opts));
var readAdminData = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(readAdminData_createServerFn_handler, async ({ context }) => {
	const role = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "admin"
	});
	if (role.error || !role.data) throw new Error("Acesso restrito a administradores.");
	const [entries, contacts, prices, media] = await Promise.all([
		context.supabase.from("catalog_entries").select("*").order("position"),
		context.supabase.from("lia_contacts").select("*").order("created_at", { ascending: false }).limit(500),
		context.supabase.from("plan_settings").select("*"),
		context.supabase.from("episode_media").select("episode_id,storage_path")
	]);
	if (entries.error || contacts.error || prices.error || media.error) throw new Error("Não foi possível carregar o painel.");
	return {
		entries: entries.data,
		contacts: contacts.data,
		prices: prices.data,
		media: media.data
	};
});
var saveCatalogEntry_createServerFn_handler = createServerRpc({
	id: "b82956bbb719a68a1cc7b087cbe6c979312d917bb64b5e7adf94a00956fd0653",
	name: "saveCatalogEntry",
	filename: "src/lib/admin.functions.ts"
}, (opts) => saveCatalogEntry.__executeServer(opts));
var saveCatalogEntry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => catalogEntrySchema.parse(input)).handler(saveCatalogEntry_createServerFn_handler, async ({ context, data }) => {
	const role = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "admin"
	});
	if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
	const { data: existing, error: readError } = await context.supabase.from("catalog_entries").select("id,kind,season_number,chapter_number");
	if (readError) return { error: "Não foi possível validar o catálogo." };
	const same = existing.find((row) => row.id === data.id);
	if (same && same.kind !== data.kind) return { error: "Não é possível alterar o tipo de um item existente." };
	if (data.kind === "season" && existing.some((row) => row.kind === "season" && row.id !== data.id && row.season_number === data.season_number)) return { error: "Já existe uma temporada com esse número." };
	if (data.kind === "episode" && !existing.some((row) => row.kind === "season" && row.season_number === data.season_number)) return { error: "Cadastre a temporada primeiro." };
	if (data.kind === "episode" && existing.some((row) => row.id !== data.id && row.kind === "episode" && row.season_number === data.season_number && row.chapter_number === data.chapter_number)) return { error: "Já existe um episódio com esse número nesta temporada." };
	if (same?.kind === "season" && same.season_number !== data.season_number) return { error: "O número de uma temporada existente não pode ser alterado." };
	if (data.kind === "season" && data.season_number === 1 && !data.published) return { error: "A temporada do episódio gratuito permanece publicada." };
	return (await context.supabase.from("catalog_entries").upsert(data)).error ? { error: "Não foi possível salvar este item." } : { saved: true };
});
var savePlanPrice_createServerFn_handler = createServerRpc({
	id: "6522df48e40d3214b4637434e38339f8dee8d6535e2dc93ef0982cdd78f48a0c",
	name: "savePlanPrice",
	filename: "src/lib/admin.functions.ts"
}, (opts) => savePlanPrice.__executeServer(opts));
var savePlanPrice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => planPriceSchema.parse(input)).handler(savePlanPrice_createServerFn_handler, async ({ context, data }) => {
	const role = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "admin"
	});
	if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
	const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server-BJ89B5xk.mjs");
	try {
		const stripe = createStripeClient(data.environment);
		const current = (await stripe.prices.list({
			lookup_keys: [accessPlan.priceId],
			active: true,
			limit: 1
		})).data[0];
		if (!current) throw new Error("Plano não encontrado neste ambiente de pagamento.");
		if (current.unit_amount !== data.amount) await stripe.prices.create({
			currency: accessPlan.currency,
			unit_amount: data.amount,
			product: typeof current.product === "string" ? current.product : current.product.id,
			lookup_key: accessPlan.priceId,
			transfer_lookup_key: true,
			metadata: { lovable_external_id: accessPlan.priceId },
			...current.tax_behavior === "exclusive" || current.tax_behavior === "inclusive" ? { tax_behavior: current.tax_behavior } : {}
		});
		if ((await context.supabase.from("plan_settings").upsert({
			...data,
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		})).error) throw new Error("O preço foi atualizado no pagamento, mas não na página. Salve novamente para sincronizar.");
		return { saved: true };
	} catch (error) {
		return { error: getStripeErrorMessage(error) };
	}
});
var saveEpisodeMedia_createServerFn_handler = createServerRpc({
	id: "3aa90661a547be1b0f0545aee382190fa3142e5a376adae331b1740b6a89a9b3",
	name: "saveEpisodeMedia",
	filename: "src/lib/admin.functions.ts"
}, (opts) => saveEpisodeMedia.__executeServer(opts));
var saveEpisodeMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	episodeId: stringType().regex(/^[a-z0-9-]+$/).max(80),
	path: stringType().regex(/^episodes\/[a-z0-9-]+\/[a-f0-9-]+\.mp4$/).max(300)
}).parse(input)).handler(saveEpisodeMedia_createServerFn_handler, async ({ context, data }) => {
	const role = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "admin"
	});
	if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
	if (!(await context.supabase.from("catalog_entries").select("id").eq("id", data.episodeId).eq("kind", "episode").maybeSingle()).data || !data.path.startsWith(`episodes/${data.episodeId}/`)) return { error: "Episódio inválido." };
	const folder = data.path.slice(0, data.path.lastIndexOf("/"));
	const name = data.path.slice(data.path.lastIndexOf("/") + 1);
	const files = await context.supabase.storage.from("episode-videos").list(folder, { search: name });
	if (files.error || !files.data.some((file) => file.name === name)) return { error: "Envie o vídeo antes de vinculá-lo." };
	return (await context.supabase.from("episode_media").upsert({
		episode_id: data.episodeId,
		storage_path: data.path
	})).error ? { error: "Não foi possível vincular o vídeo." } : { saved: true };
});
var markContactHandled_createServerFn_handler = createServerRpc({
	id: "e6a8c27943ba6d447203c8d163fb1ba774952c12c46cd77216ff89616291e782",
	name: "markContactHandled",
	filename: "src/lib/admin.functions.ts"
}, (opts) => markContactHandled.__executeServer(opts));
var markContactHandled = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	id: stringType().uuid(),
	status: enumType(["new", "handled"])
}).parse(input)).handler(markContactHandled_createServerFn_handler, async ({ context, data }) => {
	const role = await context.supabase.rpc("has_role", {
		_user_id: context.userId,
		_role: "admin"
	});
	if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
	return (await context.supabase.from("lia_contacts").update({ status: data.status }).eq("id", data.id).select("id").single()).error ? { error: "Não foi possível atualizar o contato." } : { saved: true };
});
//#endregion
export { markContactHandled_createServerFn_handler, readAdminAccess_createServerFn_handler, readAdminData_createServerFn_handler, saveCatalogEntry_createServerFn_handler, saveEpisodeMedia_createServerFn_handler, savePlanPrice_createServerFn_handler };
