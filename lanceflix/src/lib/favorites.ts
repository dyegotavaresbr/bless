import { catalog } from "./catalog";

export function hasSavedEpisodes(items: readonly unknown[]) {
  return items.length > 0;
}

export function favoriteEpisodes(ids: readonly string[]) {
  return ids.flatMap((id) => {
    const item = catalog.find((entry) => entry.id === id && entry.category === "Episódio");
    return item ? [item] : [];
  });
}