import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowRight, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { CatalogAction } from "@/components/catalog-action";
import { properties } from "@/lib/catalog";
import { recommendPurchase } from "@/lib/purchase-recommendations.functions";
import { purchaseGoalsSchema, type PurchasePlan } from "@/lib/purchase-recommendations";
import { LiaContactForm } from "./lia-contact-form";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useStudent } from "./student-provider";

export function PurchaseAdvisor() {
  const { content } = useStudent();
  const { properties } = content;
  const [open, setOpen] = useState(false);
  const recommend = useServerFn(recommendPurchase);
  const [goals, setGoals] = useState("");
  const [plan, setPlan] = useState<PurchasePlan | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    const input = purchaseGoalsSchema.safeParse({ goals });
    if (!input.success) { setError(input.error.issues[0]?.message ?? "Descreva seu objetivo de compra."); return; }
    setBusy(true); setError(""); setPlan(null);
    try {
      const result = await recommend({ data: input.data });
      if (result.plan) setPlan(result.plan); else setError(result.error);
    } catch { setError("Não foi possível consultar a IA agora. Tente novamente mais tarde."); }
    finally { setBusy(false); }
  }

  return <Sheet open={open} onOpenChange={setOpen}>
    <SheetTrigger asChild><Button variant="cinema" size="touch" aria-label="Fale com a Lia" title="Fale com a Lia" aria-pressed={open} className="fixed right-0 top-1/2 z-40 h-auto min-h-12 -translate-y-1/2 flex-col gap-2 rounded-l-lg rounded-r-none border border-border px-2 py-4 shadow-lg backdrop-blur-lg md:px-3"><Sparkles className="size-5 text-primary" /><span className="text-xs font-semibold [writing-mode:vertical-rl]">Fale com a Lia</span></Button></SheetTrigger>
    <SheetContent side="right" aria-describedby={undefined} className="z-60 w-full overflow-y-auto px-5 py-8 sm:w-full sm:max-w-xl [&>button]:size-10">
    <SheetHeader className="pr-10 text-left"><SheetTitle className="flex items-center gap-3 text-2xl"><Sparkles className="size-6 shrink-0 text-primary" />Fale com a Lia</SheetTitle></SheetHeader>
    <Tabs defaultValue="contact" className="mt-6"><TabsList className="h-12 w-full"><TabsTrigger value="contact" className="h-10 flex-1">Contato</TabsTrigger><TabsTrigger value="advisor" className="h-10 flex-1">Orientação com IA</TabsTrigger></TabsList><TabsContent value="contact" forceMount className="data-[state=inactive]:hidden"><LiaContactForm /></TabsContent><TabsContent value="advisor" forceMount className="data-[state=inactive]:hidden">
    <form onSubmit={submit} className="mt-6 max-w-3xl space-y-3">
      <label htmlFor="purchase-goals" className="block text-sm font-semibold">O que você procura?</label>
      <Textarea id="purchase-goals" value={goals} onChange={(event) => setGoals(event.target.value)} maxLength={2000} disabled={busy} className="min-h-32 bg-secondary/40 text-base" placeholder="Quero um apartamento para morar em São Paulo, até R$ 150 mil, com possibilidade de financiamento. Tenho flexibilidade para esperar pela posse." aria-describedby="purchase-privacy" />
      <div className="flex flex-wrap items-center justify-between gap-3"><p id="purchase-privacy" className="text-xs text-muted-foreground">Não inclua documentos, dados bancários ou contatos pessoais.</p><span className="text-xs text-muted-foreground">{goals.length}/2.000</span></div>
      <Button type="submit" variant="play" size="touch" disabled={busy || !goals.trim()}>{busy ? <LoaderCircle className="animate-spin" /> : <Sparkles />}{busy ? "Analisando seus objetivos…" : "Encontrar caminhos de compra"}</Button>
    </form>
    {error && <p role="alert" className="mt-4 text-sm text-destructive">{error}</p>}
    <div aria-live="polite" aria-busy={busy}>
      {plan && <div className="mt-8 space-y-7">
        <p className="max-w-3xl text-base leading-relaxed">{plan.summary}</p>
        <div><h3 className="mb-4 text-lg font-semibold">Seleções para seu objetivo</h3>{plan.recommendations.length ? <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">{plan.recommendations.map((suggestion) => {
          const item = properties.find((property) => property.id === suggestion.catalogId);
          if (!item) return null;
          return <article key={item.id} className="overflow-hidden rounded-lg border border-border bg-card"><img src={item.image} alt={item.title} width={768} height={432} className="aspect-video w-full object-cover" /><div className="space-y-3 p-4"><h4 className="text-base font-bold">{item.title}</h4><p className="text-sm leading-relaxed text-muted-foreground">{suggestion.reason}</p><CatalogAction item={item} className="w-full whitespace-normal px-3 text-sm" /></div></article>;
        })}</div> : <p className="text-sm text-muted-foreground">Nenhuma seleção do catálogo corresponde diretamente ao objetivo informado.</p>}</div>
        <div className="grid gap-8 md:grid-cols-2"><div><h3 className="mb-4 text-lg font-semibold">Próximos passos</h3><ol className="space-y-4">{plan.nextSteps.map((step, index) => <li key={index} className="flex gap-3 text-sm leading-relaxed"><span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-bold">{index + 1}</span><span>{step}</span></li>)}</ol></div>{plan.questions.length > 0 && <div><h3 className="mb-4 text-lg font-semibold">Antes de avançar</h3><ul className="space-y-4">{plan.questions.map((question, index) => <li key={index} className="flex gap-3 text-sm leading-relaxed text-muted-foreground"><ArrowRight className="mt-0.5 size-4 shrink-0" /><span>{question}</span></li>)}</ul></div>}</div>
        <p className="max-w-3xl border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground">Orientação gerada por IA a partir das seleções do catálogo, sem consulta a anúncios em tempo real. Confirme preços, disponibilidade, edital, matrícula, dívidas, ocupação e condições de crédito antes de ofertar. Não substitui análise profissional e não garante retorno.</p>
      </div>}
    </div>
    </TabsContent></Tabs>
    </SheetContent>
  </Sheet>;
}