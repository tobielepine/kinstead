import { createLocalGame, createNewGame } from "./engine.js";
import { clearSave, loadSave, writeSave } from "./save.js";
import { restoreStateMaps } from "./map.js";
import { restoreWorld } from "./world.js";
import { createUi } from "./ui.js";

const root = document.getElementById("app");

const api = {
  state: null,
  hasSave() {
    return Boolean(loadSave());
  },
  newGame(selectedIds, cityPicks, options) {
    clearSave();
    this.state = createNewGame(selectedIds, cityPicks, options);
    writeSave(this.state);
  },
  newLocalGame(player, cityId, options) {
    clearSave();
    this.state = createLocalGame(player, cityId, options);
    writeSave(this.state);
  },
  replaceState(state) {
    restoreStateMaps(state);
    restoreWorld(state);
    this.state = state;
    writeSave(this.state);
  },
  continueGame() {
    const saved = loadSave();
    this.state = saved?.state || createLocalGame({ id: "p1", name: "Player" }, "lugdunum");
  },
  save() {
    if (this.state) writeSave(this.state);
  }
};

createUi(root, api);
