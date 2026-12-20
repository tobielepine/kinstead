import { isPrivateWifiAddress } from "./data.js";
import { packCityMap, restoreStateMaps } from "./map.js";
import { restoreWorld } from "./world.js";

function packWifiState(state) {
  const packed = JSON.parse(JSON.stringify(state));
  for (const city of Object.values(packed.cities || {})) {
    const map = packCityMap(city);
    city.cleared = map.cleared;
    city.explored = map.explored;
    delete city.tiles;
  }
  return packed;
}

function unpackWifiState(state) {
  if (!state?.cities) return null;
  restoreStateMaps(state);
  restoreWorld(state);
  return state;
}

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
  if (!state) return;
  bridge()?.pushState?.(JSON.stringify(packWifiState(state)));
}

export function pullWifiState() {
  const raw = bridge()?.pullState?.();
  if (!raw) return null;
  try {
    return unpackWifiState(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function sendWifiAction(action) {
  const net = bridge();
  if (!net?.sendAction) return { ok: false, reason: "Only a joined phone sends actions to the host." };
  return JSON.parse(net.sendAction(JSON.stringify(action)));
}

export function takeWifiAction() {
  const raw = bridge()?.takeAction?.();
  if (!raw) return null;
  try {
    return JSON.parse(raw);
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
