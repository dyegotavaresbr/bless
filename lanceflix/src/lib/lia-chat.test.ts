import { describe, expect, it } from "vitest";
import { liaChatInputSchema, parseLiaReply } from "./lia-chat";

describe("parseLiaReply", () => {
  it("descarta seleções fora do catálogo e repetidas", () => {
    const reply = parseLiaReply(JSON.stringify({
      reply: "Veja estas seleções.",
      recommendations: [{ catalogId: "a", reason: "x" }, { catalogId: "zzz", reason: "y" }, { catalogId: "a", reason: "z" }],
      suggestions: ["E o ITBI?"], handoff: false,
    }), ["a", "b"]);
    expect(reply.recommendations).toEqual([{ catalogId: "a", reason: "x" }]);
  });

  it("rejeita resposta fora do formato", () => {
    expect(() => parseLiaReply(JSON.stringify({ reply: "" }), [])).toThrow();
  });
});

describe("liaChatInputSchema", () => {
  it("exige que a última mensagem seja do usuário", () => {
    expect(liaChatInputSchema.safeParse({ messages: [{ role: "assistant", content: "Oi" }] }).success).toBe(false);
    expect(liaChatInputSchema.safeParse({ messages: [{ role: "assistant", content: "Oi" }, { role: "user", content: "Olá" }] }).success).toBe(true);
  });
});
