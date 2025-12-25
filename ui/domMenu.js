import { setGameState } from "../core/state.js";

const mainMenu = document.getElementById("main-menu");
const playBtn = document.getElementById("playBtn");

export function showMenu() {
  mainMenu.classList.remove("hidden");
}

export function hideMenu() {
  mainMenu.classList.add("hidden");
}

playBtn.addEventListener("click", () => {
  hideMenu();
  setGameState("MAP_SELECT");
});
