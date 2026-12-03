import { i as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent } from "./student-provider-BIuJdWpv.mjs";
import { n as LanceflixLogo, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as Route } from "./login-DFvYXIzk.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/login-Bd3chpAC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Login() {
	const student = useStudent();
	const { next } = Route.useSearch();
	(0, import_react.useEffect)(() => {
		if (!student.ready) return;
		if (student.user) window.location.assign(next);
		else student.setAccountOpen(true);
	}, [
		student.ready,
		student.user,
		next,
		student.setAccountOpen
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Entre no Lanceflix"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "touch",
				onClick: () => student.setAccountOpen(true),
				children: "Entrar ou criar conta"
			})
		]
	});
}
//#endregion
export { Login as component };
