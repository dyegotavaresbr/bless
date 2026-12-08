import { Minus, Plus } from "lucide-react";
import { useId, useMemo, useState } from "react";
import { calculateInvestment, defaultInvestment, formatBRL, formatPercent, type InvestmentInput } from "@/lib/investment";
import { cn } from "@/lib/utils";

type Unit = "R$" | "%" | "meses";
type KeyDef = { key: keyof InvestmentInput; label: string; unit: Unit; step: number; hint?: string };

const GROUPS: { title: string; keys: KeyDef[] }[] = [
  { title: "Compra", keys: [
    { key: "bid", label: "Lance", unit: "R$", step: 5000 },
    { key: "marketValue", label: "Valor de mercado", unit: "R$", step: 5000, hint: "venda esperada" },
  ] },
  { title: "Despesas da compra", keys: [
    { key: "auctioneerRate", label: "Leiloeiro", unit: "%", step: 0.5 },
    { key: "itbiRate", label: "ITBI", unit: "%", step: 0.5 },
    { key: "registryRate", label: "Registro e honorários", unit: "%", step: 0.5 },
    { key: "reserve", label: "Posse e reforma", unit: "R$", step: 1000 },
    { key: "debts", label: "Dívidas assumidas", unit: "R$", step: 1000, hint: "IPTU/condomínio" },
  ] },
  { title: "Até vender", keys: [
    { key: "months", label: "Prazo", unit: "meses", step: 1 },
    { key: "monthlyCost", label: "Custo mensal", unit: "R$", step: 100 },
  ] },
  { title: "Venda e meta", keys: [
    { key: "brokerRate", label: "Corretagem", unit: "%", step: 0.5 },
    { key: "taxRate", label: "Imposto s/ ganho", unit: "%", step: 0.5 },
    { key: "targetReturn", label: "Meta de retorno", unit: "%", step: 1, hint: "líquido" },
  ] },
];

const MODES = [
  { id: "profit", label: "Lucro" },
  { id: "roi", label: "Retorno" },
  { id: "max", label: "Lance máx." },
] as const;
type Mode = (typeof MODES)[number]["id"];

export function CostCalculator() {
  const [input, setInput] = useState<InvestmentInput>(defaultInvestment);
  const [mode, setMode] = useState<Mode>("profit");
  const result = useMemo(() => calculateInvestment(input), [input]);
  const set = (key: keyof InvestmentInput, value: number) => setInput((current) => ({ ...current, [key]: Math.max(0, Number.isFinite(value) ? value : 0) }));
  const positive = result.netProfit >= 0;
  const withinLimit = input.bid <= result.maxBid;
  const sliderMax = Math.max(input.marketValue, input.bid, 1);

  const display = mode === "profit" ? formatBRL(result.netProfit) : mode === "roi" ? formatPercent(result.roi) : formatBRL(result.maxBid);
  const displayCaption = mode === "profit" ? "Lucro líquido estimado" : mode === "roi" ? `Retorno total · ${formatPercent(result.monthlyRoi, 2)} ao mês` : `Maior lance para ${input.targetReturn}% líquido`;

  return <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-10">
    {/* Corpo da calculadora */}
    <section aria-label="Calculadora" className="calc-body min-w-0 rounded-[28px] border border-border p-4 shadow-cinema md:p-6">
      <div className="mb-3 flex items-center justify-between px-1">
        <p className="font-mono text-[11px] font-bold tracking-[0.25em] text-muted-foreground">LANCEFLIX · CALC-LEILÃO</p>
        <span aria-hidden="true" className="flex gap-0.5 rounded-sm border border-border p-0.5">{[0, 1, 2, 3].map((cell) => <span key={cell} className="h-3 w-4 rounded-[2px] bg-background/80" />)}</span>
      </div>

      <div aria-live="polite" className="calc-display rounded-2xl p-4 md:p-5">
        <div role="tablist" aria-label="O que mostrar no visor" className="flex gap-1">
          {MODES.map((item) => <button key={item.id} type="button" role="tab" aria-selected={mode === item.id} onClick={() => setMode(item.id)}
            className={cn("rounded-md px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-wider transition-colors", mode === item.id ? "bg-[var(--calc-lcd-ink)] text-[var(--calc-lcd)]" : "text-[var(--calc-lcd-ink)]/70 hover:text-[var(--calc-lcd-ink)]")}>{item.label}</button>)}
        </div>
        <p className="mt-3 text-right font-mono text-[11px] uppercase tracking-wider opacity-75">{displayCaption}</p>
        <p className={cn("calc-digits mt-1 break-all text-right font-mono text-4xl font-bold leading-none tabular-nums sm:text-5xl md:text-6xl", mode !== "max" && !positive && "text-[var(--calc-lcd-alert)]")}>{display}</p>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--calc-lcd-ink)]/25 pt-3 font-mono text-[11px] uppercase tracking-wider">
          <span>Desconto {formatPercent(result.discount, 0)} · Invest. {formatBRL(result.investment)}</span>
          <span className={cn("rounded px-1.5 py-0.5 font-bold", withinLimit ? "bg-[var(--calc-lcd-ink)] text-[var(--calc-lcd)]" : "bg-[var(--calc-lcd-alert)] text-[var(--calc-lcd)]")}>{withinLimit ? "Dentro da meta" : "Acima do limite"}</span>
        </div>
      </div>

      <label className="mt-4 block px-1">
        <span className="flex justify-between text-xs text-muted-foreground"><span>Ajuste rápido do lance</span><span className="font-mono text-foreground">{formatBRL(input.bid)}</span></span>
        <input type="range" min={0} max={sliderMax} step={1000} value={Math.min(input.bid, sliderMax)} onChange={(event) => set("bid", Number(event.target.value))} className="mt-2 w-full accent-[var(--primary)]" />
      </label>

      <div className="mt-5 space-y-5">
        {GROUPS.map((group) => <fieldset key={group.title}>
          <legend className="mb-2 px-1 text-[11px] font-bold uppercase tracking-[0.2em] text-muted-foreground">{group.title}</legend>
          <div className={cn("grid gap-2.5", group.keys.length === 2 ? "grid-cols-1 min-[390px]:grid-cols-2" : "grid-cols-1 min-[390px]:grid-cols-2 sm:grid-cols-3")}>
            {group.keys.map((def) => <CalcKey key={def.key} def={def} value={input[def.key]} onChange={(value) => set(def.key, value)} />)}
          </div>
        </fieldset>)}
      </div>

      <div className="mt-6 grid grid-cols-4 gap-2.5">
        <FnKey label="C" sub="exemplo" tone="danger" onClick={() => setInput(defaultInvestment)} />
        <FnKey label="−5%" sub="no lance" onClick={() => set("bid", Math.round(input.bid * 0.95 / 1000) * 1000)} />
        <FnKey label="+5%" sub="no lance" onClick={() => set("bid", Math.round(input.bid * 1.05 / 1000) * 1000)} />
        <FnKey label="=" sub="lance máx." tone="primary" onClick={() => { set("bid", result.maxBid); setMode("profit"); }} />
      </div>
    </section>

    {/* Fita impressa com o detalhamento */}
    <section aria-label="Detalhamento da conta" className="lg:pt-6">
      <div className="calc-paper mx-auto max-w-md px-5 pb-10 pt-6 font-mono text-[13px] shadow-cinema">
        <p className="text-center text-xs font-bold tracking-[0.3em]">FITA DA SIMULAÇÃO</p>
        <p className="mt-1 text-center text-[11px] opacity-60">valores estimados · R$</p>
        <dl className="mt-5 space-y-1.5">
          <TapeRow label="Lance" value={formatBRL(input.bid)} />
          {result.lines.filter((line) => line.value > 0).map((line) => <TapeRow key={line.key} label={`+ ${line.label}`} value={formatBRL(line.value)} muted />)}
          <TapeRule />
          <TapeRow label="= Investimento" value={formatBRL(result.investment)} strong />
          <TapeSpace />
          <TapeRow label="Venda (mercado)" value={formatBRL(input.marketValue)} />
          <TapeRow label={`− Corretagem ${input.brokerRate}%`} value={formatBRL(result.saleCosts)} muted />
          <TapeRow label={`− Imposto ${input.taxRate}%`} value={formatBRL(result.tax)} muted />
          <TapeRow label="− Investimento" value={formatBRL(result.investment)} muted />
          <TapeRule double />
          <TapeRow label="= Lucro líquido" value={formatBRL(result.netProfit)} strong alert={!positive} />
          <TapeRow label="Retorno total" value={formatPercent(result.roi)} />
          <TapeRow label="Retorno ao mês" value={formatPercent(result.monthlyRoi, 2)} />
          <TapeSpace />
          <TapeRow label="Venda p/ empatar" value={Number.isFinite(result.breakEvenSale) ? formatBRL(result.breakEvenSale) : "—"} muted />
          <TapeRow label={`Lance máx. (${input.targetReturn}%)`} value={formatBRL(result.maxBid)} strong />
        </dl>
        <p className="mt-6 text-center text-[11px] leading-relaxed opacity-60">*** Simulação ilustrativa. Alíquotas, débitos e prazos variam por cidade, cartório e edital. Confirme cada valor antes de ofertar. ***</p>
      </div>
    </section>
  </div>;
}

function CalcKey({ def, value, onChange }: { def: KeyDef; value: number; onChange: (value: number) => void }) {
  const id = useId();
  const [editing, setEditing] = useState(false);
  const decimals = def.unit === "%" ? 1 : 0;
  const shown = Number.isFinite(value) ? (editing ? String(value) : value.toLocaleString("pt-BR", { maximumFractionDigits: 2 })) : "";
  return <div className="calc-key rounded-xl p-2.5">
    <label htmlFor={id} className="flex items-baseline justify-between gap-1 text-[11px] font-semibold leading-tight text-muted-foreground">
      <span className="truncate">{def.label}</span>{def.hint && <span className="hidden shrink-0 text-[10px] font-normal opacity-80 xl:inline">{def.hint}</span>}
    </label>
    <div className="mt-1.5 flex items-center gap-0.5 sm:gap-1">
      <button type="button" aria-label={`Diminuir ${def.label}`} onClick={() => onChange(Number((value - def.step).toFixed(decimals)))} className="calc-step grid size-7 shrink-0 place-items-center rounded-lg sm:size-8"><Minus className="size-3.5" /></button>
      <span className="flex min-w-0 flex-1 items-baseline justify-end gap-0.5 font-mono sm:gap-1">
        {def.unit === "R$" && <span className="text-[11px] text-muted-foreground min-[390px]:max-[399px]:hidden">R$</span>}
        <input id={id} type="text" inputMode="decimal" value={shown} onFocus={(event) => { setEditing(true); requestAnimationFrame(() => event.target.select()); }} onBlur={() => setEditing(false)}
          onChange={(event) => { const raw = def.unit === "%" ? event.target.value.replace(/[^\d,.]/g, "").replace(",", ".") : event.target.value.replace(/\D/g, ""); onChange(raw === "" ? 0 : Number(raw)); }}
          className="calc-input w-full min-w-0 bg-transparent text-right text-base font-bold tabular-nums tracking-tight text-foreground outline-none md:text-lg" />
        {def.unit !== "R$" && <span className="text-[11px] text-muted-foreground">{def.unit === "%" ? "%" : "m"}</span>}
      </span>
      <button type="button" aria-label={`Aumentar ${def.label}`} onClick={() => onChange(Number((value + def.step).toFixed(decimals)))} className="calc-step grid size-7 shrink-0 place-items-center rounded-lg sm:size-8"><Plus className="size-3.5" /></button>
    </div>
  </div>;
}

function FnKey({ label, sub, tone, onClick }: { label: string; sub: string; tone?: "primary" | "danger"; onClick: () => void }) {
  return <button type="button" onClick={onClick} className={cn("calc-fn flex h-16 flex-col items-center justify-center rounded-xl font-mono transition-transform active:translate-y-0.5", tone === "primary" && "calc-fn-primary", tone === "danger" && "calc-fn-danger")}>
    <span className="text-xl font-bold leading-none">{label}</span><span className="mt-1 text-[10px] uppercase tracking-wider opacity-80">{sub}</span>
  </button>;
}

function TapeRow({ label, value, strong, muted, alert }: { label: string; value: string; strong?: boolean; muted?: boolean; alert?: boolean }) {
  return <div className={cn("flex items-baseline justify-between gap-3", strong && "font-bold", muted && "opacity-70")}>
    <dt className="min-w-0 truncate">{label}</dt><dd className={cn("shrink-0 tabular-nums", alert && "text-[var(--calc-paper-alert)]")}>{value}</dd>
  </div>;
}
const TapeRule = ({ double }: { double?: boolean }) => <div aria-hidden="true" className={cn("my-2 border-t border-dashed border-current opacity-50", double && "border-double border-t-4")} />;
const TapeSpace = () => <div aria-hidden="true" className="h-3" />;
