import { z } from "zod";
import { properties } from "./catalog";

export const purchaseGoalsSchema = z.object({
  goals: z.string().trim().min(15, "Conte um pouco mais sobre sua compra.").max(2000, "Use até 2.000 caracteres."),
});

export const purchasePlanSchema = z.object({
  summary: z.string().min(1).max(1200),
  recommendations: z.array(z.object({
    catalogId: z.string().min(1).max(80),
    reason: z.string().min(1).max(1000),
  })).max(4),
  nextSteps: z.array(z.string().min(1).max(800)).min(1).max(6),
  questions: z.array(z.string().min(1).max(500)).max(3),
});

export type PurchasePlan = z.infer<typeof purchasePlanSchema>;
export type PurchaseResult = { plan: PurchasePlan; error?: never } | { error: string; plan?: never };

export function parsePurchasePlan(text: string, allowedIds: string[] = properties.map(item => item.id)): PurchasePlan {
  const plan = purchasePlanSchema.parse(JSON.parse(text));
  if (plan.recommendations.some(item => !allowedIds.includes(item.catalogId))) throw new Error("Seleção fora do catálogo");
  return { ...plan, recommendations: plan.recommendations.filter((item, index, all) => all.findIndex((other) => other.catalogId === item.catalogId) === index) };
}