import { i as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { r as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as useStudent, n as configuredPaymentEnvironment, u as readCheckoutResult } from "./student-provider-BIuJdWpv.mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { D as CircleCheck, E as Clock3, f as Play, v as LockKeyhole, y as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as SeriesHeader } from "./series-header-BXFfNt_E.mjs";
import { t as Route } from "./compra.resultado-Dl3l0Lwh.mjs";
import { t as PaymentTestModeBanner } from "./payment-test-mode-banner-B9thEhij.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/compra.resultado-B315gKgL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PurchaseResult() {
	const { session_id: sessionId } = Route.useSearch();
	const student = useStudent();
	const readResult = useServerFn(readCheckoutResult);
	const environment = configuredPaymentEnvironment();
	const result = useQuery({
		queryKey: [
			"checkout-result",
			student.user?.id,
			environment,
			sessionId
		],
		enabled: !!student.user && !!environment && !!sessionId,
		queryFn: async () => {
			if (!environment || !sessionId) throw new Error("Compra não encontrada.");
			const response = await readResult({ data: {
				environment,
				sessionId
			} });
			if ("error" in response) throw new Error(response.error);
			return response;
		},
		retry: false,
		refetchInterval: (query) => query.state.data?.status === "pending" ? 3e3 : false
	});
	const status = result.data?.status;
	(0, import_react.useEffect)(() => {
		if (status === "paid") student.access.refetch();
	}, [status]);
	const paid = status === "paid";
	const failed = status === "failed" || status === "expired" || status === "refunded" || status === "disputed";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeriesHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentTestModeBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-xl px-5 py-14 md:py-20",
				children: [
					paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CircleCheck, { className: "size-12 text-success" }) : failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { className: "size-12 text-muted-foreground" }) : result.isFetching ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "size-12 animate-spin text-primary" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock3, { className: "size-12 text-muted-foreground" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-6 text-3xl font-bold",
						children: paid ? "Seu acesso está liberado" : failed ? "Acesso não liberado" : "Confirmação da compra"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "mt-4 text-muted-foreground",
						children: !student.user ? "Entre na conta usada para comprar e conferir o pagamento." : !sessionId ? "Não encontramos uma compra neste endereço." : result.error ? result.error.message : paid ? "Pagamento confirmado. Seu acesso à série é permanente." : status === "refunded" || status === "disputed" ? "A compra foi reembolsada ou estornada. Os episódios pagos foram bloqueados." : failed ? "O pagamento não foi concluído. Você pode tentar novamente." : "Aguardando confirmação do pagamento. Os episódios serão liberados assim que a compra for confirmada."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-7 flex flex-wrap gap-3",
						children: [
							!student.user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								size: "touch",
								onClick: () => student.setAccountOpen(true),
								children: "Entrar na minha conta"
							}),
							paid ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								size: "touch",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/serie/bastidores-do-leilao",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Ver episódios"]
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "cinema",
								size: "touch",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
									to: "/comprar",
									children: "Voltar à compra"
								})
							}),
							result.error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "outline",
								size: "touch",
								onClick: () => void result.refetch(),
								children: "Tentar novamente"
							})
						]
					})
				]
			})
		]
	});
}
//#endregion
export { PurchaseResult as component };
