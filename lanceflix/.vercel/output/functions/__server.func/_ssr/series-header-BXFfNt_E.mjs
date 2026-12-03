import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { n as LanceflixLogo, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { z as ArrowLeft } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/series-header-BXFfNt_E.js
var import_jsx_runtime = require_jsx_runtime();
function SeriesHeader() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
		className: "border-b border-border bg-background/95",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
			"aria-label": "Navegação da série",
			className: "mx-auto flex h-18 max-w-7xl items-center gap-4 px-5 md:h-20 md:px-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "link",
				className: "h-12 shrink-0 p-0 text-2xl hover:no-underline md:text-3xl",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
					to: "/",
					"aria-label": "Explorar Lanceflix",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, {})
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				asChild: true,
				variant: "ghost",
				className: "ml-auto min-h-12",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
					to: "/",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Explorar"]
				})
			})]
		})
	});
}
//#endregion
export { SeriesHeader as t };
