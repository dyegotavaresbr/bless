import { useSyncExternalStore } from "react";

// Progresso local de exibição ("Continuar assistindo"), salvo apenas neste navegador.
export type WatchEntry = { time: number; duration: number; updatedAt: number };
type WatchMap = Record<string, WatchEntry>;

const KEY = "lanceflix:watch-progress";
const listeners = new Set<() => void>();
let cache: WatchMap | null = null;

function read(): WatchMap {
  if (cache) return cache;
  if (typeof window === "undefined") return {};
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(KEY) ?? "{}");
    cache = parsed && typeof parsed === "object" ? (parsed as WatchMap) : {};
  } catch { cache = {}; }
  return cache;
}

function write(next: WatchMap) {
  cache = next;
  try { window.localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* armazenamento indisponível */ }
  for (const listener of listeners) listener();
}

export function saveWatchProgress(id: string, time: number, duration: number) {
  if (!Number.isFinite(time) || !Number.isFinite(duration) || duration <= 0) return;
  const current = { ...read() };
  // Terminou (ou quase): sai de "Continuar assistindo".
  if (time / duration > 0.95) delete current[id];
  else if (time > 3) current[id] = { time, duration, updatedAt: Date.now() };
  else return;
  write(current);
}

export function getWatchEntry(id: string): WatchEntry | undefined { return read()[id]; }

export function percentWatched(entry: WatchEntry | undefined) {
  return entry ? Math.min(100, Math.max(1, Math.round((entry.time / entry.duration) * 100))) : undefined;
}

const EMPTY: WatchMap = {};
export function useWatchProgress(): WatchMap {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      const onStorage = (event: StorageEvent) => { if (event.key === KEY) { cache = null; listener(); } };
      window.addEventListener("storage", onStorage);
      return () => { listeners.delete(listener); window.removeEventListener("storage", onStorage); };
    },
    read,
    () => EMPTY,
  );
}
