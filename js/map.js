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

function tileAtMap(tiles, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return tiles[y * COLS + x];
}

function landAt(tiles, x, y0) {
  for (let dist = 0; dist <= 10; dist += 1) {
    const ys = dist === 0 ? [y0] : [y0 - dist, y0 + dist];
    for (const y of ys) {
      const tile = tileAtMap(tiles, x, y);
      if (tile && tile.terrain !== "water" && tile.terrain !== "hill") return { x, y };
    }
  }
  return null;
}

function coastX(city) {
  const sea = city.tiles.find((tile) => tile.waterKind === "sea");
  return sea ? sea.x : COLS;
}

export function layMainRoad(city) {
  const y0 = 36;
  const sea = city.setting === "sea" || city.tiles.some((tile) => tile.waterKind === "sea");
  const endX = sea ? Math.max(8, coastX(city) - 1) : COLS - 1;
  city.buildings = (city.buildings || []).filter((building) => !building.mainRoad);
  const roads = [];
  for (let x = 0; x <= endX; x += 1) {
    const step = landAt(city.tiles, x, y0);
    if (!step) continue;
    const tile = tileAtMap(city.tiles, step.x, step.y);
    tile.bush = false;
    tile.empty = true;
    if (!city.buildings.some((building) => building.x === step.x && building.y === step.y)) {
      roads.push({
        id: `main-road-${step.x}-${step.y}`,
        type: "road",
        kind: "road",
        x: step.x,
        y: step.y,
        level: 0,
        residents: 0,
        mainRoad: true
      });
    }
  }
  city.buildings.push(...roads);
  city.mainRoad = roads.map((road) => [road.x, road.y]);
  return city;
}

export function startViewFor(city) {
  const roads = (city.buildings || []).filter((building) => building.mainRoad);
  const road = roads.find((building) => building.x >= 24) || roads[0] || { x: 32, y: 36 };
  if (city.setting === "sea") {
    const coast = coastX(city);
    const shoreRoad = [...roads].reverse().find((building) => building.x >= coast - 16) || road;
    return { camX: Math.max(0, coast - 14), camY: Math.max(0, shoreRoad.y - 5) };
  }
  if (city.setting === "river") {
    const river = city.tiles.find((tile) => tile.terrain === "water" && Math.abs(tile.y - 36) < 8);
    return { camX: Math.max(0, (river?.x || 34) - 8), camY: Math.max(0, (river?.y || 36) - 5) };
  }
  return { camX: Math.max(0, road.x - 2), camY: Math.max(0, road.y - 5) };
}

export function mainRoadReady(city) {
  const roads = (city.buildings || []).filter((building) => building.mainRoad);
  if (roads.length < 20) return false;
  const xs = roads.map((road) => road.x);
  const ys = roads.map((road) => road.y);
  const reachesEdge = Math.min(...xs) <= 1 || Math.max(...xs) >= COLS - 2;
  const nearMiddle = ys.every((y) => Math.abs(y - 36) <= 10);
  if (city.setting === "sea") {
    const coast = coastX(city);
    return reachesEdge && nearMiddle && Math.max(...xs) >= coast - 2;
  }
  return reachesEdge && nearMiddle && Math.max(...xs) >= COLS - 2;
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
    if (!mainRoadReady(city)) layMainRoad(city);
  }
  return state;
}
