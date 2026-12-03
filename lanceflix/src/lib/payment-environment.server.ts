import { environmentFromToken, type PaymentEnvironment } from "./access-plan";

// A caller cannot use a test purchase to open premium videos in the live app.
export function assertPaymentEnvironment(environment: PaymentEnvironment) {
  if (environmentFromToken(import.meta.env['VITE_PAYMENTS_CLIENT_TOKEN']) !== environment) {
    throw new Error("Os pagamentos ainda não estão disponíveis neste ambiente.");
  }
}