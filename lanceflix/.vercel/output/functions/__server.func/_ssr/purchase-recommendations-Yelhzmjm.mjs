import { l as properties } from "./catalog-D5xuvLsm.mjs";
import { f as objectType, p as stringType, s as arrayType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/purchase-recommendations-Yelhzmjm.js
var purchaseGoalsSchema = objectType({ goals: stringType().trim().min(15, "Conte um pouco mais sobre sua compra.").max(2e3, "Use até 2.000 caracteres.") });
var purchasePlanSchema = objectType({
	summary: stringType().min(1).max(1200),
	recommendations: arrayType(objectType({
		catalogId: stringType().min(1).max(80),
		reason: stringType().min(1).max(1e3)
	})).max(4),
	nextSteps: arrayType(stringType().min(1).max(800)).min(1).max(6),
	questions: arrayType(stringType().min(1).max(500)).max(3)
});
function parsePurchasePlan(text, allowedIds = properties.map((item) => item.id)) {
	const plan = purchasePlanSchema.parse(JSON.parse(text));
	if (plan.recommendations.some((item) => !allowedIds.includes(item.catalogId))) throw new Error("Seleção fora do catálogo");
	return {
		...plan,
		recommendations: plan.recommendations.filter((item, index, all) => all.findIndex((other) => other.catalogId === item.catalogId) === index)
	};
}
//#endregion
export { purchaseGoalsSchema as n, parsePurchasePlan as t };
