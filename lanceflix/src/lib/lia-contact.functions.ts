import { createServerFn } from "@tanstack/react-start";
import { liaContactSchema } from "./lia-contact";
export const sendLiaContact = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => liaContactSchema.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("lia_contacts").insert({ name: data.name, email: data.email, whatsapp: data.whatsapp, message: data.message });
    if (error) return { error: "Não foi possível enviar seu contato. Tente novamente." };
    return { saved: true };
  });