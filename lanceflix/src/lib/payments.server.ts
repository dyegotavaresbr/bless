import type Stripe from "stripe";
import { accessPlan, settledPurchaseStatus, type PurchaseStatus } from "./access-plan";
import { createStripeClient, type StripeEnv } from "./stripe.server";

async function resolveOrCreateCustomer(
  stripe: ReturnType<typeof createStripeClient>,
  options: { email?: string; userId?: string },
): Promise<string> {
  if (options.userId && !/^[a-zA-Z0-9_-]+$/.test(options.userId)) {
    throw new Error("Invalid userId");
  }
  if (options.userId) {
    const found = await stripe.customers.search({
      query: `metadata['userId']:'${options.userId}'`,
      limit: 1,
    });
    const customer = found.data[0];
    if (customer) return customer.id;
  }
  if (options.email) {
    const existing = await stripe.customers.list({ email: options.email, limit: 1 });
    const customer = existing.data[0];
    if (customer) {
      if (options.userId && customer.metadata?.['userId'] !== options.userId) {
        await stripe.customers.update(customer.id, {
          metadata: { ...customer.metadata, userId: options.userId },
        });
      }
      return customer.id;
    }
  }
  const created = await stripe.customers.create({
    ...(options.email && { email: options.email }),
    ...(options.userId && { metadata: { userId: options.userId } }),
  });
  return created.id;
}
export { resolveOrCreateCustomer };

export async function reconcilePurchase(session: Stripe.Checkout.Session, environment: StripeEnv, fallbackStatus: PurchaseStatus = "pending") {
  const userId = session.metadata?.['userId'];
  if (!userId || !/^[0-9a-f-]{36}$/i.test(userId) || session.metadata?.['priceId'] !== accessPlan.priceId || session.mode !== "payment" || session.livemode !== (environment === "live")) return null;
  const stripe = createStripeClient(environment);
  const lines = await stripe.checkout.sessions.listLineItems(session.id, { limit: 2, expand: ["data.price"] });
  const line = lines.data[0];
  if (lines.data.length !== 1 || line?.quantity !== 1 || (line.price?.lookup_key !== accessPlan.priceId && line.price?.metadata?.['lovable_external_id'] !== accessPlan.priceId)) throw new Error("Purchase does not match the access plan");
  const intentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
  let status: PurchaseStatus = fallbackStatus;
  if (intentId) {
    const intent = await stripe.paymentIntents.retrieve(intentId, { expand: ["latest_charge"] });
    const charge = typeof intent.latest_charge === "string" ? await stripe.charges.retrieve(intent.latest_charge) : intent.latest_charge;
    status = settledPurchaseStatus({ paid: session.payment_status === "paid" && intent.status === "succeeded", refunded: !!charge?.refunded, disputed: !!charge?.disputed });
    if (status === "pending" && (fallbackStatus === "failed" || fallbackStatus === "expired")) status = fallbackStatus;
  }
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const result = await supabaseAdmin.from("episode_purchases").upsert({
    environment, checkout_session_id: session.id, user_id: userId, price_id: accessPlan.priceId,
    payment_intent_id: intentId ?? null, status, amount_total: session.amount_total, currency: session.currency,
    updated_at: new Date().toISOString(),
  }, { onConflict: "environment,checkout_session_id" }).select("status").single();
  if (result.error) throw result.error;
  return result.data.status as PurchaseStatus;
}

export async function revokeChargePurchase(charge: Stripe.Charge, environment: StripeEnv, status: "refunded" | "disputed") {
  const intentId = typeof charge.payment_intent === "string" ? charge.payment_intent : charge.payment_intent?.id;
  if (!intentId) return;
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { error } = await supabaseAdmin.from("episode_purchases").update({ status, updated_at: new Date().toISOString() }).eq("environment", environment).eq("payment_intent_id", intentId);
  if (error) throw error;
}