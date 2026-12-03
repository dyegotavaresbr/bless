import { describe, expect, it } from "vitest";
import { calculateInvestment, defaultInvestment, maxBidFor } from "./investment";

describe("calculateInvestment", () => {
  it("mantém as despesas de aquisição da regra original (5% + 3% + 5% + R$ 15 mil)", () => {
    const result = calculateInvestment({ ...defaultInvestment, months: 0, monthlyCost: 0 });
    expect(result.acquisitionCosts).toBe(180_000 * 0.13 + 15_000);
    expect(result.investment).toBe(218_400);
    expect(result.grossMargin).toBe(101_600);
  });

  it("inclui manutenção, corretagem e imposto sobre o ganho", () => {
    const result = calculateInvestment(defaultInvestment);
    expect(result.holdingCosts).toBe(4_800);
    expect(result.investment).toBe(223_200);
    expect(result.saleCosts).toBe(19_200);
    expect(result.tax).toBeCloseTo(77_600 * 0.15);
    expect(result.netProfit).toBeCloseTo(77_600 * 0.85);
    expect(result.roi).toBeCloseTo(65_960 / 223_200);
    expect(result.discount).toBeCloseTo(1 - 180_000 / 320_000);
  });

  it("não cobra imposto quando há prejuízo", () => {
    const result = calculateInvestment({ ...defaultInvestment, bid: 300_000 });
    expect(result.tax).toBe(0);
    expect(result.netProfit).toBeLessThan(0);
  });

  it("ignora valores inválidos ou negativos", () => {
    const result = calculateInvestment({ ...defaultInvestment, bid: Number.NaN, reserve: -10, months: -2 });
    expect(result.investment).toBe(0);
  });
});

describe("maxBidFor", () => {
  it("encontra o lance que entrega a meta de retorno", () => {
    const maxBid = maxBidFor(defaultInvestment);
    const atLimit = calculateInvestment({ ...defaultInvestment, bid: maxBid });
    const above = calculateInvestment({ ...defaultInvestment, bid: maxBid + 1_000 });
    expect(atLimit.roi).toBeGreaterThanOrEqual(0.2);
    expect(above.roi).toBeLessThan(0.2);
  });

  it("nunca é negativo", () => {
    expect(maxBidFor({ ...defaultInvestment, marketValue: 1_000 })).toBe(0);
  });
});
