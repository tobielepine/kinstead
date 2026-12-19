import { laborReport } from "./sim.js";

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
  { id: "housing", name: "Housing" }
];

function houses(city) {
  return city.buildings.filter((b) => b.type === "housing");
}

function coverage(city, key) {
  const list = houses(city);
  if (!list.length) return 0;
  return Math.round((list.filter((h) => (h.services?.[key] || 0) > 0).length / list.length) * 100);
}

function count(city, type) {
  return city.buildings.filter((b) => b.type === type).length;
}

export function advisorReport(city, id) {
  const labor = laborReport(city);
  const list = houses(city);
  const reports = {
    overview: {
      title: "City overview",
      series: "sentiment",
      stats: [
        ["People", city.population],
        ["Sentiment", city.sentiment],
        ["Luxury", city.luxury || 0],
        ["Poverty", city.poverty || 0],
        ["Health", city.health],
        ["Coins", city.resources.coins]
      ],
      effects: "Sentiment decides whether newcomers arrive or leave. Luxury and poverty pull that mood up or down."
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
      series: "unemployed",
      stats: [
        ["Workers", labor.available],
        ["Employed", labor.employed],
        ["Unemployed", labor.unemployed],
        ["Job shortage", labor.shortage]
      ],
      effects: "Open jobs attract newcomers. High unemployment raises poverty and can drive people away."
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
        ["Fed houses", `${coverage(city, "food")}%`]
      ],
      effects: "Empty granaries make people leave. Markets must reach houses before housing can evolve."
    },
    industry: {
      title: "Industry advisor",
      series: "industry",
      stats: [
        ["Clay pits", count(city, "claypit")],
        ["Timber yards", count(city, "timberyard")],
        ["Iron mines", count(city, "ironmine")],
        ["Clay", city.resources.clay],
        ["Timber", city.resources.timber],
        ["Iron", city.resources.iron]
      ],
      effects: "Raw materials feed workshops. Without road links to a warehouse, carts cannot store them."
    },
    farming: {
      title: "Farming advisor",
      series: "farm",
      stats: [
        ["Wheat farms", count(city, "wheat")],
        ["Olive farms", count(city, "olives")],
        ["Wheat", city.resources.wheat],
        ["Olives", city.resources.olives],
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
        ["Empire partners", 3]
      ],
      effects: "Family markets and computer empire cities both buy and sell. A small family can still trade with Ostia, Capua, and Lugdunum."
    },
    goods: {
      title: "Workshop advisor",
      series: "goods",
      stats: [
        ["Pottery", city.resources.pottery],
        ["Furniture", city.resources.furniture],
        ["Oil", city.resources.oil],
        ["Weapons", city.resources.weapons],
        ["Potters", count(city, "pottery")],
        ["Carpenters", count(city, "furniture")]
      ],
      effects: "Pottery, furniture, and oil let houses evolve. Weapons strengthen the barracks."
    },
    taxes: {
      title: "Tax advisor",
      series: "tax",
      stats: [
        ["Tax rate", city.taxRate],
        ["Wage rate", city.wageRate],
        ["Coins", city.resources.coins],
        ["Forums", count(city, "forum") + count(city, "senate")],
        ["Taxed houses", `${coverage(city, "tax")}%`]
      ],
      effects: "Forums must walk to houses or tax is lost. Harsh tax raises poverty and drives people away."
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
        ["Average level", list.length ? (list.reduce((s, h) => s + (h.level || 0), 0) / list.length).toFixed(1) : 0]
      ],
      effects: "Empty good housing invites newcomers. Crowded or poor housing makes people leave."
    }
  };
  return reports[id] || reports.overview;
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
