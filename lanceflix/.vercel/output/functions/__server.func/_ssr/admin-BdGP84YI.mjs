import { i as __toESM } from "../_runtime.mjs";
import { y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as hydrateEntries, i as formatPlanPrice, o as imageChoices, s as planPriceSchema, t as catalogEntrySchema } from "./catalog-management-DOtVtgCp.mjs";
import { t as supabase } from "./client-CY6HrWqs.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { a as useQueryClient, r as useQuery } from "../_libs/tanstack__react-query.mjs";
import { _ as useStudent, h as savePlanPrice, l as readAdminData, m as saveEpisodeMedia, p as saveCatalogEntry, s as markContactHandled } from "./student-provider-BIuJdWpv.mjs";
import { n as LanceflixLogo, r as cn, t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { t as useServerFn } from "./useServerFn-CrZF2pjq.mjs";
import { N as Check, d as Plus, g as Mail, h as MessageCircle, j as ChevronLeft, o as ShieldCheck, p as Pencil, r as Upload, u as Save } from "../_libs/lucide-react.mjs";
import { i as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-CPHHolk7.mjs";
import { a as TabsTrigger, i as TabsList, n as Tabs, o as Textarea, r as TabsContent, t as Input } from "./tabs-92A1cIrp.mjs";
import { a as SelectValue, i as SelectTrigger, n as SelectContent, r as SelectItem, t as Select } from "./select-Cjgqo3nQ.mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/radix-ui__react-switch.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-BdGP84YI.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var Switch = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
	className: cn("peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input", className),
	...props,
	ref,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: cn("pointer-events-none block h-4 w-4 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-4 data-[state=unchecked]:translate-x-0") })
}));
Switch.displayName = Switch$1.displayName;
function AdminPanel() {
	const student = useStudent();
	const cache = useQueryClient();
	const load = useServerFn(readAdminData);
	const save = useServerFn(saveCatalogEntry);
	const priceSave = useServerFn(savePlanPrice);
	const mediaSave = useServerFn(saveEpisodeMedia);
	const handleContact = useServerFn(markContactHandled);
	const query = useQuery({
		queryKey: ["admin-data", student.user?.id],
		enabled: student.isAdmin,
		queryFn: () => load()
	});
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [notice, setNotice] = (0, import_react.useState)("");
	const [search, setSearch] = (0, import_react.useState)("");
	const [environment, setEnvironment] = (0, import_react.useState)("sandbox");
	const [amount, setAmount] = (0, import_react.useState)("");
	const [uploadFor, setUploadFor] = (0, import_react.useState)(null);
	const entries = hydrateEntries(query.data?.entries ?? []);
	async function refresh() {
		await Promise.all([
			cache.invalidateQueries({ queryKey: ["admin-data"] }),
			cache.invalidateQueries({ queryKey: ["public-catalog"] }),
			cache.invalidateQueries({ queryKey: ["available-videos"] })
		]);
	}
	function create(kind) {
		const number = Math.max(0, ...entries.filter((item) => item.kind === "season").map((item) => item.season_number ?? 0)) + 1;
		setEdit({
			id: kind === "season" ? `temporada-${number}` : `${kind}-${crypto.randomUUID()}`,
			kind,
			title: "",
			description: "",
			image_key: "caminho",
			season_number: kind === "offer" ? null : kind === "season" ? number : 1,
			chapter_number: kind === "episode" ? Math.max(0, ...entries.filter((item) => item.kind === "episode" && item.season_number === 1).map((item) => item.chapter_number ?? 0)) + 1 : null,
			href: kind === "offer" ? "https://larimobi.com/" : "",
			published: false,
			position: entries.filter((item) => item.kind === kind).length
		});
	}
	async function submit(event) {
		event.preventDefault();
		if (!edit || busy) return;
		const parsed = catalogEntrySchema.safeParse(edit);
		if (!parsed.success) {
			setNotice(parsed.error.issues[0]?.message ?? "Confira os campos.");
			return;
		}
		setBusy(true);
		setNotice("");
		try {
			const result = await save({ data: parsed.data });
			if (result.error) setNotice(result.error);
			else {
				setEdit(null);
				await refresh();
				setNotice("Alterações salvas.");
			}
		} catch {
			setNotice("Não foi possível salvar.");
		} finally {
			setBusy(false);
		}
	}
	async function updatePrice(event) {
		event.preventDefault();
		const parsed = planPriceSchema.safeParse({
			environment,
			amount: Math.round(Number(amount.replace(",", ".")) * 100)
		});
		if (!parsed.success) {
			setNotice(parsed.error.issues[0]?.message ?? "Confira o preço.");
			return;
		}
		if (!window.confirm(`Confirmar ${formatPlanPrice(parsed.data.amount)} para novas compras em ${environment === "sandbox" ? "teste" : "pagamentos reais"}?`)) return;
		setBusy(true);
		setNotice("");
		try {
			const result = await priceSave({ data: parsed.data });
			if (result.error) setNotice(result.error);
			else {
				await refresh();
				setAmount("");
				setNotice("Preço atualizado. Compras anteriores permanecem válidas.");
			}
		} catch {
			setNotice("Não foi possível atualizar o preço.");
		} finally {
			setBusy(false);
		}
	}
	async function upload(file, id) {
		if (!file) return;
		if (file.type !== "video/mp4" || file.size > 52428800) {
			setNotice("Escolha um vídeo MP4 de até 50 MB.");
			return;
		}
		setUploadFor(id);
		setNotice("");
		try {
			const path = `episodes/${id}/${crypto.randomUUID()}.mp4`;
			const result = await supabase.storage.from("episode-videos").upload(path, file, { contentType: "video/mp4" });
			if (result.error) throw result.error;
			const linked = await mediaSave({ data: {
				episodeId: id,
				path
			} });
			if (linked.error) throw new Error(linked.error);
			await refresh();
			setNotice("Vídeo enviado e vinculado ao episódio.");
		} catch (failure) {
			setNotice(failure instanceof Error ? failure.message : "Não foi possível enviar o vídeo.");
		} finally {
			setUploadFor(null);
		}
	}
	async function mark(id, status) {
		setBusy(true);
		try {
			const result = await handleContact({ data: {
				id,
				status
			} });
			if (result.error) setNotice(result.error);
			else await refresh();
		} catch {
			setNotice("Não foi possível atualizar o contato.");
		} finally {
			setBusy(false);
		}
	}
	if (!student.ready) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
		className: "p-10 text-muted-foreground",
		children: "Carregando…"
	});
	if (!student.user || !student.isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "mx-auto max-w-lg space-y-6 px-6 py-14",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, { className: "text-3xl" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShieldCheck, { className: "size-10 text-primary" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-3xl font-semibold",
				children: "Administração"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-muted-foreground",
				children: "Acesso exclusivo à conta administrativa autorizada."
			}),
			!student.user && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				size: "touch",
				onClick: () => student.setAccountOpen(true),
				children: "Entrar na conta"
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-background text-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-4 border-b border-border px-5 py-5 md:px-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LanceflixLogo, { className: "text-3xl" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "border-l border-border pl-5 text-sm text-muted-foreground",
						children: "Administração"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					variant: "ghost",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, {}), "Voltar ao catálogo"]
					})
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto max-w-7xl px-5 py-8 md:px-10",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end justify-between gap-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-semibold text-primary",
							children: "CONTROLE DO LANCEFLIX"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-2 text-3xl font-bold",
							children: "Seu catálogo, em dia"
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-sm text-muted-foreground",
							children: [
								entries.filter((item) => item.kind === "season").length,
								" temporadas · ",
								entries.filter((item) => item.kind === "episode").length,
								" episódios"
							]
						})]
					}),
					notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "status",
						className: "my-5 rounded-md border border-border bg-secondary/30 p-4 text-sm",
						children: notice
					}),
					query.error && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						role: "alert",
						className: "mt-5 text-destructive",
						children: ["Não foi possível carregar o painel.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "link",
							onClick: () => void query.refetch(),
							children: "Tentar novamente"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Tabs, {
						defaultValue: "episode",
						className: "mt-8",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "overflow-x-auto",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsList, {
									className: "h-12 gap-1 bg-secondary/30",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
											value: "episode",
											className: "h-10",
											children: "Episódios"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
											value: "season",
											className: "h-10",
											children: "Temporadas"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
											value: "offer",
											className: "h-10",
											children: "Ofertas"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabsTrigger, {
											value: "prices",
											className: "h-10",
											children: "Plano e preços"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsTrigger, {
											value: "contacts",
											className: "h-10",
											children: ["Contatos da Lia", query.data?.contacts.filter((item) => item.status === "new").length ? ` · ${query.data.contacts.filter((item) => item.status === "new").length}` : ""]
										})
									]
								})
							}),
							[
								"episode",
								"season",
								"offer"
							].map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: kind,
								className: "mt-7",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mb-5 flex flex-wrap items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										"aria-label": "Buscar no painel",
										placeholder: "Buscar título…",
										value: search,
										onChange: (e) => setSearch(e.target.value),
										className: "h-12 max-w-sm"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										size: "touch",
										className: "ml-auto",
										onClick: () => create(kind),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), kind === "episode" ? "Novo episódio" : kind === "season" ? "Nova temporada" : "Nova seleção"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "divide-y divide-border border-y border-border",
									children: [entries.filter((item) => item.kind === kind && item.title.toLocaleLowerCase().includes(search.toLocaleLowerCase())).map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										className: "flex flex-wrap items-center gap-4 py-4",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: imageChoices.find((image) => image.id === item.image_key)?.image,
												alt: "",
												className: "aspect-video w-20 shrink-0 rounded-md object-cover sm:w-28"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "min-w-0 flex-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "text-sm font-semibold sm:text-base",
													children: item.title
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mt-1 text-xs text-muted-foreground",
													children: [
														item.kind !== "offer" && `Temporada ${item.season_number}${item.kind === "episode" ? ` · Episódio ${item.chapter_number}` : ""} · `,
														item.published ? "Publicado" : "Rascunho",
														item.kind === "episode" && (query.data?.media.some((row) => row.episode_id === item.id) ? " · Vídeo disponível" : " · Sem vídeo")
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-2",
												children: [kind === "episode" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
													title: "Enviar vídeo MP4",
													className: "cursor-pointer",
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
														className: "flex h-12 items-center gap-2 rounded-md border border-input px-3 text-xs",
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "size-4" }), uploadFor === item.id ? "Enviando…" : "Vídeo"]
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														className: "sr-only",
														type: "file",
														accept: "video/mp4",
														"aria-label": `Enviar vídeo: ${item.title}`,
														disabled: uploadFor !== null,
														onChange: (e) => void upload(e.target.files?.[0], item.id)
													})]
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "outline",
													size: "touch-icon",
													"aria-label": `Editar: ${item.title}`,
													title: "Editar",
													onClick: () => {
														setNotice("");
														setEdit(item);
													},
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, {})
												})]
											})
										]
									}, item.id)), query.isPending && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "py-10 text-muted-foreground",
										children: "Carregando catálogo…"
									})]
								})]
							}, kind)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "prices",
								className: "mt-7 max-w-xl",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
										className: "text-2xl font-semibold",
										children: "Acesso permanente"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-3 text-sm text-muted-foreground",
										children: "Pagamento único · Um dispositivo por vez · Primeiro episódio gratuito"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										onSubmit: updatePrice,
										className: "mt-7 space-y-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "block space-y-2 text-sm",
												children: ["Ambiente", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
													value: environment,
													onValueChange: (value) => {
														if (value === "sandbox" || value === "live") setEnvironment(value);
														setAmount("");
													},
													children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, {
														className: "h-12",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {})
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SelectContent, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "sandbox",
														children: "Teste"
													}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
														value: "live",
														children: "Pagamentos reais"
													})] })]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
												className: "text-sm",
												children: ["Preço atual: ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("strong", { children: formatPlanPrice(query.data?.prices.find((item) => item.environment === environment)?.amount ?? 4700) })]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "block space-y-2 text-sm",
												children: ["Novo preço (R$)", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
													"aria-label": "Novo preço (R$)",
													inputMode: "decimal",
													value: amount,
													onChange: (e) => setAmount(e.target.value),
													placeholder: "47,00",
													required: true,
													className: "h-12"
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "submit",
												size: "touch",
												disabled: busy,
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {}), "Salvar preço"]
											})
										]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TabsContent, {
								value: "contacts",
								className: "mt-7",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "mb-6 text-2xl font-semibold",
									children: "Contatos da Lia"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "divide-y divide-border",
									children: [query.data?.contacts.map((contact) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
										className: "space-y-3 py-5",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap items-center justify-between gap-3",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
													className: "font-semibold",
													children: contact.name
												}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
													className: "text-xs text-muted-foreground",
													children: [
														new Date(contact.created_at).toLocaleString("pt-BR"),
														" · ",
														contact.status === "new" ? "Novo" : "Atendido"
													]
												})]
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
												className: "whitespace-pre-wrap break-words text-sm text-muted-foreground",
												children: contact.message
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex flex-wrap gap-2",
												children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														asChild: true,
														variant: "outline",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
															href: `mailto:${contact.email}`,
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, {}), "Responder por e-mail"]
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														asChild: true,
														variant: "outline",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
															href: `https://wa.me/${contact.whatsapp.length <= 11 ? "55" : ""}${contact.whatsapp}`,
															target: "_blank",
															rel: "noopener noreferrer",
															children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MessageCircle, {}), "WhatsApp"]
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
														variant: "secondary",
														disabled: busy,
														onClick: () => void mark(contact.id, contact.status === "new" ? "handled" : "new"),
														children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}), contact.status === "new" ? "Marcar atendido" : "Reabrir"]
													})
												]
											})
										]
									}, contact.id)), query.data?.contacts.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "py-8 text-muted-foreground",
										children: "Nenhum contato recebido."
									})]
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: edit !== null,
				onOpenChange: (open) => {
					if (!open && !busy) setEdit(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-h-[90dvh] max-w-xl overflow-y-auto",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: edit?.kind === "episode" ? "Editar episódio" : edit?.kind === "season" ? "Editar temporada" : "Editar seleção" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Catálogo Lanceflix" }),
						edit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submit,
							className: "space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-2 text-sm",
									children: ["Título", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										required: true,
										maxLength: 160,
										value: edit.title,
										onChange: (e) => setEdit({
											...edit,
											title: e.target.value
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-2 text-sm",
									children: ["Descrição", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Textarea, {
										maxLength: 2e3,
										value: edit.description,
										onChange: (e) => setEdit({
											...edit,
											description: e.target.value
										}),
										className: "min-h-24"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-2 text-sm",
									children: ["Capa", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Select, {
										value: edit.image_key,
										onValueChange: (value) => setEdit({
											...edit,
											image_key: value
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectTrigger, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectValue, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectContent, { children: imageChoices.map((image) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SelectItem, {
											value: image.id,
											children: image.title
										}, image.id)) })]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
									src: imageChoices.find((image) => image.id === edit.image_key)?.image,
									alt: "Capa selecionada",
									className: "aspect-video w-36 rounded-md object-cover"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-4",
									children: [
										edit.kind !== "offer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block space-y-2 text-sm",
											children: ["Temporada", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												min: 1,
												max: 100,
												required: true,
												value: edit.season_number ?? 1,
												disabled: edit.kind === "season" && entries.some((item) => item.id === edit.id),
												onChange: (e) => setEdit({
													...edit,
													season_number: Number(e.target.value)
												})
											})]
										}),
										edit.kind === "episode" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block space-y-2 text-sm",
											children: ["Episódio", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												required: true,
												min: 1,
												max: 1e3,
												value: edit.chapter_number ?? 1,
												onChange: (e) => setEdit({
													...edit,
													chapter_number: Number(e.target.value)
												})
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
											className: "block space-y-2 text-sm",
											children: ["Ordem de exibição", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
												type: "number",
												required: true,
												min: 0,
												value: edit.position,
												onChange: (e) => setEdit({
													...edit,
													position: Number(e.target.value)
												})
											})]
										})
									]
								}),
								edit.kind === "offer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-2 text-sm",
									children: ["Link Larimobi", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Input, {
										type: "url",
										required: true,
										value: edit.href,
										onChange: (e) => setEdit({
											...edit,
											href: e.target.value
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center justify-between text-sm",
									children: ["Publicado", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										"aria-label": "Publicado",
										checked: edit.published,
										onCheckedChange: (value) => setEdit({
											...edit,
											published: value
										}),
										disabled: edit.id === "caminho" || edit.kind === "season" && edit.season_number === 1
									})]
								}),
								notice && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									role: "alert",
									className: "text-sm text-destructive",
									children: notice
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "submit",
									size: "touch",
									className: "w-full",
									disabled: busy,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {}), busy ? "Salvando…" : "Salvar alterações"]
								})
							]
						})
					]
				})
			})
		]
	});
}
var SplitComponent = AdminPanel;
//#endregion
export { SplitComponent as component };
