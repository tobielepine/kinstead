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
  marchToward,
  holdFestival,
  offerToGods,
  placeBuilding,
  setTaxRate
} from "../js/engine.js";
import { assignLabor, cityAttraction, citySentiment, outputRate, taxDisgruntled, tickCity, unemploymentPercent } from "../js/sim.js";
import { advisorReport } from "../js/advisors.js";
import { COLS } from "../js/data.js";

function cityOf(state) {
  return state.cities.brother;
}

function clearAndPlace(state, type, x, y) {
  const tile = cityOf(state).tiles[y * COLS + x];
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
  const sisterTile = sister.cities.sister.tiles[4 * COLS + 2];
  if (sisterTile.bush) sister = clearLand(sister, 2, 4).state;
  sister.actionsLeft = 5;
  sister = placeBuilding(sister, "market", 2, 4).state;
  const brother = { ...sister, turnIndex: 0, actionsLeft: 5 };
  brother.cities.brother.resources.pottery = 6;
  brother.cities.sister.resources.wheat = 8;
  const traded = familyTrade(brother, "sister", "pottery", "wheat");
  assert.equal(traded.ok, true, traded.reason);
  assert.equal(traded.state.cities.brother.resources.pottery, 4);
  let marchState = { ...traded.state, actionsLeft: 5, turnIndex: 0 };
  const blockedFight = fightCity(marchState, "sister");
  assert.equal(blockedFight.ok, false);
  for (let i = 0; i < 80; i += 1) {
    marchState.actionsLeft = 5;
    const step = marchToward(marchState, "sister");
    assert.equal(step.ok, true, step.reason);
    marchState = step.state;
    const party = marchState.world.parties.brother;
    const goal = marchState.world.sites.find((s) => s.id === "sister");
    if (Math.abs(party.x - goal.x) + Math.abs(party.y - goal.y) <= 1) break;
  }
  marchState.actionsLeft = 5;
  const fought = fightCity(marchState, "sister");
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

test("shore buildings need water and wine workshops produce wine", () => {
  let state = createNewGame();
  state.cities.brother.resources.coins = 200;
  state.cities.brother.resources.timber = 30;
  state = clearLand(state, 0, 0).state;
  state.actionsLeft = 5;
  const inland = placeBuilding(state, "dock", 0, 0);
  assert.equal(inland.ok, false);
  assert.match(inland.reason, /water/i);
  const shoreTile = state.cities.brother.tiles.find((tile) => {
    if (tile.terrain === "water" || tile.terrain === "hill" || tile.plaza) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => {
      const near = state.cities.brother.tiles[(tile.y + dy) * COLS + (tile.x + dx)];
      return near && near.terrain === "water";
    });
  });
  assert.ok(shoreTile, "river city should have a shore");
  if (shoreTile.bush) {
    state.actionsLeft = 5;
    state = clearLand(state, shoreTile.x, shoreTile.y).state;
  }
  state.actionsLeft = 5;
  const dock = placeBuilding(state, "dock", shoreTile.x, shoreTile.y);
  assert.equal(dock.ok, true, dock.reason);
  state = dock.state;
  state = clearAndPlace(state, "housing", 4, 0);
  state = clearAndPlace(state, "vineyard", 0, 0);
  state.cities.brother.techs.push("irrigation");
  state = clearAndPlace(state, "wineworks", 1, 0);
  state = clearAndPlace(state, "granary", 0, 2);
  state = clearAndPlace(state, "warehouse", 1, 2);
  state = placeBuilding(state, "road", 0, 1).state;
  state = placeBuilding(state, "road", 1, 1).state;
  state.cities.brother.resources.grapes = 8;
  state.cities.brother.laborPriority.industry = 10;
  state.cities.brother.population = 32;
  state.cities.brother.buildings.find((b) => b.type === "housing").residents = 16;
  const ended = endTurn(state);
  assert.ok((ended.state.cities.brother.resources.wine || 0) >= 1, ended.notes.join(" | "));
});

test("each city map has a river, brush, and empty land", () => {
  const state = createNewGame();
  const tiles = state.cities.brother.tiles;
  assert.equal(tiles.length, 162 * 162);
  assert.ok(tiles.some((t) => t.terrain === "water" && t.x < 150));
  assert.ok(tiles.some((t) => t.bush));
  assert.ok(tiles.some((t) => t.empty && !t.bush));
});

test("world is larger than a city and cities meet by route", () => {
  const state = createNewGame(["brother", "sister", "grandma", "mom"]);
  assert.ok(state.world.tiles > 162 * 162);
  assert.equal(state.world.tiles, 320 * 200);
  assert.equal(state.cities.brother.setting, "river");
  assert.equal(state.cities.sister.setting, "sea");
  assert.equal(state.cities.grandma.setting, "inland");
  assert.ok(state.cities.sister.tiles.some((t) => t.waterKind === "sea"));
  assert.ok(!state.cities.grandma.tiles.some((t) => t.terrain === "water"));
  assert.ok(state.world.routes.some((r) => r.kind === "trade"));
  assert.ok(state.world.routes.some((r) => r.kind === "attack"));
  const inland = empireSell({ ...state, turnIndex: 2, actionsLeft: 5 }, "lugdunum", "pottery", 2);
  assert.equal(inland.ok, false);
  assert.match(inland.reason, /camel/i);
});

function cityWithUnemployment(percent) {
  const state = createNewGame();
  const city = state.cities.brother;
  city.population = 100;
  city.taxRate = "normal";
  city.wageRate = "normal";
  city.resources.wheat = 40;
  city.resources.food = 40;
  city.housing = 120;
  const workers = 50;
  const unemployed = Math.round(workers * (percent / 100));
  city.laborAssigned = { food: workers - unemployed };
  city.laborNeeded = { food: workers - unemployed };
  return city;
}

test("normal tax is tolerated at 6 percent unemployment and disgruntles at 24 percent", () => {
  const calm = cityWithUnemployment(6);
  const strained = cityWithUnemployment(24);
  assert.equal(unemploymentPercent(calm), 6);
  assert.equal(unemploymentPercent(strained), 24);
  assert.equal(calm.taxRate, "normal");
  assert.equal(strained.taxRate, "normal");
  assert.equal(taxDisgruntled(calm), false);
  assert.equal(taxDisgruntled(strained), true);
  assert.ok(citySentiment(strained) < citySentiment(calm));
  const taxAdvice = advisorReport(strained, "taxes");
  const jobAdvice = advisorReport(strained, "labor");
  assert.ok(taxAdvice.stats.some(([label, value]) => label === "Unemployment" && value === "24%"));
  assert.ok(taxAdvice.stats.some(([label, value]) => label === "Tax rate" && value === "7%"));
  assert.match(taxAdvice.effects, /6% unemployment/);
  assert.match(taxAdvice.effects, /24% unemployment/);
  assert.ok(jobAdvice.stats.some(([label, value]) => label === "Unemployment" && value === "24%"));
});

test("taxes cut output and food choices change attraction", () => {
  const low = createNewGame();
  low.cities.brother.taxRate = "low";
  low.cities.brother.population = 20;
  low.cities.brother.laborAssigned = { food: 10 };
  const high = createNewGame();
  high.cities.brother.taxRate = "harsh";
  high.cities.brother.population = 20;
  high.cities.brother.laborAssigned = { food: 10 };
  assert.ok(outputRate(high.cities.brother) < outputRate(low.cities.brother));

  const plain = createNewGame().cities.brother;
  plain.population = 10;
  plain.resources.wheat = 12;
  plain.resources.olives = 0;
  plain.resources.grapes = 0;
  const varied = createNewGame().cities.brother;
  varied.population = 10;
  varied.resources.wheat = 12;
  varied.resources.olives = 6;
  varied.resources.grapes = 4;
  assert.ok(cityAttraction(varied) > cityAttraction(plain));

  const overview = advisorReport(varied, "overview");
  const food = advisorReport(varied, "food");
  assert.ok(overview.stats.some(([label]) => label === "GDP"));
  assert.ok(overview.stats.some(([label]) => label === "GDP per person"));
  assert.ok(food.stats.some(([label]) => label === "Food choices" && label));
  assert.ok(food.stats.some(([label, value]) => label === "Food choices" && value === 3));
  assert.match(overview.effects, /Output is/);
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
