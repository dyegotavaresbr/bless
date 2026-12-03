import { i as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as seriesTitle } from "./catalog-D5xuvLsm.mjs";
import { i as formatPlanPrice } from "./catalog-management-DOtVtgCp.mjs";
import { r as isFreeEpisode } from "./access-plan-DBjQL9jI.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent, d as releaseEpisodePlayback, f as renewEpisodePlayback, g as startEpisodePlayback, o as getStripeEnvironment } from "./student-provider-BIuJdWpv.mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { A as ChevronRight, b as ListVideo, f as Play, j as ChevronLeft, m as Monitor, v as LockKeyhole, w as Film, y as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as Route } from "./assistir._episodeId-BbQhqYvi.mjs";
import { t as SeriesHeader } from "./series-header-BXFfNt_E.mjs";
import { t as MissingEpisode } from "./assistir._episodeId-BC_4JbAm.mjs";
import { t as FavoriteButton } from "./favorite-button-2U74y-sq.mjs";
import { t as EpisodeList } from "./episode-list-BW_blpsU.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistir._episodeId-NENPyM2y.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function EpisodeVideo({ episode }) {
	const student = useStudent();
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [source, setSource] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [state, setState] = (0, import_react.useState)("");
	const lease = (0, import_react.useRef)(null);
	const activeSource = (0, import_react.useRef)(null);
	const start = useServerFn(startEpisodePlayback);
	const renew = useServerFn(renewEpisodePlayback);
	const release = useServerFn(releaseEpisodePlayback);
	const free = isFreeEpisode(episode.id);
	const available = student.availableVideos.data?.includes(episode.id) === true;
	const locked = !free && !student.hasAccess;
	(0, import_react.useEffect)(() => {
		if (!free && !student.hasAccess) {
			setSource(null);
			activeSource.current = null;
		}
	}, [free, student.hasAccess]);
	(0, import_react.useEffect)(() => {
		if (free) return;
		const timer = window.setInterval(() => {
			const sessionId = lease.current;
			if (!sessionId) return;
			renew({ data: {
				environment: getStripeEnvironment(),
				sessionId
			} }).then((result) => {
				if (!result.active) {
					lease.current = null;
					setSource(null);
					activeSource.current = null;
					setState("session_ended");
				}
			}).catch(() => {
				lease.current = null;
				setSource(null);
				activeSource.current = null;
				setState("session_ended");
			});
		}, 2e4);
		return () => {
			window.clearInterval(timer);
			const sessionId = lease.current;
			if (sessionId) release({ data: {
				environment: getStripeEnvironment(),
				sessionId
			} }).catch(() => {});
		};
	}, [
		free,
		renew,
		release
	]);
	async function begin() {
		setBusy(true);
		setFailed(false);
		setState("");
		try {
			if (free) {
				setSource(`/api/public/videos/${episode.id}`);
				activeSource.current = `/api/public/videos/${episode.id}`;
				return;
			}
			const result = await start({ data: {
				environment: getStripeEnvironment(),
				episodeId: episode.id
			} });
			if (result.status === "ready" && "source" in result && result.source) {
				lease.current = result.sessionId ?? null;
				activeSource.current = result.source;
				setSource(result.source);
			} else setState(result.status);
		} catch {
			setState("error");
		} finally {
			setBusy(false);
		}
	}
	if (source && !failed && !locked) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
		src: source,
		poster: episode.image,
		autoPlay: true,
		controls: true,
		controlsList: "nodownload noremoteplayback",
		disablePictureInPicture: true,
		playsInline: true,
		preload: "metadata",
		"aria-label": episode.title,
		onError: () => {
			if (activeSource.current) setFailed(true);
		},
		onEnded: () => {
			const sessionId = lease.current;
			lease.current = null;
			if (sessionId) release({ data: {
				environment: getStripeEnvironment(),
				sessionId
			} });
		},
		className: "aspect-video w-full bg-background object-contain"
	}, episode.id);
	const deviceBusy = state === "device_busy";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative aspect-video overflow-hidden bg-background",
		"aria-label": `Vídeo de ${episode.title}`,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: episode.image,
				alt: "",
				width: 768,
				height: 432,
				className: "absolute inset-0 h-full w-full object-cover"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-background/70" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-0 flex flex-col items-center justify-center gap-1 px-4 text-center md:gap-2",
				children: [
					busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "hidden size-7 animate-spin text-primary sm:block md:mb-1 md:size-12" }) : locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { className: "hidden size-7 sm:block md:mb-1 md:size-12" }) : deviceBusy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Monitor, { className: "hidden size-7 sm:block md:mb-1 md:size-12" }) : available ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "hidden size-7 sm:block md:mb-1 md:size-12" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "hidden size-7 text-muted-foreground sm:block md:mb-1 md:size-12" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "text-base font-semibold md:text-xl",
						children: locked ? "Este episódio faz parte do plano" : deviceBusy ? "Seu acesso está em uso em outro dispositivo" : state === "session_ended" ? "Sua sessão de vídeo foi encerrada" : failed || state === "error" ? "Não foi possível carregar o vídeo" : available ? "Seu episódio está pronto" : "Vídeo em preparação"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "max-w-md text-xs text-muted-foreground md:text-sm",
						children: locked ? `${formatPlanPrice(student.planPrice)} · Pagamento único · Acesso permanente` : deviceBusy ? "Encerre o vídeo no outro dispositivo e tente novamente." : free ? "Primeiro episódio gratuito" : `Temporada ${episode.seasonNumber} · Episódio ${episode.chapterNumber}`
					}),
					locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						size: "touch",
						className: "mt-1 h-11 px-4 text-sm md:mt-3",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/comprar",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {}), "Desbloquear a série"]
						})
					}) : (available || deviceBusy || state || failed) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "touch",
						className: "mt-1 h-11 px-4 text-sm md:mt-3",
						disabled: busy,
						onClick: () => void begin(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), deviceBusy || state || failed ? "Tentar novamente" : "Assistir agora"]
					})
				]
			})
		]
	});
}
function WatchEpisode() {
	const { episodeId } = Route.useParams();
	const { content } = useStudent();
	const episode = content.episodes.find((item) => item.id === episodeId);
	const season = episode ? content.journey.find((item) => item.seasonNumber === episode.seasonNumber) : void 0;
	if (!episode || !season) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissingEpisode, {});
	const index = season.episodes.findIndex((item) => item.id === episode.id);
	const previous = season.episodes[index - 1];
	const next = season.episodes[index + 1];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeriesHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-7xl pb-12",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "px-5 py-3 md:px-12",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: "h-auto min-h-12 justify-start whitespace-normal px-0 text-left text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/serie/bastidores-do-leilao",
							search: { temporada: season.seasonNumber },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {}),
								seriesTitle,
								" · Temporada ",
								season.seasonNumber
							]
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EpisodeVideo, { episode }, episode.id),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "px-5 py-6 md:px-12",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs font-semibold text-muted-foreground",
							children: [
								season.title,
								" · Episódio ",
								episode.chapterNumber
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 text-2xl font-bold leading-tight md:text-3xl",
							children: episode.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground md:text-base",
							children: episode.description
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-5 flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, { item: episode }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "cinema",
								size: "touch",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/serie/bastidores-do-leilao",
									search: { temporada: season.seasonNumber },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListVideo, {}), "Todos os episódios"]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
							"aria-label": "Navegação dos episódios",
							className: "mt-6 flex justify-between gap-3 border-t border-border pt-4",
							children: [previous ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								size: "touch",
								className: "px-2 sm:px-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/assistir/$episodeId",
									params: { episodeId: previous.id },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {}), "Anterior"]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {}), next && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "cinema",
								size: "touch",
								className: "px-3 sm:px-5",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/assistir/$episodeId",
									params: { episodeId: next.id },
									children: ["Próximo episódio", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})]
								})
							})]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					"aria-label": "Episódios desta temporada",
					className: "px-5 md:px-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "mb-3 text-xl font-semibold",
						children: [
							"Temporada ",
							season.seasonNumber,
							" · ",
							season.title
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EpisodeList, {
						season,
						currentId: episode.id
					})]
				})
			]
		})]
	});
}
//#endregion
export { WatchEpisode as component };
