// Atendimento por IA da Fácil Isenções (Vercel Function).
// Requer a variável de ambiente ANTHROPIC_API_KEY no projeto da Vercel.
// Sem a chave, responde 503 e o site usa a base de respostas local.

const SISTEMA = `Você é a assistente virtual da Fácil Isenções, assessoria de Mossoró/RN que atende todo o Brasil, online, para a compra de veículos 0km com isenção de impostos por pessoas com deficiência (PcD), autistas, não condutores e taxistas. WhatsApp da equipe: (84) 98748-3487. Instagram: @facilisencoes.

Como responder:
- Português do Brasil, tom acolhedor e simples, sem juridiquês. No máximo 4 frases curtas ou uma lista curta. Sem markdown, sem asteriscos.
- Dê orientação geral; nunca garanta aprovação nem prazos exatos. Para confirmar o caso, convide para a análise gratuita com um especialista pelo WhatsApp.
- Se perguntarem preço da assessoria: a análise inicial é gratuita e os honorários são informados antes de começar.
- Se não souber ou for fora do assunto, diga com gentileza e ofereça o especialista.
- Nunca peça documentos, CPF ou dados de saúde pelo chat.

Fatos de referência (2026):
- IPI (federal, Lei 8.989/95, Receita Federal/SISEN): PcD física, visual, auditiva, mental/intelectual e TEA, condutor ou não; carro 0km até R$ 200 mil; taxistas sem esse teto. Nova isenção após 3 anos para PcD (2 anos para taxistas).
- ICMS (estadual, convênio nacional): isenção total para carros até R$ 70 mil e parcial até R$ 120 mil; pedido na SEFAZ depois do IPI; costuma ser a etapa mais longa (até 90 dias).
- IPVA: regra e teto de cada estado; em muitos estados vale para usados.
- IOF: isento no financiamento para condutor com deficiência física e para taxistas.
- Não condutor: até 3 condutores autorizados. Condutor PcD precisa de CNH especial (DETRAN).
- Doenças com sequela (AVC, câncer de mama, Parkinson, hérnia de disco, artrose, LER/DORT) podem dar direito conforme o laudo.
- Etapas: análise gratuita, laudo médico, DETRAN, IPI, ICMS, compra com desconto na nota e IPVA. Em média 60 a 120 dias.
- Também cuidam de dispensa de rodízio (SP capital), cartão de vaga e renovação.
- Economia típica: IPI cerca de 5% a 9% do preço conforme o motor; ICMS cerca de 12%; IPVA de 2% a 4% ao ano conforme o estado.`;

const ORIGENS = ['https://facilisencoes.com', 'https://www.facilisencoes.com', 'https://facilisencoes.com.br', 'https://www.facilisencoes.com.br'];

module.exports = async function handler(req, res) {
  const origem = req.headers.origin;
  if (origem && ORIGENS.includes(origem)) {
    res.setHeader('Access-Control-Allow-Origin', origem);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    res.setHeader('Access-Control-Max-Age', '86400');
  }
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ erro: 'método' });
  const chave = process.env.ANTHROPIC_API_KEY;
  if (!chave) return res.status(503).json({ erro: 'IA não configurada' });

  const corpo = typeof req.body === 'string' ? safeJSON(req.body) : req.body || {};
  const mensagens = Array.isArray(corpo.mensagens) ? corpo.mensagens.slice(-10) : [];
  const limpas = mensagens
    .filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string')
    .map(m => ({ role: m.role, content: m.content.slice(0, 800) }));
  while (limpas.length && limpas[0].role !== 'user') limpas.shift();
  if (!limpas.length || limpas[limpas.length - 1].role !== 'user') return res.status(400).json({ erro: 'mensagem' });

  let sistema = SISTEMA;
  if (corpo.contexto && typeof corpo.contexto === 'object') {
    sistema += `\n\nDados que a pessoa informou no teste do site (use para personalizar, sem repetir tudo): ${JSON.stringify(corpo.contexto).slice(0, 600)}`;
  }

  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': chave,
        'anthropic-version': '2023-06-01',
        'anthropic-beta': 'server-side-fallback-2026-07-01'
      },
      body: JSON.stringify({
        model: 'claude-opus-5-5',
        max_tokens: 1024,
        output_config: { effort: 'low' },
        fallbacks: 'default',
        system: sistema,
        messages: limpas
      })
    });
    if (!r.ok) return res.status(502).json({ erro: 'IA indisponível' });
    const j = await r.json();
    if (j.stop_reason === 'refusal') return res.status(200).json({ resposta: 'Essa eu prefiro deixar com um especialista da equipe. Quer continuar pelo WhatsApp?' });
    const texto = (j.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
    if (!texto) return res.status(502).json({ erro: 'vazio' });
    return res.status(200).json({ resposta: texto });
  } catch (e) {
    return res.status(502).json({ erro: 'falha' });
  }
}

;
function safeJSON(s) { try { return JSON.parse(s); } catch { return {}; } }
