const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudChutes = document.getElementById("hud-chutes");
const hudTime = document.getElementById("hud-time");
const hudLives = document.getElementById("hud-lives");
const hudScore = document.getElementById("hud-score");
const btnRestart = document.getElementById("btn-restart");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayInstructions = document.getElementById("overlay-instructions");
const btnAction = document.getElementById("btn-action");

const W = canvas.width;
const H = canvas.height;

// 6 Levels in Simple English
const LEVELS = [
  {
    name: "Level 1: Tutorial Silo",
    subtitle: "No timer! Grade 2 silo chutes without tipping.",
    duration: 0,
    chutes: [
      { x: 200, y: 150 },
      { x: 600, y: 370 }
    ],
    bumpers: [
      { x: 380, y: 180, w: 40, h: 160 }
    ],
    augers: []
  },
  {
    name: "Level 2: Split Switchbacks",
    subtitle: "Avoid cycling auger hoppers and grade 3 chutes!",
    duration: 34,
    chutes: [
      { x: 140, y: 120 },
      { x: 660, y: 120 },
      { x: 400, y: 400 }
    ],
    bumpers: [
      { x: 260, y: 150, w: 28, h: 200 },
      { x: 512, y: 150, w: 28, h: 200 }
    ],
    augers: [
      { x: 400, y: 200, r: 20, vx: 150, vy: 0 }
    ]
  },
  {
    name: "Level 3: Upper Elevator",
    subtitle: "4 chutes and 2 cycling auger hoppers!",
    duration: 36,
    chutes: [
      { x: 130, y: 110 },
      { x: 670, y: 110 },
      { x: 130, y: 410 },
      { x: 670, y: 410 }
    ],
    bumpers: [
      { x: 240, y: 245, w: 140, h: 26 },
      { x: 420, y: 245, w: 140, h: 26 }
    ],
    augers: [
      { x: 220, y: 160, r: 20, vx: 0, vy: 150 },
      { x: 580, y: 360, r: 20, vx: 0, vy: -150 }
    ]
  },
  {
    name: "Level 4: Grain Terrace",
    subtitle: "5 chutes! Rebound around bumpers and dodge 3 augers.",
    duration: 38,
    chutes: [
      { x: 400, y: 95 },
      { x: 130, y: 260 },
      { x: 670, y: 260 },
      { x: 200, y: 420 },
      { x: 600, y: 420 }
    ],
    bumpers: [
      { x: 240, y: 150, w: 26, h: 150 },
      { x: 534, y: 150, w: 26, h: 150 }
    ],
    augers: [
      { x: 300, y: 130, r: 19, vx: 165, vy: 0 },
      { x: 500, y: 370, r: 19, vx: -165, vy: 0 },
      { x: 400, y: 260, r: 19, vx: 0, vy: 155 }
    ]
  },
  {
    name: "Level 5: Steep Chutes",
    subtitle: "Fast auger hoppers! Grade 5 chutes before time runs out.",
    duration: 40,
    chutes: [
      { x: 120, y: 100 },
      { x: 680, y: 100 },
      { x: 400, y: 260 },
      { x: 120, y: 420 },
      { x: 680, y: 420 }
    ],
    bumpers: [
      { x: 220, y: 140, w: 120, h: 24 },
      { x: 460, y: 140, w: 120, h: 24 },
      { x: 220, y: 356, w: 120, h: 24 },
      { x: 460, y: 356, w: 120, h: 24 }
    ],
    augers: [
      { x: 180, y: 260, r: 20, vx: 185, vy: 0 },
      { x: 620, y: 260, r: 20, vx: -185, vy: 0 },
      { x: 400, y: 120, r: 20, vx: 0, vy: 175 }
    ]
  },
  {
    name: "Level 6: Master Inclinometer",
    subtitle: "Final challenge! Grade all 6 chutes and avoid 4 augers!",
    duration: 44,
    chutes: [
      { x: 120, y: 95 },
      { x: 400, y: 95 },
      { x: 680, y: 95 },
      { x: 120, y: 425 },
      { x: 400, y: 425 },
      { x: 680, y: 425 }
    ],
    bumpers: [
      { x: 240, y: 140, w: 26, h: 110 },
      { x: 534, y: 140, w: 26, h: 110 },
      { x: 240, y: 270, w: 26, h: 110 },
      { x: 534, y: 270, w: 26, h: 110 }
    ],
    augers: [
      { x: 200, y: 160, r: 20, vx: 195, vy: 0 },
      { x: 600, y: 360, r: 20, vx: -195, vy: 0 },
      { x: 320, y: 120, r: 20, vx: 0, vy: 185 },
      { x: 480, y: 400, r: 20, vx: 0, vy: -185 }
    ]
  }
];

let state = "start";
let currentLevelIndex = 0;
let score = 0;
let bestScore = Number(localStorage.getItem("granaryBestScore") || 0);
let lives = 3;
let timeLeft = 0;
let invulnTimer = 0;

let player = { x: 400, y: 260, r: 15, speed: 240 };
let chutes = [];
let bumpers = [];
let augers = [];
const keys = {};

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    e.preventDefault();
  }
  if ((key === "enter" || key === " ") && state !== "playing") {
    btnAction.click();
  }
  if (key === "r" && state === "playing") {
    btnRestart.click();
  }
  if (key === "p" && (state === "playing" || state === "paused")) {
    if (state === "playing") {
      state = "paused";
      showOverlay("Game Paused", "Take a breath!", "Press P or click Resume to continue.", "Resume");
    } else {
      state = "playing";
      overlay.classList.add("hidden");
    }
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

btnRestart.addEventListener("click", () => {
  if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
  }
  startLevel(currentLevelIndex);
});

btnAction.addEventListener("click", () => {
  if (state === "paused") {
    state = "playing";
    overlay.classList.add("hidden");
  } else if (state === "start") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  } else if (state === "level_win") {
    currentLevelIndex++;
    startLevel(currentLevelIndex);
  } else if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  }
});

function startLevel(idx) {
  const cfg = LEVELS[idx];
  state = "playing";
  timeLeft = cfg.duration;
  invulnTimer = 1.0;

  player = { x: 400, y: 260, r: 15, speed: 240 };
  chutes = cfg.chutes.map((c) => ({ x: c.x, y: c.y, r: 18, graded: false }));
  bumpers = cfg.bumpers.map((b) => ({ ...b }));
  augers = cfg.augers.map((a) => ({ ...a }));

  overlay.classList.add("hidden");
  updateHUD();
}

function saveBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("granaryBestScore", String(bestScore));
  }
}

function showOverlay(title, subtitle, instructions, buttonText) {
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  overlayInstructions.innerHTML = instructions;
  btnAction.textContent = buttonText;
  overlay.classList.remove("hidden");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function circleRectCollide(cx, cy, cr, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function moveWithBumpers(entity, dx, dy) {
  entity.x += dx;
  entity.x = clamp(entity.x, entity.r + 14, W - entity.r - 14);
  for (const b of bumpers) {
    if (circleRectCollide(entity.x, entity.y, entity.r, b)) {
      entity.x -= dx;
      break;
    }
  }
  entity.y += dy;
  entity.y = clamp(entity.y, entity.r + 14, H - entity.r - 14);
  for (const b of bumpers) {
    if (circleRectCollide(entity.x, entity.y, entity.r, b)) {
      entity.y -= dy;
      break;
    }
  }
}

function update(dt) {
  if (state !== "playing") return;

  const cfg = LEVELS[currentLevelIndex];

  if (cfg.duration > 0) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = "game_over";
      saveBestScore();
      showOverlay(
        "Time Ran Out!",
        `Score: ${score} (Best: ${bestScore})`,
        "You ran out of time before grading all silo chutes. Try again!",
        "Try Again"
      );
      updateHUD();
      return;
    }
  }

  if (invulnTimer > 0) invulnTimer -= dt;

  let mx = 0;
  let my = 0;
  if (keys["w"] || keys["arrowup"]) my -= 1;
  if (keys["s"] || keys["arrowdown"]) my += 1;
  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    moveWithBumpers(player, (mx / len) * player.speed * dt, (my / len) * player.speed * dt);
  }

  // Grade silo chutes
  for (const c of chutes) {
    if (!c.graded && Math.hypot(player.x - c.x, player.y - c.y) < player.r + c.r) {
      c.graded = true;
      score += 60;
    }
  }

  // Cycling auger hoppers
  for (const a of augers) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    if (a.x - a.r < 16 || a.x + a.r > W - 16) {
      a.vx *= -1;
      a.x = clamp(a.x, a.r + 16, W - a.r - 16);
    }
    if (a.y - a.r < 16 || a.y + a.r > H - 16) {
      a.vy *= -1;
      a.y = clamp(a.y, a.r + 16, H - a.r - 16);
    }

    if (invulnTimer <= 0 && Math.hypot(player.x - a.x, player.y - a.y) < player.r + a.r) {
      lives -= 1;
      invulnTimer = 1.4;
      if (lives <= 0) {
        state = "game_over";
        saveBestScore();
        showOverlay(
          "Tipped by an Auger Hopper!",
          `Final Score: ${score} (Best: ${bestScore})`,
          "You lost all your lives. Click below to restart from Level 1.",
          "Try Again"
        );
        updateHUD();
        return;
      }
    }
  }

  // Check win
  if (chutes.every((c) => c.graded)) {
    score += 120 * (currentLevelIndex + 1);
    if (currentLevelIndex + 1 >= LEVELS.length) {
      state = "game_win";
      saveBestScore();
      showOverlay(
        "Granary Balanced!",
        `Final Score: ${score} (Best: ${bestScore})`,
        "You graded every silo chute across all 6 levels!",
        "Play Again"
      );
    } else {
      state = "level_win";
      const nextCfg = LEVELS[currentLevelIndex + 1];
      showOverlay(
        "Chutes Graded!",
        `Next: ${nextCfg.name}`,
        nextCfg.subtitle,
        "Next Level"
      );
    }
  }

  updateHUD();
}

function updateHUD() {
  const gradedCount = chutes.filter((c) => c.graded).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudChutes.textContent = `${gradedCount} / ${chutes.length}`;
  hudChutes.style.color = gradedCount === chutes.length ? "#4ade80" : "#fef08a";
  hudTime.textContent = LEVELS[currentLevelIndex].duration > 0 ? `${Math.ceil(timeLeft)}s` : "No Limit";
  hudTime.classList.toggle("low-time", state === "playing" && LEVELS[currentLevelIndex].duration > 0 && timeLeft <= 8);
  hudLives.textContent = `${lives}`;
  hudScore.textContent = `${score}`;
}

function drawBackground() {
  ctx.fillStyle = "#140f0a";
  ctx.fillRect(0, 0, W, H);

  ctx.strokeStyle = "#1f1710";
  ctx.lineWidth = 1;
  for (let x = 0; x < W; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 0; y < H; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  ctx.strokeStyle = "#4a3a26";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, W - 10, H - 10);
}

function drawBumpers() {
  for (const b of bumpers) {
    ctx.fillStyle = "#78350f";
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 2;
    ctx.strokeRect(b.x, b.y, b.w, b.h);
  }
}

function drawChutes() {
  for (const c of chutes) {
    ctx.beginPath();
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
    ctx.fillStyle = c.graded ? "#22c55e" : "#475569";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = c.graded ? "#bbf7d0" : "#94a3b8";
    ctx.stroke();

    if (c.graded) {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.r * 0.4, 0, Math.PI * 2);
      ctx.fillStyle = "#dcfce7";
      ctx.fill();
    }
  }
}

function drawAugers() {
  for (const a of augers) {
    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
    ctx.fillStyle = "#ef4444";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fecaca";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(a.x, a.y, a.r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = "#7f1d1d";
    ctx.fill();
  }
}

function drawPlayer() {
  if (invulnTimer <= 0 || Math.floor(invulnTimer * 10) % 2 === 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fef9c3";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(player.x, player.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = "#92400e";
    ctx.fill();
  }
}

function drawLevelBanner() {
  ctx.fillStyle = "rgba(20, 15, 10, 0.8)";
  ctx.fillRect(14, 14, 270, 28);
  ctx.fillStyle = "#fcd34d";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText(LEVELS[currentLevelIndex].name, 22, 33);
}

function draw() {
  drawBackground();

  // Bumper walls
  drawBumpers();

  // Silo chutes
  drawChutes();

  // Auger hoppers
  drawAugers();

  // Player plumb-bob
  drawPlayer();

  // Level banner
  drawLevelBanner();
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);

if (bestScore > 0) {
  overlaySubtitle.textContent = `Balance plumb-bobs and grade steep switchbacks without tipping! (Best: ${bestScore})`;
}
}

requestAnimationFrame(loop);

if (bestScore > 0) {
  overlaySubtitle.textContent = `Balance plumb-bobs and grade steep switchbacks without tipping! (Best: ${bestScore})`;
}
