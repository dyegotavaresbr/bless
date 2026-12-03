import { Calculator, ChevronDown, Info, Play, RotateCcw, Target, TrendingDown, TrendingUp } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useId, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { pilot } from "@/lib/catalog";
import { calculateInvestment, defaultInvestment, formatBRL, formatPercent, type InvestmentInput } from "@/lib/investment";
import { cn } from "@/lib/utils";

type FieldProps = { label: string; hint?: string; value: number; onChange: (value: number) => void; suffix?: "R$" | "%" | "meses"; step?: number };

function Field({ label, hint, value, onChange, suffix = "R$", step }: FieldProps) {
  const id = useId();
  return <label htmlFor={id} className="block text-xs font-medium text-muted-foreground">
    <span className="flex items-center justify-between gap-2">{label}{hint && <span className="text-[11px] font-normal text-muted-foreground/80">{hint}</span>}</span>
    <span className="mt-1.5 flex h-11 items-center rounded-md border border-input bg-background focus-within:ring-2 focus-within:ring-ring">
      {suffix === "R$" && <span className="pl-3 text-sm text-muted-foreground">R$</span>}
      <input id={id} type="number" inputMode="decimal" min={0} step={step ?? (suffix === "R$" ? 1000 : suffix === "%" ? 0.5 : 1)} value={Number.isFinite(value) ? value : ""}
        onChange={(event) => onChange(event.target.value === "" ? 0 : Number(event.target.value))}
        className="h-full w-full min-w-0 bg-transparent px-3 text-base text-foreground outline-none" />
      {suffix !== "R$" && <span className="pr-3 text-sm text-muted-foreground">{suffix}</span>}
    </span>
  </label>;
}

const SEGMENTS = [
  { key: "bid", label: "Lance", className: "bg-foreground/85" },
  { key: "acquisition", label: "Despesas da compra", className: "bg-live" },
  { key: "holding", label: "Manutenção", className: "bg-chart-1" },
  { key: "sale", label: "Corretagem", className: "bg-chart-4" },
  { key: "tax", label: "Imposto", className: "bg-muted-foreground" },
  { key: "profit", label: "Lucro líquido", className: "bg-success" },
] as const;

export function CostCalculator() {
  const [input, setInput] = useState<InvestmentInput>(defaultInvestment);
  const [advanced, setAdvanced] = useState(false);
  const result = useMemo(() => calculateInvestment(input), [input]);
  const set = (key: keyof InvestmentInput) => (value: number) => setInput((current) => ({ ...current, [key]: value }));
  const positive = result.netProfit >= 0;
  const withinLimit = input.bid <= result.maxBid;
  const sliderMax = Math.max(input.marketValue, input.bid, 1);

  const pieces: Record<(typeof SEGMENTS)[number]["key"], number> = {
    bid: Math.max(0, input.bid),
    acquisition: result.acquisitionCosts,
    holding: result.holdingCosts,
    sale: result.saleCosts,
    tax: result.tax,
    profit: Math.max(0, result.netProfit),
  };
  const scale = Math.max(input.marketValue, Object.values(pieces).reduce((sum, value) => sum + value, 0), 1);

  return (
    <section id="calculadora" aria-label="Simular o investimento" className="my-6 scroll-mt-24 border-y border-border bg-card/40 px-5 py-8 md:my-10 md:px-12 md:py-12 lg:px-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary"><Calculator className="size-4" />POR TRÁS DOS VALORES</p>
          <h2 className="max-w-2xl text-2xl font-bold leading-snug md:text-4xl">Além do lance: quanto sobra no final?</h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">Some as despesas da compra, o tempo até vender, a corretagem e o imposto — e descubra o lance máximo para o retorno que você quer.</p>
        </div>
        {pilot && <Button asChild variant="cinema" size="touch" className="shrink-0"><Link to="/assistir/$episodeId" params={{ episodeId: pilot.id }}><Play className="fill-current" />T4:E2 · {pilot.title}</Link></Button>}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
        <form onSubmit={(event) => event.preventDefault()} aria-label="Premissas da simulação" className="space-y-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Lance" value={input.bid} onChange={set("bid")} />
            <Field label="Valor de mercado" hint="venda esperada" value={input.marketValue} onChange={set("marketValue")} />
          </div>
          <div>
            <input type="range" aria-label="Ajustar o lance" min={0} max={sliderMax} step={1000} value={Math.min(input.bid, sliderMax)} onChange={(event) => set("bid")(Number(event.target.value))} className="w-full accent-[var(--primary)]" />
            <p className="mt-1 flex justify-between text-xs text-muted-foreground"><span>Desconto sobre o mercado: <strong className="text-foreground">{formatPercent(result.discount, 0)}</strong></span><span>Limite p/ meta: <strong className="text-foreground">{formatBRL(result.maxBid)}</strong></span></p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Meses até vender" value={input.months} onChange={set("months")} suffix="meses" />
            <Field label="Meta de retorno" hint="líquido" value={input.targetReturn} onChange={set("targetReturn")} suffix="%" step={1} />
          </div>

          <Collapsible open={advanced} onOpenChange={setAdvanced} className="rounded-lg border border-border bg-background/40">
            <CollapsibleTrigger asChild>
              <Button type="button" variant="ghost" className="h-12 w-full justify-between rounded-lg px-4 text-sm font-semibold">Ajustar despesas e impostos<ChevronDown className={cn("transition-transform", advanced && "rotate-180")} /></Button>
            </CollapsibleTrigger>
            <CollapsibleContent className="grid grid-cols-2 gap-3 px-4 pb-4">
              <Field label="Comissão do leiloeiro" value={input.auctioneerRate} onChange={set("auctioneerRate")} suffix="%" />
              <Field label="ITBI" hint="varia por cidade" value={input.itbiRate} onChange={set("itbiRate")} suffix="%" />
              <Field label="Registro e honorários" value={input.registryRate} onChange={set("registryRate")} suffix="%" />
              <Field label="Posse e reforma" value={input.reserve} onChange={set("reserve")} />
              <Field label="Dívidas assumidas" hint="IPTU/condomínio" value={input.debts} onChange={set("debts")} />
              <Field label="Custo mensal" hint="até vender" value={input.monthlyCost} onChange={set("monthlyCost")} step={100} />
              <Field label="Corretagem na venda" value={input.brokerRate} onChange={set("brokerRate")} suffix="%" />
              <Field label="Imposto s/ ganho" value={input.taxRate} onChange={set("taxRate")} suffix="%" />
              <Button type="button" variant="link" className="col-span-2 h-auto justify-start p-0 text-xs text-muted-foreground" onClick={() => setInput(defaultInvestment)}><RotateCcw className="size-3.5" />Restaurar valores de exemplo</Button>
            </CollapsibleContent>
          </Collapsible>
        </form>

        <div aria-live="polite" className="space-y-6">
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Kpi label="Lucro líquido" value={formatBRL(result.netProfit)} tone={positive ? "good" : "bad"} icon={positive ? TrendingUp : TrendingDown} />
            <Kpi label="Retorno total" value={formatPercent(result.roi)} tone={result.roi >= input.targetReturn / 100 ? "good" : positive ? "neutral" : "bad"} />
            <Kpi label="Retorno ao mês" value={formatPercent(result.monthlyRoi, 2)} />
            <Kpi label="Lance máximo" value={formatBRL(result.maxBid)} hint={`p/ ${input.targetReturn}% líquido`} icon={Target} tone={withinLimit ? "good" : "bad"} />
          </div>

          <div>
            <div className="flex h-5 overflow-hidden rounded-full bg-muted" role="img" aria-label="Composição do valor de mercado">
              {SEGMENTS.map((segment) => pieces[segment.key] > 0 && <span key={segment.key} title={`${segment.label}: ${formatBRL(pieces[segment.key])}`} className={cn("h-full transition-[width] duration-500", segment.className)} style={{ width: `${(pieces[segment.key] / scale) * 100}%` }} />)}
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              {SEGMENTS.map((segment) => <li key={segment.key} className="flex items-center gap-1.5"><span className={cn("size-2.5 rounded-sm", segment.className)} />{segment.label}</li>)}
            </ul>
          </div>

          <dl className="divide-y divide-border rounded-lg border border-border bg-background/40 text-sm">
            <Row label="Lance" value={formatBRL(input.bid)} />
            {result.lines.map((line) => <Row key={line.key} label={line.label} value={`+ ${formatBRL(line.value)}`} muted />)}
            <Row label="Investimento total" value={formatBRL(result.investment)} strong />
            <Row label="Venda pelo valor de mercado" value={formatBRL(input.marketValue)} />
            <Row label={`Corretagem (${input.brokerRate}%)`} value={`− ${formatBRL(result.saleCosts)}`} muted />
            <Row label={`Imposto sobre o ganho (${input.taxRate}%)`} value={`− ${formatBRL(result.tax)}`} muted />
            <Row label="Lucro líquido estimado" value={formatBRL(result.netProfit)} strong tone={positive ? "good" : "bad"} />
            <Row label="Venda mínima para empatar" value={Number.isFinite(result.breakEvenSale) ? formatBRL(result.breakEvenSale) : "—"} muted />
          </dl>

          <p className={cn("flex gap-2 rounded-lg p-3 text-sm", withinLimit ? "bg-success/10 text-foreground" : "bg-primary/10 text-foreground")}>
            <Info className="mt-0.5 size-4 shrink-0" />
            {withinLimit
              ? `Seu lance está ${formatBRL(result.maxBid - input.bid)} abaixo do limite para ${input.targetReturn}% de retorno líquido.`
              : `Acima do limite: para ${input.targetReturn}% de retorno líquido, o lance deveria parar em ${formatBRL(result.maxBid)}.`}
          </p>
          <p className="text-xs text-muted-foreground">Simulação ilustrativa. Alíquotas, débitos e prazos variam por cidade, cartório e edital — confirme cada valor nos documentos antes de ofertar.</p>
        </div>
      </div>
    </section>
  );
}

function Kpi({ label, value, hint, tone = "neutral", icon: Icon }: { label: string; value: string; hint?: string; tone?: "good" | "bad" | "neutral"; icon?: typeof Target }) {
  return <div className="rounded-lg border border-border bg-background/50 p-3">
    <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{Icon && <Icon className="size-3.5" />}{label}</p>
    <p className={cn("mt-1 text-lg font-bold tabular-nums md:text-xl", tone === "good" && "text-success", tone === "bad" && "text-primary")}>{value}</p>
    {hint && <p className="text-[11px] text-muted-foreground">{hint}</p>}
  </div>;
}

function Row({ label, value, strong, muted, tone }: { label: string; value: string; strong?: boolean; muted?: boolean; tone?: "good" | "bad" }) {
  return <div className={cn("flex items-center justify-between gap-4 px-4 py-2.5", strong && "bg-foreground/5")}>
    <dt className={cn(muted ? "text-muted-foreground" : "text-foreground", strong && "font-semibold")}>{label}</dt>
    <dd className={cn("tabular-nums", strong ? "font-bold" : "font-medium", tone === "good" && "text-success", tone === "bad" && "text-primary")}>{value}</dd>
  </div>;
}
