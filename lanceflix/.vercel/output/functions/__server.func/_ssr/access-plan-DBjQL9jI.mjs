//#region node_modules/.nitro/vite/services/ssr/assets/access-plan-DBjQL9jI.js
var accessPlan = {
	productId: "bastidores_do_leilao",
	priceId: "bastidores_permanente",
	title: "Bastidores do Leilão · Acesso permanente",
	amount: 4700,
	currency: "brl",
	recurring: false,
	expiresAt: null,
	simultaneousDevices: 1,
	freeEpisodeId: "caminho"
};
function environmentFromToken(token) {
	if (token?.startsWith("pk_test_")) return "sandbox";
	if (token?.startsWith("pk_live_")) return "live";
	return null;
}
function isFreeEpisode(id) {
	return id === accessPlan.freeEpisodeId;
}
function purchaseGrantsAccess(purchase, environment) {
	return purchase.status === "paid" && purchase.price_id === accessPlan.priceId && purchase.environment === environment;
}
function settledPurchaseStatus(payment) {
	if (payment.refunded) return "refunded";
	if (payment.disputed) return "disputed";
	return payment.paid ? "paid" : "pending";
}
//#endregion
export { settledPurchaseStatus as a, purchaseGrantsAccess as i, environmentFromToken as n, isFreeEpisode as r, accessPlan as t };
