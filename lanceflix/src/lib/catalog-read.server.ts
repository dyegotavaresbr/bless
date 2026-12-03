import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { resolveCatalog, type CatalogEntry } from "./catalog-management";

export async function readPublishedCatalog() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("Catálogo indisponível.");
  const client = createClient<Database>(url,key,{ auth: { persistSession: false, autoRefreshToken: false, storage: undefined }, global: { fetch: (input,init) => { const headers = new Headers(init?.headers); if(key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization"); headers.set("apikey",key); return fetch(input,{...init,headers}); } } });
  const result = await client.from("catalog_entries").select("*");
  if(result.error) throw new Error("Catálogo indisponível.");
  return resolveCatalog(result.data as CatalogEntry[]);
}