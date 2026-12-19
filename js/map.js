import { COLS, ROWS, SITES, startsEmpty, terrainAt } from "./data.js";

function siteAt(x, y) {
  return SITES.find((s) => s.x === x && s.y === y) || null;
}

export function createMap(setting = "river") {
  const tiles = [];
  for (let y = 0; y < ROWS; y += 1) {
    for (let x = 0; x < COLS; x += 1) {
      const code = terrainAt(x, y, setting);
      const site = siteAt(x, y);
      const empty = startsEmpty(x, y, setting);
      const waterKind = code === "W" ? (setting === "sea" || x >= 148 ? "sea" : "river") : null;
      tiles.push({
        x,
        y,
        terrain: code === "W" ? "water" : code === "H" ? "hill" : code === "F" ? "fertile" : "grass",
        waterKind,
        setting,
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
  city.tiles = createMap(city.setting || "river");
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
