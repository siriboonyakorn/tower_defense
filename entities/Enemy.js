import { ctx } from "../core/canvas.js";
import { paths } from "../data/paths.js";
import { spawnText } from "../effects/combatText.js";
import { towers } from "../core/state.js";

export class Enemy {
  constructor(type, pathKey) {
    this.path = paths[pathKey];
    this.i = 0;
    this.x = this.path[0].x;
    this.y = this.path[0].y;
    this.type = type;
    // KEEP your original constructor logic
  }

  update() {
    // KEEP update logic
  }

  draw() {
    // KEEP draw logic
  }
}
