import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Film, LoaderCircle, LockKeyhole, Monitor, Play } from "lucide-react";
import type { SeriesEpisode } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { useStudent } from "./student-provider";
import { isFreeEpisode } from "@/lib/access-plan";
import { getStripeEnvironment } from "@/lib/stripe";
import { releaseEpisodePlayback, renewEpisodePlayback, startEpisodePlayback } from "@/lib/playback.functions";
import { formatPlanPrice } from "@/lib/catalog-management";

export function EpisodeVideo({ episode }: { episode: SeriesEpisode }) {
  const student = useStudent();
  const [failed, setFailed] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState("");
  const lease = useRef<string | null>(null);
  const activeSource = useRef<string | null>(null);
  const start = useServerFn(startEpisodePlayback);
  const renew = useServerFn(renewEpisodePlayback);
  const release = useServerFn(releaseEpisodePlayback);
  const free = isFreeEpisode(episode.id);
  const available = student.availableVideos.data?.includes(episode.id) === true;
  const locked = !free && !student.hasAccess;
  useEffect(() => {
    if (!free && !student.hasAccess) { setSource(null); activeSource.current = null; }
  }, [free, student.hasAccess]);
  useEffect(() => {
    if (free) return;
    const timer = window.setInterval(() => {
      const sessionId = lease.current;
      if (!sessionId) return;
      void renew({ data: { environment: getStripeEnvironment(), sessionId } }).then((result) => {
        if (!result.active) { lease.current = null; setSource(null); activeSource.current = null; setState("session_ended"); }
      }).catch(() => { lease.current = null; setSource(null); activeSource.current = null; setState("session_ended"); });
    }, 20000);
    return () => {
      window.clearInterval(timer);
      const sessionId = lease.current;
      if (sessionId) void release({ data: { environment: getStripeEnvironment(), sessionId } }).catch(() => {});
    };
  }, [free, renew, release]);
  async function begin() {
    setBusy(true); setFailed(false); setState("");
    try {
      if (free) { setSource(`/api/public/videos/${episode.id}`); activeSource.current = `/api/public/videos/${episode.id}`; return; }
      const result = await start({ data: { environment: getStripeEnvironment(), episodeId: episode.id } });
      if (result.status === "ready" && "source" in result && result.source) {
        lease.current = result.sessionId ?? null; activeSource.current = result.source; setSource(result.source);
      } else setState(result.status);
    } catch { setState("error"); }
    finally { setBusy(false); }
  }
  if (source && !failed && !locked) return <video key={episode.id} src={source} poster={episode.image} autoPlay controls controlsList="nodownload noremoteplayback" disablePictureInPicture playsInline preload="metadata" aria-label={episode.title}
    onError={() => { if (activeSource.current) setFailed(true); }} onEnded={() => { const sessionId = lease.current; lease.current = null; if (sessionId) void release({ data: { environment: getStripeEnvironment(), sessionId } }); }} className="aspect-video w-full bg-background object-contain" />;
  const deviceBusy = state === "device_busy";
  return <div className="relative aspect-video overflow-hidden bg-background" aria-label={`Vídeo de ${episode.title}`}>
    <img src={episode.image} alt="" width={768} height={432} className="absolute inset-0 h-full w-full object-cover" />
    <div className="absolute inset-0 bg-background/70" />
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center md:gap-2">
      {busy ? <LoaderCircle className="hidden size-7 animate-spin text-primary sm:block md:mb-1 md:size-12" /> : locked ? <LockKeyhole className="hidden size-7 sm:block md:mb-1 md:size-12" /> : deviceBusy ? <Monitor className="hidden size-7 sm:block md:mb-1 md:size-12" /> : available ? <Play className="hidden size-7 sm:block md:mb-1 md:size-12" /> : <Film className="hidden size-7 text-muted-foreground sm:block md:mb-1 md:size-12" />}
      <p role="status" className="text-base font-semibold md:text-xl">{locked ? "Este episódio faz parte do plano" : deviceBusy ? "Seu acesso está em uso em outro dispositivo" : state === "session_ended" ? "Sua sessão de vídeo foi encerrada" : failed || state === "error" ? "Não foi possível carregar o vídeo" : available ? "Seu episódio está pronto" : "Vídeo em preparação"}</p>
      <p className="max-w-md text-xs text-muted-foreground md:text-sm">{locked ? `${formatPlanPrice(student.planPrice)} · Pagamento único · Acesso permanente` : deviceBusy ? "Encerre o vídeo no outro dispositivo e tente novamente." : free ? "Primeiro episódio gratuito" : `Temporada ${episode.seasonNumber} · Episódio ${episode.chapterNumber}`}</p>
      {locked ? <Button asChild size="touch" className="mt-1 h-11 px-4 text-sm md:mt-3"><Link to="/comprar"><LockKeyhole />Desbloquear a série</Link></Button> : (available || deviceBusy || state || failed) && <Button size="touch" className="mt-1 h-11 px-4 text-sm md:mt-3" disabled={busy} onClick={() => void begin()}><Play />{deviceBusy || state || failed ? "Tentar novamente" : "Assistir agora"}</Button>}
    </div>
  </div>;
}