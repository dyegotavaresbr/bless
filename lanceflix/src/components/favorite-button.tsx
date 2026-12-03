import { Check, LoaderCircle, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useStudent } from "./student-provider";
import type { CatalogItem } from "@/lib/catalog";

export function FavoriteButton({ item, compact = false }: { item: CatalogItem; compact?: boolean }) {
  const student = useStudent();
  if (item.category !== "Episódio") return null;
  const saved = student.ids.includes(item.id);
  const label = `${saved ? "Remover" : "Adicionar"} ${item.title} ${saved ? "da" : "à"} Minha lista`;
  return <Button variant="outline" size={compact ? "touch-icon" : "touch"} disabled={!!student.pending || (student.user !== null && student.favorites.isPending)} aria-label={label} aria-pressed={saved} title={label} onClick={() => void student.toggle(item.id)} className={compact ? "rounded-full bg-background/85" : ""}>
    {student.pending === item.id ? <LoaderCircle className="animate-spin" /> : saved ? <Check /> : <Plus />}
    {!compact && (saved ? "Na minha lista" : "Minha lista")}
  </Button>;
}