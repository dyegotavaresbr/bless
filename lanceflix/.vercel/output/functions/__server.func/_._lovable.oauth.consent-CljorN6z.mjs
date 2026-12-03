import { i as __toESM } from "./_runtime.mjs";
import { t as supabase } from "./_ssr/client-CY6HrWqs.mjs";
import { u as require_react } from "./_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "./_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent } from "./_ssr/student-provider-BIuJdWpv.mjs";
import { n as LanceflixLogo, t as Button } from "./_ssr/lanceflix-logo-BqtocoZa.mjs";
import { t as Route } from "./_._lovable.oauth.consent-B9tRZ6tJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_._lovable.oauth.consent-CljorN6z.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Consent() {
	const details = Route.useLoaderData();
	const { authorization_id } = Route.useSearch();
	const student = useStudent();
	(0, import_react.useEffect)(() => {
		if (student.ready && !student.user) {
			const next = window.location.pathname + window.location.search + window.location.hash;
			window.location.assign(`/login?next=${encodeURIComponent(next)}`);
		}
	}, [student.ready, student.user]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const clientName = "client" in details ? details.client.name : "Assistente";
	const redirectUri = "redirect_uri" in details ? details.redirect_uri : "";
	const scopes = "scope" in details ? details.scope.split(" ").filter(Boolean) : [];
	async function decide(approve) {
		setBusy(true);
		setError("");
		try {
			const result = approve ? await supabase.auth.oauth.approveAuthorization(authorization_id) : await supabase.auth.oauth.denyAuthorization(authorization_id);
			if (result.error) throw result.error;
			const target = result.data?.redirect_url;
			if (!target) throw new Error("Missing return target");
			window.location.assign(target);
		} catch {
			setError("Não foi possível concluir sua decisão. Tente novamente.");
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto flex min-h-screen max-w-lg flex-col justify-center gap-5 px-5 py-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
				className: "text-2xl font-bold",
				children: [
					"Conectar ",
					clientName,
					" ao Lanceflix"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "break-all text-sm text-muted-foreground",
				children: ["Conta: ", student.user?.email]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "break-all text-sm text-muted-foreground",
				children: ["Destino: ", redirectUri]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [clientName, " poderá consultar o catálogo publicado e os favoritos desta conta."] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "space-y-2 text-sm",
				children: scopes.map((scope) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: scope === "email" ? "Compartilhar seu email" : scope === "profile" ? "Compartilhar seu perfil básico" : scope === "openid" ? "Confirmar sua identidade" : `Permissão adicional solicitada: ${scope}` }, scope))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "As permissões da sua conta continuam valendo. Esta conexão não libera vídeos pagos, arquivos, pagamentos ou administração."
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: error
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "touch",
					disabled: busy,
					onClick: () => void decide(true),
					children: busy ? "Aguarde…" : "Permitir conexão"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "touch",
					variant: "outline",
					disabled: busy,
					onClick: () => void decide(false),
					children: "Cancelar conexão"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				variant: "link",
				disabled: busy,
				onClick: () => void student.signOut(),
				children: "Trocar de conta"
			})
		]
	});
}
//#endregion
export { Consent as component };
