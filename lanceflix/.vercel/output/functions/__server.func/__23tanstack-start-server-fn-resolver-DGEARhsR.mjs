//#region node_modules/.nitro/vite/services/ssr/assets/__23tanstack-start-server-fn-resolver-DGEARhsR.js
var manifest = {
	"074012f77c067d1ea1c87417784318c28e8d323b2207ff2470a06619fb27bdd5": {
		functionName: "readAccessPlan_createServerFn_handler",
		importer: () => import("./_ssr/payments.functions-DaTy8T6q.mjs")
	},
	"086b63fd94ff327e28b3cc4d10eae4a97010bb30664e7a7ce8938390f8c4829d": {
		functionName: "releaseEpisodePlayback_createServerFn_handler",
		importer: () => import("./_ssr/playback.functions-BH6awf5y.mjs")
	},
	"0a0351741c4946d11b2913c23beaa273dc900c03f9098738a962bade53d0e160": {
		functionName: "readPublicCatalog_createServerFn_handler",
		importer: () => import("./_ssr/public-catalog.functions-ZcfN_oDF.mjs")
	},
	"167c09ed9a5d9daa225d58a4037bfff6a143a24a493766c075a4571e4ae8a75b": {
		functionName: "listAvailableVideos_createServerFn_handler",
		importer: () => import("./_ssr/playback.functions-BH6awf5y.mjs")
	},
	"2ca95216a71860ca6dbc8060a5144fa2354e6093559596b73b4e885f8fa72b86": {
		functionName: "readCheckoutResult_createServerFn_handler",
		importer: () => import("./_ssr/payments.functions-DaTy8T6q.mjs")
	},
	"3aa90661a547be1b0f0545aee382190fa3142e5a376adae331b1740b6a89a9b3": {
		functionName: "saveEpisodeMedia_createServerFn_handler",
		importer: () => import("./_ssr/admin.functions-Z7z1kO4L.mjs")
	},
	"3eb3015935c56e4c6b121b87d04f999330a41fe598df128ff5955e9e74a824be": {
		functionName: "sendLiaContact_createServerFn_handler",
		importer: () => import("./_ssr/lia-contact.functions-BlBqLSV8.mjs")
	},
	"5812ea6d40b3de9e7f076904c2aa0e5810fc052aa263dd5a6e6ef557390129e5": {
		functionName: "readAdminData_createServerFn_handler",
		importer: () => import("./_ssr/admin.functions-Z7z1kO4L.mjs")
	},
	"6522df48e40d3214b4637434e38339f8dee8d6535e2dc93ef0982cdd78f48a0c": {
		functionName: "savePlanPrice_createServerFn_handler",
		importer: () => import("./_ssr/admin.functions-Z7z1kO4L.mjs")
	},
	"6e8661b5c0a49f02b0d2b8993f2f069fffb487255302e9db9549d88aa58557e1": {
		functionName: "renewEpisodePlayback_createServerFn_handler",
		importer: () => import("./_ssr/playback.functions-BH6awf5y.mjs")
	},
	"ad0e5b8c52322479dc48a512b7be8b00251f50023267a193fdeb87d0088ef74e": {
		functionName: "createPlanCheckout_createServerFn_handler",
		importer: () => import("./_ssr/payments.functions-DaTy8T6q.mjs")
	},
	"afb67e7423261596b974b1693bce19d9f416cd8cdde98cd64089ab0e4f1fabbc": {
		functionName: "startEpisodePlayback_createServerFn_handler",
		importer: () => import("./_ssr/playback.functions-BH6awf5y.mjs")
	},
	"b18e916b36edbc4785f94ffbc443b010d1e80a56c2a7d991d961120be001b285": {
		functionName: "recommendPurchase_createServerFn_handler",
		importer: () => import("./_ssr/purchase-recommendations.functions-CgX_-X97.mjs")
	},
	"b82956bbb719a68a1cc7b087cbe6c979312d917bb64b5e7adf94a00956fd0653": {
		functionName: "saveCatalogEntry_createServerFn_handler",
		importer: () => import("./_ssr/admin.functions-Z7z1kO4L.mjs")
	},
	"c494443bc06855812ab9838e28569bc99c0b174e337ef5452f2a6f784c8336c7": {
		functionName: "readAdminAccess_createServerFn_handler",
		importer: () => import("./_ssr/admin.functions-Z7z1kO4L.mjs")
	},
	"e6a8c27943ba6d447203c8d163fb1ba774952c12c46cd77216ff89616291e782": {
		functionName: "markContactHandled_createServerFn_handler",
		importer: () => import("./_ssr/admin.functions-Z7z1kO4L.mjs")
	}
};
async function getServerFnById(id, access) {
	const serverFnInfo = manifest[id];
	if (!serverFnInfo) throw new Error("Server function info not found for " + id);
	const fnModule = serverFnInfo.module ??= await serverFnInfo.importer();
	if (!fnModule) throw new Error("Server function module not resolved for " + id);
	const action = fnModule[serverFnInfo.functionName];
	if (!action) throw new Error("Server function module export not resolved for serverFn ID: " + id);
	return action;
}
//#endregion
export { getServerFnById as t };
