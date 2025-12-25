const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const GRID = 40;
const mouse = { x: 0, y: 0 };

let gameState = "MENU"; 

let lives = 20;
let gold = 200;
let wave = 0;

let enemies = [];
let towers = [];
let bullets = [];
let placingTower = null;


let draggingType = null;
let preview = { x: 0, y: 0 };
let selectedTower = null;

let menuDrones = [];
let menuCity = [];
let gameBuildings = [];
let menuButtons = [];
let selectedMap = 0; // 0 = First map, 1 = Second map, etc.
// === VISUAL EFFECT LAYERS ===
let hoverCars = [];
let rain = [];
let megaBuildings = [];

let paused = false;

let combatText = [];

let enemiesToSpawn = 0;
let spawnTimer = 0;
let autoWaveTimer = 0;
let waveInProgress = false;
let hoveredMap = -1;
let previewPulse = 0;

let transitionZoom = false;
let zoomScale = 1;
let zoomAlpha = 0;
let zoomTargetMap = 0;

// === NEW CURRENCY & SHOP DATA ===
// === SHOP & SKIN DATA ===
let neonTokens = 500; 
let shopScrollY = 0; // Tracks vertical scroll position
let maxScrollY = 0;  // We will calculate this based on item count

let equippedSkins = {
  basic: "default",
  fast: "default",
  sniper: "default"
};

const shopItems = [
  // --- BASIC TOWER ---
  { id: "basic_retro",  type: "basic",  name: "RETRO GLOW",    cost: 100, unlocked: false },
  { id: "basic_gold",   type: "basic",  name: "GOLD PLATED",   cost: 250, unlocked: false },
  { id: "basic_plasma", type: "basic",  name: "PLASMA CORE",   cost: 400, unlocked: false }, // NEW

  // --- FAST TOWER ---
  { id: "fast_crimson", type: "fast",   name: "CRIMSON OPS",   cost: 150, unlocked: false },
  { id: "fast_stealth", type: "fast",   name: "STEALTH JET",   cost: 300, unlocked: false }, // NEW
  { id: "fast_mecha",   type: "fast",   name: "MECHA SUIT",    cost: 500, unlocked: false }, // NEW

  // --- SNIPER TOWER ---
  { id: "sniper_matrix",type: "sniper", name: "MATRIX CODE",   cost: 300, unlocked: false },
  { id: "sniper_void",  type: "sniper", name: "VOID WALKER",   cost: 450, unlocked: false }, // NEW
  { id: "sniper_ice",   type: "sniper", name: "ZERO KELVIN",   cost: 600, unlocked: false }  // NEW
];

const skinPalettes = {
  // === BASIC ===
  "default":      { main: "#00aaaa", light: "#00ffff", glow: "#00ffff", dark: "#005555" },
  "basic_retro":  { main: "#ff00aa", light: "#ff55ff", glow: "#ff00ff", dark: "#880055" },
  "basic_gold":   { main: "#ccaa00", light: "#ffff00", glow: "#ffdd00", dark: "#665500" },
  "basic_plasma": { main: "#5500ff", light: "#aa55ff", glow: "#aa00ff", dark: "#220088" }, // Purple/Plasma

  // === FAST ===
  "default":      { main: "#cc6600", light: "#ffaa00", glow: "#ffaa00", dark: "#884400" },
  "fast_crimson": { main: "#aa0000", light: "#ff0000", glow: "#ff3333", dark: "#550000" },
  "fast_stealth": { main: "#333333", light: "#777777", glow: "#ffffff", dark: "#111111" }, // Dark Grey
  "fast_mecha":   { main: "#ffffff", light: "#ccffff", glow: "#00ffff", dark: "#8888aa" }, // White/Blue

  // === SNIPER ===
  "default":       { main: "#5500aa", light: "#aa55ff", glow: "#aa00ff", dark: "#220044" },
  "sniper_matrix": { main: "#004400", light: "#00ff00", glow: "#00ff00", dark: "#002200" },
  "sniper_void":   { main: "#000000", light: "#aa00aa", glow: "#ff00ff", dark: "#1a001a" }, // Black/Pink
  "sniper_ice":    { main: "#0088cc", light: "#00ffff", glow: "#ccffff", dark: "#004466" }  // Ice Blue
};

// === SCROLL INPUT ===
canvas.addEventListener("wheel", e => {
  if (gameState === "STORE") {
    // Determine how many rows of items we have to calculate max scroll
    const itemsPerRow = 3;
    const totalRows = Math.ceil(shopItems.length / itemsPerRow);
    const rowHeight = 250; // card height + gap
    const visibleHeight = canvas.height - 150; // Total height minus header
    
    // Calculate max scrollable distance
    const contentHeight = totalRows * rowHeight;
    maxScrollY = Math.max(0, contentHeight - visibleHeight + 50); // +50 padding

    shopScrollY += e.deltaY;
    
    // Clamp the scroll so it doesn't go too far up or down
    if (shopScrollY < 0) shopScrollY = 0;
    if (shopScrollY > maxScrollY) shopScrollY = maxScrollY;
    
    e.preventDefault(); // Stop the whole browser page from scrolling
  }
}, { passive: false });


canvas.addEventListener("mousemove", e => {
  const rect = canvas.getBoundingClientRect();
  mouse.x = e.clientX - rect.left;
  mouse.y = e.clientY - rect.top;

  if (gameState === "MAP_SELECT") {
    hoveredMap = -1;

    if (mouse.x > 150 && mouse.x < 350 && mouse.y > 180 && mouse.y < 330)
      hoveredMap = 0;

    if (mouse.x > 450 && mouse.x < 650 && mouse.y > 180 && mouse.y < 330)
      hoveredMap = 1;
  }
});


canvas.addEventListener("click", () => {
  // === MENU INTERACTION ===

  if (gameState === "MENU") {
      menuButtons.forEach(btn => {
          if (mouse.x > btn.x && mouse.x < btn.x + btn.w &&
              mouse.y > btn.y && mouse.y < btn.y + btn.h) {
              
              if (btn.text === "PLAY") {
                  gameState = "MAP_SELECT";
              } 
              // CHANGE: Link the Store Button
              else if (btn.text === "STORE") {
                  gameState = "STORE";
              }
              else {
                  spawnText(mouse.x, mouse.y, "LOCKED", btn.color); 
              }
          }
      });
      return; 
  }

  // === NEW: STORE INTERACTION ===
  // === STORE INTERACTION ===
  if (gameState === "STORE") {
      // 1. Back Button (Fixed position, ignore scroll)
      if (mouse.x > 50 && mouse.x < 130 && mouse.y > 50 && mouse.y < 90) {
          gameState = "MENU";
          shopScrollY = 0; // Reset scroll when leaving
          return;
      }

      // 2. Shop Item Cards (Must account for scroll!)
      let startX = 100;
      let startY = 150;
      const cardW = 180;
      const cardH = 220;
      const gap = 30;
      
      // Calculate where the mouse is in the "Virtual" scrolled world
      const scrolledMouseY = mouse.y + shopScrollY;

      shopItems.forEach((item, index) => {
          const col = index % 3;
          const row = Math.floor(index / 3);
          const x = startX + col * (cardW + gap);
          const y = startY + row * (cardH + gap);

          const btnY = y + 170;
          
          // Check collision using scrolledMouseY
          if (mouse.x > x + 20 && mouse.x < x + 160 &&
              scrolledMouseY > btnY && scrolledMouseY < btnY + 40) {
              
              if (!item.unlocked) {
                  if (neonTokens >= item.cost) {
                      neonTokens -= item.cost;
                      item.unlocked = true;
                      spawnText(mouse.x, mouse.y, "PURCHASED!", "#00ff00");
                  } else {
                      spawnText(mouse.x, mouse.y, "NO TOKENS", "#ff0000");
                  }
              } else {
                  equippedSkins[item.type] = (equippedSkins[item.type] === item.id) ? "default" : item.id;
              }
          }
      });
      return;
  }

  // === NEW: MAP SELECTION INTERACTION ===
  if (gameState === "MAP_SELECT") {
      // 1. Check Map Cards (Coordinates match your drawMapSelection function)
      // Map 1: Neon Downtown
      if (mouse.x > 150 && mouse.x < 350 && mouse.y > 180 && mouse.y < 330) {
          selectedMap = 0;
      }
      // Map 2: Toxic Wastes
      if (mouse.x > 450 && mouse.x < 650 && mouse.y > 180 && mouse.y < 330) {
          selectedMap = 1;
      }

      // 2. Check INITIATE Button (Centered bottom)
      const startBtnX = canvas.width/2 - 100;
      if (mouse.x > startBtnX && mouse.x < startBtnX + 200 &&
          mouse.y > 450 && mouse.y < 500) {

        zoomTargetMap = selectedMap;
        transitionZoom = true;
        zoomScale = 1;
        zoomAlpha = 0;
      }


      // 3. Check BACK Button (Top Left)
      if (mouse.x > 50 && mouse.x < 130 && mouse.y > 50 && mouse.y < 90) {
          gameState = "MENU";
      }
      return;
  }

  // === GAME INTERACTION ===
  if (gameState === "GAME") {
    // Place tower
    if (placingTower && canPlace(placingTower)) {
      towers.push(placingTower);
      placingTower = null;
      return;
    }

    // Tower selection
    let clickedTower = null;
    for (const t of towers) {
      if (Math.abs(t.x - mouse.x) < 20 && Math.abs(t.y - mouse.y) < 20) {
        clickedTower = t;
        break;
      }
    }

    if (clickedTower) {
      selectedTower = clickedTower;
      updatePanel(clickedTower);
    } else {
      selectedTower = null;
      document.getElementById("tower-panel").classList.add("hidden");
    }

    return;
  }

});

// Remove the separate canvas.onclick = e => ... block to avoid conflicts.
// I have merged the selection logic into the listener above.
canvas.onclick = null;
function canPlace(tower) {
  for (let t of towers) {
    if (Math.hypot(t.x - tower.x, t.y - tower.y) < tower.size * 2) {
      return false;
    }
  }
  return true;
}



// A defined path for enemies
// === PATHS ===
const paths = {
  neon: [
    { x: 0, y: 240 },
    { x: 160, y: 240 },
    { x: 320, y: 160 },
    { x: 520, y: 160 },
    { x: 680, y: 320 },
    { x: 800, y: 320 }
  ],

  toxic: [
    { x: 0, y: 120 },
    { x: 140, y: 120 },
    { x: 140, y: 360 },
    { x: 320, y: 360 },
    { x: 320, y: 200 },
    { x: 520, y: 200 },
    { x: 520, y: 400 },
    { x: 700, y: 400 },
    { x: 700, y: 240 },
    { x: 800, y: 240 }
  ]
};

// Active path (used by enemies)
let path = paths.neon;


class Enemy {
  constructor(type = "normal") {
    this.type = type;
    this.i = 0;
    this.x = path[0].x;
    this.y = path[0].y;

    this.abilityTimer = 0;
    
    // Boss specific
    this.shield = 0;
    this.maxShield = 0;
    this.hasSummoned = false;
    this.bossActionTimer = 0;

    if (type === "fast") {
      this.maxHp = 40 + wave * 5;
      this.speed = 1.2;
    } else if (type === "tank") {
      this.maxHp = 160 + wave * 20;
      this.speed = 0.4;
    } else if (type === "boss") {
      this.maxHp = 800 + wave * 80;
      this.speed = 0.3; 
      // Boss Shield Ability
      this.maxShield = this.maxHp * 0.5;
      this.shield = this.maxShield;
    } else {
      this.maxHp = 80 + wave * 10;
      this.speed = 0.6;
    }
    this.hp = this.maxHp;

    this.effects = {
      slow: { value: 0, time: 0 },
      poison: { dps: 0, time: 0 },
      burn: { dps: 0, time: 0 },
      stun: { time: 0 },
      freeze: { time: 0 }
    };
  }

  update() {
    // === BOSS ABILITIES ===
    if (this.type === "boss") {
        this.bossActionTimer++;

        // Ability: STUN TOWERS (Every 5 seconds)
        if (this.bossActionTimer % 300 === 0) {
             let stunnedCount = 0;
             towers.forEach(t => {
                 if (Math.hypot(t.x - this.x, t.y - this.y) < 180) {
                     t.stunTimer = 120; // 2 seconds stun
                     stunnedCount++;
                 }
             });
             if (stunnedCount > 0) {
                 spawnText(this.x, this.y - 40, "EMP BLAST!", "#ff00ff");
                 // Visual shockwave effect
                 ctx.strokeStyle = "#ff00ff";
                 ctx.lineWidth = 5;
                 ctx.beginPath();
                 ctx.arc(this.x, this.y, 180, 0, Math.PI*2);
                 ctx.stroke();
             }
        }

        // Ability: SUMMON MINIONS (When HP < 30%)
        if (this.hp < this.maxHp * 0.3 && !this.hasSummoned) {
            this.hasSummoned = true;
            spawnText(this.x, this.y - 60, "REINFORCEMENTS!", "#ff0000");
            for(let k=0; k<3; k++) {
                let minion = new Enemy("fast");
                minion.i = this.i; 
                minion.x = this.x + (Math.random() * 40 - 20);
                minion.y = this.y + (Math.random() * 40 - 20);
                enemies.push(minion);
            }
        }
    }

    if (this.effects.stun.time > 0) {
      this.effects.stun.time--;
      return true; 
    }

    if (this.effects.freeze.time > 0) {
        this.effects.freeze.time--;
        if(this.effects.freeze.time % 10 === 0) {
              spawnText(this.x, this.y, "*", "#00ffff");
        }
        return true; 
    }

    if (this.effects.poison.time > 0) {
      let dmg = this.effects.poison.dps / 60;
      if (this.shield > 0) this.shield -= dmg;
      else this.hp -= dmg;
      this.effects.poison.time--;
    }

    if (this.effects.burn.time > 0) {
        let dmg = this.effects.burn.dps / 60;
        if (this.shield > 0) this.shield -= dmg;
        else this.hp -= dmg;

        this.effects.burn.time--;
        if(this.effects.burn.time % 15 === 0) {
              spawnText(this.x, this.y - 10, "BURN", "#ff5500");
        }
    }

    if (this.effects.slow.time > 0) {
      this.effects.slow.time--;
    } else {
      this.effects.slow.value = 0;
    }

    const t = path[this.i + 1];
    if (!t) {
      lives--;
      return false;
    }
    
    const slowFactor = 1 - this.effects.slow.value;
    const actualSpeed = this.speed * Math.max(0.1, slowFactor);

    const dx = t.x - this.x;
    const dy = t.y - this.y;
    const d = Math.hypot(dx, dy);

    if (d < actualSpeed) this.i++;
    else {
      this.x += (dx / d) * actualSpeed;
      this.y += (dy / d) * actualSpeed;
    }

    return true;
  }

  draw() {
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.type === "fast" ? "#00ffaa" : "#ff5555";
    ctx.fillStyle =
      this.type === "fast" ? "#00ffaa" :
      this.type === "tank" ? "#ffaa00" :
      this.type === "boss" ? "#ff00ff" :
      "#ff5555";

    if (this.effects.freeze.time > 0) {
        ctx.fillStyle = "#ffffff"; 
        ctx.shadowColor = "#00ffff";
    }
    if (this.effects.burn.time > 0) {
        ctx.fillStyle = "#ff4400"; 
        ctx.shadowColor = "#ff0000";
    }

    ctx.beginPath();
    ctx.arc(this.x, this.y, this.type === "boss" ? 16 : 8, 0, Math.PI * 2);
    ctx.fill();
    
    // Boss Shield Visual
    if (this.type === "boss" && this.shield > 0) {
        ctx.strokeStyle = "#00ffff";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 22, 0, Math.PI * 2);
        ctx.stroke();
    }

    ctx.shadowBlur = 0;

    // HP Bar
    ctx.fillStyle = "#000";
    ctx.fillRect(this.x - 12, this.y - 20, 24, 4);
    ctx.fillStyle = "#00ff55";
    ctx.fillRect(this.x - 12, this.y - 20, 24 * (this.hp / this.maxHp), 4);

    // Shield Bar (Blue, over HP)
    if (this.shield > 0) {
        ctx.fillStyle = "#00ffff";
        ctx.fillRect(this.x - 12, this.y - 24, 24 * (this.shield / this.maxShield), 2);
    }
  }
}

class Tower {
  constructor(x, y, type) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.level = 1;
    this.cooldown = 0;
    this.targetMode = "first";
    this.angle = 0;
    this.size = 20;
    
    this.stunTimer = 0; 

    this.abilityMeter = 0;
    this.abilityMax = 600;
    this.abilityActive = false;
    this.abilityTimer = 0;
    this.shotsLeft = 0;

    this.setStats();
  }

  setStats() {
    if (this.type === "basic") {
      this.range = 90 + (this.level - 1) * 20;
      this.damage = 20 + (this.level - 1) * 12;
      this.cooldownMax = Math.max(20, 40 - (this.level * 2));
    }
    if (this.type === "fast") {
      this.range = 70 + (this.level - 1) * 15;
      this.damage = 10 + (this.level - 1) * 7;
      this.cooldownMax = Math.max(10, 20 - (this.level)); 
    }
    if (this.type === "sniper") {
      this.range = 180 + (this.level - 1) * 35;
      this.damage = 80 + (this.level - 1) * 40;
      this.cooldownMax = Math.max(60, 90 - (this.level * 5));
    }
  }

  upgrade() {
    if (this.level >= 5) return;
    
    const cost = this.level * 60;
    if (gold < cost) return;
    gold -= cost;
    this.level++;
    this.setStats();
    
    spawnText(this.x, this.y - 40, "UPGRADE!", "#00ff00");
    updatePanel(this);
  }

  getTarget() {
    const inRange = enemies.filter(e =>
      Math.hypot(e.x - this.x, e.y - this.y) <= this.range
    );
    if (inRange.length === 0) return null;

    switch (this.targetMode) {
      case "strongest": return inRange.reduce((a, b) => (b.hp > a.hp ? b : a));
      case "closest": return inRange.reduce((a, b) => Math.hypot(a.x - this.x, a.y - this.y) < Math.hypot(b.x - this.x, b.y - this.y) ? a : b);
      case "lowest": return inRange.reduce((a, b) => (a.hp < b.hp ? a : b));
      case "last": return inRange.reduce((a, b) => (a.i < b.i ? a : b));
      default: return inRange[0];
    }
  }

  update() {
    if (this.stunTimer > 0) {
      this.stunTimer--;
      if (this.stunTimer % 30 === 0) {
        spawnText(this.x, this.y - 20, "STUNNED", "#888888");
      }
      return; 
    }

    const e = this.getTarget();
    if (e) {
      this.angle = Math.atan2(e.y - this.y, e.x - this.x);
    }

    if (this.level >= 2) {
        if (!this.abilityActive) {
            this.abilityMeter++;
            if (this.abilityMeter >= this.abilityMax) {
                this.activateAbility();
            }
        } else {
            if (this.type !== "sniper") {
                this.abilityTimer--;
                if (this.abilityTimer <= 0) {
                    this.abilityActive = false;
                    this.abilityMeter = 0;
                }
            } else {
                if (this.shotsLeft <= 0) {
                    this.abilityActive = false;
                    this.abilityMeter = 0;
                }
            }
        }
    }

    if (this.cooldown > 0) this.cooldown--;
    if (this.cooldown === 0) {
      if (e) {
        bullets.push(new Bullet(this, e, this.type));
        this.cooldown = this.cooldownMax;
        
        if(this.type === "sniper" && this.abilityActive) {
            this.shotsLeft--;
        }
      }
    }
  }

  activateAbility() {
      this.abilityActive = true;
      spawnText(this.x, this.y - 30, "ABILITY!", "#ffffff");
      
      if (this.type === "basic") {
          this.abilityTimer = 180 + (this.level * 30); 
      } else if (this.type === "fast") {
          this.abilityTimer = 180 + (this.level * 30);
      } else if (this.type === "sniper") {
          this.shotsLeft = 3 + (this.level * 2); 
      }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    
    if (this.stunTimer > 0) {
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-10, -10); ctx.lineTo(10, 10);
      ctx.moveTo(10, -10); ctx.lineTo(-10, 10);
      ctx.stroke();
      ctx.globalAlpha = 0.5; 
    }

    if (this.level >= 2) {
        if(!this.abilityActive) {
            ctx.fillStyle = "#333";
            ctx.fillRect(-15, -25, 30, 4);
            ctx.fillStyle = "#ffff00";
            ctx.fillRect(-15, -25, 30 * (this.abilityMeter / this.abilityMax), 4);
        } else {
            ctx.shadowBlur = 20;
            ctx.shadowColor = this.type === "basic" ? "#00ffff" : this.type === "fast" ? "#ff0000" : "#ffff00";
            ctx.beginPath();
            ctx.arc(0, 0, 15, 0, Math.PI*2);
            ctx.strokeStyle = ctx.shadowColor;
            ctx.lineWidth = 2;
            ctx.stroke();
        }
    }

    ctx.fillStyle = "#fff";
    for(let i=0; i<this.level; i++) {
        ctx.fillRect(-10 + (i*5), 15, 3, 3);
    }

    if (this === selectedTower) {
        ctx.strokeStyle = "rgba(0, 255, 255, 0.5)";
        ctx.setLineDash([5, 5]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, this.range, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // ... inside Tower.draw() ...
    
    ctx.rotate(this.angle);
    ctx.shadowBlur = 15;

    // === NEW: GET SKIN COLORS ===
    // 1. Check which skin is equipped for this tower type
    let skinId = equippedSkins[this.type];
    // 2. Fallback to default if not found
    if (!skinPalettes[skinId]) skinId = "default";
    // 3. Get the color palette
    const colors = skinPalettes[skinId];

    if (this.type === "basic") {
        ctx.shadowColor = this.abilityActive ? "#ffffff" : colors.glow;
        
        ctx.fillStyle = this.abilityActive ? "#ffffff" : colors.main;
        ctx.strokeStyle = colors.light;
        ctx.lineWidth = 2;
        
        ctx.beginPath();
        ctx.arc(0, 0, 8, 0, Math.PI*2);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillStyle = colors.dark;
        ctx.fillRect(-5, -10, 3, 6);
        ctx.fillRect(-5, 4, 3, 6);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(6, -2, 4, 4);

    } else if (this.type === "fast") {
        ctx.shadowColor = this.abilityActive ? "#ff0000" : colors.glow;
        
        ctx.fillStyle = this.abilityActive ? "#ff4400" : colors.main;
        ctx.fillRect(-10, -10, 14, 20);
        
        ctx.fillStyle = colors.light;
        ctx.fillRect(4, -7, 12, 4);
        ctx.fillRect(4, -2, 12, 4);
        ctx.fillRect(4, 3, 12, 4);

    } else if (this.type === "sniper") {
        ctx.shadowColor = this.abilityActive ? "#ffff00" : colors.glow;
        
        ctx.fillStyle = colors.main;
        ctx.fillRect(-12, -6, 20, 12);
        
        ctx.fillStyle = this.abilityActive ? "#ffff00" : colors.light;
        ctx.fillRect(8, -2, 22, 4);
        
        ctx.shadowColor = colors.light;
        ctx.fillStyle = colors.light;
        ctx.fillRect(28, -2, 4, 4);
    }
    
    ctx.restore();
  }
}

class FarmTower {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.type = "farm";
        this.range = 0; // Farms don't shoot
        this.color = "gold";
        
        // Economy stats
        this.level = 1;
        this.income = 50; // Money generated per wave
        this.upgradeCost = 100;
        this.maxLevel = 3;
    }

    draw(ctx) {
        // Draw the base
        ctx.fillStyle = "brown";
        ctx.fillRect(this.x - 20, this.y - 20, 40, 40);
        
        // Draw the crops (visuals)
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, 15, 0, Math.PI * 2);
        ctx.fill();
        
        // Draw Level Indicator
        ctx.fillStyle = "white";
        ctx.font = "12px Arial";
        ctx.fillText(`Lvl ${this.level}`, this.x - 12, this.y + 5);
    }

    upgrade() {
        if (game.money >= this.upgradeCost && this.level < this.maxLevel) {
            game.money -= this.upgradeCost;
            this.level++;
            this.income += 50; // Increase income
            this.upgradeCost *= 1.5; // Price goes up
        }
    }

    // Call this function specifically when a wave ends
    generateCash() {
        game.money += this.income;
        // Optional: Add a floating text effect here showing "+$50"
        console.log(`Farm generated $${this.income}`);
    }
}

class NeonVehicle {
    constructor(x, y, level) {
        this.x = x;
        this.y = y;
        this.speed = 2;
        this.target = null; // The enemy it is chasing
        
        // Stats based on level
        if (level === 1) {
            this.type = "Jeep";
            this.damage = 10;
            this.health = 20;
            this.color = "#00FFFF"; // Cyan
            this.size = 10;
        } else if (level === 2) {
            this.type = "Armored Car";
            this.damage = 25;
            this.health = 50;
            this.color = "#FF00FF"; // Magenta
            this.size = 14;
        } else {
            this.type = "Neon Tank";
            this.damage = 60;
            this.health = 150;
            this.color = "#39FF14"; // Neon Green
            this.size = 18;
        }
    }

    update(enemies) {
        // Simple Logic: Move towards the first enemy in the list
        if (enemies.length > 0) {
            this.target = enemies[0];
            
            // Math to move towards target
            const dx = this.target.x - this.x;
            const dy = this.target.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            this.x += (dx / distance) * this.speed;
            this.y += (dy / distance) * this.speed;

            // Collision logic (Hit the enemy)
            if (distance < 20) {
                this.target.health -= this.damage;
                this.health = 0; // Vehicle destroys itself on impact (Kamikaze style)
                // OR decrease vehicle health if you want them to fight longer
            }
        }
    }

    draw(ctx) {
        // Neon Glow Effect
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.fillStyle = this.color;
        
        // Draw based on type
        if (this.type === "Neon Tank") {
            ctx.fillRect(this.x - this.size/2, this.y - this.size/2, this.size, this.size);
        } else {
            // Circle for cars
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size/2, 0, Math.PI * 2);
            ctx.fill();
        }
        
        // Reset shadow so other things don't glow
        ctx.shadowBlur = 0;
    }
}

class MilitaryBase {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.type = "spawner";
        this.spawnTimer = 0;
        this.spawnRate = 120; // Frames (e.g., every 2 seconds at 60fps)
        
        this.level = 1;
        this.upgradeCost = 250;
        this.maxLevel = 3;
    }

    update() {
        this.spawnTimer++;
        if (this.spawnTimer >= this.spawnRate) {
            this.spawnUnit();
            this.spawnTimer = 0;
        }
    }

    spawnUnit() {
        // Add a new vehicle to the game's friendly unit list
        // Pass the current level to determine if it's a Jeep or Tank
        game.friendlyUnits.push(new NeonVehicle(this.x, this.y, this.level));
    }

    upgrade() {
        if (game.money >= this.upgradeCost && this.level < this.maxLevel) {
            game.money -= this.upgradeCost;
            this.level++;
            this.upgradeCost *= 2; // Expensive upgrades
            this.spawnRate -= 10; // Spawns faster as you upgrade
        }
    }

    draw(ctx) {
        // Draw a Neon Base Square
        ctx.strokeStyle = this.level === 3 ? "#39FF14" : (this.level === 2 ? "#FF00FF" : "#00FFFF");
        ctx.lineWidth = 3;
        ctx.strokeRect(this.x - 20, this.y - 20, 40, 40);
        
        // Draw the inner garage
        ctx.fillStyle = "black";
        ctx.fillRect(this.x - 15, this.y - 15, 30, 30);
        
        // Display Level
        ctx.fillStyle = "white";
        ctx.font = "10px monospace";
        ctx.fillText(this.level === 3 ? "TANK" : "BASE", this.x - 12, this.y);
    }
}

class Bullet {
  constructor(t, e, type) {
    this.x = t.x;
    this.y = t.y;
    this.e = e;
    this.dmg = t.damage;
    this.type = type;
    this.special = t.abilityActive; 
    
    this.effects = null;
    this.crit = false;

    if (type === "fast") {
      if(this.special) {
          const burnDmg = 10 + (t.level * 10);
          this.effects = { type: "burn", dps: burnDmg, time: 300 }; 
      } else {
          this.effects = { type: "slow", value: 0.35, time: 90 };
      }
    }

    if (type === "basic") {
      if(this.special) {
          const freezeTime = 20 + (t.level * 20); 
          this.effects = { type: "freeze", time: freezeTime }; 
      } else {
          this.effects = { type: "poison", dps: 12, time: 180 };
      }
    }

    if (type === "sniper") {
      if (this.special) {
        const multiplier = 2 + (t.level * 0.5); 
        this.dmg *= multiplier; 
        this.crit = true; 
      } else {
        if (Math.random() < 0.25) {
            this.crit = true;
            this.dmg *= 2;
        }
      }
    }
    
    this.spd = this.type === "sniper" ? 12 : 5; 
    this.angle = Math.atan2(e.y - t.y, e.x - t.x);
  }

  update() {
    const dx = this.e.x - this.x;
    const dy = this.e.y - this.y;
    const d = Math.hypot(dx, dy);
    
    if (d < this.spd + 2) {
      
      // SHIELD LOGIC
      if (this.e.shield > 0) {
          this.e.shield -= this.dmg;
          if (this.e.shield < 0) {
              this.e.hp += this.e.shield; // Apply overflow damage to HP
              this.e.shield = 0;
          }
          spawnText(this.e.x, this.e.y - 10, "SHIELD", "#00ffff");
      } else {
          this.e.hp -= this.dmg;
          spawnText(
            this.e.x,
            this.e.y - 10,
            this.special ? (this.type === "sniper" ? "BOOM!" : "Hit!") : Math.floor(this.dmg),
            this.crit ? "#ffff00" : "#ffffff"
          );
      }
      
      if(this.effects) {
          applyEffect(this.e, this.effects.type, this.effects);
      }

      return false;
    }

    this.x += (dx / d) * this.spd;
    this.y += (dy / d) * this.spd;
    this.angle = Math.atan2(dy, dx);
    return true;
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    if (this.type === "sniper") {
      ctx.shadowBlur = this.crit ? 35 : 20;
      ctx.shadowColor = this.crit ? "#ffff00" : "#00ffff";
      ctx.fillStyle = this.crit ? "#ffff00" : "#ffffff";
      ctx.fillRect(-15, -2, 30, 4);
    }
    else if (this.type === "fast") {
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.special ? "#ff0000" : "#ffaa00";
        ctx.fillStyle = this.special ? "#ff0000" : "#ffaa00";
        ctx.fillRect(-4, -2, 8, 4);
    } else {
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.special ? "#00ffff" : "#00ffff"; 
        ctx.fillStyle = this.special ? "#ccffff" : "#ffffff";
        ctx.beginPath();
        ctx.arc(0,0, this.special ? 6 : 4, 0, Math.PI*2);
        ctx.fill();
    }
    ctx.restore();
  }
}

// Background Visuals
class Drone {
  constructor() { this.reset(); }
  reset() {
    this.x = -50;
    this.y = 50 + Math.random() * 200;
    this.speed = 2 + Math.random() * 3;
    this.size = 3 + Math.random() * 3;
  }
  update() {
    this.x += this.speed;
    if (this.x > canvas.width + 50) this.reset();
  }
  draw() {
    ctx.shadowBlur = 10;
    ctx.shadowColor = "#00ffff";
    ctx.fillStyle = "#00ffff";
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x - this.size * 2, this.y - this.size/2);
    ctx.lineTo(this.x - this.size * 2, this.y + this.size/2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }
}

// === FLYING TRAFFIC ===
class HoverCar {
  constructor() { this.reset(); }

  reset() {
    this.x = Math.random() < 0.5 ? -60 : canvas.width + 60;
    this.y = 80 + Math.random() * (canvas.height - 160);
    this.speed = 1 + Math.random() * 2;
    this.dir = this.x < 0 ? 1 : -1;
    this.color = Math.random() > 0.5 ? "#00ffff" : "#ff00ff";
  }

  update() {
    this.x += this.speed * this.dir;
    if (this.x < -100 || this.x > canvas.width + 100) this.reset();
  }

  draw() {
    ctx.shadowBlur = 20;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.x, this.y, 18, 6);
    ctx.fillRect(this.x + 4, this.y - 3, 10, 3);
    ctx.shadowBlur = 0;
  }
}

// === CYBERPUNK RAIN ===
class RainDrop {
  constructor() { this.reset(); }

  reset() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.len = 12 + Math.random() * 18;
    this.speed = 4 + Math.random() * 4;
  }

  update() {
    this.y += this.speed;
    if (this.y > canvas.height) this.reset();
  }

  draw() {
    ctx.strokeStyle = "rgba(0,255,255,0.18)";
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + 2, this.y + this.len);
    ctx.stroke();
  }
}
function buyTower(type) {
  placingTower = new Tower(mouse.x, mouse.y, type);
}

function drawStore() {
  // 1. Draw Background
  let grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grd.addColorStop(0, "#1a0525");
  grd.addColorStop(1, "#000000");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // 2. Prepare Drawing Area for Items (The Scrollable Zone)
  ctx.save();
  
  // Define the clipping region (area below the header)
  ctx.beginPath();
  ctx.rect(0, 100, canvas.width, canvas.height - 100);
  ctx.clip(); // Nothing drawn after this will appear above y=100

  // Apply the scroll offset
  ctx.translate(0, -shopScrollY);

  let startX = 100;
  let startY = 150; // Start drawing below header
  const cardW = 180;
  const cardH = 220;
  const gap = 30;

  shopItems.forEach((item, index) => {
      const col = index % 3;
      const row = Math.floor(index / 3);
      const x = startX + col * (cardW + gap);
      const y = startY + row * (cardH + gap);

      const isEquipped = equippedSkins[item.type] === item.id;

      // Card Background
      ctx.fillStyle = "rgba(255, 255, 255, 0.05)";
      ctx.strokeStyle = isEquipped ? "#00ff00" : (item.unlocked ? "#00ffff" : "#555");
      ctx.lineWidth = isEquipped ? 4 : 1;
      ctx.fillRect(x, y, cardW, cardH);
      ctx.strokeRect(x, y, cardW, cardH);

      // Item Name
      ctx.fillStyle = item.unlocked ? "#fff" : "#888";
      ctx.font = "bold 14px Courier New";
      ctx.textAlign = "center";
      ctx.fillText(item.name, x + cardW/2, y + 30);
      
      // Tower Preview
      let palette = skinPalettes[item.id] || skinPalettes["default"];
      ctx.shadowBlur = 15;
      ctx.shadowColor = palette.glow;
      ctx.fillStyle = palette.main;
      ctx.beginPath();
      ctx.arc(x + cardW/2, y + 80, 20, 0, Math.PI*2);
      ctx.fill();
      ctx.shadowBlur = 0;
      
      // Label
      ctx.fillStyle = "#aaa";
      ctx.font = "12px Courier New";
      ctx.fillText(`For: ${item.type.toUpperCase()}`, x + cardW/2, y + 130);

      // Button Visuals
      const btnY = y + 170;
      if (!item.unlocked) {
          ctx.fillStyle = "#333";
          ctx.fillRect(x + 20, btnY, 140, 40);
          ctx.strokeStyle = "#fff";
          ctx.strokeRect(x + 20, btnY, 140, 40);
          ctx.fillStyle = neonTokens >= item.cost ? "#00ff00" : "#ff0000";
          ctx.fillText(`${item.cost} TK`, x + 90, btnY + 25);
      } else {
          ctx.fillStyle = isEquipped ? "#00ff00" : "#0055aa";
          ctx.fillRect(x + 20, btnY, 140, 40);
          ctx.fillStyle = isEquipped ? "#000" : "#fff";
          ctx.font = "bold 14px Courier New";
          ctx.fillText(isEquipped ? "EQUIPPED" : "EQUIP", x + 90, btnY + 25);
      }
  });

  ctx.restore(); // Undo clip and translate

  // 3. Draw Header (Fixed at top)
  // We draw this LAST so it covers any items scrolling underneath it
  ctx.fillStyle = "#1a0525"; // Opaque background for header
  ctx.fillRect(0, 0, canvas.width, 100);
  
  ctx.textAlign = "center";
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 35px Courier New";
  ctx.fillText("CYBERNETIC ARMORY", canvas.width/2, 60);

  // Currency
  ctx.textAlign = "right";
  ctx.fillStyle = "#00ffff";
  ctx.font = "bold 20px Courier New";
  ctx.fillText(`NEON TOKENS: ${neonTokens}`, canvas.width - 50, 60);

  // Back Button
  ctx.fillStyle = "#ff0000";
  ctx.fillRect(50, 50, 80, 40);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("BACK", 90, 75);
  
  // Scrollbar Indicator (Optional visuals)
  if (maxScrollY > 0) {
      const barHeight = (canvas.height - 100) * ((canvas.height - 100) / (maxScrollY + canvas.height));
      const barY = 100 + (shopScrollY / maxScrollY) * ((canvas.height - 100) - barHeight);
      ctx.fillStyle = "rgba(0, 255, 255, 0.3)";
      ctx.fillRect(canvas.width - 10, barY, 6, barHeight);
  }
}


function applyEffect(enemy, type, data) {
  if (!enemy || enemy.hp <= 0) return;

  if (type === "slow") {
    enemy.effects.slow.value = Math.max(enemy.effects.slow.value, data.value);
    enemy.effects.slow.time = Math.max(enemy.effects.slow.time, data.time);
  }

  if (type === "poison") {
    enemy.effects.poison.dps = Math.max(enemy.effects.poison.dps, data.dps);
    enemy.effects.poison.time = Math.max(enemy.effects.poison.time, data.time);
  }

  // === NEW TYPES ===
  if (type === "burn") {
    enemy.effects.burn.dps = Math.max(enemy.effects.burn.dps, data.dps);
    enemy.effects.burn.time = Math.max(enemy.effects.burn.time, data.time);
  }

  if (type === "freeze") {
    enemy.effects.freeze.time = Math.max(enemy.effects.freeze.time, data.time);
  }
  
  if (type === "stun") {
    enemy.effects.stun.time = Math.max(enemy.effects.stun.time, data.time);
  }
}

function spawnText(x, y, text, color) {
  combatText.push({
    x,
    y,
    text,
    color,
    life: 60
  });
}


// ---- INITIALIZATION ----

function initMenu() {
  // Hide HTML menu if present
  const htmlMenu = document.getElementById("main-menu");
  if (htmlMenu) { htmlMenu.style.display = "none"; }

  // Background city generation
  menuCity = [];
  for(let i=0; i<45; i++) {
    let h = 50 + Math.random() * 200;
    if(Math.random() > 0.9) h = 250 + Math.random() * 100; 
    menuCity.push({ x: i * 18, h: h, w: 20 });
  }
  
  menuDrones = [];
  for(let i=0; i<6; i++) {
    menuDrones.push(new Drone());
    menuDrones[i].x = Math.random() * 800; 
  }

  // === BUTTONS SETUP ===
  // Removed "MAP" button. 
  // Adjusted spacing (gap) so it looks good.
  const startY = 200; 
  const gap = 80; 

  menuButtons = [
    { text: "PLAY",      x: canvas.width / 2 - 100, y: startY,           w: 200, h: 50, color: "#ffffff" },
    { text: "STORE",     x: canvas.width / 2 - 100, y: startY + gap,     w: 200, h: 50, color: "#00ff00" },
    { text: "INVENTORY", x: canvas.width / 2 - 100, y: startY + gap * 2, w: 200, h: 50, color: "#ff00ff" }
  ];
}

function drawMapSelection() {
  // Reuse the menu background for consistency
  let grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grd.addColorStop(0, "#020205");
  grd.addColorStop(1, "#101025");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw Title
  ctx.fillStyle = "#fff";
  ctx.font = "bold 30px Courier New";
  ctx.textAlign = "center";
  ctx.fillText("SELECT ZONE", canvas.width/2, 100);

  // Map Options Data
  const maps = [
    { name: "NEON DOWNTOWN", color: "#00ffff", x: 150, y: 180 },
    { name: "TOXIC WASTES",  color: "#00ff00", x: 450, y: 180 }
  ];

  // Draw Map Cards
  previewPulse += 0.03;

  maps.forEach((m, index) => {
    const isSelected = selectedMap === index;
    const isHover = hoveredMap === index;

    const pulse = Math.sin(previewPulse) * 6;

    // Glow border
    ctx.shadowBlur = isSelected ? 30 : isHover ? 20 : 10;
    ctx.shadowColor = m.color;

    ctx.strokeStyle = isSelected ? "#ffffff" : m.color;
    ctx.lineWidth = isSelected ? 4 : 2;
    ctx.strokeRect(m.x - pulse/2, m.y - pulse/2, 200 + pulse, 150 + pulse);

    ctx.shadowBlur = 0;

    // Background
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(m.x, m.y, 200, 150);

    // === MINI MAP PREVIEW ===
    if (isHover || isSelected) {
      drawMiniPreview(m.x, m.y, index);
    }

    // Text
    ctx.fillStyle = isSelected ? "#ffffff" : m.color;
    ctx.font = "bold 16px Courier New";
    ctx.fillText(m.name, m.x + 100, m.y + 75);

    if (isSelected) {
      ctx.font = "12px Courier New";
      ctx.fillText("[ SELECTED ]", m.x + 100, m.y + 100);
    }
  });


  // Draw START Button at bottom
  ctx.fillStyle = "#fff";
  ctx.fillRect(canvas.width/2 - 100, 450, 200, 50);
  ctx.fillStyle = "#000";
  ctx.font = "bold 20px Courier New";
  ctx.fillText("INITIATE", canvas.width/2, 475);

  // Draw BACK Button
  ctx.fillStyle = "#ff0000";
  ctx.fillRect(50, 50, 80, 40);
  ctx.fillStyle = "#fff";
  ctx.font = "bold 14px Courier New";
  ctx.fillText("BACK", 90, 70);
}

function drawMiniPreview(x, y, index) {
  ctx.save();
  ctx.translate(x + 20, y + 20);

  // Clip inside card
  ctx.beginPath();
  ctx.rect(0, 0, 160, 110);
  ctx.clip();

  // Background
  ctx.fillStyle = index === 1 ? "#081a0a" : "#050510";
  ctx.fillRect(0, 0, 160, 110);

  // Animated grid
  ctx.strokeStyle = index === 1
    ? "rgba(0,255,120,0.25)"
    : "rgba(0,255,255,0.2)";

  for (let i = 0; i < 160; i += 20) {
    ctx.beginPath();
    ctx.moveTo(i + (Date.now() * 0.02 % 20), 0);
    ctx.lineTo(i + (Date.now() * 0.02 % 20), 110);
    ctx.stroke();
  }

  // Path preview
  const p = index === 1 ? paths.toxic : paths.neon;
  ctx.strokeStyle = index === 1 ? "#00ff66" : "#00ffff";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.moveTo(
    (p[0].x / 800) * 160,
    (p[0].y / 500) * 110
  );

  p.forEach(pt => {
    ctx.lineTo(
      (pt.x / 800) * 160,
      (pt.y / 500) * 110
    );
  });
  ctx.stroke();

  ctx.restore();
}

function initGameCity() {
  gameBuildings = [];

  const cols = Math.floor(canvas.width / GRID);
  const rows = Math.floor(canvas.height / GRID);

  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      // Leave space for roads
      if (Math.random() < 0.35) continue;

      const bx = x * GRID;
      const by = y * GRID;

      // Avoid building on enemy path
      let blocked = false;
      for (let i = 0; i < path.length - 1; i++) {
        const px = path[i].x;
        const py = path[i].y;
        if (Math.hypot(bx - px, by - py) < 60) blocked = true;
      }
      if (blocked) continue;

      gameBuildings.push({
        x: bx,
        y: by,
        w: GRID,
        h: GRID,
        type: Math.random() < 0.3 ? "tower" : "block",
        neon: Math.random() < 0.5,
        holo: Math.random() < 0.15
      });
    }
  }
  // === INIT VISUAL EFFECTS ===
  hoverCars = [];
  for (let i = 0; i < 8; i++) hoverCars.push(new HoverCar());

  megaBuildings = [];
  for (let i = 0; i < 12; i++) {
    megaBuildings.push({
      x: i * 90,
      w: 70,
      h: 220 + Math.random() * 220,
      speed: 0.15 + Math.random() * 0.15
    });
  }

}


// ---- INPUT HANDLERS ----

document.addEventListener("keydown", e => {
  if (e.key === "Escape" && gameState === "GAME") {
    pauseGame();
  } else if (e.key === "Escape" && gameState === "PAUSED") {
    resumeGame();
  }
});


document.querySelectorAll(".shop-item").forEach(b => {
  b.addEventListener("dragstart", () => draggingType = b.dataset.type);
});

canvas.addEventListener("dragover", e => {
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  preview.x = Math.floor((e.clientX - r.left) / GRID) * GRID + GRID / 2;
  preview.y = Math.floor((e.clientY - r.top) / GRID) * GRID + GRID / 2;
});

canvas.addEventListener("drop", e => {
  e.preventDefault();
  if (!draggingType || gameState !== "GAME") return;

  const cost = draggingType === "basic" ? 50 : draggingType === "fast" ? 75 : 100;

  if (gold >= cost) {
    // Check if placing on a building (optional logic, allowing it for now)
    towers.push(new Tower(preview.x, preview.y, draggingType));
    gold -= cost;
  }
  draggingType = null;
});


// ---- UI HANDLERS ----

document.getElementById("resumeBtn").onclick = resumeGame;
document.getElementById("exitBtn").onclick = exitToMenu;


document.getElementById("playBtn").onclick = () => {
  document.getElementById("main-menu").style.display = "none";
  gameState = "MENU";
  initMenu();
};


function drawZoomTransition() {
  zoomScale += 0.04;
  zoomAlpha += 0.03;

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(zoomScale, zoomScale);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);

  drawGameBackground();
  drawPath();

  ctx.restore();

  // Fade overlay
  ctx.fillStyle = `rgba(0,0,0,${zoomAlpha})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  if (zoomScale >= 2.2) {
    finishZoomTransition();
  }
}

function finishZoomTransition() {
  transitionZoom = false;

  selectedMap = zoomTargetMap;
  path = selectedMap === 1 ? paths.toxic : paths.neon;

  gameState = "GAME";
  document.getElementById("game-sidebar").classList.remove("hidden");

  initGameCity();
}


function pauseGame() {
  gameState = "PAUSED";
  document.getElementById("pause-menu").classList.remove("hidden");
}

function resumeGame() {
  gameState = "GAME";
  document.getElementById("pause-menu").classList.add("hidden");
}

function exitToMenu() {
  // Reset core game data
  enemies = [];
  towers = [];
  bullets = [];
  hoverCars = [];
  megaBuildings = [];
  rain = [];

  lives = 20;
  gold = 200;
  wave = 0;
  selectedTower = null;

  gameState = "MENU";

  document.getElementById("pause-menu").classList.add("hidden");
  document.getElementById("game-sidebar").classList.add("hidden");

  // REMOVED code that showed "main-menu" here
  // The initMenu() function will handle drawing the new canvas menu.

  initMenu();
}



function updatePanel(t) {
  if(!t) return;
  document.getElementById("tower-panel").classList.remove("hidden");
  document.getElementById("t-level").textContent = t.level;
  document.getElementById("t-dmg").textContent = t.damage;
  document.getElementById("t-range").textContent = t.range;
  document.getElementById("t-mode").textContent = t.targetMode;
}

// Assuming you have a variable 'selectedTower' when the user clicks a tower

function drawUpgradeUI(ctx) {
    if (!selectedTower) return;

    // UI Box
    ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
    ctx.fillRect(10, 500, 200, 100); // Adjust coordinates to your screen
    
    ctx.fillStyle = "white";
    ctx.font = "16px Arial";
    
    // Info text
    if (selectedTower.level >= selectedTower.maxLevel) {
         ctx.fillText("MAX LEVEL", 20, 530);
    } else {
         ctx.fillText(`Upgrade Cost: $${selectedTower.upgradeCost}`, 20, 530);
         
         // Preview what comes next
         let nextUnit = "Stronger Car";
         if(selectedTower.type === "spawner" && selectedTower.level === 2) nextUnit = "TANK";
         if(selectedTower.type === "farm") nextUnit = `+$50 Income`;
         
         ctx.fillText(`Next: ${nextUnit}`, 20, 555);
    }
}

document.getElementById("upgradeBtn").onclick = () => {
  if (selectedTower) selectedTower.upgrade();
};

const modes = ["first", "strongest", "closest", "lowest", "last"];

document.getElementById("modeBtn").onclick = () => {
  if (!selectedTower) return;

  const i = modes.indexOf(selectedTower.targetMode);
  selectedTower.targetMode = modes[(i + 1) % modes.length];

  updatePanel(selectedTower);
};


document.getElementById("sellBtn").onclick = () => {
  if (!selectedTower) return;
  gold += Math.floor(30 * selectedTower.level);
  towers = towers.filter(t => t !== selectedTower);
  selectedTower = null;
  document.getElementById("tower-panel").classList.add("hidden");
};

function startWave() {
  if (waveInProgress || enemiesToSpawn > 0 || enemies.length > 0) return;
  // Inside loop() where waveInProgress becomes false
  else if (waveInProgress && enemies.length === 0) {
    waveInProgress = false;
    const bonus = 100 + wave * 20;
    gold += bonus;

    // === NEW: EARN TOKENS ===
    const tokenReward = 5 + Math.floor(wave / 2); // 5 tokens + more for higher waves
    neonTokens += tokenReward;
    spawnText(canvas.width / 2, canvas.height / 2 + 30, `+${tokenReward} TOKENS`, "#00ffff");
    // ========================

    spawnText(canvas.width / 2, canvas.height / 2, `WAVE CLEAR! +${bonus} GOLD`, "#ffff00");
    autoWaveTimer = 300;
    }
  
  wave++;
  enemiesToSpawn = 10 + wave * 2;
  waveInProgress = true;
  spawnTimer = 0;
  autoWaveTimer = 0; 
}
  

document.getElementById("start").onclick = () => {
  if (autoWaveTimer > 0) {
    autoWaveTimer = 1; 
  } else {
    startWave();
  }
};

// ---- DRAWING FUNCTIONS ----

function drawPath() {
  ctx.shadowBlur = 30;
  ctx.shadowColor = selectedMap === 1 ? "#00ff66" : "#00ffff";

  ctx.strokeStyle = selectedMap === 1 ? "#062b18" : "#0c0c1a";
  ctx.lineWidth = 44;
  ctx.lineCap = "round";

  ctx.beginPath();
  ctx.moveTo(path[0].x, path[0].y);
  path.forEach(p => ctx.lineTo(p.x, p.y));
  ctx.stroke();

  ctx.strokeStyle = selectedMap === 1 ? "#00ff66" : "#00ffff";
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 10]);
  ctx.stroke();

  ctx.setLineDash([]);
  ctx.shadowBlur = 0;
}



function drawMenu() {
  let grd = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grd.addColorStop(0, "#020205");
  grd.addColorStop(1, "#101025");
  ctx.fillStyle = grd;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Skyline background
  ctx.fillStyle = "#050515";
  ctx.shadowBlur = 20;
  ctx.shadowColor = "rgba(0, 255, 255, 0.1)";
  menuCity.forEach(b => {
    ctx.fillRect(b.x, canvas.height - b.h, b.w, b.h);
    // Random windows blinking
    if(Math.random() > 0.95) {
         ctx.fillStyle = Math.random() > 0.5 ? "#00ffff" : "#ff00ff";
         ctx.fillRect(b.x + 5, canvas.height - b.h + 10 + Math.random()*50, 5, 5);
         ctx.fillStyle = "#050515"; 
    }
  });
  ctx.shadowBlur = 0;
  
  // Scanlines
  ctx.fillStyle = "rgba(0, 255, 255, 0.03)";
  for(let i=0; i<canvas.height; i+=4) {
    ctx.fillRect(0, i, canvas.width, 1);
  }

  menuDrones.forEach(d => { d.update(); d.draw(); });

  // === DRAW BUTTONS ===
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "bold 20px Courier New";

  menuButtons.forEach(btn => {
      // Check Hover
      const isHover = mouse.x > btn.x && mouse.x < btn.x + btn.w &&
                      mouse.y > btn.y && mouse.y < btn.y + btn.h;

      ctx.shadowBlur = isHover ? 20 : 10;
      ctx.shadowColor = btn.color;
      
      // Button Background
      ctx.fillStyle = isHover ? btn.color : "rgba(0,0,0,0.6)";
      ctx.fillRect(btn.x, btn.y, btn.w, btn.h);

      // Button Border
      ctx.strokeStyle = btn.color;
      ctx.lineWidth = 2;
      ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

      // Text
      ctx.fillStyle = isHover ? "#000" : "#fff";
      ctx.shadowBlur = 0;
      ctx.fillText(btn.text, btn.x + btn.w / 2, btn.y + btn.h / 2);

      // Extra decor lines
      if(!isHover) {
          ctx.fillStyle = btn.color;
          ctx.fillRect(btn.x, btn.y, 4, 4);
          ctx.fillRect(btn.x + btn.w - 4, btn.y + btn.h - 4, 4, 4);
      }
  });
}

function drawMegaBuildings() {
  ctx.fillStyle = "#070720";
  megaBuildings.forEach(b => {
    b.x -= b.speed;
    if (b.x + b.w < 0) b.x = canvas.width + 100;
    ctx.fillRect(b.x, canvas.height - b.h, b.w, b.h);

    // windows
    ctx.fillStyle = "rgba(0,255,255,0.08)";
    for (let y = canvas.height - b.h + 10; y < canvas.height; y += 24) {
      ctx.fillRect(b.x + 10, y, 6, 6);
    }
    ctx.fillStyle = "#070720";
  });
}

function drawSkylineBorder() {
  const t = Date.now() * 0.002;
  ctx.strokeStyle = `hsla(${180 + Math.sin(t)*40},100%,60%,0.6)`;
  ctx.lineWidth = 3;
  ctx.shadowBlur = 25;
  ctx.shadowColor = ctx.strokeStyle;
  ctx.strokeRect(6, 6, canvas.width - 12, canvas.height - 12);
  ctx.shadowBlur = 0;
}

function drawGameBackground() {
  if (selectedMap === 1) {
    // ☣️ TOXIC WASTELAND
    ctx.fillStyle = "#081a0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Toxic fog
    ctx.fillStyle = "rgba(0,255,120,0.04)";
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(0, i * 80, canvas.width, 60);
    }

    // Cracked toxic grid
    ctx.strokeStyle = "rgba(0,255,120,0.12)";
  } else {
    // 🌆 NEON CITY
    ctx.fillStyle = "#050510";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = "rgba(0,255,255,0.08)";
  }

  for (let i = 0; i < canvas.width; i += GRID) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();
  }
  for (let i = 0; i < canvas.height; i += GRID) {
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(canvas.width, i);
    ctx.stroke();
  }

  // Buildings (darker & ruined for toxic)
  gameBuildings.forEach(b => {
    ctx.fillStyle = selectedMap === 1 ? "#0e2a18" : "#121225";
    ctx.fillRect(b.x, b.y, b.w, b.h);

    if (selectedMap === 1 && Math.random() > 0.97) {
      // toxic ooze
      ctx.fillStyle = "#00ff66";
      ctx.fillRect(b.x + 6, b.y + b.h - 6, 10, 4);
    }
  });
}



function loop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === "MENU") {
    drawMenu();
    requestAnimationFrame(loop);
    return;
  }
  // === ADD THIS FOR STORE ===
  if (gameState === "STORE") {
    drawStore();
    requestAnimationFrame(loop);
    return;
  }
  // ... existing code ...
  if (transitionZoom) {
    drawZoomTransition();
    requestAnimationFrame(loop);
    return;
  }
  
  // === ADD THIS BLOCK ===
  if (gameState === "MAP_SELECT") {
    drawMapSelection(); // This uses the function you already wrote
    requestAnimationFrame(loop);
    return;
  }

  // ======================

  if (placingTower) {
    placingTower.x = mouse.x;
    placingTower.y = mouse.y;
  }

  if (gameState === "PAUSED") {
    drawMegaBuildings();
    drawGameBackground();
    drawPath();
    towers.forEach(t => t.draw());
    if (placingTower) {
      const ok = canPlace(placingTower);
      ctx.beginPath();
      ctx.arc(placingTower.x, placingTower.y, placingTower.range, 0, Math.PI * 2);
      ctx.strokeStyle = ok ? "rgba(0,255,0,0.3)" : "rgba(255,0,0,0.3)";
      ctx.stroke();
      ctx.fillStyle = ok ? "#00ff00" : "#ff0000";
      ctx.beginPath();
      ctx.arc(placingTower.x, placingTower.y, placingTower.size, 0, Math.PI * 2);
      ctx.fill();
    }
    enemies.forEach(e => e.draw());
    bullets.forEach(b => b.draw());
    drawSkylineBorder();
    requestAnimationFrame(loop);
    return;
  }

  drawMegaBuildings();
  drawGameBackground();

  rain.forEach(r => {
    r.update();
    r.draw();
  });

  drawPath();

  hoverCars.forEach(c => {
    c.update();
    c.draw();
  });

  for (let i = 0; i < path.length - 1; i++) {
    const t = (Date.now() * 0.003 + i) % 1;
    const x = path[i].x + (path[i + 1].x - path[i].x) * t;
    const y = path[i].y + (path[i + 1].y - path[i].y) * t;
    ctx.fillStyle = "#ff00ff";
    ctx.shadowBlur = 15;
    ctx.shadowColor = "#ff00ff";
    ctx.beginPath();
    ctx.arc(x, y, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  if (draggingType) {
    ctx.globalAlpha = 0.5;
    ctx.shadowBlur = 20;
    ctx.shadowColor = draggingType === 'fast' ? '#ffaa00' : draggingType === 'sniper' ? '#aa00ff' : '#00ffff';
    ctx.fillStyle = ctx.shadowColor;
    ctx.beginPath();
    ctx.arc(preview.x, preview.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  // === NEW AUTO WAVE & SPAWN LOGIC ===

  if (enemiesToSpawn > 0) {
    spawnTimer--;
    if (spawnTimer <= 0) {
      if (wave % 5 === 0 && enemiesToSpawn === 1) enemies.push(new Enemy("boss"));
      else enemies.push(new Enemy(Math.random() < 0.3 ? "fast" : "normal"));
      enemiesToSpawn--;
      spawnTimer = 40; 
    }
  } else if (waveInProgress && enemies.length === 0) {
    waveInProgress = false;
    const bonus = 100 + wave * 20;
    gold += bonus;
    spawnText(canvas.width / 2, canvas.height / 2, `WAVE CLEAR! +${bonus} GOLD`, "#ffff00");
    autoWaveTimer = 300; 
  }

  if (autoWaveTimer > 0) {
    autoWaveTimer--;
    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Courier New";
    ctx.textAlign = "center";
    ctx.fillText(`NEXT WAVE IN: ${Math.ceil(autoWaveTimer / 60)}`, canvas.width / 2, 100);
    if (autoWaveTimer === 0) {
      startWave();
    }
  }

  // ===================================

  enemies = enemies.filter(e => e.update());
  enemies.forEach(e => e.hp > 0 ? e.draw() : gold += 10);
  enemies = enemies.filter(e => e.hp > 0);

  towers.forEach(t => {
    t.update();
    t.draw();
  });

  bullets = bullets.filter(b => b.update());
  bullets.forEach(b => b.draw());
  
  combatText = combatText.filter(t => t.life-- > 0);
  combatText.forEach(t => {
    ctx.fillStyle = t.color;
    ctx.globalAlpha = t.life / 60;
    ctx.font = "16px Courier New"; 
    ctx.fillText(t.text, t.x, t.y);
    t.y -= 0.3;
    ctx.globalAlpha = 1;
  });

  document.getElementById("lives").textContent = lives;
  document.getElementById("gold").textContent = gold;
  document.getElementById("wave").textContent = wave;
  drawSkylineBorder();

  requestAnimationFrame(loop);
}
// === INIT RAIN ===
for (let i = 0; i < 220; i++) {
  rain.push(new RainDrop());
}


initMenu();
loop();