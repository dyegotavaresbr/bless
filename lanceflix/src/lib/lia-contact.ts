import { z } from "zod";
export const liaContactSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(100),
  email: z.string().trim().email("Informe um e-mail válido.").max(255),
  whatsapp: z.string().trim().max(30).transform(value => value.replace(/\D/g, "")).refine(value => /^\d{10,15}$/.test(value), "Informe seu WhatsApp com DDD."),
  message: z.string().trim().min(10, "Conte um pouco mais sobre seu interesse.").max(2000),
  consent: z.literal(true, { errorMap: () => ({ message: "Autorize o contato para enviar." }) }),
});