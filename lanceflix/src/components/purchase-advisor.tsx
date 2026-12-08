import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, Calculator, LoaderCircle, RotateCcw, SendHorizontal, UserRound, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@/components/ui/sheet";
import { CatalogAction } from "@/components/catalog-action";
import { chatWithLia } from "@/lib/lia-chat.functions";
import { liaGreeting, liaStarters, type LiaMessage, type LiaReply } from "@/lib/lia-chat";
import { cn } from "@/lib/utils";
import { liaAvatarDataUri as liaAvatar } from "@/lib/avatars";
import { LiaContactForm } from "./lia-contact-form";
import { useStudent } from "./student-provider";

type ChatEntry =
  | { id: number; role: "user"; content: string }
  | { id: number; role: "assistant"; content: string; reply?: LiaReply }
  | { id: number; role: "error"; content: string };

const STORAGE_KEY = "lanceflix:lia-chat";
const TEASER_KEY = "lanceflix:lia-teaser";

function LiaAvatar({ className }: { className?: string }) {
  return <img src={liaAvatar} alt="" className={cn("shrink-0 rounded-full object-cover shadow-cinema ring-1 ring-foreground/10", className)} />;
}

export function PurchaseAdvisor({ aboveMobileNav = false }: { aboveMobileNav?: boolean }) {
  const { content } = useStudent();
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"chat" | "contact">("chat");
  const [entries, setEntries] = useState<ChatEntry[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [teaser, setTeaser] = useState(false);
  const chat = useServerFn(chatWithLia);
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const nextId = useRef(1);

  // Mantém a conversa ao navegar entre páginas na mesma sessão.
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "[]") as ChatEntry[];
      if (Array.isArray(saved) && saved.length) { setEntries(saved); nextId.current = Math.max(...saved.map((entry) => entry.id)) + 1; }
    } catch { /* conversa nova */ }
  }, []);
  useEffect(() => { try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(-30))); } catch { /* armazenamento indisponível */ } }, [entries]);

  useEffect(() => {
    if (sessionStorage.getItem(TEASER_KEY)) return;
    // No celular o balão cobriria os botões do topo: só aparece depois que a pessoa rola a página.
    let due = false;
    const show = () => { if (due && (window.innerWidth >= 768 || window.scrollY > window.innerHeight * 0.7)) setTeaser(true); };
    const timer = window.setTimeout(() => { due = true; show(); }, 7000);
    window.addEventListener("scroll", show, { passive: true });
    return () => { window.clearTimeout(timer); window.removeEventListener("scroll", show); };
  }, []);

  // No celular, recolhe o botão enquanto a pessoa rola para baixo, para não cobrir campos e textos.
  const [tucked, setTucked] = useState(false);
  useEffect(() => {
    let last = window.scrollY;
    // Na home do celular, o banner ocupa a tela e seus botões ficam onde o da Lia flutua.
    const overHero = () => aboveMobileNav && window.scrollY < window.innerHeight * 0.55;
    const onScroll = () => {
      const y = window.scrollY;
      if (window.innerWidth >= 768) { setTucked(false); last = y; return; }
      if (overHero()) setTucked(true);
      else if (Math.abs(y - last) > 12) setTucked(y > last && y > 120);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [aboveMobileNav]);
  function dismissTeaser() { setTeaser(false); try { sessionStorage.setItem(TEASER_KEY, "1"); } catch { /* ok */ } }

  useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" }); }, [entries, busy, view]);
  useEffect(() => { if (open && view === "chat") window.setTimeout(() => input.current?.focus(), 250); }, [open, view]);

  async function send(text: string, base: ChatEntry[] = entries) {
    const message = text.trim();
    if (!message || busy) return;
    const userEntry: ChatEntry = { id: nextId.current++, role: "user", content: message.slice(0, 2000) };
    const history = [...base, userEntry];
    setEntries(history); setDraft(""); setBusy(true);
    const messages: LiaMessage[] = history.filter((entry) => entry.role !== "error").slice(-12).map((entry) => ({ role: entry.role === "user" ? "user" : "assistant", content: entry.content }));
    try {
      const result = await chat({ data: { messages } });
      setEntries((current) => [...current, result.reply
        ? { id: nextId.current++, role: "assistant", content: result.reply.reply, reply: result.reply }
        : { id: nextId.current++, role: "error", content: result.error }]);
    } catch {
      setEntries((current) => [...current, { id: nextId.current++, role: "error", content: "Não consegui me conectar agora. Tente de novo em instantes ou deixe seu contato." }]);
    } finally { setBusy(false); }
  }

  function submit(event: FormEvent) { event.preventDefault(); void send(draft); }
  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); void send(draft); }
  }

  const last = entries.at(-1);
  const chips = !entries.some((entry) => entry.role === "user") ? liaStarters : last?.role === "assistant" ? last.reply?.suggestions ?? [] : [];

  return <>
    <div className={cn("fixed right-4 z-40 flex flex-col items-end gap-3 transition-all duration-300 md:bottom-6 md:right-6 md:translate-y-0 md:opacity-100", aboveMobileNav ? "bottom-20" : "bottom-4", tucked && "pointer-events-none translate-y-24 opacity-0")}>
      {teaser && !open && <div role="status" className="relative max-w-64 rounded-2xl rounded-br-sm border border-border bg-popover p-3 pr-9 text-sm shadow-cinema animate-in fade-in slide-in-from-bottom-2">
        <p><strong>Lia</strong> · Posso te ajudar a descobrir quanto custa um imóvel além do lance?</p>
        <button type="button" aria-label="Fechar aviso da Lia" onClick={dismissTeaser} className="absolute right-2 top-2 grid size-6 place-items-center rounded-full text-muted-foreground hover:bg-secondary"><X className="size-3.5" /></button>
      </div>}
      <Button type="button" variant="cinema" aria-label="Conversar com a Lia, assistente de IA" aria-expanded={open} onClick={() => { setOpen(true); dismissTeaser(); }}
        className="h-14 gap-3 rounded-full border border-border bg-popover/95 pl-2 pr-5 shadow-cinema backdrop-blur-lg hover:bg-popover">
        <span className="relative"><LiaAvatar className="size-10" /><span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-popover bg-success" /></span>
        <span className="hidden text-left leading-tight sm:block"><span className="block text-sm font-bold">Pergunte à Lia</span><span className="block text-[11px] font-normal text-muted-foreground">Assistente de IA · online</span></span>
      </Button>
    </div>

    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent side="right" className="z-60 flex w-full flex-col gap-0 p-0 sm:max-w-md [&>button]:top-5 [&>button]:size-10">
        <header className="flex items-center gap-3 border-b border-border px-5 py-4 pr-16">
          {view === "contact" && <Button variant="ghost" size="icon" aria-label="Voltar à conversa" onClick={() => setView("chat")}><ArrowLeft /></Button>}
          <span className="relative"><LiaAvatar className="size-11" /><span className="absolute bottom-0 right-0 size-3 rounded-full border-2 border-background bg-success" /></span>
          <div className="min-w-0">
            <SheetTitle className="text-lg leading-tight">{view === "chat" ? "Lia" : "Falar com a equipe"}</SheetTitle>
            <SheetDescription className="text-xs">{view === "chat" ? "Agente de IA do Lanceflix · responde na hora" : "Uma pessoa da equipe responde por e-mail ou WhatsApp"}</SheetDescription>
          </div>
        </header>

        {view === "contact" ? <div className="flex-1 overflow-y-auto px-5 pb-8"><LiaContactForm /></div> : <>
          <div ref={log} role="log" aria-live="polite" aria-busy={busy} className="flex-1 space-y-4 overflow-y-auto px-4 py-5">
            <Bubble role="assistant">{liaGreeting}</Bubble>
            {entries.map((entry) => entry.role === "user"
              ? <Bubble key={entry.id} role="user">{entry.content}</Bubble>
              : entry.role === "error"
                ? <Bubble key={entry.id} role="assistant" tone="error">{entry.content}
                    <span className="mt-3 flex flex-wrap gap-2">
                      <Button size="sm" variant="outline" className="h-9 rounded-full" onClick={() => { const lastUser = [...entries].reverse().find((item) => item.role === "user"); if (lastUser) void send(lastUser.content, entries.filter((item) => item.id !== entry.id && item.id !== lastUser.id)); }}><RotateCcw />Tentar de novo</Button>
                      <Button size="sm" className="h-9 rounded-full" onClick={() => setView("contact")}><UserRound />Deixar contato</Button>
                    </span>
                  </Bubble>
                : <div key={entry.id} className="space-y-2">
                    <Bubble role="assistant">{entry.content}</Bubble>
                    {entry.reply?.recommendations.map((suggestion) => {
                      const item = content.properties.find((property) => property.id === suggestion.catalogId);
                      return item && <article key={item.id} className="ml-10 flex gap-3 overflow-hidden rounded-xl border border-border bg-card p-2">
                        <img src={item.image} alt="" className="aspect-video w-24 shrink-0 rounded-lg object-cover" />
                        <div className="min-w-0 flex-1 space-y-1.5"><p className="text-sm font-semibold leading-snug">{item.title}</p><p className="line-clamp-2 text-xs text-muted-foreground">{suggestion.reason}</p><CatalogAction item={item} className="h-8 px-3 text-xs" /></div>
                      </article>;
                    })}
                    {entry.reply?.handoff && <div className="ml-10"><Button size="sm" className="h-9 rounded-full" onClick={() => setView("contact")}><UserRound />Falar com a equipe</Button></div>}
                  </div>)}
            {busy && <div className="flex items-end gap-2" aria-label="A Lia está digitando"><LiaAvatar className="size-8" /><span className="flex gap-1 rounded-2xl rounded-bl-sm bg-secondary px-4 py-3.5">{[0, 1, 2].map((dot) => <span key={dot} className="size-2 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${dot * 150}ms` }} />)}</span></div>}
            {!busy && chips.length > 0 && <div className="flex flex-wrap gap-2 pl-10">
              {chips.map((chip) => <button key={chip} type="button" onClick={() => void send(chip)} className="rounded-full border border-primary/50 px-3 py-2 text-left text-xs font-medium text-foreground transition-colors hover:bg-primary/15">{chip}</button>)}
            </div>}
          </div>

          <form onSubmit={submit} className="border-t border-border bg-background px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3">
            <div className="flex items-end gap-2 rounded-2xl border border-input bg-secondary/40 p-1.5 focus-within:ring-2 focus-within:ring-ring">
              <Textarea ref={input} value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={onKeyDown} rows={1} maxLength={2000} disabled={busy} aria-label="Mensagem para a Lia" placeholder="Pergunte sobre leilões, custos, episódios…"
                className="max-h-32 min-h-10 resize-none border-0 bg-transparent px-2 py-2 text-base shadow-none focus-visible:ring-0" />
              <Button type="submit" size="icon" aria-label="Enviar mensagem" disabled={busy || !draft.trim()} className="size-10 shrink-0 rounded-full">{busy ? <LoaderCircle className="animate-spin" /> : <SendHorizontal />}</Button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
              <span>A Lia é uma IA e pode errar. Não envie documentos nem dados bancários.</span>
              <span className="flex gap-3">
                <Link to="/calculadora" onClick={() => setOpen(false)} className="inline-flex items-center gap-1 underline-offset-2 hover:text-foreground hover:underline"><Calculator className="size-3" />Calculadora</Link>
                <button type="button" onClick={() => setView("contact")} className="underline-offset-2 hover:text-foreground hover:underline">Prefere uma pessoa?</button>
              </span>
            </div>
          </form>
        </>}
      </SheetContent>
    </Sheet>
  </>;
}

function Bubble({ role, tone, children }: { role: "user" | "assistant"; tone?: "error"; children: React.ReactNode }) {
  if (role === "user") return <div className="flex justify-end"><p className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-sm leading-relaxed text-primary-foreground">{children}</p></div>;
  return <div className="flex items-end gap-2">
    <LiaAvatar className="size-8" />
    <div className={cn("max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-sm px-4 py-2.5 text-sm leading-relaxed", tone === "error" ? "border border-border bg-card text-muted-foreground" : "bg-secondary text-foreground")}>{children}</div>
  </div>;
}
