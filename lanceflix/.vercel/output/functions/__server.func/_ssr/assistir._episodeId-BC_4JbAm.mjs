import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as SeriesHeader } from "./series-header-BXFfNt_E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/assistir._episodeId-BC_4JbAm.js
var import_jsx_runtime = require_jsx_runtime();
function MissingEpisode() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeriesHeader, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-xl space-y-5 px-5 py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Episódio não encontrado"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "cinema",
				size: "touch",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/serie/bastidores-do-leilao",
					children: "Todas as temporadas"
				})
			})]
		})]
	});
}
//#endregion
export { MissingEpisode as t };
