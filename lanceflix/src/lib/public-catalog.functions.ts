import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { defaultEntries, resolveCatalog, type CatalogEntry } from "./catalog-management";
import { accessPlan } from "./access-plan";

export const readPublicCatalog = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Le catalogue est indisponible.");
  const client = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false, storage: undefined }, global: { fetch: (input, init) => {
    const headers = new Headers(init?.headers);
    if (headers.get("Authorization") === `Bearer ${key}` && key.startsWith("sb_")) headers.delete("Authorization");
    headers.set("apikey", key); return fetch(input, { ...init, headers });
  } } });
  const [entries, prices] = await Promise.all([client.from("catalog_entries").select("*"), client.from("plan_settings").select("environment,amount")]);
  if (entries.error || prices.error) throw new Error("O catálogo não está disponível agora.");
  const rows = entries.data as CatalogEntry[];
  return { ...resolveCatalog(rows.length ? rows : defaultEntries), prices: { sandbox: prices.data.find(row => row.environment === "sandbox")?.amount ?? accessPlan.amount, live: prices.data.find(row => row.environment === "live")?.amount ?? accessPlan.amount } };
});