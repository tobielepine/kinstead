import {
  BUILDINGS,
  COLS,
  GODS,
  HOUSE_LEVELS,
  LABOR_CATS,
  ROWS,
  TAX_RATES,
  WAGE_RATES,
  WALKER_RANGE
} from "./data.js";

export function idx(x, y) {
  return y * COLS + x;
}

export function inBounds(x, y) {
  return x >= 0 && y >= 0 && x < COLS && y < ROWS;
}

export function neighbors(x, y) {
  return [
    [x + 1, y],
    [x - 1, y],
    [x, y + 1],
    [x, y - 1]
  ].filter(([nx, ny]) => inBounds(nx, ny));
}

export function getTile(city, x, y) {
  return city.tiles[idx(x, y)];
}

export function buildingAt(city, x, y) {
  return city.buildings.find((b) => b.x === x && b.y === y) || null;
}

export function isRoad(city, x, y) {
  return buildingAt(city, x, y)?.type === "road";
}

export function adjacentToRoad(city, x, y) {
  return neighbors(x, y).some(([nx, ny]) => isRoad(city, nx, ny));
}

function roadStarts(city, x, y) {
  if (isRoad(city, x, y)) return [[x, y]];
  return neighbors(x, y).filter(([nx, ny]) => isRoad(city, nx, ny));
}

export function walkRoads(city, x, y, range = WALKER_RANGE) {
  const starts = roadStarts(city, x, y);
  const seen = new Set();
  const queue = [];
  for (const [sx, sy] of starts) {
    const key = `${sx},${sy}`;
    seen.add(key);
    queue.push([sx, sy, 0]);
  }
  const covered = [];
  while (queue.length) {
    const [cx, cy, dist] = queue.shift();
    covered.push([cx, cy]);
    if (dist >= range) continue;
    for (const [nx, ny] of neighbors(cx, cy)) {
      if (!isRoad(city, nx, ny)) continue;
      const key = `${nx},${ny}`;
      if (seen.has(key)) continue;
      seen.add(key);
      queue.push([nx, ny, dist + 1]);
    }
  }
  return covered;
}

export function housesReachedBy(city, x, y, range = WALKER_RANGE) {
  const roads = walkRoads(city, x, y, range);
  const roadSet = new Set(roads.map(([rx, ry]) => `${rx},${ry}`));
  return city.buildings.filter((b) => {
    if (b.type !== "housing") return false;
    if (Math.abs(b.x - x) + Math.abs(b.y - y) <= 2) return true;
    return neighbors(b.x, b.y).some(([nx, ny]) => roadSet.has(`${nx},${ny}`));
  });
}

export function connectedTo(city, from, type) {
  const roads = new Set(walkRoads(city, from.x, from.y, 40).map(([x, y]) => `${x},${y}`));
  return city.buildings.filter((b) => {
    if (b.type !== type) return false;
    if (Math.abs(b.x - from.x) + Math.abs(b.y - from.y) <= 1) return true;
    return neighbors(b.x, b.y).some(([nx, ny]) => roads.has(`${nx},${ny}`));
  });
}

export function workersAvailable(city) {
  if (city.population <= 0) return 0;
  return Math.max(2, Math.round(city.population * 0.5));
}

export function laborReport(city) {
  const needed = {};
  for (const cat of LABOR_CATS) needed[cat.id] = 0;
  for (const b of city.buildings) {
    const def = BUILDINGS[b.type];
    if (def?.labor) needed[def.labor] += def.jobs || 0;
  }
  const available = workersAvailable(city);
  const assigned = { ...city.laborAssigned };
  const employed = Object.values(assigned).reduce((s, n) => s + n, 0);
  return {
    available,
    needed,
    assigned,
    employed,
    unemployed: Math.max(0, available - employed),
    unemploymentRate: available ? Math.max(0, available - employed) / available : 0,
    shortage: Math.max(0, Object.values(needed).reduce((s, n) => s + n, 0) - employed)
  };
}

export function unemploymentPercent(city) {
  return Math.round(laborReport(city).unemploymentRate * 100);
}

export function taxDiscontent(city) {
  const tax = TAX_RATES[city.taxRate] || TAX_RATES.normal;
  const unemployment = laborReport(city).unemploymentRate;
  return Math.round(tax.rate * 100 * (0.6 + unemployment * 4) * 10) / 10;
}

export function taxDisgruntled(city) {
  return taxDiscontent(city) >= 8;
}

export function taxMood(city) {
  const tax = TAX_RATES[city.taxRate] || TAX_RATES.normal;
  if (tax.rate === 0) return 8;
  return Math.round(3 - taxDiscontent(city));
}

export function disgruntledTaxRate(unemploymentRate) {
  for (const tax of Object.values(TAX_RATES)) {
    const discontent = tax.rate * 100 * (0.6 + unemploymentRate * 4);
    if (discontent >= 8) return tax;
  }
  return null;
}

const GOOD_VALUE = {
  wheat: 2,
  olives: 3,
  grapes: 2,
  clay: 1,
  timber: 2,
  iron: 3,
  pottery: 4,
  furniture: 5,
  oil: 5,
  wine: 6,
  art: 6,
  ironware: 5,
  weapons: 5
};

export function cityEconomy(city) {
  const people = Math.max(1, city.population || 0);
  const labor = laborReport(city);
  const tax = TAX_RATES[city.taxRate] || TAX_RATES.normal;
  const foodChoices = ["wheat", "olives", "grapes"].filter((key) => (city.resources[key] || 0) > 0).length;
  const food = (city.resources.wheat || 0) + (city.resources.olives || 0);
  const goods =
    (city.resources.pottery || 0) +
    (city.resources.furniture || 0) +
    (city.resources.oil || 0) +
    (city.resources.wine || 0) +
    (city.resources.art || 0) +
    (city.resources.ironware || 0);
  let gdp = city.resources.coins || 0;
  for (const [key, value] of Object.entries(GOOD_VALUE)) gdp += (city.resources[key] || 0) * value;
  const foodPerCapita = food / people;
  const goodsPerCapita = goods / people;
  const gdpPerCapita = gdp / people;
  const outputRate = Math.max(0.5, 1 - tax.rate * (1.4 + labor.unemploymentRate * 2));
  let attraction = 36;
  attraction += Math.min(18, foodPerCapita * 10);
  attraction += foodChoices * 6;
  attraction += Math.min(14, gdpPerCapita * 0.35);
  attraction += Math.min(8, goodsPerCapita * 4);
  attraction -= taxDiscontent(city);
  attraction -= labor.unemploymentRate * 24;
  attraction += ((city.health || 5) - 5) * 1.5;
  if (city.wageRate === "high") attraction += 3;
  if (city.wageRate === "low") attraction -= 4;
  return {
    gdp: Math.round(gdp),
    gdpPerCapita: Math.round(gdpPerCapita * 10) / 10,
    foodPerCapita: Math.round(foodPerCapita * 100) / 100,
    goodsPerCapita: Math.round(goodsPerCapita * 100) / 100,
    foodChoices,
    outputRate: Math.round(outputRate * 100) / 100,
    attraction: Math.max(0, Math.min(100, Math.round(attraction))),
    taxRate: tax.rate,
    unemploymentRate: labor.unemploymentRate
  };
}

export function cityAttraction(city) {
  return cityEconomy(city).attraction;
}

export function outputRate(city) {
  return cityEconomy(city).outputRate;
}

export function assignLabor(city) {
  const needed = {};
  for (const cat of LABOR_CATS) needed[cat.id] = 0;
  for (const b of city.buildings) {
    const def = BUILDINGS[b.type];
    if (def?.labor) needed[def.labor] += def.jobs || 0;
  }
  let pool = workersAvailable(city);
  const assigned = {};
  const order = [...LABOR_CATS].sort((a, b) => (city.laborPriority[b.id] || 0) - (city.laborPriority[a.id] || 0));
  for (const cat of order) {
    const take = Math.min(pool, needed[cat.id]);
    assigned[cat.id] = take;
    pool -= take;
  }
  city.laborAssigned = assigned;
  city.laborNeeded = needed;
  return laborReport(city);
}

export function staffRatio(city, building) {
  const def = BUILDINGS[building.type];
  if (!def?.labor || !def.jobs) return 1;
  const need = city.laborNeeded?.[def.labor] || 0;
  if (!need) return 0;
  return Math.min(1, (city.laborAssigned?.[def.labor] || 0) / need);
}

export function desirability(city, x, y) {
  let score = 4;
  for (const b of city.buildings) {
    const dist = Math.abs(b.x - x) + Math.abs(b.y - y);
    if (dist === 0 || dist > 3) continue;
    if (b.type === "garden" || b.type === "temple" || b.type === "theater") score += 2;
    if (b.type === "wheat" || b.type === "claypit" || b.type === "ironmine") score -= 1;
    if (b.type === "prefecture") score += 1;
  }
  if (adjacentToRoad(city, x, y)) score += 1;
  return Math.max(0, Math.min(10, score));
}

function addService(house, key, amount = 1) {
  house.services[key] = (house.services[key] || 0) + amount;
}

export function computeHouseServices(city) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  for (const house of houses) {
    house.services = {
      road: adjacentToRoad(city, house.x, house.y),
      water: 0,
      food: 0,
      religion: 0,
      pottery: 0,
      furniture: 0,
      oil: 0,
      entertainment: 0,
      health: 0,
      education: 0,
      safety: 0,
      tax: 0,
      desirability: desirability(city, house.x, house.y)
    };
  }

  for (const b of city.buildings) {
    const def = BUILDINGS[b.type];
    const staffed = staffRatio(city, b) >= 0.5 || !def.labor;
    if (b.type === "well") {
      for (const house of houses) {
        if (Math.abs(house.x - b.x) + Math.abs(house.y - b.y) <= 2) addService(house, "water", 1);
      }
    }
    if (!staffed) continue;
    const reached = housesReachedBy(city, b.x, b.y, b.type === "fountain" ? 18 : WALKER_RANGE);
    if (b.type === "fountain") {
      for (const house of reached) addService(house, "water", 2);
    }
    if (b.type === "market" && b.marketFood) {
      for (const house of reached) {
        addService(house, "food", b.marketFood >= 2 ? 2 : 1);
        if (b.marketPottery) addService(house, "pottery", 1);
        if (b.marketFurniture) addService(house, "furniture", 1);
        if (b.marketOil) addService(house, "oil", 1);
      }
    }
    if (b.type === "temple") {
      for (const house of reached) addService(house, "religion", 1);
    }
    if (b.type === "theater" && city.actors > 0) {
      for (const house of reached) addService(house, "entertainment", 1);
    }
    if (b.type === "amphitheater" && city.gladiators > 0) {
      for (const house of reached) addService(house, "entertainment", 1);
    }
    if (b.type === "barber" || b.type === "clinic") {
      for (const house of reached) addService(house, "health", 1);
    }
    if (b.type === "baths" && reached.some((h) => h.services.water > 0)) {
      for (const house of reached) addService(house, "health", 1);
    }
    if (b.type === "hospital") {
      for (const house of reached) addService(house, "health", 1);
    }
    if (b.type === "school" || b.type === "library") {
      for (const house of reached) addService(house, "education", 1);
    }
    if (b.type === "prefecture") {
      for (const house of reached) addService(house, "safety", 1);
    }
    if (b.type === "forum" || b.type === "senate") {
      for (const house of reached) addService(house, "tax", 1);
    }
  }
  return houses;
}

function meetsNeed(house, need) {
  if (need.road && !house.services.road) return false;
  for (const [key, value] of Object.entries(need)) {
    if (key === "road") continue;
    if ((house.services[key] || 0) < value) return false;
  }
  if (house.level >= 6 && house.services.desirability < 5) return false;
  if (house.level >= 7 && house.services.desirability < 6) return false;
  return true;
}

export function evolveHousing(city, notes) {
  const houses = computeHouseServices(city);
  for (const house of houses) {
    let level = house.level || 0;
    while (level < HOUSE_LEVELS.length - 1 && meetsNeed({ ...house, level: level + 1 }, HOUSE_LEVELS[level + 1].need)) {
      level += 1;
    }
    while (level > 0 && !meetsNeed(house, HOUSE_LEVELS[level].need)) {
      level -= 1;
    }
    if (level > (house.level || 0)) notes.push(`A house in ${city.name} evolved to ${HOUSE_LEVELS[level].name}.`);
    if (level < (house.level || 0)) notes.push(`A house in ${city.name} fell back to ${HOUSE_LEVELS[level].name}.`);
    house.level = level;
    house.cap = HOUSE_LEVELS[level].cap;
  }
}

export function recountCity(city) {
  let housing = 0;
  let population = 0;
  for (const b of city.buildings) {
    if (b.type !== "housing") continue;
    const level = HOUSE_LEVELS[b.level || 0];
    b.cap = level.cap;
    housing += level.cap;
    population += b.residents || 0;
    if ((b.residents || 0) > level.cap) b.residents = level.cap;
  }
  city.housing = housing;
  city.population = city.buildings.filter((b) => b.type === "housing").reduce((s, b) => s + (b.residents || 0), 0);
}

function takeStock(city, key, amount) {
  const have = city.resources[key] || 0;
  const used = Math.min(have, amount);
  city.resources[key] = have - used;
  return used;
}

function deliverToStorage(city, from, key, amount, storageType) {
  if (amount <= 0) return 0;
  const stores = connectedTo(city, from, storageType);
  if (!stores.length) return 0;
  city.resources[key] = (city.resources[key] || 0) + amount;
  return amount;
}

export function runIndustry(city, notes) {
  const harvestBonus = city.gods.ceres >= 70 ? 1.25 : city.gods.ceres <= 30 ? 0.7 : 1;
  const produced = outputRate(city);
  for (const b of city.buildings) {
    const def = BUILDINGS[b.type];
    const staff = staffRatio(city, b);
    if (staff <= 0 && def.labor) continue;
    const scale = (def.labor ? staff : 1) * produced;
    if (b.type === "wheat") {
      const grown = Math.round((def.wheat + (getTile(city, b.x, b.y).terrain === "fertile" ? 2 : 0)) * scale * harvestBonus);
      const stored = deliverToStorage(city, b, "wheat", grown, "granary");
      if (stored) notes.push(`${city.name} stored ${stored} wheat.`);
      else if (grown) notes.push(`${city.name} wheat spoiled: no granary on the road net.`);
    }
    if (b.type === "olives") {
      const grown = Math.round(def.olives * scale * harvestBonus);
      const stored = deliverToStorage(city, b, "olives", grown, "granary");
      if (stored) notes.push(`${city.name} stored ${stored} olives.`);
    }
    if (b.type === "claypit") deliverToStorage(city, b, "clay", Math.round(def.clay * scale), "warehouse");
    if (b.type === "timberyard") deliverToStorage(city, b, "timber", Math.round(def.timber * scale), "warehouse");
    if (b.type === "ironmine") deliverToStorage(city, b, "iron", Math.round(def.iron * scale), "warehouse");
    if (b.type === "vineyard") {
      const grown = Math.round(def.grapes * scale * harvestBonus);
      deliverToStorage(city, b, "grapes", grown, "granary");
    }
    if (b.type === "wharf") {
      const fish = Math.round((def.fish || 0) * scale);
      deliverToStorage(city, b, "wheat", fish, "granary");
      if (fish) notes.push(`${city.name} wharf landed fish, stored as food.`);
    }
    if (b.type === "stables") {
      city.resources.horses = Math.min(20, (city.resources.horses || 0) + Math.max(1, Math.round((def.horses || 1) * scale)));
    }
    if (b.type === "dock" && staffRatio(city, b) >= 0.5) {
      city.resources.coins += 2;
      notes.push(`${city.name} dock earned 2 coins from sea trade.`);
    }
  }

  const workshops = [
    ["pottery", "clay", "pottery"],
    ["furniture", "timber", "furniture"],
    ["oilworks", "olives", "oil"],
    ["weaponsmith", "iron", "weapons"],
    ["wineworks", "grapes", "wine"],
    ["artstudio", "clay", "art"],
    ["ironworks", "iron", "ironware"],
    ["navyyard", "timber", "ships"]
  ];
  for (const [type, raw] of workshops) {
    for (const b of city.buildings.filter((x) => x.type === type)) {
      const def = BUILDINGS[type];
      const staff = staffRatio(city, b);
      if (staff < 0.4) continue;
      if (!connectedTo(city, b, "warehouse").length) {
        notes.push(`${city.name} ${def.name.toLowerCase()} has no warehouse on its roads.`);
        continue;
      }
      let can = true;
      for (const [key, need] of Object.entries(def.consumes || {})) {
        if ((city.resources[key] || 0) < need) can = false;
      }
      if (!can) continue;
      for (const [key, need] of Object.entries(def.consumes || {})) takeStock(city, key, need);
      const madeKey = type === "oilworks" ? "oil" : type === "weaponsmith" ? "weapons" : type === "wineworks" ? "wine" : type === "artstudio" ? "art" : type === "ironworks" ? "ironware" : type === "navyyard" ? "ships" : type;
      const made = Math.max(1, Math.round((def[madeKey] || 1) * staff * produced));
      city.resources[madeKey] = (city.resources[madeKey] || 0) + made;
      notes.push(`${city.name} made ${made} ${madeKey}.`);
    }
  }

  city.resources.food = (city.resources.wheat || 0) + (city.resources.olives || 0);
}

export function runMarkets(city, notes) {
  city.actors = 0;
  city.gladiators = 0;
  for (const b of city.buildings) {
    if (b.type === "actor" && staffRatio(city, b) >= 0.5) city.actors += 1;
    if (b.type === "gladiator" && staffRatio(city, b) >= 0.5) city.gladiators += 1;
  }
  for (const market of city.buildings.filter((b) => b.type === "market")) {
    market.marketFood = 0;
    market.marketPottery = false;
    market.marketFurniture = false;
    market.marketOil = false;
    if (staffRatio(city, market) < 0.5) continue;
    const granaries = connectedTo(city, market, "granary");
    const warehouses = connectedTo(city, market, "warehouse");
    if (granaries.length) {
      const food = (city.resources.wheat || 0) + (city.resources.olives || 0);
      market.marketFood = city.resources.wheat && city.resources.olives ? 2 : food > 0 ? 1 : 0;
    }
    if (warehouses.length) {
      market.marketPottery = (city.resources.pottery || 0) > 0;
      market.marketFurniture = (city.resources.furniture || 0) > 0;
      market.marketOil = (city.resources.oil || 0) > 0;
      market.marketWine = (city.resources.wine || 0) > 0;
    }
  }
  if (city.buildings.some((b) => b.type === "market" && b.marketFood)) {
    notes.push(`${city.name} markets distributed food to houses on their routes.`);
  }
}

export function feedPeople(city, notes) {
  recountCity(city);
  const eatWheat = Math.ceil(city.population / 5);
  const eatOlives = city.population >= 8 ? Math.ceil(city.population / 10) : 0;
  if (city.population <= 0) return;
  const gotWheat = takeStock(city, "wheat", eatWheat);
  const gotOlives = takeStock(city, "olives", eatOlives);
  city.resources.food = (city.resources.wheat || 0) + (city.resources.olives || 0);
  if (gotWheat >= eatWheat) {
    notes.push(`${city.name} ate ${gotWheat} wheat${gotOlives ? ` and ${gotOlives} olives` : ""}.`);
    if (gotOlives) city.health = Math.min(10, city.health + 1);
  } else {
    city.health = Math.max(0, city.health - 2);
    city.unrest = Math.min(10, city.unrest + 2);
    notes.push(`${city.name} ran short of food.`);
  }
}

export function updateGods(city, notes) {
  for (const god of GODS) {
    const temples = city.buildings.filter((b) => b.type === "temple" && b.god === god.id && staffRatio(city, b) >= 0.4);
    if (temples.length) city.gods[god.id] = Math.min(100, city.gods[god.id] + 4 + temples.length);
    else city.gods[god.id] = Math.max(0, city.gods[god.id] - 3);
  }
  const avg = averageGods(city);
  city.godMood = avg;
  if (city.gods.ceres <= 25) notes.push(`Ceres is angry with ${city.name}. Harvests suffer.`);
  if (city.gods.neptune >= 70) city.health = Math.min(10, city.health + 1);
  if (city.gods.venus <= 25) city.unrest = Math.min(10, city.unrest + 1);
  if (avg >= 65) {
    city.health = Math.min(10, city.health + 1);
    notes.push(`The gods are pleased with ${city.name}.`);
  } else if (avg <= 35) {
    city.health = Math.max(0, city.health - 1);
    notes.push(`The gods are displeased with ${city.name}.`);
  }
}

export function averageGods(city) {
  return Math.round(GODS.reduce((s, g) => s + city.gods[g.id], 0) / GODS.length);
}

export function updateHealthCrime(city, notes) {
  const houses = city.buildings.filter((b) => b.type === "housing" && (b.residents || 0) > 0);
  const watered = houses.filter((h) => (h.services?.water || 0) > 0).length;
  const healthy = houses.filter((h) => (h.services?.health || 0) > 0).length;
  const safe = houses.filter((h) => (h.services?.safety || 0) > 0).length;
  if (houses.length) {
    city.sanitation = Math.round((watered / houses.length) * 10);
    if (watered < houses.length) {
      city.health = Math.max(0, city.health - 1);
      notes.push(`${city.name} has houses without water.`);
    } else {
      city.health = Math.min(10, city.health + 1);
    }
    if (healthy === houses.length) city.health = Math.min(10, city.health + 1);
    city.crime = Math.max(0, Math.min(10, 2 + houses.length - safe * 2 - (city.festivalThisTurn ? 2 : 0) - (city.partyThisTurn ? 1 : 0)));
    if (city.crime >= 5) {
      city.unrest = Math.min(10, city.unrest + 1);
      notes.push(`Crime is high in ${city.name}.`);
    }
    const engineers = city.buildings.filter((b) => b.type === "engineer" && staffRatio(city, b) >= 0.5).length;
    city.risk = Math.max(0, houses.length - engineers * 3);
  } else {
    city.sanitation = 5;
    city.crime = 0;
    city.risk = 0;
  }
  if (city.health <= 3 && city.population > 0 && !city.buildings.some((b) => b.type === "hospital" && staffRatio(city, b) >= 0.5)) {
    notes.push(`Sickness is spreading in ${city.name}.`);
    city.unrest = Math.min(10, city.unrest + 1);
  }
}

export function collectTaxesAndWages(city, notes) {
  const tax = TAX_RATES[city.taxRate];
  const wage = WAGE_RATES[city.wageRate];
  let taxedPeople = 0;
  for (const house of city.buildings.filter((b) => b.type === "housing")) {
    if ((house.services?.tax || 0) > 0) taxedPeople += house.residents || 0;
  }
  const mercury = city.gods.mercury >= 70 ? 1.15 : 1;
  const income = Math.round(taxedPeople * 8 * tax.rate * mercury);
  city.resources.coins += income;
  if (income) notes.push(`${city.name} collected ${income} coins from ${taxedPeople} taxed residents.`);
  else if (city.population > 0) notes.push(`${city.name} collected little tax: forums are not reaching houses.`);

  const workers = laborReport(city).employed;
  const payroll = Math.ceil(workers / 2) * wage.pay;
  if (city.resources.coins >= payroll) {
    city.resources.coins -= payroll;
    if (payroll) notes.push(`${city.name} paid ${payroll} coins in wages.`);
    city.unpaidWages = false;
  } else {
    city.unpaidWages = true;
    city.resources.coins = 0;
    notes.push(`${city.name} could not pay wages.`);
  }
}

export function citySentiment(city) {
  const tax = TAX_RATES[city.taxRate];
  const wage = WAGE_RATES[city.wageRate];
  const labor = laborReport(city);
  const economy = cityEconomy(city);
  let sentiment = 40 + taxMood(city) + wage.sentiment;
  sentiment += Math.round((economy.foodPerCapita - 0.25) * 14);
  sentiment += economy.foodChoices * 3;
  sentiment += Math.round((economy.gdpPerCapita - 6) * 0.35);
  sentiment += Math.round((economy.outputRate - 0.85) * 20);
  if (city.housing > city.population) sentiment += Math.round(economy.attraction / 20);
  sentiment -= Math.round(labor.unemploymentRate * 20);
  if (taxDisgruntled(city)) sentiment -= Math.round(4 + labor.unemploymentRate * 10);
  sentiment += Math.round(((city.health || 5) - 5) * 1.2);
  sentiment -= Math.round((city.crime || 0) * 0.8);
  sentiment += Math.round(((city.godMood || 50) - 50) / 8);
  if (city.unpaidWages) sentiment -= 8 + Math.round(labor.unemploymentRate * 6);
  if (city.partyThisTurn) sentiment += 2 + economy.foodChoices;
  if (city.festivalThisTurn) sentiment += 3 + Math.round(economy.goodsPerCapita * 2);
  const houses = city.buildings.filter((b) => b.type === "housing");
  const fun = houses.filter((h) => (h.services?.entertainment || 0) > 0).length;
  if (houses.length) sentiment += Math.round((fun / houses.length) * 6);
  sentiment += Math.round(((city.luxury || 0) - (city.poverty || 0)) / 12);
  if ((city.luxury || 0) >= 55 && (city.poverty || 0) >= 50) sentiment -= Math.round(economy.gdpPerCapita / 8);
  city.sentiment = Math.max(0, Math.min(100, Math.round(sentiment)));
  return city.sentiment;
}

export function updateLuxuryPoverty(city, notes) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  const labor = laborReport(city);
  const rich = houses.filter((h) => (h.level || 0) >= 7).length;
  const poor = houses.filter((h) => (h.level || 0) <= 3).length;
  const economy = cityEconomy(city);
  let luxury = 6 + rich * 10;
  luxury += Math.min(16, economy.goodsPerCapita * 8);
  luxury += Math.min(12, economy.gdpPerCapita * 0.25);
  luxury += economy.foodChoices * 2;
  if (city.buildings.some((b) => b.type === "garden")) luxury += 4;
  if (houses.length) luxury += Math.round((houses.filter((h) => (h.services?.entertainment || 0) > 0).length / houses.length) * 8);
  if (city.wageRate === "high") luxury += 3;
  city.luxury = Math.max(0, Math.min(100, Math.round(luxury)));

  let poverty = 10 + poor * 7 + labor.unemploymentRate * 28;
  poverty += Math.max(0, 0.35 - economy.foodPerCapita) * 30;
  poverty += taxDiscontent(city) * 0.6;
  poverty += Math.max(0, 8 - economy.gdpPerCapita);
  if (city.wageRate === "low") poverty += 6 + labor.unemploymentRate * 8;
  poverty += (city.crime || 0) * 1.2;
  poverty += Math.max(0, 5 - (city.health || 0)) * 2;
  city.poverty = Math.max(0, Math.min(100, Math.round(poverty)));

  if (city.poverty >= 55) {
    city.health = Math.max(0, city.health - 1);
    city.crime = Math.min(10, (city.crime || 0) + 1);
    notes.push(`Poverty is hurting health and safety in ${city.name}.`);
  }
  if (city.luxury >= 60) {
    notes.push(`Luxury is lifting trade and pride in ${city.name}.`);
  }
  if (city.luxury >= 55 && city.poverty >= 50) {
    city.unrest = Math.min(10, city.unrest + 1);
    notes.push(`The gap between luxury and poverty is stirring unrest in ${city.name}.`);
  }
}

export function recordHistory(state, city) {
  const labor = laborReport(city);
  const houses = city.buildings.filter((b) => b.type === "housing");
  city.history = city.history || [];
  city.history.push({
    season: state.season,
    population: city.population,
    food: city.resources.food || 0,
    wheat: city.resources.wheat || 0,
    coins: city.resources.coins || 0,
    health: city.health,
    water: city.sanitation || 0,
    education: houses.length ? houses.filter((h) => (h.services?.education || 0) > 0).length : 0,
    employed: labor.employed,
    unemployed: labor.unemployed,
    unemploymentRate: Math.round(labor.unemploymentRate * 100),
    taxDiscontent: taxDiscontent(city),
    gdp: cityEconomy(city).gdp,
    attraction: cityAttraction(city),
    industry: (city.resources.pottery || 0) + (city.resources.furniture || 0) + (city.resources.oil || 0) + (city.resources.weapons || 0) + (city.resources.wine || 0) + (city.resources.art || 0) + (city.resources.ironware || 0),
    farm: (city.resources.wheat || 0) + (city.resources.olives || 0) + (city.resources.grapes || 0),
    army: (city.resources.weapons || 0) + (city.resources.horses || 0),
    navy: city.resources.ships || 0,
    trade: city.resources.coins || 0,
    goods: (city.resources.pottery || 0) + (city.resources.furniture || 0) + (city.resources.oil || 0) + (city.resources.wine || 0) + (city.resources.art || 0),
    tax: city.resources.coins || 0,
    entertainment: houses.filter((h) => (h.services?.entertainment || 0) > 0).length,
    construction: city.buildings.length,
    fire: city.risk || 0,
    luxury: city.luxury || 0,
    poverty: city.poverty || 0,
    gods: city.godMood || 50,
    sentiment: city.sentiment || 50
  });
  city.history = city.history.slice(-24);
}

export function migrate(city, notes) {
  recountCity(city);
  const sentiment = citySentiment(city);
  const attraction = cityAttraction(city);
  const economy = cityEconomy(city);
  const labor = laborReport(city);
  const vacancy = city.housing - city.population;
  const jobsOpen = Math.max(0, Object.values(city.laborNeeded || {}).reduce((s, n) => s + n, 0) - labor.available);

  if (vacancy > 0 && attraction >= 55 && economy.foodPerCapita >= 0.2 && (jobsOpen > 0 || attraction >= 70)) {
    let arrive = attraction >= 75 ? 4 : 2;
    arrive = Math.min(arrive, vacancy);
    let left = arrive;
    for (const house of city.buildings.filter((b) => b.type === "housing")) {
      const space = (house.cap || 3) - (house.residents || 0);
      const add = Math.min(space, left);
      house.residents = (house.residents || 0) + add;
      left -= add;
      if (left <= 0) break;
    }
    const settled = arrive - left;
    if (settled) notes.push(`${settled} newcomers settled in ${city.name}. Attraction ${attraction}, food choices ${economy.foodChoices}, open jobs ${jobsOpen}.`);
  } else if (vacancy > 0) {
    notes.push(`Newcomers stayed away from ${city.name}. Attraction ${attraction}. They want varied food, fair taxes, wages, and work.`);
  }

  if (city.population > 0 && (attraction <= 38 || city.resources.food <= 0 || (labor.unemploymentRate >= 0.2 && attraction < 50) || taxDisgruntled(city))) {
    let leave = attraction <= 30 || city.resources.food <= 0 ? 3 : 1;
    for (const house of city.buildings.filter((b) => b.type === "housing")) {
      const gone = Math.min(house.residents || 0, leave);
      house.residents -= gone;
      leave -= gone;
      if (leave <= 0) break;
    }
    notes.push(`People left ${city.name}. Sentiment ${sentiment}.`);
  }
  recountCity(city);
}

export function cityRatings(city) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  const labor = laborReport(city);
  const avgLevel = houses.length ? houses.reduce((s, h) => s + (h.level || 0), 0) / houses.length : 0;
  return {
    living: Math.round((city.sentiment || 50) / 10),
    sentiment: city.sentiment || 50,
    health: city.health,
    sanitation: city.sanitation || 0,
    entertainment: houses.length ? Math.round((houses.filter((h) => (h.services?.entertainment || 0) > 0).length / houses.length) * 10) : 0,
    safety: Math.max(0, 10 - (city.crime || 0)),
    gods: city.godMood || 50,
    jobs: Math.max(0, Object.values(city.laborNeeded || {}).reduce((s, n) => s + n, 0) - labor.employed),
    labor,
    avgLevel: Math.round(avgLevel * 10) / 10,
    crime: city.crime || 0,
    luxury: city.luxury || 0,
    poverty: city.poverty || 0,
    fire: city.risk || 0
  };
}

export function tickCity(state, city) {
  const notes = [];
  assignLabor(city);
  runIndustry(city, notes);
  runMarkets(city, notes);
  computeHouseServices(city);
  feedPeople(city, notes);
  updateGods(city, notes);
  evolveHousing(city, notes);
  computeHouseServices(city);
  updateHealthCrime(city, notes);
  collectTaxesAndWages(city, notes);
  updateLuxuryPoverty(city, notes);
  migrate(city, notes);
  recordHistory(state, city);
  city.health = Math.max(0, Math.min(10, city.health));
  city.unrest = Math.max(0, Math.min(10, city.unrest));
  city.resources.food = (city.resources.wheat || 0) + (city.resources.olives || 0);

  if (city.tributeTo) {
    const overlord = state.cities[city.tributeTo];
    if ((city.resources.pottery || 0) >= 1) {
      city.resources.pottery -= 1;
      overlord.resources.pottery = (overlord.resources.pottery || 0) + 1;
      notes.push(`${city.name} paid 1 pottery in tribute to ${overlord.name}.`);
    } else if ((city.resources.coins || 0) >= 4) {
      city.resources.coins -= 4;
      overlord.resources.coins += 4;
      notes.push(`${city.name} paid 4 coins in tribute to ${overlord.name}.`);
    } else {
      city.unrest = Math.min(10, city.unrest + 1);
      notes.push(`${city.name} could not pay tribute.`);
    }
  }
  return notes;
}
