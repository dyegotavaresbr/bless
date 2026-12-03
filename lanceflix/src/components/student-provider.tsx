import { useContext, useEffect, useState, type ReactNode } from "react";
import { StudentContext } from "./student-context";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { favoriteEpisodes } from "@/lib/favorites";
import { readAccessPlan } from "@/lib/payments.functions";
import { listAvailableVideos } from "@/lib/playback.functions";
import { configuredPaymentEnvironment } from "@/lib/stripe";
import { isFreeEpisode } from "@/lib/access-plan";
import { useSuspenseQuery } from "@tanstack/react-query";
import { publicCatalogOptions } from "@/lib/public-catalog-query";
import { readAdminAccess } from "@/lib/admin.functions";

function useStudentState() {
  const queryClient = useQueryClient();
  const { data: content } = useSuspenseQuery(publicCatalogOptions);
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let mounted = true;
    const sync = async () => {
      const { data } = await supabase.auth.getUser();
      if (mounted) { setUser(data.user); setReady(true); }
    };
    void sync();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_OUT") { setUser(null); queryClient.clear(); }
      else if (["SIGNED_IN", "USER_UPDATED", "PASSWORD_RECOVERY"].includes(event)) { queueMicrotask(() => void sync()); }
    });
    return () => { mounted = false; subscription.unsubscribe(); };
  }, [queryClient]);
  const favorites = useQuery({ queryKey: ["favorites", user?.id], enabled: !!user, queryFn: async () => {
    const { data, error } = await supabase.from("episode_favorites").select("episode_id").order("created_at", { ascending: false });
    if (error) throw error;
    return data.map((row) => row.episode_id);
  } });
  const profile = useQuery({ queryKey: ["profile", user?.id], enabled: !!user, queryFn: async () => {
    if (!user) return null;
    const { data, error } = await supabase.from("profiles").select("display_name, avatar_path").eq("id", user.id).single();
    if (error) throw error;
    let avatarUrl: string | undefined;
    if (data.avatar_path) {
      const result = await supabase.storage.from("student-avatars").createSignedUrl(data.avatar_path, 3600);
      avatarUrl = result.data?.signedUrl;
    }
    return { ...data, avatarUrl };
  } });
  const environment = configuredPaymentEnvironment();
  const admin = useQuery({ queryKey: ["admin-access", user?.id], enabled: !!user, queryFn: () => readAdminAccess() });
  const access = useQuery({ queryKey: ["plan-access", user?.id, environment], enabled: !!user && !!environment, refetchInterval: user ? 30000 : false, queryFn: async () => {
    if (!environment) return { hasAccess: false };
    const result = await readAccessPlan({ data: { environment } });
    if ("error" in result) throw new Error(result.error);
    return result;
  } });
  const availableVideos = useQuery({ queryKey: ["available-videos"], queryFn: () => listAvailableVideos(), staleTime: 30000 });
  const hasAccess = !!user && access.data?.hasAccess === true;
  const isLocked = (id: string) => !isFreeEpisode(id) && !hasAccess;
  const ids = user ? favorites.data ?? [] : [];
  async function toggle(id: string) {
    if (!user) { setAccountOpen(true); return; }
    if (pending || !content.episodes.some(item => item.id === id)) return;
    setPending(id); setError("");
    try {
      const result = ids.includes(id)
        ? await supabase.from("episode_favorites").delete().eq("user_id", user.id).eq("episode_id", id)
        : await supabase.from("episode_favorites").insert({ user_id: user.id, episode_id: id });
      if (result.error) throw result.error;
      await queryClient.invalidateQueries({ queryKey: ["favorites", user.id] });
    } catch { setError("Não foi possível atualizar sua lista. Tente novamente."); }
    finally { setPending(null); }
  }
  async function signOut() {
    await queryClient.cancelQueries(); queryClient.clear();
    await supabase.auth.signOut(); setAccountOpen(false);
  }
  return { user, ready, accountOpen, setAccountOpen, pending, error, toggle, ids, items: ids.flatMap(id => content.episodes.filter(item => item.id === id)), favorites, profile, signOut, access, hasAccess, isLocked, availableVideos, content, planPrice: content.prices[environment ?? "live"], isAdmin: admin.data?.allowed === true };
}
export type StudentState = ReturnType<typeof useStudentState>;
export function StudentProvider({ children }: { children: ReactNode }) {
  const value = useStudentState();
  return <StudentContext.Provider value={value}>{children}</StudentContext.Provider>;
}
export function useStudent() {
  const value = useContext(StudentContext);
  if (!value) throw new Error("StudentProvider is required");
  return value;
}