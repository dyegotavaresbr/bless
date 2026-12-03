import { getCookie, getRequest, setCookie } from "@tanstack/react-start/server";

export const playbackDeviceCookie = "lanceflix-playback-device";

export async function deviceHash(value: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function currentDeviceHash() {
  let device = getCookie(playbackDeviceCookie);
  if (!device || !/^[a-f0-9-]{36}$/.test(device)) {
    device = crypto.randomUUID();
    setCookie(playbackDeviceCookie, device, {
      httpOnly: true, sameSite: "lax", secure: new URL(getRequest().url).protocol === "https:",
      path: "/", maxAge: 365 * 24 * 3600,
    });
  }
  return deviceHash(device);
}