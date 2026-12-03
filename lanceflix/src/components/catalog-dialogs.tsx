import { LockKeyhole, Search } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { searchCatalog, type CatalogItem } from "@/lib/catalog";
import { FavoriteButton } from "./favorite-button";
import { useStudent } from "./student-provider";
import { LanceflixLogo } from "./lanceflix-logo";
import { CatalogAction } from "./catalog-action";
import { filterCatalog } from "@/lib/catalog-management";
import { useWebMCP } from "use-webmcp-tool";
import { runWebMCPTool } from "@/lib/webmcp-telemetry";

export function FilmDetails({ item, onClose }: { item: CatalogItem | null; onClose: () => void }) {
  const student = useStudent();
  return (
    <Dialog open={item !== null} onOpenChange={(open) => { if (!open) onClose(); }}>
      {item && <DialogContent className="max-w-2xl gap-0 overflow-x-hidden p-0">
        <div className="relative aspect-video">
          <img src={item.image} alt={item.title} width={768} height={432} className="h-full w-full object-cover" />
          <div className="cover-shade absolute inset-0" />
          <LanceflixLogo className="absolute bottom-4 left-5 text-2xl" />
        </div>
        <div className="space-y-4 px-5 pb-6 pt-2 md:px-8">
          <p className="text-xs font-semibold text-muted-foreground">{item.category} · Lanceflix {item.tag && `· ${item.tag}`}</p>
          <DialogTitle className="text-2xl font-bold leading-tight md:text-3xl">{item.title}</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">{item.description}</DialogDescription>
          {item.progress !== undefined && <div className="space-y-2"><progress value={item.progress} max={100} aria-label="Andamento do episódio" className="watch-progress h-1 w-full" /><p className="text-xs text-muted-foreground">{item.progress}% do episódio concluído</p></div>}
          <div className="flex flex-wrap gap-3"><CatalogAction item={item} className="w-full sm:w-auto" />
          <FavoriteButton item={item} /></div>
          {student.error && <p role="alert" className="text-sm text-destructive">{student.error}</p>}
        </div>
      </DialogContent>}
    </Dialog>
  );
}

export function CatalogSearch({ open, onClose, onSelect }: {
  open: boolean;
  onClose: () => void;
  onSelect: (item: CatalogItem) => void;
}) {
  const student = useStudent();
  const [query, setQuery] = useState("");
  const results = filterCatalog(student.content.catalog, query);
  function changeQuery(value: string) {
    if (typeof value !== "string") throw new Error("A pesquisa deve ser um texto.");
    setQuery(value);
  }
  useWebMCP({
    name: "search_visible_catalog", description: "Altera o texto da pesquisa aberta do catálogo.", enabled: open,
    inputSchema: { type: "object", properties: { query: { type: "string", description: "Texto a pesquisar." } }, required: ["query"] },
    execute: ({ query }: { query: string }) => runWebMCPTool("search_visible_catalog", () => { changeQuery(query); return "Pesquisa atualizada."; }),
  });
  useWebMCP({
    name: "read_catalog_results", description: "Lista os resultados atualmente exibidos na pesquisa aberta.", enabled: open,
    annotations: { readOnlyHint: true, untrustedContentHint: true },
    execute: () => runWebMCPTool("read_catalog_results", () => results.map(item => `${item.id}: ${item.title} — ${item.category}`).join("\n") || "Nenhum resultado."),
  });
  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) { onClose(); setQuery(""); } }}>
      <DialogContent className="max-w-2xl pt-6">
        <DialogTitle className="pr-12 text-2xl font-bold">Seu próximo título</DialogTitle>
        <DialogDescription className="sr-only">Encontre conteúdos da seleção Lanceflix</DialogDescription>
        <label className="flex h-12 items-center gap-3 rounded-md border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring">
          <Search className="size-5 shrink-0 text-muted-foreground" />
          <input value={query} onChange={(event) => changeQuery(event.target.value)} aria-label="Pesquisar na seleção" placeholder="O que você quer descobrir?" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground" />
        </label>
        <div className="max-h-[52dvh] space-y-2 overflow-y-auto" aria-live="polite">
          {results.length === 0 ? <p className="py-8 text-center text-sm text-muted-foreground">Ainda não temos resultados para essa pesquisa.</p> : results.map((item) => (
            <Button key={item.id} variant="ghost" onClick={() => { onClose(); onSelect(item); }} className="flex h-auto w-full justify-start gap-3 whitespace-normal rounded-md p-2 text-left">
              <img src={item.image} alt="" loading="lazy" width={768} height={432} className="aspect-video w-24 shrink-0 rounded-sm object-cover sm:w-32" />
              <span className="min-w-0"><span className="block text-sm font-semibold leading-snug">{item.title}</span><span className="mt-1 block text-xs text-muted-foreground">{item.category}{item.seasonNumber && ` · Temporada ${item.seasonNumber}`}</span></span>
              {item.category === "Episódio" && student.isLocked(item.id) && <LockKeyhole aria-label="Episódio bloqueado" className="ml-auto size-5 shrink-0 text-muted-foreground" />}
            </Button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}