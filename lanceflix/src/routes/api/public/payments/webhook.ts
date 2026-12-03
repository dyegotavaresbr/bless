import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/public/payments/webhook")({
  staticData: { sitemap: false },
  server: { handlers: { POST: async ({ request }) => {
    const environment = new URL(request.url).searchParams.get("env");
    if (environment !== "sandbox" && environment !== "live") return new Response("Invalid environment", { status: 400 });
    const { verifyWebhook, createStripeClient } = await import("@/lib/stripe.server");
    let event;
    try { event = await verifyWebhook(request, environment); }
    catch { return new Response("Invalid signature", { status: 400 }); }
    if (event.livemode !== (environment === "live")) return new Response("Wrong environment", { status: 400 });
    try {
      const { reconcilePurchase, revokeChargePurchase } = await import("@/lib/payments.server");
      switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded":
          await reconcilePurchase(event.data.object, environment);
          break;
        case "checkout.session.async_payment_failed":
          await reconcilePurchase(event.data.object, environment, "failed");
          break;
        case "checkout.session.expired":
          await reconcilePurchase(event.data.object, environment, "expired");
          break;
        case "charge.refunded":
          if (event.data.object.refunded) await revokeChargePurchase(event.data.object, environment, "refunded");
          break;
        case "charge.dispute.created": {
          const stripe = createStripeClient(environment);
          const chargeId = typeof event.data.object.charge === "string" ? event.data.object.charge : event.data.object.charge.id;
          await revokeChargePurchase(await stripe.charges.retrieve(chargeId), environment, "disputed");
          break;
        }
        default: break;
      }
      return Response.json({ received: true });
    } catch (error) {
      console.error("Payment processing failed", error instanceof Error ? error.message : "Unknown error");
      return new Response("Payment processing failed", { status: 500 });
    }
  } } },
});