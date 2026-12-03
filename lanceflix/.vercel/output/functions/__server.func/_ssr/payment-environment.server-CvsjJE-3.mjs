import { n as environmentFromToken } from "./access-plan-DBjQL9jI.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-environment.server-CvsjJE-3.js
function assertPaymentEnvironment(environment) {
	if (environmentFromToken({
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
	}["VITE_PAYMENTS_CLIENT_TOKEN"]) !== environment) throw new Error("Os pagamentos ainda não estão disponíveis neste ambiente.");
}
//#endregion
export { assertPaymentEnvironment };
