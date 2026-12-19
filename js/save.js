import { FUTURE_HOOKS, GAME_ID, SAVE_SCHEMA_VERSION, rosterFromIds } from "./data.js";
import { packCityMap, restoreStateMaps } from "./map.js";
import { restoreWorld } from "./world.js";

const SAVE_KEY = "kinstead.familySave.v7";
const DEVICE_KEY = "kinstead.deviceId";

function uuid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function getDeviceId() {
  try {
    const existing = localStorage.getItem(DEVICE_KEY);
    if (existing) return existing;
    const id = uuid();
    localStorage.setItem(DEVICE_KEY, id);
    return id;
  } catch {
    return uuid();
  }
}

export function defaultSensors() {
  return {
    cameraEnabled: false,
    locationEnabled: false,
    wifiNearbyEnabled: false,
    bluetoothNearbyEnabled: false
  };
}

function packState(state) {
  const packed = JSON.parse(JSON.stringify(state));
  for (const city of Object.values(packed.cities || {})) {
    const map = packCityMap(city);
    city.cleared = map.cleared;
    city.explored = map.explored;
    delete city.tiles;
  }
  return packed;
}

export function wrapSave(state) {
  const now = new Date().toISOString();
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    gameId: GAME_ID,
    family: {
      id: state.familyId,
      name: "Our Family",
      members: rosterFromIds(state.rosterIds).map((p) => p.id),
      playMode: "one-device-family-cities",
      visibility: "family-only",
      maxPlayers: 10,
      nextNetwork: "same-wifi-private-only"
    },
    cities: rosterFromIds(state.rosterIds).map((p) => ({
      ownerId: p.id,
      cityName: state.cities[p.id].name,
      revision: state.cities[p.id].revision
    })),
    sync: {
      revision: state.revision,
      updatedAt: now,
      deviceId: getDeviceId(),
      lastSyncedRevision: null,
      pendingUpload: true
    },
    sensors: defaultSensors(),
    future: FUTURE_HOOKS,
    state: packState(state)
  };
}

export function loadSave() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.schemaVersion !== SAVE_SCHEMA_VERSION || !parsed.state) return null;
    restoreStateMaps(parsed.state);
    restoreWorld(parsed.state);
    return parsed;
  } catch {
    return null;
  }
}

export function writeSave(state) {
  const wrapped = wrapSave(state);
  localStorage.setItem(SAVE_KEY, JSON.stringify(wrapped));
  return wrapped;
}

export function clearSave() {
  localStorage.removeItem(SAVE_KEY);
}
