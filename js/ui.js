import { BUILDINGS, COLS, FINISHED_GOODS, FOUNDING_CITIES, GODS, HOUSE_LEVELS, LABOR_CATS, MAX_PLAYERS, MIN_PLAYERS, RAW_GOODS, ROWS, TAX_RATES, TECHS, TRADE_GOODS, WAGE_RATES, WORLD_COLS, WORLD_ROWS, WORLD_TILES, cleanPlayerName, makeNamedRoster, rosterFromState } from "./data.js";
import { cityGroundSvg, tileArt, worldGroundSvg } from "./art.js";
import { paintCity, tileFromCanvas } from "./viewmap.js";
import { worldTerrainAt } from "./world.js";
import { ADVISORS, advisorReport, graphSvg } from "./advisors.js";
import { joinWifiGame, onPrivateWifi, pullWifiState, pushWifiState, scanWifiGames, startWifiHost, takeWifiJoin, wifiAvailable } from "./wifi.js";
import {
  answerTrivia,
  availableBuildings,
  breakTribute,
  bumpLabor,
  buyFood,
  cancelTrivia,
  clearLand,
  conquerCity,
  contestStrength,
  empireBuy,
  empireSell,
  endTurn,
  evolveHouseNow,
  adoptWifiPlayer,
  familyTrade,
  fightCity,
  raidCity,
  marchToward,
  forecast,
  holdFestival,
  holdParty,
  inspectTile,
  moveBuilding,
  movePeople,
  offerToGods,
  offerAlliance,
  placeBuilding,
  sellGoods,
  sendAid,
  sendGift,
  navyPatrol,
  tradeRoute,
  setTaxRate,
  setWageRate,
  snapshot,
  startExplore,
  startStudy,
  upgradeTool,
  useSeal
} from "./engine.js";

const TABS = [
  { id: "city", label: "City" },
  { id: "build", label: "Build" },
  { id: "world", label: "World" },
  { id: "advise", label: "Advise" },
  { id: "family", label: "Family" },
  { id: "tools", label: "Tools" }
];

const BUILD_GROUPS = [
  { id: "land", name: "Land", hint: "Clear brush, roads, houses, gardens", ids: ["clear", "road", "housing", "insula", "domus", "villa", "garden"] },
  { id: "food", name: "Food", hint: "Farms, fields, pastures, markets", ids: ["wheat", "wheatfield", "vegetables", "vegfield", "olives", "olivegrove", "vineyard", "grapefield", "cattle", "cattlepasture", "sheep", "sheeppasture", "wharf", "granary", "market", "basicmarket", "luxurymarket", "exoticmarket"] },
  { id: "industry", name: "Industry", hint: "Farms, raw goods, and workshops", ids: ["wheat", "wheatfield", "vegetables", "vegfield", "olives", "olivegrove", "vineyard", "grapefield", "cattle", "sheep", "claypit", "sandpit", "timberyard", "ironmine", "goldmine", "marblequarry", "pottery", "glassworks", "clothing", "furniture", "oilworks", "jewelry", "wineworks", "artstudio", "ironworks", "weaponsmith", "armorworks", "granary", "warehouse", "market"] },
  { id: "forces", name: "Harbor and army", hint: "Docks, forts, drill, navy", ids: ["dock", "caravan", "bridge", "shipbridge", "stables", "barracks", "messhall", "drillyard", "fort", "lightfort", "heavyfort", "cavalryfort", "missilefort", "navyyard", "wall", "tower", "gate"] },
  { id: "decor", name: "Decoration", hint: "Trees, hedges, statues, plazas", ids: ["hedge", "tallhedge", "shrub", "smalltree", "midtree", "talltree", "obelisk", "bust", "statue", "hunterstatue", "riderstatue", "chariotstatue", "wingedstatue", "bench", "milestone", "courtyard", "colonnade", "plaza"] },
  { id: "safety", name: "Water and safety", hint: "Wells, fountains, watch, engineers", ids: ["well", "fountain", "pump", "reservoir", "prefecture", "engineer", "wall"] },
  { id: "works", name: "Engineering", hint: "Engineers and decorations", ids: ["engineer", "bridge", "shipbridge", "hedge", "tallhedge", "shrub", "smalltree", "midtree", "talltree", "obelisk", "bust", "statue", "hunterstatue", "riderstatue", "chariotstatue", "wingedstatue", "bench", "milestone", "courtyard", "colonnade", "plaza", "garden"] },
  { id: "gods", name: "Gods and shows", hint: "Temples, actors, theaters", ids: ["shrine", "temple", "odeum", "actor", "theater", "gladiator", "amphitheater", "coliseum"] },
  { id: "care", name: "Health and school", hint: "Baths, clinics, schools", ids: ["barber", "baths", "clinic", "hospital", "school", "library"] },
  { id: "hall", name: "City hall", hint: "Forum and senate", ids: ["forum", "senate", "basilica", "plaza"] }
];

export function createUi(root, api) {
  const view = {
    screen: "title",
    tab: "city",
    selected: null,
    buildType: "clear",
    movingFrom: null,
    familyTarget: "p2",
    giveGood: "clay",
    takeGood: "pottery",
    empireTarget: "",
    overlay: "none",
    sandbox: false,
    panelHidden: false,
    turn: 0,
    message: "",
    passDevice: false,
    godPick: "ceres",
    advisor: "overview",
    setupPlayers: [{ id: "p1", name: "" }],
    setupPicks: { p1: "lugdunum" },
    wifiGames: [],
    wifiHost: "",
    wifiRole: "",
    camX: 32,
    camY: 14,
    worldCamX: 10,
    worldCamY: 16,
    worldTarget: "p2",
    buildGroup: null,
    tilePx: 42,
    mapW: 0,
    mapH: 0,
    drag: null,
    pinch: null
  };

  function roster() {
    if (api.state) return rosterFromState(api.state);
    return makeNamedRoster(view.setupPlayers);
  }

  function escapeHtml(value) {
    return String(value || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function setupReady() {
    return Boolean(cleanPlayerName(view.setupPlayers[0]?.name));
  }

  function localPlayer() {
    return { id: "p1", name: cleanPlayerName(view.setupPlayers[0]?.name) };
  }

  function nextSetupCity(taken) {
    return FOUNDING_CITIES.find((city) => !taken.has(city.id))?.id || FOUNDING_CITIES[0].id;
  }

  function centerWorldOnParty() {
    const state = api.state;
    if (!state?.world) return;
    const player = state.rosterIds[state.turnIndex];
    const party = state.world.parties[player];
    if (!party) return;
    view.worldCamX = Math.max(0, party.x - 4);
    view.worldCamY = Math.max(0, party.y - 4);
  }

  function setState(next, message = "") {
    api.state = next;
    view.message = message;
    api.save();
    render();
  }

  function act(result) {
    if (!result.ok) {
      view.message = result.reason;
      render();
      return;
    }
    setState(result.state, result.message || "");
  }

  function renderTitle() {
    const saved = api.hasSave();
    root.innerHTML = `
      <main class="screen">
        <section class="hero">
          <h1>Kinstead</h1>
          <p>Each phone is one player. Clear bush, lay roads, and raise a city of houses, workshops, and civic buildings.</p>
          <p>Play against the game when you are alone. Play against family phones when they are on the same private Wi-Fi.</p>
        </section>
        <div class="stack">
          <button class="primary" data-act="setup">New family game</button>
          <button class="good" data-act="continue" ${saved ? "" : "disabled"}>Continue saved cities</button>
          <button data-act="help">How to play</button>
        </div>
        <section class="card" style="padding:14px">
          <p><b>Same private Wi-Fi is the join rule.</b> No public matchmaking. Sensors stay off.</p>
        </section>
      </main>
    `;
  }

  function renderSetup() {
    root.innerHTML = `
      <main class="screen">
        <section class="hero">
          <h1>Your player</h1>
          <p>This phone is one player. Enter your name, then choose your city.</p>
        </section>
        <section class="card player-card">
          <label>Your name
            <input class="name-entry" data-name="p1" maxlength="18" value="${escapeHtml(view.setupPlayers[0].name)}" placeholder="Enter a name" autocomplete="off" autocapitalize="words" enterkeyhint="done" inputmode="text" />
          </label>
          <p class="muted">Choose a city</p>
          <div class="row">${FOUNDING_CITIES.map((city) => {
            const pick = view.setupPicks.p1;
            return `<button data-pick="p1:${city.id}" class="${pick === city.id ? "primary" : ""}">${city.name} · ${city.setting}</button>`;
          }).join("")}</div>
        </section>
        <button data-act="sandbox" class="${view.sandbox ? "primary" : ""}">${view.sandbox ? "Sandbox on" : "Sandbox off"}</button>
        <button class="primary" data-act="new" ${setupReady() ? "" : "disabled"}>Play against the game</button>
        <button data-act="host-wifi" ${setupReady() ? "" : "disabled"}>Host on this Wi-Fi</button>
        <button data-act="scan-wifi" ${setupReady() ? "" : "disabled"}>Find games on this Wi-Fi</button>
        ${view.wifiGames.map((game) => `<button data-join="${escapeHtml(game.host)}">${escapeHtml(game.name || "Family game")} · ${escapeHtml(game.host)}</button>`).join("")}
        <p class="muted">${wifiAvailable() ? (onPrivateWifi() ? "Private Wi-Fi is ready." : "Connect to the same private Wi-Fi to join another phone.") : "Wi-Fi join is available in the Android app. This screen can still play against the game."}</p>
        <button data-act="title">Back</button>
      </main>
    `;
  }

  function renderHelp() {
    root.innerHTML = `
      <main class="screen">
        <section class="hero">
          <h1>How to play</h1>
          <p>Each person takes a turn in their own city. Roads cost no action. Other buildings use one of 5 actions.</p>
        </section>
        <section class="card stack" style="padding:14px">
          <p>Clear bush first, then lay roads, lots, wells, farms, granaries, and markets. Houses evolve from tents to palaces when water, food, religion, goods, shows, health, and schools reach them.</p>
          <p>Workers come from the population. Set labor priority, wages, and taxes on the Advise tab. Newcomers arrive when sentiment, jobs, and living standards are good, and they leave when those fail.</p>
          <p>Clay becomes pottery, timber becomes furniture, olives become oil, iron becomes weapons. Temples and festivals keep Ceres, Neptune, Mercury, Mars, and Venus happy.</p>
          <button class="primary" data-act="title">Back</button>
        </section>
      </main>
    `;
  }

  function renderPlay() {
    const state = api.state;
    const snap = snapshot(state);
    const city = snap.city;
    const player = snap.player;
    const others = roster().filter((p) => p.id !== player.id);
    if (!others.some((p) => p.id === view.familyTarget)) view.familyTarget = others[0].id;
    if (!(state.empire || []).some((c) => c.id === view.empireTarget)) view.empireTarget = state.empire?.[0]?.id || "";
    const r = city.resources;
    const mapPx = Math.max(280, view.mapW || window.innerWidth - 8);
    const mapPy = Math.max(280, view.mapH || window.innerHeight - 220);
    const visCols = Math.max(6, Math.ceil(mapPx / view.tilePx));
    const visRows = Math.max(6, Math.ceil(mapPy / view.tilePx));
    const worldView = view.tab === "world";
    const cols = worldView ? WORLD_COLS : COLS;
    const rows = worldView ? WORLD_ROWS : ROWS;
    if (worldView) {
      view.worldCamX = Math.max(0, Math.min(cols - visCols, view.worldCamX));
      view.worldCamY = Math.max(0, Math.min(rows - visRows, view.worldCamY));
    } else {
      view.camX = Math.max(0, Math.min(cols - visCols, view.camX));
      view.camY = Math.max(0, Math.min(rows - visRows, view.camY));
    }
    const camX = worldView ? view.worldCamX : view.camX;
    const camY = worldView ? view.worldCamY : view.camY;
    const byPos = new Map(city.buildings.map((b) => [`${b.x},${b.y}`, b]));
    const tiles = [];
    const routeTiles = new Set();
    if (worldView && state.world) {
      for (const route of state.world.routes || []) {
        for (const [x, y] of route.path || []) routeTiles.add(`${x},${y}:${route.kind}`);
      }
    }
    for (let y = camY; y < Math.min(rows, camY + visRows); y += 1) {
      for (let x = camX; x < Math.min(cols, camX + visCols); x += 1) {
        if (worldView) {
          const site = (state.world?.sites || []).find((s) => s.x === x && s.y === y);
          const party = Object.values(state.world?.parties || {}).find((p) => p.x === x && p.y === y);
          const selected = view.selected && view.selected.x === x && view.selected.y === y;
          const mark = site ? site.name : party ? `${party.ownerId} party` : worldTerrainAt(x, y);
          const overlay = site
            ? `<span class="world-mark" style="background:${roster().find((p) => p.id === site.ownerId)?.color || "#6b4c8a"}">${site.name.slice(0, 1)}</span>`
            : party
              ? `<span class="world-mark party">${party.ownerId.slice(0, 1).toUpperCase()}</span>`
              : routeTiles.has(`${x},${y}:attack`) || routeTiles.has(`${x},${y}:trade`)
                ? `<span class="route-mark"></span>`
                : "";
          tiles.push(`<button class="tile ${selected ? "selected" : ""}" style="width:${view.tilePx}px;height:${view.tilePx}px" data-world-tile="${x},${y}" aria-label="${mark}">${overlay}</button>`);
        } else {
          const tile = city.tiles[y * COLS + x];
          const building = byPos.get(`${x},${y}`);
          const selected = view.selected && view.selected.x === x && view.selected.y === y;
          const ground = tile.bush ? "Brush" : tile.empty ? "Empty land" : tile.terrain === "water" ? (tile.waterKind === "sea" ? "Sea" : "River") : tile.terrain;
          tiles.push(`<button class="tile ${selected ? "selected" : ""}" style="width:${view.tilePx}px;height:${view.tilePx}px" data-tile="${x},${y}" aria-label="${building ? BUILDINGS[building.type].name : ground}">${tileArt(tile, building)}</button>`);
        }
      }
    }
    const ground = worldView
      ? worldGroundSvg(worldTerrainAt, camX, camY, visCols, visRows, view.tilePx, WORLD_COLS, WORLD_ROWS)
      : cityGroundSvg(city, camX, camY, visCols, visRows, view.tilePx);

    root.innerHTML = `
      <main class="screen play">
        <div class="top-bar">
          <span>${player.name}</span>
          <span>Treasury <b>${r.coins}</b></span>
          <span>People <b>${city.population}/${city.housing}</b></span>
          <span>Season <b>${state.season}</b></span>
          <span>Actions <b>${state.actionsLeft}</b></span>
          <span>Prosperity <b>${snap.ratings.prosperity ?? 0}</b></span>
          <span>Culture <b>${snap.ratings.culture ?? 0}</b></span>
          <span>Security <b>${snap.ratings.security ?? 0}</b></span>
          <span>Favour <b>${snap.ratings.favor ?? 0}</b></span>
        </div>
        ${city.lastChallengeResult ? `<div class="banner ${city.lastChallengeResult.outcome}">${city.lastChallengeResult.text}</div>` : ""}
        ${city.challenge ? `<div class="banner challenge"><b>${city.challenge.title}.</b> ${city.challenge.text}</div>` : ""}
        ${view.message ? `<div class="banner">${view.message}</div>` : ""}
        <p class="rotate-hint">Turn the device sideways. Drag with a finger to pan. Pinch to zoom.</p>
        <div class="play-layout">
          <div class="map-wrap" id="map-view">
            <div class="map-stage">
              ${worldView ? `${ground}<div class="map" style="grid-template-columns: repeat(${visCols}, ${view.tilePx}px)">${tiles.join("")}</div>` : view.tab === "advise" ? advisorBoard(state, snap) : `<canvas id="city-canvas" width="${Math.max(320, view.mapW || 640)}" height="${Math.max(240, view.mapH || 360)}"></canvas>`}
            </div>
          </div>
          <aside class="side-dock ${view.panelHidden ? "hidden-panel" : ""}">
            ${view.panelHidden ? `<button class="panel-show" data-panel-toggle>‹</button>` : `
            <div class="panel-top">
              <button data-overlay-cycle class="${view.overlay !== "none" ? "primary" : ""}">Overlay</button>
              <button data-panel-toggle title="Hide panel">Hide</button>
            </div>
            <div class="panel-main">
              <button data-tab="advise" class="${view.tab === "advise" ? "primary" : ""}">Advisors</button>
              <button data-tab="world" class="${view.tab === "world" ? "primary" : ""}">Empire</button>
            </div>
            <div class="panel-small">
              <button data-tab="city" class="${view.tab === "city" ? "primary" : ""}">Mission</button>
              <button data-rotate="-1">Left</button>
              <button data-rotate="1">Right</button>
              <button data-north>North</button>
            </div>
            <div class="panel-space">${view.tab === "build" ? constructDock(state) : view.message ? `<p>${view.message}</p>` : ""}</div>
            <div class="build-grid">
              <button data-group="land" class="${view.buildGroup === "land" ? "primary" : ""}">Housing</button>
              <button data-build="clear">Clear</button>
              <button data-build="road">Roads</button>
              <button data-group="safety">Water</button>
              <button data-group="care">Health</button>
              <button data-group="gods">Religion</button>
              <button data-group="care">Education</button>
              <button data-group="gods">Shows</button>
              <button data-group="hall">Forum</button>
              <button data-group="works">Works</button>
              <button data-group="forces">Army</button>
              <button data-group="industry">Industry</button>
            </div>
            <div class="panel-foot">
              <button data-undo>Undo</button>
              <button data-messages>News</button>
              <button data-rotate="1">Turn</button>
              <button data-act="end">End</button>
            </div>`}
          </aside>
        </div>
      </main>
      ${state.pendingTrivia ? triviaHtml(state.pendingTrivia) : ""}
      ${view.passDevice ? passHtml() : ""}
    `;
  }

  function constructDock(state) {
    const buildings = Object.fromEntries(availableBuildings(state).map((b) => [b.id, b]));
    const group = BUILD_GROUPS.find((g) => g.id === view.buildGroup);
    const choices = group
      ? group.ids.map((id) => {
          if (id === "clear") {
            return `<button class="construct-card ${view.buildType === "clear" ? "primary" : ""}" data-build="clear"><b>Clear brush</b><small>Open the land</small></button>`;
          }
          const b = buildings[id];
          return `<button class="construct-card ${view.buildType === id ? "primary" : ""}" data-build="${id}" ${b.locked ? "disabled" : ""}>
            <span class="construct-art">${tileArt({ terrain: "grass", bush: false, empty: true }, { type: id, level: 0 })}</span>
            <b>${b.name}${b.locked ? " · locked" : ""}</b>
            <small>${b.cost.coins || 0} coins</small>
          </button>`;
        }).join("")
      : "";
    return `
      <section class="construct-dock" aria-label="Construction panel">
        ${group ? `<div class="construct-sub">
          <div class="construct-subhead">
            <button data-group-back="1">Back</button>
            <b>${group.name}</b>
          </div>
          <div class="construct-choices">${choices}</div>
        </div>` : ""}
      </section>
    `;
  }

  function advisorBoard(state, snap) {
    const city = snap.city;
    const report = advisorReport(city, view.advisor);
    return `
      <section class="advisor-board">
        <div class="advisor-grid">${ADVISORS.map((a) => `<button data-advisor="${a.id}" class="${view.advisor === a.id ? "primary" : ""}">${a.name}</button>`).join("")}</div>
        <h3>${report.title}</h3>
        <div class="stat-grid">${report.stats.map(([label, value]) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`).join("")}</div>
        <p>${report.effects}</p>
        <button data-tab="city">Back to city</button>
      </section>
    `;
  }

  function panelHtml(state, snap) {
    const city = snap.city;
    const buildings = Object.fromEntries(availableBuildings(state).map((b) => [b.id, b]));
    if (view.tab === "build") {
      const chosen = view.buildType === "clear" ? "Clear brush" : BUILDINGS[view.buildType]?.name || "Nothing";
      return `
        <h2>Construction</h2>
        <p>Selected: <b>${chosen}</b></p>
        <p class="muted">Use the construction panel. Tap a group, tap a choice, then tap the map. Brush must be cleared. Empty land is already open.</p>
      `;
    }
    if (view.tab === "advise") {
      const labor = snap.ratings.labor;
      const report = advisorReport(city, view.advisor);
      return `
        <h3>${report.title}</h3>
        <div class="stat-grid">${report.stats.map(([label, value]) => `<div class="stat"><b>${value}</b><span>${label}</span></div>`).join("")}</div>
        ${graphSvg(city.history, report.series)}
        <p>${report.effects}</p>
        <p>${forecast(state)}</p>
        <p>Tax: <b>${TAX_RATES[city.taxRate].name}</b></p>
        <div class="row">${Object.values(TAX_RATES).map((t) => `<button data-tax="${t.id}" class="${city.taxRate === t.id ? "primary" : ""}">${t.name}</button>`).join("")}</div>
        <p>Wages: <b>${WAGE_RATES[city.wageRate].name}</b></p>
        <div class="row">${Object.values(WAGE_RATES).map((t) => `<button data-wage="${t.id}" class="${city.wageRate === t.id ? "primary" : ""}">${t.name}</button>`).join("")}</div>
        <h3>Labor priority</h3>
        ${LABOR_CATS.map((cat) => {
          const need = labor.needed[cat.id] || 0;
          const got = labor.assigned[cat.id] || 0;
          return `<div class="labor-row"><span>${cat.name} ${got}/${need}</span><button data-labor="${cat.id}" data-dir="-1">-</button><b>${city.laborPriority[cat.id]}</b><button data-labor="${cat.id}" data-dir="1">+</button></div>`;
        }).join("")}
        <h3>Gods</h3>
        <div class="row">${GODS.map((g) => `<button data-god="${g.id}" class="${view.godPick === g.id ? "primary" : ""}">${g.name}</button>`).join("")}</div>
        <div class="stack" style="margin-top:10px">
          <button data-act="offer">Offer wheat to ${GODS.find((g) => g.id === view.godPick).name}</button>
          <button data-act="party">Hold a party</button>
          <button data-act="festival">Festival for ${GODS.find((g) => g.id === view.godPick).name}</button>
          <button data-act="sell">Sell goods</button>
          <button data-act="buy-food">Buy 6 wheat</button>
          <button data-act="study">Study trivia</button>
          ${snap.player.id === "mom" ? `<button data-act="seal">Use seal of office</button>` : ""}
        </div>
      `;
    }
    if (view.tab === "world") {
      const targetId = view.worldTarget;
      const site = (state.world?.sites || []).find((s) => s.id === targetId);
      const party = state.world?.parties?.[snap.player.id];
      const mom = state.cities.mom;
      return `
        <h2>World map</h2>
        <p>${WORLD_TILES} tiles. Trade routes and attack routes connect the family cities and the empire.</p>
        <p>Your party is at ${party ? `${party.x + 1}, ${party.y + 1}` : "home"}. This city is ${city.setting}.</p>
        <div class="row">${(state.world?.sites || []).map((s) => `<button data-world-target="${s.id}" class="${view.worldTarget === s.id ? "primary" : ""}">${s.name}</button>`).join("")}</div>
        <div class="stack" style="margin-top:10px">
          <button class="primary" data-act="march">March toward ${site ? site.name : "the chosen city"}</button>
          ${mom && snap.player.id !== "mom" ? `<button class="warn" data-act="march-mom">Go attack Mom</button>` : ""}
          ${site && site.kind === "family" && site.ownerId !== snap.player.id ? `<button class="warn" data-act="fight">Attack ${site.name}</button>` : ""}
        </div>
        <p class="muted">Meet another player by marching onto the same stretch of road. Attack only after you arrive.</p>
      `;
    }
    if (view.tab === "family") {
      const target = state.cities[view.familyTarget];
      return `
        <h2>Family cities</h2>
        <p>Strength: you ${snap.strength}, them ${contestStrength(state, target.ownerId)}.</p>
        <div class="row">${roster().filter((p) => p.id !== snap.player.id).map((p) => `<button data-target="${p.id}" class="${view.familyTarget === p.id ? "primary" : ""}">${p.name}</button>`).join("")}</div>
        <div class="city-mini"><b>${target.name}</b><p>People ${target.population} · Mood ${target.sentiment} · Coins ${target.resources.coins}</p></div>
        <div class="stack">
          <p>Offer a raw material or finished good.</p>
          <div class="row">${TRADE_GOODS.map((good) => `<button data-give="${good}" class="${view.giveGood === good ? "primary" : ""}">${good}</button>`).join("")}</div>
          <p>Ask for a raw material or finished good.</p>
          <div class="row">${TRADE_GOODS.map((good) => `<button data-take="${good}" class="${view.takeGood === good ? "primary" : ""}">${good}</button>`).join("")}</div>
          <button data-act="family-trade">Trade 2 ${view.giveGood} for 2 ${view.takeGood}</button>
          <button data-act="aid-wheat">Send 2 wheat</button>
          <button data-act="move-people">Move 2 people there</button>
          <button data-act="march">March to ${target.name}</button>
          <button class="warn" data-act="raid">Raid ${target.name}</button>
          <button class="warn" data-act="fight">Fight ${target.name}</button>
          <button class="warn" data-act="conquer">Conquer ${target.name}</button>
          <button data-act="break">Break tribute</button>
        </div>
        <h2>Empire trade</h2>
        <p>This city trades by ${tradeRoute(city)}. Sea cities need a dock, river cities need a dock or wharf, and inland cities need a camel yard.</p>
        <p>Computer cities buy and sell even when only a few family players are here.</p>
        <div class="row">${(state.empire || []).map((c) => `<button data-empire="${c.id}" class="${view.empireTarget === c.id ? "primary" : ""}">${c.name}</button>`).join("")}</div>
        ${(() => {
          const partner = (state.empire || []).find((c) => c.id === view.empireTarget) || state.empire?.[0];
          if (!partner) return "";
          return `<div class="city-mini"><b>${partner.name}</b><p>${partner.blurb}</p><p>Relation ${partner.relation || 50} · Wheat ${partner.stock.wheat} · Timber ${partner.stock.timber} · Iron ${partner.stock.iron} · Clay ${partner.stock.clay} · Pottery ${partner.stock.pottery} · Coins ${partner.coins}</p></div>
          <div class="stack">
            <p>Raw materials</p>
            ${RAW_GOODS.map((good) => `<button data-empire-sell="${good}">Sell 2 ${good} to ${partner.name}</button><button data-empire-buy="${good}">Buy 2 ${good} from ${partner.name}</button>`).join("")}
            <p>Finished products</p>
            ${FINISHED_GOODS.map((good) => `<button data-empire-sell="${good}">Sell 2 ${good} to ${partner.name}</button><button data-empire-buy="${good}">Buy 2 ${good} from ${partner.name}</button>`).join("")}
            <button data-act="empire-gift">Send a gift to ${partner.name}</button>
          <button data-act="empire-ally">Offer alliance to ${partner.name}</button>
            <button data-act="navy-patrol">Send the navy on patrol</button>
          </div>`;
        })()}
        <h2>Family scoreboard</h2>
        ${snap.scoreboard.map((row, i) => `<div class="score-row"><b>${i + 1}</b><span>${row.cityName}<br><small>${row.population} people · mood ${row.sentiment}</small></span><b>${row.score}</b></div>`).join("")}
      `;
    }
    if (view.tab === "tools") {
      const tool = snap.player.tools[snap.playerState.toolLevel - 1];
      const nextTool = snap.player.tools[snap.playerState.toolLevel];
      return `
        <h2>${snap.player.role} tools</h2>
        <p><b>${tool.name}.</b> ${tool.effect}</p>
        ${nextTool ? `<button class="primary" data-act="upgrade-tool">Upgrade to ${nextTool.name}</button>` : `<p>Fully upgraded.</p>`}
        <p>Known arts: ${city.techs.length ? city.techs.map((id) => TECHS.find((t) => t.id === id).name).join(", ") : "none yet"}</p>
        <div class="log">${state.log.map((l) => `<p>${l.text}</p>`).join("")}</div>
        <button data-act="title">Save and return to title</button>
      `;
    }
    const selected = view.selected ? inspectTile(state, view.selected.x, view.selected.y) : null;
    const house = selected?.building?.type === "housing" ? selected.building : null;
    return `
      <h2>${city.name}</h2>
      <p>Houses evolve when walkers bring water, food, gods, goods, shows, health, and schools. Sentiment ${snap.ratings.sentiment}.</p>
      <p>${forecast(state)}</p>
      ${
        selected
          ? `<div class="city-mini">
              <b>Tile ${selected.tile.x + 1}, ${selected.tile.y + 1}</b>
              <p>${
                house
                  ? `${HOUSE_LEVELS[house.level || 0].name}, ${house.residents || 0}/${HOUSE_LEVELS[house.level || 0].cap} people`
                  : selected.building
                    ? BUILDINGS[selected.building.type].name
                    : selected.site && !selected.tile.explored
                      ? selected.site.name
                      : selected.tile.terrain
              }</p>
              ${house ? `<p>Water ${house.services?.water || 0} · Food ${house.services?.food || 0} · Gods ${house.services?.religion || 0} · Pottery ${house.services?.pottery || 0} · Fun ${house.services?.entertainment || 0}</p>` : ""}
              ${selected.site && !selected.tile.explored ? `<button class="primary" data-act="explore">Explore ruin</button>` : ""}
              ${house && snap.player.role === "Builder" ? `<button data-act="evolve">Hurry this house</button>` : ""}
              ${selected.building && snap.player.role === "Explorer" ? `<button data-act="move-building">Move this building</button>` : ""}
            </div>`
          : `<p class="muted">Tap a tile to inspect, build, or explore.</p>`
      }
      <h2>Scoreboard</h2>
      ${snap.scoreboard.map((row, i) => `<div class="score-row"><b>${i + 1}</b><span>${row.name}</span><b>${row.score}</b></div>`).join("")}
    `;
  }

  function triviaHtml(pending) {
    return `
      <div class="overlay"><div class="card">
        <h2>Discovery</h2>
        ${pending.siteHint ? `<p>${pending.siteHint}</p>` : ""}
        <p><b>${pending.question}</b></p>
        ${pending.hint ? `<p class="muted">Hint: ${pending.hint}</p>` : ""}
        <div class="answers">${pending.answers.map((answer, i) => (pending.hideIndex === i ? "" : `<button data-answer="${i}">${answer}</button>`)).join("")}</div>
        <button class="ghost" data-act="cancel-trivia" style="margin-top:10px;width:100%">Close</button>
      </div></div>
    `;
  }

  function passHtml() {
    const next = roster()[api.state.turnIndex];
    return `<div class="overlay"><div class="card"><h2>Pass the device</h2><p>Hand Kinstead to <b>${next.name}</b>.</p><button class="primary" data-act="ready" style="width:100%">${next.name} is ready</button></div></div>`;
  }

  function onTile(x, y) {
    const state = api.state;
    view.selected = { x, y };
    if (view.movingFrom) {
      act(moveBuilding(state, view.movingFrom.x, view.movingFrom.y, x, y));
      view.movingFrom = null;
      return;
    }
    const speaker = (state.cities[state.rosterIds[state.turnIndex]].speakers || []).find((person) => person.x === x && person.y === y);
    if (speaker && view.tab !== "build") {
      view.message = speaker.text;
      render();
      return;
    }
    if (view.tab === "build") {
      if (view.buildType === "clear") act(clearLand(state, x, y));
      else act(placeBuilding(state, view.buildType, x, y));
      return;
    }
    render();
  }

  function render() {
    if (nameFieldFocused()) return;
    if (view.screen === "title") renderTitle();
    else if (view.screen === "setup") renderSetup();
    else if (view.screen === "help") renderHelp();
    else renderPlay();
    fitMap();
    paintVisibleCity();
  }

  function paintVisibleCity() {
    if (view.screen !== "play" || view.tab === "world") return;
    const canvas = root.querySelector("#city-canvas");
    const city = api.state?.cities?.[api.state.rosterIds[api.state.turnIndex]];
    if (!canvas || !city) return;
    const width = Math.max(320, canvas.clientWidth || view.mapW || 640);
    const height = Math.max(240, canvas.clientHeight || view.mapH || 360);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    paintCity(canvas, city, view.camX, view.camY, view.tilePx, view.selected, view.overlay, view.turn);
  }

  function fitMap() {
    if (view.screen !== "play") return;
    const wrap = root.querySelector("#map-view");
    const stage = wrap?.querySelector(".map-stage");
    if (!wrap || !stage) return;
    const width = Math.floor(wrap.clientWidth - 8);
    const height = Math.floor(wrap.clientHeight - 8);
    if (width < 200 || height < 200) return;
    if (Math.abs(width - view.mapW) < 2 && Math.abs(height - view.mapH) < 2) return;
    view.mapW = width;
    view.mapH = height;
    renderPlay();
  }

  root.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const state = api.state;
    if (btn.dataset.act === "setup") {
      view.screen = "setup";
      render();
      return;
    }
    if (btn.dataset.act === "sandbox") {
      view.sandbox = !view.sandbox;
      render();
      return;
    }
    if (btn.dataset.overlay) {
      view.overlay = btn.dataset.overlay;
      render();
      return;
    }
    if (btn.dataset.panelToggle !== undefined) {
      view.panelHidden = !view.panelHidden;
      view.mapW = 0;
      render();
      return;
    }
    if (btn.dataset.rotate) {
      view.turn = (view.turn + Number(btn.dataset.rotate) + 4) % 4;
      render();
      return;
    }
    if (btn.dataset.north !== undefined) {
      view.turn = 0;
      render();
      return;
    }
    if (btn.dataset.undo !== undefined) {
      view.message = "Nothing to undo.";
      render();
      return;
    }
    if (btn.dataset.messages !== undefined) {
      view.tab = "city";
      view.message = (state.log || []).slice(-1)[0]?.text || "No new messages.";
      render();
      return;
    }
    if (btn.dataset.overlayCycle !== undefined) {
      const order = ["none", "water", "food", "crime", "fire", "religion"];
      view.overlay = order[(order.indexOf(view.overlay) + 1) % order.length];
      render();
      return;
    }
    if (btn.dataset.pick) {
      const [playerId, cityId] = btn.dataset.pick.split(":");
      view.setupPicks[playerId] = cityId;
      render();
      return;
    }
    if (btn.dataset.act === "new" || btn.dataset.act === "host-wifi") {
      if (!setupReady()) {
        view.message = "Enter your name.";
        render();
        return;
      }
      const player = localPlayer();
      api.newLocalGame(player, view.setupPicks.p1, { sandbox: view.sandbox });
      view.screen = "play";
      view.tab = "city";
      view.buildType = "clear";
      view.empireTarget = api.state.empire?.[0]?.id || "";
      view.familyTarget = api.state.rosterIds.find((id) => id !== player.id) || "";
      if (btn.dataset.act === "host-wifi") {
        const hosted = startWifiHost({ name: player.name, cityId: view.setupPicks.p1 });
        view.wifiRole = hosted.ok ? "host" : "";
        view.message = hosted.ok ? `Hosting on ${hosted.address}. Other phones on this private Wi-Fi can join.` : hosted.reason;
        if (hosted.ok) pushWifiState(api.state);
      } else {
        view.wifiRole = "";
        view.message = `${player.name} begins in ${api.state.cities[player.id].name}. Other cities are played by the game until a family phone joins.`;
      }
      render();
      return;
    }
    if (btn.dataset.act === "scan-wifi") {
      view.wifiGames = scanWifiGames();
      view.message = view.wifiGames.length ? "" : "No family game found on this private Wi-Fi.";
      render();
      return;
    }
    if (btn.dataset.join) {
      const joined = joinWifiGame(btn.dataset.join, { name: localPlayer().name, cityId: view.setupPicks.p1 });
      if (!joined.ok) {
        view.message = joined.reason;
        render();
        return;
      }
      const remote = pullWifiState();
      if (remote) {
        api.replaceState(remote);
        const mine = rosterFromState(api.state).find((player) => player.name === localPlayer().name && !player.computer);
        if (mine) api.state.localPlayerId = mine.id;
      }
      view.wifiRole = "join";
      view.wifiHost = btn.dataset.join;
      view.screen = "play";
      view.tab = "city";
      view.message = "Joined the family game on this private Wi-Fi.";
      render();
      return;
    }
    if (btn.dataset.act === "continue") {
      api.continueGame();
      view.screen = "play";
      render();
      return;
    }
    if (btn.dataset.act === "help") {
      view.screen = "help";
      render();
      return;
    }
    if (btn.dataset.act === "title") {
      view.screen = "title";
      render();
      return;
    }
    if (btn.dataset.tab) {
      view.tab = btn.dataset.tab;
      if (view.tab === "world") centerWorldOnParty();
      render();
      return;
    }
    if (view.suppressClick) {
      view.suppressClick = false;
      return;
    }
    if (btn.dataset.tile) {
      const [x, y] = btn.dataset.tile.split(",").map(Number);
      onTile(x, y);
      return;
    }
    if (btn.dataset.worldTile) {
      const [x, y] = btn.dataset.worldTile.split(",").map(Number);
      view.selected = { x, y };
      const site = (api.state.world?.sites || []).find((s) => s.x === x && s.y === y);
      if (site) view.worldTarget = site.id;
      render();
      return;
    }
    if (btn.dataset.worldTarget) {
      view.worldTarget = btn.dataset.worldTarget;
      view.familyTarget = api.state.cities[btn.dataset.worldTarget] ? btn.dataset.worldTarget : view.familyTarget;
      render();
      return;
    }
    if (btn.dataset.group) {
      view.buildGroup = btn.dataset.group;
      view.tab = "build";
      render();
      return;
    }
    if (btn.dataset.groupBack) {
      view.buildGroup = null;
      render();
      return;
    }
    if (btn.dataset.build) {
      view.buildType = btn.dataset.build;
      view.tab = "build";
      view.message = view.buildType === "clear" ? "Tap bush to clear the land." : `Tap cleared land to place ${BUILDINGS[view.buildType].name.toLowerCase()}.`;
      render();
      return;
    }
    if (btn.dataset.tax) return act(setTaxRate(state, btn.dataset.tax));
    if (btn.dataset.wage) return act(setWageRate(state, btn.dataset.wage));
    if (btn.dataset.labor) return act(bumpLabor(state, btn.dataset.labor, Number(btn.dataset.dir)));
    if (btn.dataset.advisor) {
      view.advisor = btn.dataset.advisor;
      view.tab = "advise";
      render();
      return;
    }
    if (btn.dataset.advisorWas) {
      view.advisor = btn.dataset.advisor;
      render();
      return;
    }
    if (btn.dataset.god) {
      view.godPick = btn.dataset.god;
      render();
      return;
    }
    if (btn.dataset.target) {
      view.familyTarget = btn.dataset.target;
      render();
      return;
    }
    if (btn.dataset.give) {
      view.giveGood = btn.dataset.give;
      render();
      return;
    }
    if (btn.dataset.take) {
      view.takeGood = btn.dataset.take;
      render();
      return;
    }
    if (btn.dataset.empireSell) {
      act(empireSell(state, view.empireTarget, btn.dataset.empireSell, 2));
      return;
    }
    if (btn.dataset.empireBuy) {
      act(empireBuy(state, view.empireTarget, btn.dataset.empireBuy, 2));
      return;
    }
    if (btn.dataset.empire) {
      view.empireTarget = btn.dataset.empire;
      render();
      return;
    }
    if (btn.dataset.answer) return act(answerTrivia(state, Number(btn.dataset.answer)));
    const target = view.familyTarget;
    const actions = {
      offer: () => offerToGods(state, view.godPick),
      party: () => holdParty(state),
      festival: () => holdFestival(state, view.godPick),
      sell: () => sellGoods(state),
      "buy-food": () => buyFood(state),
      study: () => startStudy(state),
      seal: () => useSeal(state),
      explore: () => startExplore(state, view.selected.x, view.selected.y),
      evolve: () => evolveHouseNow(state, view.selected.x, view.selected.y),
      "move-building": () => {
        view.movingFrom = { ...view.selected };
        view.message = "Tap an empty tile to move the building.";
        render();
        return null;
      },
      "upgrade-tool": () => upgradeTool(state),
      "family-trade": () => familyTrade(state, target, view.giveGood, view.takeGood),
      raid: () => raidCity(state, target),
      "empire-sell-pottery": () => empireSell(state, view.empireTarget, "pottery", 2),
      "empire-sell-furniture": () => empireSell(state, view.empireTarget, "furniture", 2),
      "empire-buy-wheat": () => empireBuy(state, view.empireTarget, "wheat", 2),
      "empire-buy-timber": () => empireBuy(state, view.empireTarget, "timber", 2),
      "empire-buy-iron": () => empireBuy(state, view.empireTarget, "iron", 2),
      "empire-buy-clay": () => empireBuy(state, view.empireTarget, "clay", 2),
      "empire-sell-oil": () => empireSell(state, view.empireTarget, "oil", 2),
      "empire-gift": () => sendGift(state, view.empireTarget),
      "empire-ally": () => offerAlliance(state, view.empireTarget),
      "navy-patrol": () => navyPatrol(state),
      "aid-wheat": () => sendAid(state, target, "wheat"),
      "move-people": () => movePeople(state, target),
      march: () => marchToward(state, view.tab === "world" ? view.worldTarget : target),
      "march-mom": () => marchToward(state, "mom"),
      fight: () => fightCity(state, view.tab === "world" ? view.worldTarget : target),
      conquer: () => conquerCity(state, target),
      break: () => breakTribute(state),
      "cancel-trivia": () => cancelTrivia(state),
      end: () => {
        const result = endTurn(state);
        if (!result.ok) {
          view.message = result.reason;
          render();
          return null;
        }
        api.state = result.state;
        api.save();
        view.passDevice = !api.state.localPlayerId;
        view.message = result.seasonNotes?.[0] || result.notes[0] || "";
        view.selected = null;
        if (view.wifiRole === "host") pushWifiState(api.state);
        render();
        return null;
      },
      ready: () => {
        view.passDevice = false;
        view.tab = "city";
        view.message = `${roster()[api.state.turnIndex].name}'s turn.`;
        render();
        return null;
      }
    };
    if (btn.dataset.act && actions[btn.dataset.act]) {
      const result = actions[btn.dataset.act]();
      if (result) act(result);
    }
  });

  const pointers = new Map();
  const clampZoom = (value) => Math.max(22, Math.min(64, value));
  const pinchSpan = () => {
    const pts = [...pointers.values()];
    if (pts.length < 2) return 0;
    return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
  };
  const beginPan = (point) => {
    const worldView = view.tab === "world";
    view.drag = {
      x: point.x,
      y: point.y,
      camX: worldView ? view.worldCamX : view.camX,
      camY: worldView ? view.worldCamY : view.camY,
      worldView,
      moved: false
    };
  };

  root.addEventListener("input", (event) => {
    const field = event.target.closest?.("[data-name]");
    if (!field) return;
    const player = view.setupPlayers.find((entry) => entry.id === field.dataset.name);
    if (!player) return;
    player.name = field.value;
    const start = root.querySelector("[data-act=new]");
    if (start) start.disabled = !setupReady();
    root.querySelectorAll("[data-act=host-wifi], [data-act=scan-wifi]").forEach((button) => {
      button.disabled = !setupReady();
    });
  });

  root.addEventListener("pointerdown", (event) => {
    const wrap = event.target.closest("#map-view");
    if (!wrap || view.tab === "advise") return;
    wrap.setPointerCapture?.(event.pointerId);
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (pointers.size === 1) beginPan({ x: event.clientX, y: event.clientY });
    if (pointers.size >= 2) {
      view.pinch = { span: pinchSpan(), tilePx: view.tilePx };
      view.drag = null;
      view.suppressClick = true;
    }
  });
  root.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (view.pinch && pointers.size >= 2) {
      const span = pinchSpan();
      if (view.pinch.span > 8) {
        view.tilePx = clampZoom(view.pinch.tilePx * (span / view.pinch.span));
        view.suppressClick = true;
        render();
      }
      return;
    }
    if (!view.drag || pointers.size !== 1) return;
    const dx = event.clientX - view.drag.x;
    const dy = event.clientY - view.drag.y;
    if (Math.abs(dx) + Math.abs(dy) < 12) return;
    view.drag.moved = true;
    view.suppressClick = true;
    if (view.drag.worldView) {
      view.worldCamX = view.drag.camX - Math.round(dx / view.tilePx);
      view.worldCamY = view.drag.camY - Math.round(dy / view.tilePx);
    } else {
      view.camX = view.drag.camX - Math.round(dx / view.tilePx);
      view.camY = view.drag.camY - Math.round(dy / view.tilePx);
    }
    render();
  });
  const endPointer = (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.delete(event.pointerId);
    if (pointers.size >= 2) {
      view.pinch = { span: pinchSpan(), tilePx: view.tilePx };
      return;
    }
    if (pointers.size === 1) {
      view.pinch = null;
      beginPan([...pointers.values()][0]);
      view.drag.moved = true;
      return;
    }
    const canvas = event.target.closest?.("#city-canvas") || (view.drag && !view.drag.moved ? root.querySelector("#city-canvas") : null);
    const wasDrag = view.drag?.moved || Boolean(view.pinch);
    view.drag = null;
    view.pinch = null;
    if (!canvas || wasDrag || view.tab === "world") return;
    const tile = tileFromCanvas(canvas, event, view.camX, view.camY, view.tilePx);
    onTile(tile.x, tile.y);
  };
  root.addEventListener("pointerup", endPointer);
  root.addEventListener("pointercancel", endPointer);

  function nameFieldFocused() {
    const active = document.activeElement;
    return view.screen === "setup" && Boolean(active?.matches?.("[data-name]"));
  }

  window.addEventListener("resize", () => {
    if (nameFieldFocused()) return;
    view.mapW = 0;
    view.mapH = 0;
    render();
  });

  setInterval(() => {
    if (!api.state || view.screen !== "play") return;
    if (view.wifiRole === "host") {
      const join = takeWifiJoin();
      if (join?.name) {
        api.state = adoptWifiPlayer(api.state, join);
        api.save();
        pushWifiState(api.state);
        view.message = `${join.name} joined on this private Wi-Fi.`;
        render();
        return;
      }
      pushWifiState(api.state);
    }
    if (view.wifiRole === "join") {
      const remote = pullWifiState();
      if (remote && remote.revision !== api.state.revision) {
        const localId = api.state.localPlayerId;
        api.replaceState(remote);
        api.state.localPlayerId = localId;
        render();
      }
    }
  }, 1200);

  render();
  return { render, view };
}
