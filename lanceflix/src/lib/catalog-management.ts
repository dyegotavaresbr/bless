import { z } from "zod";
import { catalog, journey, properties, onAir, mentorship, type SeriesEpisode, type SeriesSeason, type CatalogItem } from "./catalog";

export const imageChoices = [...new Map(catalog.map(item => [item.id, { id: item.id, title: item.title, image: item.image }])).values()];
const idSchema = z.string().regex(/^[a-z0-9-]+$/).max(80);
export const catalogEntrySchema = z.object({
  id: idSchema, kind: z.enum(["season", "episode", "offer"]),
  title: z.string().trim().min(1).max(160), description: z.string().trim().max(2000),
  image_key: z.string().refine(key => imageChoices.some(item => item.id === key), "Escolha uma capa disponível."),
  season_number: z.number().int().min(1).max(100).nullable(), chapter_number: z.number().int().min(1).max(1000).nullable(),
  href: z.string().max(1000), published: z.boolean(), position: z.number().int().min(0).max(10000),
}).superRefine((entry, ctx) => {
  if (entry.kind !== "offer" && !entry.season_number) ctx.addIssue({ code: "custom", message: "Selecione a temporada." });
  if (entry.kind === "episode" && !entry.chapter_number) ctx.addIssue({ code: "custom", message: "Informe o número do episódio." });
  if (entry.kind === "offer") {
    try { const url = new URL(entry.href); if (url.protocol !== "https:" || url.hostname !== "larimobi.com" || url.username || url.password) throw new Error(); }
    catch { ctx.addIssue({ code: "custom", message: "Use um link https://larimobi.com/." }); }
  }
  if (entry.id === "caminho" && (!entry.published || entry.kind !== "episode" || entry.season_number !== 1 || entry.chapter_number !== 1)) ctx.addIssue({ code: "custom", message: "O primeiro episódio permanece publicado e gratuito." });
});
export type CatalogEntry = z.infer<typeof catalogEntrySchema>;
export const defaultEntries: CatalogEntry[] = [
  ...journey.map((item, index) => ({ id: item.id, kind: "season" as const, title: item.title, description: item.description, image_key: item.id, season_number: item.seasonNumber, chapter_number: null, href: "", published: true, position: index })),
  ...journey.flatMap(item => item.episodes.map((episode, index) => ({ id: episode.id, kind: "episode" as const, title: episode.title, description: episode.description, image_key: episode.id, season_number: episode.seasonNumber, chapter_number: episode.chapterNumber, href: "", published: true, position: index }))),
  ...properties.map((item, index) => ({ id: item.id, kind: "offer" as const, title: item.title, description: item.description, image_key: item.id, season_number: null, chapter_number: null, href: item.href, published: true, position: index })),
];
export function hydrateEntries(entries: CatalogEntry[]): CatalogEntry[] {
  return entries.map(entry => { const original = defaultEntries.find(row => row.id === entry.id); return { ...entry, title: entry.title || original?.title || entry.id, description: entry.description || original?.description || "" }; });
}
export function resolveCatalog(input: CatalogEntry[]) {
  const entries = hydrateEntries(input);
  const rows = entries.filter(entry => entry.published).sort((a,b) => a.position - b.position);
  const image = (key: string) => imageChoices.find(item => item.id === key)?.image ?? mentorship.image;
  const seasons: SeriesSeason[] = rows.filter(row => row.kind === "season").map(row => {
    const number = row.season_number ?? 1;
    const episodes: SeriesEpisode[] = rows.filter(entry => entry.kind === "episode" && entry.season_number === number).map(entry => ({ id: entry.id, category: "Episódio", title: entry.title, description: entry.description, image: image(entry.image_key), seasonNumber: number, chapterNumber: entry.chapter_number ?? 1, sourceChapterId: entry.id, href: `/assistir/${entry.id}`, action: "Ver episódio" }));
    return { id: row.id, category: "Temporada", title: row.title, description: row.description, image: image(row.image_key), seasonNumber: number, href: `/serie/bastidores-do-leilao?temporada=${number}`, action: "Ver episódios", tag: `TEMPORADA ${number}`, episodes };
  });
  const episodes = seasons.flatMap(season => season.episodes);
  const offers: CatalogItem[] = rows.filter(row => row.kind === "offer").slice(0,10).map(row => ({ id: row.id, category: "Imóveis", title: row.title, description: row.description, image: image(row.image_key), href: row.href, action: "Explorar ofertas" }));
  return { journey: seasons, episodes, properties: offers, catalog: [...seasons, ...episodes, ...offers, ...onAir, mentorship] as CatalogItem[] };
}
export function filterCatalog(items: CatalogItem[], query: string) {
  const normalize = (value: string) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
  const term = normalize(query.trim());
  return items.filter(item => normalize(`${item.title} ${item.description} ${item.category}`).includes(term));
}
export const planPriceSchema = z.object({ environment: z.enum(["sandbox", "live"]), amount: z.number().int().min(100, "O valor mínimo é R$ 1,00.").max(10000000) });
export function formatPlanPrice(amount: number) { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(amount / 100); }