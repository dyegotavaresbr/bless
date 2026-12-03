import { ChevronLeft, ChevronRight, ChevronsRight } from "lucide-react";
import type { ReactNode } from "react";
import { useRowScroll } from "@/hooks/use-row-scroll";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ContentRow({ id, title, subtitle, children }: {
  id: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const { trackRef, onScroll, scroll, hasScrolled, canScroll, atStart, atEnd } = useRowScroll();
  const showHint = canScroll && !hasScrolled;

  return (
    <section id={id} aria-label={title} className="group/row scroll-mt-28 py-4 md:py-5">
      <div className="mb-2 flex min-h-10 items-center justify-between gap-3 px-5 md:px-12 lg:px-16">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-snug md:text-2xl">{title}</h2>
          {subtitle && <p className="mt-1 text-xs text-muted-foreground md:text-sm">{subtitle}</p>}
        </div>
        <span data-swipe-hint="arrow" data-visible={showHint} aria-hidden="true" className={cn("flex h-9 w-9 shrink-0 items-center justify-end text-muted-foreground transition-opacity duration-300 md:hidden", showHint ? "opacity-75" : "opacity-0")}>
          <ChevronsRight className="size-5" />
        </span>
      </div>
      <div className="relative">
        <div ref={trackRef} onScroll={onScroll} tabIndex={0} aria-label={`Conteúdos de ${title}`} className="content-track scrollbar-none flex scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 py-4 md:scroll-px-12 md:px-12 lg:scroll-px-16 lg:px-16">
          {children}
        </div>
        <Button variant="cinema" size="touch-icon" aria-label={`Voltar em ${title}`} disabled={!canScroll || atStart} onClick={() => scroll(-1)} className="row-arrow absolute left-1 top-1/2 z-20 size-10 -translate-y-1/2 md:size-12 lg:left-3"><ChevronLeft /></Button>
        <Button variant="cinema" size="touch-icon" aria-label={`Avançar em ${title}`} disabled={!canScroll || atEnd} onClick={() => scroll(1)} className="row-arrow absolute right-1 top-1/2 z-20 size-10 -translate-y-1/2 md:size-12 lg:right-3"><ChevronRight /></Button>
        <div data-swipe-hint="fade" data-visible={showHint} aria-hidden="true" className={cn("swipe-fade pointer-events-none absolute inset-y-0 right-0 w-10 transition-opacity duration-300 md:hidden", showHint ? "opacity-100" : "opacity-0")} />
      </div>
    </section>
  );
}