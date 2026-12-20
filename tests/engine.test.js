import test from "node:test";
import assert from "node:assert/strict";
import { adoptWifiPlayer, clearLand, createLocalGame, createNewGame, endTurn, placeBuilding, setTaxRate } from "../js/engine.js";
import { mainRoadReady, startViewFor } from "../js/map.js";
import { COLS, HOUSE_LEVELS, PLAYERS, isPrivateWifiAddress } from "../js/data.js";

function fertileNear(state, x, y) {
  const tiles = state.cities.brother.tiles;
  return tiles.find((tile) => tile.terrain === "fertile" && Math.abs(tile.x - x) + Math.abs(tile.y - y) < 12 && !state.cities.brother.buildings.some((b) => b.x === tile.x && b.y === tile.y)) || tiles.find((tile) => tile.terrain === "fertile");
}
import { wrapSave } from "../js/save.js";

function clearIfNeeded(state, x, y) {
  const tile = state.cities.brother.tiles[y * COLS + x];
  if (!tile.bush) return state;
  state.actionsLeft = 5;
  const result = clearLand(state, x, y);
  assert.equal(result.ok, true, result.reason);
  return result.state;
}

test("family roster supports up to 10 separate cities", () => {
  assert.equal(PLAYERS.length, 10);
  const state = createNewGame(PLAYERS.map((p) => p.id));
  assert.equal(state.rosterIds.length, 10);
  assert.equal(Object.keys(state.cities).length, 10);
  const before = state.cities.brother.buildings.length;
  const nieceBefore = state.cities.niece.buildings.length;
  const placed = placeBuilding(state, "road", 0, 0);
  assert.equal(placed.ok, true);
  assert.equal(placed.state.cities.brother.buildings.length, before + 1);
  assert.equal(placed.state.cities.niece.buildings.length, nieceBefore);
});

test("private wifi addresses are the only join addresses", () => {
  assert.equal(isPrivateWifiAddress("192.168.1.20"), true);
  assert.equal(isPrivateWifiAddress("10.0.0.8"), true);
  assert.equal(isPrivateWifiAddress("8.8.8.8"), false);
});

test("one phone starts a local player against the game", () => {
  const state = createLocalGame({ id: "p1", name: "Ada" }, "lugdunum");
  assert.equal(state.localPlayerId, "p1");
  assert.equal(state.roster[0].name, "Ada");
  assert.equal(state.cities.p1.name, "Lugdunum");
  assert.ok(state.roster.some((player) => player.computer));
  const ended = endTurn(state);
  assert.equal(ended.ok, true);
  assert.equal(ended.state.localPlayerId, "p1");
  assert.equal(ended.state.season, 2);
  assert.equal(ended.state.year, 127);
});

test("every city has an empire road and a readable start view", () => {
  for (const cityId of ["genoa", "lugdunum", "capua"]) {
    const city = createLocalGame({ id: "p1", name: "Ada" }, cityId).cities.p1;
    assert.equal(mainRoadReady(city), true, `${cityId} main road`);
    const view = startViewFor(city);
    const visible = city.tiles.filter((tile) => tile.x >= view.camX && tile.x < view.camX + 16 && tile.y >= view.camY && tile.y < view.camY + 12);
    if (city.setting === "sea") assert.ok(visible.some((tile) => tile.waterKind === "sea"), "sea start view");
    if (city.setting === "river") assert.ok(visible.some((tile) => tile.terrain === "water"), "river start view");
    assert.ok(city.buildings.some((building) => building.mainRoad && building.x >= view.camX && building.x < view.camX + 18 && building.y >= view.camY && building.y < view.camY + 14), `${cityId} road in start view`);
  }
});

test("a vacant lot costs nothing and welcomes people", () => {
  let state = createLocalGame({ id: "p1", name: "Ada" }, "lugdunum");
  const city = state.cities.p1;
  const spot = city.tiles.find((tile) => tile.bush && tile.terrain !== "water" && tile.terrain !== "hill" && !city.buildings.some((building) => building.x === tile.x && building.y === tile.y));
  state = clearLand(state, spot.x, spot.y).state;
  const coins = state.cities.p1.resources.coins;
  const housed = placeBuilding(state, "housing", spot.x, spot.y);
  assert.equal(housed.ok, true, housed.reason);
  assert.equal(housed.state.cities.p1.resources.coins, coins);
  assert.ok(housed.state.cities.p1.population > 0);
  const ended = endTurn(housed.state);
  assert.equal(ended.ok, true);
  assert.ok(ended.state.cities.p1.population > 0, "founding settlers stayed after the first season");
});

test("a joining phone receives the city it chose", () => {
  const hosted = createLocalGame({ id: "p1", name: "Hosta" }, "genoa");
  const joined = adoptWifiPlayer(hosted, { name: "Joiner", cityId: "lugdunum" });
  const guest = joined.roster.find((player) => player.name === "Joiner");
  assert.ok(guest);
  assert.equal(guest.computer, false);
  assert.equal(joined.cities[guest.id].cityId, "lugdunum");
  assert.equal(joined.cities[guest.id].name, "Lugdunum");
});

test("players keep the names entered at the start", () => {
  const state = createNewGame(
    [
      { id: "p1", name: "Ada" },
      { id: "p2", name: "Leo" },
      { id: "p3", name: "Mina" }
    ],
    { p1: "lugdunum", p2: "genoa", p3: "capua" }
  );
  assert.deepEqual(state.roster.map((player) => player.name), ["Ada", "Leo", "Mina"]);
  assert.equal(state.cities.p1.name, "Lugdunum");
  assert.equal(state.cities.p2.name, "Genoa");
  assert.equal(state.rosterIds.length, 3);
});

test("bush must be cleared before housing", () => {
  let state = createNewGame();
  const blocked = placeBuilding(state, "housing", 1, 0);
  assert.equal(blocked.ok, false);
  state = clearIfNeeded(state, 1, 0);
  const housed = placeBuilding(state, "housing", 1, 0);
  assert.equal(housed.ok, true, housed.reason);
});

test("roads do not spend an action and clear their tile", () => {
  let state = createNewGame();
  const actions = state.actionsLeft;
  state = placeBuilding(state, "road", 1, 1).state;
  assert.equal(state.actionsLeft, actions);
  assert.equal(state.cities.brother.tiles[1 * COLS + 1].bush, false);
});

test("a staffed food loop can evolve housing past a tent", () => {
  let state = createNewGame();
  state.cities.brother.resources.coins = 4000;
  const farm = fertileNear(state, 4, 3);
  const plan = [
    ["road", 2, 4],
    ["road", 3, 4],
    ["road", 4, 4],
    ["road", 5, 4],
    ["housing", 2, 3],
    ["well", 3, 3],
    ["wheat", farm.x, farm.y],
    ["granary", 5, 3],
    ["market", 4, 5],
    ["temple", 5, 5]
  ];
  for (const [type, x, y] of plan) {
    if (type !== "road") state = clearIfNeeded(state, x, y);
    state.actionsLeft = 5;
    const result = placeBuilding(state, type, x, y);
    assert.equal(result.ok, true, result.reason);
    state = result.state;
  }
  state.cities.brother.resources.wheat = 20;
  state.cities.brother.buildings.find((b) => b.type === "housing").residents = 60;
  state.cities.brother.population = 60;
  const ended = endTurn(state);
  assert.equal(ended.ok, true);
  const house = ended.state.cities.brother.buildings.find((b) => b.type === "housing");
  assert.ok(house.level >= 1, `house stayed at ${HOUSE_LEVELS[house.level].name}`);
});

test("high tax can be set on one city only", () => {
  let state = createNewGame();
  state = setTaxRate(state, "harsh").state;
  assert.equal(state.cities.brother.taxRate, "harsh");
  assert.equal(state.cities.sister.taxRate, "normal");
});

test("save envelope keeps sensors off and family-only", () => {
  const wrapped = wrapSave(createNewGame());
  assert.equal(wrapped.schemaVersion, 8);
  assert.equal(wrapped.sensors.cameraEnabled, false);
  assert.equal(wrapped.family.visibility, "family-only");
  assert.equal(wrapped.family.maxPlayers, 10);
  assert.equal(wrapped.cities.length, 4);
});
