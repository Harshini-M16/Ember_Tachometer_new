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

  // Clear background
  ctx.fillStyle = GAME_CONFIG.backgroundColor;
  ctx.fillRect(0, 0, width, height);

  // Subtle reference grid
  ctx.strokeStyle = GAME_CONFIG.gridColor;
  ctx.lineWidth = 1;
  const gridSize = 40;
  ctx.beginPath();
  for (let x = gridSize; x < width; x += gridSize) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
  }
  for (let y = gridSize; y < height; y += gridSize) {
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
  }
  ctx.stroke();

  // Center title & Phase 1 status
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  ctx.fillStyle = GAME_CONFIG.accentColor;
  ctx.font = "700 42px system-ui, -apple-system, sans-serif";
  ctx.fillText("EMBER TACHOMETER", width / 2, height / 2 - 20);

  ctx.fillStyle = GAME_CONFIG.mutedTextColor;
  ctx.font = "500 18px system-ui, -apple-system, sans-serif";
  ctx.fillText("G1024 • Phase 1: Canvas Initialized", width / 2, height / 2 + 24);

  // Top-left debug/status readout
  ctx.textAlign = "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = GAME_CONFIG.mutedTextColor;
  ctx.font = "14px monospace";
  ctx.fillText(`RES: ${width}x${height} | FPS: ${fps}`, 18, 16);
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
