import { createFileRoute, Link } from "@tanstack/react-router";
import { Calculator, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeriesHeader } from "@/components/series-header";
import { CostCalculator } from "@/components/cost-calculator";
import { PurchaseAdvisor } from "@/components/purchase-advisor";
import { pilot } from "@/lib/catalog";

export const Route = createFileRoute("/calculadora")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "Calculadora do arrematante · Lanceflix" },
      { name: "description", content: "Simule quanto custa um imóvel de leilão além do lance: comissão, ITBI, registro, reforma, manutenção, corretagem e imposto. Descubra o lucro líquido e o lance máximo para sua meta." },
      { property: "og:title", content: "Calculadora do arrematante · Lanceflix" },
      { property: "og:description", content: "Além do lance: quanto sobra no final? Simule e descubra seu lance máximo." },
      { property: "og:type", content: "website" },
    ],
  }),
  component: CalculatorPage,
});

const guide = [
  { title: "Investimento", text: "Lance + comissão do leiloeiro + ITBI + registro + posse e reforma + dívidas + custo mensal até vender." },
  { title: "Lucro líquido", text: "Venda pelo valor de mercado, menos corretagem e investimento; o imposto incide só sobre o ganho." },
  { title: "Lance máximo", text: "O maior lance que ainda entrega a sua meta de retorno líquido. Aperte “=” para aplicá-lo." },
];

function CalculatorPage() {
  return <div className="min-h-screen bg-background text-foreground">
    <SeriesHeader />
    <main className="mx-auto max-w-7xl px-4 pb-28 pt-8 md:px-12 md:pb-16 md:pt-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 md:mb-10">
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold tracking-[0.2em] text-primary"><Calculator className="size-4" />POR TRÁS DOS VALORES</p>
          <h1 className="text-3xl font-bold leading-tight md:text-5xl">Calculadora do arrematante</h1>
          <p className="mt-3 max-w-2xl text-sm text-muted-foreground md:text-base">Além do lance: quanto sobra no final? Ajuste as teclas e acompanhe a conta na fita ao lado.</p>
        </div>
        {pilot && <Button asChild variant="cinema" size="touch" className="shrink-0"><Link to="/assistir/$episodeId" params={{ episodeId: pilot.id }}><Play className="fill-current" />Episódio: {pilot.title}</Link></Button>}
      </div>

      <CostCalculator />

      <section aria-label="Como ler o resultado" className="mt-12 grid gap-4 md:grid-cols-3">
        {guide.map((item) => <article key={item.title} className="rounded-xl border border-border bg-card/50 p-5"><h2 className="font-semibold">{item.title}</h2><p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.text}</p></article>)}
      </section>
    </main>
    <PurchaseAdvisor />
  </div>;
}
