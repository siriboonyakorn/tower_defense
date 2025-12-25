import { ctx } from "../core/canvas.js";
import { enemies, bullets } from "../core/state.js";
import { Bullet } from "./Bullet.js";
import { equippedSkins, skinPalettes } from "../data/skins.js";
import { spawnText } from "../effects/combatText.js";

export class Tower {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    // unchanged
  }

  update() {
    // unchanged
  }

  draw() {
    // unchanged
  }
}
