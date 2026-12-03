import { p as require_jsx_runtime } from "../_libs/@radix-ui/react-checkbox+[...].mjs";
import { n as configuredPaymentEnvironment } from "./student-provider-BIuJdWpv.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/payment-test-mode-banner-B9thEhij.js
var import_jsx_runtime = require_jsx_runtime();
function PaymentTestModeBanner() {
	const environment = configuredPaymentEnvironment();
	if (environment === "live") return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "status",
		className: "border-b border-border bg-secondary px-5 py-3 text-center text-sm text-secondary-foreground",
		children: environment === "sandbox" ? "Pagamento em teste · Nenhum valor real será cobrado." : "As compras ainda não estão disponíveis."
	});
}
//#endregion
export { PaymentTestModeBanner as t };
