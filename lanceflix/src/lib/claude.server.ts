import Anthropic from "@anthropic-ai/sdk";

// Modelo da Lia e do orientador de compra.
export const CLAUDE_MODEL = "claude-opus-5-5";

let client: Anthropic | undefined;
export function getClaude(): Anthropic {
  if (!process.env["ANTHROPIC_API_KEY"]) throw new Error("ANTHROPIC_API_KEY is not configured");
  client ??= new Anthropic();
  return client;
}

/** Chamada com saída JSON estruturada; devolve o texto JSON ou um código de erro. */
export async function claudeJson(opts: {
  system: string;
  messages: Anthropic.Beta.BetaMessageParam[];
  schema: Record<string, unknown>;
  maxTokens: number;
}): Promise<{ text: string } | { error: "refusal" | "rate_limit" | "credits" | "unavailable" | "incomplete" }> {
  try {
    const response = await getClaude().beta.messages.create({
      model: CLAUDE_MODEL,
      max_tokens: opts.maxTokens,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: { type: "json_schema", schema: opts.schema } },
      system: opts.system,
      messages: opts.messages,
    });
    if (response.stop_reason === "refusal") return { error: "refusal" };
    if (response.stop_reason === "max_tokens") return { error: "incomplete" };
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    return text ? { text } : { error: "incomplete" };
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return { error: "rate_limit" };
    if (error instanceof Anthropic.APIError) {
      console.error("Claude API error", { status: error.status });
      if (error.status === 402) return { error: "credits" };
    } else console.error("Claude unavailable", error instanceof Error ? error.message : "");
    return { error: "unavailable" };
  }
}
