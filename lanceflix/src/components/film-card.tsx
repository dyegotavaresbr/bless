import { ArrowUpRight, ListVideo, LockKeyhole, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogItem } from "@/lib/catalog";
import { useCallback, useRef, useState } from "react";
import { FavoriteButton } from "./favorite-button";
import { FilmHoverPreview } from "./film-hover-preview";
import { useStudent } from "./student-provider";

export function FilmCard({ item, onSelect, rank }: { item: CatalogItem; onSelect: (item: CatalogItem) => void; rank?: number }) {
  const student = useStudent();
  const [anchor, setAnchor] = useState<DOMRect | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const coverRef = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => { window.clearTimeout(timer.current); setAnchor(null); }, []);
  const open = () => {
    if (!window.matchMedia("(hover: hover) and (min-width: 768px)").matches) return;
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => { if (coverRef.current) setAnchor(coverRef.current.getBoundingClientRect()); }, 350);
  };
  return (
    <article onMouseEnter={open} onMouseLeave={(event) => { if (!(event.relatedTarget instanceof Element && event.relatedTarget.closest(".film-preview"))) close(); }} className={`film-card group/film relative shrink-0${rank !== undefined ? " ranked-film" : ""}`}>
      {rank !== undefined && <span className="opportunity-number" aria-hidden="true">{rank}</span>}
      <Button ref={coverRef} variant="ghost" onClick={() => onSelect(item)} aria-label={`Conhecer ${item.title}`} className="film-cover relative block h-auto w-full overflow-hidden rounded-lg p-0 text-left whitespace-normal transition-transform duration-200 hover:bg-transparent focus-visible:ring-2 film-hover">
        <img src={item.image} alt={item.title} loading="lazy" width={768} height={432} className="film-image aspect-video w-full object-cover" />
        <span className="cover-shade absolute inset-0" />
        <span className="absolute left-3 top-2 font-display text-xl text-primary" aria-hidden="true">L</span>
        {item.tag && <span className="absolute right-2 top-2 rounded-sm bg-primary px-2 py-1 text-[10px] font-bold text-primary-foreground">{item.tag}</span>}
        <span className="absolute inset-x-3 bottom-3 flex items-end justify-between gap-2">
          <span className="film-title text-sm font-bold leading-snug md:text-base">{item.title}</span>
          <span className="film-play grid size-8 shrink-0 place-items-center rounded-full border border-foreground/30 bg-foreground/15 backdrop-blur-md transition-colors group-hover/film:bg-foreground group-hover/film:text-background" aria-hidden="true">
            {item.category === "Temporada" ? <ListVideo className="size-4" /> : item.category === "Imóveis" ? <ArrowUpRight className="size-4" /> : item.category === "Episódio" && student.isLocked(item.id) ? <LockKeyhole className="size-4" /> : <Play className="size-3.5 fill-current" />}
          </span>
        </span>
        {item.progress !== undefined && <progress value={item.progress} max={100} aria-label={`Progresso de ${item.title}`} className="watch-progress absolute inset-x-0 bottom-0 h-1 w-full" />}
      </Button>
      {item.category === "Episódio" && <div className="hover-action absolute right-2 top-2"><FavoriteButton item={item} compact /></div>}
      {anchor && <FilmHoverPreview item={item} anchor={anchor} onClose={close} onSelect={(selected) => { close(); onSelect(selected); }} />}
    </article>
  );
}