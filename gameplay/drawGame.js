import { ctx, canvas } from "../core/canvas.js";
import { drawPaths } from "./drawPaths.js";

export function drawGame() {
  ctx.fillStyle = "#050510";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPaths();
}
