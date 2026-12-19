import { COLS, ROWS, SITES, startsEmptyOn, terrainAt } from "./data.js";

function siteAt(x, y) {
  return SITES.find((s) => s.x === x && s.y === y) || null;
}

export function createMap(setting = "river", climate = "temperate", cityId = "") {
  const tiles = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const code = terrainAt(x, y, setting, climate, cityId);
      const site = siteAt(x, y);
      const empty = startsEmptyOn(x, y, setting, climate, cityId);
      const waterKind = code === "W" ? (setting === "sea" || x >= 148 ? "sea" : "river") : null;
      tiles.push({
        x,
        y,
        terrain: code === "W" ? "water" : code === "H" ? "hill" : code === "F" ? "fertile" : code === "S" ? "sand" : "grass",
        waterKind,
        setting,
        climate,
        plaza: code === "M",
        siteId: site ? site.id : null,
        explored: !site,
        empty,
        bush: code !== "W" && code !== "H" && code !== "M" && !empty
      });
    }
  }
  return tiles;
}

export function packCityMap(city) {
  const cleared = [];
  const explored = [];
  for (const tile of city.tiles || []) {
    if (!tile.bush && tile.terrain !== "water" && tile.terrain !== "hill" && !tile.plaza) {
      cleared.push(tile.y * COLS + tile.x);
    }
    if (tile.siteId && tile.explored) explored.push(tile.siteId);
  }
  return { cleared, explored };
}

export function restoreCityMap(city) {
  city.tiles = createMap(city.setting || "river", city.climate || "temperate", city.cityId || "");
  for (const idx of city.cleared || []) {
    if (city.tiles[idx]) city.tiles[idx].bush = false;
  }
  for (const siteId of city.explored || city.exploredSites || []) {
    const tile = city.tiles.find((t) => t.siteId === siteId);
    if (tile) tile.explored = true;
  }
  delete city.cleared;
  delete city.explored;
}

export function restoreStateMaps(state) {
  for (const city of Object.values(state.cities || {})) {
    if (!city.tiles || city.tiles.length !== COLS * ROWS) restoreCityMap(city);
  }
  return state;
}
