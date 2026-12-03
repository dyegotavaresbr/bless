import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Check, LoaderCircle, Mail, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { liaContactSchema } from "@/lib/lia-contact";
import { sendLiaContact } from "@/lib/lia-contact.functions";

export function LiaContactForm() {
  const send = useServerFn(sendLiaContact);
  const [form,setForm] = useState({ name: "", email: "", whatsapp: "", message: "", consent: false });
  const [busy,setBusy] = useState(false);
  const [error,setError] = useState("");
  const [sent,setSent] = useState(false);
  async function submit(event: FormEvent) {
    event.preventDefault(); if(busy) return;
    const parsed = liaContactSchema.safeParse(form);
    if(!parsed.success) { setError(parsed.error.issues[0]?.message ?? "Confira os campos."); return; }
    setBusy(true); setError("");
    try { const result = await send({data: parsed.data}); if(result.error) setError(result.error); else setSent(true); }
    catch { setError("Não foi possível enviar agora. Seus dados foram mantidos."); }
    finally { setBusy(false); }
  }
  if(sent) return <div className="space-y-5 py-8" role="status"><Check className="size-10 text-success" /><h3 className="text-2xl font-semibold">Contato enviado</h3><p className="text-sm text-muted-foreground">Seu pedido foi registrado para a equipe Lanceflix.</p><Button variant="outline" onClick={() => setSent(false)}>Enviar outro contato</Button></div>;
  return <form onSubmit={submit} className="space-y-5 pt-6">
    <label className="block space-y-2 text-sm font-semibold">Nome<Input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} autoComplete="name" required maxLength={100} className="h-12" /></label>
    <label className="block space-y-2 text-sm font-semibold"><span className="flex items-center gap-2"><Mail className="size-4" />E-mail</span><Input type="email" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} autoComplete="email" required maxLength={255} className="h-12" /></label>
    <label className="block space-y-2 text-sm font-semibold"><span className="flex items-center gap-2"><MessageCircle className="size-4" />WhatsApp</span><Input type="tel" value={form.whatsapp} onChange={e=>setForm({...form,whatsapp:e.target.value})} autoComplete="tel" placeholder="(11) 99999-9999" required maxLength={30} className="h-12" /></label>
    <label className="block space-y-2 text-sm font-semibold">Mensagem<Textarea value={form.message} onChange={e=>setForm({...form,message:e.target.value})} required minLength={10} maxLength={2000} placeholder="Conte o que você procura ou sua dúvida." className="min-h-28" /></label>
    <label className="flex items-start gap-3 text-xs leading-relaxed text-muted-foreground"><Checkbox aria-label="Autorizar contato" checked={form.consent} onCheckedChange={value=>setForm({...form,consent:value===true})} className="mt-0.5 shrink-0" />Autorizo a equipe Lanceflix a me contatar por e-mail ou WhatsApp sobre esta solicitação.</label>
    <Button type="submit" size="touch" className="w-full" disabled={busy}>{busy?<LoaderCircle className="animate-spin" />:<Send />}{busy?"Enviando…":"Enviar contato"}</Button>
    {error&&<p role="alert" className="text-sm text-destructive">{error}</p>}
  </form>;
}