import { ArrowRight, Calculator, Play } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { pilot } from "@/lib/catalog";

export function CostCalculator() {
  const [lance, setLance] = useState(180000);
  const [mercado, setMercado] = useState(320000);
  const [show, setShow] = useState(false);
  const custos = lance * 0.05 + lance * 0.03 + lance * 0.05 + 15000;
  const total = lance + custos;
  const format = (value: number) => value.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

  return (
    <section id="calculadora" aria-label="Simular o investimento" className="my-5 border-y border-border bg-card/40 px-5 py-7 md:my-8 md:px-12 md:py-10 lg:px-16">
      <div className="grid items-center gap-6 md:grid-cols-2 md:gap-10">
        <div>
          {pilot && <Button asChild variant="ghost" className="group relative block h-auto w-full overflow-hidden rounded-md p-0 whitespace-normal text-left"><Link to="/assistir/$episodeId" params={{ episodeId: pilot.id }} aria-label={`Abrir ${pilot.title}`}>
            <img src={pilot.image} alt="Chaves, calculadora e planta de um imóvel" loading="lazy" width={768} height={432} className="aspect-video w-full object-cover" />
            <span className="cover-shade absolute inset-0" />
            <span className="absolute inset-0 grid place-items-center"><span className="grid size-14 place-items-center rounded-full border border-foreground/60 bg-background/40 text-foreground transition-colors group-hover:bg-foreground group-hover:text-background"><Play className="size-6 fill-current" /></span></span>
            <span className="absolute bottom-4 left-4 right-4 text-sm font-semibold">Temporada 4 · Episódio 2 · {pilot.title}</span>
          </Link></Button>}
        </div>
        <div>
          <p className="mb-2 flex items-center gap-2 text-xs font-semibold text-primary"><Calculator className="size-4" />POR TRÁS DOS VALORES</p>
          <h2 className="max-w-xl text-2xl font-bold leading-snug md:text-3xl">Além da oferta: quanto você investe?</h2>
          <form onSubmit={(event) => { event.preventDefault(); setShow(true); }} className="mt-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs font-medium text-muted-foreground">Oferta (R$)<input type="number" min={0} step="any" required value={lance} onChange={(event) => setLance(Number(event.target.value))} className="mt-2 h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none focus:ring-2 focus:ring-ring" /></label>
              <label className="text-xs font-medium text-muted-foreground">Preço de referência (R$)<input type="number" min={0} step="any" required value={mercado} onChange={(event) => setMercado(Number(event.target.value))} className="mt-2 h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none focus:ring-2 focus:ring-ring" /></label>
            </div>
            <Button type="submit" size="touch" className="mt-4 w-full justify-between sm:w-auto sm:gap-8">Revelar investimento<ArrowRight /></Button>
          </form>
          {show && <dl aria-live="polite" className="mt-5 space-y-3 border-t border-border pt-4 text-sm">
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><dt className="text-muted-foreground">Despesas da aquisição</dt><dd className="font-semibold">{format(custos)}</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><dt>Investimento total</dt><dd className="font-bold">{format(total)}</dd></div>
            <div className="flex flex-wrap justify-between gap-x-4 gap-y-1"><dt>Diferença projetada</dt><dd className={mercado - total > 0 ? "font-bold text-success" : "font-bold text-primary"}>{format(mercado - total)}</dd></div>
          </dl>}
        </div>
      </div>
    </section>
  );
}