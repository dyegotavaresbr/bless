import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CatalogItem } from "@/lib/catalog";
import { FavoriteButton } from "./favorite-button";
import { CatalogAction } from "./catalog-action";

export function FilmHoverPreview({ item, anchor, onSelect, onClose }: { item: CatalogItem; anchor: DOMRect; onSelect: (item: CatalogItem) => void; onClose: () => void }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    window.addEventListener("scroll", onClose, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", onClose, { capture: true });
  }, [onClose]);
  if (!mounted) return null;
  const width = Math.min(anchor.width * 1.45, window.innerWidth - 32);
  const left = Math.max(16, Math.min(anchor.left + anchor.width / 2 - width / 2, window.innerWidth - width - 16));
  const top = Math.max(80, anchor.top - anchor.height * 0.3);
  return createPortal(
    <div role="dialog" aria-label={`Prévia de ${item.title}`} onMouseLeave={onClose} className="film-preview fixed z-[60] overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-cinema" style={{ left, top, width }}>
      <Button variant="ghost" onClick={() => onSelect(item)} className="relative block h-auto w-full whitespace-normal rounded-none p-0 text-left" aria-label={`Conhecer ${item.title}`}>
        <img src={item.image} alt={item.title} className="aspect-video w-full object-cover" />
        <span className="cover-shade absolute inset-0" />
        <span className="absolute bottom-3 left-4 right-4 font-display text-2xl leading-none text-primary">{item.title}</span>
      </Button>
      <div className="space-y-3 p-4">
        <div className="flex items-center gap-2">
          <CatalogAction item={item} compact className="size-11" />
          <FavoriteButton item={item} compact />
          <Button variant="round" size="touch-icon" className="ml-auto size-11" aria-label={`Mais informações sobre ${item.title}`} onClick={() => onSelect(item)}><ChevronDown /></Button>
        </div>
        {item.progress !== undefined && <div className="flex items-center gap-3 text-sm text-muted-foreground"><progress value={item.progress} max={100} aria-label={`Progresso de ${item.title}`} className="watch-progress h-1 flex-1" /><span>{item.progress}% assistido</span></div>}
        <p className="flex flex-wrap gap-x-2 text-sm font-semibold text-muted-foreground"><span>{item.category}</span>{item.tag && <span className="rounded-sm border border-border px-1.5 text-xs">{item.tag}</span>}</p>
        <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
      </div>
    </div>,
    document.body,
  );
}
