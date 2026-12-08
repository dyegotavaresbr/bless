import Anthropic from "@anthropic-ai/sdk";
import { getRequest } from "@tanstack/react-start/server";

// Modelo da Lia e do orientador de compra.
export const CLAUDE_MODEL = "claude-opus-5-5";
// Pelo Vercel AI Gateway usamos o Haiku, que cabe no crédito grátis mensal (limite de US$ 5 na Vercel).
export const GATEWAY_MODEL = "anthropic/claude-haiku-5.5";
const GATEWAY_URL = "https://ai-gateway.vercel.sh";

let directClient: Anthropic | undefined;

/** Token do gateway: chave própria (AI_GATEWAY_API_KEY) ou o token OIDC que a Vercel injeta em cada requisição. */
function gatewayToken(): string | undefined {
  if (process.env["AI_GATEWAY_API_KEY"]) return process.env["AI_GATEWAY_API_KEY"];
  try {
    const header = getRequest()?.headers.get("x-vercel-oidc-token");
    if (header) return header;
  } catch {
    // fora de uma requisição
  }
  return process.env["VERCEL_OIDC_TOKEN"] || undefined;
}

function resolveClient(): { client: Anthropic; gateway: boolean } {
  // A API direta da Anthropic tem prioridade quando há chave própria.
  if (process.env["ANTHROPIC_API_KEY"]) {
    directClient ??= new Anthropic();
    return { client: directClient, gateway: false };
  }
  const token = gatewayToken();
  if (!token) throw new Error("Nenhuma credencial de IA (ANTHROPIC_API_KEY, AI_GATEWAY_API_KEY ou OIDC da Vercel)");
  // O token OIDC expira em menos de 1h: cria o cliente por chamada.
  return { client: new Anthropic({ apiKey: token, baseURL: GATEWAY_URL }), gateway: true };
}

/** Chamada com saída JSON estruturada; devolve o texto JSON ou um código de erro. */
export async function claudeJson(opts: {
  system: string;
  messages: Anthropic.MessageParam[];
  schema: Record<string, unknown>;
  maxTokens: number;
}): Promise<{ text: string } | { error: "refusal" | "rate_limit" | "credits" | "unavailable" | "incomplete" }> {
  try {
    const request = {
      max_tokens: opts.maxTokens,
      output_config: { effort: "low" as const, format: { type: "json_schema" as const, schema: opts.schema } },
      system: opts.system,
      messages: opts.messages,
    };
    const { client, gateway } = resolveClient();
    // O gateway já faz failover entre provedores; na API direta usamos o fallback do servidor.
    const response = gateway
      ? await client.messages.create({ ...request, model: GATEWAY_MODEL })
      : await client.beta.messages.create({
          ...request,
          model: CLAUDE_MODEL,
          betas: ["server-side-fallback-2026-07-01"],
          fallbacks: "default",
        });
    if (response.stop_reason === "refusal") return { error: "refusal" };
    if (response.stop_reason === "max_tokens") return { error: "incomplete" };
    const text = response.content.flatMap((block) => (block.type === "text" ? [block.text] : [])).join("");
    return text ? { text } : { error: "incomplete" };
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) return { error: "rate_limit" };
    if (error instanceof Anthropic.APIError) {
      console.error("Claude API error", { status: error.status, message: error.message.slice(0, 1200) });
      if (error.status === 402) return { error: "credits" };
    } else console.error("Claude unavailable", error instanceof Error ? error.message : "");
    return { error: "unavailable" };
  }
}
