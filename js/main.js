/**
 * G1024 - Ember Tachometer
 * Phase 1: Project Structure & Canvas Initialization
 */

const GAME_CONFIG = {
  width: 1280,
  height: 720,
  backgroundColor: "#10141d",
  gridColor: "rgba(255, 255, 255, 0.04)",
  accentColor: "#ff6b2b",
  textColor: "#f4f1ea",
  mutedTextColor: "#8f9bb3",
};

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const environment = new BlacksmithEnvironment(GAME_CONFIG.width, GAME_CONFIG.height);
const level = new BellowRoomLevel(GAME_CONFIG.width, GAME_CONFIG.height);

let lastTimestamp = 0;
let fps = 0;
let frameCount = 0;
let fpsTimer = 0;

/**
 * Configure canvas resolution and crispness for the current devicePixelRatio.
 */
function initCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = GAME_CONFIG.width * dpr;
  canvas.height = GAME_CONFIG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

/**
 * Update game state for the current frame.
 * @param {number} dt - Delta time in seconds.
 */
function update(dt) {
  environment.update(dt);

  frameCount += 1;
  fpsTimer += dt;
  if (fpsTimer >= 0.5) {
    fps = Math.round(frameCount / fpsTimer);
    frameCount = 0;
    fpsTimer = 0;
  }
}

/**
 * Render the game screen.
 */
function render() {
  const { width, height } = GAME_CONFIG;

  environment.render(ctx);
  level.render(ctx);

  // Top-left debug/status readout
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = GAME_CONFIG.mutedTextColor;
  ctx.font = "14px monospace";
  ctx.fillText(`RES: ${width}x${height} | FPS: ${fps} | PHASE 3: BELLOW ROOM & PLATFORMS`, 18, 16);
}

/**
 * Main animation loop.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
  if (!lastTimestamp) {
    lastTimestamp = timestamp;
  }
  const dt = Math.min((timestamp - lastTimestamp) / 1000, 0.1);
  lastTimestamp = timestamp;

  update(dt);
  render();

  requestAnimationFrame(gameLoop);
}

window.addEventListener("resize", initCanvas);

initCanvas();
requestAnimationFrame(gameLoop);
