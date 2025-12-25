import { ctx, canvas } from "../core/canvas.js";

export function drawMapSelection() {
  ctx.fillStyle = "#020210";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = "#00ffff";
  ctx.font = "32px Orbitron";
  ctx.textAlign = "center";
  ctx.fillText("SELECT MAP", canvas.width / 2, 80);

  ctx.strokeStyle = "#00ffff";
  ctx.strokeRect(200, 150, 160, 110);
  ctx.strokeRect(440, 150, 160, 110);

  ctx.font = "16px Orbitron";
  ctx.fillText("NEON", 280, 290);
  ctx.fillText("TOXIC", 520, 290);
}
