export const accessPlan = {
  productId: "bastidores_do_leilao",
  priceId: "bastidores_permanente",
  title: "Bastidores do Leilão · Acesso permanente",
  amount: 4700,
  currency: "brl",
  recurring: false,
  expiresAt: null,
  simultaneousDevices: 1,
  freeEpisodeId: "caminho",
} as const;

export type PaymentEnvironment = "sandbox" | "live";
export type PurchaseStatus = "pending" | "paid" | "failed" | "expired" | "refunded" | "disputed";

export function environmentFromToken(token: string | undefined): PaymentEnvironment | null {
  if (token?.startsWith("pk_test_")) return "sandbox";
  if (token?.startsWith("pk_live_")) return "live";
  return null;
}

export function isFreeEpisode(id: string) { return id === accessPlan.freeEpisodeId; }

export function purchaseGrantsAccess(purchase: { status: string; price_id: string; environment: string }, environment: PaymentEnvironment) {
  return purchase.status === "paid" && purchase.price_id === accessPlan.priceId && purchase.environment === environment;
}

export function mayAcquireDevice(active: { deviceHash: string; expiresAt: number } | null, deviceHash: string, now: number) {
  return !active || active.expiresAt <= now || active.deviceHash === deviceHash;
}

export function settledPurchaseStatus(payment: { paid: boolean; refunded: boolean; disputed: boolean }): PurchaseStatus {
  if (payment.refunded) return "refunded";
  if (payment.disputed) return "disputed";
  return payment.paid ? "paid" : "pending";
}