import { ContentRow } from "./content-row";
import { FilmCard } from "./film-card";
import { useStudent } from "./student-provider";
import type { CatalogItem } from "@/lib/catalog";
import { hasSavedEpisodes } from "@/lib/favorites";

export function MyList({ onSelect }: { onSelect: (item: CatalogItem) => void }) {
  const student = useStudent();
  if (!hasSavedEpisodes(student.items)) return <div id="minha-lista" className="scroll-mt-32">{student.error && <p role="alert" className="px-5 text-sm text-destructive md:px-12">{student.error}</p>}</div>;
  return <div id="minha-lista" className="scroll-mt-32">
    <ContentRow id="favoritos" title="Minha lista" subtitle={student.items.length === 1 ? "1 episódio salvo" : student.items.length ? `${student.items.length} episódios salvos` : ""}>
      {student.items.map((item) => <FilmCard key={item.id} item={item} onSelect={onSelect} />)}
    </ContentRow>
    {student.error && <p role="alert" className="px-5 text-sm text-destructive md:px-12">{student.error}</p>}
  </div>;
}