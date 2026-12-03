import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as getRequest } from "./request-response-nEigXSQ3.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-wqW-A2kS.mjs";
import { f as objectType, l as enumType, p as stringType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { t as accessPlan } from "./access-plan-DBjQL9jI.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payments.functions-DaTy8T6q.js
var environmentInput = objectType({ environment: enumType(["sandbox", "live"]) });
var readAccessPlan_createServerFn_handler = createServerRpc({
	id: "074012f77c067d1ea1c87417784318c28e8d323b2207ff2470a06619fb27bdd5",
	name: "readAccessPlan",
	filename: "src/lib/payments.functions.ts"
}, (opts) => readAccessPlan.__executeServer(opts));
var readAccessPlan = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => environmentInput.parse(input)).handler(readAccessPlan_createServerFn_handler, async ({ data, context }) => {
	const { assertPaymentEnvironment } = await import("./payment-environment.server-CvsjJE-3.mjs");
	assertPaymentEnvironment(data.environment);
	const { data: allowed, error } = await context.supabase.rpc("has_episode_access", { p_environment: data.environment });
	if (error) return { error: "Não foi possível consultar seu acesso." };
	return { hasAccess: allowed === true };
});
var createPlanCheckout_createServerFn_handler = createServerRpc({
	id: "ad0e5b8c52322479dc48a512b7be8b00251f50023267a193fdeb87d0088ef74e",
	name: "createPlanCheckout",
	filename: "src/lib/payments.functions.ts"
}, (opts) => createPlanCheckout.__executeServer(opts));
var createPlanCheckout = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => environmentInput.extend({ returnOrigin: stringType().url().max(300) }).parse(input)).handler(createPlanCheckout_createServerFn_handler, async ({ data, context }) => {
	const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server-BJ89B5xk.mjs");
	try {
		const { assertPaymentEnvironment } = await import("./payment-environment.server-CvsjJE-3.mjs");
		assertPaymentEnvironment(data.environment);
		const { data: allowed, error } = await context.supabase.rpc("has_episode_access", { p_environment: data.environment });
		if (error) throw error;
		if (allowed) return { alreadyPurchased: true };
		const request = getRequest();
		const origin = request.headers.get("origin") ?? new URL(request.url).origin;
		if (new URL(data.returnOrigin).origin !== origin) throw new Error("Origem de retorno inválida.");
		const stripe = createStripeClient(data.environment);
		const { data: userData, error: userError } = await context.supabase.auth.getUser();
		if (userError || !userData.user) throw new Error("Entre na sua conta para comprar.");
		const price = (await stripe.prices.list({
			lookup_keys: [accessPlan.priceId],
			active: true,
			limit: 1
		})).data[0];
		const setting = await context.supabase.from("plan_settings").select("amount").eq("environment", data.environment).single();
		if (setting.error || !price || price.type !== "one_time" || price.unit_amount !== setting.data.amount || price.currency !== accessPlan.currency) throw new Error("O preço do plano não está disponível.");
		const product = await stripe.products.retrieve(typeof price.product === "string" ? price.product : price.product.id);
		const { resolveOrCreateCustomer } = await import("./payments.server-DVKLFDDu.mjs");
		const customer = await resolveOrCreateCustomer(stripe, {
			userId: context.userId,
			...userData.user.email ? { email: userData.user.email } : {}
		});
		const session = await stripe.checkout.sessions.create({
			customer,
			customer_update: {
				address: "auto",
				name: "auto"
			},
			line_items: [{
				price: price.id,
				quantity: 1
			}],
			mode: "payment",
			ui_mode: "embedded_page",
			locale: "pt-BR",
			return_url: `${origin}/compra/resultado?session_id={CHECKOUT_SESSION_ID}`,
			payment_intent_data: {
				description: product.name,
				metadata: {
					userId: context.userId,
					priceId: accessPlan.priceId
				}
			},
			metadata: {
				userId: context.userId,
				priceId: accessPlan.priceId,
				managed_payments: "false",
				tax_handling: "seller"
			}
		});
		if (!session.client_secret) throw new Error("Não foi possível abrir o pagamento.");
		return { clientSecret: session.client_secret };
	} catch (error) {
		return { error: getStripeErrorMessage(error) };
	}
});
var readCheckoutResult_createServerFn_handler = createServerRpc({
	id: "2ca95216a71860ca6dbc8060a5144fa2354e6093559596b73b4e885f8fa72b86",
	name: "readCheckoutResult",
	filename: "src/lib/payments.functions.ts"
}, (opts) => readCheckoutResult.__executeServer(opts));
var readCheckoutResult = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => environmentInput.extend({ sessionId: stringType().regex(/^cs_[a-zA-Z0-9_]+$/).max(250) }).parse(input)).handler(readCheckoutResult_createServerFn_handler, async ({ data, context }) => {
	const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server-BJ89B5xk.mjs");
	try {
		const { assertPaymentEnvironment } = await import("./payment-environment.server-CvsjJE-3.mjs");
		assertPaymentEnvironment(data.environment);
		const session = await createStripeClient(data.environment).checkout.sessions.retrieve(data.sessionId);
		if (session.metadata?.["userId"] !== context.userId) return { error: "Esta compra não pertence à sua conta." };
		const { reconcilePurchase } = await import("./payments.server-DVKLFDDu.mjs");
		return { status: await reconcilePurchase(session, data.environment, session.status === "expired" ? "expired" : "pending") ?? "pending" };
	} catch (error) {
		return { error: getStripeErrorMessage(error) };
	}
});
//#endregion
export { createPlanCheckout_createServerFn_handler, readAccessPlan_createServerFn_handler, readCheckoutResult_createServerFn_handler };
