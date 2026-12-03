import { configuredPaymentEnvironment } from "@/lib/stripe";

export function PaymentTestModeBanner() {
  const environment = configuredPaymentEnvironment();
  if (environment === "live") return null;
  return <div role="status" className="border-b border-border bg-secondary px-5 py-3 text-center text-sm text-secondary-foreground">
    {environment === "sandbox" ? "Pagamento em teste · Nenhum valor real será cobrado." : "As compras ainda não estão disponíveis."}
  </div>;
}