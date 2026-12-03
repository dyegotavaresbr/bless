import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LanceflixLogo } from "@/components/lanceflix-logo";

export const Route = createFileRoute("/reset-password")({
  staticData: { sitemap: false },
  head: () => ({ meta: [{ title: "Nova senha · Lanceflix" }, { name: "description", content: "Redefina a senha da sua conta Lanceflix." }, { name: "robots", content: "noindex" }, { property: "og:title", content: "Nova senha · Lanceflix" }, { property: "og:description", content: "Recupere o acesso à sua seleção Lanceflix." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: ResetPassword,
});
function ResetPassword() {
  const [recovery, setRecovery] = useState(false);
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const isRecovery = new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery";
    if (isRecovery) void supabase.auth.getUser().then(({ data }) => setRecovery(!!data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => { if (event === "PASSWORD_RECOVERY") setRecovery(true); });
    return () => subscription.unsubscribe();
  }, []);
  async function submit(e: FormEvent) {
    e.preventDefault(); setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setMessage(error ? "Não foi possível alterar a senha. Tente novamente." : "Senha atualizada."); setBusy(false);
  }
  return <main className="mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-5"><LanceflixLogo className="text-4xl" /><h1 className="text-2xl font-bold">Nova senha</h1>{recovery ? <form onSubmit={submit} className="space-y-4"><label className="block">Senha<input aria-label="Nova senha" required minLength={6} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" /></label><Button size="touch" disabled={busy} type="submit">Salvar senha</Button></form> : <p className="text-muted-foreground">Abra o link de recuperação enviado ao seu email.</p>}<p role="status">{message}</p><Button asChild variant="outline"><Link to="/">Voltar ao Lanceflix</Link></Button></main>;
}