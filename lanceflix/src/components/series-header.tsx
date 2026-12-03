import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { LanceflixLogo } from "@/components/lanceflix-logo";

const links = [
  { to: "/", label: "Explorar" },
  { to: "/calculadora", label: "Calculadora" },
  { to: "/mentoria", label: "Mentoria" },
] as const;

export function SeriesHeader() {
  return <header className="sticky top-0 z-50 border-b border-border bg-background/95 backdrop-blur-lg">
    <nav aria-label="Navegação principal" className="mx-auto flex h-18 max-w-7xl items-center gap-2 px-4 md:h-20 md:gap-6 md:px-12">
      <Button asChild variant="link" className="h-12 shrink-0 p-0 text-2xl hover:no-underline md:text-3xl"><Link to="/" aria-label="Explorar Lanceflix"><LanceflixLogo /></Link></Button>
      <div className="scrollbar-none ml-auto flex min-w-0 items-center gap-1 overflow-x-auto md:ml-0">
        {links.map((link) => <Button key={link.to} asChild variant="ghost" className="h-10 shrink-0 rounded-full px-3 text-xs text-muted-foreground sm:text-sm">
          <Link to={link.to} activeOptions={{ exact: true }} activeProps={{ className: "bg-foreground/20 font-bold text-foreground" }}>{link.label}</Link>
        </Button>)}
      </div>
    </nav>
  </header>;
}
