import { f as objectType, p as stringType, u as literalType } from "../_libs/@lovable.dev/mcp-js+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lia-contact-tdx_ntBx.js
var liaContactSchema = objectType({
	name: stringType().trim().min(2, "Informe seu nome.").max(100),
	email: stringType().trim().email("Informe um e-mail válido.").max(255),
	whatsapp: stringType().trim().max(30).transform((value) => value.replace(/\D/g, "")).refine((value) => /^\d{10,15}$/.test(value), "Informe seu WhatsApp com DDD."),
	message: stringType().trim().min(10, "Conte um pouco mais sobre seu interesse.").max(2e3),
	consent: literalType(true, { errorMap: () => ({ message: "Autorize o contato para enviar." }) })
});
//#endregion
export { liaContactSchema as t };
