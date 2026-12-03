import { i as __toESM } from "../_runtime.mjs";
import { t as getServerFnById } from "../__23tanstack-start-server-fn-resolver-DGEARhsR.mjs";
import { a as TSS_SERVER_FUNCTION, l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-wqW-A2kS.mjs";
import { f as objectType, l as enumType, p as stringType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { s as planPriceSchema, t as catalogEntrySchema } from "./catalog-management-DOtVtgCp.mjs";
import { n as environmentFromToken, r as isFreeEpisode } from "./access-plan-DBjQL9jI.mjs";
import { t as supabase } from "./client-CY6HrWqs.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { a as useQueryClient, n as useSuspenseQuery, r as useQuery, t as queryOptions } from "../_libs/tanstack__react-query.mjs";
import { t as loadStripe } from "../_libs/stripe__stripe-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/student-provider-BIuJdWpv.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var StudentContext = (0, import_react.createContext)(null);
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var environmentInput = objectType({ environment: enumType(["sandbox", "live"]) });
var readAccessPlan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => environmentInput.parse(input)).handler(createSsrRpc("074012f77c067d1ea1c87417784318c28e8d323b2207ff2470a06619fb27bdd5"));
var createPlanCheckout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => environmentInput.extend({ returnOrigin: stringType().url().max(300) }).parse(input)).handler(createSsrRpc("ad0e5b8c52322479dc48a512b7be8b00251f50023267a193fdeb87d0088ef74e"));
var readCheckoutResult = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => environmentInput.extend({ sessionId: stringType().regex(/^cs_[a-zA-Z0-9_]+$/).max(250) }).parse(input)).handler(createSsrRpc("2ca95216a71860ca6dbc8060a5144fa2354e6093559596b73b4e885f8fa72b86"));
var listAvailableVideos = createServerFn({ method: "GET" }).handler(createSsrRpc("167c09ed9a5d9daa225d58a4037bfff6a143a24a493766c075a4571e4ae8a75b"));
var playbackInput = objectType({
	environment: enumType(["sandbox", "live"]),
	episodeId: stringType().regex(/^[a-z0-9-]+$/).max(80)
});
var leaseInput = objectType({
	environment: enumType(["sandbox", "live"]),
	sessionId: stringType().uuid()
});
var startEpisodePlayback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => playbackInput.parse(input)).handler(createSsrRpc("afb67e7423261596b974b1693bce19d9f416cd8cdde98cd64089ab0e4f1fabbc"));
var renewEpisodePlayback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => leaseInput.parse(input)).handler(createSsrRpc("6e8661b5c0a49f02b0d2b8993f2f069fffb487255302e9db9549d88aa58557e1"));
var releaseEpisodePlayback = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => leaseInput.parse(input)).handler(createSsrRpc("086b63fd94ff327e28b3cc4d10eae4a97010bb30664e7a7ce8938390f8c4829d"));
function configuredPaymentEnvironment() {
	return environmentFromToken({
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_SUPABASE_PROJECT_ID": "mslvhcuxinhqethqemzr",
		"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_vt5fp_DFLUQQrJuq9F03GA_mVH_BQtI",
		"VITE_SUPABASE_URL": "https://mslvhcuxinhqethqemzr.supabase.co"
	}["VITE_PAYMENTS_CLIENT_TOKEN"]);
}
function getStripeEnvironment() {
	const environment = configuredPaymentEnvironment();
	if (!environment) throw new Error("Os pagamentos reais ainda não estão disponíveis. Tente novamente mais tarde.");
	return environment;
}
var stripePromise = null;
function getStripe() {
	const token = {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/",
		"VITE_SUPABASE_PROJECT_ID": "mslvhcuxinhqethqemzr",
		"VITE_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_vt5fp_DFLUQQrJuq9F03GA_mVH_BQtI",
		"VITE_SUPABASE_URL": "https://mslvhcuxinhqethqemzr.supabase.co"
	}["VITE_PAYMENTS_CLIENT_TOKEN"];
	if (!token || !configuredPaymentEnvironment()) throw new Error("Os pagamentos ainda não estão disponíveis.");
	if (!stripePromise) stripePromise = loadStripe(token);
	return stripePromise;
}
var readPublicCatalog = createServerFn({ method: "GET" }).handler(createSsrRpc("0a0351741c4946d11b2913c23beaa273dc900c03f9098738a962bade53d0e160"));
var publicCatalogOptions = queryOptions({
	queryKey: ["public-catalog"],
	queryFn: () => readPublicCatalog(),
	staleTime: 15e3
});
var readAdminAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("c494443bc06855812ab9838e28569bc99c0b174e337ef5452f2a6f784c8336c7"));
var readAdminData = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(createSsrRpc("5812ea6d40b3de9e7f076904c2aa0e5810fc052aa263dd5a6e6ef557390129e5"));
var saveCatalogEntry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => catalogEntrySchema.parse(input)).handler(createSsrRpc("b82956bbb719a68a1cc7b087cbe6c979312d917bb64b5e7adf94a00956fd0653"));
var savePlanPrice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => planPriceSchema.parse(input)).handler(createSsrRpc("6522df48e40d3214b4637434e38339f8dee8d6535e2dc93ef0982cdd78f48a0c"));
var saveEpisodeMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	episodeId: stringType().regex(/^[a-z0-9-]+$/).max(80),
	path: stringType().regex(/^episodes\/[a-z0-9-]+\/[a-f0-9-]+\.mp4$/).max(300)
}).parse(input)).handler(createSsrRpc("3aa90661a547be1b0f0545aee382190fa3142e5a376adae331b1740b6a89a9b3"));
var markContactHandled = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	id: stringType().uuid(),
	status: enumType(["new", "handled"])
}).parse(input)).handler(createSsrRpc("e6a8c27943ba6d447203c8d163fb1ba774952c12c46cd77216ff89616291e782"));
function useStudentState() {
	const queryClient = useQueryClient();
	const { data: content } = useSuspenseQuery(publicCatalogOptions);
	const [user, setUser] = (0, import_react.useState)(null);
	const [ready, setReady] = (0, import_react.useState)(false);
	const [accountOpen, setAccountOpen] = (0, import_react.useState)(false);
	const [pending, setPending] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		let mounted = true;
		const sync = async () => {
			const { data } = await supabase.auth.getUser();
			if (mounted) {
				setUser(data.user);
				setReady(true);
			}
		};
		sync();
		const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
			if (event === "SIGNED_OUT") {
				setUser(null);
				queryClient.clear();
			} else if ([
				"SIGNED_IN",
				"USER_UPDATED",
				"PASSWORD_RECOVERY"
			].includes(event)) queueMicrotask(() => void sync());
		});
		return () => {
			mounted = false;
			subscription.unsubscribe();
		};
	}, [queryClient]);
	const favorites = useQuery({
		queryKey: ["favorites", user?.id],
		enabled: !!user,
		queryFn: async () => {
			const { data, error } = await supabase.from("episode_favorites").select("episode_id").order("created_at", { ascending: false });
			if (error) throw error;
			return data.map((row) => row.episode_id);
		}
	});
	const profile = useQuery({
		queryKey: ["profile", user?.id],
		enabled: !!user,
		queryFn: async () => {
			if (!user) return null;
			const { data, error } = await supabase.from("profiles").select("display_name, avatar_path").eq("id", user.id).single();
			if (error) throw error;
			let avatarUrl;
			if (data.avatar_path) avatarUrl = (await supabase.storage.from("student-avatars").createSignedUrl(data.avatar_path, 3600)).data?.signedUrl;
			return {
				...data,
				avatarUrl
			};
		}
	});
	const environment = configuredPaymentEnvironment();
	const admin = useQuery({
		queryKey: ["admin-access", user?.id],
		enabled: !!user,
		queryFn: () => readAdminAccess()
	});
	const access = useQuery({
		queryKey: [
			"plan-access",
			user?.id,
			environment
		],
		enabled: !!user && !!environment,
		refetchInterval: user ? 3e4 : false,
		queryFn: async () => {
			if (!environment) return { hasAccess: false };
			const result = await readAccessPlan({ data: { environment } });
			if ("error" in result) throw new Error(result.error);
			return result;
		}
	});
	const availableVideos = useQuery({
		queryKey: ["available-videos"],
		queryFn: () => listAvailableVideos(),
		staleTime: 3e4
	});
	const hasAccess = !!user && access.data?.hasAccess === true;
	const isLocked = (id) => !isFreeEpisode(id) && !hasAccess;
	const ids = user ? favorites.data ?? [] : [];
	async function toggle(id) {
		if (!user) {
			setAccountOpen(true);
			return;
		}
		if (pending || !content.episodes.some((item) => item.id === id)) return;
		setPending(id);
		setError("");
		try {
			const result = ids.includes(id) ? await supabase.from("episode_favorites").delete().eq("user_id", user.id).eq("episode_id", id) : await supabase.from("episode_favorites").insert({
				user_id: user.id,
				episode_id: id
			});
			if (result.error) throw result.error;
			await queryClient.invalidateQueries({ queryKey: ["favorites", user.id] });
		} catch {
			setError("Não foi possível atualizar sua lista. Tente novamente.");
		} finally {
			setPending(null);
		}
	}
	async function signOut() {
		await queryClient.cancelQueries();
		queryClient.clear();
		await supabase.auth.signOut();
		setAccountOpen(false);
	}
	return {
		user,
		ready,
		accountOpen,
		setAccountOpen,
		pending,
		error,
		toggle,
		ids,
		items: ids.flatMap((id) => content.episodes.filter((item) => item.id === id)),
		favorites,
		profile,
		signOut,
		access,
		hasAccess,
		isLocked,
		availableVideos,
		content,
		planPrice: content.prices[environment ?? "live"],
		isAdmin: admin.data?.allowed === true
	};
}
function StudentProvider({ children }) {
	const value = useStudentState();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentContext.Provider, {
		value,
		children
	});
}
function useStudent() {
	const value = (0, import_react.useContext)(StudentContext);
	if (!value) throw new Error("StudentProvider is required");
	return value;
}
//#endregion
export { useStudent as _, getStripe as a, publicCatalogOptions as c, releaseEpisodePlayback as d, renewEpisodePlayback as f, startEpisodePlayback as g, savePlanPrice as h, createSsrRpc as i, readAdminData as l, saveEpisodeMedia as m, configuredPaymentEnvironment as n, getStripeEnvironment as o, saveCatalogEntry as p, createPlanCheckout as r, markContactHandled as s, StudentProvider as t, readCheckoutResult as u };
