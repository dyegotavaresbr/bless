import { loadStripe, type Stripe } from "@stripe/stripe-js";
import { environmentFromToken } from "./access-plan";

export function configuredPaymentEnvironment() {
  return environmentFromToken(import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN']);
}

export function getStripeEnvironment() {
  const environment = configuredPaymentEnvironment();
  if (!environment) throw new Error("Os pagamentos reais ainda não estão disponíveis. Tente novamente mais tarde.");
  return environment;
}

let stripePromise: Promise<Stripe | null> | null = null;
export function getStripe() {
  const token = import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN'];
  if (!token || !configuredPaymentEnvironment()) throw new Error("Os pagamentos ainda não estão disponíveis.");
  if (!stripePromise) stripePromise = loadStripe(token);
  return stripePromise;
}