import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { accessPlan } from "./access-plan";

const environmentInput = z.object({ environment: z.enum(["sandbox", "live"]) });

export const readAccessPlan = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => environmentInput.parse(input))
  .handler(async ({ data, context }) => {
    const { assertPaymentEnvironment } = await import("./payment-environment.server");
    assertPaymentEnvironment(data.environment);
    const { data: allowed, error } = await context.supabase.rpc("has_episode_access", { p_environment: data.environment });
    if (error) return { error: "Não foi possível consultar seu acesso." };
    return { hasAccess: allowed === true };
  });

export const createPlanCheckout = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => environmentInput.extend({ returnOrigin: z.string().url().max(300) }).parse(input))
  .handler(async ({ data, context }) => {
    const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server");
    try {
      const { assertPaymentEnvironment } = await import("./payment-environment.server");
      assertPaymentEnvironment(data.environment);
      const { data: allowed, error } = await context.supabase.rpc("has_episode_access", { p_environment: data.environment });
      if (error) throw error;
      if (allowed) return { alreadyPurchased: true as const };
      const request = getRequest();
      const origin = request.headers.get("origin") ?? new URL(request.url).origin;
      if (new URL(data.returnOrigin).origin !== origin) throw new Error("Origem de retorno inválida.");
      const stripe = createStripeClient(data.environment);
      const { data: userData, error: userError } = await context.supabase.auth.getUser();
      if (userError || !userData.user) throw new Error("Entre na sua conta para comprar.");
      const prices = await stripe.prices.list({ lookup_keys: [accessPlan.priceId], active: true, limit: 1 });
      const price = prices.data[0];
      const setting = await context.supabase.from("plan_settings").select("amount").eq("environment",data.environment).single();
      if (setting.error || !price || price.type !== "one_time" || price.unit_amount !== setting.data.amount || price.currency !== accessPlan.currency) throw new Error("O preço do plano não está disponível.");
      const product = await stripe.products.retrieve(typeof price.product === "string" ? price.product : price.product.id);
      const { resolveOrCreateCustomer } = await import("./payments.server");
      const customer = await resolveOrCreateCustomer(stripe, { userId: context.userId, ...(userData.user.email ? { email: userData.user.email } : {}) });
      const session = await stripe.checkout.sessions.create({
        customer, customer_update: { address: "auto", name: "auto" },
        line_items: [{ price: price.id, quantity: 1 }], mode: "payment", ui_mode: "embedded_page", locale: "pt-BR",
        return_url: `${origin}/compra/resultado?session_id={CHECKOUT_SESSION_ID}`,
        payment_intent_data: { description: product.name, metadata: { userId: context.userId, priceId: accessPlan.priceId } },
        metadata: { userId: context.userId, priceId: accessPlan.priceId, managed_payments: "false", tax_handling: "seller" },
      });
      if (!session.client_secret) throw new Error("Não foi possível abrir o pagamento.");
      return { clientSecret: session.client_secret };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });

export const readCheckoutResult = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => environmentInput.extend({ sessionId: z.string().regex(/^cs_[a-zA-Z0-9_]+$/).max(250) }).parse(input))
  .handler(async ({ data, context }) => {
    const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server");
    try {
      const { assertPaymentEnvironment } = await import("./payment-environment.server");
      assertPaymentEnvironment(data.environment);
      const stripe = createStripeClient(data.environment);
      const session = await stripe.checkout.sessions.retrieve(data.sessionId);
      if (session.metadata?.['userId'] !== context.userId) return { error: "Esta compra não pertence à sua conta." };
      const { reconcilePurchase } = await import("./payments.server");
      const status = await reconcilePurchase(session, data.environment, session.status === "expired" ? "expired" : "pending");
      return { status: status ?? "pending" };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });