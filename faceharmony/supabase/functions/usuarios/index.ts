// Gestão de acessos da Face Harmony. Só administradores chamam.
// Ações: listar, criar (email, senha, nome, papel, equipe_id), senha (user_id, senha), remover (user_id).
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (b: unknown, status = 200) =>
  new Response(JSON.stringify(b), { status, headers: { ...cors, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "Método não permitido." }, 405);

  const url = Deno.env.get("SUPABASE_URL")!;
  const admin = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false } });

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Faça login." }, 401);
  const { data: u, error: ue } = await admin.auth.getUser(token);
  if (ue || !u?.user) return json({ error: "Sessão inválida." }, 401);
  const { data: perfil } = await admin.from("perfis").select("papel").eq("user_id", u.user.id).maybeSingle();
  if (perfil?.papel !== "admin") return json({ error: "Só a administração pode gerenciar acessos." }, 403);

  let body: Record<string, string>;
  try { body = await req.json(); } catch { return json({ error: "Pedido inválido." }, 400); }

  if (body.acao === "listar") {
    const { data: perfis } = await admin.from("perfis").select("user_id,nome,papel,equipe_id");
    const { data: lista } = await admin.auth.admin.listUsers({ perPage: 200 });
    const emails = Object.fromEntries((lista?.users || []).map((x) => [x.id, { email: x.email, ultimo: x.last_sign_in_at }]));
    return json({ usuarios: (perfis || []).map((p) => ({ ...p, ...emails[p.user_id] })) });
  }

  if (body.acao === "criar") {
    const email = String(body.email || "").trim().toLowerCase();
    const senha = String(body.senha || "");
    const papel = body.papel === "admin" ? "admin" : "vendedora";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return json({ error: "E-mail inválido." }, 400);
    if (senha.length < 8) return json({ error: "A senha precisa de pelo menos 8 caracteres." }, 400);
    if (!body.nome) return json({ error: "Informe o nome." }, 400);
    if (papel === "vendedora" && !body.equipe_id) return json({ error: "Escolha a pessoa da equipe." }, 400);
    const { data: c, error: ce } = await admin.auth.admin.createUser({ email, password: senha, email_confirm: true, user_metadata: { nome: body.nome } });
    if (ce || !c?.user) return json({ error: ce?.message?.includes("already") ? "Este e-mail já tem acesso." : (ce?.message || "Erro ao criar.") }, 400);
    const { error: pe } = await admin.from("perfis").insert({ user_id: c.user.id, nome: body.nome, papel, equipe_id: body.equipe_id || null });
    if (pe) { await admin.auth.admin.deleteUser(c.user.id); return json({ error: pe.message }, 400); }
    return json({ ok: true });
  }

  if (body.acao === "senha") {
    if (String(body.senha || "").length < 8) return json({ error: "A senha precisa de pelo menos 8 caracteres." }, 400);
    const { error } = await admin.auth.admin.updateUserById(body.user_id, { password: body.senha });
    return error ? json({ error: error.message }, 400) : json({ ok: true });
  }

  if (body.acao === "remover") {
    if (body.user_id === u.user.id) return json({ error: "Você não pode remover o próprio acesso." }, 400);
    const { error } = await admin.auth.admin.deleteUser(body.user_id);
    return error ? json({ error: error.message }, 400) : json({ ok: true });
  }

  return json({ error: "Ação desconhecida." }, 400);
});
