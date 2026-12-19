import { FOUNDING_CITIES, WORLD_COLS, WORLD_ROWS, assignCityPicks, foundingCityById, rosterFromIds } from "./data.js";

export function worldRiverCenter(y) {
  return 128 + Math.round(Math.sin(y / 14) * 12);
}

export function worldTerrainAt(x, y) {
  if (x < 14 || y > WORLD_ROWS - 12) return "sea";
  const river = worldRiverCenter(y);
  if (Math.abs(x - river) <= 1 && y < WORLD_ROWS - 12) return "river";
  if (x > 236) return "desert";
  if ((x * 3 + y * 5) % 29 === 0) return "hill";
  if (Math.abs(x - river) <= 4) return "fertile";
  return "plain";
}

export function worldPassable(x, y) {
  if (x < 0 || y < 0 || x >= WORLD_COLS || y >= WORLD_ROWS) return false;
  const terrain = worldTerrainAt(x, y);
  return terrain !== "sea" && terrain !== "river";
}

function siteForSetting(setting, slot) {
  if (setting === "sea") return { x: 22, y: 28 + slot * 28 };
  if (setting === "river") return { x: worldRiverCenter(36 + slot * 26) + 6, y: 36 + slot * 26 };
  return { x: 258, y: 32 + slot * 30 };
}

export function createWorld(rosterIds, cityPicks = {}) {
  const roster = rosterFromIds(rosterIds);
  const picks = assignCityPicks(roster.map((player) => player.id), cityPicks);
  const taken = new Set(Object.values(picks));
  const sites = [];
  for (const player of roster) {
    const city = foundingCityById(picks[player.id]);
    sites.push({
      id: player.id,
      kind: "family",
      name: city.name,
      cityId: city.id,
      ownerId: player.id,
      setting: city.setting,
      x: city.worldX,
      y: city.worldY
    });
  }
  for (const city of FOUNDING_CITIES) {
    if (taken.has(city.id)) continue;
    sites.push({
      id: city.id,
      kind: "empire",
      name: city.name,
      setting: city.setting,
      x: city.worldX,
      y: city.worldY
    });
  }
  const routes = buildRoutes(sites);
  const parties = {};
  for (const site of sites.filter((s) => s.kind === "family")) {
    parties[site.ownerId] = { ownerId: site.ownerId, x: site.x, y: site.y };
  }
  return {
    cols: WORLD_COLS,
    rows: WORLD_ROWS,
    tiles: WORLD_COLS * WORLD_ROWS,
    sites,
    routes,
    parties,
    meetings: []
  };
}

function buildRoutes(sites) {
  const routes = [];
  const family = sites.filter((s) => s.kind === "family");
  for (let i = 0; i < family.length; i += 1) {
    const a = family[i];
    const b = family[(i + 1) % family.length];
    if (a.id === b.id) continue;
    routes.push(makeRoute(a, b, "attack"));
    routes.push(makeRoute(a, b, "trade"));
  }
  for (const site of family) {
    const empire = nearest(site, sites.filter((s) => s.kind === "empire"));
    if (!empire) continue;
    routes.push(makeRoute(site, empire, "trade"));
    routes.push(makeRoute(site, empire, "attack"));
  }
  const empire = sites.filter((s) => s.kind === "empire");
  for (let i = 0; i < empire.length - 1; i += 1) {
    routes.push(makeRoute(empire[i], empire[i + 1], "trade"));
  }
  return routes;
}

function nearest(site, others) {
  return others.slice().sort((a, b) => dist(site, a) - dist(site, b))[0] || null;
}

function dist(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function makeRoute(a, b, kind) {
  return {
    id: `${kind}-${a.id}-${b.id}`,
    kind,
    from: a.id,
    to: b.id,
    path: findPath(a, b)
  };
}

export function findPath(start, goal) {
  const key = (x, y) => `${x},${y}`;
  const queue = [[start.x, start.y]];
  const prev = new Map([[key(start.x, start.y), null]]);
  const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
  while (queue.length) {
    const [x, y] = queue.shift();
    if (x === goal.x && y === goal.y) break;
    for (const [dx, dy] of dirs) {
      const nx = x + dx;
      const ny = y + dy;
      const id = key(nx, ny);
      if (prev.has(id)) continue;
      if (!worldPassable(nx, ny) && !(nx === goal.x && ny === goal.y)) continue;
      prev.set(id, [x, y]);
      queue.push([nx, ny]);
    }
  }
  const path = [];
  let cursor = [goal.x, goal.y];
  if (!prev.has(key(goal.x, goal.y))) return [[start.x, start.y], [goal.x, goal.y]];
  while (cursor) {
    path.push(cursor);
    cursor = prev.get(key(cursor[0], cursor[1]));
  }
  return path.reverse();
}

export function siteById(world, id) {
  return world.sites.find((site) => site.id === id) || null;
}

export function routeBetween(world, fromId, toId, kind) {
  return (
    world.routes.find((route) => route.kind === kind && ((route.from === fromId && route.to === toId) || (route.from === toId && route.to === fromId))) ||
    null
  );
}

export function pathToward(world, fromId, toId) {
  const direct = routeBetween(world, fromId, toId, "attack") || routeBetween(world, fromId, toId, "trade");
  if (direct) {
    const path = direct.path.map((p) => [...p]);
    const start = siteById(world, fromId);
    if (start && (path[0][0] !== start.x || path[0][1] !== start.y)) path.reverse();
    return path;
  }
  const start = siteById(world, fromId);
  const goal = siteById(world, toId);
  if (!start || !goal) return [];
  return findPath(start, goal);
}

export function partiesNear(world, x, y, exceptId) {
  return Object.values(world.parties || {}).filter((party) => party.ownerId !== exceptId && Math.abs(party.x - x) + Math.abs(party.y - y) <= 1);
}

export function restoreWorld(state) {
  if (!state.world || state.world.tiles !== WORLD_COLS * WORLD_ROWS || !state.world.parties) {
    state.world = createWorld(state.rosterIds || [], state.cityPicks || {});
  }
  return state;
}
