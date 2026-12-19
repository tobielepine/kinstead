import test from "node:test";
import assert from "node:assert/strict";
import { createNewGame, endTurn, placeBuilding, setTaxRate } from "../js/engine.js";
import { HOUSE_LEVELS } from "../js/data.js";
import { wrapSave } from "../js/save.js";

function givePop(state) {
  return state;
}

test("four separate cities start independent", () => {
  const state = createNewGame();
  const placed = placeBuilding(state, "road", 0, 0);
  assert.equal(placed.ok, true);
  assert.equal(placed.state.cities.brother.buildings.length, 1);
  assert.equal(placed.state.cities.sister.buildings.length, 0);
});

test("roads do not spend an action and houses can be placed", () => {
  let state = createNewGame();
  const actions = state.actionsLeft;
  state = placeBuilding(state, "road", 1, 1).state;
  assert.equal(state.actionsLeft, actions);
  state = placeBuilding(state, "housing", 1, 0).state;
  assert.equal(state.cities.brother.buildings.some((b) => b.type === "housing"), true);
  assert.ok(state.cities.brother.population >= 2);
});

test("a staffed food loop can evolve housing past a tent", () => {
  let state = createNewGame();
  const plan = [
    ["road", 2, 4],
    ["road", 3, 4],
    ["road", 4, 4],
    ["road", 5, 4],
    ["housing", 2, 3],
    ["well", 3, 3],
    ["wheat", 4, 3],
    ["granary", 5, 3],
    ["market", 4, 5],
    ["temple", 5, 5]
  ];
  for (const [type, x, y] of plan) {
    state.actionsLeft = 5;
    const result = placeBuilding(state, type, x, y);
    assert.equal(result.ok, true, result.reason);
    state = result.state;
  }
  state.cities.brother.resources.wheat = 20;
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

test("save envelope keeps sensors off", () => {
  const wrapped = wrapSave(createNewGame());
  assert.equal(wrapped.schemaVersion, 4);
  assert.equal(wrapped.sensors.cameraEnabled, false);
  assert.equal(wrapped.cities.length, 4);
});
