import { a as mentorship, i as journey, l as properties, n as catalog, o as onAir } from "./catalog-D5xuvLsm.mjs";
import { c as booleanType, d as numberType, f as objectType, l as enumType, p as stringType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/catalog-management-DOtVtgCp.js
var imageChoices = [...new Map(catalog.map((item) => [item.id, {
	id: item.id,
	title: item.title,
	image: item.image
}])).values()];
var idSchema = stringType().regex(/^[a-z0-9-]+$/).max(80);
var catalogEntrySchema = objectType({
	id: idSchema,
	kind: enumType([
		"season",
		"episode",
		"offer"
	]),
	title: stringType().trim().min(1).max(160),
	description: stringType().trim().max(2e3),
	image_key: stringType().refine((key) => imageChoices.some((item) => item.id === key), "Escolha uma capa disponível."),
	season_number: numberType().int().min(1).max(100).nullable(),
	chapter_number: numberType().int().min(1).max(1e3).nullable(),
	href: stringType().max(1e3),
	published: booleanType(),
	position: numberType().int().min(0).max(1e4)
}).superRefine((entry, ctx) => {
	if (entry.kind !== "offer" && !entry.season_number) ctx.addIssue({
		code: "custom",
		message: "Selecione a temporada."
	});
	if (entry.kind === "episode" && !entry.chapter_number) ctx.addIssue({
		code: "custom",
		message: "Informe o número do episódio."
	});
	if (entry.kind === "offer") try {
		const url = new URL(entry.href);
		if (url.protocol !== "https:" || url.hostname !== "larimobi.com" || url.username || url.password) throw new Error();
	} catch {
		ctx.addIssue({
			code: "custom",
			message: "Use um link https://larimobi.com/."
		});
	}
	if (entry.id === "caminho" && (!entry.published || entry.kind !== "episode" || entry.season_number !== 1 || entry.chapter_number !== 1)) ctx.addIssue({
		code: "custom",
		message: "O primeiro episódio permanece publicado e gratuito."
	});
});
var defaultEntries = [
	...journey.map((item, index) => ({
		id: item.id,
		kind: "season",
		title: item.title,
		description: item.description,
		image_key: item.id,
		season_number: item.seasonNumber,
		chapter_number: null,
		href: "",
		published: true,
		position: index
	})),
	...journey.flatMap((item) => item.episodes.map((episode, index) => ({
		id: episode.id,
		kind: "episode",
		title: episode.title,
		description: episode.description,
		image_key: episode.id,
		season_number: episode.seasonNumber,
		chapter_number: episode.chapterNumber,
		href: "",
		published: true,
		position: index
	}))),
	...properties.map((item, index) => ({
		id: item.id,
		kind: "offer",
		title: item.title,
		description: item.description,
		image_key: item.id,
		season_number: null,
		chapter_number: null,
		href: item.href,
		published: true,
		position: index
	}))
];
function hydrateEntries(entries) {
	return entries.map((entry) => {
		const original = defaultEntries.find((row) => row.id === entry.id);
		return {
			...entry,
			title: entry.title || original?.title || entry.id,
			description: entry.description || original?.description || ""
		};
	});
}
function resolveCatalog(input) {
	const rows = hydrateEntries(input).filter((entry) => entry.published).sort((a, b) => a.position - b.position);
	const image = (key) => imageChoices.find((item) => item.id === key)?.image ?? mentorship.image;
	const seasons = rows.filter((row) => row.kind === "season").map((row) => {
		const number = row.season_number ?? 1;
		const episodes = rows.filter((entry) => entry.kind === "episode" && entry.season_number === number).map((entry) => ({
			id: entry.id,
			category: "Episódio",
			title: entry.title,
			description: entry.description,
			image: image(entry.image_key),
			seasonNumber: number,
			chapterNumber: entry.chapter_number ?? 1,
			sourceChapterId: entry.id,
			href: `/assistir/${entry.id}`,
			action: "Ver episódio"
		}));
		return {
			id: row.id,
			category: "Temporada",
			title: row.title,
			description: row.description,
			image: image(row.image_key),
			seasonNumber: number,
			href: `/serie/bastidores-do-leilao?temporada=${number}`,
			action: "Ver episódios",
			tag: `TEMPORADA ${number}`,
			episodes
		};
	});
	const episodes = seasons.flatMap((season) => season.episodes);
	const offers = rows.filter((row) => row.kind === "offer").slice(0, 10).map((row) => ({
		id: row.id,
		category: "Imóveis",
		title: row.title,
		description: row.description,
		image: image(row.image_key),
		href: row.href,
		action: "Explorar ofertas"
	}));
	return {
		journey: seasons,
		episodes,
		properties: offers,
		catalog: [
			...seasons,
			...episodes,
			...offers,
			...onAir,
			mentorship
		]
	};
}
function filterCatalog(items, query) {
	const normalize = (value) => value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLocaleLowerCase("pt-BR");
	const term = normalize(query.trim());
	return items.filter((item) => normalize(`${item.title} ${item.description} ${item.category}`).includes(term));
}
var planPriceSchema = objectType({
	environment: enumType(["sandbox", "live"]),
	amount: numberType().int().min(100, "O valor mínimo é R$ 1,00.").max(1e7)
});
function formatPlanPrice(amount) {
	return new Intl.NumberFormat("pt-BR", {
		style: "currency",
		currency: "BRL"
	}).format(amount / 100);
}
//#endregion
export { hydrateEntries as a, resolveCatalog as c, formatPlanPrice as i, defaultEntries as n, imageChoices as o, filterCatalog as r, planPriceSchema as s, catalogEntrySchema as t };
