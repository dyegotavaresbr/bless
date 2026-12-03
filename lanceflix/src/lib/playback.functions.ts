import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import type { Database } from "@/integrations/supabase/types";
import { getEpisode } from "./catalog";
import { isFreeEpisode } from "./access-plan";

export const listAvailableVideos = createServerFn({ method: "GET" }).handler(async () => {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) return [] as string[];
  const client = createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
    global: { fetch: (input, init) => {
      const headers = new Headers(init?.headers);
      if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) headers.delete("Authorization");
      headers.set("apikey", key);
      return fetch(input, { ...init, headers });
    } },
  });
  const { data, error } = await client.rpc("available_episode_ids");
  if (error) return [] as string[];
  return data.map((item) => item.episode_id);
});

const playbackInput = z.object({ environment: z.enum(["sandbox", "live"]), episodeId: z.string().regex(/^[a-z0-9-]+$/).max(80) });
const leaseInput = z.object({ environment: z.enum(["sandbox", "live"]), sessionId: z.string().uuid() });

export const startEpisodePlayback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => playbackInput.parse(input))
  .handler(async ({ data, context }) => {
    try {
      const { readPublishedCatalog } = await import("./catalog-read.server");
      const content = await readPublishedCatalog();
      if (!content.episodes.some(item => item.id === data.episodeId)) return { status: "denied" };
      const { assertPaymentEnvironment } = await import("./payment-environment.server");
      assertPaymentEnvironment(data.environment);
      if (isFreeEpisode(data.episodeId)) return { status: "ready" as const, source: `/api/public/videos/${data.episodeId}`, sessionId: null };
      const { currentDeviceHash } = await import("./playback.server");
      const sessionId = crypto.randomUUID();
      const { data: status, error } = await context.supabase.rpc("acquire_episode_playback", {
        p_environment: data.environment, p_episode_id: data.episodeId, p_device_hash: await currentDeviceHash(), p_session_id: sessionId,
      });
      if (error) throw error;
      if (status !== "ready") return { status: status ?? "denied" };
      return { status: "ready" as const, source: `/api/public/videos/${data.episodeId}?session=${sessionId}&env=${data.environment}`, sessionId };
    } catch { return { status: "error", error: "Não foi possível iniciar o vídeo. Tente novamente." }; }
  });

export const renewEpisodePlayback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => leaseInput.parse(input))
  .handler(async ({ data, context }) => {
    const { currentDeviceHash } = await import("./playback.server");
    const { data: active, error } = await context.supabase.rpc("renew_episode_playback", { p_environment: data.environment, p_session_id: data.sessionId, p_device_hash: await currentDeviceHash() });
    return { active: !error && active === true };
  });

export const releaseEpisodePlayback = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: unknown) => leaseInput.parse(input))
  .handler(async ({ data, context }) => {
    const { currentDeviceHash } = await import("./playback.server");
    await context.supabase.rpc("release_episode_playback", { p_environment: data.environment, p_session_id: data.sessionId, p_device_hash: await currentDeviceHash() });
    return { released: true };
  });