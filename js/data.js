export const SAVE_SCHEMA_VERSION = 7;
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

export const GODS = [
  { id: "ceres", name: "Ceres", domain: "Harvest" },
  { id: "neptune", name: "Neptune", domain: "Sea and water" },
  { id: "mercury", name: "Mercury", domain: "Trade" },
  { id: "mars", name: "Mars", domain: "Army" },
  { id: "venus", name: "Venus", domain: "People" }
];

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
    cost: { coins: 4 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    housing: true,
    desc: "A housing lot. It evolves when services reach it."
  },
  wheat: {
    id: "wheat",
    name: "Wheat farm",
    short: "Wheat",
    cost: { coins: 12, timber: 2 },
    unlockTech: null,
    jobs: 8,
    labor: "food",
    wheat: 8,
    desc: "Grows wheat. Carts take it to a granary on the road net."
  },
  olives: {
    id: "olives",
    name: "Olive farm",
    short: "Olives",
    cost: { coins: 14, timber: 2 },
    unlockTech: null,
    jobs: 8,
    labor: "food",
    olives: 6,
    desc: "Grows olives for food variety and oil."
  },
  claypit: {
    id: "claypit",
    name: "Clay pit",
    short: "Clay",
    cost: { coins: 10, timber: 2 },
    unlockTech: null,
    jobs: 6,
    labor: "industry",
    clay: 6,
    desc: "Raw clay for the pottery workshop."
  },
  timberyard: {
    id: "timberyard",
    name: "Timber yard",
    short: "Timber",
    cost: { coins: 10, timber: 1 },
    unlockTech: null,
    jobs: 6,
    labor: "industry",
    timber: 6,
    desc: "Raw timber for furniture and building."
  },
  ironmine: {
    id: "ironmine",
    name: "Iron mine",
    short: "Iron",
    cost: { coins: 16, timber: 3 },
    unlockTech: "metallurgy",
    jobs: 8,
    labor: "industry",
    iron: 5,
    desc: "Raw iron for the weaponsmith."
  },
  pottery: {
    id: "pottery",
    name: "Pottery workshop",
    short: "Pots",
    cost: { coins: 14, timber: 2 },
    unlockTech: null,
    jobs: 8,
    labor: "industry",
    consumes: { clay: 4 },
    pottery: 4,
    desc: "Turns clay into pottery. Houses need pottery to become insulae."
  },
  furniture: {
    id: "furniture",
    name: "Woodworks",
    short: "Woodw",
    cost: { coins: 14, timber: 2 },
    unlockTech: "pottery",
    jobs: 8,
    labor: "industry",
    consumes: { timber: 4 },
    furniture: 3,
    desc: "Woodwork shop. Turns timber into furniture and woodwork for villas and theaters."
  },
  oilworks: {
    id: "oilworks",
    name: "Oil workshop",
    short: "Oil",
    cost: { coins: 16, timber: 2 },
    unlockTech: "irrigation",
    jobs: 8,
    labor: "industry",
    consumes: { olives: 4 },
    oil: 3,
    desc: "Presses olives into oil. Palaces want oil."
  },
  weaponsmith: {
    id: "weaponsmith",
    name: "Weaponsmith",
    short: "Arms",
    cost: { coins: 18, timber: 3 },
    unlockTech: "metallurgy",
    jobs: 8,
    labor: "industry",
    consumes: { iron: 3, timber: 1 },
    weapons: 2,
    desc: "Turns iron and timber into weapons for the barracks."
  },
  granary: {
    id: "granary",
    name: "Granary",
    short: "Granary",
    cost: { coins: 16, timber: 3 },
    unlockTech: null,
    jobs: 4,
    labor: "food",
    desc: "Stores wheat and olives. Markets draw food from here."
  },
  warehouse: {
    id: "warehouse",
    name: "Warehouse",
    short: "Store",
    cost: { coins: 16, timber: 3 },
    unlockTech: null,
    jobs: 4,
    labor: "industry",
    desc: "Stores clay, timber, iron, pottery, furniture, oil, and weapons."
  },
  market: {
    id: "market",
    name: "Market",
    short: "Market",
    cost: { coins: 18, timber: 2 },
    unlockTech: null,
    jobs: 6,
    labor: "food",
    service: "food",
    desc: "Sends buyers for food and goods, then serves nearby houses."
  },
  well: {
    id: "well",
    name: "Well",
    short: "Well",
    cost: { coins: 6 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    service: "water",
    water: 1,
    desc: "Local water. Houses beside a well can leave tents."
  },
  fountain: {
    id: "fountain",
    name: "Fountain",
    short: "Fount",
    cost: { coins: 12, timber: 1 },
    unlockTech: "engineering",
    jobs: 2,
    labor: "water",
    service: "water",
    water: 2,
    desc: "Piped water with a wider reach than a well."
  },
  prefecture: {
    id: "prefecture",
    name: "Prefecture",
    short: "Watch",
    cost: { coins: 12, timber: 2 },
    unlockTech: null,
    jobs: 6,
    labor: "safety",
    service: "safety",
    desc: "Prefects walk the roads and hold down crime."
  },
  engineer: {
    id: "engineer",
    name: "Engineer's post",
    short: "Eng",
    cost: { coins: 12, timber: 2 },
    unlockTech: "engineering",
    jobs: 6,
    labor: "safety",
    service: "engineer",
    desc: "Engineers reduce collapse and fire risk."
  },
  temple: {
    id: "temple",
    name: "Temple",
    short: "Temple",
    cost: { coins: 20, timber: 3 },
    unlockTech: null,
    jobs: 4,
    labor: "religion",
    service: "religion",
    desc: "A temple to one god. Houses need religion to become casae."
  },
  actor: {
    id: "actor",
    name: "Actor colony",
    short: "Actors",
    cost: { coins: 14, timber: 2 },
    unlockTech: null,
    jobs: 6,
    labor: "entertainment",
    desc: "Trains actors. Theaters need actors to put on shows."
  },
  theater: {
    id: "theater",
    name: "Theater",
    short: "Theater",
    cost: { coins: 18, timber: 3 },
    unlockTech: null,
    jobs: 8,
    labor: "entertainment",
    service: "entertainment",
    desc: "Shows for nearby houses. Needs actors and workers."
  },
  gladiator: {
    id: "gladiator",
    name: "Gladiator school",
    short: "Glad",
    cost: { coins: 16, timber: 3 },
    unlockTech: "writing",
    jobs: 8,
    labor: "entertainment",
    desc: "Trains gladiators for the amphitheater."
  },
  amphitheater: {
    id: "amphitheater",
    name: "Amphitheater",
    short: "Arena",
    cost: { coins: 24, timber: 4 },
    unlockTech: "writing",
    jobs: 10,
    labor: "entertainment",
    service: "entertainment2",
    desc: "A second entertainment venue. Villas want more shows."
  },
  school: {
    id: "school",
    name: "School",
    short: "School",
    cost: { coins: 16, timber: 2 },
    unlockTech: "writing",
    jobs: 6,
    labor: "education",
    service: "education",
    desc: "Schoolchildren. Palaces need education."
  },
  library: {
    id: "library",
    name: "Library",
    short: "Library",
    cost: { coins: 20, timber: 3 },
    unlockTech: "writing",
    jobs: 6,
    labor: "education",
    service: "education2",
    desc: "A second education service for higher houses."
  },
  barber: {
    id: "barber",
    name: "Barber",
    short: "Barber",
    cost: { coins: 10, timber: 1 },
    unlockTech: null,
    jobs: 4,
    labor: "health",
    service: "health",
    desc: "Basic health coverage."
  },
  baths: {
    id: "baths",
    name: "Baths",
    short: "Baths",
    cost: { coins: 18, timber: 3 },
    unlockTech: "herbalism",
    jobs: 8,
    labor: "health",
    service: "health2",
    desc: "Baths need water nearby. They raise health and housing."
  },
  clinic: {
    id: "clinic",
    name: "Clinic",
    short: "Clinic",
    cost: { coins: 16, timber: 2 },
    unlockTech: "herbalism",
    jobs: 6,
    labor: "health",
    service: "clinic",
    desc: "Doctors treat sickness."
  },
  hospital: {
    id: "hospital",
    name: "Hospital",
    short: "Hosp",
    cost: { coins: 24, timber: 4 },
    unlockTech: "herbalism",
    jobs: 10,
    labor: "health",
    service: "hospital",
    desc: "Stops outbreaks when staffed."
  },
  forum: {
    id: "forum",
    name: "Forum",
    short: "Forum",
    cost: { coins: 22, timber: 3 },
    unlockTech: null,
    jobs: 6,
    labor: "government",
    service: "tax",
    desc: "Tax collectors. Houses off the forum walk pay little tax."
  },
  senate: {
    id: "senate",
    name: "Senate",
    short: "Senate",
    cost: { coins: 30, timber: 4 },
    unlockTech: "masonry",
    jobs: 8,
    labor: "government",
    service: "tax",
    desc: "A second tax office and a mark of a mature city."
  },
  garden: {
    id: "garden",
    name: "Garden",
    short: "Garden",
    cost: { coins: 6 },
    unlockTech: null,
    jobs: 0,
    labor: null,
    desc: "Raises desirability around nearby houses."
  },
  barracks: {
    id: "barracks",
    name: "Barracks",
    short: "Army",
    cost: { coins: 20, timber: 3 },
    unlockTech: "metallurgy",
    jobs: 8,
    labor: "government",
    desc: "Army barracks. Needs weapons to raise contest strength."
  },
  vineyard: {
    id: "vineyard",
    name: "Vineyard",
    short: "Vines",
    cost: { coins: 14, timber: 2 },
    unlockTech: null,
    jobs: 8,
    labor: "food",
    grapes: 6,
    desc: "Grows grapes for the wine works."
  },
  wineworks: {
    id: "wineworks",
    name: "Wine works",
    short: "Wine",
    cost: { coins: 16, timber: 2 },
    unlockTech: "irrigation",
    jobs: 8,
    labor: "industry",
    consumes: { grapes: 4 },
    wine: 3,
    desc: "Turns grapes into wine. Wine raises luxury."
  },
  artstudio: {
    id: "artstudio",
    name: "Art studio",
    short: "Art",
    cost: { coins: 16, timber: 2 },
    unlockTech: "writing",
    jobs: 6,
    labor: "industry",
    consumes: { clay: 2, oil: 1 },
    art: 2,
    desc: "Makes art from clay and oil. Art raises luxury."
  },
  ironworks: {
    id: "ironworks",
    name: "Iron works",
    short: "Ironw",
    cost: { coins: 18, timber: 3 },
    unlockTech: "metallurgy",
    jobs: 8,
    labor: "industry",
    consumes: { iron: 3 },
    ironware: 2,
    desc: "Turns iron into ironware for building and the army."
  },
  dock: {
    id: "dock",
    name: "Dock",
    short: "Dock",
    cost: { coins: 18, timber: 4 },
    unlockTech: null,
    jobs: 6,
    labor: "industry",
    shore: true,
    desc: "Must sit beside water. Opens sea trade with the empire."
  },
  wharf: {
    id: "wharf",
    name: "Wharf",
    short: "Wharf",
    cost: { coins: 14, timber: 3 },
    unlockTech: null,
    jobs: 6,
    labor: "food",
    shore: true,
    fish: 4,
    desc: "Must sit beside water. Lands fish for the granary."
  },
  stables: {
    id: "stables",
    name: "Stables",
    short: "Stable",
    cost: { coins: 16, timber: 3 },
    unlockTech: null,
    jobs: 6,
    labor: "food",
    horses: 2,
    desc: "Raises horses for the army and city shows."
  },
  fort: {
    id: "fort",
    name: "Army fort",
    short: "Fort",
    cost: { coins: 24, timber: 4 },
    unlockTech: "metallurgy",
    jobs: 10,
    labor: "government",
    desc: "Army fort. Needs weapons and horses to hold the city."
  },
  navyyard: {
    id: "navyyard",
    name: "Navy yard",
    short: "Navy",
    cost: { coins: 26, timber: 5 },
    unlockTech: "metallurgy",
    jobs: 10,
    labor: "industry",
    shore: true,
    consumes: { timber: 4, ironware: 1 },
    ships: 1,
    desc: "Must sit beside water. Builds ships for the navy."
  },
  caravan: {
    id: "caravan",
    name: "Camel yard",
    short: "Camels",
    cost: { coins: 18, timber: 3 },
    unlockTech: null,
    jobs: 6,
    labor: "industry",
    desc: "Inland cities trade with the empire by camel caravan."
  }
};

export const HOUSE_LEVELS = [
  { level: 0, name: "Small tent", short: "Tent", cap: 3, need: {} },
  { level: 1, name: "Large tent", short: "Tent", cap: 5, need: { road: true } },
  { level: 2, name: "Small shack", short: "Shack", cap: 7, need: { road: true, water: 1 } },
  { level: 3, name: "Large shack", short: "Shack", cap: 9, need: { road: true, water: 1, food: 1 } },
  { level: 4, name: "Hovel", short: "Hovel", cap: 11, need: { road: true, water: 1, food: 1, religion: 1 } },
  { level: 5, name: "Casa", short: "Casa", cap: 13, need: { road: true, water: 1, food: 1, religion: 1, pottery: 1 } },
  { level: 6, name: "Insula", short: "Insula", cap: 17, need: { road: true, water: 1, food: 1, religion: 1, pottery: 1, furniture: 1, entertainment: 1 } },
  { level: 7, name: "Villa", short: "Villa", cap: 21, need: { road: true, water: 2, food: 2, religion: 1, pottery: 1, furniture: 1, wine: 1, entertainment: 2, health: 1 } },
  { level: 8, name: "Palace", short: "Palace", cap: 25, need: { road: true, water: 2, food: 2, religion: 2, pottery: 1, furniture: 1, oil: 1, wine: 1, art: 1, entertainment: 2, health: 2, education: 1 } }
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

export function terrainAt(x, y, setting = "river") {
  if (x >= 22 && x <= 23 && y >= 22 && y <= 23) return "M";
  if (setting === "sea") {
    if (x >= 148) return "W";
    if (x > 28 && (x + y * 3) % 41 === 0) return "H";
    if (x >= 140 || (x * 5 + y * 7) % 13 === 0) return "F";
    return "G";
  }
  if (setting === "inland") {
    if (x > 28 && (x + y * 3) % 37 === 0) return "H";
    if ((x * 5 + y * 7) % 17 === 0) return "F";
    return "G";
  }
  const river = riverCenter(y);
  if (Math.abs(x - river) <= 1) return "W";
  if (x > 28 && (x + y * 3) % 41 === 0 && Math.abs(x - river) > 3) return "H";
  if (Math.abs(x - river) <= 4) return "F";
  if (x > 10 && (x * 5 + y * 7) % 13 === 0) return "F";
  return "G";
}

export function startsEmpty(x, y, setting = "river") {
  return terrainAt(x, y, setting) === "G" && x > 8 && (x * 3 + y * 5) % 7 === 0;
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

export const EMPIRE_CITIES = [
  {
    id: "ostia",
    name: "Ostia",
    setting: "sea",
    blurb: "Harbor city. Buys pottery and furniture, sells wheat and olives.",
    coins: 90,
    stock: { wheat: 24, olives: 14, grapes: 6, clay: 6, timber: 8, iron: 3, pottery: 4, furniture: 2, oil: 2, wine: 2, art: 1, ironware: 1, weapons: 1 },
    buyPrice: { wheat: 1, olives: 2, grapes: 2, clay: 1, timber: 2, iron: 3, pottery: 2, furniture: 4, oil: 4, wine: 4, art: 5, ironware: 4, weapons: 5 },
    sellPrice: { wheat: 1, olives: 2, grapes: 2, clay: 1, timber: 2, iron: 3, pottery: 3, furniture: 5, oil: 5, wine: 5, art: 6, ironware: 5, weapons: 6 }
  },
  {
    id: "capua",
    name: "Capua",
    setting: "river",
    blurb: "Farm and workshop city. Buys oil and weapons, sells clay and timber.",
    coins: 80,
    stock: { wheat: 16, olives: 10, grapes: 8, clay: 14, timber: 14, iron: 4, pottery: 6, furniture: 3, oil: 1, wine: 3, art: 1, ironware: 2, weapons: 1 },
    buyPrice: { wheat: 1, olives: 2, grapes: 2, clay: 1, timber: 2, iron: 3, pottery: 2, furniture: 3, oil: 4, wine: 4, art: 5, ironware: 4, weapons: 5 },
    sellPrice: { wheat: 1, olives: 2, grapes: 2, clay: 1, timber: 2, iron: 3, pottery: 3, furniture: 5, oil: 5, wine: 5, art: 6, ironware: 5, weapons: 6 }
  },
  {
    id: "lugdunum",
    name: "Lugdunum",
    setting: "inland",
    blurb: "Inland city. Camel traders carry its iron and timber.",
    coins: 85,
    stock: { wheat: 12, olives: 6, grapes: 4, clay: 8, timber: 18, iron: 10, pottery: 3, furniture: 2, oil: 1, wine: 1, art: 2, ironware: 3, weapons: 2 },
    buyPrice: { wheat: 1, olives: 2, grapes: 2, clay: 1, timber: 1, iron: 2, pottery: 3, furniture: 4, oil: 5, wine: 5, art: 4, ironware: 3, weapons: 4 },
    sellPrice: { wheat: 2, olives: 2, grapes: 3, clay: 1, timber: 1, iron: 2, pottery: 3, furniture: 5, oil: 5, wine: 6, art: 6, ironware: 4, weapons: 5 }
  }
];

export const RAW_GOODS = ["wheat", "olives", "grapes", "clay", "timber", "iron"];
export const FINISHED_GOODS = ["pottery", "furniture", "oil", "wine", "art", "ironware", "weapons"];
export const TRADE_GOODS = [...RAW_GOODS, ...FINISHED_GOODS];

export const RESOURCE_KEYS = [
  "wheat",
  "olives",
  "food",
  "clay",
  "timber",
  "iron",
  "pottery",
  "furniture",
  "oil",
  "weapons",
  "grapes",
  "wine",
  "art",
  "ironware",
  "horses",
  "ships",
  "coins"
];
