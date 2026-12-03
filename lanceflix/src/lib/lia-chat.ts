import { z } from "zod";

// Conversa com a Lia, a agente de IA do Lanceflix. O histórico vem do navegador e é tratado como dado.
export const liaMessageSchema = z.object({
  role: z.enum(["user", "assistant"]),
  content: z.string().trim().min(1).max(2000),
});

export const liaChatInputSchema = z.object({
  messages: z.array(liaMessageSchema).min(1, "Escreva sua pergunta.").max(20)
    .refine((messages) => messages.at(-1)?.role === "user", "A última mensagem deve ser sua."),
});

export const liaReplySchema = z.object({
  reply: z.string().min(1).max(1500),
  recommendations: z.array(z.object({ catalogId: z.string().min(1).max(80), reason: z.string().min(1).max(400) })).max(3),
  suggestions: z.array(z.string().min(1).max(80)).max(3),
  handoff: z.boolean(),
});

export type LiaMessage = z.infer<typeof liaMessageSchema>;
export type LiaReply = z.infer<typeof liaReplySchema>;
export type LiaChatResult = { reply: LiaReply; error?: never } | { error: string; reply?: never };

/** Valida a resposta do modelo e descarta seleções fora do catálogo publicado. */
export function parseLiaReply(text: string, allowedIds: string[]): LiaReply {
  const reply = liaReplySchema.parse(JSON.parse(text));
  const seen = new Set<string>();
  return {
    ...reply,
    recommendations: reply.recommendations.filter((item) => allowedIds.includes(item.catalogId) && !seen.has(item.catalogId) && !!seen.add(item.catalogId)),
  };
}

export const liaGreeting = "Oi! Eu sou a Lia, a assistente de IA do Lanceflix. Posso explicar como funciona um leilão de imóveis, estimar custos além do lance, indicar episódios e seleções do catálogo. Por onde quer começar?";

export const liaStarters = [
  "Quero comprar meu primeiro imóvel de leilão",
  "Quanto custa além do lance?",
  "Qual episódio devo assistir primeiro?",
  "Como funciona a mentoria?",
];
