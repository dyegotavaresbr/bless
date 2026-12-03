import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createClient } from "../_libs/supabase__supabase-js.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-wqW-A2kS.mjs";
import { f as objectType, l as enumType, p as stringType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { r as isFreeEpisode } from "./access-plan-DBjQL9jI.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/playback.functions-BH6awf5y.js
var listAvailableVideos_createServerFn_handler = createServerRpc({
	id: "167c09ed9a5d9daa225d58a4037bfff6a143a24a493766c075a4571e4ae8a75b",
	name: "listAvailableVideos",
	filename: "src/lib/playback.functions.ts"
}, (opts) => listAvailableVideos.__executeServer(opts));
var listAvailableVideos = createServerFn({ method: "GET" }).handler(listAvailableVideos_createServerFn_handler, async () => {
	const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
	const url = process.env["SUPABASE_URL"];
	if (!key || !url) return [];
	const { data, error } = await createClient(url, key, {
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
	}).rpc("available_episode_ids");
	if (error) return [];
	return data.map((item) => item.episode_id);
});
var playbackInput = objectType({
	environment: enumType(["sandbox", "live"]),
	episodeId: stringType().regex(/^[a-z0-9-]+$/).max(80)
});
var leaseInput = objectType({
	environment: enumType(["sandbox", "live"]),
	sessionId: stringType().uuid()
});
var startEpisodePlayback_createServerFn_handler = createServerRpc({
	id: "afb67e7423261596b974b1693bce19d9f416cd8cdde98cd64089ab0e4f1fabbc",
	name: "startEpisodePlayback",
	filename: "src/lib/playback.functions.ts"
}, (opts) => startEpisodePlayback.__executeServer(opts));
var startEpisodePlayback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => playbackInput.parse(input)).handler(startEpisodePlayback_createServerFn_handler, async ({ data, context }) => {
	try {
		const { readPublishedCatalog } = await import("./catalog-read.server-BwZeRuh4.mjs");
		if (!(await readPublishedCatalog()).episodes.some((item) => item.id === data.episodeId)) return { status: "denied" };
		const { assertPaymentEnvironment } = await import("./payment-environment.server-CvsjJE-3.mjs");
		assertPaymentEnvironment(data.environment);
		if (isFreeEpisode(data.episodeId)) return {
			status: "ready",
			source: `/api/public/videos/${data.episodeId}`,
			sessionId: null
		};
		const { currentDeviceHash } = await import("./playback.server-D5COwcGK.mjs");
		const sessionId = crypto.randomUUID();
		const { data: status, error } = await context.supabase.rpc("acquire_episode_playback", {
			p_environment: data.environment,
			p_episode_id: data.episodeId,
			p_device_hash: await currentDeviceHash(),
			p_session_id: sessionId
		});
		if (error) throw error;
		if (status !== "ready") return { status: status ?? "denied" };
		return {
			status: "ready",
			source: `/api/public/videos/${data.episodeId}?session=${sessionId}&env=${data.environment}`,
			sessionId
		};
	} catch {
		return {
			status: "error",
			error: "Não foi possível iniciar o vídeo. Tente novamente."
		};
	}
});
var renewEpisodePlayback_createServerFn_handler = createServerRpc({
	id: "6e8661b5c0a49f02b0d2b8993f2f069fffb487255302e9db9549d88aa58557e1",
	name: "renewEpisodePlayback",
	filename: "src/lib/playback.functions.ts"
}, (opts) => renewEpisodePlayback.__executeServer(opts));
var renewEpisodePlayback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => leaseInput.parse(input)).handler(renewEpisodePlayback_createServerFn_handler, async ({ data, context }) => {
	const { currentDeviceHash } = await import("./playback.server-D5COwcGK.mjs");
	const { data: active, error } = await context.supabase.rpc("renew_episode_playback", {
		p_environment: data.environment,
		p_session_id: data.sessionId,
		p_device_hash: await currentDeviceHash()
	});
	return { active: !error && active === true };
});
var releaseEpisodePlayback_createServerFn_handler = createServerRpc({
	id: "086b63fd94ff327e28b3cc4d10eae4a97010bb30664e7a7ce8938390f8c4829d",
	name: "releaseEpisodePlayback",
	filename: "src/lib/playback.functions.ts"
}, (opts) => releaseEpisodePlayback.__executeServer(opts));
var releaseEpisodePlayback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => leaseInput.parse(input)).handler(releaseEpisodePlayback_createServerFn_handler, async ({ data, context }) => {
	const { currentDeviceHash } = await import("./playback.server-D5COwcGK.mjs");
	await context.supabase.rpc("release_episode_playback", {
		p_environment: data.environment,
		p_session_id: data.sessionId,
		p_device_hash: await currentDeviceHash()
	});
	return { released: true };
});
//#endregion
export { listAvailableVideos_createServerFn_handler, releaseEpisodePlayback_createServerFn_handler, renewEpisodePlayback_createServerFn_handler, startEpisodePlayback_createServerFn_handler };
