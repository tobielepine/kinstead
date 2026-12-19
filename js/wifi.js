import { isPrivateWifiAddress } from "./data.js";

const bridge = () => globalThis.KinsteadNet || null;

export function wifiAvailable() {
  return Boolean(bridge());
}

export function localWifiAddress() {
  return bridge()?.localAddress?.() || "";
}

export function onPrivateWifi() {
  const address = localWifiAddress();
  return Boolean(address) && isPrivateWifiAddress(address);
}

export function startWifiHost(player) {
  const net = bridge();
  if (!net) return { ok: false, reason: "Wi-Fi play needs the Android app." };
  if (!onPrivateWifi()) return { ok: false, reason: "Join only works on the same private Wi-Fi." };
  return JSON.parse(net.startHost(JSON.stringify(player)));
}

export function scanWifiGames() {
  const net = bridge();
  if (!net) return [];
  if (!onPrivateWifi()) return [];
  return JSON.parse(net.scan() || "[]").filter((game) => isPrivateWifiAddress(game.host));
}

export function joinWifiGame(host, player) {
  const net = bridge();
  if (!net) return { ok: false, reason: "Wi-Fi play needs the Android app." };
  if (!isPrivateWifiAddress(host)) return { ok: false, reason: "Join only works on the same private Wi-Fi." };
  return JSON.parse(net.join(host, JSON.stringify(player)));
}

export function pushWifiState(state) {
  bridge()?.pushState?.(JSON.stringify(state));
}

export function pullWifiState() {
  const raw = bridge()?.pullState?.();
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    return parsed?.cities ? parsed : null;
  } catch {
    return null;
  }
}

export function takeWifiJoin() {
  const raw = bridge()?.takeJoin?.();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function stopWifi() {
  bridge()?.stop?.();
}
