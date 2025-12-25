import { canvas } from "./canvas.js";
import { gameState, setGameState, selectedMap } from "./state.js";
import { initButton } from "../ui/menuButton.js";

canvas.addEventListener("click", (e) => {
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  if (gameState === "MENU") {
    if (
      mx >= initButton.x &&
      mx <= initButton.x + initButton.w &&
      my >= initButton.y &&
      my <= initButton.y + initButton.h
    ) {
      setGameState("MAP_SELECT");
    }
  } else if (gameState === "MAP_SELECT") {
    // Map selection rectangles: 200,150,160,110 and 440,150,160,110
    if (mx >= 200 && mx <= 360 && my >= 150 && my <= 260) {
      selectedMap = 0; // Neon
      setGameState("GAME");
    } else if (mx >= 440 && mx <= 600 && my >= 150 && my <= 260) {
      selectedMap = 1; // Toxic
      setGameState("GAME");
    }
  }
});
