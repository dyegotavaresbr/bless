import { i as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as assessora_leiloes_default, u as seriesTitle } from "./catalog-D5xuvLsm.mjs";
import { i as formatPlanPrice } from "./catalog-management-DOtVtgCp.mjs";
import { t as accessPlan } from "./access-plan-DBjQL9jI.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent, a as getStripe, n as configuredPaymentEnvironment, o as getStripeEnvironment, r as createPlanCheckout } from "./student-provider-BIuJdWpv.mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { N as Check, T as CreditCard, f as Play, j as ChevronLeft, o as ShieldCheck, v as LockKeyhole, y as LoaderCircle } from "../_libs/lucide-react.mjs";
import { t as SeriesHeader } from "./series-header-BXFfNt_E.mjs";
import { t as PaymentTestModeBanner } from "./payment-test-mode-banner-B9thEhij.mjs";
import { n as EmbeddedCheckoutProvider, t as EmbeddedCheckout } from "../_libs/@stripe/react-stripe-js+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/comprar-BmFjHEqW.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function PurchasePage() {
	const student = useStudent();
	const { episodes, journey } = student.content;
	const priceLabel = formatPlanPrice(student.planPrice);
	const checkout = useServerFn(createPlanCheckout);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [clientSecret, setClientSecret] = (0, import_react.useState)(null);
	const [error, setError] = (0, import_react.useState)("");
	const fetchClientSecret = (0, import_react.useCallback)(() => Promise.resolve(clientSecret ?? ""), [clientSecret]);
	async function buy() {
		if (!student.user) {
			student.setAccountOpen(true);
			return;
		}
		setBusy(true);
		setError("");
		try {
			const result = await checkout({ data: {
				environment: getStripeEnvironment(),
				returnOrigin: window.location.origin
			} });
			if ("error" in result) throw new Error(result.error);
			if ("alreadyPurchased" in result) {
				await student.access.refetch();
				return;
			}
			setClientSecret(result.clientSecret);
		} catch (failure) {
			setError(failure instanceof Error ? failure.message : "Não foi possível abrir o pagamento.");
		} finally {
			setBusy(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SeriesHeader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PaymentTestModeBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-6xl px-5 pb-14 pt-5 md:px-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "ghost",
					size: "touch",
					className: "px-0 text-muted-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/serie/bastidores-do-leilao",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {}), "Voltar à série"]
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "grid gap-8 py-6 md:grid-cols-2 md:gap-12",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold text-primary",
								children: "A SÉRIE COMPLETA"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "hero-title mt-3 text-4xl leading-tight md:text-5xl",
								children: seriesTitle
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: assessora_leiloes_default,
								alt: "Assessora de leilões com documentos em um escritório",
								width: 1536,
								height: 864,
								className: "mt-6 aspect-video w-full rounded-lg object-cover object-top"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-5 text-base font-semibold",
								children: [
									journey.length,
									" temporadas · ",
									episodes.length,
									" episódios"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
								className: "mt-5 space-y-3 text-sm text-muted-foreground",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-5 shrink-0 text-success" }), "Acesso permanente, sem mensalidade"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-5 shrink-0 text-success" }), "Episódios liberados após confirmação do pagamento"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
										className: "flex items-center gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-5 shrink-0" }), "Um dispositivo assistindo por vez"]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-4 text-sm text-muted-foreground",
								children: "Os vídeos estão em preparação e serão incluídos nesta série à medida que estiverem disponíveis."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "cinema",
								size: "touch",
								className: "mt-6",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/assistir/$episodeId",
									params: { episodeId: accessPlan.freeEpisodeId },
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Primeiro episódio gratuito"]
								})
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "min-w-0 border-t border-border pt-7 md:border-l md:border-t-0 md:pl-10 md:pt-0",
						children: student.hasAccess ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "py-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-10 text-success" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mt-4 text-2xl font-bold",
									children: "Seu acesso está liberado"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-3 text-muted-foreground",
									children: "Acesso permanente à série. Os episódios disponíveis já são seus."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									size: "touch",
									className: "mt-6",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
										to: "/serie/bastidores-do-leilao",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Ver episódios"]
									})
								})
							]
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-semibold",
								children: "Acesso permanente"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-4xl font-bold",
								children: priceLabel
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-muted-foreground",
								children: "Pagamento único · Sem renovação"
							}),
							clientSecret && student.user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-6 overflow-hidden rounded-lg bg-card",
								"aria-label": "Pagamento seguro",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmbeddedCheckoutProvider, {
									stripe: getStripe(),
									options: { fetchClientSecret },
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmbeddedCheckout, {})
								})
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "touch",
								className: "mt-7 w-full",
								disabled: busy || !student.ready || !!student.user && student.access.isPending || !configuredPaymentEnvironment(),
								onClick: () => void buy(),
								children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CreditCard, {}), busy ? "Abrindo pagamento…" : student.user ? `Comprar acesso · ${priceLabel}` : "Entrar para comprar"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LockKeyhole, { className: "size-3.5" }), "Pagamento seguro"]
							})] }),
							error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								role: "alert",
								className: "mt-4 break-words text-sm text-destructive",
								children: error
							})
						] })
					})]
				})]
			})
		]
	});
}
//#endregion
export { PurchasePage as component };
