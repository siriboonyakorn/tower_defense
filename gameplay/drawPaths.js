import { ctx } from "../core/canvas.js";
import { paths } from "../data/paths.js";

export function drawPaths() {
  ctx.strokeStyle = "#00ffff";
  ctx.lineWidth = 4;

  const p = paths.neon;

  ctx.beginPath();
  p.forEach((pt, i) => {
    if (i === 0) ctx.moveTo(pt.x, pt.y);
    else ctx.lineTo(pt.x, pt.y);
  });
  ctx.stroke();
}
