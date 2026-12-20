import {
  BASIC_GOODS,
  BUILDINGS,
  COLS,
  EQUITE_LABOR,
  EXOTIC_GOODS,
  FOOD_TYPES,
  GODS,
  HOUSE_LEVELS,
  LABOR_CATS,
  LUXURY_GOODS,
  ROWS,
  SERVICE_RANGE,
  TAX_RATES,
  WAGE_RATES,
  WALKER_RANGE,
  JOB_RANGE
} from "./data.js";

export function idx(x, y) {
  return y * COLS + x;
}

export function inBounds(x, y) {
  return x >= 0 && y >= 0 && x < COLS && y < ROWS;
}

export function neighbors(x, y, diagonal = false) {
  const dirs = [
    [x + 1, y],
    [x - 1, y],
    [x, y + 1],
    [x, y - 1]
  ];
  if (diagonal) dirs.push([x + 1, y + 1], [x + 1, y - 1], [x - 1, y + 1], [x - 1, y - 1]);
  return dirs.filter(([nx, ny]) => inBounds(nx, ny));
}

export function getTile(city, x, y) {
  return city.tiles[idx(x, y)];
}

export function buildingAt(city, x, y) {
  return city.buildings.find((b) => b.x === x && b.y === y) || null;
}

export function isRoad(city, x, y) {
  const type = buildingAt(city, x, y)?.type;
  return type === "road" || type === "plaza";
}

export function adjacentToRoad(city, x, y) {
  return neighbors(x, y, true).some(([nx, ny]) => isRoad(city, nx, ny));
}

function roadStarts(city, x, y) {
  if (isRoad(city, x, y)) return [[x, y]];
  return neighbors(x, y, true).filter(([nx, ny]) => isRoad(city, nx, ny));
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
    for (const [nx, ny] of neighbors(cx, cy, true)) {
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

export function workerPools(city) {
  let plebs = 0;
  let equites = 0;
  for (const house of city.buildings.filter((b) => b.type === "housing")) {
    const residents = house.residents || 0;
    const level = house.level || 0;
    if (level >= 7) continue;
    if (level >= 4) equites += residents;
    else plebs += residents;
  }
  if (city.population > 0 && plebs + equites === 0) plebs = Math.max(2, Math.round(city.population * 0.5));
  return { plebs, equites, total: plebs + equites };
}

export function workersAvailable(city) {
  return workerPools(city).total;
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
  const stores = city.resources || {};
  const foodChoices = ["wheat", "olives", "grapes"].filter((key) => (stores[key] || 0) > 0).length;
  const food = (stores.wheat || 0) + (stores.olives || 0);
  const goods =
    (stores.pottery || 0) +
    (stores.furniture || 0) +
    (stores.oil || 0) +
    (stores.wine || 0) +
    (stores.art || 0) +
    (stores.ironware || 0);
  let gdp = stores.coins || 0;
  for (const [key, value] of Object.entries(GOOD_VALUE)) gdp += (stores[key] || 0) * value;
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
  attraction += Math.round((jobAccess(city) - 0.5) * 16);
  if (potteryShortage(city)) attraction -= 10;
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
  const pools = workerPools(city);
  let plebPool = pools.plebs;
  let equitePool = pools.equites;
  const assigned = {};
  const order = [...LABOR_CATS].sort((a, b) => (city.laborPriority[b.id] || 0) - (city.laborPriority[a.id] || 0));
  for (const cat of order) {
    const equite = EQUITE_LABOR.includes(cat.id);
    const pool = equite ? equitePool : plebPool;
    const take = Math.min(pool, needed[cat.id]);
    assigned[cat.id] = take;
    if (equite) equitePool -= take;
    else plebPool -= take;
  }
  city.laborAssigned = assigned;
  city.laborNeeded = needed;
  return laborReport(city);
}

export function houseDistance(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

export function jobProximity(city, building) {
  const houses = city.buildings.filter((b) => b.type === "housing" && (b.residents || 0) > 0);
  if (!houses.length) return 1;
  const nearest = Math.min(...houses.map((house) => houseDistance(house, building)));
  if (nearest <= 4) return 1;
  if (nearest <= JOB_RANGE) return 0.65;
  return 0.25;
}

export function jobAccess(city) {
  const houses = city.buildings.filter((b) => b.type === "housing" && (b.residents || 0) > 0);
  const jobs = city.buildings.filter((b) => (BUILDINGS[b.type]?.jobs || 0) > 0);
  if (!houses.length) return 1;
  if (!jobs.length) return 0;
  const covered = houses.filter((house) => jobs.some((job) => houseDistance(house, job) <= JOB_RANGE)).length;
  return covered / houses.length;
}

export function houseCapacity(city, house) {
  const level = house.level || 0;
  const base = HOUSE_LEVELS[level]?.cap || 0;
  if (level >= 7) return 30;
  const wealth = Math.floor((city.luxury || 0) / 25);
  return Math.max(level === 0 ? 8 : base, base + wealth);
}

export function cityDensity(city) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  if (!houses.length) return 0;
  const caps = houses.reduce((sum, house) => sum + houseCapacity(city, house), 0);
  return Math.round(((city.population || 0) / Math.max(1, caps)) * 100) / 100;
}

export function richHouseCount(city) {
  return city.buildings.filter((b) => b.type === "housing" && (b.level || 0) >= 5).length;
}

export const FLOW_GOODS = ["wheat", "vegetables", "olives", "grapes", "clay", "sand", "timber", "iron", "gold", "marble", "pottery", "glass", "furniture", "oil", "wine", "jewelry", "art", "ironware", "weapons", "armor"];

export const GOOD_NEED = {
  wheat: { minLevel: 1, label: "wheat" },
  pottery: { minLevel: 2, label: "pottery" },
  oil: { minLevel: 3, label: "oil" },
  furniture: { minLevel: 5, label: "furniture" },
  wine: { minLevel: 6, label: "wine" },
  art: { minLevel: 10, label: "art" }
};

export const SERVICE_NEED = {
  water: 1,
  food: 1,
  religion: 9,
  entertainment: 8,
  health: 8,
  education: 10
};

export function flowOf(city, good) {
  city.flows = city.flows || {};
  if (!city.flows[good]) city.flows[good] = { produced: 0, imported: 0, exported: 0, used: 0 };
  return city.flows[good];
}

export function recordFlow(city, good, kind, amount) {
  if (!FLOW_GOODS.includes(good) || !amount) return;
  flowOf(city, good)[kind] += amount;
}

export function housesNeeding(city, good) {
  const need = GOOD_NEED[good];
  if (!need) return [];
  return city.buildings.filter((b) => b.type === "housing" && Math.max(b.level || 0, b.heldLevel || 0) >= need.minLevel && (b.residents || 0) > 0);
}

export function goodBalance(city, good) {
  const flow = flowOf(city, good);
  const stock = city.resources?.[good] || 0;
  const need = housesNeeding(city, good).length;
  const supply = flow.produced + flow.imported;
  const overExport = flow.exported > 0 && flow.exported > supply && stock <= Math.max(need, 1);
  const shortage = need > 0 && stock < need;
  return { good, ...flow, stock, need, supply, overExport, shortage: shortage || overExport };
}

export function serviceBalance(city, service) {
  const minLevel = SERVICE_NEED[service];
  const houses = city.buildings.filter((b) => b.type === "housing");
  const needing = houses.filter((h) => Math.max(h.level || 0, h.heldLevel || 0) >= minLevel);
  const covered = needing.filter((h) => (h.services?.[service] || 0) > 0).length;
  return {
    service,
    need: needing.length,
    covered,
    shortage: needing.length > 0 && covered < needing.length
  };
}

export function potteryShortage(city) {
  return goodBalance(city, "pottery").shortage;
}

export function workshopLimit(city, def) {
  let limit = 1;
  for (const [key, need] of Object.entries(def.consumes || {})) {
    if (!need) continue;
    limit = Math.min(limit, (city.resources[key] || 0) / need);
  }
  return Math.max(0, limit);
}

export function staffRatio(city, building) {
  const def = BUILDINGS[building.type];
  if (!def?.labor || !def.jobs) return 1;
  const need = city.laborNeeded?.[def.labor] || 0;
  if (!need) return 0;
  const staff = Math.min(1, (city.laborAssigned?.[def.labor] || 0) / need);
  return staff * jobProximity(city, building);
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
      wine: 0,
      art: 0,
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
    const baseRange = SERVICE_RANGE[b.type] || (b.type === "fountain" || b.type === "reservoir" ? 18 : WALKER_RANGE);
    const range = Math.max(8, Math.round(baseRange * Math.max(0.4, staffRatio(city, b) || 1)));
    const reached = b.type === "circus" || b.type === "basilica" ? houses : housesReachedBy(city, b.x, b.y, range);
    if (b.type === "fountain") {
      for (const house of reached) house.services.water = Math.max(house.services.water, 2);
    }
    if (b.type === "reservoir") {
      for (const house of reached) house.services.water = Math.max(house.services.water, 3);
    }
    if ((b.type === "market" || b.type === "basicmarket" || b.type === "luxurymarket" || b.type === "exoticmarket") && (b.marketFood || b.marketGoods)) {
      for (const house of reached) {
        house.services.food = Math.max(house.services.food, b.marketFood || 0);
        for (const good of [...BASIC_GOODS, ...LUXURY_GOODS, ...EXOTIC_GOODS]) {
          if (b.marketGoods?.[good]) house.services[good] = 1;
        }
      }
    }
    if (b.type === "temple" || b.type === "shrine") {
      for (const house of reached) {
        house.services.gods = house.services.gods || [];
        if (b.god && !house.services.gods.includes(b.god)) house.services.gods.push(b.god);
        house.services.religion = house.services.gods.length;
      }
    }
    if (b.type === "odeum") {
      for (const house of reached) house.services.entertainment = (house.services.entertainment || 0) + 15;
    }
    if (b.type === "theater" && city.actors > 0) {
      for (const house of reached) house.services.entertainment = (house.services.entertainment || 0) + 20;
    }
    if (b.type === "amphitheater" && city.gladiators > 0) {
      for (const house of reached) house.services.entertainment = (house.services.entertainment || 0) + 25;
    }
    if (b.type === "coliseum") {
      const animals = (city.resources.horses || 0) > 0;
      const points = city.gladiators > 0 && animals ? 45 : animals ? 30 : city.gladiators > 0 ? 15 : 0;
      for (const house of reached) house.services.entertainment = (house.services.entertainment || 0) + points;
    }
    if (b.type === "circus" && (city.resources.horses || 0) > 0) {
      for (const house of reached) house.services.entertainment = (house.services.entertainment || 0) + 10;
    }
    if (b.type === "clinic") {
      for (const house of reached) house.services.clinic = 1;
    }
    if (b.type === "hospital") {
      for (const house of reached) house.services.hospital = 1;
    }
    if (b.type === "barber") {
      for (const house of reached) house.services.barber = 1;
    }
    if (b.type === "baths" && reached.some((h) => h.services.water > 0)) {
      for (const house of reached) house.services.baths = 1;
    }
    if (b.type === "barber" || b.type === "clinic" || b.type === "baths" || b.type === "hospital") {
      for (const house of reached) addService(house, "health", 1);
    }
    if (b.type === "school") {
      for (const house of reached) house.services.school = 1;
    }
    if (b.type === "library") {
      for (const house of reached) house.services.library = 1;
    }
    if (b.type === "school" || b.type === "library") {
      for (const house of reached) addService(house, "education", 1);
    }
    if (b.type === "prefecture") {
      for (const house of reached) addService(house, "safety", 1);
    }
    if (b.type === "forum" || b.type === "senate") {
      for (const house of reached) {
        addService(house, "tax", 1);
        addService(house, "justice", 1);
      }
    }
    if (b.type === "basilica") {
      for (const house of reached) addService(house, "justice", 1);
    }
  }
  const walls = city.buildings.filter((b) => b.type === "wall").length;
  for (const house of houses) {
    house.services.basic = BASIC_GOODS.filter((good) => house.services[good]).length;
    house.services.luxury = LUXURY_GOODS.filter((good) => house.services[good]).length;
    house.services.exotic = EXOTIC_GOODS.filter((good) => house.services[good]).length;
    house.services.hygiene = (house.services.barber ? 1 : 0) + (house.services.baths ? 1 : 0);
    house.services.walls = walls >= 4;
    house.services.gods = house.services.gods || [];
  }
  return houses;
}

function cityCanSupply(city, level) {
  const need = HOUSE_LEVELS[level]?.need || {};
  if ((need.basic || 0) > 0 && BASIC_GOODS.every((good) => (city.resources[good] || 0) < 1)) return false;
  if ((need.luxury || 0) > 0 && LUXURY_GOODS.filter((good) => (city.resources[good] || 0) > 0).length < need.luxury) return false;
  if ((need.exotic || 0) > 0 && EXOTIC_GOODS.filter((good) => (city.resources[good] || 0) > 0).length < need.exotic) return false;
  if ((need.food || 0) > 0 && FOOD_TYPES.every((good) => (city.resources[good] || 0) < 1) && (city.resources.wheat || 0) < 1) return false;
  return true;
}

function cityContent(city) {
  return (city.sentiment || 50) >= 45 && (city.crime || 0) < 5;
}

function meetsNeed(house, need) {
  if (!need) return true;
  if (need.road && !house.services.road) return false;
  const calm = house.cityCalm;
  const foodNeed = calm && need.wantFood ? Math.min(need.food || 0, 1) : need.food || 0;
  const basicNeed = calm && need.wantBasic ? Math.min(need.basic || 0, 1) : need.basic || 0;
  if ((house.services.food || 0) < foodNeed) return false;
  if ((house.services.water || 0) < (need.water || 0)) return false;
  if ((house.services.basic || 0) < basicNeed) return false;
  if ((house.services.luxury || 0) < (need.luxury || 0)) return false;
  if ((house.services.exotic || 0) < (need.exotic || 0)) return false;
  if ((house.services.entertainment || 0) < (need.entertainment || 0)) return false;
  if ((house.services.religion || 0) < (need.religion || 0)) return false;
  if (need.clinic && !(house.services.clinic || house.services.hospital)) return false;
  if (need.hospital && !house.services.hospital) return false;
  if ((need.hygiene || 0) === 1 && !(house.services.barber || house.services.baths)) return false;
  if ((need.hygiene || 0) >= 2 && !(house.services.barber && house.services.baths)) return false;
  if (need.education && !(house.services.school || house.services.library)) return false;
  if (need.school && !house.services.school) return false;
  if (need.library && !house.services.library) return false;
  if ((need.justice || 0) > (house.services.justice || 0)) return false;
  if (need.walls && !house.services.walls) return false;
  return true;
}

export function evolveHousing(city, notes) {
  const houses = computeHouseServices(city);
  const calm = cityContent(city);
  for (const house of houses) {
    house.cityCalm = calm;
    house.heldLevel = house.level || 0;
    let level = house.level || 0;
    while (level < HOUSE_LEVELS.length - 1 && meetsNeed({ ...house, level: level + 1 }, HOUSE_LEVELS[level + 1].need) && cityCanSupply(city, level + 1)) {
      level += 1;
    }
    while (level > 0 && !meetsNeed(house, HOUSE_LEVELS[level].need)) {
      level -= 1;
    }
    if (level > (house.level || 0)) notes.push(`A house in ${city.name} evolved to ${HOUSE_LEVELS[level].name}.`);
    if (level < (house.level || 0)) notes.push(`A house in ${city.name} fell back to ${HOUSE_LEVELS[level].name}.`);
    house.level = level;
    house.cap = houseCapacity(city, house);
  }
}

export function recountCity(city) {
  let housing = 0;
  let population = 0;
  for (const b of city.buildings) {
    if (b.type !== "housing") continue;
    b.cap = houseCapacity(city, b);
    housing += b.cap;
    population += b.residents || 0;
    if ((b.residents || 0) > b.cap) b.residents = b.cap;
  }
  city.housing = housing;
  city.population = city.buildings.filter((b) => b.type === "housing").reduce((s, b) => s + (b.residents || 0), 0);
}

function takeStock(city, key, amount) {
  const have = city.resources[key] || 0;
  const used = Math.min(have, amount);
  city.resources[key] = have - used;
  recordFlow(city, key, "used", used);
  return used;
}

function deliverToStorage(city, from, key, amount, storageType) {
  if (amount <= 0) return 0;
  const stores = connectedTo(city, from, storageType);
  if (!stores.length) return 0;
  city.resources[key] = (city.resources[key] || 0) + amount;
  recordFlow(city, key, "produced", amount);
  return amount;
}

export function runIndustry(city, notes) {
  city.clayProduced = 0;
  const harvestBonus = city.gods.ceres >= 70 ? 1.25 : city.gods.ceres <= 30 ? 0.7 : 1;
  const produced = outputRate(city);
  for (const b of city.buildings) {
    const def = BUILDINGS[b.type];
    const staff = staffRatio(city, b);
    if (staff <= 0 && def.labor) continue;
    const scale = (def.labor ? staff : 1) * produced;
    const gods = city.godLevels || {};
    const ceres = gods.ceres || 0;
    const mercury = gods.mercury || 0;
    if (b.type === "wheat") {
      const grown = Math.round((def.wheat + (getTile(city, b.x, b.y).terrain === "fertile" ? 2 : 0)) * scale * harvestBonus * (ceres >= 3 ? 1.12 : 1));
      const stored = deliverToStorage(city, b, "wheat", grown, "granary");
      if (stored) notes.push(`${city.name} stored ${stored} wheat.`);
      else if (grown) notes.push(`${city.name} wheat spoiled: no granary on the road net.`);
    }
    if (b.type === "vegetables") {
      const grown = Math.round((def.vegetables || 6) * scale * harvestBonus * (ceres >= 3 ? 1.12 : 1));
      deliverToStorage(city, b, "vegetables", grown, "granary");
    }
    if (b.type === "olives") {
      const grown = Math.round(def.olives * scale * harvestBonus * (ceres >= 1 ? 1.08 : 1));
      const stored = deliverToStorage(city, b, "olives", grown, "granary");
      if (stored) notes.push(`${city.name} stored ${stored} olives.`);
    }
    if (b.type === "claypit") {
      const clay = Math.round(def.clay * scale * (mercury >= 1 ? 2 : 1));
      const stored = deliverToStorage(city, b, "clay", clay, "warehouse");
      city.clayProduced = (city.clayProduced || 0) + stored;
    }
    if (b.type === "sandpit") deliverToStorage(city, b, "sand", Math.round((def.sand || 6) * scale * (mercury >= 1 ? 2 : 1)), "warehouse");
    if (b.type === "timberyard") deliverToStorage(city, b, "timber", Math.round(def.timber * scale), "warehouse");
    if (b.type === "ironmine") deliverToStorage(city, b, "iron", Math.round(def.iron * scale * (mercury >= 1 ? 2 : 1)), "warehouse");
    if (b.type === "goldmine") deliverToStorage(city, b, "gold", Math.round((def.gold || 4) * scale * (mercury >= 1 ? 2 : 1)), "warehouse");
    if (b.type === "marblequarry") deliverToStorage(city, b, "marble", Math.round((def.marble || 3) * scale * (mercury >= 1 ? 2 : 1)), "warehouse");
    if (b.type === "cattle") deliverToStorage(city, b, "meat", Math.round((BUILDINGS.cattle.meat || 4) * scale), "granary");
    if (b.type === "sheep") deliverToStorage(city, b, "wool", Math.round((BUILDINGS.sheep.wool || 4) * scale), "warehouse");
    if (b.type === "vineyard") {
      const grown = Math.round(def.grapes * scale * harvestBonus * ((city.godLevels?.ceres || 0) >= 1 ? 1.08 : 1));
      deliverToStorage(city, b, "grapes", grown, "warehouse");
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
    ["clothing", "wool", "clothing"],
    ["glassworks", "sand", "glass"],
    ["furniture", "timber", "furniture"],
    ["oilworks", "olives", "oil"],
    ["jewelry", "gold", "jewelry"],
    ["weaponsmith", "iron", "weapons"],
    ["armorworks", "iron", "armor"],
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
      const limit = workshopLimit(city, def);
      if (limit <= 0) {
        const missing = Object.keys(def.consumes || {}).join(" and ");
        notes.push(`${city.name} ${def.name.toLowerCase()} stopped: ${missing} was not produced or imported.`);
        continue;
      }
      for (const [key, need] of Object.entries(def.consumes || {})) {
        takeStock(city, key, Math.max(1, Math.round(need * limit)));
      }
      const madeKey = type === "oilworks" ? "oil" : type === "glassworks" ? "glass" : type === "weaponsmith" ? "weapons" : type === "armorworks" ? "armor" : type === "wineworks" ? "wine" : type === "artstudio" ? "art" : type === "ironworks" ? "ironware" : type === "navyyard" ? "ships" : type;
      const godBoost = madeKey === "wine" && (city.godLevels?.bacchus || 0) >= 1 ? 1.08 : (madeKey === "weapons" || madeKey === "armor") && (city.godLevels?.mars || 0) >= 1 ? 1.11 : 1;
      const made = Math.max(limit < 1 ? 0 : 1, Math.round((def[madeKey] || 1) * staff * produced * limit * godBoost));
      if (!made) continue;
      city.resources[madeKey] = (city.resources[madeKey] || 0) + made;
      if (madeKey !== "ships") recordFlow(city, madeKey, "produced", made);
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
  for (const market of city.buildings.filter((b) => b.type === "market" || b.type === "basicmarket" || b.type === "luxurymarket" || b.type === "exoticmarket")) {
    market.marketFood = 0;
    market.marketGoods = {};
    if (staffRatio(city, market) < 0.5) continue;
    const granaries = connectedTo(city, market, "granary");
    const warehouses = connectedTo(city, market, "warehouse");
    if (granaries.length) {
      market.marketFood = FOOD_TYPES.filter((good) => (city.resources[good] || 0) > 0).length;
    }
    if (warehouses.length) {
      for (const good of [...BASIC_GOODS, ...LUXURY_GOODS, ...EXOTIC_GOODS]) {
        market.marketGoods[good] = (city.resources[good] || 0) > 0;
      }
      market.marketPottery = market.marketGoods.pottery;
      market.marketFurniture = market.marketGoods.furniture;
      market.marketOil = market.marketGoods.oil;
      market.marketWine = market.marketGoods.wine;
      market.marketArt = market.marketGoods.art;
    }
  }
  if (city.buildings.some((b) => b.type === "market" && b.marketFood)) {
    notes.push(`${city.name} markets distributed food to houses on their routes.`);
  }
}

export function feedPeople(city, notes) {
  recountCity(city);
  if (city.population <= 0) return;
  const foods = FOOD_TYPES.filter((good) => (city.resources[good] || 0) > 0);
  const eat = Math.max(1, Math.ceil(city.population / 5));
  let got = 0;
  if (foods.length) {
    const share = Math.ceil(eat / foods.length);
    for (const good of foods) got += takeStock(city, good, share);
  }
  for (const house of city.buildings.filter((b) => b.type === "housing" && (b.residents || 0) > 0)) {
    const level = house.level || 0;
    if (level >= 2) takeStock(city, BASIC_GOODS.find((good) => (city.resources[good] || 0) > 0) || "pottery", 1);
    if (level >= 5) takeStock(city, LUXURY_GOODS.find((good) => (city.resources[good] || 0) > 0) || "furniture", 1);
    if (level >= 10) takeStock(city, EXOTIC_GOODS.find((good) => (city.resources[good] || 0) > 0) || "art", level >= 13 ? 2 : 1);
  }
  city.resources.food = FOOD_TYPES.reduce((sum, good) => sum + (city.resources[good] || 0), 0);
  if (got >= eat) {
    notes.push(`${city.name} ate ${got} food${foods.length > 1 ? ` across ${foods.length} kinds` : ""}.`);
    if (foods.length > 1) city.health = Math.min(10, city.health + 1);
  } else {
    city.health = Math.max(0, city.health - 2);
    city.unrest = Math.min(10, city.unrest + 2);
    notes.push(`${city.name} ran short of food.`);
  }
}

export function godCoverage(city) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  const levels = {};
  for (const god of GODS) {
    const covered = houses.filter((house) => (house.services?.gods || []).includes(god.id)).length;
    levels[god.id] = covered >= 60 ? 3 : covered >= 40 ? 2 : covered >= 20 ? 1 : 0;
  }
  city.godLevels = levels;
  return levels;
}

export function updateGods(city, notes) {
  computeHouseServices(city);
  godCoverage(city);
  for (const god of GODS) {
    const temples = city.buildings.filter((b) => (b.type === "temple" || b.type === "shrine") && b.god === god.id && staffRatio(city, b) >= 0.4);
    if (temples.length) city.gods[god.id] = Math.min(100, city.gods[god.id] + 4 + temples.length);
    else city.gods[god.id] = Math.max(0, city.gods[god.id] - 3);
  }
  if ((city.godLevels?.bacchus || 0) >= 3) city.sentiment = Math.min(100, (city.sentiment || 50) + 2);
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
  const jupiterTax = (city.godLevels?.jupiter || 0) >= 2 ? 1.1 : 1;
  const income = Math.round(taxedPeople * 8 * tax.rate * mercury * jupiterTax);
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

  for (const good of Object.keys(GOOD_NEED)) {
    const balance = goodBalance(city, good);
    if (!balance.shortage) continue;
    let left = Math.max(1, balance.need);
    for (const house of housesNeeding(city, good)) {
      const gone = Math.min(house.residents || 0, left);
      house.residents -= gone;
      left -= gone;
      if (left <= 0) break;
    }
    const why = balance.overExport ? "too much was exported" : "local production and imports did not cover the need";
    notes.push(`People who need ${good} left ${city.name}. ${why}.`);
  }

  for (const service of Object.keys(SERVICE_NEED)) {
    const balance = serviceBalance(city, service);
    if (!balance.shortage) continue;
    let left = 1;
    for (const house of city.buildings.filter((b) => b.type === "housing" && Math.max(b.level || 0, b.heldLevel || 0) >= SERVICE_NEED[service] && (b.services?.[service] || 0) <= 0)) {
      const gone = Math.min(house.residents || 0, left);
      house.residents -= gone;
      left -= gone;
      if (left <= 0) break;
    }
    notes.push(`People left ${city.name} because ${service} did not reach the houses that need it.`);
  }

  if (jobAccess(city) < 0.5 && city.population > 0) {
    notes.push(`${city.name} workers live too far from their jobs.`);
  }

  const foundingCamp = city.population <= 12 && city.buildings.filter((b) => b.type === "housing").length <= 2;
  if (city.population > 0 && (city.resources.food <= 0 || (!foundingCamp && (taxDisgruntled(city) || attraction <= 38 || (labor.unemploymentRate >= 0.2 && attraction < 50))))) {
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

function coverageShare(houses, test) {
  if (!houses.length) return 0;
  return houses.filter(test).length / houses.length;
}

export function prosperityRating(city) {
  if ((city.resources?.coins || 0) < 0) return 0;
  const houses = city.buildings.filter((b) => b.type === "housing" && (b.level || 0) > 0);
  if (!houses.length) return 0;
  const points = houses.reduce((sum, house) => sum + (HOUSE_LEVELS[house.level || 0]?.prosperity || 0), 0);
  return Math.round(points / houses.length);
}

export function cultureRating(city) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  computeHouseServices(city);
  const health =
    coverageShare(houses, (h) => h.services?.barber) * 25 +
    coverageShare(houses, (h) => h.services?.baths) * 25 +
    coverageShare(houses, (h) => h.services?.clinic) * 25 +
    coverageShare(houses, (h) => h.services?.hospital) * 25;
  const religion = GODS.reduce((sum, god) => sum + coverageShare(houses, (h) => (h.services?.gods || []).includes(god.id)) * 20, 0);
  const education = coverageShare(houses, (h) => h.services?.school) * 70 + coverageShare(houses, (h) => h.services?.library) * 30;
  const entertainment =
    coverageShare(houses, (h) => city.buildings.some((b) => b.type === "odeum") && (h.services?.entertainment || 0) >= 15) * 15 +
    coverageShare(houses, (h) => (h.services?.entertainment || 0) >= 20) * 20 +
    coverageShare(houses, (h) => (h.services?.entertainment || 0) >= 25) * 25 +
    coverageShare(houses, (h) => city.buildings.some((b) => b.type === "coliseum")) * 15 +
    coverageShare(houses, (h) => city.buildings.some((b) => b.type === "circus")) * 10;
  const cats = [health, religion, education, Math.min(100, entertainment)];
  const base = Math.min(...cats);
  const bonus = cats.reduce((sum, value) => {
    const gap = value - base;
    return sum + (gap > 20 ? 5 : gap / 4);
  }, 0);
  return Math.max(0, Math.min(100, Math.round(base + bonus)));
}

export function updateSecurity(city) {
  const crime = (city.crime || 0) > 0;
  city.quietMonths = crime ? 0 : (city.quietMonths || 0) + 1;
  if (crime) city.security = Math.max(0, (city.security || 0) - 8);
  else if ((city.quietMonths || 0) >= 6 || (city.security || 0) < 50) city.security = Math.min(securityCap(city), (city.security || 0) + 4);
  else city.security = Math.min(securityCap(city), city.security || 0);
}

function securityCap(city) {
  const walls = city.buildings.filter((b) => b.type === "wall").length;
  if (walls < 4) return 50;
  const unimportant = new Set(["wheat", "vegetables", "olives", "vineyard", "stables", "claypit", "sandpit", "timberyard", "ironmine", "goldmine", "marblequarry", "well", "fountain", "pump", "aqueduct", "garden", "statue", "plaza", "fort", "barracks"]);
  const important = city.buildings.filter((b) => !unimportant.has(b.type) && b.type !== "road" && b.type !== "wall");
  if (!important.length) return 50;
  const protectedCount = important.filter((b) => b.services?.walls || walls >= 8).length;
  return Math.round(50 + 60 * (protectedCount / important.length));
}

export function updateFavour(city, season = 1) {
  city.favor = city.favor ?? 50;
  if (season > 1 && season % 4 === 1) city.favor = Math.max(0, city.favor - 1);
  if ((city.resources.coins || 0) < 0) {
    city.debtMonths = (city.debtMonths || 0) + 1;
    if (city.debtMonths > 2) city.favor = Math.max(0, city.favor - 2);
  } else city.debtMonths = 0;
  if ((city.godLevels?.jupiter || 0) >= 1 && city.favor < 50) city.favor = Math.min(100, city.favor + 0);
}

export function cityRatings(city) {
  const houses = city.buildings.filter((b) => b.type === "housing");
  const labor = laborReport(city);
  const avgLevel = houses.length ? houses.reduce((s, h) => s + (h.level || 0), 0) / houses.length : 0;
  const prosperity = prosperityRating(city);
  const culture = cultureRating(city);
  city.prosperity = prosperity;
  city.culture = culture;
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
    fire: city.risk || 0,
    prosperity,
    culture,
    security: city.security || 0,
    favor: city.favor || 0,
    godLevels: city.godLevels || {}
  };
}

export function cityProblems(city) {
  const speakers = [];
  for (const house of city.buildings.filter((b) => b.type === "housing" && (b.residents || 0) > 0)) {
    if (!house.services?.road) speakers.push({ x: house.x, y: house.y, text: "This house has no road." });
    else if (!(house.services?.water > 0)) speakers.push({ x: house.x, y: house.y, text: "This house has no water." });
    else if (!(house.services?.food > 0)) speakers.push({ x: house.x, y: house.y, text: "This house has no food from a market." });
    else if ((house.level || 0) >= 2 && !(house.services?.basic > 0)) speakers.push({ x: house.x, y: house.y, text: "This house wants basic goods." });
  }
  if ((city.crime || 0) >= 5) {
    const house = city.buildings.find((b) => b.type === "housing");
    if (house) speakers.push({ x: house.x, y: house.y, text: "Crime is high in these streets." });
  }
  if ((city.resources.food || 0) <= 0 && city.population > 0) {
    const granary = city.buildings.find((b) => b.type === "granary");
    if (granary) speakers.push({ x: granary.x, y: granary.y, text: "The granary is empty." });
  }
  return speakers.slice(0, 12);
}

export function tickCity(state, city) {
  const notes = [];
  city.flows = city.flows || {};
  for (const good of FLOW_GOODS) {
    const flow = flowOf(city, good);
    flow.produced = 0;
    flow.used = 0;
  }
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
  recountCity(city);
  migrate(city, notes);
  godCoverage(city);
  updateSecurity(city);
  updateFavour(city, state?.season || 1);
  city.prosperity = prosperityRating(city);
  city.culture = cultureRating(city);
  city.speakers = cityProblems(city);
  city.lastFlows = JSON.parse(JSON.stringify(city.flows || {}));
  for (const good of FLOW_GOODS) {
    const flow = flowOf(city, good);
    flow.imported = 0;
    flow.exported = 0;
  }
  city.clayImported = 0;
  city.potteryExported = 0;
  recordHistory(state, city);
  city.health = Math.max(0, Math.min(10, city.health));
  city.unrest = Math.max(0, Math.min(10, city.unrest));
  city.resources.food = FOOD_TYPES.reduce((sum, good) => sum + (city.resources[good] || 0), 0);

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
