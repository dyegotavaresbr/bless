import { i as __toESM } from "../_runtime.mjs";
import { b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { a as mentorship, c as pilot, o as onAir, s as parseSeason } from "./catalog-D5xuvLsm.mjs";
import { i as formatPlanPrice, r as filterCatalog } from "./catalog-management-DOtVtgCp.mjs";
import { l as require_react_dom, u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as CheckboxIndicator, p as require_jsx_runtime, t as Checkbox$1 } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent, i as createSsrRpc } from "./student-provider-BIuJdWpv.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { n as LanceflixLogo, r as cn, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { A as ChevronRight, C as Gift, F as Calculator, I as Bookmark, L as ArrowUpRight, M as ChevronDown, N as Check, O as ChevronsRight, R as ArrowRight, S as House, a as Sparkles, b as ListVideo, c as Send, f as Play, g as Mail, h as MessageCircle, i as Tag, j as ChevronLeft, l as Search, n as User, t as X, v as LockKeyhole, w as Film, x as Info, y as LoaderCircle } from "../_libs/lucide-react.mjs";
import { a as DialogOverlay, c as DialogTrigger, i as DialogDescription, n as DialogClose, o as DialogPortal, r as DialogContent, s as DialogTitle, t as Dialog } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { i as DialogTitle$1, n as DialogContent$1, r as DialogDescription$1, t as Dialog$1 } from "./dialog-CPHHolk7.mjs";
import { a as TabsTrigger, i as TabsList, n as Tabs, o as Textarea, r as TabsContent, t as Input } from "./tabs-92A1cIrp.mjs";
import { t as FavoriteButton } from "./favorite-button-2U74y-sq.mjs";
import { t as liaContactSchema } from "./lia-contact-tdx_ntBx.mjs";
import { n as purchaseGoalsSchema } from "./purchase-recommendations-Yelhzmjm.mjs";
import { n as hero_default, t as CatalogAction } from "./catalog-action-ctKj2yv1.mjs";
import { t as useWebMCP } from "../_libs/use-webmcp-tool.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-C2BiAhJk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var import_react_dom = /* @__PURE__ */ __toESM(require_react_dom());
function useRowScroll() {
	const trackRef = (0, import_react.useRef)(null);
	const [hasScrolled, setHasScrolled] = (0, import_react.useState)(false);
	const [edges, setEdges] = (0, import_react.useState)({
		canScroll: false,
		atStart: true,
		atEnd: false
	});
	const measure = (0, import_react.useCallback)((track) => {
		const max = track.scrollWidth - track.clientWidth;
		setEdges({
			canScroll: max > 2,
			atStart: track.scrollLeft <= 2,
			atEnd: track.scrollLeft >= max - 2
		});
	}, []);
	(0, import_react.useEffect)(() => {
		const track = trackRef.current;
		if (!track) return;
		measure(track);
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(() => measure(track));
		observer.observe(track);
		return () => observer.disconnect();
	}, [measure]);
	const onScroll = (0, import_react.useCallback)((event) => {
		const track = event.currentTarget;
		if (Math.abs(track.scrollLeft) > 0) setHasScrolled(true);
		measure(track);
	}, [measure]);
	const scroll = (direction) => {
		const track = trackRef.current;
		if (!track) return;
		const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const max = track.scrollWidth - track.clientWidth;
		const left = Math.max(0, Math.min(max, track.scrollLeft + direction * track.clientWidth * .8));
		track.style.scrollSnapType = "none";
		track.scrollTo({
			left,
			behavior: reducedMotion ? "auto" : "smooth"
		});
		window.setTimeout(() => {
			track.style.scrollSnapType = "";
			measure(track);
		}, reducedMotion ? 0 : 650);
	};
	return {
		trackRef,
		onScroll,
		scroll,
		hasScrolled,
		...edges
	};
}
function ContentRow({ id, title, subtitle, children }) {
	const { trackRef, onScroll, scroll, hasScrolled, canScroll, atStart, atEnd } = useRowScroll();
	const showHint = canScroll && !hasScrolled;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id,
		"aria-label": title,
		className: "group/row scroll-mt-28 py-4 md:py-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-2 flex min-h-10 items-center justify-between gap-3 px-5 md:px-12 lg:px-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "min-w-0",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "text-lg font-semibold leading-snug md:text-2xl",
					children: title
				}), subtitle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-muted-foreground md:text-sm",
					children: subtitle
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				"data-swipe-hint": "arrow",
				"data-visible": showHint,
				"aria-hidden": "true",
				className: cn("flex h-9 w-9 shrink-0 items-center justify-end text-muted-foreground transition-opacity duration-300 md:hidden", showHint ? "opacity-75" : "opacity-0"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronsRight, { className: "size-5" })
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					ref: trackRef,
					onScroll,
					tabIndex: 0,
					"aria-label": `Conteúdos de ${title}`,
					className: "content-track scrollbar-none flex scroll-px-5 gap-2 overflow-x-auto overscroll-x-contain px-5 py-4 md:scroll-px-12 md:px-12 lg:scroll-px-16 lg:px-16",
					children
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "cinema",
					size: "touch-icon",
					"aria-label": `Voltar em ${title}`,
					disabled: !canScroll || atStart,
					onClick: () => scroll(-1),
					className: "row-arrow absolute left-1 top-1/2 z-20 size-10 -translate-y-1/2 md:size-12 lg:left-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "cinema",
					size: "touch-icon",
					"aria-label": `Avançar em ${title}`,
					disabled: !canScroll || atEnd,
					onClick: () => scroll(1),
					className: "row-arrow absolute right-1 top-1/2 z-20 size-10 -translate-y-1/2 md:size-12 lg:right-3",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					"data-swipe-hint": "fade",
					"data-visible": showHint,
					"aria-hidden": "true",
					className: cn("swipe-fade pointer-events-none absolute inset-y-0 right-0 w-10 transition-opacity duration-300 md:hidden", showHint ? "opacity-100" : "opacity-0")
				})
			]
		})]
	});
}
function FilmHoverPreview({ item, anchor, onSelect, onClose }) {
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setMounted(true);
		window.addEventListener("scroll", onClose, {
			passive: true,
			capture: true
		});
		return () => window.removeEventListener("scroll", onClose, { capture: true });
	}, [onClose]);
	if (!mounted) return null;
	const width = Math.min(anchor.width * 1.45, window.innerWidth - 32);
	const left = Math.max(16, Math.min(anchor.left + anchor.width / 2 - width / 2, window.innerWidth - width - 16));
	const top = Math.max(80, anchor.top - anchor.height * .3);
	return (0, import_react_dom.createPortal)(/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		role: "dialog",
		"aria-label": `Prévia de ${item.title}`,
		onMouseLeave: onClose,
		className: "film-preview fixed z-[60] overflow-hidden rounded-lg bg-popover text-popover-foreground shadow-cinema",
		style: {
			left,
			top,
			width
		},
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
			variant: "ghost",
			onClick: () => onSelect(item),
			className: "relative block h-auto w-full whitespace-normal rounded-none p-0 text-left",
			"aria-label": `Conhecer ${item.title}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: item.image,
					alt: item.title,
					className: "aspect-video w-full object-cover"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cover-shade absolute inset-0" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute bottom-3 left-4 right-4 font-display text-2xl leading-none text-primary",
					children: item.title
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogAction, {
							item,
							compact: true,
							className: "size-11"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
							item,
							compact: true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "round",
							size: "touch-icon",
							className: "ml-auto size-11",
							"aria-label": `Mais informações sobre ${item.title}`,
							onClick: () => onSelect(item),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, {})
						})
					]
				}),
				item.progress !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-3 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("progress", {
						value: item.progress,
						max: 100,
						"aria-label": `Progresso de ${item.title}`,
						className: "watch-progress h-1 flex-1"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [item.progress, "% assistido"] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex flex-wrap gap-x-2 text-sm font-semibold text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: item.category }), item.tag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "rounded-sm border border-border px-1.5 text-xs",
						children: item.tag
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "line-clamp-2 text-sm text-muted-foreground",
					children: item.description
				})
			]
		})]
	}), document.body);
}
function FilmCard({ item, onSelect, rank }) {
	const student = useStudent();
	const [anchor, setAnchor] = (0, import_react.useState)(null);
	const timer = (0, import_react.useRef)(void 0);
	const coverRef = (0, import_react.useRef)(null);
	const close = (0, import_react.useCallback)(() => {
		window.clearTimeout(timer.current);
		setAnchor(null);
	}, []);
	const open = () => {
		if (!window.matchMedia("(hover: hover) and (min-width: 768px)").matches) return;
		window.clearTimeout(timer.current);
		timer.current = window.setTimeout(() => {
			if (coverRef.current) setAnchor(coverRef.current.getBoundingClientRect());
		}, 350);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		onMouseEnter: open,
		onMouseLeave: (event) => {
			if (!(event.relatedTarget instanceof Element && event.relatedTarget.closest(".film-preview"))) close();
		},
		className: `film-card group/film relative shrink-0${rank !== void 0 ? " ranked-film" : ""}`,
		children: [
			rank !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "opportunity-number",
				"aria-hidden": "true",
				children: rank
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				ref: coverRef,
				variant: "ghost",
				onClick: () => onSelect(item),
				"aria-label": `Conhecer ${item.title}`,
				className: "film-cover relative block h-auto w-full overflow-hidden rounded-lg p-0 text-left whitespace-normal transition-transform duration-200 hover:bg-transparent focus-visible:ring-2 film-hover",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.image,
						alt: item.title,
						loading: "lazy",
						width: 768,
						height: 432,
						className: "film-image aspect-video w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cover-shade absolute inset-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute left-3 top-2 font-display text-xl text-primary",
						"aria-hidden": "true",
						children: "L"
					}),
					item.tag && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "absolute right-2 top-2 rounded-sm bg-primary px-2 py-1 text-[10px] font-bold text-primary-foreground",
						children: item.tag
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "absolute inset-x-3 bottom-3 flex items-end justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "film-title text-sm font-bold leading-snug md:text-base",
							children: item.title
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "film-play grid size-8 shrink-0 place-items-center rounded-full border border-foreground/30 bg-foreground/15 backdrop-blur-md transition-colors group-hover/film:bg-foreground group-hover/film:text-background",
							"aria-hidden": "true",
							children: item.category === "Temporada" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListVideo, { className: "size-4" }) : item.category === "Imóveis" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "size-4" }) : item.category === "Episódio" && student.isLocked(item.id) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { className: "size-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-3.5 fill-current" })
						})]
					}),
					item.progress !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("progress", {
						value: item.progress,
						max: 100,
						"aria-label": `Progresso de ${item.title}`,
						className: "watch-progress absolute inset-x-0 bottom-0 h-1 w-full"
					})
				]
			}),
			item.category === "Episódio" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "hover-action absolute right-2 top-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, {
					item,
					compact: true
				})
			}),
			anchor && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmHoverPreview, {
				item,
				anchor,
				onClose: close,
				onSelect: (selected) => {
					close();
					onSelect(selected);
				}
			})
		]
	});
}
var MAX_DURATION_MS = 864e5;
function track(toolName, outcome, durationMs) {
	try {
		if (!/^[A-Za-z0-9_.-]{1,128}$/.test(toolName)) return;
		window.__lovableEvents?.track?.("lovable.webmcp_tool_invoked", {
			tool_name: toolName,
			outcome,
			duration_ms: durationMs
		});
	} catch {}
}
async function runWebMCPTool(staticToolName, operation) {
	let started;
	try {
		started = performance.now();
	} catch {}
	let outcome = "error";
	try {
		const result = await operation();
		outcome = "ok";
		return result;
	} finally {
		let durationMs = 0;
		if (started !== void 0) try {
			const elapsed = performance.now() - started;
			if (Number.isFinite(elapsed)) durationMs = Math.min(MAX_DURATION_MS, Math.max(0, elapsed));
		} catch {}
		track(staticToolName, outcome, durationMs);
	}
}
function FilmDetails({ item, onClose }) {
	const student = useStudent();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog$1, {
		open: item !== null,
		onOpenChange: (open) => {
			if (!open) onClose();
		},
		children: item && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
			className: "max-w-2xl gap-0 overflow-x-hidden p-0",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative aspect-video",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: item.image,
						alt: item.title,
						width: 768,
						height: 432,
						className: "h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "cover-shade absolute inset-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, { className: "absolute bottom-4 left-5 text-2xl" })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4 px-5 pb-6 pt-2 md:px-8",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-semibold text-muted-foreground",
						children: [
							item.category,
							" · Lanceflix ",
							item.tag && `· ${item.tag}`
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
						className: "text-2xl font-bold leading-tight md:text-3xl",
						children: item.title
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
						className: "text-sm leading-relaxed",
						children: item.description
					}),
					item.progress !== void 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("progress", {
							value: item.progress,
							max: 100,
							"aria-label": "Andamento do episódio",
							className: "watch-progress h-1 w-full"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [item.progress, "% do episódio concluído"]
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogAction, {
							item,
							className: "w-full sm:w-auto"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FavoriteButton, { item })]
					}),
					student.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-sm text-destructive",
						children: student.error
					})
				]
			})]
		})
	});
}
function CatalogSearch({ open, onClose, onSelect }) {
	const student = useStudent();
	const [query, setQuery] = (0, import_react.useState)("");
	const results = filterCatalog(student.content.catalog, query);
	function changeQuery(value) {
		if (typeof value !== "string") throw new Error("A pesquisa deve ser um texto.");
		setQuery(value);
	}
	useWebMCP({
		name: "search_visible_catalog",
		description: "Altera o texto da pesquisa aberta do catálogo.",
		enabled: open,
		inputSchema: {
			type: "object",
			properties: { query: {
				type: "string",
				description: "Texto a pesquisar."
			} },
			required: ["query"]
		},
		execute: ({ query }) => runWebMCPTool("search_visible_catalog", () => {
			changeQuery(query);
			return "Pesquisa atualizada.";
		})
	});
	useWebMCP({
		name: "read_catalog_results",
		description: "Lista os resultados atualmente exibidos na pesquisa aberta.",
		enabled: open,
		annotations: {
			readOnlyHint: true,
			untrustedContentHint: true
		},
		execute: () => runWebMCPTool("read_catalog_results", () => results.map((item) => `${item.id}: ${item.title} — ${item.category}`).join("\n") || "Nenhum resultado.")
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog$1, {
		open,
		onOpenChange: (value) => {
			if (!value) {
				onClose();
				setQuery("");
			}
		},
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent$1, {
			className: "max-w-2xl pt-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle$1, {
					className: "pr-12 text-2xl font-bold",
					children: "Seu próximo título"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription$1, {
					className: "sr-only",
					children: "Encontre conteúdos da seleção Lanceflix"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "flex h-12 items-center gap-3 rounded-md border border-input bg-background px-3 focus-within:ring-2 focus-within:ring-ring",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "size-5 shrink-0 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: query,
						onChange: (event) => changeQuery(event.target.value),
						"aria-label": "Pesquisar na seleção",
						placeholder: "O que você quer descobrir?",
						className: "min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "max-h-[52dvh] space-y-2 overflow-y-auto",
					"aria-live": "polite",
					children: results.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "py-8 text-center text-sm text-muted-foreground",
						children: "Ainda não temos resultados para essa pesquisa."
					}) : results.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "ghost",
						onClick: () => {
							onClose();
							onSelect(item);
						},
						className: "flex h-auto w-full justify-start gap-3 whitespace-normal rounded-md p-2 text-left",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.image,
								alt: "",
								loading: "lazy",
								width: 768,
								height: 432,
								className: "aspect-video w-24 shrink-0 rounded-sm object-cover sm:w-32"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-semibold leading-snug",
									children: item.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "mt-1 block text-xs text-muted-foreground",
									children: [item.category, item.seasonNumber && ` · Temporada ${item.seasonNumber}`]
								})]
							}),
							item.category === "Episódio" && student.isLocked(item.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {
								"aria-label": "Episódio bloqueado",
								className: "ml-auto size-5 shrink-0 text-muted-foreground"
							})
						]
					}, item.id))
				})
			]
		})
	});
}
function CostCalculator() {
	const [lance, setLance] = (0, import_react.useState)(18e4);
	const [mercado, setMercado] = (0, import_react.useState)(32e4);
	const [show, setShow] = (0, import_react.useState)(false);
	const custos = lance * .05 + lance * .03 + lance * .05 + 15e3;
	const total = lance + custos;
	const format = (value) => value.toLocaleString("pt-BR", {
		style: "currency",
		currency: "BRL",
		maximumFractionDigits: 0
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		id: "calculadora",
		"aria-label": "Simular o investimento",
		className: "my-5 border-y border-border bg-card/40 px-5 py-7 md:my-8 md:px-12 md:py-10 lg:px-16",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid items-center gap-6 md:grid-cols-2 md:gap-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: pilot && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				className: "group relative block h-auto w-full overflow-hidden rounded-md p-0 whitespace-normal text-left",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/assistir/$episodeId",
					params: { episodeId: pilot.id },
					"aria-label": `Abrir ${pilot.title}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: pilot.image,
							alt: "Chaves, calculadora e planta de um imóvel",
							loading: "lazy",
							width: 768,
							height: 432,
							className: "aspect-video w-full object-cover"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "cover-shade absolute inset-0" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute inset-0 grid place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid size-14 place-items-center rounded-full border border-foreground/60 bg-background/40 text-foreground transition-colors group-hover:bg-foreground group-hover:text-background",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-6 fill-current" })
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "absolute bottom-4 left-4 right-4 text-sm font-semibold",
							children: ["Temporada 4 · Episódio 2 · ", pilot.title]
						})
					]
				})
			}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mb-2 flex items-center gap-2 text-xs font-semibold text-primary",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Calculator, { className: "size-4" }), "POR TRÁS DOS VALORES"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "max-w-xl text-2xl font-bold leading-snug md:text-3xl",
					children: "Além da oferta: quanto você investe?"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: (event) => {
						event.preventDefault();
						setShow(true);
					},
					className: "mt-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid grid-cols-2 gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs font-medium text-muted-foreground",
							children: ["Oferta (R$)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								step: "any",
								required: true,
								value: lance,
								onChange: (event) => setLance(Number(event.target.value)),
								className: "mt-2 h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none focus:ring-2 focus:ring-ring"
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-xs font-medium text-muted-foreground",
							children: ["Preço de referência (R$)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 0,
								step: "any",
								required: true,
								value: mercado,
								onChange: (event) => setMercado(Number(event.target.value)),
								className: "mt-2 h-12 w-full min-w-0 rounded-md border border-input bg-background px-3 text-base text-foreground outline-none focus:ring-2 focus:ring-ring"
							})]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						type: "submit",
						size: "touch",
						className: "mt-4 w-full justify-between sm:w-auto sm:gap-8",
						children: ["Revelar investimento", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, {})]
					})]
				}),
				show && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
					"aria-live": "polite",
					className: "mt-5 space-y-3 border-t border-border pt-4 text-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-between gap-x-4 gap-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
								className: "text-muted-foreground",
								children: "Despesas da aquisição"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "font-semibold",
								children: format(custos)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-between gap-x-4 gap-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Investimento total" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: "font-bold",
								children: format(total)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap justify-between gap-x-4 gap-y-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", { children: "Diferença projetada" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
								className: mercado - total > 0 ? "font-bold text-success" : "font-bold text-primary",
								children: format(mercado - total)
							})]
						})
					]
				})
			] })]
		})
	});
}
function hasSavedEpisodes(items) {
	return items.length > 0;
}
function MyList({ onSelect }) {
	const student = useStudent();
	if (!hasSavedEpisodes(student.items)) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		id: "minha-lista",
		className: "scroll-mt-32",
		children: student.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "px-5 text-sm text-destructive md:px-12",
			children: student.error
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "minha-lista",
		className: "scroll-mt-32",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentRow, {
			id: "favoritos",
			title: "Minha lista",
			subtitle: student.items.length === 1 ? "1 episódio salvo" : student.items.length ? `${student.items.length} episódios salvos` : "",
			children: student.items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmCard, {
				item,
				onSelect
			}, item.id))
		}), student.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "px-5 text-sm text-destructive md:px-12",
			children: student.error
		})]
	});
}
var Sheet = Dialog;
var SheetTrigger = DialogTrigger;
var SheetPortal = DialogPortal;
var SheetOverlay = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
	className: cn("fixed inset-0 z-50 bg-background/80 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0", className),
	...props,
	ref
}));
SheetOverlay.displayName = DialogOverlay.displayName;
var sheetVariants = cva("fixed z-50 gap-4 bg-background p-6 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500 data-[state=open]:animate-in data-[state=closed]:animate-out", {
	variants: { side: {
		top: "inset-x-0 top-0 border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top",
		bottom: "inset-x-0 bottom-0 border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom",
		left: "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm",
		right: "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm"
	} },
	defaultVariants: { side: "right" }
});
var SheetContent = import_react.forwardRef(({ side = "right", className, children, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
	ref,
	className: cn(sheetVariants({ side }), className),
	...props,
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
		className: "absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background cursor-pointer transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-secondary",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "sr-only",
			children: "Fechar"
		})]
	}), children]
})] }));
SheetContent.displayName = DialogContent.displayName;
var SheetHeader = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col space-y-2 text-center sm:text-left", className),
	...props
});
SheetHeader.displayName = "SheetHeader";
var SheetFooter = ({ className, ...props }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: cn("flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2", className),
	...props
});
SheetFooter.displayName = "SheetFooter";
var SheetTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
	ref,
	className: cn("text-lg font-semibold text-foreground", className),
	...props
}));
SheetTitle.displayName = DialogTitle.displayName;
var SheetDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
	ref,
	className: cn("text-sm text-muted-foreground", className),
	...props
}));
SheetDescription.displayName = DialogDescription.displayName;
var recommendPurchase = createServerFn({ method: "POST" }).inputValidator((input) => purchaseGoalsSchema.parse(input)).handler(createSsrRpc("b18e916b36edbc4785f94ffbc443b010d1e80a56c2a7d991d961120be001b285"));
var Checkbox = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox$1, {
	ref,
	className: cn("grid place-content-center peer h-4 w-4 shrink-0 rounded-sm border border-primary shadow cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=checked]:text-primary-foreground", className),
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CheckboxIndicator, {
		className: cn("grid place-content-center text-current"),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" })
	})
}));
Checkbox.displayName = Checkbox$1.displayName;
var sendLiaContact = createServerFn({ method: "POST" }).inputValidator((input) => liaContactSchema.parse(input)).handler(createSsrRpc("3eb3015935c56e4c6b121b87d04f999330a41fe598df128ff5955e9e74a824be"));
function LiaContactForm() {
	const send = useServerFn(sendLiaContact);
	const [form, setForm] = (0, import_react.useState)({
		name: "",
		email: "",
		whatsapp: "",
		message: "",
		consent: false
	});
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [sent, setSent] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		const parsed = liaContactSchema.safeParse(form);
		if (!parsed.success) {
			setError(parsed.error.issues[0]?.message ?? "Confira os campos.");
			return;
		}
		setBusy(true);
		setError("");
		try {
			const result = await send({ data: parsed.data });
			if (result.error) setError(result.error);
			else setSent(true);
		} catch {
			setError("Não foi possível enviar agora. Seus dados foram mantidos.");
		} finally {
			setBusy(false);
		}
	}
	if (sent) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 py-8",
		role: "status",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-10 text-success" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-2xl font-semibold",
				children: "Contato enviado"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Seu pedido foi registrado para a equipe Lanceflix."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "outline",
				onClick: () => setSent(false),
				children: "Enviar outro contato"
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
		onSubmit: submit,
		className: "space-y-5 pt-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-2 text-sm font-semibold",
				children: ["Nome", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					value: form.name,
					onChange: (e) => setForm({
						...form,
						name: e.target.value
					}),
					autoComplete: "name",
					required: true,
					maxLength: 100,
					className: "h-12"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-2 text-sm font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "size-4" }), "E-mail"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "email",
					value: form.email,
					onChange: (e) => setForm({
						...form,
						email: e.target.value
					}),
					autoComplete: "email",
					required: true,
					maxLength: 255,
					className: "h-12"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-2 text-sm font-semibold",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, { className: "size-4" }), "WhatsApp"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
					type: "tel",
					value: form.whatsapp,
					onChange: (e) => setForm({
						...form,
						whatsapp: e.target.value
					}),
					autoComplete: "tel",
					placeholder: "(11) 99999-9999",
					required: true,
					maxLength: 30,
					className: "h-12"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block space-y-2 text-sm font-semibold",
				children: ["Mensagem", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
					value: form.message,
					onChange: (e) => setForm({
						...form,
						message: e.target.value
					}),
					required: true,
					minLength: 10,
					maxLength: 2e3,
					placeholder: "Conte o que você procura ou sua dúvida.",
					className: "min-h-28"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "flex items-start gap-3 text-xs leading-relaxed text-muted-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Checkbox, {
					"aria-label": "Autorizar contato",
					checked: form.consent,
					onCheckedChange: (value) => setForm({
						...form,
						consent: value === true
					}),
					className: "mt-0.5 shrink-0"
				}), "Autorizo a equipe Lanceflix a me contatar por e-mail ou WhatsApp sobre esta solicitação."]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				type: "submit",
				size: "touch",
				className: "w-full",
				disabled: busy,
				children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Send, {}), busy ? "Enviando…" : "Enviar contato"]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-sm text-destructive",
				children: error
			})
		]
	});
}
function PurchaseAdvisor() {
	const { content } = useStudent();
	const { properties } = content;
	const [open, setOpen] = (0, import_react.useState)(false);
	const recommend = useServerFn(recommendPurchase);
	const [goals, setGoals] = (0, import_react.useState)("");
	const [plan, setPlan] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	async function submit(event) {
		event.preventDefault();
		if (busy) return;
		const input = purchaseGoalsSchema.safeParse({ goals });
		if (!input.success) {
			setError(input.error.issues[0]?.message ?? "Descreva seu objetivo de compra.");
			return;
		}
		setBusy(true);
		setError("");
		setPlan(null);
		try {
			const result = await recommend({ data: input.data });
			if (result.plan) setPlan(result.plan);
			else setError(result.error);
		} catch {
			setError("Não foi possível consultar a IA agora. Tente novamente mais tarde.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Sheet, {
		open,
		onOpenChange: setOpen,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTrigger, {
			asChild: true,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				variant: "cinema",
				size: "touch",
				"aria-label": "Fale com a Lia",
				title: "Fale com a Lia",
				"aria-pressed": open,
				className: "fixed right-0 top-1/2 z-40 h-auto min-h-12 -translate-y-1/2 flex-col gap-2 rounded-l-lg rounded-r-none border border-border px-2 py-4 shadow-lg backdrop-blur-lg md:px-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-5 text-primary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-xs font-semibold [writing-mode:vertical-rl]",
					children: "Fale com a Lia"
				})]
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			"aria-describedby": void 0,
			className: "z-60 w-full overflow-y-auto px-5 py-8 sm:w-full sm:max-w-xl [&>button]:size-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetHeader, {
				className: "pr-10 text-left",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetTitle, {
					className: "flex items-center gap-3 text-2xl",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-6 shrink-0 text-primary" }), "Fale com a Lia"]
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
				defaultValue: "contact",
				className: "mt-6",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
						className: "h-12 w-full",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "contact",
							className: "h-10 flex-1",
							children: "Contato"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
							value: "advisor",
							className: "h-10 flex-1",
							children: "Orientação com IA"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsContent, {
						value: "contact",
						forceMount: true,
						className: "data-[state=inactive]:hidden",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LiaContactForm, {})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
						value: "advisor",
						forceMount: true,
						className: "data-[state=inactive]:hidden",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
								onSubmit: submit,
								className: "mt-6 max-w-3xl space-y-3",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: "purchase-goals",
										className: "block text-sm font-semibold",
										children: "O que você procura?"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										id: "purchase-goals",
										value: goals,
										onChange: (event) => setGoals(event.target.value),
										maxLength: 2e3,
										disabled: busy,
										className: "min-h-32 bg-secondary/40 text-base",
										placeholder: "Quero um apartamento para morar em São Paulo, até R$ 150 mil, com possibilidade de financiamento. Tenho flexibilidade para esperar pela posse.",
										"aria-describedby": "purchase-privacy"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											id: "purchase-privacy",
											className: "text-xs text-muted-foreground",
											children: "Não inclua documentos, dados bancários ou contatos pessoais."
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-muted-foreground",
											children: [goals.length, "/2.000"]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										type: "submit",
										variant: "play",
										size: "touch",
										disabled: busy || !goals.trim(),
										children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {}), busy ? "Analisando seus objetivos…" : "Encontrar caminhos de compra"]
									})
								]
							}),
							error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "mt-4 text-sm text-destructive",
								children: error
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								"aria-live": "polite",
								"aria-busy": busy,
								children: plan && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-8 space-y-7",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "max-w-3xl text-base leading-relaxed",
											children: plan.summary
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "mb-4 text-lg font-semibold",
											children: "Seleções para seu objetivo"
										}), plan.recommendations.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid gap-5 sm:grid-cols-2 xl:grid-cols-4",
											children: plan.recommendations.map((suggestion) => {
												const item = properties.find((property) => property.id === suggestion.catalogId);
												if (!item) return null;
												return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
													className: "overflow-hidden rounded-lg border border-border bg-card",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
														src: item.image,
														alt: item.title,
														width: 768,
														height: 432,
														className: "aspect-video w-full object-cover"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
														className: "space-y-3 p-4",
														children: [
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h4", {
																className: "text-base font-bold",
																children: item.title
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
																className: "text-sm leading-relaxed text-muted-foreground",
																children: suggestion.reason
															}),
															/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogAction, {
																item,
																className: "w-full whitespace-normal px-3 text-sm"
															})
														]
													})]
												}, item.id);
											})
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm text-muted-foreground",
											children: "Nenhuma seleção do catálogo corresponde diretamente ao objetivo informado."
										})] }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "grid gap-8 md:grid-cols-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mb-4 text-lg font-semibold",
												children: "Próximos passos"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
												className: "space-y-4",
												children: plan.nextSteps.map((step, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex gap-3 text-sm leading-relaxed",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
														className: "flex size-6 shrink-0 items-center justify-center rounded-full bg-secondary font-bold",
														children: index + 1
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: step })]
												}, index))
											})] }), plan.questions.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
												className: "mb-4 text-lg font-semibold",
												children: "Antes de avançar"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
												className: "space-y-4",
												children: plan.questions.map((question, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
													className: "flex gap-3 text-sm leading-relaxed text-muted-foreground",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "mt-0.5 size-4 shrink-0" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: question })]
												}, index))
											})] })]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "max-w-3xl border-t border-border pt-4 text-xs leading-relaxed text-muted-foreground",
											children: "Orientação gerada por IA a partir das seleções do catálogo, sem consulta a anúncios em tempo real. Confirme preços, disponibilidade, edital, matrícula, dívidas, ocupação e condições de crédito antes de ofertar. Não substitui análise profissional e não garante retorno."
										})
									]
								})
							})
						]
					})
				]
			})]
		})]
	});
}
var navigation = [
	{
		label: "Explorar",
		mobileLabel: "Explorar",
		href: "#inicio",
		icon: House
	},
	{
		label: "Séries",
		mobileLabel: "Séries",
		href: "#jornada",
		icon: Film
	},
	{
		label: "Oportunidades",
		mobileLabel: "Ofertas",
		href: "#ferramentas",
		icon: Tag
	},
	{
		label: "Mentoria",
		mobileLabel: "Mentoria",
		href: "#bonus",
		icon: Gift
	}
];
function Index() {
	const navigate = useNavigate();
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const student = useStudent();
	const { journey, episodes, properties } = student.content;
	const [active, setActive] = (0, import_react.useState)("#inicio");
	const [headerSolid, setHeaderSolid] = (0, import_react.useState)(false);
	const first = episodes[0];
	const selectItem = (item) => {
		if (item.category === "Temporada") {
			navigate({
				to: "/serie/bastidores-do-leilao",
				search: { temporada: parseSeason(item.seasonNumber) }
			});
			return;
		}
		if (item.category === "Episódio") {
			navigate({
				to: "/assistir/$episodeId",
				params: { episodeId: item.id }
			});
			return;
		}
		setSelected(item);
	};
	useWebMCP({
		name: "list_home_catalog",
		description: "Consulta as temporadas e seleções de ofertas exibidas na página inicial.",
		annotations: {
			readOnlyHint: true,
			untrustedContentHint: true
		},
		execute: () => runWebMCPTool("list_home_catalog", () => [...journey, ...properties.slice(0, 10)].map((item) => `${item.id}: ${item.title} — ${item.category}`).join("\n") || "Nenhum conteúdo exibido.")
	});
	useWebMCP({
		name: "open_catalog_search",
		description: "Abre a pesquisa do catálogo na página atual.",
		execute: () => runWebMCPTool("open_catalog_search", () => {
			setSearchOpen(true);
			return "Pesquisa aberta.";
		})
	});
	(0, import_react.useEffect)(() => {
		const update = () => setHeaderSolid(window.scrollY > 24);
		update();
		window.addEventListener("scroll", update, { passive: true });
		const observer = new IntersectionObserver((entries) => {
			for (const entry of entries) if (entry.isIntersecting) setActive(`#${entry.target.id}`);
		}, { rootMargin: "-15% 0px -65% 0px" });
		for (const item of navigation) {
			const section = document.getElementById(item.href.slice(1));
			if (section) observer.observe(section);
		}
		return () => {
			window.removeEventListener("scroll", update);
			observer.disconnect();
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen overflow-x-clip bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: cn("fixed inset-x-0 top-0 z-50 transition-colors duration-300", headerSolid ? "border-b border-border bg-background/95 backdrop-blur-lg" : "bg-background/35"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex h-18 items-center gap-2 px-5 sm:gap-4 md:h-20 md:px-12 lg:gap-10 lg:px-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "link",
							className: "h-12 shrink-0 p-0 font-display text-2xl text-primary hover:no-underline sm:text-3xl md:text-4xl",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: "#inicio",
								"aria-label": "Explorar Lanceflix",
								onClick: () => setActive("#inicio"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, {})
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							"aria-label": "Navegação principal",
							className: "scrollbar-none flex min-w-0 flex-1 items-center gap-1 overflow-x-auto lg:flex-none",
							children: navigation.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								className: cn("h-10 shrink-0 rounded-full px-3 text-xs sm:text-sm lg:h-11 lg:px-4", active === item.href ? "bg-foreground/20 font-bold text-foreground" : "text-muted-foreground"),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
									href: item.href,
									onClick: () => setActive(item.href),
									"aria-current": active === item.href ? "location" : void 0,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "lg:hidden",
										children: item.mobileLabel
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden lg:inline",
										children: item.label
									})]
								})
							}, item.href))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex shrink-0 items-center gap-1 md:gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "touch-icon",
									"aria-label": "Pesquisar",
									title: "Pesquisar",
									onClick: () => setSearchOpen(true),
									className: "rounded-full",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									size: "touch-icon",
									title: "Minha lista",
									className: "hidden sm:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: "#minha-lista",
										"aria-label": "Minha lista",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, {})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "touch-icon",
									"aria-label": student.user ? "Seu Lanceflix" : "Entrar no Lanceflix",
									title: student.user ? "Seu Lanceflix" : "Entrar",
									onClick: () => student.setAccountOpen(true),
									className: "rounded-full",
									children: student.profile.data?.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: student.profile.data.avatarUrl,
										alt: "",
										className: "size-9 rounded-md object-cover"
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "grid size-9 place-items-center rounded-md bg-primary text-xs font-bold text-primary-foreground",
										children: student.user ? (student.profile.data?.display_name || "Você").slice(0, 2).toUpperCase() : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, { className: "size-5" })
									})
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				id: "inicio",
				"aria-label": "Bastidores do Leilão",
				className: "featured-film relative overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: hero_default,
						alt: "Martelo e chaves de um imóvel com a cidade de São Paulo ao fundo",
						width: 1600,
						height: 912,
						fetchPriority: "high",
						className: "hero-art absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hero-side absolute inset-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hero-bottom absolute inset-0" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "hero-content relative flex flex-col justify-end px-5 md:px-9 lg:px-10",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-w-xl text-left md:max-w-2xl",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "flex items-center gap-2 text-xs font-semibold",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display text-3xl text-primary",
										children: "L"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "UMA SÉRIE LANCEFLIX" })]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
									className: "hero-title mt-2 text-5xl leading-none sm:text-6xl lg:text-7xl",
									children: [
										"Bastidores",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
										"do Leilão"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground md:text-sm",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-success",
											children: "Seu próximo passo está aqui"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Propriedades" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Estratégia" })
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-4 text-sm font-semibold md:text-base",
									children: "Temporada 1 · Primeiros passos na assessoria"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 max-w-md text-sm leading-relaxed text-muted-foreground md:text-base",
									children: "O que está por trás de uma oferta abaixo do mercado?"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-5 grid grid-cols-2 gap-2 sm:flex md:mt-6 md:gap-3",
									children: [first && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogAction, {
										item: first,
										label: "Episódio gratuito",
										className: "px-3 text-sm sm:px-7 sm:text-base"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										variant: "cinema",
										size: "touch",
										className: "px-4 sm:px-6",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
											to: "/serie/bastidores-do-leilao",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Info, {}), "Temporadas"]
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-4 text-xs text-muted-foreground",
									children: [
										journey.length,
										" temporadas · ",
										episodes.length,
										" episódios · Primeiro episódio gratuito"
									]
								}),
								!student.hasAccess && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "link",
									className: "mt-1 h-auto whitespace-normal px-0 py-3 text-sm text-foreground",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/comprar",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { className: "size-4" }),
											"Série completa · ",
											formatPlanPrice(student.planPrice),
											" · Acesso permanente"
										]
									})
								})
							]
						})
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative mt-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentRow, {
						id: "jornada",
						title: "Temporadas de Bastidores do Leilão",
						subtitle: "A série completa · Do primeiro contato à entrega das chaves",
						children: journey.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmCard, {
							item,
							onSelect: selectItem
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentRow, {
						id: "ferramentas",
						title: "Oportunidades para explorar",
						subtitle: "10 caminhos de pesquisa · Explore o catálogo Larimobi",
						children: properties.slice(0, 10).map((item, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmCard, {
							item,
							rank: index + 1,
							onSelect: selectItem
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MyList, { onSelect: selectItem }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentRow, {
						id: "canal",
						title: "Na tela do Lanceflix",
						subtitle: "Novas perspectivas, a qualquer hora",
						children: onAir.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmCard, {
							item,
							onSelect: selectItem
						}, item.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CostCalculator, {}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						id: "bonus",
						"aria-label": "Lanceflix Avançado",
						className: "relative mt-10 overflow-hidden border-y border-border",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: mentorship.image,
								alt: "Imagem ilustrativa de uma assessora de leilões de blazer, segurando documentos em um escritório",
								loading: "lazy",
								width: 1536,
								height: 864,
								className: "absolute inset-0 h-full w-full object-cover object-right-top"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hero-side absolute inset-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hero-bottom absolute inset-0" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative px-5 py-12 md:px-12 md:py-16 lg:px-16",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-bold text-live",
										children: "VÁ ALÉM · ACOMPANHAMENTO PRÓXIMO"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "mt-3 font-display text-5xl md:text-7xl",
										children: [
											"Lanceflix",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
											"Avançado"
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 max-w-md text-sm leading-relaxed text-foreground/90 md:text-base",
										children: mentorship.description
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										asChild: true,
										variant: "play",
										size: "touch",
										className: "mt-6",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
											href: mentorship.href,
											target: "_blank",
											rel: "noopener noreferrer",
											children: ["Conhecer a mentoria", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {})]
										})
									})
								]
							})
						]
					})
				]
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "flex flex-wrap items-center justify-between gap-4 px-5 pb-28 pt-10 md:px-12 md:pb-10 lg:px-16",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, { className: "text-2xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs text-muted-foreground",
					children: "© Lanceflix · Bastidores do Leilão"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
				"aria-label": "Navegação no celular",
				className: "fixed inset-x-0 bottom-0 z-50 grid grid-cols-5 border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-lg md:hidden",
				children: [[...navigation.slice(0, 3), {
					href: "#minha-lista",
					label: "Minha lista",
					mobileLabel: "Minha lista",
					icon: Bookmark
				}].map((item) => {
					const Icon = item.icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "ghost",
						className: cn("h-16 flex-col gap-1 rounded-none px-1 py-2 text-[10px] [&_svg]:size-5", active === item.href ? "text-foreground" : "text-muted-foreground"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: item.href,
							onClick: () => setActive(item.href),
							"aria-current": active === item.href ? "location" : void 0,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: active === item.href ? "stroke-[2.5]" : "" }), item.mobileLabel]
						})
					}, item.href);
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					"aria-label": "Seu Lanceflix",
					onClick: () => student.setAccountOpen(true),
					className: "h-16 flex-col gap-1 rounded-none px-1 py-2 text-[10px] text-muted-foreground [&_svg]:size-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(User, {}), "Você"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FilmDetails, {
				item: selected,
				onClose: () => setSelected(null)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PurchaseAdvisor, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CatalogSearch, {
				open: searchOpen,
				onClose: () => setSearchOpen(false),
				onSelect: selectItem
			})
		]
	});
}
//#endregion
export { Index as component };
