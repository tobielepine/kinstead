import { createNewGame } from "./engine.js";
import { clearSave, loadSave, writeSave } from "./save.js";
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
  continueGame() {
    const saved = loadSave();
    this.state = saved?.state || createNewGame();
  },
  save() {
    if (this.state) writeSave(this.state);
  }
};

createUi(root, api);
