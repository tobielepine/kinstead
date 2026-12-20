import {
  ACTIONS_PER_TURN,
  BUILDINGS,
  CHALLENGE_TEMPLATES,
  COLS,
  GODS,
  HOUSE_LEVELS,
  LABOR_CATS,
  DEFAULT_PLAYER_IDS,
  FARM_TYPES,
  FOUNDING_CITIES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  PLAYERS,
  ROWS,
  assignCityPicks,
  foundingCityById,
  makeNamedRoster,
  playerById,
  rosterFromIds,
  rosterFromState,
  SITES,
  TAX_RATES,
  TECHS,
  terrainAt,
  TRIVIA,
  WAGE_RATES,
  MARCH_STEP,
  TRADE_GOODS
} from "./data.js";
import { defaultSensors } from "./save.js";
import { createMap, layMainRoad } from "./map.js";
import { createWorld, partiesNear, pathToward, restoreWorld, siteById } from "./world.js";
import {
  adjacentToRoad,
  assignLabor,
  averageGods,
  buildingAt,
  cityRatings,
  getTile,
  inBounds,
  neighbors,
  recordHistory,
  recountCity,
  tickCity,
  recordFlow
} from "./sim.js";

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function rosterOf(state) {
  return rosterFromState(state);
}

function playerDef(state, id) {
  return rosterOf(state).find((player) => player.id === id) || playerById(id);
}

function toolLevelOf(state, ownerId = currentPlayerDef(state)?.id) {
  return state.players?.[ownerId]?.toolLevel || 0;
}

function currentHasRole(state, role, minLevel = 1) {
  const player = currentPlayerDef(state);
  return player?.role === role && toolLevelOf(state, player.id) >= minLevel;
}

function techById(id) {
  return TECHS.find((t) => t.id === id);
}

function siteAt(x, y) {
  return SITES.find((s) => s.x === x && s.y === y) || null;
}

function currentPlayerDef(state) {
  const roster = rosterOf(state);
  if (state?.localPlayerId) {
    return roster.find((player) => player.id === state.localPlayerId) || roster[0];
  }
  return roster[state.turnIndex];
}

function cityOf(state, ownerId = currentPlayerDef(state).id) {
  return state.cities[ownerId];
}

function log(state, text) {
  state.log.unshift({ season: state.season, text });
  state.log = state.log.slice(0, 60);
}

function bump(state, city) {
  state.revision += 1;
  if (city) city.revision += 1;
}

function canAfford(city, cost) {
  return Object.entries(cost).every(([key, need]) => (city.resources[key] || 0) >= (need || 0));
}

function pay(city, cost) {
  for (const [key, need] of Object.entries(cost)) city.resources[key] = (city.resources[key] || 0) - (need || 0);
}

export function buildingCost(state, type) {
  const def = BUILDINGS[type];
  const cost = { coins: 0, timber: 0, ...(def.cost || {}) };
  if (currentHasRole(state, "Builder", 2)) {
    cost.coins = Math.max(0, (cost.coins || 0) - 2);
  }
  return cost;
}

function unlocked(city, type) {
  const def = BUILDINGS[type];
  if (!def) return false;
  return !def.unlockTech || city.techs.includes(def.unlockTech);
}

export { createMap };

function emptyResources() {
  return {
    wheat: 12,
    vegetables: 0,
    olives: 4,
    food: 16,
    clay: 0,
    sand: 0,
    timber: 10,
    iron: 0,
    gold: 0,
    marble: 2,
    pottery: 2,
    glass: 0,
    furniture: 0,
    oil: 0,
    weapons: 0,
    armor: 0,
    grapes: 0,
    wine: 0,
    jewelry: 0,
    art: 0,
    ironware: 0,
    amber: 0,
    silk: 0,
    spice: 0,
    incense: 0,
    perfume: 0,
    meat: 0,
    wool: 0,
    clothing: 0,
    salt: 0,
    honey: 0,
    furs: 0,
    ivory: 0,
    papyrus: 0,
    cosmetics: 0,
    horses: 0,
    ships: 0,
    coins: 2500
  };
}

export function createCity(player, founding) {
  const setting = founding.setting || "river";
  const laborPriority = {};
  LABOR_CATS.forEach((cat, i) => {
    laborPriority[cat.id] = LABOR_CATS.length - i;
  });
  const gods = {};
  for (const god of GODS) gods[god.id] = 50;
  const city = {
    ownerId: player.id,
    cityId: founding.id,
    name: founding.name,
    setting,
    climate: founding.climate || "temperate",
    region: founding.region || "",
    revision: 1,
    tiles: createMap(setting, founding.climate || "temperate", founding.id),
    favor: 50,
    security: 20,
    culture: 0,
    prosperity: 0,
    buildings: [],
    resources: emptyResources(),
    population: 0,
    housing: 0,
    health: 6,
    sanitation: 4,
    crime: 0,
    risk: 0,
    unrest: 0,
    sentiment: 50,
    luxury: 12,
    poverty: 28,
    history: [],
    godMood: 50,
    gods,
    taxRate: "normal",
    wageRate: "normal",
    laborPriority,
    laborAssigned: {},
    laborNeeded: {},
    actors: 0,
    gladiators: 0,
    techs: [],
    discoveredSites: [],
    usedTrivia: [],
    offeredThisTurn: false,
    tradedThisTurn: false,
    foughtThisTurn: false,
    raidedThisTurn: false,
    partyThisTurn: false,
    festivalThisTurn: false,
    unpaidWages: false,
    challenge: null,
    challengeHistory: [],
    lastChallengeResult: null,
    seasonsSinceChallenge: 0,
    sealUsedOnChallenge: false,
    tributeTo: null,
    winsAgainst: {},
    conqueredBy: null,
    nextTempleGod: "jupiter"
  };
  layMainRoad(city);
  return city;
}

export function createNewGame(selected = DEFAULT_PLAYER_IDS, cityPicks = {}, options = {}) {
  const named = Array.isArray(selected) && selected.some((item) => item && typeof item === "object");
  const roster = named
    ? makeNamedRoster(selected)
    : rosterFromIds([...new Set(selected)].filter((id) => playerById(id)).slice(0, MAX_PLAYERS));
  const rosterIds = roster.map((player) => player.id);
  if (rosterIds.length < MIN_PLAYERS) {
    throw new Error("A family game needs at least 2 players.");
  }
  const picks = assignCityPicks(rosterIds, cityPicks);
  const players = {};
  const cities = {};
  const world = createWorld(rosterIds, picks, roster);
  for (const p of roster) {
    const founding = foundingCityById(picks[p.id]);
    players[p.id] = { id: p.id, toolLevel: 1, builds: 0, discoveries: 0, contestsWon: 0, triviaRight: 0 };
    cities[p.id] = createCity(p, founding);
    recordHistory({ season: 1 }, cities[p.id]);
  }
  const familyId =
    globalThis.crypto?.randomUUID?.() || `family-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return {
    familyId,
    roster,
    rosterIds,
    cityPicks: picks,
    sandbox: Boolean(options.sandbox),
    revision: 1,
    season: 1,
    year: 127,
    turnIndex: 0,
    actionsLeft: ACTIONS_PER_TURN,
    players,
    cities,
    world,
    empire: FOUNDING_CITIES.filter((city) => !Object.values(picks).includes(city.id)).map((city) => ({
      id: city.id,
      name: city.name,
      setting: city.setting,
      climate: city.climate,
      blurb: city.blurb,
      coins: city.coins,
      stock: { ...city.stock },
      buyPrice: { ...city.buyPrice },
      sellPrice: { ...city.sellPrice },
      relation: 50
    })),
    pendingTrivia: null,
    triviaRetried: false,
    localPlayerId: options.localPlayerId || null,
    wifi: options.wifi || null,
    sensors: defaultSensors(),
    log: [
      {
        season: 1,
        text: `${rosterIds.length} family cities were founded. Clear bush, then lay roads, raise lots, and let houses evolve.`
      }
    ]
  };
}

export function createLocalGame(player, cityId, options = {}) {
  const local = { id: player.id || "p1", name: player.name, human: true };
  const opponents = Math.max(1, Math.min(MAX_PLAYERS - 1, options.opponents ?? 3));
  const roster = [local];
  const picks = { [local.id]: cityId };
  const used = new Set([cityId]);
  for (let i = 0; i < opponents; i += 1) {
    const id = `cpu${i + 1}`;
    const city = FOUNDING_CITIES.find((entry) => !used.has(entry.id));
    used.add(city.id);
    roster.push({ id, name: `Game ${city.name}`, computer: true });
    picks[id] = city.id;
  }
  return createNewGame(roster, picks, { ...options, localPlayerId: local.id });
}

function openTile(city, wantFertile = false) {
  return city.tiles.find((tile) => {
    if (tile.terrain === "water" || tile.terrain === "hill") return false;
    if (wantFertile && tile.terrain !== "fertile") return false;
    if (city.buildings.some((building) => building.x === tile.x && building.y === tile.y)) return false;
    return true;
  });
}

export function playComputerCities(state) {
  let next = clone(state);
  const localId = next.localPlayerId;
  for (const player of rosterOf(next)) {
    if (!player.computer) continue;
    next.localPlayerId = player.id;
    next.turnIndex = next.rosterIds.indexOf(player.id);
    next.actionsLeft = ACTIONS_PER_TURN;
    let city = next.cities[player.id];
    const bush = city.tiles.find((tile) => tile.bush && tile.terrain !== "water" && tile.terrain !== "hill");
    if (bush) next = clearLand(next, bush.x, bush.y).state || next;
    city = next.cities[player.id];
    const roadSpot = openTile(city);
    if (roadSpot) next = placeBuilding(next, "road", roadSpot.x, roadSpot.y).state || next;
    city = next.cities[player.id];
    const houseSpot = openTile(city);
    if (houseSpot && next.actionsLeft > 0) {
      if (city.tiles[houseSpot.y * COLS + houseSpot.x].bush) {
        next = clearLand(next, houseSpot.x, houseSpot.y).state || next;
      }
      next = placeBuilding(next, "housing", houseSpot.x, houseSpot.y).state || next;
    }
  }
  next.localPlayerId = localId;
  next.turnIndex = Math.max(0, next.rosterIds.indexOf(localId));
  next.actionsLeft = ACTIONS_PER_TURN;
  return next;
}

export function adoptWifiPlayer(state, remote) {
  const next = clone(state);
  const slot = rosterOf(next).find((player) => player.computer);
  if (!slot || !remote?.name) return state;
  const name = remote.name;
  slot.name = name;
  slot.computer = false;
  slot.human = true;
  slot.cityName = remote.cityName || foundingCityById(remote.cityId)?.name || slot.cityName;
  const founding = foundingCityById(remote.cityId) || foundingCityById(next.cityPicks?.[slot.id]);
  if (founding) {
    next.cityPicks[slot.id] = founding.id;
    next.cities[slot.id] = createCity({ id: slot.id, name }, founding);
    const site = (next.world?.sites || []).find((entry) => entry.ownerId === slot.id);
    if (site) {
      site.name = founding.name;
      site.cityId = founding.id;
      site.setting = founding.setting;
      site.x = founding.worldX;
      site.y = founding.worldY;
    }
    const party = next.world?.parties?.[slot.id];
    if (party && site) {
      party.x = site.x;
      party.y = site.y;
    }
  }
  next.wifi = { ...(next.wifi || {}), peers: [...((next.wifi && next.wifi.peers) || []), { id: slot.id, name }] };
  log(next, `${name} joined on the same private Wi-Fi.`);
  bump(next, cityOf(next));
  return next;
}

export function applyPlayerAction(state, playerId, action) {
  const next = clone(state);
  const hostId = next.localPlayerId;
  next.localPlayerId = playerId;
  let result;
  if (action?.kind === "clear") result = clearLand(next, action.x, action.y);
  else if (action?.kind === "build") result = placeBuilding(next, action.buildType, action.x, action.y);
  else if (action?.kind === "end") result = endTurn(next);
  else return { ok: false, reason: "Unknown action.", state };
  if (result.state) result.state.localPlayerId = hostId;
  return result;
}

export function clearLand(state, x, y) {
  const next = clone(state);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (next.pendingTrivia) return { ok: false, reason: "Finish the question first.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (!inBounds(x, y)) return { ok: false, reason: "That spot is off the map.", state };
  const tile = getTile(city, x, y);
  if (!tile.bush) return { ok: false, reason: "This land is already clear.", state };
  if (tile.siteId && !tile.explored) return { ok: false, reason: "Explore this ruin first.", state };
  tile.bush = false;
  tile.empty = false;
  next.actionsLeft -= 1;
  log(next, `${player.name} cleared bush in ${city.name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function inspectTile(state, x, y) {
  const city = cityOf(state);
  const tile = getTile(city, x, y);
  return {
    tile,
    building: buildingAt(city, x, y),
    site: tile.siteId ? SITES.find((s) => s.id === tile.siteId) : null
  };
}

export function availableBuildings(state) {
  const city = cityOf(state);
  return Object.values(BUILDINGS).map((def) => {
    const locked = !unlocked(city, def.id);
    const cost = buildingCost(state, def.id);
    return { ...def, locked, cost, affordable: !locked && canAfford(city, cost) };
  });
}

export function contestStrength(state, ownerId) {
  const city = state.cities[ownerId];
  const player = state.players[ownerId];
  let strength = 1 + Math.floor((city.resources.weapons || 0) / 2) + Math.floor(city.population / 8);
  if (city.buildings.some((b) => b.type === "barracks")) strength += 3;
  if (city.buildings.some((b) => b.type === "fort" || b.type === "lightfort" || b.type === "heavyfort" || b.type === "missilefort")) strength += 4;
  if (city.buildings.some((b) => b.type === "cavalryfort") && (city.resources.horses || 0) >= 2) strength += 3;
  if (city.buildings.some((b) => b.type === "messhall")) strength += 1;
  if (city.buildings.some((b) => b.type === "drillyard")) strength += 2;
  if ((city.resources.horses || 0) >= 2) strength += 1;
  if ((city.resources.ships || 0) >= 1) strength += 1;
  if ((city.resources.ironware || 0) >= 2) strength += 1;
  if (city.gods.mars >= 70) strength += 1;
  if (rosterOf(state).find((entry) => entry.id === ownerId)?.role === "Explorer") strength += player.toolLevel;
  if (city.health < 4) strength -= 1;
  if ((city.crime || 0) >= 5) strength -= 1;
  return Math.max(1, strength);
}

export function placeBuilding(state, type, x, y) {
  const next = clone(state);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (next.pendingTrivia) return { ok: false, reason: "Finish the question first.", state };
  if (type !== "road" && next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (!BUILDINGS[type]) return { ok: false, reason: "Unknown building.", state };
  if (!unlocked(city, type)) return { ok: false, reason: "Your city has not discovered that yet.", state };
  if (!inBounds(x, y)) return { ok: false, reason: "That spot is off the map.", state };
  const tile = getTile(city, x, y);
  if (tile.terrain === "water" || tile.terrain === "hill") return { ok: false, reason: "Build on grass or fertile land.", state };
  if (tile.siteId && !tile.explored) return { ok: false, reason: "Explore this ruin first.", state };
  if (tile.bush && type !== "road") return { ok: false, reason: "Clear the bush before building here.", state };
  if (FARM_TYPES.includes(type) && tile.terrain !== "fertile") return { ok: false, reason: "Farms and vineyards need fertile land.", state };
  if (BUILDINGS[type].shore && !neighbors(x, y).some(([nx, ny]) => getTile(city, nx, ny).terrain === "water")) {
    return { ok: false, reason: "Docks, wharfs, and navy yards must sit beside water.", state };
  }
  if (type === "plaza") {
    const under = buildingAt(city, x, y);
    if (!under || under.type !== "road") return { ok: false, reason: "A plaza must sit on a road.", state };
  } else if (buildingAt(city, x, y)) {
    return { ok: false, reason: "Something already stands here.", state };
  }
  if (type === "temple" && (city.resources.marble || 0) < 1) return { ok: false, reason: "A temple needs 1 marble.", state };
  const cost = buildingCost(next, type);
  if (!canAfford(city, cost)) return { ok: false, reason: "Not enough stores for that building.", state };
  pay(city, cost);
  if (type === "temple") city.resources.marble -= 1;
  if (type === "plaza") {
    const road = buildingAt(city, x, y);
    road.type = "plaza";
    tile.plaza = true;
    next.actionsLeft -= 1;
    next.players[player.id].builds += 1;
    log(next, `${player.name} laid a plaza in ${city.name}.`);
    bump(next, city);
    return { ok: true, state: next };
  }
  const housing = Boolean(BUILDINGS[type].housing);
  const building = { id: `b-${type}-${x}-${y}`, type: housing ? "housing" : type, kind: type, x, y, level: BUILDINGS[type].startLevel || 0, residents: 0 };
  if (type === "temple" || type === "shrine") {
    building.god = city.nextTempleGod;
    const order = GODS.map((g) => g.id);
    city.nextTempleGod = order[(order.indexOf(city.nextTempleGod) + 1) % order.length];
  }
  city.buildings.push(building);
  tile.bush = false;
  if (type !== "road") next.actionsLeft -= 1;
  next.players[player.id].builds += 1;
  if (housing) {
    recountCity(city);
    if (city.population < 6) building.residents = 2;
  }
  recountCity(city);
  assignLabor(city);
  const godNote = type === "temple" ? ` to ${GODS.find((g) => g.id === building.god).name}` : "";
  log(next, `${player.name} built a ${BUILDINGS[type].name.toLowerCase()}${godNote} in ${city.name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function evolveHouseNow(state, x, y) {
  const next = clone(state);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (!currentHasRole(next, "Builder", 3)) {
    return { ok: false, reason: `${player.name} needs the hand crane to hurry a house.`, state };
  }
  const house = buildingAt(city, x, y);
  if (!house || house.type !== "housing") return { ok: false, reason: "Choose a house.", state };
  if ((house.level || 0) >= HOUSE_LEVELS.length - 1) return { ok: false, reason: "This house is already a grand mansion.", state };
  house.level = (house.level || 0) + 1;
  recountCity(city);
  next.actionsLeft -= 1;
  log(next, `${player.name} hurried a house in ${city.name} to ${HOUSE_LEVELS[house.level].name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function moveBuilding(state, fromX, fromY, toX, toY) {
  const next = clone(state);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (!currentHasRole(next, "Explorer", 3)) {
    return { ok: false, reason: `${player.name} needs the survey kit to move a building.`, state };
  }
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const building = buildingAt(city, fromX, fromY);
  if (!building) return { ok: false, reason: "Choose a building to move.", state };
  if (!inBounds(toX, toY)) return { ok: false, reason: "That spot is off the map.", state };
  const dest = getTile(city, toX, toY);
  if (dest.terrain === "water" || dest.terrain === "hill") return { ok: false, reason: "Move onto open land.", state };
  if (buildingAt(city, toX, toY)) return { ok: false, reason: "That tile is occupied.", state };
  building.x = toX;
  building.y = toY;
  next.actionsLeft -= 1;
  log(next, `${player.name} moved a ${BUILDINGS[building.type].name.toLowerCase()} in ${city.name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

function pickTrivia(city) {
  const unused = TRIVIA.filter((t) => !city.usedTrivia.includes(t.id));
  const pool = unused.length ? unused : TRIVIA;
  return pool[Math.floor(Math.random() * pool.length)];
}

function presentTrivia(state, city, trivia, meta) {
  const school = city.buildings.some((b) => b.type === "school" || b.type === "library");
  let hideIndex = null;
  if (currentHasRole(state, "Scholar", 2) || school) {
    const wrong = trivia.answers.map((_, i) => i).filter((i) => i !== trivia.correct);
    hideIndex = wrong[Math.floor(Math.random() * wrong.length)];
  }
  const spyglass = currentHasRole(state, "Explorer", 2);
  return {
    triviaId: trivia.id,
    question: trivia.q,
    answers: trivia.answers,
    hideIndex,
    hint: spyglass || school ? trivia.hint : null,
    siteHint: meta.siteHint || null,
    ...meta
  };
}

export function startExplore(state, x, y) {
  const next = clone(state);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const tile = getTile(city, x, y);
  if (!tile?.siteId) return { ok: false, reason: "There is no ruin here.", state };
  if (tile.explored) return { ok: false, reason: "This ruin is already explored.", state };
  const site = SITES.find((s) => s.id === tile.siteId);
  if (city.techs.includes(site.techId)) {
    tile.explored = true;
    city.discoveredSites.push(site.id);
    next.actionsLeft -= 1;
    bump(next, city);
    return { ok: true, state: next };
  }
  next.pendingTrivia = presentTrivia(next, city, pickTrivia(city), {
    source: "explore",
    siteId: site.id,
    x,
    y,
    techId: site.techId,
    siteHint: currentHasRole(next, "Explorer", 2) ? site.hint : null
  });
  next.triviaRetried = false;
  bump(next, city);
  return { ok: true, state: next };
}

export function startStudy(state) {
  const next = clone(state);
  const city = cityOf(next);
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (next.pendingTrivia) return { ok: false, reason: "Finish the current question first.", state };
  const remaining = TECHS.filter((t) => !city.techs.includes(t.id));
  if (!remaining.length) return { ok: false, reason: "This city already knows every technology here.", state };
  next.pendingTrivia = presentTrivia(next, city, pickTrivia(city), { source: "study", techId: remaining[0].id });
  next.triviaRetried = false;
  bump(next, city);
  return { ok: true, state: next };
}

export function answerTrivia(state, choiceIndex) {
  const next = clone(state);
  const pending = next.pendingTrivia;
  if (!pending) return { ok: false, reason: "No question is open.", state };
  const trivia = TRIVIA.find((t) => t.id === pending.triviaId);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (choiceIndex !== trivia.correct) {
    const canRetry = currentHasRole(next, "Scholar", 3) && !next.triviaRetried;
    if (canRetry) {
      next.triviaRetried = true;
      bump(next, city);
      return { ok: true, retry: true, state: next, message: "Not quite. The library key lets you try once more." };
    }
    next.pendingTrivia = null;
    next.actionsLeft = Math.max(0, next.actionsLeft - 1);
    city.usedTrivia.push(trivia.id);
    bump(next, city);
    return { ok: true, correct: false, state: next, message: "Not this time. You can try again later." };
  }
  city.usedTrivia.push(trivia.id);
  next.players[player.id].triviaRight += 1;
  next.players[player.id].discoveries += 1;
  next.actionsLeft = Math.max(0, next.actionsLeft - 1);
  if (!city.techs.includes(pending.techId)) city.techs.push(pending.techId);
  if (pending.siteId) {
    getTile(city, pending.x, pending.y).explored = true;
    if (!city.discoveredSites.includes(pending.siteId)) city.discoveredSites.push(pending.siteId);
  }
  const tech = techById(pending.techId);
  next.pendingTrivia = null;
  log(next, `${player.name} discovered ${tech.name} for ${city.name}. ${tech.unlocks}.`);
  bump(next, city);
  return { ok: true, correct: true, state: next, message: `Discovery! ${city.name} learned ${tech.name}. ${tech.unlocks}.` };
}

export function cancelTrivia(state) {
  const next = clone(state);
  next.pendingTrivia = null;
  bump(next, cityOf(next));
  return { ok: true, state: next };
}

export function upgradeTool(state) {
  const next = clone(state);
  const def = currentPlayerDef(next);
  const ps = next.players[def.id];
  const city = cityOf(next);
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (ps.toolLevel >= 3) return { ok: false, reason: "This tool is already at its best.", state };
  const nextTool = def.tools[ps.toolLevel];
  if ((city.resources.weapons || 0) < nextTool.cost && (city.resources.coins || 0) < nextTool.cost * 4) {
    return { ok: false, reason: `Need ${nextTool.cost} weapons or ${nextTool.cost * 4} coins.`, state };
  }
  if ((city.resources.weapons || 0) >= nextTool.cost) city.resources.weapons -= nextTool.cost;
  else city.resources.coins -= nextTool.cost * 4;
  ps.toolLevel += 1;
  next.actionsLeft -= 1;
  log(next, `${def.name} upgraded to ${nextTool.name}. ${nextTool.effect}`);
  bump(next, city);
  return { ok: true, state: next };
}

export function setTaxRate(state, rate) {
  const next = clone(state);
  if (!TAX_RATES[rate]) return { ok: false, reason: "Unknown tax rate.", state };
  cityOf(next).taxRate = rate;
  bump(next, cityOf(next));
  return { ok: true, state: next };
}

export function setWageRate(state, rate) {
  const next = clone(state);
  if (!WAGE_RATES[rate]) return { ok: false, reason: "Unknown wage rate.", state };
  cityOf(next).wageRate = rate;
  bump(next, cityOf(next));
  return { ok: true, state: next };
}

export function bumpLabor(state, cat, dir) {
  const next = clone(state);
  const city = cityOf(next);
  if (!LABOR_CATS.some((c) => c.id === cat)) return { ok: false, reason: "Unknown labor group.", state };
  city.laborPriority[cat] = Math.max(1, Math.min(9, (city.laborPriority[cat] || 1) + dir));
  assignLabor(city);
  bump(next, city);
  return { ok: true, state: next };
}

export function offerToGods(state, godId) {
  const next = clone(state);
  const city = cityOf(next);
  if (city.offeredThisTurn) return { ok: false, reason: "The gods already received an offering this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (!city.buildings.some((b) => b.type === "temple")) return { ok: false, reason: "Build a temple first.", state };
  if ((city.resources.wheat || 0) < 3) return { ok: false, reason: "Need 3 wheat for an offering.", state };
  const god = GODS.find((g) => g.id === godId) || GODS[0];
  city.resources.wheat -= 3;
  city.gods[god.id] = Math.min(100, city.gods[god.id] + 12);
  city.offeredThisTurn = true;
  next.actionsLeft -= 1;
  log(next, `${city.name} offered wheat to ${god.name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function holdParty(state) {
  const next = clone(state);
  const city = cityOf(next);
  if (city.partyThisTurn) return { ok: false, reason: "The city already held a party this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if ((city.resources.wheat || 0) < 3) return { ok: false, reason: "Need 3 wheat for a party.", state };
  city.resources.wheat -= 3;
  city.partyThisTurn = true;
  city.unrest = Math.max(0, city.unrest - 1);
  next.actionsLeft -= 1;
  log(next, `${city.name} held a street party.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function holdFestival(state, godId) {
  const next = clone(state);
  const city = cityOf(next);
  if (city.festivalThisTurn) return { ok: false, reason: "The city already held a festival this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (!city.buildings.some((b) => b.type === "temple" || b.type === "theater" || b.type === "forum")) {
    return { ok: false, reason: "Build a temple, theater, or forum before a festival.", state };
  }
  if ((city.resources.coins || 0) < 12) return { ok: false, reason: "Need 12 coins for a festival.", state };
  const god = GODS.find((g) => g.id === godId) || GODS.find((g) => g.id === "bacchus");
  city.resources.coins -= 12;
  city.festivalThisTurn = true;
  city.gods[god.id] = Math.min(100, city.gods[god.id] + 18);
  city.crime = Math.max(0, (city.crime || 0) - 2);
  next.actionsLeft -= 1;
  log(next, `${city.name} held a festival for ${god.name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

function empireById(state, id) {
  return (state.empire || []).find((city) => city.id === id) || null;
}

export function tradeRoute(city) {
  if (city.setting === "inland") return "camel";
  if (city.setting === "sea") return "sea";
  return "river";
}

function empireTradeReady(city) {
  const route = tradeRoute(city);
  if (route === "camel") {
    return city.buildings.some((b) => b.type === "caravan")
      ? null
      : "Inland cities trade by camel. Build a camel yard.";
  }
  if (route === "sea") {
    return city.buildings.some((b) => b.type === "dock")
      ? null
      : "Sea cities trade by ship. Build a dock beside the water.";
  }
  return city.buildings.some((b) => b.type === "dock" || b.type === "wharf")
    ? null
    : "River cities trade by boat. Build a dock or wharf beside the river.";
}

export function empireSell(state, empireId, good, amount = 2) {
  const next = clone(state);
  const city = cityOf(next);
  const partner = empireById(next, empireId);
  if (!partner) return { ok: false, reason: "Unknown empire city.", state };
  const blocked = empireTradeReady(city);
  if (blocked) return { ok: false, reason: blocked, state };
  if (city.tradedThisTurn) return { ok: false, reason: "The city already traded this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const price = partner.buyPrice[good];
  if (!price) return { ok: false, reason: `${partner.name} is not buying ${good}.`, state };
  if ((city.resources[good] || 0) < amount) return { ok: false, reason: `Need ${amount} ${good} to sell.`, state };
  const pay = price * amount;
  if (partner.coins < pay) return { ok: false, reason: `${partner.name} cannot pay that much right now.`, state };
  city.resources[good] -= amount;
  city.resources.coins += pay;
  recordFlow(city, good, "exported", amount);
  if (good === "pottery") city.potteryExported = (city.potteryExported || 0) + amount;
  partner.stock[good] = (partner.stock[good] || 0) + amount;
  partner.coins -= pay;
  city.tradedThisTurn = true;
  next.actionsLeft -= 1;
  log(next, `${city.name} sold ${amount} ${good} to ${partner.name} for ${pay} coins.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function empireBuy(state, empireId, good, amount = 2) {
  const next = clone(state);
  const city = cityOf(next);
  const partner = empireById(next, empireId);
  if (!partner) return { ok: false, reason: "Unknown empire city.", state };
  const blocked = empireTradeReady(city);
  if (blocked) return { ok: false, reason: blocked, state };
  if (city.tradedThisTurn) return { ok: false, reason: "The city already traded this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const price = partner.sellPrice[good];
  if (!price) return { ok: false, reason: `${partner.name} is not selling ${good}.`, state };
  if ((partner.stock[good] || 0) < amount) return { ok: false, reason: `${partner.name} does not have ${amount} ${good}.`, state };
  const cost = price * amount;
  if ((city.resources.coins || 0) < cost) return { ok: false, reason: `Need ${cost} coins.`, state };
  city.resources.coins -= cost;
  city.resources[good] = (city.resources[good] || 0) + amount;
  recordFlow(city, good, "imported", amount);
  if (good === "clay") city.clayImported = (city.clayImported || 0) + amount;
  partner.stock[good] -= amount;
  partner.coins += cost;
  city.tradedThisTurn = true;
  next.actionsLeft -= 1;
  log(next, `${city.name} bought ${amount} ${good} from ${partner.name} for ${cost} coins.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function tickEmpire(state) {
  for (const city of state.empire || []) {
    city.stock.wheat = Math.min(40, (city.stock.wheat || 0) + 3);
    city.stock.timber = Math.min(30, (city.stock.timber || 0) + 2);
    city.stock.clay = Math.min(24, (city.stock.clay || 0) + 1);
    city.stock.iron = Math.min(16, (city.stock.iron || 0) + 1);
    if ((city.stock.pottery || 0) > 2) city.stock.pottery -= 1;
    if ((city.stock.furniture || 0) > 1) city.stock.furniture -= 1;
    city.coins = Math.min(140, city.coins + 6);
  }
}

export function sellGoods(state) {
  const next = clone(state);
  const city = cityOf(next);
  if (!city.buildings.some((b) => b.type === "market" || b.type === "warehouse")) {
    return { ok: false, reason: "Build a market or warehouse to sell goods.", state };
  }
  if (city.tradedThisTurn) return { ok: false, reason: "The city already traded this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const price = city.gods.mercury >= 70 ? 5 : 3;
  if ((city.resources.pottery || 0) >= 2) {
    city.resources.pottery -= 2;
    city.potteryExported = (city.potteryExported || 0) + 2;
    recordFlow(city, "pottery", "exported", 2);
    city.resources.coins += price;
    log(next, `${city.name} sold 2 pottery for ${price} coins.`);
  } else if ((city.resources.furniture || 0) >= 1) {
    city.resources.furniture -= 1;
    city.resources.coins += price + 1;
    log(next, `${city.name} sold furniture.`);
  } else {
    return { ok: false, reason: "Need pottery or furniture to sell.", state };
  }
  city.tradedThisTurn = true;
  next.actionsLeft -= 1;
  bump(next, city);
  return { ok: true, state: next };
}

export function buyFood(state) {
  const next = clone(state);
  const city = cityOf(next);
  if (!city.buildings.some((b) => b.type === "market")) return { ok: false, reason: "Build a market to buy food.", state };
  if (city.tradedThisTurn) return { ok: false, reason: "The city already traded this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if ((city.resources.coins || 0) < 6) return { ok: false, reason: "Need 6 coins to buy food.", state };
  city.resources.coins -= 6;
  city.resources.wheat += 6;
  city.resources.food = city.resources.wheat + city.resources.olives;
  city.tradedThisTurn = true;
  next.actionsLeft -= 1;
  log(next, `${city.name} bought 6 wheat.`);
  bump(next, city);
  return { ok: true, state: next };
}

function tradeFee(state) {
  return currentHasRole(state, "Steward", 2) ? 0 : 1;
}

export function familyTrade(state, targetId, give, take) {
  const next = clone(state);
  const from = cityOf(next);
  const to = next.cities[targetId];
  if (!to || targetId === from.ownerId) return { ok: false, reason: "Choose another family city.", state };
  if (!TRADE_GOODS.includes(give) || !TRADE_GOODS.includes(take)) return { ok: false, reason: "Trade raw materials or finished goods.", state };
  if (!from.buildings.some((b) => b.type === "market") || !to.buildings.some((b) => b.type === "market")) {
    return { ok: false, reason: "Both cities need a market to trade.", state };
  }
  if (from.tradedThisTurn) return { ok: false, reason: "Your city already traded this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const fee = tradeFee(next);
  if ((from.resources[give] || 0) < 2) return { ok: false, reason: `Need 2 ${give} to offer.`, state };
  if ((to.resources[take] || 0) < 2) return { ok: false, reason: `${to.name} does not have 2 ${take}.`, state };
  if ((from.resources.coins || 0) < fee) return { ok: false, reason: "Need 1 coin for the family trade fee.", state };
  from.resources[give] -= 2;
  to.resources[give] = (to.resources[give] || 0) + 2;
  to.resources[take] -= 2;
  from.resources[take] = (from.resources[take] || 0) + 2;
  recordFlow(from, give, "exported", 2);
  recordFlow(from, take, "imported", 2);
  recordFlow(to, take, "exported", 2);
  recordFlow(to, give, "imported", 2);
  if (give === "pottery") from.potteryExported = (from.potteryExported || 0) + 2;
  if (take === "clay") from.clayImported = (from.clayImported || 0) + 2;
  if (give === "clay") to.clayImported = (to.clayImported || 0) + 2;
  if (take === "pottery") to.potteryExported = (to.potteryExported || 0) + 2;
  from.resources.coins -= fee;
  from.tradedThisTurn = true;
  next.actionsLeft -= 1;
  log(next, `${from.name} traded 2 ${give} to ${to.name} for 2 ${take}.`);
  bump(next, from);
  bump(next, to);
  return { ok: true, state: next };
}

export function sendGift(state, empireId) {
  const next = clone(state);
  const city = cityOf(next);
  const partner = empireById(next, empireId);
  if (!partner) return { ok: false, reason: "Unknown province city.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if ((city.resources.coins || 0) < 8) return { ok: false, reason: "Need 8 coins for a provincial gift.", state };
  city.resources.coins -= 8;
  partner.relation = Math.min(100, (partner.relation || 50) + 8);
  next.actionsLeft -= 1;
  log(next, `${city.name} sent a gift to ${partner.name}. Relations are now ${partner.relation}.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function offerAlliance(state, empireId) {
  const next = clone(state);
  const city = cityOf(next);
  const partner = empireById(next, empireId);
  if (!partner) return { ok: false, reason: "Unknown province city.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if ((partner.relation || 50) < 55) return { ok: false, reason: `${partner.name} wants better relations before an alliance.`, state };
  partner.relation = Math.min(100, (partner.relation || 50) + 6);
  partner.allied = true;
  next.actionsLeft -= 1;
  log(next, `${city.name} made an alliance with ${partner.name}.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function navyPatrol(state) {
  const next = clone(state);
  const city = cityOf(next);
  if (tradeRoute(city) === "camel") return { ok: false, reason: "Inland cities have no navy water.", state };
  if ((city.resources.ships || 0) < 1) return { ok: false, reason: "Build ships at a navy yard before a patrol.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  city.resources.coins += 3;
  city.crime = Math.max(0, (city.crime || 0) - 1);
  next.actionsLeft -= 1;
  log(next, `${city.name} sent the navy on patrol and collected 3 coins.`);
  bump(next, city);
  return { ok: true, state: next };
}

export function sendAid(state, targetId, kind) {
  const next = clone(state);
  const from = cityOf(next);
  const to = next.cities[targetId];
  if (!to || targetId === from.ownerId) return { ok: false, reason: "Choose another family city.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if ((from.resources[kind] || 0) < 2) return { ok: false, reason: `Need 2 ${kind} to send.`, state };
  from.resources[kind] -= 2;
  to.resources[kind] = (to.resources[kind] || 0) + 2;
  next.actionsLeft -= 1;
  log(next, `${from.name} sent 2 ${kind} to ${to.name}.`);
  bump(next, from);
  bump(next, to);
  return { ok: true, state: next };
}

export function movePeople(state, targetId) {
  const next = clone(state);
  const from = cityOf(next);
  const to = next.cities[targetId];
  if (!to || targetId === from.ownerId) return { ok: false, reason: "Choose another family city.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  recountCity(from);
  recountCity(to);
  if (from.population < 2) return { ok: false, reason: "Need 2 people willing to move.", state };
  if (to.housing - to.population < 2) return { ok: false, reason: `${to.name} has no spare housing.`, state };
  let moved = 0;
  for (const house of from.buildings.filter((b) => b.type === "housing")) {
    const take = Math.min(house.residents || 0, 2 - moved);
    house.residents -= take;
    moved += take;
    if (moved >= 2) break;
  }
  let left = 2;
  for (const house of to.buildings.filter((b) => b.type === "housing")) {
    const space = (house.cap || 3) - (house.residents || 0);
    const add = Math.min(space, left);
    house.residents = (house.residents || 0) + add;
    left -= add;
    if (left <= 0) break;
  }
  recountCity(from);
  recountCity(to);
  next.actionsLeft -= 1;
  log(next, `2 people moved from ${from.name} to ${to.name}.`);
  bump(next, from);
  bump(next, to);
  return { ok: true, state: next };
}

export function raidCity(state, targetId) {
  const next = clone(state);
  const attacker = cityOf(next);
  const defender = next.cities[targetId];
  const player = currentPlayerDef(next);
  if (!defender || targetId === attacker.ownerId) return { ok: false, reason: "Choose another family city.", state };
  if (attacker.raidedThisTurn) return { ok: false, reason: "Your city already raided this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const atk = contestStrength(next, attacker.ownerId);
  const def = contestStrength(next, defender.ownerId);
  attacker.raidedThisTurn = true;
  next.actionsLeft -= 1;
  let message;
  if (atk >= def) {
    const loot = ["wheat", "clay", "timber", "pottery", "furniture", "coins"].find((good) => (defender.resources[good] || 0) >= 2) || "wheat";
    const amount = Math.min(2, defender.resources[loot] || 0);
    defender.resources[loot] = (defender.resources[loot] || 0) - amount;
    attacker.resources[loot] = (attacker.resources[loot] || 0) + amount;
    message = `${player.name} raided ${defender.name} and carried off ${amount} ${loot}. Trade stays open.`;
  } else {
    attacker.unrest = Math.min(10, (attacker.unrest || 0) + 1);
    message = `${defender.name} drove off the raid from ${attacker.name}. Trade stays open.`;
  }
  log(next, message);
  bump(next, attacker);
  bump(next, defender);
  return { ok: true, state: next, message };
}

export function fightCity(state, targetId) {
  const next = clone(state);
  const attacker = cityOf(next);
  const defender = next.cities[targetId];
  const player = currentPlayerDef(next);
  if (!defender || targetId === attacker.ownerId) return { ok: false, reason: "Choose another family city.", state };
  restoreWorld(next);
  const party = next.world.parties[attacker.ownerId];
  const goal = siteById(next.world, targetId);
  if (!party || !goal || Math.abs(party.x - goal.x) + Math.abs(party.y - goal.y) > 1) {
    return { ok: false, reason: `March to ${defender.name} on the world map before attacking.`, state };
  }
  if (attacker.foughtThisTurn) return { ok: false, reason: "Your city already fought this turn.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const atk = contestStrength(next, attacker.ownerId);
  const def = contestStrength(next, defender.ownerId);
  attacker.foughtThisTurn = true;
  next.actionsLeft -= 1;
  let message;
  if (atk > def) {
    const loot = (defender.resources.coins || 0) >= 6 ? "coins" : "wheat";
    const amount = Math.min(loot === "coins" ? 6 : 3, defender.resources[loot] || 0);
    defender.resources[loot] -= amount;
    attacker.resources[loot] = (attacker.resources[loot] || 0) + amount;
    attacker.winsAgainst[targetId] = (attacker.winsAgainst[targetId] || 0) + 1;
    next.players[player.id].contestsWon += 1;
    message = `${attacker.name} won the fight ${atk} to ${def} and took ${amount} ${loot} from ${defender.name}.`;
  } else if (atk < def) {
    attacker.unrest = Math.min(10, attacker.unrest + 1);
    message = `${defender.name} held the fight ${def} to ${atk}.`;
  } else {
    message = `The fight ended even, ${atk} to ${def}.`;
  }
  log(next, message);
  bump(next, attacker);
  bump(next, defender);
  return { ok: true, state: next, message };
}

export function marchToward(state, targetId) {
  const next = clone(state);
  restoreWorld(next);
  const player = currentPlayerDef(next);
  const party = next.world.parties[player.id];
  const goal = siteById(next.world, targetId);
  if (!party || !goal) return { ok: false, reason: "That place is not on the world map.", state };
  if (next.pendingTrivia) return { ok: false, reason: "Finish the question first.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  const path = pathToward(next.world, player.id, targetId);
  if (!path.length) return { ok: false, reason: "No route leads there.", state };
  let index = path.findIndex(([x, y]) => x === party.x && y === party.y);
  if (index < 0) {
    index = 0;
    let best = Infinity;
    path.forEach(([x, y], i) => {
      const d = Math.abs(x - party.x) + Math.abs(y - party.y);
      if (d < best) {
        best = d;
        index = i;
      }
    });
  }
  const dest = path[Math.min(path.length - 1, index + MARCH_STEP)];
  party.x = dest[0];
  party.y = dest[1];
  next.actionsLeft -= 1;
  const met = partiesNear(next.world, party.x, party.y, player.id);
  const notes = [`${player.name} marched toward ${goal.name}.`];
  for (const other of met) {
    const otherName = playerDef(next, other.ownerId)?.name || other.ownerId;
    notes.push(`${player.name} met ${otherName} on the map.`);
    next.world.meetings.unshift({ season: next.season, a: player.id, b: other.ownerId, x: party.x, y: party.y });
  }
  next.world.meetings = next.world.meetings.slice(0, 12);
  for (const note of notes) log(next, note);
  bump(next, cityOf(next));
  return { ok: true, state: next, message: notes.join(" ") };
}

export function conquerCity(state, targetId) {
  const next = clone(state);
  const attacker = cityOf(next);
  const defender = next.cities[targetId];
  if (!defender || targetId === attacker.ownerId) return { ok: false, reason: "Choose another family city.", state };
  restoreWorld(next);
  const party = next.world.parties[attacker.ownerId];
  const goal = siteById(next.world, targetId);
  if (!party || !goal || Math.abs(party.x - goal.x) + Math.abs(party.y - goal.y) > 1) {
    return { ok: false, reason: `March to ${defender.name} on the world map before conquering.`, state };
  }
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if ((attacker.winsAgainst[targetId] || 0) < 2) return { ok: false, reason: "Win 2 fights against that city before conquering.", state };
  if (contestStrength(next, attacker.ownerId) <= contestStrength(next, defender.ownerId)) {
    return { ok: false, reason: "Your contest strength must be higher to conquer.", state };
  }
  defender.tributeTo = attacker.ownerId;
  defender.conqueredBy = attacker.ownerId;
  attacker.winsAgainst[targetId] = 0;
  next.actionsLeft -= 1;
  const message = `${attacker.name} conquered ${defender.name}. ${defender.name} now pays tribute each turn.`;
  log(next, message);
  bump(next, attacker);
  bump(next, defender);
  return { ok: true, state: next, message };
}

export function breakTribute(state) {
  const next = clone(state);
  const city = cityOf(next);
  if (!city.tributeTo) return { ok: false, reason: "Your city pays no tribute.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  if (contestStrength(next, city.ownerId) <= contestStrength(next, city.tributeTo)) {
    return { ok: false, reason: "Raise contest strength above the conqueror to break free.", state };
  }
  const overlord = next.cities[city.tributeTo].name;
  city.tributeTo = null;
  city.conqueredBy = null;
  next.actionsLeft -= 1;
  const message = `${city.name} broke free from ${overlord}.`;
  log(next, message);
  bump(next, city);
  return { ok: true, state: next, message };
}

export function useSeal(state) {
  const next = clone(state);
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  if (!currentHasRole(next, "Steward", 3)) return { ok: false, reason: `${player.name} needs the seal of office.`, state };
  if (!city.challenge) return { ok: false, reason: "There is no open challenge.", state };
  if (city.sealUsedOnChallenge) return { ok: false, reason: "The seal was already used on this challenge.", state };
  if (next.actionsLeft <= 0) return { ok: false, reason: "No actions left this turn.", state };
  city.challenge.seasonsLeft += 1;
  city.sealUsedOnChallenge = true;
  next.actionsLeft -= 1;
  bump(next, city);
  return { ok: true, state: next };
}

function challengeMet(city, challenge) {
  if (!challenge) return false;
  if (challenge.type === "food") return (city.resources.food || 0) >= challenge.need;
  if (challenge.type === "health") return city.health >= challenge.need;
  if (challenge.type === "gods") return averageGods(city) >= challenge.need;
  if (challenge.type === "housing") return city.population >= challenge.need;
  if (challenge.type === "request") return city.resources.coins >= challenge.need;
  return false;
}

function startChallenge(state, city) {
  const template = CHALLENGE_TEMPLATES[city.challengeHistory.length % CHALLENGE_TEMPLATES.length];
  const made = template.make(state.season);
  city.challenge = { type: template.type, title: template.title, need: made.need, seasonsLeft: made.seasons, text: made.text(made.need, made.seasons) };
  city.sealUsedOnChallenge = false;
  log(state, `${city.name} challenge: ${city.challenge.title}. ${city.challenge.text}`);
}

function resolveChallenge(state, city) {
  if (!city.challenge) return null;
  if (challengeMet(city, city.challenge)) {
    const result = { outcome: "success", title: city.challenge.title, text: `Success in ${city.name}. The city met: ${city.challenge.title}.` };
    city.resources.coins += 8;
    city.challengeHistory.push({ ...city.challenge, outcome: "success", season: state.season });
    city.challenge = null;
    log(state, result.text);
    return result;
  }
  city.challenge.seasonsLeft -= 1;
  if (city.challenge.seasonsLeft > 0) return null;
  const result = { outcome: "failure", title: city.challenge.title, text: `Failure in ${city.name}. The city did not meet: ${city.challenge.title}.` };
  city.unrest = Math.min(10, city.unrest + 2);
  city.challengeHistory.push({ ...city.challenge, outcome: "failure", season: state.season });
  city.challenge = null;
  log(state, result.text);
  return result;
}

export function cityScore(state, ownerId) {
  const city = state.cities[ownerId];
  const player = state.players[ownerId];
  const houses = city.buildings.filter((b) => b.type === "housing");
  const evolve = houses.reduce((s, h) => s + (h.level || 0) * 3, 0);
  return Math.max(
    0,
    city.techs.length * 8 +
      city.population * 2 +
      evolve +
      city.health * 2 +
      Math.round((city.sentiment || 50) / 5) +
      city.resources.coins / 4 +
      city.challengeHistory.filter((c) => c.outcome === "success").length * 10 +
      player.contestsWon * 4 +
      (city.tributeTo ? -6 : 0) +
      state.season
  );
}

export function scoreboard(state) {
  return rosterOf(state).map((p) => {
    const city = state.cities[p.id];
    return {
      id: p.id,
      name: p.name,
      cityName: city.name,
      score: Math.round(cityScore(state, p.id)),
      population: city.population,
      health: city.health,
      sentiment: city.sentiment,
      coins: city.resources.coins,
      tributeTo: city.tributeTo
    };
  }).sort((a, b) => b.score - a.score);
}

export function familyScore(state) {
  return Math.round(rosterOf(state).reduce((sum, p) => sum + cityScore(state, p.id), 0));
}

export function forecast(state) {
  const city = cityOf(state);
  if (city.challenge) return `${city.challenge.title}: ${city.challenge.text} ${city.challenge.seasonsLeft} season(s) left.`;
  const until = Math.max(0, 2 - city.seasonsSinceChallenge);
  return until === 0 ? "A city challenge will arrive after this season." : `Next challenge in about ${until} season(s).`;
}

function advanceCalendar(state) {
  state.year = state.year || 127;
  state.season = (state.season || 1) + 1;
  if (state.season > 4) {
    state.season = 1;
    state.year += 1;
  }
}

export function endTurn(state) {
  let next = clone(state);
  if (next.pendingTrivia) return { ok: false, reason: "Finish or close the question first.", state };
  const player = currentPlayerDef(next);
  const city = cityOf(next);
  log(next, `${player.name} ended the turn in ${city.name}.`);
  const notes = tickCity(next, city);
  for (const note of notes) log(next, note);
  city.offeredThisTurn = false;
  city.tradedThisTurn = false;
  city.foughtThisTurn = false;
  city.raidedThisTurn = false;
  city.partyThisTurn = false;
  city.festivalThisTurn = false;
  city.lastChallengeResult = null;
  next.pendingTrivia = null;
  next.triviaRetried = false;
  const roster = rosterOf(next);
  const seasonNotes = [];
  if (next.localPlayerId) {
    next = playComputerCities(next);
    advanceCalendar(next);
    next.actionsLeft = ACTIONS_PER_TURN;
    seasonNotes.push(`Year ${next.year}, season ${next.season} begins.`);
    for (const p of rosterOf(next)) {
      const c = next.cities[p.id];
      c.seasonsSinceChallenge += 1;
      const result = resolveChallenge(next, c);
      if (result) {
        c.lastChallengeResult = result;
        seasonNotes.push(result.text);
      }
      if (!next.sandbox && !c.challenge && c.seasonsSinceChallenge >= 2) {
        startChallenge(next, c);
        c.seasonsSinceChallenge = 0;
      }
    }
    tickEmpire(next);
    seasonNotes.push("Empire cities restocked their markets.");
    bump(next, next.cities[next.localPlayerId]);
    return { ok: true, state: next, notes, seasonNotes, nextPlayer: currentPlayerDef(next) };
  }
  next.turnIndex = (next.turnIndex + 1) % roster.length;
  next.actionsLeft = ACTIONS_PER_TURN;
  if (next.turnIndex === 0) {
    advanceCalendar(next);
    seasonNotes.push(`Year ${next.year}, season ${next.season} begins.`);
    for (const p of roster) {
      const c = next.cities[p.id];
      c.seasonsSinceChallenge += 1;
      const result = resolveChallenge(next, c);
      if (result) {
        c.lastChallengeResult = result;
        seasonNotes.push(result.text);
      }
      if (!next.sandbox && !c.challenge && c.seasonsSinceChallenge >= 2) {
        startChallenge(next, c);
        c.seasonsSinceChallenge = 0;
      }
    }
    tickEmpire(next);
    seasonNotes.push("Empire cities restocked their markets.");
  }
  bump(next, city);
  return { ok: true, state: next, notes, seasonNotes, nextPlayer: rosterOf(next)[next.turnIndex] };
}

export function snapshot(state) {
  const player = currentPlayerDef(state);
  const city = cityOf(state);
  assignLabor(city);
  return {
    player,
    playerState: state.players[player.id],
    city,
    score: familyScore(state),
    scoreboard: scoreboard(state),
    forecast: forecast(state),
    strength: contestStrength(state, player.id),
    ratings: cityRatings(city)
  };
}

export { clone, buildingAt, currentPlayerDef, cityOf, adjacentToRoad, HOUSE_LEVELS };
