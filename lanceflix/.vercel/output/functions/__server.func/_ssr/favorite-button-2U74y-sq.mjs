import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { _ as useStudent } from "./student-provider-BIuJdWpv.mjs";
import { t as Button } from "./lanceflix-logo-BqtocoZa.mjs";
import { N as Check, d as Plus, y as LoaderCircle } from "../_libs/lucide-react.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/favorite-button-2U74y-sq.js
var import_jsx_runtime = require_jsx_runtime();
function FavoriteButton({ item, compact = false }) {
	const student = useStudent();
	if (item.category !== "Episódio") return null;
	const saved = student.ids.includes(item.id);
	const label = `${saved ? "Remover" : "Adicionar"} ${item.title} ${saved ? "da" : "à"} Minha lista`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
		variant: "outline",
		size: compact ? "touch-icon" : "touch",
		disabled: !!student.pending || student.user !== null && student.favorites.isPending,
		"aria-label": label,
		"aria-pressed": saved,
		title: label,
		onClick: () => void student.toggle(item.id),
		className: compact ? "rounded-full bg-background/85" : "",
		children: [student.pending === item.id ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "animate-spin" }) : saved ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), !compact && (saved ? "Na minha lista" : "Minha lista")]
	});
}
//#endregion
export { FavoriteButton as t };
