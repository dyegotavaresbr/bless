import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as isVideoReady } from "./catalog-D5xuvLsm.mjs";
import { r as isFreeEpisode } from "./access-plan-DBjQL9jI.mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent } from "./student-provider-BIuJdWpv.mjs";
import { r as cn, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { f as Play, v as LockKeyhole, w as Film } from "../_libs/lucide-react.mjs";
import { t as FavoriteButton } from "./favorite-button-2U74y-sq.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/episode-list-BW_blpsU.js
var import_jsx_runtime = require_jsx_runtime();
function EpisodeList({ season, currentId }) {
	const student = useStudent();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
		"aria-label": `Episódios da temporada ${season.seasonNumber}`,
		className: "divide-y divide-border",
		children: season.episodes.map((episode) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
			className: cn("flex items-center gap-3 py-4 sm:gap-5", currentId === episode.id && "bg-accent/30"),
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "hidden w-6 shrink-0 text-center text-lg text-muted-foreground sm:block",
					children: episode.chapterNumber
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "ghost",
					className: "group relative h-auto w-28 shrink-0 overflow-hidden rounded-md p-0 sm:w-44",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/assistir/$episodeId",
						params: { episodeId: episode.id },
						"aria-label": `Abrir episódio ${episode.chapterNumber}: ${episode.title}`,
						"aria-current": currentId === episode.id ? "page" : void 0,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: episode.image,
								alt: "",
								loading: "lazy",
								width: 768,
								height: 432,
								className: "aspect-video w-full object-cover"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cover-shade absolute inset-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "absolute inset-0 grid place-items-center text-foreground",
								children: student.isLocked(episode.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
									"aria-label": "Episódio bloqueado",
									className: "size-6"
								}) : isVideoReady(episode) || student.availableVideos.data?.includes(episode.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-6 fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "size-6" })
							})
						]
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "link",
							className: "h-auto justify-start whitespace-normal p-0 text-left text-sm font-bold text-foreground sm:text-base",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: "/assistir/$episodeId",
								params: { episodeId: episode.id },
								children: episode.title
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-1 text-xs text-muted-foreground",
							children: [
								"Episódio ",
								episode.chapterNumber,
								" · ",
								isFreeEpisode(episode.id) ? "Gratuito" : student.isLocked(episode.id) ? "Exclusivo do plano" : "Acesso liberado",
								!isVideoReady(episode) && !student.availableVideos.data?.includes(episode.id) && " · Em preparação"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 hidden max-w-3xl text-sm leading-relaxed text-muted-foreground md:block",
							children: episode.description
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
					item: episode,
					compact: true
				})
			]
		}, episode.id))
	});
}
//#endregion
export { EpisodeList as t };
