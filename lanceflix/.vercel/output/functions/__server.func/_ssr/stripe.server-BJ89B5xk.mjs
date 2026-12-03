import { t as Stripe } from "../_libs/stripe.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/stripe.server-BJ89B5xk.js
var getEnv = (key) => {
	const value = process.env[key];
	if (!value) throw new Error(`${key} is not configured`);
	return value;
};
var GATEWAY_STRIPE_BASE = "https://connector-gateway.lovable.dev/stripe";
function getConnectionApiKey(env) {
	return env === "sandbox" ? getEnv("STRIPE_SANDBOX_API_KEY") : getEnv("STRIPE_LIVE_API_KEY");
}
function createStripeClient(env) {
	const connectionApiKey = getConnectionApiKey(env);
	const lovableApiKey = getEnv("LOVABLE_API_KEY");
	return new Stripe(connectionApiKey, {
		apiVersion: "2026-03-25.dahlia",
		httpClient: Stripe.createFetchHttpClient((input, init) => {
			const gatewayUrl = (input instanceof Request ? input.url : input.toString()).replace("https://api.stripe.com", GATEWAY_STRIPE_BASE);
			return fetch(gatewayUrl, {
				...init,
				headers: {
					...Object.fromEntries(new Headers(init?.headers ?? (input instanceof Request ? input.headers : void 0)).entries()),
					"X-Connection-Api-Key": connectionApiKey,
					"Lovable-API-Key": lovableApiKey
				}
			});
		})
	});
}
function getStripeErrorMessage(error) {
	if (error && typeof error === "object") {
		const stripeError = error;
		const message = stripeError.raw?.message ?? stripeError.message;
		if (message) {
			const details = [
				stripeError.raw?.type ?? stripeError.type,
				stripeError.raw?.code ?? stripeError.code,
				stripeError.raw?.decline_code ?? stripeError.decline_code,
				stripeError.raw?.param ?? stripeError.param,
				stripeError.raw?.requestId ?? stripeError.requestId
			].filter(Boolean);
			return details.length ? `${message} (${details.join(", ")})` : message;
		}
	}
	return "Stripe request failed";
}
async function verifyWebhook(request, environment) {
	const signature = request.headers.get("stripe-signature");
	const body = await request.text();
	const secret = environment === "sandbox" ? getEnv("PAYMENTS_SANDBOX_WEBHOOK_SECRET") : getEnv("PAYMENTS_LIVE_WEBHOOK_SECRET");
	if (!signature || !body) throw new Error("Missing webhook signature");
	return createStripeClient(environment).webhooks.constructEventAsync(body, signature, secret, 300, Stripe.createSubtleCryptoProvider());
}
//#endregion
export { createStripeClient, getStripeErrorMessage, verifyWebhook };
