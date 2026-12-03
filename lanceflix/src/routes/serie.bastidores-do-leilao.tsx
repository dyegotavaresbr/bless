import { createFileRoute, Link } from "@tanstack/react-router";
import hero from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SeriesHeader } from "@/components/series-header";
import { EpisodeList } from "@/components/episode-list";
import { CatalogAction } from "@/components/catalog-action";
import { useStudent } from "@/components/student-provider";
import { episodes, getSeason, journey, parseSeason, seriesTitle } from "@/lib/catalog";
import { formatPlanPrice } from "@/lib/catalog-management";

export const Route = createFileRoute("/serie/bastidores-do-leilao")({
  staticData: { sitemap: true },
  validateSearch: (search: Record<string, unknown>): { temporada?: number } => { const n = Number(search["temporada"]); return Number.isInteger(n) && n > 0 && n <= 100 ? { temporada: n } : {}; },
  head: () => ({ meta: [
    { title: "Bastidores do Leilão · Temporadas e episódios · Lanceflix" },
    { name: "description", content: "A série completa sobre assessoria de leilões: seis temporadas, da pesquisa de imóveis ao atendimento de clientes, com um episódio para cada capítulo." },
    { property: "og:title", content: "Bastidores do Leilão · Todas as temporadas" },
    { property: "og:description", content: "Explore as temporadas e os episódios de Bastidores do Leilão no Lanceflix." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: SeriesPage,
});

function SeriesPage() {
  const student = useStudent();
  const { journey, episodes } = student.content;
  const { temporada } = Route.useSearch();
  const navigate = Route.useNavigate();
  const season = journey.find(item => item.seasonNumber === (temporada ?? 1)) ?? journey[0];
  if (!season) return null;
  const first = season.episodes[0];
  return <div className="min-h-screen bg-background text-foreground">
    <SeriesHeader />
    <main>
      <section aria-label={seriesTitle} className="relative overflow-hidden">
        <img src={hero} alt="Martelo de leilão e chaves de um imóvel" width={1600} height={912} className="absolute inset-0 h-full w-full object-cover object-right" />
        <div className="hero-side absolute inset-0" /><div className="hero-bottom absolute inset-0" />
        <div className="relative mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-12 md:pb-12 md:pt-16">
          <p className="text-xs font-bold text-primary">UMA SÉRIE LANCEFLIX</p>
          <h1 className="hero-title mt-3 max-w-2xl text-4xl leading-tight md:text-6xl">{seriesTitle}</h1>
          <p className="mt-4 text-sm font-semibold">{journey.length} temporadas · {episodes.length} episódios</p>
          <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base">Da primeira pesquisa à entrega das chaves. A atuação em assessoria, etapa por etapa.</p>
          <div className="mt-5 flex flex-wrap gap-3">{first && <CatalogAction item={first} {...(season.seasonNumber === 1 ? { label: "Primeiro episódio gratuito" } : {})} />}{!student.hasAccess && <Button asChild variant="cinema" size="touch"><Link to="/comprar">Acesso permanente · {formatPlanPrice(student.planPrice)}</Link></Button>}</div>
        </div>
      </section>
      <section aria-label="Temporadas e episódios" className="mx-auto max-w-7xl px-5 pb-12 pt-6 md:px-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-bold">Episódios</h2>
          <Select value={String(season.seasonNumber)} onValueChange={(value) => void navigate({ search: { temporada: Number(value) } })}>
            <SelectTrigger aria-label="Selecionar temporada" className="h-12 w-full max-w-sm bg-secondary text-secondary-foreground"><SelectValue>Temporada {season.seasonNumber} · {season.title}</SelectValue></SelectTrigger>
            <SelectContent>{journey.map((item) => <SelectItem key={item.id} value={String(item.seasonNumber)}>Temporada {item.seasonNumber} · {item.title}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="mb-4 mt-6"><h3 className="text-lg font-semibold">{season.title}</h3><p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">{season.description}</p></div>
        <EpisodeList season={season} />
      </section>
    </main>
  </div>;
}