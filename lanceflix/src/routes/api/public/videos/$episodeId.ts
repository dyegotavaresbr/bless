import { createFileRoute } from "@tanstack/react-router";
import { getEpisode } from "@/lib/catalog";
import { isFreeEpisode, purchaseGrantsAccess } from "@/lib/access-plan";

export const Route = createFileRoute("/api/public/videos/$episodeId")({
  staticData: { sitemap: false },
  server: { handlers: { GET: async ({ request, params }) => {
    const { readPublishedCatalog } = await import("@/lib/catalog-read.server");
    const content = await readPublishedCatalog();
    const episode = content.episodes.find(item => item.id === params.episodeId);
    if (!episode) return new Response("Not found", { status: 404 });
    const url = new URL(request.url);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    if (!isFreeEpisode(episode.id)) {
      const environment = url.searchParams.get("env");
      const sessionId = url.searchParams.get("session");
      if ((environment !== "sandbox" && environment !== "live") || !sessionId || !/^[a-f0-9-]{36}$/.test(sessionId)) return new Response("Access denied", { status: 403 });
      const { assertPaymentEnvironment } = await import("@/lib/payment-environment.server");
      try { assertPaymentEnvironment(environment); } catch { return new Response("Access denied", { status: 403 }); }
      const { deviceHash, playbackDeviceCookie } = await import("@/lib/playback.server");
      const cookie = request.headers.get("cookie")?.split(";").map((part) => part.trim()).find((part) => part.startsWith(`${playbackDeviceCookie}=`))?.slice(playbackDeviceCookie.length + 1);
      if (!cookie) return new Response("Access denied", { status: 403 });
      const { data: lease } = await supabaseAdmin.from("episode_playback_leases").select("user_id,device_hash,expires_at,episode_id").eq("session_id", sessionId).eq("environment", environment).maybeSingle();
      if (!lease || lease.episode_id !== episode.id || lease.device_hash !== await deviceHash(cookie) || new Date(lease.expires_at).getTime() <= Date.now()) return new Response("Playback ended", { status: 403 });
      const { data: purchases } = await supabaseAdmin.from("episode_purchases").select("status,price_id,environment").eq("user_id", lease.user_id).eq("environment", environment).eq("status", "paid");
      if (!purchases?.some((purchase) => purchaseGrantsAccess(purchase, environment))) return new Response("Purchase required", { status: 403 });
    }
    const { data: media } = await supabaseAdmin.from("episode_media").select("storage_path").eq("episode_id", episode.id).maybeSingle();
    if (!media) return new Response("Video in preparation", { status: 404 });
    const { data: signed, error } = await supabaseAdmin.storage.from("episode-videos").createSignedUrl(media.storage_path, 60);
    if (error || !signed?.signedUrl) return new Response("Video unavailable", { status: 503 });
    const requested = request.headers.get("range");
    const match = requested?.match(/^bytes=(\d+)-(\d*)$/);
    if (requested && !match) return new Response("Invalid range", { status: 416 });
    const start = Number(match?.[1] ?? 0);
    const requestedEnd = match?.[2] ? Number(match[2]) : Number.POSITIVE_INFINITY;
    if (!Number.isSafeInteger(start) || start < 0 || requestedEnd < start) return new Response("Invalid range", { status: 416 });
    // Small ranges force revalidation throughout playback; never expose the storage URL.
    const end = Math.min(requestedEnd, start + 1024 * 1024 - 1);
    const upstream = await fetch(signed.signedUrl, { headers: { Range: `bytes=${start}-${end}` } });
    if (upstream.status !== 206 && !upstream.ok) return new Response("Video unavailable", { status: upstream.status });
    const headers = new Headers({ "Cache-Control": "private, no-store", "Accept-Ranges": "bytes", "Content-Type": upstream.headers.get("content-type") ?? "video/mp4", "X-Content-Type-Options": "nosniff", "Content-Disposition": "inline" });
    for (const name of ["content-range", "content-length"]) {
      const value = upstream.headers.get(name);
      if (value) headers.set(name, value);
    }
    return new Response(upstream.body, { status: upstream.status, headers });
  } } },
});