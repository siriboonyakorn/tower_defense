const launchBtn = document.getElementById("launch");
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

let running = false;
let gameState = "MENU";

launchBtn.addEventListener("click", () => {
  console.log("🚀 GAME LAUNCHED");

  launchBtn.style.display = "none";
  canvas.style.display = "block";

  running = true;
  loop();
});

canvas.addEventListener("click", (e) => {
  if (!running) return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  if (gameState === "MENU") {
    if (mx >= 240 && mx <= 560 && my >= 270 && my <= 330) {
      setGameState("MAP_SELECT");
    }
  } else if (gameState === "MAP_SELECT") {
    if (mx >= 200 && mx <= 360 && my >= 150 && my <= 260) {
      setGameState("GAME");
    } else if (mx >= 440 && mx <= 600 && my >= 150 && my <= 260) {
      setGameState("GAME");
    }
  }
});

function loop() {
  if (!running) return;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === "MENU") {
    drawMenu();
  } else if (gameState === "MAP_SELECT") {
    drawMapSelect();
  } else if (gameState === "GAME") {
    // draw game
    ctx.fillStyle = "#00ffff";
    ctx.font = "30px Orbitron";
    ctx.fillText("GAME RUNNING", 260, 240);
  }

  requestAnimationFrame(loop);
}

function drawMenu() {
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

  // Button
  ctx.strokeStyle = "#00ffff";
  ctx.lineWidth = 2;
  ctx.strokeRect(240, 270, 320, 60);

  ctx.fillStyle = "#00ffff";
  ctx.font = "20px Orbitron";
  ctx.fillText("INITIALIZE SYSTEM", canvas.width / 2, 310);
}

function drawMapSelect() {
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

function setGameState(state) {
  gameState = state;
}
