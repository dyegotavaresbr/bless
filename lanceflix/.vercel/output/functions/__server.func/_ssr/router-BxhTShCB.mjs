import { i as __toESM } from "../_runtime.mjs";
import { _ as createFileRoute, d as Scripts, f as HeadContent, g as lazyRouteComponent, h as Outlet, m as createRouter, v as createRootRouteWithContext, x as useRouter, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as getStartContext } from "./createServerFn-DDDJMFWM.mjs";
import { n as createTanStackOAuthProtectedResourceMetadataHandler, t as createTanStackMcpHandler } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
import { i as purchaseGrantsAccess, r as isFreeEpisode } from "./access-plan-DBjQL9jI.mjs";
import { t as supabase } from "./client-CY6HrWqs.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { a as useQueryClient, i as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { _ as useStudent, c as publicCatalogOptions, t as StudentProvider } from "./student-provider-BIuJdWpv.mjs";
import { n as LanceflixLogo, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as Route$10 } from "../_._lovable.oauth.consent-B9tRZ6tJ.mjs";
import { P as Camera, _ as LogOut, s as Settings } from "../_libs/lucide-react.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CPHHolk7.mjs";
import { t as Route$11 } from "./assistir._episodeId-BbQhqYvi.mjs";
import { t as Route$12 } from "./compra.resultado-Dl3l0Lwh.mjs";
import { n as oauthReturnPath, t as Route$13 } from "./login-DFvYXIzk.mjs";
import { t as Route$14 } from "./serie.bastidores-do-leilao-LNf0TblI.mjs";
import { t as createLovableAuth } from "../_libs/lovable.dev__cloud-auth-js.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-BxhTShCB.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var getRouterInstance = () => getStartContext().getRouter();
var styles_default = "/assets/styles-DWRgS-Qv.css";
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
var lovableAuth = createLovableAuth();
var lovable = { auth: { signInWithOAuth: async (provider, opts) => {
	const result = await lovableAuth.signInWithOAuth(provider, {
		...opts,
		extraParams: { ...opts?.extraParams }
	});
	if (result.redirected) return result;
	if (result.error) return result;
	try {
		await supabase.auth.setSession(result.tokens);
	} catch (e) {
		return { error: e instanceof Error ? e : new Error(String(e)) };
	}
	return result;
} } };
function StudentAccount() {
	const student = useStudent();
	const cache = useQueryClient();
	const [mode, setMode] = (0, import_react.useState)("login");
	const [email, setEmail] = (0, import_react.useState)("");
	const [password, setPassword] = (0, import_react.useState)("");
	const [name, setName] = (0, import_react.useState)("");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [message, setMessage] = (0, import_react.useState)("");
	const returnPath = () => {
		const value = new URLSearchParams(window.location.search).get("next");
		return oauthReturnPath(value);
	};
	(0, import_react.useEffect)(() => {
		setName(student.profile.data?.display_name ?? "");
	}, [student.profile.data?.display_name]);
	async function submit(event) {
		event.preventDefault();
		setBusy(true);
		setMessage("");
		try {
			if (student.user) {
				const result = await supabase.from("profiles").update({ display_name: name.trim() }).eq("id", student.user.id);
				if (result.error) throw result.error;
				await cache.invalidateQueries({ queryKey: ["profile", student.user.id] });
				setMessage("Perfil atualizado.");
			} else if (mode === "reset") {
				const result = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/reset-password` });
				if (result.error) throw result.error;
				setMessage("Confira seu email para redefinir a senha.");
			} else if (mode === "signup") {
				const result = await supabase.auth.signUp({
					email,
					password,
					options: {
						emailRedirectTo: new URL(returnPath(), window.location.origin).href,
						data: { full_name: name.trim() }
					}
				});
				if (result.error) throw result.error;
				setMessage("Confira seu email para confirmar a conta.");
			} else {
				const result = await supabase.auth.signInWithPassword({
					email,
					password
				});
				if (result.error) throw result.error;
				setPassword("");
				student.setAccountOpen(false);
				const next = returnPath();
				if (next !== "/") window.location.assign(next);
			}
		} catch {
			setMessage(mode === "login" ? "Não foi possível entrar. Confira email e senha." : "Não foi possível concluir. Tente novamente.");
		} finally {
			setBusy(false);
		}
	}
	async function upload(file) {
		if (!file || !student.user) return;
		if (![
			"image/jpeg",
			"image/png",
			"image/webp"
		].includes(file.type) || file.size > 5242880) {
			setMessage("Escolha uma foto JPG, PNG ou WebP de até 5 MB.");
			return;
		}
		setBusy(true);
		setMessage("");
		const path = `${student.user.id}/${crypto.randomUUID()}`;
		const { error } = await supabase.storage.from("student-avatars").upload(path, file, { contentType: file.type });
		if ((error ? { error } : await supabase.from("profiles").update({ avatar_path: path }).eq("id", student.user.id)).error) setMessage("Não foi possível salvar a foto.");
		else {
			await cache.invalidateQueries({ queryKey: ["profile", student.user.id] });
			setMessage("Foto atualizada.");
		}
		setBusy(false);
	}
	async function social(provider) {
		setMessage("");
		const next = returnPath();
		const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: new URL(next, window.location.origin).href });
		if (result.error) setMessage("Não foi possível entrar. Tente novamente.");
		else if (!result.redirected) {
			student.setAccountOpen(false);
			if (next !== "/") window.location.assign(next);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: student.accountOpen,
		onOpenChange: student.setAccountOpen,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, { className: "mb-2 text-3xl" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
					className: "text-2xl font-bold",
					children: student.user ? "Seu Lanceflix" : mode === "signup" ? "Crie sua conta" : mode === "reset" ? "Recupere sua senha" : "Entre no Lanceflix"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: student.user ? "Seu perfil" : "Sua seleção de episódios, sempre com você." }),
				student.user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-4",
					children: [student.profile.data?.avatarUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: student.profile.data.avatarUrl,
						alt: "Sua foto",
						className: "size-16 rounded-md object-cover"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid size-16 place-items-center rounded-md bg-primary text-primary-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Camera, {})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "cursor-pointer text-sm font-semibold",
						children: ["Alterar foto", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							disabled: busy,
							type: "file",
							accept: "image/jpeg,image/png,image/webp",
							"aria-label": "Alterar foto",
							className: "sr-only",
							onChange: (e) => void upload(e.target.files?.[0])
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
					onSubmit: submit,
					className: "space-y-4",
					children: [
						(student.user || mode === "signup") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Nome", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								required: true,
								maxLength: 80,
								"aria-label": "Nome",
								value: name,
								onChange: (e) => setName(e.target.value),
								className: "mt-2 h-12 w-full rounded-md border border-input bg-background px-3",
								autoComplete: "name"
							})]
						}),
						!student.user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Email", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								required: true,
								type: "email",
								"aria-label": "Email",
								value: email,
								onChange: (e) => setEmail(e.target.value),
								className: "mt-2 h-12 w-full rounded-md border border-input bg-background px-3",
								autoComplete: "email"
							})]
						}),
						!student.user && mode !== "reset" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm",
							children: ["Senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								required: true,
								type: "password",
								minLength: 6,
								"aria-label": "Senha",
								value: password,
								onChange: (e) => setPassword(e.target.value),
								className: "mt-2 h-12 w-full rounded-md border border-input bg-background px-3",
								autoComplete: mode === "signup" ? "new-password" : "current-password"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							size: "touch",
							disabled: busy,
							className: "w-full",
							children: busy ? "Aguarde…" : student.user ? "Salvar perfil" : mode === "signup" ? "Criar conta" : mode === "reset" ? "Enviar email" : "Entrar"
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "text-sm text-muted-foreground",
					children: message
				}),
				student.isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "secondary",
					size: "touch",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/admin",
						onClick: () => student.setAccountOpen(false),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings, {}), "Administração"]
					})
				}),
				student.user ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "outline",
					size: "touch",
					onClick: () => void student.signOut(),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {}), "Sair da conta"]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						size: "touch",
						className: "google-auth",
						onClick: () => void social("google"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
							"aria-hidden": "true",
							viewBox: "0 0 24 24",
							className: "size-[18px]",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									fill: "#4285F4",
									d: "M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									fill: "#34A853",
									d: "M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									fill: "#FBBC05",
									d: "M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
									fill: "#EA4335",
									d: "M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
								})
							]
						}), "Continuar com Google"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						className: "lovable-auth-button",
						size: "touch",
						onClick: () => void social("lovable"),
						children: "Continuar com Lovable"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "link",
							onClick: () => {
								setMode(mode === "signup" ? "login" : "signup");
								setMessage("");
							},
							children: mode === "signup" ? "Já tenho conta" : "Criar conta"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "link",
							onClick: () => {
								setMode(mode === "reset" ? "login" : "reset");
								setMessage("");
							},
							children: mode === "reset" ? "Voltar para entrar" : "Esqueci minha senha"
						})]
					})
				] })
			]
		})
	});
}
function NotFoundComponent() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-7xl font-bold text-foreground",
					children: "404"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mt-4 text-xl font-semibold text-foreground",
					children: "Page not found"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "The page you're looking for doesn't exist or has been moved."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Go home"
					})
				})
			]
		})
	});
}
function ErrorComponent({ error, reset }) {
	console.error(error);
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-xl font-semibold tracking-tight text-foreground",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "Something went wrong on our end. You can try refreshing or head back home."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex flex-wrap justify-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							router.invalidate();
							reset();
						},
						className: "inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90",
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: "/",
						className: "inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var Route$9 = createRootRouteWithContext()({
	staticData: { sitemap: false },
	loader: ({ context }) => context.queryClient.ensureQueryData(publicCatalogOptions),
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: "LANCEFLIX" },
			{
				name: "description",
				content: "Lanceflix: novas perspectivas sobre propriedades e investimentos em cada cena."
			},
			{
				name: "author",
				content: "Lanceflix"
			},
			{
				property: "og:title",
				content: "LANCEFLIX"
			},
			{
				property: "og:description",
				content: "Lanceflix: novas perspectivas sobre propriedades e investimentos em cada cena."
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			},
			{
				name: "theme-color",
				content: "#141414"
			},
			{
				name: "apple-mobile-web-app-capable",
				content: "yes"
			},
			{
				name: "apple-mobile-web-app-status-bar-style",
				content: "black-translucent"
			},
			{
				name: "apple-mobile-web-app-title",
				content: "Lanceflix"
			},
			{
				name: "mobile-web-app-capable",
				content: "yes"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "stylesheet",
				href: "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Serif+Display&family=Roboto:wght@400;700&display=swap"
			},
			{
				rel: "icon",
				href: "/favicon.png",
				type: "image/png"
			},
			{
				rel: "apple-touch-icon",
				href: "/apple-touch-icon.png",
				sizes: "180x180"
			},
			{
				rel: "manifest",
				href: "/manifest.webmanifest"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFoundComponent,
	errorComponent: ErrorComponent
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$9.useRouteContext();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(StudentProvider, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(StudentAccount, {})] })
	});
}
var $$splitComponentImporter$3 = () => import("./routes-C2BiAhJk.mjs");
var Route$8 = createFileRoute("/")({
	staticData: { sitemap: true },
	head: () => ({ meta: [
		{ title: "LANCEFLIX · Bastidores do Leilão" },
		{
			name: "description",
			content: "Bastidores do Leilão: seis temporadas sobre assessoria imobiliária, com um episódio por capítulo, simulações e oportunidades no Lanceflix."
		},
		{
			property: "og:title",
			content: "LANCEFLIX · Bastidores do Leilão"
		},
		{
			property: "og:description",
			content: "Uma nova perspectiva sobre propriedades, investimentos e assessoria. Explore a seleção Lanceflix."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$3, "component")
});
var $$splitComponentImporter$2 = () => import("./admin-BdGP84YI.mjs");
var Route$7 = createFileRoute("/admin")({
	staticData: { sitemap: false },
	head: () => ({ meta: [
		{ title: "Administração · Lanceflix" },
		{
			name: "description",
			content: "Gestão restrita do catálogo, preços e contatos Lanceflix."
		},
		{
			name: "robots",
			content: "noindex, nofollow"
		},
		{
			property: "og:title",
			content: "Administração · Lanceflix"
		},
		{
			property: "og:description",
			content: "Área de gestão do Lanceflix."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$2, "component")
});
var $$splitComponentImporter$1 = () => import("./comprar-BmFjHEqW.mjs");
var Route$6 = createFileRoute("/comprar")({
	staticData: { sitemap: true },
	loader: ({ context }) => context.queryClient.ensureQueryData(publicCatalogOptions),
	head: () => ({ meta: [
		{ title: "Acesso permanente · Lanceflix" },
		{
			name: "description",
			content: "Compre o acesso permanente à série Bastidores do Leilão em pagamento único. Primeiro episódio gratuito e um dispositivo simultâneo."
		},
		{
			property: "og:title",
			content: "Bastidores do Leilão · Acesso permanente"
		},
		{
			property: "og:description",
			content: "Seis temporadas, pagamento único e acesso permanente aos episódios no Lanceflix."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$1, "component")
});
var loadMcp$1 = () => import("./mcp-DTA_baNz.mjs");
var Route$5 = createFileRoute("/mcp")({
	staticData: { sitemap: false },
	server: { handlers: { ANY: createTanStackMcpHandler(loadMcp$1, {
		resourcePath: "/mcp",
		metadataPath: "/.well-known/oauth-protected-resource",
		trustForwardedHost: true,
		trustForwardedProto: true
	}) } }
});
var $$splitComponentImporter = () => import("./reset-password-CNCFvP5K.mjs");
var Route$4 = createFileRoute("/reset-password")({
	staticData: { sitemap: false },
	head: () => ({ meta: [
		{ title: "Nova senha · Lanceflix" },
		{
			name: "description",
			content: "Redefina a senha da sua conta Lanceflix."
		},
		{
			name: "robots",
			content: "noindex"
		},
		{
			property: "og:title",
			content: "Nova senha · Lanceflix"
		},
		{
			property: "og:description",
			content: "Recupere o acesso à sua seleção Lanceflix."
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter, "component")
});
function isSitemapRouteIncluded(route) {
	if (!route || route.isRoot || route.options.staticData?.sitemap !== true) return false;
	for (let ancestor = route.parentRoute; ancestor; ancestor = ancestor.parentRoute) if (ancestor.options.staticData?.sitemap === "exclude-subtree") return false;
	return true;
}
function sitemapStaticPaths(router) {
	const paths = /* @__PURE__ */ new Set();
	for (const route of Object.values(router.routesById)) {
		if (!isSitemapRouteIncluded(route) || /[$*]/.test(route.fullPath)) continue;
		const path = sitemapPathForLocation(router, router.buildLocation({ to: route.fullPath }), route.id);
		if (path !== void 0) paths.add(path);
	}
	return [...paths].sort();
}
function sitemapPathForLocation(router, location, routeId) {
	if (!isSafeSitemapPath(location.pathname) || !isSafeSitemapPath(location.publicHref)) return void 0;
	const result = router.getMatchedRoutes(location.pathname);
	const [params, foundRoute] = Array.isArray(result) ? [result[1], result[2]] : [result.routeParams, result.parseError ? void 0 : result.foundRoute];
	return params["**"] === void 0 && foundRoute?.id === routeId && isSitemapRouteIncluded(foundRoute) ? location.publicHref : void 0;
}
function isSafeSitemapPath(pathname) {
	if (!pathname.startsWith("/") || pathname.startsWith("//") || /[?#\\]/.test(pathname)) return false;
	try {
		return decodeURI(new URL(pathname, "https://sitemap.invalid").pathname) === decodeURI(pathname);
	} catch {
		return false;
	}
}
function sitemapXML(baseURL, entries) {
	const origin = new URL(baseURL);
	if (!/^https?:$/.test(origin.protocol) || origin.username || origin.password || origin.pathname !== "/" || origin.search || origin.hash) throw new Error("The sitemap base URL must be the public site origin");
	const escape = (value) => value.replace(/[&<>"']/g, (character) => ({
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		"\"": "&quot;",
		"'": "&apos;"
	})[character]);
	const seen = /* @__PURE__ */ new Set();
	const urls = [];
	for (const entry of entries) {
		if (!isSafeSitemapPath(entry.path)) throw new Error("Invalid sitemap path");
		const url = new URL(entry.path, origin);
		if (seen.has(url.href)) continue;
		seen.add(url.href);
		urls.push(`<url><loc>${escape(url.href)}</loc>${entry.lastmod ? `<lastmod>${escape(entry.lastmod)}</lastmod>` : ""}</url>`);
	}
	return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`;
}
var BASE_URL = "https://lanceflix.larimobi.com.br";
var Route$3 = createFileRoute("/sitemap.xml")({
	staticData: { sitemap: false },
	server: { handlers: { GET: async () => {
		const { readPublishedCatalog } = await import("./catalog-read.server-BwZeRuh4.mjs");
		const { episodes } = await readPublishedCatalog();
		const router = await getRouterInstance();
		const entries = sitemapStaticPaths(router).map((path) => ({ path }));
		const routeId = "/assistir/$episodeId";
		if (isSitemapRouteIncluded(router.routesById[routeId])) for (const episode of episodes) {
			const path = sitemapPathForLocation(router, router.buildLocation({
				to: "/assistir/$episodeId",
				params: { episodeId: episode.id },
				search: () => ({}),
				hash: ""
			}), routeId);
			if (path) entries.push({ path });
		}
		if (entries.length === 0) return new Response("No public pages included", {
			status: 404,
			headers: { "Cache-Control": "no-store" }
		});
		return new Response(sitemapXML(BASE_URL, entries), { headers: {
			"Content-Type": "application/xml",
			"Cache-Control": "public, max-age=3600"
		} });
	} } }
});
var loadMcp = () => import("./mcp-DTA_baNz.mjs");
var Route$2 = createFileRoute("/.well-known/oauth-protected-resource")({
	staticData: { sitemap: false },
	server: { handlers: { ANY: createTanStackOAuthProtectedResourceMetadataHandler(loadMcp, {
		resourcePath: "/mcp",
		metadataPath: "/.well-known/oauth-protected-resource",
		trustForwardedHost: true,
		forwardedHostTrustedByPlatform: true,
		trustForwardedProto: true
	}) } }
});
var Route$1 = createFileRoute("/api/public/payments/webhook")({
	staticData: { sitemap: false },
	server: { handlers: { POST: async ({ request }) => {
		const environment = new URL(request.url).searchParams.get("env");
		if (environment !== "sandbox" && environment !== "live") return new Response("Invalid environment", { status: 400 });
		const { verifyWebhook, createStripeClient } = await import("./stripe.server-BJ89B5xk.mjs");
		let event;
		try {
			event = await verifyWebhook(request, environment);
		} catch {
			return new Response("Invalid signature", { status: 400 });
		}
		if (event.livemode !== (environment === "live")) return new Response("Wrong environment", { status: 400 });
		try {
			const { reconcilePurchase, revokeChargePurchase } = await import("./payments.server-DVKLFDDu.mjs");
			switch (event.type) {
				case "checkout.session.completed":
				case "checkout.session.async_payment_succeeded":
					await reconcilePurchase(event.data.object, environment);
					break;
				case "checkout.session.async_payment_failed":
					await reconcilePurchase(event.data.object, environment, "failed");
					break;
				case "checkout.session.expired":
					await reconcilePurchase(event.data.object, environment, "expired");
					break;
				case "charge.refunded":
					if (event.data.object.refunded) await revokeChargePurchase(event.data.object, environment, "refunded");
					break;
				case "charge.dispute.created": {
					const stripe = createStripeClient(environment);
					const chargeId = typeof event.data.object.charge === "string" ? event.data.object.charge : event.data.object.charge.id;
					await revokeChargePurchase(await stripe.charges.retrieve(chargeId), environment, "disputed");
					break;
				}
			}
			return Response.json({ received: true });
		} catch (error) {
			console.error("Payment processing failed", error instanceof Error ? error.message : "Unknown error");
			return new Response("Payment processing failed", { status: 500 });
		}
	} } }
});
var Route = createFileRoute("/api/public/videos/$episodeId")({
	staticData: { sitemap: false },
	server: { handlers: { GET: async ({ request, params }) => {
		const { readPublishedCatalog } = await import("./catalog-read.server-BwZeRuh4.mjs");
		const episode = (await readPublishedCatalog()).episodes.find((item) => item.id === params.episodeId);
		if (!episode) return new Response("Not found", { status: 404 });
		const url = new URL(request.url);
		const { supabaseAdmin } = await import("./client.server-KzwUIAkW.mjs");
		if (!isFreeEpisode(episode.id)) {
			const environment = url.searchParams.get("env");
			const sessionId = url.searchParams.get("session");
			if (environment !== "sandbox" && environment !== "live" || !sessionId || !/^[a-f0-9-]{36}$/.test(sessionId)) return new Response("Access denied", { status: 403 });
			const { assertPaymentEnvironment } = await import("./payment-environment.server-CvsjJE-3.mjs");
			try {
				assertPaymentEnvironment(environment);
			} catch {
				return new Response("Access denied", { status: 403 });
			}
			const { deviceHash, playbackDeviceCookie } = await import("./playback.server-D5COwcGK.mjs");
			const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${playbackDeviceCookie}=`))?.slice(playbackDeviceCookie.length + 1);
			if (!cookie) return new Response("Access denied", { status: 403 });
			const { data: lease } = await supabaseAdmin.from("episode_playback_leases").select("user_id,device_hash,expires_at,episode_id").eq("session_id", sessionId).eq("environment", environment).maybeSingle();
			if (!lease || lease.episode_id !== episode.id || lease.device_hash !== await deviceHash(cookie) || new Date(lease.expires_at).getTime() <= Date.now()) return new Response("Playback ended", { status: 403 });
			const { data: purchases } = await supabaseAdmin.from("episode_purchases").select("status,price_id,environment").eq("user_id", lease.user_id).eq("environment", environment).eq("status", "paid");
			if (!purchases?.some((purchase) => purchaseGrantsAccess(purchase, environment))) return new Response("Purchase required", { status: 403 });
		}
		const { data: media } = await supabaseAdmin.from("episode_media").select("storage_path").eq("episode_id", episode.id).maybeSingle();
		if (!media) return new Response("Video in preparation", { status: 404 });
		const { data: signed, error } = await supabaseAdmin.storage.from("episode-videos").createSignedUrl(media.storage_path, 60);
		if (error || !signed?.signedUrl) return new Response("Video unavailable", { status: 503 });
		const requested = request.headers.get("range");
		const match = requested?.match(/^bytes=(\d+)-(\d*)$/);
		if (requested && !match) return new Response("Invalid range", { status: 416 });
		const start = Number(match?.[1] ?? 0);
		const requestedEnd = match?.[2] ? Number(match[2]) : Number.POSITIVE_INFINITY;
		if (!Number.isSafeInteger(start) || start < 0 || requestedEnd < start) return new Response("Invalid range", { status: 416 });
		const end = Math.min(requestedEnd, start + 1048576 - 1);
		const upstream = await fetch(signed.signedUrl, { headers: { Range: `bytes=${start}-${end}` } });
		if (upstream.status !== 206 && !upstream.ok) return new Response("Video unavailable", { status: upstream.status });
		const headers = new Headers({
			"Cache-Control": "private, no-store",
			"Accept-Ranges": "bytes",
			"Content-Type": upstream.headers.get("content-type") ?? "video/mp4",
			"X-Content-Type-Options": "nosniff",
			"Content-Disposition": "inline"
		});
		for (const name of ["content-range", "content-length"]) {
			const value = upstream.headers.get(name);
			if (value) headers.set(name, value);
		}
		return new Response(upstream.body, {
			status: upstream.status,
			headers
		});
	} } }
});
var rootRouteChildren = {
	IndexRoute: Route$8.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$9
	}),
	AdminRoute: Route$7.update({
		id: "/admin",
		path: "/admin",
		getParentRoute: () => Route$9
	}),
	ComprarRoute: Route$6.update({
		id: "/comprar",
		path: "/comprar",
		getParentRoute: () => Route$9
	}),
	LoginRoute: Route$13.update({
		id: "/login",
		path: "/login",
		getParentRoute: () => Route$9
	}),
	McpRoute: Route$5.update({
		id: "/mcp",
		path: "/mcp",
		getParentRoute: () => Route$9
	}),
	ResetPasswordRoute: Route$4.update({
		id: "/reset-password",
		path: "/reset-password",
		getParentRoute: () => Route$9
	}),
	SitemapDotxmlRoute: Route$3.update({
		id: "/sitemap.xml",
		path: "/sitemap.xml",
		getParentRoute: () => Route$9
	}),
	Char91DotwellKnownChar93OauthProtectedResourceRoute: Route$2.update({
		id: "/.well-known/oauth-protected-resource",
		path: "/.well-known/oauth-protected-resource",
		getParentRoute: () => Route$9
	}),
	AssistirEpisodeIdRoute: Route$11.update({
		id: "/assistir/$episodeId",
		path: "/assistir/$episodeId",
		getParentRoute: () => Route$9
	}),
	CompraResultadoRoute: Route$12.update({
		id: "/compra/resultado",
		path: "/compra/resultado",
		getParentRoute: () => Route$9
	}),
	SerieBastidoresDoLeilaoRoute: Route$14.update({
		id: "/serie/bastidores-do-leilao",
		path: "/serie/bastidores-do-leilao",
		getParentRoute: () => Route$9
	}),
	DotlovableOauthConsentRoute: Route$10.update({
		id: "/.lovable/oauth/consent",
		path: "/.lovable/oauth/consent",
		getParentRoute: () => Route$9
	}),
	ApiPublicPaymentsWebhookRoute: Route$1.update({
		id: "/api/public/payments/webhook",
		path: "/api/public/payments/webhook",
		getParentRoute: () => Route$9
	}),
	ApiPublicVideosEpisodeIdRoute: Route.update({
		id: "/api/public/videos/$episodeId",
		path: "/api/public/videos/$episodeId",
		getParentRoute: () => Route$9
	})
};
var routeTree = Route$9._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient();
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
