import { gameState } from "../core/state.js";

const sidebar = document.getElementById("game-sidebar");

export function syncUI() {
  if (gameState === "GAME") {
    sidebar.classList.remove("hidden");
  } else {
    sidebar.classList.add("hidden");
  }
}
