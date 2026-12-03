import { useSyncExternalStore } from "react";
import { avatarDataUri, avatarVariants, defaultAvatarIndex } from "@/lib/avatars";
import { cn } from "@/lib/utils";
import { useStudent } from "./student-provider";

const key = (userId: string) => `lanceflix:avatar:${userId}`;
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { listeners.delete(listener); window.removeEventListener("storage", listener); };
}

/** Personagem escolhido neste aparelho; sem escolha, um personagem fixo derivado da conta. */
export function useAvatarChoice(userId: string | undefined) {
  const stored = useSyncExternalStore(subscribe, () => (userId ? localStorage.getItem(key(userId)) : null), () => null);
  const parsed = stored === null ? NaN : Number(stored);
  const index = Number.isInteger(parsed) && parsed >= 0 && parsed < avatarVariants.length ? parsed : userId ? defaultAvatarIndex(userId) : 0;
  function choose(next: number) {
    if (!userId) return;
    try { localStorage.setItem(key(userId), String(next)); } catch { /* armazenamento indisponível */ }
    listeners.forEach((listener) => listener());
  }
  return { index, choose };
}

export function ProfileAvatar({ className, alt = "" }: { className?: string; alt?: string }) {
  const student = useStudent();
  const { index } = useAvatarChoice(student.user?.id);
  const photo = student.profile.data?.avatarUrl;
  return <img src={photo ?? avatarDataUri(index)} alt={alt} className={cn("rounded-md object-cover", className)} />;
}
