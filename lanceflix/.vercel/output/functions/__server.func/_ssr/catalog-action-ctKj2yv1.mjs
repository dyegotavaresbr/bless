import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent } from "./student-provider-BIuJdWpv.mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { L as ArrowUpRight, b as ListVideo, f as Play, v as LockKeyhole } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/catalog-action-ctKj2yv1.js
var import_jsx_runtime = require_jsx_runtime();
var hero_default = "/assets/hero-CI2qXPuU.jpg";
function CatalogAction({ item, compact = false, label, className }) {
	const student = useStudent();
	const locked = item.category === "Episódio" && student.isLocked(item.id);
	const shared = {
		variant: "play",
		size: compact ? "touch-icon" : "touch",
		className
	};
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [item.category === "Temporada" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ListVideo, {}) : locked ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, {}) : item.category === "Episódio" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "fill-current" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, {}), !compact && (label ?? (locked ? "Desbloquear episódio" : item.action))] });
	const ariaLabel = `${label ?? item.action}: ${item.title}`;
	if (item.category === "Episódio") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		...shared,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/assistir/$episodeId",
			params: { episodeId: item.id },
			"aria-label": ariaLabel,
			children: content
		})
	});
	if (item.category === "Temporada") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		...shared,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/serie/bastidores-do-leilao",
			search: { temporada: item.seasonNumber ?? 1 },
			"aria-label": ariaLabel,
			children: content
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
		asChild: true,
		...shared,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: item.href,
			target: "_blank",
			rel: "noopener noreferrer",
			"aria-label": ariaLabel,
			children: content
		})
	});
}
//#endregion
export { hero_default as n, CatalogAction as t };
