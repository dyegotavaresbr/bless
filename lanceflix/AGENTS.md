# Lanceflix — notas para agentes

- Hospedagem: Vercel (projeto `lanceflix`, domínio lanceflix.larimobi.com.br). Build: `vite build` (nitro detecta a Vercel).
- Backend: Supabase `gyefopnpijqjzkgujfkp`. Mudanças de esquema vão em `supabase/migrations/`.
- IA (Lia e orientador de compra): `src/lib/claude.server.ts`. Sem `ANTHROPIC_API_KEY`, usa o Vercel AI Gateway via OIDC com um modelo do plano grátis (`AI_GATEWAY_MODEL`, padrão `google/gemini-2.5-flash`; orçamento de US$ 5/mês no projeto). Nunca exponha chaves no navegador.
- Pagamentos: Stripe direto (`STRIPE_SANDBOX_API_KEY` / `STRIPE_LIVE_API_KEY`, webhooks `PAYMENTS_*_WEBHOOK_SECRET`).
- Variáveis na Vercel: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY`, chaves do Stripe.
- Nunca commitar segredos. Testes: `npm test`. Tipos: `npx tsc --noEmit`.
