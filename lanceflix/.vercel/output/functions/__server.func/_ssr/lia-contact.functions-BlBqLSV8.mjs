import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
import { t as liaContactSchema } from "./lia-contact-tdx_ntBx.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/lia-contact.functions-BlBqLSV8.js
var sendLiaContact_createServerFn_handler = createServerRpc({
	id: "3eb3015935c56e4c6b121b87d04f999330a41fe598df128ff5955e9e74a824be",
	name: "sendLiaContact",
	filename: "src/lib/lia-contact.functions.ts"
}, (opts) => sendLiaContact.__executeServer(opts));
var sendLiaContact = createServerFn({ method: "POST" }).inputValidator((input) => liaContactSchema.parse(input)).handler(sendLiaContact_createServerFn_handler, async ({ data }) => {
	const { supabaseAdmin } = await import("./client.server-KzwUIAkW.mjs");
	const { error } = await supabaseAdmin.from("lia_contacts").insert({
		name: data.name,
		email: data.email,
		whatsapp: data.whatsapp,
		message: data.message
	});
	if (error) return { error: "Não foi possível enviar seu contato. Tente novamente." };
	return { saved: true };
});
//#endregion
export { sendLiaContact_createServerFn_handler };
