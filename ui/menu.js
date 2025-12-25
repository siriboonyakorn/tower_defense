import { ctx, canvas } from "../core/canvas.js";
import { initButton } from "./menuButton.js";

export function drawMenu() {
  ctx.fillStyle = "#050510";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = "center";

  // Title
  ctx.fillStyle = "#00ffff";
  ctx.font = "48px Orbitron";
  ctx.fillText("NEON DEFENSE", canvas.width / 2, 190);

  // Subtitle
  ctx.fillStyle = "#ff00ff";
  ctx.font = "16px Orbitron";
  ctx.fillText("PROTOCOL: DEFEND THE SECTOR", canvas.width / 2, 230);

  // Button position (centered)
  initButton.x = canvas.width / 2 - initButton.w / 2;
  initButton.y = 270;

  // Button box
  ctx.strokeStyle = "#00ffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(initButton.x, initButton.y, initButton.w, initButton.h);

  // Button text
  ctx.fillStyle = "#00ffff";
  ctx.font = "20px Orbitron";
  ctx.fillText(
    "INITIALIZE SYSTEM",
    canvas.width / 2,
    initButton.y + 40
  );
}
