import { Link } from "@tanstack/react-router";
import { Film, LockKeyhole, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FavoriteButton } from "@/components/favorite-button";
import { isVideoReady, type SeriesSeason } from "@/lib/catalog";
import { cn } from "@/lib/utils";
import { useStudent } from "./student-provider";
import { isFreeEpisode } from "@/lib/access-plan";

export function EpisodeList({ season, currentId }: { season: SeriesSeason; currentId?: string }) {
  const student = useStudent();
  return <ol aria-label={`Episódios da temporada ${season.seasonNumber}`} className="divide-y divide-border">
    {season.episodes.map((episode) => <li key={episode.id} className={cn("flex items-center gap-3 py-4 sm:gap-5", currentId === episode.id && "bg-accent/30")}>
      <span className="hidden w-6 shrink-0 text-center text-lg text-muted-foreground sm:block">{episode.chapterNumber}</span>
      <Button asChild variant="ghost" className="group relative h-auto w-28 shrink-0 overflow-hidden rounded-md p-0 sm:w-44">
        <Link to="/assistir/$episodeId" params={{ episodeId: episode.id }} aria-label={`Abrir episódio ${episode.chapterNumber}: ${episode.title}`} aria-current={currentId === episode.id ? "page" : undefined}>
          <img src={episode.image} alt="" loading="lazy" width={768} height={432} className="aspect-video w-full object-cover" />
          <span className="cover-shade absolute inset-0" />
          <span className="absolute inset-0 grid place-items-center text-foreground">{student.isLocked(episode.id) ? <LockKeyhole aria-label="Episódio bloqueado" className="size-6" /> : isVideoReady(episode) || student.availableVideos.data?.includes(episode.id) ? <Play className="size-6 fill-current" /> : <Film className="size-6" />}</span>
        </Link>
      </Button>
      <div className="min-w-0 flex-1">
        <Button asChild variant="link" className="h-auto justify-start whitespace-normal p-0 text-left text-sm font-bold text-foreground sm:text-base"><Link to="/assistir/$episodeId" params={{ episodeId: episode.id }}>{episode.title}</Link></Button>
        <p className="mt-1 text-xs text-muted-foreground">Episódio {episode.chapterNumber} · {isFreeEpisode(episode.id) ? "Gratuito" : student.isLocked(episode.id) ? "Exclusivo do plano" : "Acesso liberado"}{!isVideoReady(episode) && !student.availableVideos.data?.includes(episode.id) && " · Em preparação"}</p>
        <p className="mt-2 hidden max-w-3xl text-sm leading-relaxed text-muted-foreground md:block">{episode.description}</p>
      </div>
      <FavoriteButton item={episode} compact />
    </li>)}
  </ol>;
}