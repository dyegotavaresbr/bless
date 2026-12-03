import { a as setCookie$1, n as getRequest, t as getCookie } from "./request-response-nEigXSQ3.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/playback.server-D5COwcGK.js
var playbackDeviceCookie = "lanceflix-playback-device";
async function deviceHash(value) {
	const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
	return Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, "0")).join("");
}
async function currentDeviceHash() {
	let device = getCookie(playbackDeviceCookie);
	if (!device || !/^[a-f0-9-]{36}$/.test(device)) {
		device = crypto.randomUUID();
		setCookie$1(playbackDeviceCookie, device, {
			httpOnly: true,
			sameSite: "lax",
			secure: new URL(getRequest().url).protocol === "https:",
			path: "/",
			maxAge: 31536e3
		});
	}
	return deviceHash(device);
}
//#endregion
export { currentDeviceHash, deviceHash, playbackDeviceCookie };
