import { setGameState } from "./core/state.js";

window.addEventListener("DOMContentLoaded", () => {
  const playBtn = document.getElementById("playBtn");
  const mainMenu = document.getElementById("main-menu");

  // Hide DOM menu since we're using canvas-drawn menu
  mainMenu.classList.add("hidden");

  if (!playBtn) {
    console.error("❌ playBtn not found");
    return;
  }

  playBtn.addEventListener("click", () => {
    console.log("✅ INITIALIZE SYSTEM clicked");

    mainMenu.classList.add("hidden");
    setGameState("GAME");
  });
});
