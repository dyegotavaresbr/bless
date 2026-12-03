import { Link } from "@tanstack/react-router";
import { ArrowUpRight, ListVideo, LockKeyhole, Play } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { parseSeason, type CatalogItem } from "@/lib/catalog";
import { useStudent } from "./student-provider";

export function CatalogAction({ item, compact = false, label, className }: { item: CatalogItem; compact?: boolean; label?: string; className?: string }) {
  const student = useStudent();
  const locked = item.category === "Episódio" && student.isLocked(item.id);
  const shared: ButtonProps = { variant: "play", size: compact ? "touch-icon" : "touch", className };
  const content = <>{item.category === "Temporada" ? <ListVideo /> : locked ? <LockKeyhole /> : item.category === "Episódio" ? <Play className="fill-current" /> : <ArrowUpRight />}{!compact && (label ?? (locked ? "Desbloquear episódio" : item.action))}</>;
  const ariaLabel = `${label ?? item.action}: ${item.title}`;
  if (item.category === "Episódio") return <Button asChild {...shared}><Link to="/assistir/$episodeId" params={{ episodeId: item.id }} aria-label={ariaLabel}>{content}</Link></Button>;
  if (item.category === "Temporada") return <Button asChild {...shared}><Link to="/serie/bastidores-do-leilao" search={{ temporada: item.seasonNumber ?? 1 }} aria-label={ariaLabel}>{content}</Link></Button>;
  if (item.category === "Mentoria") return <Button asChild {...shared}><Link to="/mentoria" aria-label={ariaLabel}>{content}</Link></Button>;
  return <Button asChild {...shared}><a href={item.href} target="_blank" rel="noopener noreferrer" aria-label={ariaLabel}>{content}</a></Button>;
}