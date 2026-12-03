import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ListVideo } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SeriesHeader } from "@/components/series-header";
import { EpisodeVideo } from "@/components/episode-video";
import { EpisodeList } from "@/components/episode-list";
import { FavoriteButton } from "@/components/favorite-button";
import { getEpisode, getSeason, seriesTitle } from "@/lib/catalog";
import { publicCatalogOptions } from "@/lib/public-catalog-query";
import { useStudent } from "@/components/student-provider";

export const Route = createFileRoute("/assistir/$episodeId")({
  staticData: { sitemap: true },
  loader: async ({ context, params }) => { const content = await context.queryClient.ensureQueryData(publicCatalogOptions); const episode = content.episodes.find(item => item.id === params.episodeId); if (!episode) throw notFound(); return { episode }; },
  head: ({ loaderData }) => {
    const episode = loaderData?.episode;
    const title = episode ? `${episode.title} · ${seriesTitle} · Lanceflix` : "Episódio não encontrado · Lanceflix";
    const description = episode?.description ?? "Este episódio não faz parte da seleção Lanceflix.";
    return { meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "video.episode" }, { name: "twitter:card", content: "summary_large_image" },
    ] };
  },
  notFoundComponent: MissingEpisode,
  component: WatchEpisode,
});

function MissingEpisode() {
  return <div className="min-h-screen bg-background text-foreground"><SeriesHeader /><main className="mx-auto max-w-xl space-y-5 px-5 py-16"><h1 className="text-2xl font-bold">Episódio não encontrado</h1><Button asChild variant="cinema" size="touch"><Link to="/serie/bastidores-do-leilao">Todas as temporadas</Link></Button></main></div>;
}

function WatchEpisode() {
  const { episodeId } = Route.useParams();
  const { content } = useStudent();
  const episode = content.episodes.find(item => item.id === episodeId);
  const season = episode ? content.journey.find(item => item.seasonNumber === episode.seasonNumber) : undefined;
  if (!episode || !season) return <MissingEpisode />;
  const index = season.episodes.findIndex(item => item.id === episode.id);
  const previous = season.episodes[index - 1];
  const next = season.episodes[index + 1];
  const following = content.episodes[content.episodes.findIndex(item => item.id === episode.id) + 1];
  return <div className="min-h-screen bg-background text-foreground">
    <SeriesHeader />
    <main className="mx-auto max-w-7xl pb-12">
      <div className="px-5 py-3 md:px-12"><Button asChild variant="ghost" className="h-auto min-h-12 justify-start whitespace-normal px-0 text-left text-muted-foreground"><Link to="/serie/bastidores-do-leilao" search={{ temporada: season.seasonNumber }}><ChevronLeft />{seriesTitle} · Temporada {season.seasonNumber}</Link></Button></div>
      <EpisodeVideo key={episode.id} episode={episode} next={following} />
      <section className="px-5 py-6 md:px-12">
        <p className="text-xs font-semibold text-muted-foreground">{season.title} · Episódio {episode.chapterNumber}</p>
        <h1 className="mt-2 text-2xl font-bold leading-tight md:text-3xl">{episode.title}</h1>
        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base">{episode.description}</p>
        <div className="mt-5 flex flex-wrap gap-3"><FavoriteButton item={episode} /><Button asChild variant="cinema" size="touch"><Link to="/serie/bastidores-do-leilao" search={{ temporada: season.seasonNumber }}><ListVideo />Todos os episódios</Link></Button></div>
        <nav aria-label="Navegação dos episódios" className="mt-6 flex justify-between gap-3 border-t border-border pt-4">
          {previous ? <Button asChild variant="ghost" size="touch" className="px-2 sm:px-5"><Link to="/assistir/$episodeId" params={{ episodeId: previous.id }}><ChevronLeft />Anterior</Link></Button> : <span />}
          {next && <Button asChild variant="cinema" size="touch" className="px-3 sm:px-5"><Link to="/assistir/$episodeId" params={{ episodeId: next.id }}>Próximo episódio<ChevronRight /></Link></Button>}
        </nav>
      </section>
      <section aria-label="Episódios desta temporada" className="px-5 md:px-12"><h2 className="mb-3 text-xl font-semibold">Temporada {season.seasonNumber} · {season.title}</h2><EpisodeList season={season} currentId={episode.id} /></section>
    </main>
  </div>;
}