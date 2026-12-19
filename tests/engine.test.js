import test from "node:test";
import assert from "node:assert/strict";
import { clearLand, createLocalGame, createNewGame, endTurn, placeBuilding, setTaxRate } from "../js/engine.js";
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
  const placed = placeBuilding(state, "road", 0, 0);
  assert.equal(placed.ok, true);
  assert.equal(placed.state.cities.brother.buildings.length, 1);
  assert.equal(placed.state.cities.niece.buildings.length, 0);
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
