import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as seriesTitle } from "./catalog-D5xuvLsm.mjs";
import { i as formatPlanPrice } from "./catalog-management-DOtVtgCp.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent } from "./student-provider-BIuJdWpv.mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Cjgqo3nQ.mjs";
import { t as SeriesHeader } from "./series-header-BXFfNt_E.mjs";
import { t as EpisodeList } from "./episode-list-BW_blpsU.mjs";
import { t as Route } from "./serie.bastidores-do-leilao-LNf0TblI.mjs";
import { n as hero_default, t as CatalogAction } from "./catalog-action-ctKj2yv1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/serie.bastidores-do-leilao-f88A6jqq.js
var import_jsx_runtime = require_jsx_runtime();
function SeriesPage() {
	const student = useStudent();
	const { journey, episodes } = student.content;
	const { temporada } = Route.useSearch();
	const navigate = Route.useNavigate();
	const season = journey.find((item) => item.seasonNumber === (temporada ?? 1)) ?? journey[0];
	if (!season) return null;
	const first = season.episodes[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeriesHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-label": seriesTitle,
			className: "relative overflow-hidden",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: hero_default,
					alt: "Martelo de leilão e chaves de um imóvel",
					width: 1600,
					height: 912,
					className: "absolute inset-0 h-full w-full object-cover object-right"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hero-side absolute inset-0" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hero-bottom absolute inset-0" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative mx-auto max-w-7xl px-5 pb-8 pt-10 md:px-12 md:pb-12 md:pt-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold text-primary",
							children: "UMA SÉRIE LANCEFLIX"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "hero-title mt-3 max-w-2xl text-4xl leading-tight md:text-6xl",
							children: seriesTitle
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-4 text-sm font-semibold",
							children: [
								journey.length,
								" temporadas · ",
								episodes.length,
								" episódios"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground md:text-base",
							children: "Da primeira pesquisa à entrega das chaves. A atuação em assessoria, etapa por etapa."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap gap-3",
							children: [first && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogAction, {
								item: first,
								...season.seasonNumber === 1 ? { label: "Primeiro episódio gratuito" } : {}
							}), !student.hasAccess && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "cinema",
								size: "touch",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/comprar",
									children: ["Acesso permanente · ", formatPlanPrice(student.planPrice)]
								})
							})]
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			"aria-label": "Temporadas e episódios",
			className: "mx-auto max-w-7xl px-5 pb-12 pt-6 md:px-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-2xl font-bold",
						children: "Episódios"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
						value: String(season.seasonNumber),
						onValueChange: (value) => void navigate({ search: { temporada: Number(value) } }),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
							"aria-label": "Selecionar temporada",
							className: "h-12 w-full max-w-sm bg-secondary text-secondary-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectValue, { children: [
								"Temporada ",
								season.seasonNumber,
								" · ",
								season.title
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: journey.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectItem, {
							value: String(item.seasonNumber),
							children: [
								"Temporada ",
								item.seasonNumber,
								" · ",
								item.title
							]
						}, item.id)) })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 mt-6",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "text-lg font-semibold",
						children: season.title
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground",
						children: season.description
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EpisodeList, { season })
			]
		})] })]
	});
}
//#endregion
export { SeriesPage as component };
