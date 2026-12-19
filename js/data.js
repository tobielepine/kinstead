export const SAVE_SCHEMA_VERSION = 8;
export const MAX_PLAYERS = 10;
export const MIN_PLAYERS = 2;
export const GAME_ID = "kinstead";
export const COLS = 162;
export const ROWS = 162;
export const WORLD_COLS = 320;
export const WORLD_ROWS = 200;
export const WORLD_TILES = WORLD_COLS * WORLD_ROWS;
export const MARCH_STEP = 24;
export const ACTIONS_PER_TURN = 5;
export const WALKER_RANGE = 36;
export const JOB_RANGE = 10;

export const SERVICE_RANGE = {
  barber: 47,
  clinic: 53,
  baths: 71,
  hospital: 89,
  shrine: 47,
  temple: 97,
  school: 59,
  library: 95,
  odeum: 47,
  theater: 59,
  amphitheater: 71,
  coliseum: 89,
  forum: 119,
  senate: 119,
  prefecture: 36,
  engineer: 36,
  market: 36,
  fountain: 24,
  reservoir: 48
};

export const FARM_TYPES = ["wheat", "vegetables", "olives", "vineyard", "wheatfield", "vegfield", "olivegrove", "grapefield", "cattle", "sheep", "cattlepasture", "sheeppasture"];

export const BASIC_GOODS = ["pottery", "oil", "glass", "clothing"];
export const LUXURY_GOODS = ["furniture", "wine", "ironware", "jewelry"];
export const EXOTIC_GOODS = ["art", "amber", "silk", "spice", "incense", "perfume"];
export const FOOD_TYPES = ["wheat", "vegetables", "olives", "meat"];

export const ENTERTAINMENT_POINTS = {
  odeum: 15,
  theater: 20,
  amphitheater: 25,
  circus: 10
};

export const DEFAULT_PLAYER_IDS = ["brother", "sister", "grandma", "mom"];

export const PLAYERS = [
  {
    id: "brother",
    name: "Brother",
    role: "Explorer",
    cityName: "Brother's City",
    blurb: "Finds ruins and leads city contests.",
    color: "#2f6f8f",
    tools: [
      { level: 1, name: "Walking stick", cost: 0, effect: "Explore a ruin in your city." },
      { level: 2, name: "Spyglass", cost: 3, effect: "See a hint before ruin trivia, and +1 contest strength." },
      { level: 3, name: "Survey kit", cost: 6, effect: "Move one of your buildings to an empty tile." }
    ]
  },
  {
    id: "sister",
    name: "Sister",
    role: "Builder",
    cityName: "Sister's City",
    blurb: "Lays roads and raises houses that can evolve.",
    color: "#b85a32",
    tools: [
      { level: 1, name: "Hammer", cost: 0, effect: "Place buildings in your city." },
      { level: 2, name: "Mason's trowel", cost: 3, effect: "Buildings cost 2 fewer coins." },
      { level: 3, name: "Hand crane", cost: 6, effect: "Help a house evolve one step if its services are ready." }
    ]
  },
  {
    id: "grandma",
    name: "Grandma",
    role: "Scholar",
    cityName: "Grandma's City",
    blurb: "Keeps the gods, schools, and new knowledge.",
    color: "#6b4c8a",
    tools: [
      { level: 1, name: "Notebook", cost: 0, effect: "Answer discovery trivia." },
      { level: 2, name: "Spectacles", cost: 3, effect: "Hide one wrong trivia answer." },
      { level: 3, name: "Library key", cost: 6, effect: "Retry a missed question on the same turn." }
    ]
  },
  {
    id: "mom",
    name: "Mom",
    role: "Steward",
    cityName: "Mom's City",
    blurb: "Watches labor, taxes, wages, trade, and the treasury.",
    color: "#3d7a4a",
    tools: [
      { level: 1, name: "Ledger", cost: 0, effect: "Read advisors for labor, ratings, and gods." },
      { level: 2, name: "Market scales", cost: 3, effect: "Family trades cost no fee." },
      { level: 3, name: "Seal of office", cost: 6, effect: "Give your city one extra season on a challenge." }
    ]
  },
  {
    id: "grandpa",
    name: "Grandpa",
    role: "Scholar",
    cityName: "Grandpa's City",
    blurb: "Keeps stories, schools, and the gods.",
    color: "#8a5a2b",
    tools: [
      { level: 1, name: "Walking cane", cost: 0, effect: "Answer discovery trivia." },
      { level: 2, name: "Reading glass", cost: 3, effect: "Hide one wrong trivia answer." },
      { level: 3, name: "Archive key", cost: 6, effect: "Retry a missed question on the same turn." }
    ]
  },
  {
    id: "dad",
    name: "Dad",
    role: "Steward",
    cityName: "Dad's City",
    blurb: "Watches wages, trade, and the treasury.",
    color: "#3f5f8a",
    tools: [
      { level: 1, name: "Notebook", cost: 0, effect: "Read labor, ratings, and gods." },
      { level: 2, name: "Coin purse", cost: 3, effect: "Family trades cost no fee." },
      { level: 3, name: "City seal", cost: 6, effect: "Give your city one extra season on a challenge." }
    ]
  },
  {
    id: "aunt",
    name: "Aunt",
    role: "Builder",
    cityName: "Aunt's City",
    blurb: "Clears land and raises houses.",
    color: "#a14b6b",
    tools: [
      { level: 1, name: "Trowel", cost: 0, effect: "Place buildings in your city." },
      { level: 2, name: "Level", cost: 3, effect: "Buildings cost 2 fewer coins." },
      { level: 3, name: "Scaffold", cost: 6, effect: "Help a house evolve one step if its services are ready." }
    ]
  },
  {
    id: "uncle",
    name: "Uncle",
    role: "Explorer",
    cityName: "Uncle's City",
    blurb: "Clears wild land and finds ruins.",
    color: "#4f7a62",
    tools: [
      { level: 1, name: "Hatchet", cost: 0, effect: "Explore a ruin in your city." },
      { level: 2, name: "Field glass", cost: 3, effect: "See a hint before ruin trivia, and +1 contest strength." },
      { level: 3, name: "Survey kit", cost: 6, effect: "Move one of your buildings to an empty tile." }
    ]
  },
  {
    id: "cousin",
    name: "Cousin",
    role: "Builder",
    cityName: "Cousin's City",
    blurb: "Lays roads and workshops.",
    color: "#7a4f2a",
    tools: [
      { level: 1, name: "Mallet", cost: 0, effect: "Place buildings in your city." },
      { level: 2, name: "Square", cost: 3, effect: "Buildings cost 2 fewer coins." },
      { level: 3, name: "Crane", cost: 6, effect: "Help a house evolve one step if its services are ready." }
    ]
  },
  {
    id: "niece",
    name: "Niece",
    role: "Explorer",
    cityName: "Niece's City",
    blurb: "Clears bush and explores ruins.",
    color: "#6a4f8a",
    tools: [
      { level: 1, name: "Satchel", cost: 0, effect: "Explore a ruin in your city." },
      { level: 2, name: "Spyglass", cost: 3, effect: "See a hint before ruin trivia, and +1 contest strength." },
      { level: 3, name: "Map case", cost: 6, effect: "Move one of your buildings to an empty tile." }
    ]
  }
];

export function playerById(id) {
  return PLAYERS.find((p) => p.id === id);
}

export function rosterFromIds(ids) {
  const list = ids?.length ? ids : DEFAULT_PLAYER_IDS;
  return list.map((id) => playerById(id)).filter(Boolean);
}

export function cleanPlayerName(value) {
  return String(value || "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 18);
}

export function cityNameFor(playerName) {
  const name = cleanPlayerName(playerName) || "Player";
  return /s$/i.test(name) ? `${name}' City` : `${name}'s City`;
}

export function makeNamedRoster(entries) {
  return (entries || []).slice(0, MAX_PLAYERS).map((entry, index) => {
    const template = PLAYERS[index % PLAYERS.length];
    const name = cleanPlayerName(entry?.name) || `Player ${index + 1}`;
    return {
      ...template,
      id: entry?.id || `p${index + 1}`,
      name,
      cityName: cityNameFor(name),
      templateId: template.id,
      computer: Boolean(entry?.computer),
      human: entry?.computer ? false : entry?.human !== false
    };
  });
}

export function isPrivateWifiAddress(value) {
  const host = String(value || "").trim().replace(/^\[|\]$/g, "");
  if (host === "localhost" || host === "127.0.0.1") return true;
  const parts = host.split(".").map((part) => Number(part));
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  if (parts[0] === 10) return true;
  if (parts[0] === 192 && parts[1] === 168) return true;
  if (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) return true;
  if (parts[0] === 169 && parts[1] === 254) return true;
  return false;
}

export function rosterFromState(state) {
  if (state?.roster?.length) return state.roster;
  return rosterFromIds(state?.rosterIds);
}

export const GODS = [
  { id: "jupiter", name: "Jupiter", domain: "Favour and order" },
  { id: "mars", name: "Mars", domain: "Army" },
  { id: "mercury", name: "Mercury", domain: "Trade" },
  { id: "ceres", name: "Ceres", domain: "Harvest" },
  { id: "bacchus", name: "Bacchus", domain: "Wine and cheer" }
];

export const EQUITE_LABOR = ["health", "education", "religion", "entertainment", "water", "government"];

export const LABOR_CATS = [
  { id: "food", name: "Food" },
  { id: "industry", name: "Industry" },
  { id: "water", name: "Water" },
  { id: "religion", name: "Religion" },
  { id: "entertainment", name: "Entertainment" },
  { id: "health", name: "Health" },
  { id: "education", name: "Education" },
  { id: "safety", name: "Safety" },
  { id: "government", name: "Government" }
];

export const BUILDINGS = {
  road: {
    id: "road",
    name: "Road",
    short: "Road",
    cost: { coins: 1 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    road: true,
    desc: "Walkers, carts, and services travel on roads."
  },
  housing: {
    id: "housing",
    name: "Vacant lot",
    short: "Lot",
    cost: { coins: 45 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    housing: true,
    desc: "A housing lot. It evolves from an insula toward a grand mansion."
  },
  wheat: {
    id: "wheat",
    name: "Wheat farm",
    short: "Wheat",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 30,
    labor: "food",
    wheat: 8,
    desc: "Grain farm. Fields belong on fertile land."
  },
  vegetables: {
    id: "vegetables",
    name: "Vegetable farm",
    short: "Veg",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 33,
    labor: "food",
    vegetables: 6,
    desc: "Second food crop. Fields belong on fertile land."
  },
  olives: {
    id: "olives",
    name: "Olive farm",
    short: "Olives",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 27,
    labor: "food",
    olives: 6,
    desc: "Olive farm. Groves belong on fertile land."
  },
  claypit: {
    id: "claypit",
    name: "Clay pit",
    short: "Clay",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 27,
    labor: "industry",
    clay: 6,
    desc: "Clay digging camp for the pottery workshop."
  },
  sandpit: {
    id: "sandpit",
    name: "Sand pit",
    short: "Sand",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 27,
    labor: "industry",
    sand: 6,
    desc: "Sand collecting camp for the glass workshop."
  },
  timberyard: {
    id: "timberyard",
    name: "Timber yard",
    short: "Timber",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 40,
    labor: "industry",
    timber: 6,
    desc: "Timber cutting camp. Output depends on nearby trees."
  },
  ironmine: {
    id: "ironmine",
    name: "Iron mine",
    short: "Iron",
    cost: { coins: 40 },
    unlockTech: "metallurgy",
    jobs: 42,
    labor: "industry",
    iron: 5,
    desc: "Iron mining camp for utensils, weapons, and armor."
  },
  goldmine: {
    id: "goldmine",
    name: "Gold mine",
    short: "Gold",
    cost: { coins: 40 },
    unlockTech: "metallurgy",
    jobs: 42,
    labor: "industry",
    gold: 4,
    desc: "Gold mining camp for the jewelry workshop."
  },
  marblequarry: {
    id: "marblequarry",
    name: "Marble quarry",
    short: "Marble",
    cost: { coins: 40 },
    unlockTech: "masonry",
    jobs: 72,
    labor: "industry",
    marble: 3,
    desc: "Marble camp. Temples need marble."
  },
  pottery: {
    id: "pottery",
    name: "Pottery workshop",
    short: "Pots",
    cost: { coins: 50 },
    unlockTech: null,
    jobs: 40,
    labor: "industry",
    consumes: { clay: 4 },
    pottery: 4,
    desc: "Turns clay into pottery, a basic good."
  },
  glassworks: {
    id: "glassworks",
    name: "Glass workshop",
    short: "Glass",
    cost: { coins: 50 },
    unlockTech: null,
    jobs: 40,
    labor: "industry",
    consumes: { sand: 4 },
    glass: 3,
    desc: "Turns sand into glass, a basic good."
  },
  furniture: {
    id: "furniture",
    name: "Furniture workshop",
    short: "Furn",
    cost: { coins: 50 },
    unlockTech: "pottery",
    jobs: 48,
    labor: "industry",
    consumes: { timber: 4 },
    furniture: 3,
    desc: "Turns timber into furniture, a luxury good."
  },
  oilworks: {
    id: "oilworks",
    name: "Oil workshop",
    short: "Oil",
    cost: { coins: 50 },
    unlockTech: "irrigation",
    jobs: 40,
    labor: "industry",
    consumes: { olives: 4 },
    oil: 3,
    desc: "Presses olives into oil, a basic good."
  },
  jewelry: {
    id: "jewelry",
    name: "Jewelry workshop",
    short: "Jewel",
    cost: { coins: 50 },
    unlockTech: "metallurgy",
    jobs: 48,
    labor: "industry",
    consumes: { gold: 3 },
    jewelry: 2,
    desc: "Turns gold into jewelry, a luxury good."
  },
  weaponsmith: {
    id: "weaponsmith",
    name: "Weapons workshop",
    short: "Arms",
    cost: { coins: 75 },
    unlockTech: "metallurgy",
    jobs: 63,
    labor: "industry",
    consumes: { iron: 3, timber: 1 },
    weapons: 2,
    desc: "Turns iron and timber into weapons."
  },
  armorworks: {
    id: "armorworks",
    name: "Armor workshop",
    short: "Armor",
    cost: { coins: 75 },
    unlockTech: "metallurgy",
    jobs: 63,
    labor: "industry",
    consumes: { iron: 3 },
    armor: 2,
    desc: "Turns iron into armor for the army."
  },
  granary: {
    id: "granary",
    name: "Granary",
    short: "Granary",
    cost: { coins: 80 },
    unlockTech: null,
    jobs: 18,
    labor: "food",
    desc: "Stores food. Markets draw food from here."
  },
  warehouse: {
    id: "warehouse",
    name: "Warehouse",
    short: "Store",
    cost: { coins: 75 },
    unlockTech: null,
    jobs: 22,
    labor: "industry",
    desc: "Stores raw materials and finished goods."
  },
  market: {
    id: "market",
    name: "Market",
    short: "Market",
    cost: { coins: 125 },
    unlockTech: null,
    jobs: 18,
    labor: "food",
    service: "food",
    desc: "Food market. Serves nearby houses from the granary."
  },
  well: {
    id: "well",
    name: "Well",
    short: "Well",
    cost: { coins: 5 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    service: "water",
    water: 1,
    desc: "Local water. No workers needed."
  },
  fountain: {
    id: "fountain",
    name: "Fountain",
    short: "Fount",
    cost: { coins: 15 },
    unlockTech: "engineering",
    jobs: 3,
    labor: "water",
    service: "water",
    water: 2,
    desc: "Needs pipe water from a reservoir. Large insulae want fountain water."
  },
  pump: {
    id: "pump",
    name: "Pump house",
    short: "Pump",
    cost: { coins: 40 },
    unlockTech: "engineering",
    jobs: 18,
    labor: "water",
    shore: true,
    desc: "Place next to water. Feeds a reservoir."
  },
  aqueduct: {
    id: "aqueduct",
    name: "Aqueduct",
    short: "Aqua",
    cost: { coins: 3 },
    unlockTech: "engineering",
    jobs: 0,
    labor: null,
    desc: "Links a pump house to a reservoir."
  },
  prefecture: {
    id: "prefecture",
    name: "Prefecture",
    short: "Watch",
    cost: { coins: 30 },
    unlockTech: null,
    jobs: 24,
    labor: "safety",
    service: "safety",
    desc: "Prefects check buildings and hold down fire and crime."
  },
  engineer: {
    id: "engineer",
    name: "Engineer's post",
    short: "Eng",
    cost: { coins: 25 },
    unlockTech: "engineering",
    jobs: 22,
    labor: "safety",
    service: "engineer",
    desc: "Engineers reduce collapse and fire risk."
  },
  shrine: {
    id: "shrine",
    name: "Shrine",
    short: "Shrine",
    cost: { coins: 50 },
    unlockTech: null,
    jobs: 15,
    labor: "religion",
    service: "religion",
    desc: "Small shrine to one god. Reach is shorter than a temple."
  },
  temple: {
    id: "temple",
    name: "Temple",
    short: "Temple",
    cost: { coins: 150 },
    unlockTech: null,
    jobs: 33,
    labor: "religion",
    service: "religion",
    consumesBuild: { marble: 1 },
    desc: "Temple to one god. Needs 1 marble."
  },
  actor: {
    id: "actor",
    name: "Actor guild",
    short: "Actors",
    cost: { coins: 60 },
    unlockTech: null,
    jobs: 21,
    labor: "entertainment",
    desc: "Trains actors. Theaters need actors."
  },
  theater: {
    id: "theater",
    name: "Theater",
    short: "Theater",
    cost: { coins: 300 },
    unlockTech: null,
    jobs: 27,
    labor: "entertainment",
    service: "entertainment",
    desc: "Needs actors. Gives 20 entertainment points."
  },
  gladiator: {
    id: "gladiator",
    name: "Gladiator guild",
    short: "Glad",
    cost: { coins: 60 },
    unlockTech: "writing",
    jobs: 30,
    labor: "entertainment",
    desc: "Trains gladiators. Needs weapons."
  },
  amphitheater: {
    id: "amphitheater",
    name: "Arena",
    short: "Arena",
    cost: { coins: 200 },
    unlockTech: "writing",
    jobs: 42,
    labor: "entertainment",
    service: "entertainment2",
    desc: "Needs gladiators. Gives 25 entertainment points."
  },
  trainer: {
    id: "trainer",
    name: "Animal trainer",
    short: "Train",
    cost: { coins: 60 },
    unlockTech: "writing",
    jobs: 36,
    labor: "entertainment",
    desc: "Trains animals for the coliseum."
  },
  charioteer: {
    id: "charioteer",
    name: "Charioteer guild",
    short: "Races",
    cost: { coins: 60 },
    unlockTech: "writing",
    jobs: 31,
    labor: "entertainment",
    desc: "Trains charioteers for the circus. Needs timber."
  },
  school: {
    id: "school",
    name: "School",
    short: "School",
    cost: { coins: 40 },
    unlockTech: "writing",
    jobs: 18,
    labor: "education",
    service: "education",
    desc: "School coverage. Culture counts the school heavily."
  },
  library: {
    id: "library",
    name: "Library",
    short: "Library",
    cost: { coins: 250 },
    unlockTech: "writing",
    jobs: 45,
    labor: "education",
    service: "education2",
    desc: "Library coverage for higher houses and culture."
  },
  barber: {
    id: "barber",
    name: "Barber",
    short: "Barber",
    cost: { coins: 30 },
    unlockTech: null,
    jobs: 12,
    labor: "health",
    service: "health",
    desc: "Hygiene coverage."
  },
  baths: {
    id: "baths",
    name: "Baths",
    short: "Baths",
    cost: { coins: 70 },
    unlockTech: "herbalism",
    jobs: 38,
    labor: "health",
    service: "health2",
    desc: "Needs pipe water. Hygiene coverage."
  },
  clinic: {
    id: "clinic",
    name: "Clinic",
    short: "Clinic",
    cost: { coins: 35 },
    unlockTech: "herbalism",
    jobs: 22,
    labor: "health",
    service: "clinic",
    desc: "Healthcare coverage."
  },
  hospital: {
    id: "hospital",
    name: "Hospital",
    short: "Hosp",
    cost: { coins: 125 },
    unlockTech: "herbalism",
    jobs: 60,
    labor: "health",
    service: "hospital",
    desc: "Wider healthcare coverage."
  },
  taxoffice: {
    id: "taxoffice",
    name: "Tax office",
    short: "Tax",
    cost: { coins: 35 },
    unlockTech: null,
    jobs: 14,
    labor: "government",
    service: "tax",
    desc: "Collects tax from nearby markets and houses."
  },
  forum: {
    id: "forum",
    name: "Forum",
    short: "Forum",
    cost: { coins: 200 },
    unlockTech: null,
    jobs: 22,
    labor: "government",
    service: "tax",
    desc: "Justice and tax. Reach is the longest civic walk."
  },
  senate: {
    id: "senate",
    name: "Governor's house",
    short: "Gov",
    cost: { coins: 200 },
    unlockTech: "masonry",
    jobs: 3,
    labor: "government",
    service: "tax",
    desc: "One governor's residence. The basilica needs it."
  },
  garden: {
    id: "garden",
    name: "Garden",
    short: "Garden",
    cost: { coins: 30 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    desc: "Decoration. Raises the look of nearby houses."
  },
  plaza: {
    id: "plaza",
    name: "Plaza",
    short: "Plaza",
    cost: { coins: 2 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    road: true,
    desc: "Must be placed on a road."
  },
  statue: {
    id: "statue",
    name: "Statue",
    short: "Statue",
    cost: { coins: 35 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    desc: "Decoration beside houses and plazas."
  },
  barracks: {
    id: "barracks",
    name: "Recruitment post",
    short: "Army",
    cost: { coins: 260 },
    unlockTech: "metallurgy",
    jobs: 54,
    labor: "industry",
    desc: "Raises soldiers. Needs weapons."
  },
  vineyard: {
    id: "vineyard",
    name: "Vineyard",
    short: "Vines",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 27,
    labor: "food",
    grapes: 6,
    desc: "Grape farm. Vines belong on fertile land."
  },
  wineworks: {
    id: "wineworks",
    name: "Wine workshop",
    short: "Wine",
    cost: { coins: 50 },
    unlockTech: "irrigation",
    jobs: 48,
    labor: "industry",
    consumes: { grapes: 4 },
    wine: 3,
    desc: "Turns grapes into wine, a luxury good."
  },
  artstudio: {
    id: "artstudio",
    name: "Art studio",
    short: "Art",
    cost: { coins: 50 },
    unlockTech: "writing",
    jobs: 40,
    labor: "industry",
    consumes: { clay: 2, oil: 1 },
    art: 2,
    desc: "Makes art, counted as an exotic good in Kinstead."
  },
  ironworks: {
    id: "ironworks",
    name: "Utensil workshop",
    short: "Ware",
    cost: { coins: 50 },
    unlockTech: "metallurgy",
    jobs: 48,
    labor: "industry",
    consumes: { iron: 3 },
    ironware: 2,
    desc: "Turns iron into utensils, a luxury good."
  },
  dock: {
    id: "dock",
    name: "Trade port",
    short: "Port",
    cost: { coins: 75 },
    unlockTech: null,
    jobs: 30,
    labor: "industry",
    shore: true,
    desc: "Place on the shoreline. Opens sea trade."
  },
  wharf: {
    id: "wharf",
    name: "Wharf",
    short: "Wharf",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 18,
    labor: "food",
    shore: true,
    fish: 4,
    desc: "Must sit beside water. Lands fish."
  },
  stables: {
    id: "stables",
    name: "Cattle farm",
    short: "Cattle",
    cost: { coins: 40 },
    unlockTech: null,
    jobs: 33,
    labor: "food",
    horses: 2,
    desc: "Raises animals for food, the army, and shows."
  },
  fort: {
    id: "fort",
    name: "Army fort",
    short: "Fort",
    cost: { coins: 600 },
    unlockTech: "metallurgy",
    jobs: 0,
    labor: null,
    desc: "Infantry fort. The table lists no fort employees."
  },
  navyyard: {
    id: "navyyard",
    name: "Navy yard",
    short: "Navy",
    cost: { coins: 200 },
    unlockTech: "metallurgy",
    jobs: 30,
    labor: "industry",
    shore: true,
    consumes: { timber: 4, ironware: 1 },
    ships: 1,
    desc: "Must sit beside water. Builds ships."
  },
  caravan: {
    id: "caravan",
    name: "Trade depot",
    short: "Depot",
    cost: { coins: 60 },
    unlockTech: null,
    jobs: 27,
    labor: "industry",
    desc: "Land trade depot. Inland cities trade from here."
  },
  odeum: {
    id: "odeum",
    name: "Odeum",
    short: "Odeum",
    cost: { coins: 75 },
    unlockTech: null,
    jobs: 18,
    labor: "entertainment",
    service: "entertainment",
    desc: "Gives nearby houses 15 entertainment points."
  },
  coliseum: {
    id: "coliseum",
    name: "Coliseum",
    short: "Coliseum",
    cost: { coins: 500 },
    unlockTech: "writing",
    jobs: 54,
    labor: "entertainment",
    service: "entertainment",
    desc: "Needs gladiators and animals. Up to 45 entertainment points."
  },
  circus: {
    id: "circus",
    name: "Circus",
    short: "Circus",
    cost: { coins: 1000 },
    unlockTech: "writing",
    jobs: 99,
    labor: "entertainment",
    service: "entertainment",
    desc: "Citywide races. Needs charioteers. Adds 10 entertainment points."
  },
  reservoir: {
    id: "reservoir",
    name: "Reservoir",
    short: "Reservoir",
    cost: { coins: 80 },
    unlockTech: "engineering",
    jobs: 24,
    labor: "water",
    service: "water",
    water: 3,
    desc: "Pipe water for fountains, baths, and patrician houses."
  },
  basilica: {
    id: "basilica",
    name: "Basilica",
    short: "Basilica",
    cost: { coins: 400 },
    unlockTech: "masonry",
    jobs: 36,
    labor: "government",
    service: "justice",
    desc: "Citywide justice. Needs the governor's house."
  },
  wall: {
    id: "wall",
    name: "Wall",
    short: "Wall",
    cost: { coins: 3 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    desc: "City wall. A useful wall is at least three tiles thick."
  },
  tower: {
    id: "tower",
    name: "Tower",
    short: "Tower",
    cost: { coins: 200 },
    unlockTech: null,
    jobs: 38,
    labor: "safety",
    desc: "Wall tower."
  },
  gate: {
    id: "gate",
    name: "Gate house",
    short: "Gate",
    cost: { coins: 150 },
    unlockTech: null,
    jobs: 45,
    labor: "safety",
    desc: "Gate in the city wall."
  },
  bridge: {
    id: "bridge",
    name: "Bridge",
    short: "Bridge",
    cost: { coins: 200 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    shore: true,
    desc: "Crosses water. A bridge is a gap unless a wall covers one side."
  },
  insula: { id: "insula", name: "Insula lot", short: "Insula", cost: { coins: 45 }, unlockTech: null, jobs: 0, labor: null, housing: true, startLevel: 1, desc: "Pleb housing lot. It grows from a small insula." },
  domus: { id: "domus", name: "Domus lot", short: "Domus", cost: { coins: 65 }, unlockTech: null, jobs: 0, labor: null, housing: true, startLevel: 4, desc: "Equite housing lot. It starts as a small domus." },
  villa: { id: "villa", name: "Villa lot", short: "Villa", cost: { coins: 100 }, unlockTech: null, jobs: 0, labor: null, housing: true, startLevel: 7, desc: "Patrician housing lot. It starts as a small villa." },
  wheatfield: { id: "wheatfield", name: "Grain field", short: "Field", cost: { coins: 20 }, unlockTech: null, jobs: 0, labor: null, desc: "Fertile grain field beside a wheat farm." },
  vegfield: { id: "vegfield", name: "Vegetable field", short: "Patch", cost: { coins: 20 }, unlockTech: null, jobs: 0, labor: null, desc: "Fertile vegetable field." },
  olivegrove: { id: "olivegrove", name: "Olive grove", short: "Grove", cost: { coins: 25 }, unlockTech: null, jobs: 0, labor: null, desc: "Olive grove on fertile land." },
  grapefield: { id: "grapefield", name: "Grape field", short: "Vines", cost: { coins: 25 }, unlockTech: null, jobs: 0, labor: null, desc: "Extra vines for a grape farm." },
  cattle: { id: "cattle", name: "Cattle farm", short: "Cattle", cost: { coins: 40 }, unlockTech: null, jobs: 33, labor: "food", meat: 4, desc: "Raises cattle for meat." },
  sheep: { id: "sheep", name: "Sheep farm", short: "Sheep", cost: { coins: 40 }, unlockTech: null, jobs: 31, labor: "food", wool: 4, desc: "Raises sheep for wool." },
  cattlepasture: { id: "cattlepasture", name: "Cattle pasture", short: "Pasture", cost: { coins: 15 }, unlockTech: null, jobs: 0, labor: null, desc: "Pasture for a cattle farm." },
  sheeppasture: { id: "sheeppasture", name: "Sheep pasture", short: "Fold", cost: { coins: 15 }, unlockTech: null, jobs: 0, labor: null, desc: "Pasture for a sheep farm." },
  clothing: { id: "clothing", name: "Clothing workshop", short: "Cloth", cost: { coins: 50 }, unlockTech: null, jobs: 40, labor: "industry", consumes: { wool: 3 }, clothing: 3, desc: "Turns wool into clothing." },
  basicmarket: { id: "basicmarket", name: "Basic goods market", short: "Basics", cost: { coins: 175 }, unlockTech: null, jobs: 27, labor: "food", service: "goods", desc: "Sells pottery, oil, and glass." },
  luxurymarket: { id: "luxurymarket", name: "Luxury market", short: "Luxury", cost: { coins: 225 }, unlockTech: null, jobs: 31, labor: "food", service: "goods", desc: "Sells furniture, wine, utensils, and jewelry." },
  exoticmarket: { id: "exoticmarket", name: "Exotic market", short: "Exotic", cost: { coins: 300 }, unlockTech: null, jobs: 39, labor: "food", service: "goods", desc: "Sells imported exotic goods." },
  messhall: { id: "messhall", name: "Mess hall", short: "Mess", cost: { coins: 100 }, unlockTech: "metallurgy", jobs: 38, labor: "industry", desc: "Feeds soldiers. Forts fight better when it is staffed." },
  drillyard: { id: "drillyard", name: "Drill yard", short: "Drill", cost: { coins: 300 }, unlockTech: "metallurgy", jobs: 54, labor: "government", desc: "Trains cohorts." },
  lightfort: { id: "lightfort", name: "Light infantry fort", short: "Light", cost: { coins: 600 }, unlockTech: "metallurgy", jobs: 0, labor: null, desc: "Light infantry fort." },
  heavyfort: { id: "heavyfort", name: "Heavy infantry fort", short: "Heavy", cost: { coins: 750 }, unlockTech: "metallurgy", jobs: 0, labor: null, desc: "Heavy infantry fort." },
  cavalryfort: { id: "cavalryfort", name: "Cavalry fort", short: "Horse", cost: { coins: 750 }, unlockTech: "metallurgy", jobs: 0, labor: null, desc: "Cavalry fort. Needs horses." },
  missilefort: { id: "missilefort", name: "Missile fort", short: "Bow", cost: { coins: 600 }, unlockTech: "metallurgy", jobs: 0, labor: null, desc: "Missile auxilia fort." },
  governorvilla: { id: "governorvilla", name: "Governor's villa", short: "Villa", cost: { coins: 200 }, unlockTech: "masonry", jobs: 3, labor: "government", desc: "One governor residence." },
  governormansion: { id: "governormansion", name: "Governor's mansion", short: "Hall", cost: { coins: 300 }, unlockTech: "masonry", jobs: 3, labor: "government", desc: "Larger governor residence." },
  governorestate: { id: "governorestate", name: "Governor's estate", short: "Estate", cost: { coins: 400 }, unlockTech: "masonry", jobs: 3, labor: "government", desc: "Largest governor residence." },
  shipbridge: { id: "shipbridge", name: "Ship bridge", short: "Pontoon", cost: { coins: 720 }, unlockTech: null, jobs: 0, labor: null, shore: true, desc: "A longer crossing over water." },
  hedge: { id: "hedge", name: "Hedge", short: "Hedge", cost: { coins: 20 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Low hedge." },
  tallhedge: { id: "tallhedge", name: "Tall hedge", short: "Hedge", cost: { coins: 40 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Tall hedge." },
  shrub: { id: "shrub", name: "Garden shrub", short: "Shrub", cost: { coins: 20 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Planted shrub." },
  smalltree: { id: "smalltree", name: "Small tree", short: "Tree", cost: { coins: 30 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Planted small tree." },
  midtree: { id: "midtree", name: "Medium tree", short: "Tree", cost: { coins: 45 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Planted medium tree." },
  talltree: { id: "talltree", name: "Large tree", short: "Tree", cost: { coins: 60 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Planted large tree." },
  obelisk: { id: "obelisk", name: "Obelisk", short: "Obelisk", cost: { coins: 100 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Stone obelisk." },
  bust: { id: "bust", name: "Bust", short: "Bust", cost: { coins: 25 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Portrait bust." },
  hunterstatue: { id: "hunterstatue", name: "Hunter statue", short: "Hunter", cost: { coins: 50 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Hunter statue." },
  riderstatue: { id: "riderstatue", name: "Rider statue", short: "Rider", cost: { coins: 65 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Rider statue." },
  chariotstatue: { id: "chariotstatue", name: "Chariot statue", short: "Chariot", cost: { coins: 100 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Chariot statue." },
  wingedstatue: { id: "wingedstatue", name: "Winged statue", short: "Winged", cost: { coins: 200 }, unlockTech: "masonry", jobs: 0, labor: null, decor: true, desc: "Winged statue. Needs marble." },
  bench: { id: "bench", name: "Stone bench", short: "Bench", cost: { coins: 10 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Seat beside a plaza." },
  milestone: { id: "milestone", name: "Milestone", short: "Mile", cost: { coins: 8 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Road marker." },
  courtyard: { id: "courtyard", name: "Courtyard", short: "Court", cost: { coins: 30 }, unlockTech: null, jobs: 0, labor: null, decor: true, desc: "Open courtyard garden." },
  colonnade: { id: "colonnade", name: "Colonnade", short: "Columns", cost: { coins: 80 }, unlockTech: "masonry", jobs: 0, labor: null, decor: true, desc: "Decorative colonnade." }
};

export const HOUSE_LEVELS = [
  { level: 0, name: "Vacant lot", short: "Lot", cap: 0, prosperity: 0, need: {} },
  { level: 1, name: "Small insula", short: "Insula", cap: 70, prosperity: 1, need: { road: true, food: 1, water: 1 } },
  { level: 2, name: "Medium insula", short: "Insula", cap: 110, prosperity: 10, need: { road: true, food: 1, water: 1, basic: 1 } },
  { level: 3, name: "Large insula", short: "Insula", cap: 150, prosperity: 25, need: { road: true, food: 1, water: 2, basic: 2 } },
  { level: 4, name: "Small domus", short: "Domus", cap: 40, prosperity: 1, need: { road: true, food: 1, water: 1, basic: 1, wantFood: 2, wantBasic: 2 } },
  { level: 5, name: "Medium domus", short: "Domus", cap: 60, prosperity: 25, need: { road: true, food: 1, water: 2, basic: 1, luxury: 1, wantFood: 2, wantBasic: 2 } },
  { level: 6, name: "Large domus", short: "Domus", cap: 80, prosperity: 35, need: { road: true, food: 1, water: 2, basic: 1, luxury: 2, walls: true, wantFood: 2, wantBasic: 2 } },
  { level: 7, name: "Small villa", short: "Villa", cap: 30, prosperity: 1, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, wantFood: 3, wantBasic: 3, wantLuxury: 2 } },
  { level: 8, name: "Medium villa", short: "Villa", cap: 30, prosperity: 40, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, entertainment: 10, clinic: true } },
  { level: 9, name: "Large villa", short: "Villa", cap: 30, prosperity: 60, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, entertainment: 20, hygiene: 1, religion: 1 } },
  { level: 10, name: "Small estate", short: "Estate", cap: 30, prosperity: 100, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, exotic: 1, entertainment: 30, education: 1 } },
  { level: 11, name: "Medium estate", short: "Estate", cap: 30, prosperity: 155, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, exotic: 2, entertainment: 45, religion: 2, justice: 1 } },
  { level: 12, name: "Large estate", short: "Estate", cap: 30, prosperity: 220, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, exotic: 3, entertainment: 60, clinic: true, hospital: true, school: true } },
  { level: 13, name: "Small mansion", short: "Mansion", cap: 30, prosperity: 295, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, exotic: 4, entertainment: 70, hygiene: 2, religion: 3, walls: true } },
  { level: 14, name: "Medium mansion", short: "Mansion", cap: 30, prosperity: 390, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, exotic: 5, entertainment: 85, school: true, library: true } },
  { level: 15, name: "Grand mansion", short: "Mansion", cap: 30, prosperity: 500, need: { road: true, food: 2, water: 3, basic: 2, luxury: 1, exotic: 6, entertainment: 100, religion: 4, justice: 2 } }
];

export const TECHS = [
  { id: "irrigation", name: "Irrigation", unlocks: "Oil workshops and richer farms", siteId: "millstone" },
  { id: "pottery", name: "Fine pottery", unlocks: "Furniture workshops", siteId: "claypit" },
  { id: "writing", name: "Writing", unlocks: "Schools, libraries, and amphitheaters", siteId: "tablets" },
  { id: "masonry", name: "Masonry", unlocks: "Senate", siteId: "quarry" },
  { id: "herbalism", name: "Herbalism", unlocks: "Baths, clinics, and hospitals", siteId: null },
  { id: "engineering", name: "Engineering", unlocks: "Fountains and engineer posts", siteId: null },
  { id: "metallurgy", name: "Metallurgy", unlocks: "Iron mines, iron works, weaponsmiths, army, and navy", siteId: null }
];

export const SITES = [
  { id: "millstone", name: "Old millstone", x: 18, y: 24, techId: "irrigation", hint: "Water once turned this stone." },
  { id: "claypit", name: "Old clay beds", x: 40, y: 32, techId: "pottery", hint: "The earth here is soft and red." },
  { id: "tablets", name: "Stone tablets", x: 26, y: 48, techId: "writing", hint: "Marks are cut into the rock." },
  { id: "quarry", name: "Cut stone yard", x: 52, y: 58, techId: "masonry", hint: "Blocks were shaped, then left behind." }
];

export function riverCenter(y) {
  return 36 + Math.round(Math.sin(y / 11) * 6);
}

function citySeed(cityId = "") {
  return [...String(cityId)].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
}

export function terrainAt(x, y, setting = "river", climate = "temperate", cityId = "") {
  const seed = citySeed(cityId);
  if (x >= 22 && x <= 23 && y >= 22 && y <= 23) return "M";
  if (x >= 2 && x <= 8 && y >= 1 && y <= 8) return "F";
  if (setting === "sea") {
    const coast = 146 + (seed % 5);
    if (x >= coast) return "W";
    if (x > 28 && (x + y * 3 + seed) % 41 === 0) return "H";
    if (x >= coast - 8 || (x * 5 + y * 7 + seed) % 13 === 0) return "F";
    return climate === "desert" || climate === "africa" ? "S" : "G";
  }
  if (setting === "inland") {
    if (x > 28 && (x + y * 3 + seed) % 37 === 0) return "H";
    if ((x * 5 + y * 7 + seed) % (climate === "desert" ? 23 : 17) === 0) return "F";
    return climate === "desert" || climate === "africa" ? "S" : "G";
  }
  const river = riverCenter(y) + (seed % 7) - 3;
  if (Math.abs(x - river) <= 1) return "W";
  if (x > 28 && (x + y * 3 + seed) % 41 === 0 && Math.abs(x - river) > 3) return "H";
  if (Math.abs(x - river) <= 4) return "F";
  if (x > 10 && (x * 5 + y * 7 + seed) % 13 === 0) return "F";
  return climate === "northern" ? "G" : climate === "desert" ? "S" : "G";
}

export function startsEmpty(x, y, setting = "river", climate = "temperate") {
  const code = terrainAt(x, y, setting, climate);
  return (code === "G" || code === "S") && x > 8 && (x * 3 + y * 5) % 7 === 0;
}

export function startsEmptyOn(x, y, setting = "river", climate = "temperate", cityId = "") {
  const code = terrainAt(x, y, setting, climate, cityId);
  return (code === "G" || code === "S") && x > 8 && (x * 3 + y * 5) % 7 === 0;
}

export function citySettingFor(index) {
  return ["river", "sea", "inland"][index % 3];
}

export const TRIVIA = [
  { id: "t1", q: "How many sides does a triangle have?", answers: ["3", "4", "5"], correct: 0, hint: "Tri means three." },
  { id: "t2", q: "What do bees make?", answers: ["Milk", "Honey", "Bread"], correct: 1, hint: "It is sweet and golden." },
  { id: "t3", q: "Which planet do we live on?", answers: ["Mars", "Earth", "Venus"], correct: 1, hint: "Look down at the ground." },
  { id: "t4", q: "What is frozen water called?", answers: ["Steam", "Ice", "Sand"], correct: 1, hint: "It is cold and hard." },
  { id: "t5", q: "How many days are in a week?", answers: ["5", "7", "10"], correct: 1, hint: "Sunday through Saturday." },
  { id: "t6", q: "What do plants need from the sky to grow?", answers: ["Sunlight", "Rocks", "Shoes"], correct: 0, hint: "Farms face the open sky." },
  { id: "t7", q: "Which animal is known for spinning a web?", answers: ["Spider", "Cow", "Duck"], correct: 0, hint: "It has eight legs." },
  { id: "t8", q: "How many hours are in a day?", answers: ["12", "24", "60"], correct: 1, hint: "Day and night together." },
  { id: "t9", q: "What is 2 + 2?", answers: ["3", "4", "5"], correct: 1, hint: "Two pairs make this." },
  { id: "t10", q: "Which shape is round with no corners?", answers: ["Square", "Circle", "Triangle"], correct: 1, hint: "A wheel has this shape." },
  { id: "t11", q: "What falls from clouds in wet weather?", answers: ["Rain", "Smoke", "Leaves"], correct: 0, hint: "Farms drink this." },
  { id: "t12", q: "How many legs does a dog have?", answers: ["2", "4", "6"], correct: 1, hint: "Count them on a walk." },
  { id: "t13", q: "What color is the sky on a clear day?", answers: ["Blue", "Green", "Brown"], correct: 0, hint: "Look up." },
  { id: "t14", q: "A farmer grows food in a…", answers: ["Field", "Chimney", "Attic"], correct: 0, hint: "Farms sit on open land." },
  { id: "t15", q: "What do we call a baby cat?", answers: ["Puppy", "Kitten", "Calf"], correct: 1, hint: "It is a small cat." },
  { id: "t16", q: "Which meal is usually eaten in the morning?", answers: ["Breakfast", "Dinner", "Supper"], correct: 0, hint: "The day starts with it." }
];

export const CHALLENGE_TEMPLATES = [
  { type: "food", title: "Food shortage", make: (season) => ({ need: 16 + season, seasons: 2, text: (need, seasons) => `Granaries are thin. Store ${need} food within ${seasons} seasons.` }) },
  { type: "health", title: "Sickness in the streets", make: () => ({ need: 6, seasons: 2, text: (need, seasons) => `Keep city health at ${need} or higher for ${seasons} seasons.` }) },
  { type: "gods", title: "The gods are watching", make: () => ({ need: 55, seasons: 2, text: (need, seasons) => `Raise average god mood to ${need} or higher within ${seasons} seasons.` }) },
  { type: "housing", title: "Newcomers at the gate", make: (season) => ({ need: 12 + season, seasons: 2, text: (need, seasons) => `House ${need} people within ${seasons} seasons.` }) },
  { type: "request", title: "A request from the city", make: (season) => ({ need: 40 + season * 4, seasons: 2, text: (need, seasons) => `The treasury asks for ${need} coins within ${seasons} seasons.` }) }
];

export const TERRAIN_MAP = [
  "GGHHGGWW",
  "GFFGGGWG",
  "GGRGGGGG",
  "GGGGGGRG",
  "HGGMMGGG",
  "GGGGGGHG",
  "GWGGGGGG",
  "GGRGGGHG",
  "WWGGGGGG",
  "GGGHGGRG"
];

export const TAX_RATES = {
  none: { id: "none", name: "No tax", rate: 0, sentiment: 8 },
  low: { id: "low", name: "Low tax", rate: 0.05, sentiment: 3 },
  normal: { id: "normal", name: "Normal tax", rate: 0.07, sentiment: 0 },
  high: { id: "high", name: "High tax", rate: 0.12, sentiment: -6 },
  harsh: { id: "harsh", name: "Harsh tax", rate: 0.18, sentiment: -12 }
};

export const WAGE_RATES = {
  low: { id: "low", name: "Low wages", pay: 2, sentiment: -6 },
  normal: { id: "normal", name: "Normal wages", pay: 3, sentiment: 0 },
  high: { id: "high", name: "High wages", pay: 4, sentiment: 6 }
};

export const FUTURE_HOOKS = {
  photoQuests: {
    enabled: false,
    permission: "camera",
    defaultOn: false,
    summary: "Optional later: a family photo can complete a discovery. This version never asks for the camera."
  },
  nearbyPlay: {
    enabled: false,
    permission: ["wifi"],
    defaultOn: false,
    summary: "Next networking goal: same-Wi-Fi family play on a private network only. No public matchmaking. This version stays pass-and-play on one device."
  },
  crossDeviceSync: {
    enabled: false,
    summary: "Saves carry family id, device id, revision, and updated time so a later version can sync each city."
  }
};

const SEA_STOCK = { wheat: 24, olives: 14, grapes: 6, clay: 6, timber: 8, iron: 3, pottery: 4, furniture: 2, oil: 2, wine: 2, art: 1, ironware: 1, weapons: 1 };
const RIVER_STOCK = { wheat: 16, olives: 10, grapes: 8, clay: 14, timber: 14, iron: 4, pottery: 6, furniture: 3, oil: 1, wine: 3, art: 1, ironware: 2, weapons: 1 };
const INLAND_STOCK = { wheat: 12, olives: 6, grapes: 4, clay: 8, timber: 18, iron: 10, pottery: 3, furniture: 2, oil: 1, wine: 1, art: 2, ironware: 3, weapons: 2 };
const BUY = { wheat: 12, vegetables: 13, olives: 22, grapes: 20, clay: 19, sand: 18, timber: 27, iron: 25, gold: 29, marble: 50, pottery: 52, glass: 50, furniture: 70, oil: 54, wine: 72, jewelry: 74, art: 80, ironware: 68, weapons: 106, armor: 100, amber: 150, silk: 180, spice: 180, incense: 180, perfume: 180, meat: 14, wool: 23, clothing: 56, salt: 150, honey: 180, furs: 180, ivory: 180, papyrus: 180, cosmetics: 180 };
const SELL = { wheat: 14, vegetables: 16, olives: 26, grapes: 24, clay: 23, sand: 22, timber: 32, iron: 30, gold: 35, marble: 60, pottery: 62, glass: 60, furniture: 84, oil: 65, wine: 86, jewelry: 89, art: 96, ironware: 82, weapons: 127, armor: 120, amber: 130, silk: 150, spice: 150, incense: 150, perfume: 150, meat: 17, wool: 27, clothing: 67, salt: 130, honey: 150, furs: 150, ivory: 150, papyrus: 150, cosmetics: 150 };

function foundingCity(partial) {
  const stock = partial.setting === "sea" ? SEA_STOCK : partial.setting === "river" ? RIVER_STOCK : INLAND_STOCK;
  return {
    ...partial,
    coins: 4000,
    stock: { ...stock, amber: 4, silk: 4, spice: 4, incense: 4, perfume: 4, ...(partial.stock || {}) },
    buyPrice: { ...BUY, ...(partial.buyPrice || {}) },
    sellPrice: { ...SELL, ...(partial.sellPrice || {}) }
  };
}

export const FOUNDING_CITIES = [
  foundingCity({ id: "genoa", name: "Genoa", setting: "sea", climate: "temperate", region: "Southern Europe", waterTrade: "sea", blurb: "Sea city. Trade needs a port on the shore.", worldX: 22, worldY: 28 }),
  foundingCity({ id: "brundisium", name: "Brundisium", setting: "sea", climate: "temperate", region: "Southern Europe", waterTrade: "sea", blurb: "Sea city with iron, clay, and timber.", worldX: 22, worldY: 56, stock: { iron: 8 } }),
  foundingCity({ id: "syracusae", name: "Syracusae", setting: "sea", climate: "temperate", region: "Southern Europe", waterTrade: "sea", blurb: "Island port with rich farmland, olives, and grapes.", worldX: 22, worldY: 84, stock: { olives: 18, grapes: 12 } }),
  foundingCity({ id: "tarraco", name: "Tarraco", setting: "sea", climate: "temperate", region: "Southern Europe", waterTrade: "sea", blurb: "Sea city. Farms and shore trade.", worldX: 22, worldY: 112 }),
  foundingCity({ id: "carthago", name: "Carthago", setting: "sea", climate: "africa", region: "North Africa", waterTrade: "sea", blurb: "North African sea city.", worldX: 22, worldY: 140 }),
  foundingCity({ id: "alexandria", name: "Alexandria", setting: "sea", climate: "africa", region: "North Africa", waterTrade: "sea", blurb: "Sea city in dry country. Grain, clay, and sand.", worldX: 22, worldY: 168, stock: { wheat: 28, clay: 12 } }),
  foundingCity({ id: "lugdunum", name: "Lugdunum", setting: "river", climate: "northern", region: "Northern Europe", waterTrade: "river", blurb: "River city at a meeting of waters. Iron, clay, and timber.", worldX: 134, worldY: 36, stock: { iron: 10, timber: 18 } }),
  foundingCity({ id: "londinium", name: "Londinium", setting: "river", climate: "northern", region: "Northern Europe", waterTrade: "river", blurb: "Northern river city. Timber, clay, iron, and marble country.", worldX: 140, worldY: 64, stock: { timber: 22 } }),
  foundingCity({ id: "corduba", name: "Corduba", setting: "river", climate: "temperate", region: "Southern Europe", waterTrade: "river", blurb: "River city. Open play country with one river.", worldX: 128, worldY: 92 }),
  foundingCity({ id: "narbo", name: "Narbo", setting: "river", climate: "temperate", region: "Southern Europe", waterTrade: "river", blurb: "River city with two waterways.", worldX: 136, worldY: 120 }),
  foundingCity({ id: "cyrene", name: "Cyrene", setting: "river", climate: "africa", region: "North Africa", waterTrade: "river", blurb: "North African river city.", worldX: 130, worldY: 148 }),
  foundingCity({ id: "capua", name: "Capua", setting: "inland", climate: "temperate", region: "Southern Europe", waterTrade: "none", blurb: "Inland city. A lake, meadows, clay, and timber. No water trade.", worldX: 258, worldY: 32 }),
  foundingCity({ id: "verona", name: "Verona", setting: "inland", climate: "temperate", region: "Southern Europe", waterTrade: "none", blurb: "Inland city. Fertile meadows, clay, and timber. No water trade.", worldX: 258, worldY: 62 }),
  foundingCity({ id: "mediolanum", name: "Mediolanum", setting: "inland", climate: "northern", region: "Southern Europe", waterTrade: "none", blurb: "Inland city. Clay and timber, camel trade.", worldX: 258, worldY: 92, stock: { clay: 16, timber: 20 } }),
  foundingCity({ id: "tingis", name: "Tingis", setting: "inland", climate: "africa", region: "North Africa", waterTrade: "none", blurb: "Inland city with little water. Iron, timber, and sand.", worldX: 258, worldY: 122, stock: { iron: 12 } }),
  foundingCity({ id: "caesarea", name: "Caesarea", setting: "inland", climate: "desert", region: "Desert", waterTrade: "none", blurb: "Desert inland city. Sand, marble country, and scarce farms.", worldX: 258, worldY: 152, stock: { timber: 10 } })
];

export const EMPIRE_CITIES = FOUNDING_CITIES;

export const DEFAULT_CITY_PICKS = {
  brother: "lugdunum",
  sister: "genoa",
  grandma: "capua",
  mom: "londinium",
  dad: "corduba",
  grandpa: "syracusae",
  aunt: "verona",
  uncle: "carthago",
  cousin: "narbo",
  niece: "caesarea"
};

export function foundingCityById(id) {
  return FOUNDING_CITIES.find((city) => city.id === id) || null;
}

export function assignCityPicks(rosterIds, picks = {}) {
  const used = new Set();
  const assigned = {};
  for (const playerId of rosterIds) {
    const wanted = picks[playerId] || DEFAULT_CITY_PICKS[playerId];
    const city = foundingCityById(wanted);
    if (city && !used.has(city.id)) {
      assigned[playerId] = city.id;
      used.add(city.id);
    }
  }
  for (const playerId of rosterIds) {
    if (assigned[playerId]) continue;
    const next = FOUNDING_CITIES.find((city) => !used.has(city.id));
    if (!next) throw new Error("No founding city left for this player.");
    assigned[playerId] = next.id;
    used.add(next.id);
  }
  return assigned;
}

export const RAW_GOODS = ["wheat", "vegetables", "olives", "meat", "grapes", "wool", "clay", "sand", "timber", "iron", "gold", "marble"];
export const FINISHED_GOODS = ["pottery", "glass", "clothing", "furniture", "oil", "wine", "jewelry", "art", "ironware", "weapons", "armor"];
export const TRADE_GOODS = [...RAW_GOODS, ...FINISHED_GOODS, "amber", "silk", "spice", "incense", "perfume", "salt", "honey", "furs", "ivory", "papyrus", "cosmetics"];

export const RESOURCE_KEYS = [
  "wheat",
  "vegetables",
  "olives",
  "food",
  "clay",
  "sand",
  "timber",
  "iron",
  "gold",
  "marble",
  "pottery",
  "glass",
  "furniture",
  "oil",
  "weapons",
  "armor",
  "grapes",
  "wine",
  "jewelry",
  "art",
  "ironware",
  "amber",
  "silk",
  "spice",
  "incense",
  "perfume",
  "meat",
  "wool",
  "clothing",
  "salt",
  "honey",
  "furs",
  "ivory",
  "papyrus",
  "cosmetics",
  "horses",
  "ships",
  "coins"
];
