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
  raidCity,
  marchToward,
  holdFestival,
  offerToGods,
  placeBuilding,
  setTaxRate
} from "../js/engine.js";
import { assignLabor, cityAttraction, cityRatings, citySentiment, goodBalance, houseCapacity, jobProximity, outputRate, potteryShortage, prosperityRating, serviceBalance, staffRatio, taxDisgruntled, tickCity, unemploymentPercent, workshopLimit } from "../js/sim.js";
import { BUILDINGS } from "../js/data.js";
import { advisorReport } from "../js/advisors.js";
import { COLS } from "../js/data.js";

function cityOf(state) {
  return state.cities.brother;
}

function fertileTile(state, owner = "brother") {
  const city = state.cities[owner];
  return city.tiles.find((tile) => tile.terrain === "fertile" && tile.terrain !== "water" && !city.buildings.some((b) => b.x === tile.x && b.y === tile.y));
}

function clearAndPlace(state, type, x, y, owner) {
  const city = owner ? state.cities[owner] : state.cities[state.rosterIds[state.turnIndex]];
  const tile = city.tiles[y * COLS + x];
  if (tile.bush && type !== "road") {
    state.actionsLeft = 5;
    const cleared = clearLand(state, x, y);
    assert.equal(cleared.ok, true, cleared.reason);
    state = cleared.state;
  }
  state.actionsLeft = 5;
  const current = owner ? state.cities[owner] : state.cities[state.rosterIds[state.turnIndex]];
  current.resources.coins = Math.max(current.resources.coins || 0, 4000);
  current.resources.marble = Math.max(current.resources.marble || 0, 2);
  const placed = placeBuilding(state, type, x, y);
  assert.equal(placed.ok, true, placed.reason || `${type} at ${x},${y}`);
  return placed.state;
}

function buildFoodLoop(state) {
  state.cities.brother.resources.coins = 4000;
  state.cities.brother.resources.timber = 30;
  state.cities.brother.resources.marble = 2;
  const farm = fertileTile(state);
  const plan = [
    ["road", 2, 4],
    ["road", 3, 4],
    ["road", 4, 4],
    ["road", 5, 4],
    ["road", 4, 5],
    ["road", 3, 5],
    ["housing", 2, 3],
    ["well", 3, 3],
    ["wheat", farm.x, farm.y],
    ["granary", 5, 3],
    ["market", 4, 6],
    ["temple", 5, 5],
    ["forum", 2, 5]
  ];
  for (const [type, x, y] of plan) state = clearAndPlace(state, type, x, y);
  const house = cityOf(state).buildings.find((b) => b.type === "housing");
  house.residents = 60;
  cityOf(state).population = 60;
  return state;
}

test("food is stored only with a granary and people eat wheat", () => {
  let lonely = createNewGame();
  const lonelyFarm = fertileTile(lonely);
  lonely = clearAndPlace(lonely, "wheat", lonelyFarm.x, lonelyFarm.y);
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
  assert.ok(house.level >= 1, `expected a small insula or better, got level ${house.level}`);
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
  const partner = state.empire[0].id;
  const blocked = empireSell(state, partner, "pottery", 2);
  assert.equal(blocked.ok, false);
  assert.match(blocked.reason, /river|dock|wharf/i);
  const shore = state.cities.brother.tiles.find((tile) => {
    if (tile.terrain === "water" || tile.terrain === "hill" || tile.plaza) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => state.cities.brother.tiles[(tile.y + dy) * COLS + (tile.x + dx)]?.terrain === "water");
  });
  if (state.cities.brother.tiles[shore.y * COLS + shore.x].bush) state = clearLand(state, shore.x, shore.y).state;
  state.actionsLeft = 5;
  state = placeBuilding(state, "wharf", shore.x, shore.y).state;
  const sold = empireSell(state, partner, "pottery", 2);
  assert.equal(sold.ok, true, sold.reason);
  assert.equal(sold.state.cities.brother.resources.pottery, 4);
  assert.ok(sold.state.cities.brother.resources.coins > state.cities.brother.resources.coins);
  const ready = sold.state;
  ready.actionsLeft = 5;
  ready.cities.brother.tradedThisTurn = false;
  const bought = empireBuy(ready, partner, "wheat", 2);
  assert.equal(bought.ok, true, bought.reason);
  assert.ok(bought.state.cities.brother.resources.wheat >= sold.state.cities.brother.resources.wheat);
  assert.ok(bought.state.empire.find((c) => c.id === partner).stock.wheat < sold.state.empire.find((c) => c.id === partner).stock.wheat);
});

test("shore buildings need water and wine workshops produce wine", () => {
  let state = createNewGame();
  state.cities.brother.resources.coins = 4000;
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
  const vines = fertileTile(state);
  state = clearAndPlace(state, "vineyard", vines.x, vines.y);
  state.cities.brother.techs.push("irrigation");
  state = clearAndPlace(state, "wineworks", 1, 0);
  state = clearAndPlace(state, "granary", 0, 2);
  state = clearAndPlace(state, "warehouse", 1, 2);
  state = placeBuilding(state, "road", 0, 1).state;
  state = placeBuilding(state, "road", 1, 1).state;
  state.cities.brother.resources.grapes = 8;
  state.cities.brother.laborPriority.industry = 10;
  state.cities.brother.population = 50;
  state.cities.brother.buildings.find((b) => b.type === "housing").residents = 50;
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
  const inland = empireSell({ ...state, turnIndex: 2, actionsLeft: 5 }, state.empire[0].id, "pottery", 2);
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

test("clay limits pottery, rich people leave, density rises, and jobs need nearby houses", () => {
  const dry = createNewGame().cities.brother;
  dry.resources.coins = 200;
  dry.resources.timber = 20;
  dry.resources.clay = 0;
  dry.resources.pottery = 0;
  dry.buildings = [
    { id: "h", type: "housing", x: 2, y: 2, level: 2, residents: 6 },
    { id: "p", type: "pottery", x: 3, y: 2, level: 0, residents: 0 },
    { id: "w", type: "warehouse", x: 4, y: 2, level: 0, residents: 0 },
    { id: "r1", type: "road", x: 2, y: 3, level: 0, residents: 0 },
    { id: "r2", type: "road", x: 3, y: 3, level: 0, residents: 0 },
    { id: "r3", type: "road", x: 4, y: 3, level: 0, residents: 0 }
  ];
  dry.population = 40;
  dry.laborPriority.industry = 10;
  dry.laborAssigned = { industry: 40 };
  dry.laborNeeded = { industry: 40 };
  const before = dry.resources.pottery;
  tickCity({ season: 1 }, dry);
  assert.equal(dry.resources.pottery, before);
  assert.ok(dry.buildings.find((b) => b.type === "housing").residents < 6);

  const clayCity = createNewGame().cities.brother;
  clayCity.resources.clay = 4;
  clayCity.resources.pottery = 0;
  clayCity.buildings = dry.buildings.map((b) => ({ ...b }));
  clayCity.population = 40;
  clayCity.buildings.find((b) => b.type === "housing").residents = 40;
  clayCity.buildings.find((b) => b.type === "housing").level = 2;
  clayCity.laborAssigned = { industry: 40 };
  clayCity.laborNeeded = { industry: 40 };
  tickCity({ season: 1 }, clayCity);
  assert.ok(clayCity.resources.pottery > 0);

  const rich = createNewGame().cities.brother;
  rich.buildings = [{ id: "villa", type: "housing", x: 1, y: 1, level: 7, residents: 8 }];
  rich.population = 8;
  rich.resources.pottery = 0;
  rich.resources.wheat = 20;
  rich.resources.food = 20;
  rich.clayProduced = 0;
  rich.clayImported = 0;
  rich.potteryExported = 6;
  const left = rich.buildings[0].residents;
  tickCity({ season: 1 }, rich);
  assert.ok(rich.buildings[0].residents < left);

  const poorHouse = { type: "housing", level: 5, residents: 4 };
  const plain = { luxury: 10, population: 4, buildings: [poorHouse] };
  const richCity = { luxury: 80, population: 4, buildings: [{ ...poorHouse }] };
  assert.ok(houseCapacity(richCity, richCity.buildings[0]) > houseCapacity(plain, plain.buildings[0]));

  const near = {
    buildings: [
      { type: "housing", x: 2, y: 2, residents: 4 },
      { type: "wheat", x: 3, y: 2 }
    ],
    laborAssigned: { food: 8 },
    laborNeeded: { food: 8 }
  };
  const far = {
    buildings: [
      { type: "housing", x: 2, y: 2, residents: 4 },
      { type: "wheat", x: 20, y: 20 }
    ],
    laborAssigned: { food: 8 },
    laborNeeded: { food: 8 }
  };
  assert.ok(jobProximity(near, near.buildings[1]) > jobProximity(far, far.buildings[1]));
  assert.ok(staffRatio(near, near.buildings[1]) > staffRatio(far, far.buildings[1]));

  const industry = advisorReport(dry, "industry");
  const goods = advisorReport(dry, "goods");
  const housing = advisorReport(rich, "housing");
  const laborCity = createNewGame().cities.brother;
  laborCity.buildings = near.buildings;
  laborCity.population = 4;
  laborCity.laborAssigned = near.laborAssigned;
  laborCity.laborNeeded = near.laborNeeded;
  const labor = advisorReport(laborCity, "labor");
  assert.ok(industry.stats.some(([label]) => label === "Clay produced"));
  assert.match(goods.effects, /rich people leave/i);
  assert.ok(housing.stats.some(([label]) => label === "Density"));
  assert.ok(labor.stats.some(([label]) => label === "Jobs near houses"));
});

test("main goods and services balance production, imports, exports, and nearby coverage", () => {
  const chains = [
    ["furniture", "timber"],
    ["oilworks", "olives"],
    ["wineworks", "grapes"],
    ["weaponsmith", "iron"],
    ["artstudio", "clay"]
  ];
  for (const [type, raw] of chains) {
    const empty = { resources: { [raw]: 0, timber: 0, oil: 0 } };
    const stocked = { resources: { timber: 8, olives: 8, grapes: 8, iron: 8, clay: 8, oil: 4 } };
    assert.equal(workshopLimit(empty, BUILDINGS[type]), 0, `${type} should stop without ${raw}`);
    assert.ok(workshopLimit(stocked, BUILDINGS[type]) > 0, `${type} should run with stores`);
  }

  const city = createNewGame().cities.brother;
  city.resources.wheat = 0;
  city.resources.olives = 0;
  city.resources.food = 0;
  city.resources.pottery = 0;
  city.buildings = [{ id: "h", type: "housing", x: 2, y: 2, level: 5, residents: 5, services: { water: 0, food: 0, religion: 0 } }];
  city.population = 5;
  tickCity({ season: 1 }, city);
  assert.ok(city.buildings[0].residents < 5);
  assert.equal(serviceBalance(city, "water").shortage, true);

  const exported = createNewGame().cities.brother;
  exported.resources.furniture = 1;
  exported.flows = { furniture: { produced: 0, imported: 0, exported: 4, used: 0 } };
  exported.buildings = [{ id: "h", type: "housing", x: 1, y: 1, level: 6, residents: 6 }];
  assert.equal(goodBalance(exported, "furniture").overExport, true);

  const foodAdvice = advisorReport(city, "food");
  const goodsAdvice = advisorReport(city, "goods");
  const healthAdvice = advisorReport(city, "health");
  assert.ok(foodAdvice.stats.some(([label]) => label === "wheat balance"));
  assert.ok(goodsAdvice.stats.some(([label]) => label === "wine balance"));
  assert.ok(healthAdvice.stats.some(([label]) => label === "health reach"));
  assert.match(goodsAdvice.effects, /over-export/);
});

test("sea, river, and camel cities use their own trade routes", () => {
  const state = createNewGame(["brother", "sister", "grandma", "mom"]);
  const riverPartner = state.empire.find((city) => city.setting === "river")?.id || state.empire[0].id;
  assert.match(empireSell({ ...state, turnIndex: 0, actionsLeft: 5 }, riverPartner, "pottery", 2).reason, /river/i);
  const sea = { ...state, turnIndex: 1, actionsLeft: 5 };
  sea.cities.sister.resources.pottery = 4;
  sea.cities.sister.buildings.push({ id: "m", type: "market", x: 2, y: 4 });
  assert.match(empireSell(sea, riverPartner, "pottery", 2).reason, /dock/i);
  const inland = { ...state, turnIndex: 2, actionsLeft: 5 };
  inland.cities.grandma.resources.pottery = 4;
  assert.match(empireSell(inland, riverPartner, "pottery", 2).reason, /camel/i);
});

test("raids do not stop family or empire trade of raw and finished goods", () => {
  let state = createNewGame(["dad", "brother", "sister"]);
  state.cities.dad.resources.coins = 80;
  state.cities.dad.resources.clay = 6;
  state.cities.brother.resources.pottery = 6;
  state.turnIndex = 0;
  state = clearAndPlace(state, "market", 2, 4);
  let kid = { ...state, turnIndex: 1, actionsLeft: 5 };
  const tile = kid.cities.brother.tiles[4 * COLS + 2];
  if (tile.bush) kid = clearLand(kid, 2, 4).state;
  kid.actionsLeft = 5;
  kid = placeBuilding(kid, "market", 2, 4).state;

  let dad = { ...kid, turnIndex: 0, actionsLeft: 5 };
  const raid = raidCity(dad, "brother");
  assert.equal(raid.ok, true, raid.reason);
  dad = raid.state;
  dad.actionsLeft = 5;
  dad.cities.dad.tradedThisTurn = false;
  const family = familyTrade(dad, "brother", "clay", "pottery");
  assert.equal(family.ok, true, family.reason);
  assert.equal(family.state.cities.dad.resources.clay, dad.cities.dad.resources.clay - 2);

  let counter = { ...family.state, turnIndex: 1, actionsLeft: 5 };
  const kidRaid = raidCity(counter, "dad");
  assert.equal(kidRaid.ok, true, kidRaid.reason);
  counter = kidRaid.state;
  counter.actionsLeft = 5;
  counter.cities.brother.tradedThisTurn = false;
  counter.cities.brother.resources.timber = 6;
  counter.cities.dad.resources.furniture = Math.max(4, counter.cities.dad.resources.furniture || 0);
  const back = familyTrade(counter, "dad", "timber", "furniture");
  assert.equal(back.ok, true, back.reason);

  let empire = { ...back.state, turnIndex: 0, actionsLeft: 5 };
  const shore = empire.cities.dad.tiles.find((spot) => {
    if (spot.terrain === "water" || spot.terrain === "hill" || spot.plaza) return false;
    return [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => empire.cities.dad.tiles[(spot.y + dy) * COLS + (spot.x + dx)]?.terrain === "water");
  });
  assert.ok(shore, "dad needs a river shore");
  if (shore.bush) {
    empire.actionsLeft = 5;
    empire = clearLand(empire, shore.x, shore.y).state;
  }
  empire.actionsLeft = 5;
  empire.cities.dad.resources.coins = 80;
  empire.cities.dad.resources.timber = 10;
  const wharf = placeBuilding(empire, "wharf", shore.x, shore.y);
  assert.equal(wharf.ok, true, wharf.reason);
  empire = wharf.state;
  empire.cities.dad.tradedThisTurn = false;
  empire.cities.dad.resources.wine = 4;
  const partner = empire.empire.find((city) => city.id !== "capua") || empire.empire[0];
  const clayCity = empire.empire.find((city) => city.id === "capua") || empire.empire[1] || partner;
  const sold = empireSell(empire, partner.id, "wine", 2);
  assert.equal(sold.ok, true, sold.reason);
  const ready = sold.state;
  ready.actionsLeft = 5;
  ready.cities.dad.tradedThisTurn = false;
  const bought = empireBuy(ready, clayCity.id, "clay", 2);
  assert.equal(bought.ok, true, bought.reason);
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

test("city picks choose sea, river, and inland maps and leave the rest as traders", () => {
  const state = createNewGame(["brother", "sister", "grandma"], {
    brother: "londinium",
    sister: "alexandria",
    grandma: "caesarea"
  });
  assert.equal(state.cities.brother.cityId, "londinium");
  assert.equal(state.cities.sister.setting, "sea");
  assert.equal(state.cities.grandma.setting, "inland");
  assert.equal(state.empire.length, 13);
  assert.ok(state.empire.some((city) => city.id === "genoa"));
  assert.ok(!state.empire.some((city) => city.id === "alexandria"));
  assert.ok(state.cities.sister.tiles.some((tile) => tile.waterKind === "sea"));
  assert.ok(!state.cities.grandma.tiles.some((tile) => tile.terrain === "water"));
});

test("catalog has more than 100 buildings and 30 resources", async () => {
  const data = await import("../js/data.js");
  assert.ok(Object.keys(data.BUILDINGS).length > 100, `buildings ${Object.keys(data.BUILDINGS).length}`);
  assert.ok(data.RESOURCE_KEYS.length > 30, `resources ${data.RESOURCE_KEYS.length}`);
});

test("diagonal roads carry walkers and sandbox skips challenges", () => {
  let state = createNewGame(["brother", "sister"], {}, { sandbox: true });
  assert.equal(state.sandbox, true);
  state.cities.brother.resources.coins = 4000;
  state = placeBuilding(state, "road", 2, 2).state;
  state = placeBuilding(state, "road", 3, 3).state;
  if (state.cities.brother.tiles[3 * COLS + 2].bush) {
    state.actionsLeft = 5;
    state = clearLand(state, 2, 3).state;
  }
  state.actionsLeft = 5;
  const house = placeBuilding(state, "insula", 2, 3);
  assert.equal(house.ok, true, house.reason);
  const city = house.state.cities.brother;
  const lot = city.buildings.find((b) => b.type === "housing");
  assert.equal(lot.kind, "insula");
  const ended = endTurn(house.state);
  assert.equal(ended.state.sandbox, true);
  assert.equal(ended.state.cities.brother.challenge, null);
});

test("prosperity is the average house points and debt drops it to zero", () => {
  const city = createNewGame().cities.brother;
  city.buildings = [
    { type: "housing", level: 2, residents: 10 },
    { type: "housing", level: 2, residents: 10 },
    { type: "housing", level: 12, residents: 10 }
  ];
  city.resources.coins = 100;
  assert.equal(prosperityRating(city), 80);
  city.resources.coins = -4;
  assert.equal(prosperityRating(city), 0);
  const ratings = cityRatings(city);
  assert.equal(ratings.prosperity, 0);
  assert.equal(typeof ratings.culture, "number");
});
