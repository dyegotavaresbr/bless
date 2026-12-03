import { useEffect, useState, type FormEvent } from "react";
import { Camera, LogOut } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import "@lovable.dev/cloud-auth-js/styles.css";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useStudent } from "./student-provider";
import { LanceflixLogo } from "./lanceflix-logo";
import { ProfileAvatar, useAvatarChoice } from "./profile-avatar";
import { avatarDataUri, avatarVariants } from "@/lib/avatars";
import { cn } from "@/lib/utils";
import { Link } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { oauthReturnPath } from "@/lib/oauth-return-path";

export function StudentAccount() {
  const student = useStudent();
  const cache = useQueryClient();
  const [mode, setMode] = useState<"login" | "signup" | "reset">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const returnPath = () => {
    const value = new URLSearchParams(window.location.search).get("next");
    return oauthReturnPath(value);
  };
  useEffect(() => { setName(student.profile.data?.display_name ?? ""); }, [student.profile.data?.display_name]);
  async function submit(event: FormEvent) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      if (student.user) {
        const result = await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", student.user.id);
        if (result.error) throw result.error;
        await cache.invalidateQueries({ queryKey: ["profile", student.user.id] });
        setMessage("Perfil atualizado.");
      } else if (mode === "reset") {
        const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setMessage("Confira seu email para redefinir a senha.");
      } else if (mode === "signup") {
        const result = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: new URL(returnPath(), window.location.origin).href, data: { full_name: name.trim() } } });
        if (result.error) throw result.error;
        setMessage("Confira seu email para confirmar a conta.");
      } else {
        const result = await supabase.auth.signInWithPassword({ email, password });
        if (result.error) throw result.error;
        setPassword(""); student.setAccountOpen(false);
        const next = returnPath();
        if (next !== "/") window.location.assign(next);
      }
    } catch { setMessage(mode === "login" ? "Não foi possível entrar. Confira email e senha." : "Não foi possível concluir. Tente novamente."); }
    finally { setBusy(false); }
  }
  async function upload(file?: File) {
    if (!file || !student.user) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 5 * 1024 * 1024) { setMessage("Escolha uma foto JPG, PNG ou WebP de até 5 MB."); return; }
    setBusy(true); setMessage("");
    const path = `${student.user.id}/${crypto.randomUUID()}`;
    const { error } = await supabase.storage.from("student-avatars").upload(path, file, { contentType: file.type });
    const result = error ? { error } : await supabase.from("profiles").update({ avatar_path: path }).eq("id", student.user.id);
    if (result.error) setMessage("Não foi possível salvar a foto.");
    else { await cache.invalidateQueries({ queryKey: ["profile", student.user.id] }); setMessage("Foto atualizada."); }
    setBusy(false);
  }
  async function social(provider: "google" | "lovable") {
    setMessage("");
    const next = returnPath();
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: new URL(next, window.location.origin).href });
    if (result.error) setMessage("Não foi possível entrar. Tente novamente.");
    else if (!result.redirected) { student.setAccountOpen(false); if (next !== "/") window.location.assign(next); }
  }
  return <Dialog open={student.accountOpen} onOpenChange={student.setAccountOpen}><DialogContent className="max-w-md">
    <LanceflixLogo className="mb-2 text-3xl" />
    <DialogTitle className="text-2xl font-bold">{student.user ? "Seu Lanceflix" : mode === "signup" ? "Crie sua conta" : mode === "reset" ? "Recupere sua senha" : "Entre no Lanceflix"}</DialogTitle>
    <DialogDescription>{student.user ? "Seu perfil" : "Sua seleção de episódios, sempre com você."}</DialogDescription>
    {student.user && <div className="flex items-center gap-4">
      <ProfileAvatar className="size-16" alt="Seu avatar" />
      <label className="flex cursor-pointer items-center gap-2 text-sm font-semibold"><Camera className="size-4" />{student.profile.data?.avatarUrl ? "Alterar foto" : "Enviar foto"}<input disabled={busy} type="file" accept="image/jpeg,image/png,image/webp" aria-label="Alterar foto" className="sr-only" onChange={(e) => void upload(e.target.files?.[0])} /></label>
    </div>}
    {student.user && !student.profile.data?.avatarUrl && <AvatarPicker userId={student.user.id} />}
    <form onSubmit={submit} className="space-y-4">
      {(student.user || mode === "signup") && <label className="block text-sm">Nome<input required maxLength={80} aria-label="Nome" value={name} onChange={(e) => setName(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" autoComplete="name" /></label>}
      {!student.user && <label className="block text-sm">Email<input required type="email" aria-label="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" autoComplete="email" /></label>}
      {!student.user && mode !== "reset" && <label className="block text-sm">Senha<input required type="password" minLength={6} aria-label="Senha" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3" autoComplete={mode === "signup" ? "new-password" : "current-password"} /></label>}
      <Button type="submit" size="touch" disabled={busy} className="w-full">{busy ? "Aguarde…" : student.user ? "Salvar perfil" : mode === "signup" ? "Criar conta" : mode === "reset" ? "Enviar email" : "Entrar"}</Button>
    </form>
    <p role="status" className="text-sm text-muted-foreground">{message}</p>
    {student.isAdmin && <Button asChild variant="secondary" size="touch"><Link to="/admin" onClick={() => student.setAccountOpen(false)}><Settings />Administração</Link></Button>}
    {student.user ? <Button variant="outline" size="touch" onClick={() => void student.signOut()}><LogOut />Sair da conta</Button> : <>
      <Button variant="outline" size="touch" className="google-auth" onClick={() => void social("google")}><svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px]"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continuar com Google</Button>
      <Button className="lovable-auth-button" size="touch" onClick={() => void social("lovable")}>Continuar com Lovable</Button>
      <div className="flex flex-wrap justify-between gap-2"><Button variant="link" onClick={() => { setMode(mode === "signup" ? "login" : "signup"); setMessage(""); }}>{mode === "signup" ? "Já tenho conta" : "Criar conta"}</Button><Button variant="link" onClick={() => { setMode(mode === "reset" ? "login" : "reset"); setMessage(""); }}>{mode === "reset" ? "Voltar para entrar" : "Esqueci minha senha"}</Button></div>
    </>}
  </DialogContent></Dialog>;
}
function AvatarPicker({ userId }: { userId: string }) {
  const { index, choose } = useAvatarChoice(userId);
  return <fieldset>
    <legend className="mb-2 text-sm font-semibold">Escolha seu personagem</legend>
    <div className="grid grid-cols-4 gap-2">
      {avatarVariants.map((variant, option) => <button key={variant.name} type="button" onClick={() => choose(option)} aria-pressed={index === option} aria-label={`Personagem ${variant.name}`} title={variant.name}
        className={cn("overflow-hidden rounded-md ring-offset-2 ring-offset-background transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring", index === option && "ring-2 ring-foreground")}>
        <img src={avatarDataUri(option)} alt="" className="aspect-square w-full" />
      </button>)}
    </div>
  </fieldset>;
}
