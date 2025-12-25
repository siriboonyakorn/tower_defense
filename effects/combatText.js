import { ctx } from "../core/canvas.js";

export const combatText = [];

export function spawnText(x, y, text, color) {
  combatText.push({ x, y, text, color, life: 60 });
}

export function drawCombatText() {
  combatText.forEach(t => {
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
    t.y--;
    t.life--;
  });
}
