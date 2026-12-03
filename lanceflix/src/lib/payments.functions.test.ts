import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createSession: vi.fn(),
  hasAccess: vi.fn(),
  getUser: vi.fn(),
}));

vi.mock("@tanstack/react-start", () => ({
  createServerFn: () => {
    const builder = {
      middleware: () => builder,
      inputValidator: () => builder,
      handler: (handler: (input: unknown) => Promise<unknown>) => handler,
    };
    return builder;
  },
}));
vi.mock("@tanstack/react-start/server", () => ({
  getRequest: () => new Request("https://lanceflix.example/comprar", { headers: { origin: "https://lanceflix.example" } }),
}));
vi.mock("@/integrations/supabase/auth-middleware", () => ({ requireSupabaseAuth: {} }));
vi.mock("./payment-environment.server", () => ({ assertPaymentEnvironment: vi.fn() }));
vi.mock("./payments.server", () => ({ resolveOrCreateCustomer: vi.fn().mockResolvedValue("cus_verified_student") }));
vi.mock("./stripe.server", () => ({
  getStripeErrorMessage: (error: unknown) => error instanceof Error ? error.message : "Stripe request failed",
  createStripeClient: () => ({
    prices: { list: vi.fn().mockResolvedValue({ data: [{ id: "price_permanent", type: "one_time", unit_amount: 4700, currency: "brl", product: "prod_series" }] }) },
    products: { retrieve: vi.fn().mockResolvedValue({ name: "Bastidores do Leilão" }) },
    checkout: { sessions: { create: mocks.createSession } },
  }),
}));

import { createPlanCheckout } from "./payments.functions";

describe("Permanent plan checkout policy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.createSession.mockResolvedValue({ client_secret: "test_client_secret" });
    mocks.hasAccess.mockResolvedValue({ data: false, error: null });
    mocks.getUser.mockResolvedValue({ data: { user: { id: "verified-student", email: "student@example.test" } }, error: null });
  });

  it("leaves all tax handling with the seller as explicitly approved", async () => {
    // Call the captured handler, with the identity normally supplied by auth middleware.
    const handler = createPlanCheckout as unknown as (input: {
      data: { environment: "sandbox"; returnOrigin: string };
      context: { userId: string; supabase: { rpc: typeof mocks.hasAccess; auth: { getUser: typeof mocks.getUser }; from: () => unknown } };
    }) => Promise<unknown>;
    await handler({
      data: { environment: "sandbox", returnOrigin: "https://lanceflix.example" },
      context: { userId: "verified-student", supabase: { rpc: mocks.hasAccess, auth: { getUser: mocks.getUser }, from: () => ({ select: () => ({ eq: () => ({ single: async () => ({ data: { amount: 4700 }, error: null }) }) }) }) } },
    });
    expect(mocks.createSession).toHaveBeenCalledTimes(1);
    const params = mocks.createSession.mock.calls[0]?.[0];
    expect(params).toMatchObject({ mode: "payment", metadata: { tax_handling: "seller", managed_payments: "false" } });
    expect(params).not.toHaveProperty("automatic_tax");
    expect(params).not.toHaveProperty("managed_payments");
  });
});