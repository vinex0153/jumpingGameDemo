import {
  PLAYER_SIZE,
  activateSwitches,
  checkExit,
  checkHazards,
  createLevelState,
  resolvePlayerAgainstPlatform,
  updateCollectibles,
} from './gameCore.js';

const canvas = document.querySelector('#gameCanvas');
const ctx = canvas.getContext('2d');

const levelLabel = document.querySelector('#levelLabel');
const keyLabel = document.querySelector('#keyLabel');
const deathLabel = document.querySelector('#deathLabel');
const messageLabel = document.querySelector('#messageLabel');
const restartButton = document.querySelector('#restartButton');

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const GRAVITY = 1800;
const MOVE_SPEED = 270;
const JUMP_SPEED = -660;
const MAX_FALL_SPEED = 980;

const COLORS = {
  skyTop: '#dff7ff',
  skyBottom: '#d8f0d2',
  platform: '#6da84f',
  platformTop: '#9ad06f',
  inactive: '#b6c4b1',
  player: '#f06f5f',
  playerDark: '#b34d43',
  door: '#244e70',
  doorOpen: '#3f7fa5',
  key: '#f2bf3d',
  switch: '#7b61b8',
  switchOn: '#45a56f',
  spike: '#df4d37',
  ink: '#173142',
  cloud: 'rgba(255, 255, 255, 0.74)',
};

const LEVELS = [
  {
    name: '第 1 關',
    message: '拿到金色鑰匙，再進入右側的深藍色出口門。',
    start: { x: 52, y: 430 },
    platforms: [
      { x: 0, y: 500, w: 960, h: 40 },
      { x: 150, y: 420, w: 150, h: 22 },
      { x: 365, y: 360, w: 150, h: 22 },
      { x: 610, y: 410, w: 130, h: 22 },
    ],
    keys: [{ id: 'key-1', x: 418, y: 318, w: 24, h: 24 }],
    switches: [],
    puzzlePlatforms: [],
    movingPlatforms: [],
    hazards: [{ x: 760, y: 482, w: 66, h: 18 }],
    door: { x: 872, y: 434, w: 46, h: 66 },
  },
  {
    name: '第 2 關',
    message: '踩紫色開關，長出中間的藤蔓橋，再去拿鑰匙。',
    start: { x: 48, y: 430 },
    platforms: [
      { x: 0, y: 500, w: 270, h: 40 },
      { x: 690, y: 500, w: 270, h: 40 },
      { x: 130, y: 390, w: 130, h: 22 },
      { x: 330, y: 320, w: 90, h: 22 },
      { x: 640, y: 320, w: 150, h: 22 },
    ],
    keys: [{ id: 'key-2', x: 690, y: 278, w: 24, h: 24 }],
    switches: [{ id: 'switch-2', target: 'bridge-2', x: 198, y: 376, w: 40, h: 14 }],
    puzzlePlatforms: [{ target: 'bridge-2', x: 430, y: 330, w: 170, h: 22 }],
    movingPlatforms: [],
    hazards: [{ x: 285, y: 520, w: 360, h: 18 }],
    door: { x: 870, y: 434, w: 46, h: 66 },
  },
  {
    name: '第 3 關',
    message: '抓準移動平台的節奏，避開尖刺，把鑰匙帶到出口。',
    start: { x: 42, y: 430 },
    platforms: [
      { x: 0, y: 500, w: 230, h: 40 },
      { x: 760, y: 500, w: 200, h: 40 },
      { x: 130, y: 390, w: 110, h: 22 },
      { x: 510, y: 315, w: 110, h: 22 },
      { x: 660, y: 395, w: 110, h: 22 },
    ],
    keys: [{ id: 'key-3', x: 548, y: 274, w: 24, h: 24 }],
    switches: [],
    puzzlePlatforms: [],
    movingPlatforms: [
      { x: 270, y: 390, w: 130, h: 22, dx: 140, dy: 0, speed: 1.5, phase: 0 },
      { x: 470, y: 430, w: 120, h: 22, dx: 0, dy: -95, speed: 1.8, phase: 1.2 },
    ],
    hazards: [
      { x: 245, y: 482, w: 180, h: 18 },
      { x: 620, y: 482, w: 130, h: 18 },
    ],
    door: { x: 870, y: 434, w: 46, h: 66 },
  },
];

let currentLevelIndex = 0;
let levelState = createLevelState(LEVELS[currentLevelIndex]);
let player = makePlayer(LEVELS[currentLevelIndex].start);
let deaths = 0;
let mode = 'playing';
let lastTime = 0;
let elapsed = 0;
let jumpQueued = false;

const keysDown = new Set();

function makePlayer(start) {
  return {
    x: start.x,
    y: start.y,
    w: PLAYER_SIZE.w,
    h: PLAYER_SIZE.h,
    vx: 0,
    vy: 0,
    onGround: false,
    facing: 1,
  };
}

function currentLevel() {
  return LEVELS[currentLevelIndex];
}

function resetLevel(countDeath = false) {
  if (countDeath) {
    deaths += 1;
  }
  const level = currentLevel();
  levelState = createLevelState(level);
  player = makePlayer(level.start);
  jumpQueued = false;
  mode = 'playing';
  updateHud(level.message);
}

function restartGame() {
  currentLevelIndex = 0;
  deaths = 0;
  mode = 'playing';
  resetLevel(false);
}

function updateHud(message = currentLevel().message) {
  levelLabel.textContent = mode === 'won' ? '完成' : currentLevel().name;
  keyLabel.textContent = `鑰匙：${levelState.hasKey ? '已取得' : '未取得'}`;
  deathLabel.textContent = `死亡：${deaths}`;
  messageLabel.textContent = message;
}

function movingPlatformRect(platform, time) {
  const wave = (Math.sin(time * platform.speed + platform.phase) + 1) / 2;
  return {
    ...platform,
    x: platform.x + platform.dx * wave,
    y: platform.y + platform.dy * wave,
  };
}

function activePlatforms(level, time, previousTime = time) {
  const puzzlePlatforms = level.puzzlePlatforms
    .filter((platform) => levelState.activeTargets.has(platform.target))
    .map((platform) => ({ ...platform, isPuzzle: true }));
  const movingPlatforms = level.movingPlatforms.map((platform) => {
    const current = movingPlatformRect(platform, time);
    const previous = movingPlatformRect(platform, previousTime);
    return {
      ...current,
      previousX: previous.x,
      previousY: previous.y,
      isMoving: true,
    };
  });

  return [...level.platforms, ...puzzlePlatforms, ...movingPlatforms];
}

function update(dt) {
  if (mode !== 'playing') {
    return;
  }

  const level = currentLevel();
  const left = keysDown.has('arrowleft') || keysDown.has('a');
  const right = keysDown.has('arrowright') || keysDown.has('d');
  const previous = { previousX: player.x, previousY: player.y };

  player.vx = 0;
  if (left) {
    player.vx -= MOVE_SPEED;
    player.facing = -1;
  }
  if (right) {
    player.vx += MOVE_SPEED;
    player.facing = 1;
  }
  if (jumpQueued && player.onGround) {
    player.vy = JUMP_SPEED;
    player.onGround = false;
  }
  jumpQueued = false;

  player.vy = Math.min(player.vy + GRAVITY * dt, MAX_FALL_SPEED);
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  player.onGround = false;

  const beforeMovingTime = Math.max(0, elapsed - dt);
  for (const platform of activePlatforms(level, elapsed, beforeMovingTime)) {
    const resolved = resolvePlayerAgainstPlatform(player, platform, previous);
    const landed = !player.onGround && resolved.onGround;
    player = resolved;

    if (landed && platform.isMoving) {
      player.x += platform.x - platform.previousX;
      player.y += platform.y - platform.previousY;
    }
  }

  player.x = Math.max(0, Math.min(WIDTH - player.w, player.x));

  levelState = updateCollectibles(level, levelState, player);
  levelState = activateSwitches(level, levelState, player);

  if (checkHazards(level.hazards, player, HEIGHT + 80)) {
    resetLevel(true);
    return;
  }

  if (checkExit(level.door, levelState, player)) {
    advanceLevel();
  } else {
    updateHud();
  }
}

function advanceLevel() {
  if (currentLevelIndex === LEVELS.length - 1) {
    mode = 'won';
    updateHud('完成三關！按重新開始或 R 再玩一次。');
    return;
  }

  currentLevelIndex += 1;
  resetLevel(false);
}

function draw() {
  drawBackground();
  const level = currentLevel();

  for (const platform of level.platforms) {
    drawPlatform(platform, COLORS.platform);
  }
  for (const platform of level.puzzlePlatforms) {
    const active = levelState.activeTargets.has(platform.target);
    drawPlatform(platform, active ? COLORS.violet : COLORS.inactive, !active);
  }
  for (const platform of level.movingPlatforms.map((item) => movingPlatformRect(item, elapsed))) {
    drawPlatform(platform, '#4d9fb0');
  }

  for (const hazard of level.hazards) {
    drawSpikes(hazard);
  }
  for (const switchItem of level.switches) {
    drawSwitch(switchItem, levelState.usedSwitches.has(switchItem.id));
  }
  for (const key of level.keys) {
    if (!levelState.collectedKeys.has(key.id)) {
      drawKey(key);
    }
  }

  drawDoor(level.door, levelState.hasKey);
  drawPlayer();

  if (mode === 'won') {
    drawWinOverlay();
  }
}

function drawBackground() {
  const gradient = ctx.createLinearGradient(0, 0, 0, HEIGHT);
  gradient.addColorStop(0, COLORS.skyTop);
  gradient.addColorStop(1, COLORS.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  drawCloud(96, 76, 1);
  drawCloud(560, 92, 0.78);
  drawCloud(780, 58, 0.62);

  ctx.fillStyle = 'rgba(79, 125, 60, 0.14)';
  for (let x = 0; x < WIDTH; x += 80) {
    ctx.fillRect(x + 16, 70, 4, HEIGHT - 70);
    ctx.beginPath();
    ctx.ellipse(x + 18, 150, 26, 9, -0.7, 0, Math.PI * 2);
    ctx.ellipse(x + 18, 250, 24, 8, 0.7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawCloud(x, y, scale) {
  ctx.fillStyle = COLORS.cloud;
  ctx.beginPath();
  ctx.ellipse(x, y, 42 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 34 * scale, y + 2 * scale, 34 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 28 * scale, y + 5 * scale, 30 * scale, 13 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlatform(platform, color, ghost = false) {
  ctx.globalAlpha = ghost ? 0.45 : 1;
  ctx.fillStyle = color;
  roundRect(platform.x, platform.y, platform.w, platform.h, 7);
  ctx.fill();
  ctx.fillStyle = ghost ? '#dce4d8' : COLORS.platformTop;
  roundRect(platform.x + 4, platform.y + 3, platform.w - 8, 6, 4);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function drawSpikes(hazard) {
  ctx.fillStyle = COLORS.spike;
  const spikeCount = Math.max(2, Math.floor(hazard.w / 18));
  const spikeWidth = hazard.w / spikeCount;
  for (let i = 0; i < spikeCount; i += 1) {
    const x = hazard.x + i * spikeWidth;
    ctx.beginPath();
    ctx.moveTo(x, hazard.y + hazard.h);
    ctx.lineTo(x + spikeWidth / 2, hazard.y);
    ctx.lineTo(x + spikeWidth, hazard.y + hazard.h);
    ctx.closePath();
    ctx.fill();
  }
}

function drawSwitch(switchItem, active) {
  ctx.fillStyle = active ? COLORS.switchOn : COLORS.switch;
  roundRect(switchItem.x, switchItem.y, switchItem.w, switchItem.h, 5);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(switchItem.x + 8, switchItem.y + 4, switchItem.w - 16, 3);
}

function drawKey(key) {
  const cx = key.x + key.w / 2;
  const cy = key.y + key.h / 2;
  ctx.strokeStyle = COLORS.gold;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx - 4, cy, 7, 0, Math.PI * 2);
  ctx.moveTo(cx + 4, cy);
  ctx.lineTo(cx + 18, cy);
  ctx.moveTo(cx + 13, cy);
  ctx.lineTo(cx + 13, cy + 7);
  ctx.stroke();
}

function drawDoor(door, unlocked) {
  ctx.fillStyle = unlocked ? COLORS.doorOpen : COLORS.door;
  roundRect(door.x, door.y, door.w, door.h, 12);
  ctx.fill();
  ctx.fillStyle = '#f6fbef';
  ctx.fillRect(door.x + door.w - 13, door.y + 32, 5, 5);
  if (!unlocked) {
    ctx.fillStyle = COLORS.gold;
    roundRect(door.x + 13, door.y + 22, 20, 22, 4);
    ctx.fill();
  }
}

function drawPlayer() {
  ctx.fillStyle = COLORS.player;
  roundRect(player.x, player.y, player.w, player.h, 8);
  ctx.fill();

  ctx.fillStyle = COLORS.playerDark;
  ctx.fillRect(player.x + (player.facing > 0 ? 20 : 5), player.y + 13, 5, 5);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(player.x + (player.facing > 0 ? 19 : 4), player.y + 12, 3, 3);

  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(player.x + 5, player.y + player.h - 4, 8, 4);
  ctx.fillRect(player.x + player.w - 13, player.y + player.h - 4, 8, 4);
}

function drawWinOverlay() {
  ctx.fillStyle = 'rgba(23, 49, 66, 0.72)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 46px "Segoe UI", sans-serif';
  ctx.fillText('你完成溫室塔樓了！', WIDTH / 2, HEIGHT / 2 - 18);
  ctx.font = '700 22px "Segoe UI", sans-serif';
  ctx.fillText('按 R 或重新開始再玩一次', WIDTH / 2, HEIGHT / 2 + 32);
  ctx.textAlign = 'start';
}

function roundRect(x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
}

function loop(time) {
  if (!lastTime) {
    lastTime = time;
  }

  const dt = Math.min((time - lastTime) / 1000, 0.032);
  lastTime = time;
  elapsed += dt;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (['arrowleft', 'arrowright', 'arrowup', ' ', 'a', 'd', 'w', 'r'].includes(key)) {
    event.preventDefault();
  }

  if (key === 'r') {
    if (mode === 'won') {
      restartGame();
    } else {
      resetLevel(false);
    }
    return;
  }

  keysDown.add(key);
  if (key === ' ' || key === 'arrowup' || key === 'w') {
    jumpQueued = true;
  }
});

window.addEventListener('keyup', (event) => {
  keysDown.delete(event.key.toLowerCase());
});

restartButton.addEventListener('click', () => {
  if (mode === 'won') {
    restartGame();
  } else {
    resetLevel(false);
  }
});

updateHud();
requestAnimationFrame(loop);
