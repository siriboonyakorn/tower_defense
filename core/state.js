export let gameState = "MENU";
export let lives = 20;
export let gold = 200;
export let wave = 0;

export const mouse = { x: 0, y: 0 };

export let enemies = [];
export let towers = [];
export let bullets = [];

export let selectedMap = 0;
export let hoveredMap = -1;

export let neonTokens = 500;
export let shopScrollY = 0;
export let maxScrollY = 0;

export function setGameState(s) {
  gameState = s;
}
