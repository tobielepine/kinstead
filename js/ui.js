import { BUILDINGS, GODS, HOUSE_LEVELS, LABOR_CATS, PLAYERS, TAX_RATES, TECHS, WAGE_RATES } from "./data.js";
import {
  answerTrivia,
  availableBuildings,
  breakTribute,
  bumpLabor,
  buyFood,
  cancelTrivia,
  conquerCity,
  contestStrength,
  endTurn,
  evolveHouseNow,
  familyTrade,
  fightCity,
  forecast,
  holdFestival,
  holdParty,
  inspectTile,
  moveBuilding,
  movePeople,
  offerToGods,
  placeBuilding,
  sellGoods,
  sendAid,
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
  { id: "advise", label: "Advise" },
  { id: "family", label: "Family" },
  { id: "tools", label: "Tools" }
];

const BUILD_GROUPS = [
  { name: "Roads and housing", ids: ["road", "housing", "garden"] },
  { name: "Food", ids: ["wheat", "olives", "granary", "market"] },
  { name: "Industry", ids: ["claypit", "timberyard", "ironmine", "pottery", "furniture", "oilworks", "weaponsmith", "warehouse"] },
  { name: "Water and safety", ids: ["well", "fountain", "prefecture", "engineer"] },
  { name: "Gods and shows", ids: ["temple", "actor", "theater", "gladiator", "amphitheater"] },
  { name: "Health and school", ids: ["barber", "baths", "clinic", "hospital", "school", "library"] },
  { name: "City hall", ids: ["forum", "senate", "barracks"] }
];

export function createUi(root, api) {
  const view = {
    screen: "title",
    tab: "city",
    selected: null,
    buildType: "road",
    movingFrom: null,
    familyTarget: "sister",
    message: "",
    passDevice: false,
    godPick: "ceres"
  };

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

  function tileLabel(building) {
    if (!building) return "";
    if (building.type === "housing") return HOUSE_LEVELS[building.level || 0].short;
    if (building.type === "temple") return GODS.find((g) => g.id === building.god)?.name.slice(0, 4) || "Temp";
    return BUILDINGS[building.type].short;
  }

  function renderTitle() {
    const saved = api.hasSave();
    root.innerHTML = `
      <main class="screen">
        <section class="hero">
          <h1>Kinstead</h1>
          <p>Four family cities. Each player runs a Caesar-style city: roads, evolving houses, labor, raw goods, food, shows, policing, festivals, health, taxes, trade, and the five gods.</p>
          <p>Play together on this device. No public matchmaking, no public chat, no stranger play.</p>
        </section>
        <div class="stack">
          <button class="primary" data-act="new">New family game</button>
          <button class="good" data-act="continue" ${saved ? "" : "disabled"}>Continue saved cities</button>
          <button data-act="help">How to play</button>
        </div>
        <section class="card" style="padding:14px">
          <p><b>Sensors stay off.</b> Camera, location, Wi-Fi, and Bluetooth are not used.</p>
        </section>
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
          <p>Lay roads, then lots, wells, farms, granaries, and markets. Houses evolve from tents to palaces when water, food, religion, goods, shows, health, and schools reach them.</p>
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
    const others = PLAYERS.filter((p) => p.id !== player.id);
    if (!others.some((p) => p.id === view.familyTarget)) view.familyTarget = others[0].id;
    const r = city.resources;
    const tiles = city.tiles
      .map((tile) => {
        const building = city.buildings.find((b) => b.x === tile.x && b.y === tile.y);
        const selected = view.selected && view.selected.x === tile.x && view.selected.y === tile.y;
        const classes = [
          "tile",
          tile.terrain,
          building?.type === "road" ? "road" : "",
          tile.siteId && !tile.explored ? "ruin" : "",
          selected ? "selected" : ""
        ].join(" ");
        const label = building ? tileLabel(building) : tile.siteId && !tile.explored ? "Ruin" : tile.terrain === "water" ? "" : tile.terrain === "fertile" ? "·" : "";
        return `<button class="${classes}" data-tile="${tile.x},${tile.y}">${label}</button>`;
      })
      .join("");

    root.innerHTML = `
      <main class="screen play">
        <div class="play-top">
          <div class="who" style="background:${player.color}">
            <span>${player.name}<br><small>${city.name}</small></span>
            <span>Season ${state.season}<br><small>${state.actionsLeft} actions</small></span>
          </div>
          <div class="stats">
            <div class="stat"><b>${r.wheat}</b><span>Wheat</span></div>
            <div class="stat"><b>${r.olives}</b><span>Olives</span></div>
            <div class="stat"><b>${r.clay}</b><span>Clay</span></div>
            <div class="stat"><b>${r.timber}</b><span>Timber</span></div>
            <div class="stat"><b>${r.pottery}</b><span>Pottery</span></div>
            <div class="stat"><b>${r.furniture}</b><span>Furniture</span></div>
            <div class="stat"><b>${r.coins}</b><span>Coins</span></div>
            <div class="stat"><b>${city.population}/${city.housing}</b><span>People</span></div>
          </div>
          <div class="ratings">
            <span>Mood ${snap.ratings.sentiment}</span>
            <span>Health ${city.health}</span>
            <span>Clean ${snap.ratings.sanitation}</span>
            <span>Fun ${snap.ratings.entertainment}</span>
            <span>Crime ${snap.ratings.crime}</span>
            <span>Gods ${snap.ratings.gods}</span>
            <span>Jobs ${snap.ratings.jobs}</span>
            <span>Houses ${snap.ratings.avgLevel}</span>
          </div>
        </div>
        ${city.lastChallengeResult ? `<div class="banner ${city.lastChallengeResult.outcome}">${city.lastChallengeResult.text}</div>` : ""}
        ${city.challenge ? `<div class="banner challenge"><b>${city.challenge.title}.</b> ${city.challenge.text}</div>` : ""}
        ${view.message ? `<div class="banner">${view.message}</div>` : ""}
        <div class="play-layout">
          <div class="map-wrap"><div class="map">${tiles}</div></div>
          <div class="sheet">${panelHtml(state, snap)}</div>
        </div>
        <button class="primary" data-act="end">End turn and pass device</button>
        <nav class="tabs">
          ${TABS.map((t) => `<button data-tab="${t.id}" class="${view.tab === t.id ? "active" : ""}">${t.label}</button>`).join("")}
        </nav>
      </main>
      ${state.pendingTrivia ? triviaHtml(state.pendingTrivia) : ""}
      ${view.passDevice ? passHtml() : ""}
    `;
  }

  function panelHtml(state, snap) {
    const city = snap.city;
    const buildings = Object.fromEntries(availableBuildings(state).map((b) => [b.id, b]));
    if (view.tab === "build") {
      return `
        <h2>Build in ${city.name}</h2>
        <p class="muted">Roads are free actions. Houses and services need roads so walkers can reach them.</p>
        ${BUILD_GROUPS.map(
          (group) => `
          <h3>${group.name}</h3>
          <div class="stack">
            ${group.ids
              .map((id) => {
                const b = buildings[id];
                return `<button class="build-btn ${view.buildType === id ? "primary" : ""}" data-build="${id}" ${b.locked ? "disabled" : ""}>
                  <span>${b.name}${b.locked ? " · locked" : ""}<br><small>${b.desc}</small></span>
                  <span>${b.cost.coins || 0}c</span>
                </button>`;
              })
              .join("")}
          </div>`
        ).join("")}
      `;
    }
    if (view.tab === "advise") {
      const labor = snap.ratings.labor;
      return `
        <h2>City advisors</h2>
        <p>${forecast(state)}</p>
        <p>Sentiment <b>${snap.ratings.sentiment}</b>. Workers ${labor.employed}/${labor.available}. Unemployed ${labor.unemployed}.</p>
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
        <div class="ratings">${GODS.map((g) => `<span>${g.name} ${city.gods[g.id]}</span>`).join("")}</div>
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
    if (view.tab === "family") {
      const target = state.cities[view.familyTarget];
      return `
        <h2>Family cities</h2>
        <p>Strength: you ${snap.strength}, them ${contestStrength(state, target.ownerId)}.</p>
        <div class="row">${PLAYERS.filter((p) => p.id !== snap.player.id).map((p) => `<button data-target="${p.id}" class="${view.familyTarget === p.id ? "primary" : ""}">${p.name}</button>`).join("")}</div>
        <div class="city-mini"><b>${target.name}</b><p>People ${target.population} · Mood ${target.sentiment} · Coins ${target.resources.coins}</p></div>
        <div class="stack">
          <button data-act="trade-pottery-wheat">Trade 2 pottery for 2 wheat</button>
          <button data-act="aid-wheat">Send 2 wheat</button>
          <button data-act="move-people">Move 2 people there</button>
          <button class="warn" data-act="fight">Fight ${target.name}</button>
          <button class="warn" data-act="conquer">Conquer ${target.name}</button>
          <button data-act="break">Break tribute</button>
        </div>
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
              ${house && snap.player.id === "sister" ? `<button data-act="evolve">Hurry this house</button>` : ""}
              ${selected.building && snap.player.id === "brother" ? `<button data-act="move-building">Move this building</button>` : ""}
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
    const next = PLAYERS[api.state.turnIndex];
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
    if (view.tab === "build") {
      act(placeBuilding(state, view.buildType, x, y));
      return;
    }
    render();
  }

  function render() {
    if (view.screen === "title") renderTitle();
    else if (view.screen === "help") renderHelp();
    else renderPlay();
  }

  root.addEventListener("click", (event) => {
    const btn = event.target.closest("button");
    if (!btn) return;
    const state = api.state;
    if (btn.dataset.act === "new") {
      api.newGame();
      view.screen = "play";
      view.tab = "build";
      view.buildType = "road";
      view.message = "Brother begins. Lay roads first.";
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
      render();
      return;
    }
    if (btn.dataset.tile) {
      const [x, y] = btn.dataset.tile.split(",").map(Number);
      onTile(x, y);
      return;
    }
    if (btn.dataset.build) {
      view.buildType = btn.dataset.build;
      view.tab = "build";
      view.message = `Tap land to place ${BUILDINGS[view.buildType].name.toLowerCase()}.`;
      render();
      return;
    }
    if (btn.dataset.tax) return act(setTaxRate(state, btn.dataset.tax));
    if (btn.dataset.wage) return act(setWageRate(state, btn.dataset.wage));
    if (btn.dataset.labor) return act(bumpLabor(state, btn.dataset.labor, Number(btn.dataset.dir)));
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
      "trade-pottery-wheat": () => familyTrade(state, target, "pottery", "wheat"),
      "aid-wheat": () => sendAid(state, target, "wheat"),
      "move-people": () => movePeople(state, target),
      fight: () => fightCity(state, target),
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
        view.passDevice = true;
        view.message = result.notes[0] || "";
        view.selected = null;
        render();
        return null;
      },
      ready: () => {
        view.passDevice = false;
        view.tab = "city";
        view.message = `${PLAYERS[api.state.turnIndex].name}'s turn.`;
        render();
        return null;
      }
    };
    if (btn.dataset.act && actions[btn.dataset.act]) {
      const result = actions[btn.dataset.act]();
      if (result) act(result);
    }
  });

  render();
  return { render, view };
}
