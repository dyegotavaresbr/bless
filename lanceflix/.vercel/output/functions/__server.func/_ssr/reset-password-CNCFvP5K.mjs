import { i as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as supabase } from "./client-CY6HrWqs.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { n as LanceflixLogo, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/reset-password-CNCFvP5K.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function ResetPassword() {
	const [recovery, setRecovery] = (0, import_react.useState)(false);
	const [password, setPassword] = (0, import_react.useState)("");
	const [message, setMessage] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (new URLSearchParams(window.location.hash.slice(1)).get("type") === "recovery") supabase.auth.getUser().then(({ data }) => setRecovery(!!data.user));
		const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
			if (event === "PASSWORD_RECOVERY") setRecovery(true);
		});
		return () => subscription.unsubscribe();
	}, []);
	async function submit(e) {
		e.preventDefault();
		setBusy(true);
		const { error } = await supabase.auth.updateUser({ password });
		setMessage(error ? "Não foi possível alterar a senha. Tente novamente." : "Senha atualizada.");
		setBusy(false);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen max-w-md flex-col justify-center gap-5 px-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, { className: "text-4xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-bold",
				children: "Nova senha"
			}),
			recovery ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block",
					children: ["Senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Nova senha",
						required: true,
						minLength: 6,
						type: "password",
						autoComplete: "new-password",
						value: password,
						onChange: (e) => setPassword(e.target.value),
						className: "mt-2 h-12 w-full rounded-md border border-input bg-background px-3"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "touch",
					disabled: busy,
					type: "submit",
					children: "Salvar senha"
				})]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Abra o link de recuperação enviado ao seu email."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "status",
				children: message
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
}
//#endregion
export { ResetPassword as component };
