import test from "node:test";
import assert from "node:assert/strict";
import {
  clearLand,
  createNewGame,
  endTurn,
  familyTrade,
  empireBuy,
  empireSell,
  fightCity,
  holdFestival,
  offerToGods,
  placeBuilding,
  setTaxRate
} from "../js/engine.js";
import { assignLabor, tickCity } from "../js/sim.js";

function cityOf(state) {
  return state.cities.brother;
}

function clearAndPlace(state, type, x, y) {
  const tile = cityOf(state).tiles[y * 8 + x];
  if (tile.bush && type !== "road") {
    state.actionsLeft = 5;
    const cleared = clearLand(state, x, y);
    assert.equal(cleared.ok, true, cleared.reason);
    state = cleared.state;
  }
  state.actionsLeft = 5;
  const placed = placeBuilding(state, type, x, y);
  assert.equal(placed.ok, true, placed.reason || `${type} at ${x},${y}`);
  return placed.state;
}

function buildFoodLoop(state) {
  state.cities.brother.resources.coins = 200;
  state.cities.brother.resources.timber = 30;
  const plan = [
    ["road", 2, 4],
    ["road", 3, 4],
    ["road", 4, 4],
    ["road", 5, 4],
    ["road", 4, 5],
    ["road", 3, 5],
    ["housing", 2, 3],
    ["well", 3, 3],
    ["wheat", 4, 3],
    ["granary", 5, 3],
    ["market", 4, 6],
    ["temple", 5, 5],
    ["forum", 2, 5]
  ];
  for (const [type, x, y] of plan) state = clearAndPlace(state, type, x, y);
  return state;
}

test("food is stored only with a granary and people eat wheat", () => {
  let lonely = createNewGame();
  lonely = clearAndPlace(lonely, "wheat", 0, 0);
  const before = cityOf(lonely).resources.wheat;
  tickCity(lonely, cityOf(lonely));
  assert.equal(cityOf(lonely).resources.wheat, before, "wheat should spoil without a granary");

  let state = buildFoodLoop(createNewGame());
  const wheatBefore = cityOf(state).resources.wheat;
  const ended = endTurn(state);
  assert.equal(ended.ok, true);
  assert.ok(cityOf(ended.state).resources.wheat !== wheatBefore || ended.notes.some((n) => /wheat|ate/i.test(n)));
  assert.ok(ended.notes.some((n) => /stored|ate|wheat/i.test(n)));
});

test("labor priority changes who gets workers", () => {
  let state = buildFoodLoop(createNewGame());
  const city = cityOf(state);
  city.laborPriority.food = 1;
  city.laborPriority.religion = 9;
  const report = assignLabor(city);
  assert.ok(report.needed.food > 0);
  assert.ok(report.assigned.religion >= report.assigned.food || report.available < report.needed.food + report.needed.religion);
});

test("taxes collect when a forum reaches houses", () => {
  let taxed = buildFoodLoop(createNewGame());
  taxed = setTaxRate(taxed, "high").state;
  const coinsBefore = cityOf(taxed).resources.coins;
  const ended = endTurn(taxed);
  assert.ok(cityOf(ended.state).resources.coins !== coinsBefore || ended.notes.some((n) => /tax|coins|wages/i.test(n)));
  assert.ok(ended.notes.some((n) => /collected|tax|wages/i.test(n)));
});

test("housing evolves when road, water, and food arrive", () => {
  let state = buildFoodLoop(createNewGame());
  cityOf(state).resources.wheat = 24;
  const ended = endTurn(state);
  const house = cityOf(ended.state).buildings.find((b) => b.type === "housing");
  assert.ok(house.level >= 2, `expected shack or better, got level ${house.level}`);
});

test("newcomers arrive in a decent city and leave when food is gone", () => {
  let state = buildFoodLoop(createNewGame());
  cityOf(state).resources.wheat = 30;
  cityOf(state).taxRate = "low";
  cityOf(state).wageRate = "high";
  const first = endTurn(state);
  const popAfterArrive = cityOf(first.state).population;
  assert.ok(popAfterArrive >= 2);

  const poor = first.state;
  poor.turnIndex = 0;
  poor.actionsLeft = 5;
  cityOf(poor).resources.wheat = 0;
  cityOf(poor).resources.olives = 0;
  cityOf(poor).resources.food = 0;
  cityOf(poor).taxRate = "harsh";
  cityOf(poor).health = 2;
  const left = endTurn(poor);
  assert.ok(cityOf(left.state).population < popAfterArrive, "people should leave a starving harsh-tax city");
});

test("temples and offerings change god mood", () => {
  let state = createNewGame();
  state = clearAndPlace(state, "temple", 3, 4);
  const god = cityOf(state).buildings.find((b) => b.type === "temple").god;
  const before = cityOf(state).gods[god];
  state.actionsLeft = 5;
  const offered = offerToGods(state, god);
  assert.equal(offered.ok, true, offered.reason);
  assert.ok(cityOf(offered.state).gods[god] > before);
  const ended = endTurn(offered.state);
  assert.ok(cityOf(ended.state).gods[god] > 50, "a staffed temple should keep its god above the starting mood");
});

test("family trade and fight change two cities", () => {
  let state = createNewGame();
  state = clearAndPlace(state, "market", 2, 4);
  let sister = { ...state, turnIndex: 1, actionsLeft: 5 };
  const sisterTile = sister.cities.sister.tiles[4 * 8 + 2];
  if (sisterTile.bush) sister = clearLand(sister, 2, 4).state;
  sister.actionsLeft = 5;
  sister = placeBuilding(sister, "market", 2, 4).state;
  const brother = { ...sister, turnIndex: 0, actionsLeft: 5 };
  brother.cities.brother.resources.pottery = 6;
  brother.cities.sister.resources.wheat = 8;
  const traded = familyTrade(brother, "sister", "pottery", "wheat");
  assert.equal(traded.ok, true, traded.reason);
  assert.equal(traded.state.cities.brother.resources.pottery, 4);
  const fought = fightCity({ ...traded.state, actionsLeft: 5, turnIndex: 0 }, "sister");
  assert.equal(fought.ok, true, fought.reason);
  assert.match(fought.message, /fight/i);
});

test("luxury and poverty move with housing and hardship", () => {
  let state = buildFoodLoop(createNewGame());
  cityOf(state).resources.wheat = 30;
  cityOf(state).resources.furniture = 6;
  cityOf(state).resources.oil = 3;
  const rich = endTurn(state);
  assert.ok((cityOf(rich.state).luxury || 0) >= 12);
  assert.ok((cityOf(rich.state).history || []).length >= 1);

  const poor = rich.state;
  poor.turnIndex = 0;
  cityOf(poor).resources.wheat = 0;
  cityOf(poor).resources.olives = 0;
  cityOf(poor).resources.food = 0;
  cityOf(poor).wageRate = "low";
  cityOf(poor).taxRate = "harsh";
  const hurt = endTurn(poor);
  assert.ok((cityOf(hurt.state).poverty || 0) > (cityOf(rich.state).poverty || 0));
});

test("a two-player family can trade with computer empire cities", () => {
  let state = createNewGame(["brother", "sister"]);
  state.cities.brother.resources.coins = 80;
  state.cities.brother.resources.pottery = 6;
  state = clearAndPlace(state, "market", 2, 4);
  const sold = empireSell(state, "ostia", "pottery", 2);
  assert.equal(sold.ok, true, sold.reason);
  assert.equal(sold.state.cities.brother.resources.pottery, 4);
  assert.ok(sold.state.cities.brother.resources.coins > state.cities.brother.resources.coins);
  const ready = sold.state;
  ready.actionsLeft = 5;
  ready.cities.brother.tradedThisTurn = false;
  const bought = empireBuy(ready, "ostia", "wheat", 2);
  assert.equal(bought.ok, true, bought.reason);
  assert.ok(bought.state.cities.brother.resources.wheat >= sold.state.cities.brother.resources.wheat);
  assert.equal(bought.state.empire.find((c) => c.id === "ostia").stock.wheat, 22);
});

test("festival needs a civic building and coins", () => {
  let state = createNewGame();
  const blocked = holdFestival(state, "venus");
  assert.equal(blocked.ok, false);
  state = clearAndPlace(state, "temple", 3, 4);
  state.actionsLeft = 5;
  const held = holdFestival(state, "venus");
  assert.equal(held.ok, true, held.reason);
  assert.equal(held.state.cities.brother.festivalThisTurn, true);
});
