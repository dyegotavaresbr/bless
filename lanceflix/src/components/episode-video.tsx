import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Film, LoaderCircle, LockKeyhole, Monitor, Play, RotateCcw, SkipForward, X } from "lucide-react";
import { simulatedVideos, type SeriesEpisode } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { useStudent } from "./student-provider";
import { isFreeEpisode } from "@/lib/access-plan";
import { getStripeEnvironment } from "@/lib/stripe";
import { releaseEpisodePlayback, renewEpisodePlayback, startEpisodePlayback } from "@/lib/playback.functions";
import { formatPlanPrice } from "@/lib/catalog-management";
import { saveWatchProgress, useWatchProgress } from "@/lib/watch-progress";

const NEXT_COUNTDOWN = 10;

export function EpisodeVideo({ episode, next }: { episode: SeriesEpisode; next?: SeriesEpisode | undefined }) {
  const student = useStudent();
  const navigate = useNavigate();
  const [failed, setFailed] = useState(false);
  const [source, setSource] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [state, setState] = useState("");
  const [time, setTime] = useState(0);
  const [ended, setEnded] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const lease = useRef<string | null>(null);
  const activeSource = useRef<string | null>(null);
  const video = useRef<HTMLVideoElement>(null);
  const start = useServerFn(startEpisodePlayback);
  const renew = useServerFn(renewEpisodePlayback);
  const release = useServerFn(releaseEpisodePlayback);
  const free = isFreeEpisode(episode.id);
  const simulated = simulatedVideos[episode.id];
  const available = !!simulated || student.availableVideos.data?.includes(episode.id) === true;
  const locked = !free && !student.hasAccess;
  const resumeAt = useWatchProgress()[episode.id]?.time;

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

  // Contagem regressiva para o próximo episódio, como nas plataformas de streaming.
  useEffect(() => {
    if (countdown === null || !next) return;
    if (countdown <= 0) { void navigate({ to: "/assistir/$episodeId", params: { episodeId: next.id } }); return; }
    const timer = window.setTimeout(() => setCountdown((value) => (value === null ? null : value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [countdown, next, navigate]);

  async function begin() {
    setBusy(true); setFailed(false); setState(""); setEnded(false); setCountdown(null);
    try {
      if (free) {
        // Vídeo enviado ao storage, se existir; senão, o vídeo simulado de demonstração.
        const uploaded = student.availableVideos.data?.includes(episode.id) ? `/api/public/videos/${episode.id}` : null;
        const chosen = uploaded ?? simulated?.src ?? `/api/public/videos/${episode.id}`;
        setSource(chosen); activeSource.current = chosen; return;
      }
      const result = await start({ data: { environment: getStripeEnvironment(), episodeId: episode.id } });
      if (result.status === "ready" && "source" in result && result.source) {
        lease.current = result.sessionId ?? null; activeSource.current = result.source; setSource(result.source);
      } else setState(result.status);
    } catch { setState("error"); }
    finally { setBusy(false); }
  }

  function handleError() {
    if (!activeSource.current) return;
    if (simulated && activeSource.current !== simulated.src) { activeSource.current = simulated.src; setSource(simulated.src); return; }
    setFailed(true);
  }

  if (source && !failed && !locked) {
    const showSkip = !!simulated && source === simulated.src && time > 0.5 && time < simulated.introEnd;
    return <div className="group/player relative bg-black">
      <video ref={video} key={source} src={source} poster={simulated?.poster ?? episode.image} autoPlay controls={!ended} controlsList="nodownload noremoteplayback" disablePictureInPicture playsInline preload="metadata" aria-label={episode.title}
        onLoadedMetadata={(event) => { if (resumeAt && resumeAt < event.currentTarget.duration * 0.95) event.currentTarget.currentTime = resumeAt; }}
        onTimeUpdate={(event) => { const el = event.currentTarget; setTime(el.currentTime); if (Math.round(el.currentTime) % 3 === 0) saveWatchProgress(episode.id, el.currentTime, el.duration); }}
        onPause={(event) => saveWatchProgress(episode.id, event.currentTarget.currentTime, event.currentTarget.duration)}
        onError={handleError}
        onEnded={(event) => {
          saveWatchProgress(episode.id, event.currentTarget.duration, event.currentTarget.duration);
          setEnded(true);
          if (next && !student.isLocked(next.id)) setCountdown(NEXT_COUNTDOWN);
          const sessionId = lease.current; lease.current = null;
          if (sessionId) void release({ data: { environment: getStripeEnvironment(), sessionId } });
        }}
        className="aspect-video max-h-[80svh] w-full bg-black object-contain" />
      {showSkip && <Button variant="cinema" size="touch" onClick={() => { if (video.current && simulated) video.current.currentTime = simulated.introEnd; }} className="absolute bottom-20 right-4 border border-foreground/40 md:right-8">Pular abertura<SkipForward /></Button>}
      {ended && <EndCard episode={episode} next={next} countdown={countdown} locked={!!next && student.isLocked(next.id)} onCancel={() => setCountdown(null)} onReplay={() => { setEnded(false); setCountdown(null); if (video.current) { video.current.currentTime = 0; void video.current.play(); } }} />}
    </div>;
  }

  const deviceBusy = state === "device_busy";
  return <div className="relative aspect-video max-h-[80svh] w-full overflow-hidden bg-background" aria-label={`Vídeo de ${episode.title}`}>
    <img src={simulated?.poster ?? episode.image} alt="" width={1280} height={720} className="absolute inset-0 h-full w-full scale-110 object-cover blur-md" />
    <div className="absolute inset-0 bg-background/75" />
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center md:gap-2">
      {busy ? <LoaderCircle className="hidden size-7 animate-spin text-primary sm:block md:mb-1 md:size-12" /> : locked ? <LockKeyhole className="hidden size-7 sm:block md:mb-1 md:size-12" /> : deviceBusy ? <Monitor className="hidden size-7 sm:block md:mb-1 md:size-12" /> : available ? null : <Film className="hidden size-7 text-muted-foreground sm:block md:mb-1 md:size-12" />}
      {!locked && available && !busy && !state && !failed
        ? <Button variant="ghost" onClick={() => void begin()} aria-label={`Assistir ${episode.title}`} className="grid size-20 place-items-center rounded-full border-2 border-foreground/80 bg-background/40 p-0 hover:scale-105 hover:bg-foreground hover:text-background md:size-24 [&_svg]:size-9 md:[&_svg]:size-11"><Play className="ml-1 fill-current" /></Button>
        : null}
      <p role="status" className="mt-2 text-base font-semibold md:text-xl">{locked ? "Este episódio faz parte do plano" : deviceBusy ? "Seu acesso está em uso em outro dispositivo" : state === "session_ended" ? "Sua sessão de vídeo foi encerrada" : failed || state === "error" ? "Não foi possível carregar o vídeo" : available ? (resumeAt ? "Continuar de onde parou" : "Seu episódio está pronto") : "Vídeo em preparação"}</p>
      <p className="max-w-md text-xs text-muted-foreground md:text-sm">{locked ? `${formatPlanPrice(student.planPrice)} · Pagamento único · Acesso permanente` : deviceBusy ? "Encerre o vídeo no outro dispositivo e tente novamente." : free ? `Primeiro episódio gratuito${simulated ? " · Vídeo simulado de demonstração" : ""}` : `Temporada ${episode.seasonNumber} · Episódio ${episode.chapterNumber}`}</p>
      {locked ? <Button asChild size="touch" className="mt-1 h-11 px-4 text-sm md:mt-3"><Link to="/comprar"><LockKeyhole />Desbloquear a série</Link></Button> : (deviceBusy || state || failed) && <Button size="touch" className="mt-1 h-11 px-4 text-sm md:mt-3" disabled={busy} onClick={() => void begin()}><Play />Tentar novamente</Button>}
    </div>
  </div>;
}

function EndCard({ episode, next, countdown, locked, onCancel, onReplay }: { episode: SeriesEpisode; next?: SeriesEpisode | undefined; countdown: number | null; locked: boolean; onCancel: () => void; onReplay: () => void }) {
  return <div className="absolute inset-0 flex items-end justify-between gap-4 bg-gradient-to-t from-black/90 via-black/50 to-black/10 p-4 md:p-10">
    <div className="hidden max-w-sm md:block">
      <p className="text-xs font-semibold text-muted-foreground">Você assistiu</p>
      <p className="mt-1 text-xl font-bold">{episode.title}</p>
      <Button variant="ghost" className="mt-3 px-0 text-muted-foreground" onClick={onReplay}><RotateCcw />Assistir de novo</Button>
    </div>
    {next ? <div className="ml-auto w-full max-w-sm overflow-hidden rounded-lg border border-foreground/20 bg-popover shadow-cinema">
      <div className="relative">
        <img src={next.image} alt="" className="aspect-video w-full object-cover" />
        <span className="cover-shade absolute inset-0" />
        <span className="absolute bottom-3 left-3 right-3">
          <span className="block text-xs font-semibold text-muted-foreground">Próximo episódio · E{next.chapterNumber}</span>
          <span className="block text-base font-bold leading-snug">{next.title}</span>
        </span>
      </div>
      <div className="flex items-center gap-2 p-3">
        {locked
          ? <Button asChild size="touch" className="flex-1"><Link to="/comprar"><LockKeyhole />Desbloquear a série</Link></Button>
          : <Button asChild variant="play" size="touch" className="relative flex-1 overflow-hidden"><Link to="/assistir/$episodeId" params={{ episodeId: next.id }}>
            {countdown !== null && <span aria-hidden="true" className="absolute inset-y-0 left-0 bg-foreground/15 transition-[width] duration-1000 ease-linear" style={{ width: `${((NEXT_COUNTDOWN - countdown) / NEXT_COUNTDOWN) * 100}%` }} />}
            <Play className="fill-current" />{countdown !== null ? `Próximo em ${countdown}s` : "Próximo episódio"}
          </Link></Button>}
        {countdown !== null && <Button variant="round" size="touch-icon" aria-label="Cancelar reprodução automática" onClick={onCancel}><X /></Button>}
      </div>
    </div> : <Button asChild variant="cinema" size="touch" className="ml-auto"><Link to="/serie/bastidores-do-leilao">Ver todas as temporadas</Link></Button>}
  </div>;
}
