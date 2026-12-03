import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Bookmark, Calculator, Film, Gift, Home, LockKeyhole, Search, Tag, User, Volume2, VolumeX } from "lucide-react";
import hero from "@/assets/hero.jpg";
import { Button } from "@/components/ui/button";
import { ContentRow } from "@/components/content-row";
import { FilmCard } from "@/components/film-card";
import { FilmDetails, CatalogSearch } from "@/components/catalog-dialogs";
import { journey, episodes, properties, onAir, mentorship, mentorshipSalesPath, parseSeason, heroTrailer, type CatalogItem } from "@/lib/catalog";
import { percentWatched, useWatchProgress } from "@/lib/watch-progress";
import { CatalogAction } from "@/components/catalog-action";
import { cn } from "@/lib/utils";
import { LanceflixLogo } from "@/components/lanceflix-logo";
import { MyList } from "@/components/my-list";
import { useStudent } from "@/components/student-provider";
import { PurchaseAdvisor } from "@/components/purchase-advisor";
import { formatPlanPrice } from "@/lib/catalog-management";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";

export const Route = createFileRoute("/")({
  staticData: { sitemap: true },
  head: () => ({
    meta: [
      { title: "LANCEFLIX · Bastidores do Leilão" },
      { name: "description", content: "Bastidores do Leilão: seis temporadas sobre assessoria imobiliária, com um episódio por capítulo, simulações e oportunidades no Lanceflix." },
      { property: "og:title", content: "LANCEFLIX · Bastidores do Leilão" },
      { property: "og:description", content: "Uma nova perspectiva sobre propriedades, investimentos e assessoria. Explore a seleção Lanceflix." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const navigation = [
  { label: "Explorar", mobileLabel: "Explorar", href: "#inicio", icon: Home },
  { label: "Séries", mobileLabel: "Séries", href: "#jornada", icon: Film },
  { label: "Oportunidades", mobileLabel: "Ofertas", href: "#ferramentas", icon: Tag },
  { label: "Mentoria", mobileLabel: "Mentoria", href: "#bonus", icon: Gift },
];
const calculatorLink = { label: "Calculadora", mobileLabel: "Calcular", icon: Calculator };

function Index() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<CatalogItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const student = useStudent();
  const { journey, episodes, properties } = student.content;
  const [active, setActive] = useState("#inicio");
  const [headerSolid, setHeaderSolid] = useState(false);
  const first = episodes[0];
  const progress = useWatchProgress();
  const [trailerOn, setTrailerOn] = useState(false);
  const [muted, setMuted] = useState(true);
  const continueWatching = episodes
    .filter((item) => progress[item.id])
    .sort((a, b) => (progress[b.id]?.updatedAt ?? 0) - (progress[a.id]?.updatedAt ?? 0))
    .map((item) => ({ ...item, progress: percentWatched(progress[item.id]) ?? 1 }));
  const selectItem = (item: CatalogItem) => {
    if (item.category === "Temporada") { void navigate({ to: "/serie/bastidores-do-leilao", search: { temporada: parseSeason(item.seasonNumber) } }); return; }
    if (item.category === "Episódio") { void navigate({ to: "/assistir/$episodeId", params: { episodeId: item.id } }); return; }
    setSelected(item);
  };
  useWebMCP({
    name: "list_home_catalog", description: "Consulta as temporadas e seleções de ofertas exibidas na página inicial.",
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => runWebMCPTool("list_home_catalog", () => [...journey, ...properties.slice(0, 10)].map(item => `${item.id}: ${item.title} — ${item.category}`).join("\n") || "Nenhum conteúdo exibido."),
  });
  useWebMCP({
    name: "open_catalog_search", description: "Abre a pesquisa do catálogo na página atual.",
    execute: () => runWebMCPTool("open_catalog_search", () => { setSearchOpen(true); return "Pesquisa aberta."; }),
  });

  useEffect(() => {
    const update = () => setHeaderSolid(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
    }, { rootMargin: "-15% 0px -65% 0px" });
    for (const item of navigation) {
      const section = document.getElementById(item.href.slice(1));
      if (section) observer.observe(section);
    }
    return () => { window.removeEventListener("scroll", update); observer.disconnect(); };
  }, []);

  return (
    <div className="min-h-screen overflow-x-clip bg-background text-foreground">
      <header className={cn("fixed inset-x-0 top-0 z-50 transition-colors duration-300", headerSolid ? "bg-background/95 shadow-cinema backdrop-blur-lg" : "bg-background")}>
        <div className="flex h-18 items-center gap-2 px-5 sm:gap-4 md:h-20 md:px-12 lg:gap-10 lg:px-16">
          <Button asChild variant="link" className="h-12 shrink-0 p-0 font-display text-2xl text-primary hover:no-underline sm:text-3xl md:text-4xl"><a href="#inicio" aria-label="Explorar Lanceflix" onClick={() => setActive("#inicio")}><LanceflixLogo /></a></Button>
          <nav aria-label="Navegação principal" className="scrollbar-none flex min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex-none">
            {navigation.map((item) => <Button key={item.href} asChild variant="ghost" className={cn("h-10 shrink-0 rounded-full px-3 text-xs sm:text-sm lg:h-11 lg:px-4", active === item.href ? "bg-foreground/20 font-bold text-foreground" : "text-muted-foreground")}><a href={item.href} onClick={() => setActive(item.href)} aria-current={active === item.href ? "location" : undefined}><span className="lg:hidden">{item.mobileLabel}</span><span className="hidden lg:inline">{item.label}</span></a></Button>)}
            <Button asChild variant="ghost" className="h-10 shrink-0 rounded-full px-3 text-xs text-muted-foreground sm:text-sm lg:h-11 lg:px-4"><Link to="/calculadora"><span className="lg:hidden">{calculatorLink.mobileLabel}</span><span className="hidden lg:inline">{calculatorLink.label}</span></Link></Button>
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-1 md:gap-3">
            <Button variant="ghost" size="touch-icon" aria-label="Pesquisar" title="Pesquisar" onClick={() => setSearchOpen(true)} className="rounded-full"><Search /></Button>
            <Button asChild variant="ghost" size="touch-icon" title="Minha lista" className="hidden sm:inline-flex"><a href="#minha-lista" aria-label="Minha lista"><Bookmark /></a></Button>
            <Button variant="ghost" size="touch-icon" aria-label={student.user ? "Seu Lanceflix" : "Entrar no Lanceflix"} title={student.user ? "Seu Lanceflix" : "Entrar"} onClick={() => student.setAccountOpen(true)} className="rounded-full">{student.profile.data?.avatarUrl ? <img src={student.profile.data.avatarUrl} alt="" className="size-9 rounded-md object-cover" /> : <span className="grid size-9 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground">{student.user ? (student.profile.data?.display_name || "Você").slice(0, 2).toUpperCase() : <User className="size-5" />}</span>}</Button>
          </div>
        </div>
      </header>

      <main>
        <section id="inicio" aria-label="Bastidores do Leilão" className="featured-film relative isolate overflow-hidden">
          <img src={hero} alt="Martelo e chaves de um imóvel com a cidade de São Paulo ao fundo" width={1600} height={912} fetchPriority="high" className={cn("hero-art hero-motion absolute inset-0 h-full w-full object-cover transition-opacity duration-1000", trailerOn && "opacity-0")} />
          <HeroTrailer onPlaying={setTrailerOn} muted={muted} />
          <div className="hero-side absolute inset-0" />
          <div className="hero-bottom absolute inset-0" />
          {trailerOn && <Button variant="round" size="touch-icon" aria-label={muted ? "Ativar som do trailer" : "Desativar som do trailer"} onClick={() => setMuted((value) => !value)} className="absolute right-4 top-4 z-10 size-10 border border-foreground/30 bg-background/40 backdrop-blur md:right-6 md:top-6">{muted ? <VolumeX /> : <Volume2 />}</Button>}
          <div className="hero-content relative flex flex-col justify-end px-5 md:px-10 lg:px-14">
            <div className="max-w-xl text-left md:max-w-2xl">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em]"><span className="font-display text-3xl tracking-normal text-primary">L</span><span>SÉRIE</span></p>
              <h1 className={cn("hero-title mt-1 origin-bottom-left text-5xl leading-none drop-shadow-lg transition-transform duration-1000 sm:text-6xl lg:text-7xl xl:text-8xl", trailerOn && "md:scale-90")}>Bastidores<br />do Leilão</h1>
              <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-semibold text-foreground/90 md:text-sm">
                <span>Série</span><span aria-hidden="true" className="text-muted-foreground">•</span>
                <span>Leilão de imóveis</span><span aria-hidden="true" className="text-muted-foreground">•</span>
                <span>{journey.length} temporadas</span><span aria-hidden="true" className="text-muted-foreground">•</span>
                <span>{episodes.length} episódios</span>
                <span aria-label="Classificação indicativa: livre" className="ml-1 grid size-5 place-items-center rounded-sm bg-success text-[11px] font-bold text-background">L</span>
              </p>
              <p className={cn("mt-3 max-w-md text-sm leading-relaxed text-foreground/90 transition-[opacity,max-height] duration-700 md:text-base", trailerOn && "md:max-h-0 md:opacity-0")}>O que está por trás de uma oferta abaixo do mercado? Da origem do desconto à entrega das chaves.</p>
              <div className="mt-5 flex flex-wrap gap-2 md:mt-6 md:gap-3">
                {first && <CatalogAction item={first} label={progress[first.id] ? "Continuar" : "Assistir"} className="px-6 text-base sm:px-8 md:h-12 md:text-lg" />}
                <Button asChild variant="cinema" size="touch" className="px-5 sm:px-6 md:h-12 md:text-lg"><Link to="/serie/bastidores-do-leilao">Mais informações</Link></Button>
              </div>
              {!student.hasAccess && <Button asChild variant="link" className="mt-1 h-auto whitespace-normal px-0 py-2 text-xs text-foreground/80 md:text-sm"><Link to="/comprar"><LockKeyhole className="size-4" />Série completa · {formatPlanPrice(student.planPrice)} · Acesso permanente</Link></Button>}
            </div>
          </div>
          <p className="absolute bottom-4 right-4 hidden items-center gap-2 rounded-md bg-background/70 px-3 py-2 text-xs font-semibold backdrop-blur md:flex md:bottom-6 md:right-6"><span className="size-2 rounded-full bg-success" />Primeiro episódio gratuito</p>
        </section>

        <div className="relative z-10 mt-6 md:mt-8">
          {continueWatching.length > 0 && <ContentRow id="continuar" title={`Continuar assistindo${student.profile.data?.display_name ? ` como ${student.profile.data.display_name}` : ""}`}>
            {continueWatching.map((item) => <FilmCard key={item.id} item={item} onSelect={selectItem} />)}
          </ContentRow>}
          <ContentRow id="jornada" title="Temporadas de Bastidores do Leilão" subtitle="A série completa · Do primeiro contato à entrega das chaves">
            {journey.map((item) => <FilmCard key={item.id} item={item} onSelect={selectItem} />)}
          </ContentRow>
          <ContentRow id="ferramentas" title="Top 10 oportunidades para explorar hoje" subtitle="Caminhos de pesquisa no catálogo Larimobi">
            {properties.slice(0, 10).map((item, index) => <FilmCard key={item.id} item={item} rank={index + 1} onSelect={selectItem} />)}
          </ContentRow>
          <MyList onSelect={selectItem} />
          <ContentRow id="canal" title="Na tela do Lanceflix" subtitle="Novas perspectivas, a qualquer hora">
            {onAir.map((item) => <FilmCard key={item.id} item={item} onSelect={selectItem} />)}
          </ContentRow>

          <section id="bonus" aria-label="Lanceflix Avançado" className="relative mt-10 overflow-hidden border-y border-border">
            <img src={mentorship.image} alt="Imagem ilustrativa de uma assessora de leilões de blazer, segurando documentos em um escritório" loading="lazy" width={1536} height={864} className="absolute inset-0 h-full w-full object-cover object-right-top" />
            <div className="hero-side absolute inset-0" />
            <div className="hero-bottom absolute inset-0" />
            <div className="relative px-5 py-12 md:px-12 md:py-16 lg:px-16">
              <p className="text-xs font-bold text-live">VÁ ALÉM · ACOMPANHAMENTO PRÓXIMO</p>
              <h2 className="mt-3 font-display text-5xl md:text-7xl">Lanceflix<br />Avançado</h2>
              <p className="mt-3 max-w-md text-sm leading-relaxed text-foreground/90 md:text-base">{mentorship.description}</p>
              <Button asChild variant="play" size="touch" className="mt-6"><Link to={mentorshipSalesPath}>Conhecer a mentoria<ArrowRight /></Link></Button>
            </div>
          </section>
        </div>
      </main>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-5 pb-28 pt-10 md:px-12 md:pb-10 lg:px-16">
        <LanceflixLogo className="text-2xl" /><p className="text-xs text-muted-foreground">© Lanceflix · Bastidores do Leilão</p>
      </footer>

      <nav aria-label="Navegação no celular" className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden">
        {[...navigation.slice(0, 2), { href: "#minha-lista", label: "Minha lista", mobileLabel: "Minha lista", icon: Bookmark }].map((item) => { const Icon = item.icon; return <Button key={item.href} asChild variant="ghost" className={cn("h-16 flex-col gap-1 rounded-none px-1 py-2 text-[10px] [&_svg]:size-5", active === item.href ? "text-foreground" : "text-muted-foreground")}><a href={item.href} onClick={() => setActive(item.href)} aria-current={active === item.href ? "location" : undefined}><Icon className={active === item.href ? "stroke-[2.5]" : ""} />{item.mobileLabel}</a></Button>; })}
        <Button asChild variant="ghost" className="order-none h-16 flex-col gap-1 rounded-none px-1 py-2 text-[10px] text-muted-foreground [&_svg]:size-5"><Link to="/calculadora"><Calculator />{calculatorLink.mobileLabel}</Link></Button>
        <Button variant="ghost" aria-label="Seu Lanceflix" onClick={() => student.setAccountOpen(true)} className="h-16 flex-col gap-1 rounded-none px-1 py-2 text-[10px] text-muted-foreground [&_svg]:size-5"><User />Você</Button>
      </nav>

      <FilmDetails item={selected} onClose={() => setSelected(null)} />
      <PurchaseAdvisor aboveMobileNav />
      <CatalogSearch open={searchOpen} onClose={() => setSearchOpen(false)} onSelect={selectItem} />
    </div>
  );
}

/** Trailer silencioso no destaque, iniciado após alguns segundos (desligado em telas pequenas, economia de dados e movimento reduzido). */
function HeroTrailer({ onPlaying, muted }: { onPlaying: (playing: boolean) => void; muted: boolean }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const trailer = heroTrailer;
  useEffect(() => {
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!trailer || connection?.saveData || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setEnabled(true), 1200);
    return () => window.clearTimeout(timer);
  }, [trailer]);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => { if (entry && !entry.isIntersecting) { element.pause(); onPlaying(false); } else if (entry?.isIntersecting && element.currentTime > 0 && !element.ended) void element.play().catch(() => {}); }, { threshold: 0.3 });
    observer.observe(element);
    return () => observer.disconnect();
  }, [enabled, onPlaying]);
  if (!enabled || !trailer) return null;
  return <video ref={ref} src={trailer.src} muted={muted} autoPlay playsInline preload="auto" aria-hidden="true" tabIndex={-1}
    onPlaying={() => onPlaying(true)}
    loop
    className="hero-art absolute inset-0 h-full w-full object-cover" />;
}
