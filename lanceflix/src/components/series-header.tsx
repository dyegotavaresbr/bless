import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LanceflixLogo } from "@/components/lanceflix-logo";

export function SeriesHeader() {
  return <header className="border-b border-border bg-background/95">
    <nav aria-label="Navegação da série" className="mx-auto flex h-18 max-w-7xl items-center gap-4 px-5 md:h-20 md:px-12">
      <Button asChild variant="link" className="h-12 shrink-0 p-0 text-2xl hover:no-underline md:text-3xl"><Link to="/" aria-label="Explorar Lanceflix"><LanceflixLogo /></Link></Button>
      <Button asChild variant="ghost" className="ml-auto min-h-12"><Link to="/"><ArrowLeft />Explorar</Link></Button>
    </nav>
  </header>;
}