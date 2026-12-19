import { FLOW_GOODS, cityDensity, cityEconomy, cityRatings, disgruntledTaxRate, goodBalance, jobAccess, laborReport, potteryShortage, richHouseCount, serviceBalance, taxDiscontent, taxDisgruntled, unemploymentPercent } from "./sim.js";
import { TAX_RATES } from "./data.js";

export const ADVISORS = [
  { id: "overview", name: "Overview" },
  { id: "education", name: "Education" },
  { id: "health", name: "Health" },
  { id: "labor", name: "Employment" },
  { id: "water", name: "Water" },
  { id: "food", name: "Food" },
  { id: "industry", name: "Industry" },
  { id: "farming", name: "Farming" },
  { id: "trade", name: "Trade" },
  { id: "goods", name: "Workshops" },
  { id: "taxes", name: "Taxes" },
  { id: "entertainment", name: "Shows" },
  { id: "construction", name: "Building" },
  { id: "fire", name: "Fire" },
  { id: "luxury", name: "Luxury" },
  { id: "poverty", name: "Poverty" },
  { id: "gods", name: "Gods" },
  { id: "housing", name: "Housing" },
  { id: "army", name: "Army" },
  { id: "navy", name: "Navy" }
];

function houses(city) {
  return city.buildings.filter((b) => b.type === "housing");
}

function coverage(city, key) {
  const list = houses(city);
  if (!list.length) return 0;
  return Math.round((list.filter((h) => (h.services?.[key] || 0) > 0).length / list.length) * 100);
}

function taxEffects(city) {
  const atSix = disgruntledTaxRate(0.06);
  const atTwentyFour = disgruntledTaxRate(0.24);
  const now = taxDisgruntled(city) ? "People are disgruntled by the current tax." : "The current tax is still tolerated.";
  return `${now} At 6% unemployment, people turn against ${atSix ? `${atSix.name.toLowerCase()} (${Math.round(atSix.rate * 100)}%)` : "no listed tax"}. At 24% unemployment, they turn against ${atTwentyFour ? `${atTwentyFour.name.toLowerCase()} (${Math.round(atTwentyFour.rate * 100)}%)` : "no listed tax"} sooner. Tax discontent rises faster when more workers are idle. Forums must still walk to houses or the tax is lost.`;
}

function employmentEffects(city) {
  return `Unemployment is ${unemploymentPercent(city)}% of workers. The same tax rate causes more discontent when unemployment is high. Open jobs attract newcomers. High unemployment raises poverty and can drive people away.`;
}

function count(city, type) {
  return city.buildings.filter((b) => b.type === type).length;
}

function flowLine(city, good) {
  const balance = goodBalance(city, good);
  return [`${good} balance`, `made ${balance.produced} · in ${balance.imported} · out ${balance.exported} · stock ${balance.stock}${balance.shortage ? " · short" : ""}`];
}

function serviceLine(city, service) {
  const balance = serviceBalance(city, service);
  return [`${service} reach`, `${balance.covered}/${balance.need} houses that need it${balance.shortage ? " · short" : ""}`];
}

function rateStats(city) {
  const economy = cityEconomy(city);
  return [
    ["GDP", economy.gdp],
    ["GDP per person", economy.gdpPerCapita],
    ["Food per person", economy.foodPerCapita],
    ["Goods per person", economy.goodsPerCapita],
    ["Food choices", economy.foodChoices],
    ["Output rate", `${Math.round(economy.outputRate * 100)}%`],
    ["Attraction", economy.attraction]
  ];
}

function linkedEffects(city, extra) {
  const economy = cityEconomy(city);
  return `GDP ${economy.gdp}, ${economy.gdpPerCapita} per person. Output is ${Math.round(economy.outputRate * 100)}% after tax and unemployment. Food choices ${economy.foodChoices}, attraction ${economy.attraction}. ${extra}`;
}

export function advisorReport(city, id) {
  const labor = laborReport(city);
  const list = houses(city);
  const reports = {
    overview: {
      title: "City overview",
      series: "gdp",
      stats: [
        ["People", city.population],
        ["Sentiment", city.sentiment],
        ["Prosperity", cityRatings(city).prosperity],
        ["Culture", cityRatings(city).culture],
        ["Security", cityRatings(city).security],
        ["Favour", cityRatings(city).favor],
        ...rateStats(city),
        ["Luxury", city.luxury || 0],
        ["Poverty", city.poverty || 0],
        ["Health", city.health],
        ["Coins", city.resources.coins]
      ],
      effects: linkedEffects(city, "Attraction decides whether newcomers arrive or leave.")
    },
    education: {
      title: "Education advisor",
      series: "education",
      stats: [
        ["Schools", count(city, "school")],
        ["Libraries", count(city, "library")],
        ["Houses taught", `${coverage(city, "education")}%`]
      ],
      effects: "Taught houses can rise toward palaces. Without schools, higher housing stops."
    },
    health: {
      title: "Health advisor",
      series: "health",
      stats: [
        ["Health", city.health],
        ["Barbers", count(city, "barber")],
        ["Baths", count(city, "baths")],
        ["Clinics", count(city, "clinic")],
        ["Hospitals", count(city, "hospital")],
        ["Covered houses", `${coverage(city, "health")}%`]
      ],
      effects: "Low health raises poverty and unrest. Hospitals stop sickness from spreading."
    },
    labor: {
      title: "Employment advisor",
      series: "unemploymentRate",
      stats: [
        ["Workers", labor.available],
        ["Employed", labor.employed],
        ["Unemployed", labor.unemployed],
        ["Unemployment", `${unemploymentPercent(city)}%`],
        ["Tax rate", `${Math.round((TAX_RATES[city.taxRate] || TAX_RATES.normal).rate * 100)}%`],
        ["Tax discontent", taxDiscontent(city)],
        ["Job shortage", labor.shortage],
        ["Jobs near houses", `${Math.round(jobAccess(city) * 100)}%`],
        ...rateStats(city)
      ],
      effects: linkedEffects(city, `${employmentEffects(city)} Workers and houses need to be near each other. Far jobs get fewer workers.`)
    },
    water: {
      title: "Water advisor",
      series: "water",
      stats: [
        ["Wells", count(city, "well")],
        ["Fountains", count(city, "fountain")],
        ["Sanitation", city.sanitation || 0],
        ["Watered houses", `${coverage(city, "water")}%`]
      ],
      effects: "Houses without water stay poor tents and shacks, and city health falls."
    },
    food: {
      title: "Food advisor",
      series: "food",
      stats: [
        ["Wheat", city.resources.wheat],
        ["Olives", city.resources.olives],
        ["Food stored", city.resources.food],
        ["Granaries", count(city, "granary")],
        ["Markets", count(city, "market")],
        ["Fed houses", `${coverage(city, "food")}%`],
        ...rateStats(city)
      ],
      effects: linkedEffects(city, "More food choices raise attraction. Thin food per person makes people leave.")
    },
    industry: {
      title: "Industry advisor",
      series: "industry",
      stats: [
        ["Clay pits", count(city, "claypit")],
        ["Timber yards", count(city, "timberyard")],
        ["Iron mines", count(city, "ironmine")],
        ["Clay", city.resources.clay],
        ["Clay produced", city.clayProduced || 0],
        ["Clay imported", city.clayImported || 0],
        ["Timber", city.resources.timber],
        ["Iron", city.resources.iron],
        ...rateStats(city)
      ],
      effects: linkedEffects(city, "Pottery output is limited by clay produced or imported. Taxes and idle workers also cut the output rate.")
    },
    farming: {
      title: "Farming advisor",
      series: "farm",
      stats: [
        ["Wheat farms", count(city, "wheat")],
        ["Olive farms", count(city, "olives")],
        ["Vineyards", count(city, "vineyard")],
        ["Wharfs", count(city, "wharf")],
        ["Wheat", city.resources.wheat],
        ["Olives", city.resources.olives],
        ["Grapes", city.resources.grapes || 0],
        ["Ceres", city.gods.ceres]
      ],
      effects: "Farms need workers and a granary on the road net. Angry Ceres cuts the harvest."
    },
    trade: {
      title: "Trade advisor",
      series: "trade",
      stats: [
        ["Coins", city.resources.coins],
        ["Markets", count(city, "market")],
        ["Warehouses", count(city, "warehouse")],
        ["Mercury", city.gods.mercury],
        ["Empire partners", 3],
        ...rateStats(city)
      ],
      effects: linkedEffects(city, "Trade changes GDP per person, and that changes attraction and luxury.")
    },
    goods: {
      title: "Workshop advisor",
      series: "goods",
      stats: [
        ["Pottery", city.resources.pottery],
        ["Pottery exported", city.potteryExported || 0],
        ["Rich houses", richHouseCount(city)],
        ["Pottery short", potteryShortage(city) ? "Yes" : "No"],
        ["Woodwork", city.resources.furniture],
        ["Oil", city.resources.oil],
        ["Wine", city.resources.wine || 0],
        ["Art", city.resources.art || 0],
        ["Ironware", city.resources.ironware || 0],
        ["Weapons", city.resources.weapons],
        ["Potters", count(city, "pottery")],
        ["Woodworks", count(city, "furniture")],
        ["Wine works", count(city, "wineworks")],
        ["Art studios", count(city, "artstudio")],
        ["Iron works", count(city, "ironworks")],
        ...rateStats(city)
      ],
      effects: linkedEffects(city, "Finished goods raise goods per person, luxury, and GDP. If clay is short or too much pottery is exported, rich people leave for lack of pottery.")
    },
    taxes: {
      title: "Tax advisor",
      series: "tax",
      stats: [
        ["Tax rate", `${Math.round((TAX_RATES[city.taxRate] || TAX_RATES.normal).rate * 100)}%`],
        ["Unemployment", `${unemploymentPercent(city)}%`],
        ["Tax discontent", taxDiscontent(city)],
        ["Disgruntled", taxDisgruntled(city) ? "Yes" : "No"],
        ["Wage rate", city.wageRate],
        ["Coins", city.resources.coins],
        ["Forums", count(city, "forum") + count(city, "senate")],
        ["Taxed houses", `${coverage(city, "tax")}%`],
        ...rateStats(city)
      ],
      effects: linkedEffects(city, taxEffects(city))
    },
    entertainment: {
      title: "Entertainment advisor",
      series: "entertainment",
      stats: [
        ["Theaters", count(city, "theater")],
        ["Amphitheaters", count(city, "amphitheater")],
        ["Actors", city.actors || 0],
        ["Gladiators", city.gladiators || 0],
        ["Houses amused", `${coverage(city, "entertainment")}%`]
      ],
      effects: "Shows lift sentiment and luxury. Bored cities grow restless."
    },
    construction: {
      title: "Construction advisor",
      series: "construction",
      stats: [
        ["Buildings", city.buildings.length],
        ["Roads", count(city, "road")],
        ["Lots", list.length],
        ["Bush left", city.tiles.filter((t) => t.bush).length]
      ],
      effects: "Clear bush, then roads, then buildings. Unconnected buildings cannot serve the city."
    },
    fire: {
      title: "Fire and collapse advisor",
      series: "fire",
      stats: [
        ["Risk", city.risk || 0],
        ["Engineers", count(city, "engineer")],
        ["Prefectures", count(city, "prefecture")],
        ["Crime", city.crime || 0]
      ],
      effects: "Engineers lower fire and collapse risk. High risk and crime make the city poorer and less safe."
    },
    luxury: {
      title: "Luxury advisor",
      series: "luxury",
      stats: [
        ["Luxury", city.luxury || 0],
        ["Villas and palaces", list.filter((h) => (h.level || 0) >= 7).length],
        ["Furniture", city.resources.furniture],
        ["Oil", city.resources.oil],
        ["Gardens", count(city, "garden")]
      ],
      effects: "Luxury raises sentiment and pride. If poverty stays high beside luxury, unrest grows."
    },
    poverty: {
      title: "Poverty advisor",
      series: "poverty",
      stats: [
        ["Poverty", city.poverty || 0],
        ["Tents and shacks", list.filter((h) => (h.level || 0) <= 3).length],
        ["Unemployed", labor.unemployed],
        ["Food", city.resources.food],
        ["Health", city.health]
      ],
      effects: "Poverty cuts health, raises crime, and drives people away. Low wages and harsh tax make it worse."
    },
    gods: {
      title: "Religion advisor",
      series: "gods",
      stats: [
        ["Average mood", city.godMood],
        ["Ceres", city.gods.ceres],
        ["Neptune", city.gods.neptune],
        ["Mercury", city.gods.mercury],
        ["Mars", city.gods.mars],
        ["Venus", city.gods.venus],
        ["Temples", count(city, "temple")]
      ],
      effects: "Happy gods protect health and harvests. Neglected gods grow angry and the city suffers."
    },
    housing: {
      title: "Housing advisor",
      series: "population",
      stats: [
        ["People", city.population],
        ["Housing", city.housing],
        ["Lots", list.length],
        ["Average level", list.length ? (list.reduce((s, h) => s + (h.level || 0), 0) / list.length).toFixed(1) : 0],
        ["Density", cityDensity(city)],
        ["Luxury", city.luxury || 0],
        ["Rich houses", richHouseCount(city)]
      ],
      effects: "As the city gets richer, houses hold more people. Empty good housing invites newcomers. Rich houses leave when pottery runs short."
    },
    army: {
      title: "Army advisor",
      series: "army",
      stats: [
        ["Barracks", count(city, "barracks")],
        ["Forts", count(city, "fort")],
        ["Stables", count(city, "stables")],
        ["Weapons", city.resources.weapons || 0],
        ["Horses", city.resources.horses || 0],
        ["Ironware", city.resources.ironware || 0],
        ["Mars", city.gods.mars]
      ],
      effects: "Barracks, forts, weapons, and horses raise contest strength. A weak army cannot hold the city."
    },
    navy: {
      title: "Navy advisor",
      series: "navy",
      stats: [
        ["Docks", count(city, "dock")],
        ["Wharfs", count(city, "wharf")],
        ["Navy yards", count(city, "navyyard")],
        ["Ships", city.resources.ships || 0]
      ],
      effects: "Docks earn sea trade. Wharfs land fish. Navy yards build ships that strengthen the city."
    }
  };
  const report = reports[id] || reports.overview;
  const labels = new Set(report.stats.map(([label]) => label));
  const extra = rateStats(city).filter(([label]) => !labels.has(label));
  const links = [
    ...FLOW_GOODS.map((good) => flowLine(city, good)),
    ...["water", "food", "religion", "entertainment", "health", "education"].map((service) => serviceLine(city, service))
  ].filter(([label]) => !labels.has(label));
  return {
    ...report,
    stats: [...report.stats, ...extra, ...links],
    effects: `${report.effects.includes("GDP ") ? report.effects : linkedEffects(city, report.effects)} Each good and service must balance local production, imports, and exports. A shortage or over-export stops the houses that need it from evolving, and those people leave. Wealth raises density. Jobs and services must be near houses.`
  };
}

export function graphSvg(history, key) {
  const values = (history || []).map((row) => Number(row[key] || 0));
  if (!values.length) values.push(0);
  const max = Math.max(1, ...values);
  const w = 280;
  const h = 88;
  const step = values.length === 1 ? w : w / (values.length - 1);
  const points = values
    .map((v, i) => `${(i * step).toFixed(1)},${(h - 8 - (v / max) * (h - 16)).toFixed(1)}`)
    .join(" ");
  return `<svg class="graph" viewBox="0 0 ${w} ${h}" role="img" aria-label="History graph">
    <rect width="${w}" height="${h}" fill="#fff8ec"/>
    <polyline fill="none" stroke="#b85a32" stroke-width="3" points="${points}"/>
  </svg>`;
}
