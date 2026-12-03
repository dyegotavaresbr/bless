import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { catalogEntrySchema, planPriceSchema } from "./catalog-management";
import { accessPlan } from "./access-plan";

export const readAdminAccess = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const result = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  return { allowed: !result.error && result.data === true };
});
export const readAdminData = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).handler(async ({ context }) => {
  const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (role.error || !role.data) throw new Error("Acesso restrito a administradores.");
  const [entries, contacts, prices, media] = await Promise.all([
    context.supabase.from("catalog_entries").select("*").order("position"),
    context.supabase.from("lia_contacts").select("*").order("created_at", { ascending: false }).limit(500),
    context.supabase.from("plan_settings").select("*"), context.supabase.from("episode_media").select("episode_id,storage_path"),
  ]);
  if (entries.error || contacts.error || prices.error || media.error) throw new Error("Não foi possível carregar o painel.");
  return { entries: entries.data, contacts: contacts.data, prices: prices.data, media: media.data };
});
export const saveCatalogEntry = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => catalogEntrySchema.parse(input)).handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
    const { data: existing, error: readError } = await context.supabase.from("catalog_entries").select("id,kind,season_number,chapter_number");
    if (readError) return { error: "Não foi possível validar o catálogo." };
    const same = existing.find(row => row.id === data.id);
    if (same && same.kind !== data.kind) return { error: "Não é possível alterar o tipo de um item existente." };
    if (data.kind === "season" && existing.some(row => row.kind === "season" && row.id !== data.id && row.season_number === data.season_number)) return { error: "Já existe uma temporada com esse número." };
    if (data.kind === "episode" && !existing.some(row => row.kind === "season" && row.season_number === data.season_number)) return { error: "Cadastre a temporada primeiro." };
    if (data.kind === "episode" && existing.some(row => row.id !== data.id && row.kind === "episode" && row.season_number === data.season_number && row.chapter_number === data.chapter_number)) return { error: "Já existe um episódio com esse número nesta temporada." };
    if (same?.kind === "season" && same.season_number !== data.season_number) return { error: "O número de uma temporada existente não pode ser alterado." };
    if (data.kind === "season" && data.season_number === 1 && !data.published) return { error: "A temporada do episódio gratuito permanece publicada." };
    const result = await context.supabase.from("catalog_entries").upsert(data);
    return result.error ? { error: "Não foi possível salvar este item." } : { saved: true };
  });
export const savePlanPrice = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => planPriceSchema.parse(input)).handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
    const { createStripeClient, getStripeErrorMessage } = await import("./stripe.server");
    try {
      const stripe = createStripeClient(data.environment);
      const prices = await stripe.prices.list({ lookup_keys: [accessPlan.priceId], active: true, limit: 1 });
      const current = prices.data[0];
      if (!current) throw new Error("Plano não encontrado neste ambiente de pagamento.");
      if (current.unit_amount !== data.amount) await stripe.prices.create({ currency: accessPlan.currency, unit_amount: data.amount, product: typeof current.product === "string" ? current.product : current.product.id, lookup_key: accessPlan.priceId, transfer_lookup_key: true, metadata: { lovable_external_id: accessPlan.priceId }, ...(current.tax_behavior === "exclusive" || current.tax_behavior === "inclusive" ? { tax_behavior: current.tax_behavior } : {}) });
      const saved = await context.supabase.from("plan_settings").upsert({ ...data, updated_at: new Date().toISOString() });
      if (saved.error) throw new Error("O preço foi atualizado no pagamento, mas não na página. Salve novamente para sincronizar.");
      return { saved: true };
    } catch (error) { return { error: getStripeErrorMessage(error) }; }
  });
export const saveEpisodeMedia = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ episodeId: z.string().regex(/^[a-z0-9-]+$/).max(80), path: z.string().regex(/^episodes\/[a-z0-9-]+\/[a-f0-9-]+\.mp4$/).max(300) }).parse(input))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
    const entry = await context.supabase.from("catalog_entries").select("id").eq("id",data.episodeId).eq("kind","episode").maybeSingle();
    if (!entry.data || !data.path.startsWith(`episodes/${data.episodeId}/`)) return { error: "Episódio inválido." };
    const folder = data.path.slice(0,data.path.lastIndexOf("/"));
    const name = data.path.slice(data.path.lastIndexOf("/")+1);
    const files = await context.supabase.storage.from("episode-videos").list(folder, { search: name });
    if (files.error || !files.data.some(file => file.name === name)) return { error: "Envie o vídeo antes de vinculá-lo." };
    const result = await context.supabase.from("episode_media").upsert({ episode_id: data.episodeId, storage_path: data.path });
    return result.error ? { error: "Não foi possível vincular o vídeo." } : { saved: true };
  });
export const markContactHandled = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => z.object({ id: z.string().uuid(), status: z.enum(["new","handled"]) }).parse(input))
  .handler(async ({ context, data }) => {
    const role = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (role.error || !role.data) return { error: "Acesso restrito a administradores." };
    const result = await context.supabase.from("lia_contacts").update({ status: data.status }).eq("id",data.id).select("id").single();
    return result.error ? { error: "Não foi possível atualizar o contato." } : { saved: true };
  });