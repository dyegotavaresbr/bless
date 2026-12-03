import { describe, expect, it } from "vitest";
import { parsePurchasePlan, purchaseGoalsSchema } from "./purchase-recommendations";

describe("Purchase goal recommendations", () => {
  it("accepts a buyer's purchase objectives", () => {
    expect(purchaseGoalsSchema.parse({ goals: "  Quero comprar para morar até R$ 150 mil.  " }).goals).toBe("Quero comprar para morar até R$ 150 mil.");
  });
  it("rejects a recommendation not present in the offers catalog", () => {
    expect(() => parsePurchasePlan(JSON.stringify({ summary: "Plano", recommendations: [{ catalogId: "imovel-inventado", reason: "Teste" }], nextSteps: ["Conferir edital"], questions: [] }))).toThrow();
  });
  it("resolves authorized offer IDs and preserves the model's next steps", () => {
    const plan = parsePurchasePlan(JSON.stringify({ summary: "Compra com crédito", recommendations: [{ catalogId: "financiamento", reason: "Avaliar crédito" }], nextSteps: ["Conferir edital e aprovação de crédito"], questions: [] }));
    expect(plan.recommendations[0]?.catalogId).toBe("financiamento");
    expect(plan.nextSteps).toEqual(["Conferir edital e aprovação de crédito"]);
  });
});