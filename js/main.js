import { createNewGame } from "./engine.js";
import { clearSave, loadSave, writeSave } from "./save.js";
import { createUi } from "./ui.js";

const root = document.getElementById("app");

const api = {
  state: null,
  hasSave() {
    return Boolean(loadSave());
  },
  newGame(selectedIds) {
    clearSave();
    this.state = createNewGame(selectedIds);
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
