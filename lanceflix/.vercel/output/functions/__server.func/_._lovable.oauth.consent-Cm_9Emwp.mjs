import { y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-checkbox+[...].mjs";
import { n as LanceflixLogo, t as Button } from "./_ssr/lanceflix-logo-BqtocoZa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-Cm_9Emwp.js
var import_jsx_runtime = require_jsx_runtime();
var SplitErrorComponent = ({ error }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
	className: "mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-5 px-5",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, {}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-2xl font-bold",
			children: "Conexão indisponível"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			className: "text-muted-foreground",
			children: error instanceof Error ? error.message : "Não foi possível carregar esta conexão."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
			asChild: true,
			variant: "outline",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				children: "Voltar ao Lanceflix"
			})
		})
	]
});
//#endregion
export { SplitErrorComponent as errorComponent };
