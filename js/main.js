/**
 * G1024 - Ember Tachometer
 * Phase 4: Game Loop and Rendering System
 */

const GAME_CONFIG = {
  width: 1280,
  height: 720,
  backgroundColor: "#10141d",
  accentColor: "#ff6b2b",
  textColor: "#f4f1ea",
  mutedTextColor: "#8f9bb3",
};

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const environment = new BlacksmithEnvironment(GAME_CONFIG.width, GAME_CONFIG.height);
const level = new BellowRoomLevel(GAME_CONFIG.width, GAME_CONFIG.height);
const animations = new AnimationSystem();
const player = new Player(level);
const machinery = new InteractiveMachinery(canvas, GAME_CONFIG, player);
const tachometer = new TachometerSystem(machinery);
const flywheels = new CoupledFlywheelSystem(tachometer, machinery);
const governor = new ShaftGovernor(tachometer, flywheels);
const mirrors = new MirrorPanelSystem();
const hazards = new CharcoalDraftSystem(player, GAME_CONFIG);
let currentLevel = 5;
flywheels.setLevel(5);
hazards.setLevel(5);
const overload = new OverloadSystem(tachometer, flywheels, hazards, player, GAME_CONFIG);
const objectives = new ObjectiveSystem(tachometer, machinery, mirrors, overload, GAME_CONFIG);
const hud = new HudSystem(machinery, objectives, overload, GAME_CONFIG);
machinery.onToggle = (switchId) => {
  mirrors.onSwitchToggled(switchId);
  hud.notify(`SWITCH TOGGLED: ${switchId.toUpperCase()}`, 1.4);
};
const engine = new GameEngine(canvas, ctx, GAME_CONFIG);

// Animated forge bellows indicator on the center bridge
animations.add({
  x: 640,
  y: 448,
  scale: 1,
  update(dt, time) {
    this.scale = 1 + Math.sin(time * 3.2) * 0.08;
  },
  render(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.scale(this.scale, 2 - this.scale);
    ctx.fillStyle = "rgba(255, 120, 45, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 46, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  },
});

// Register systems in render/update order
engine.registerSystem(environment);
engine.registerSystem(level);
engine.registerSystem(flywheels);
engine.registerSystem(mirrors);
engine.registerSystem(machinery);
engine.registerSystem(animations);
engine.registerSystem(player);
engine.registerSystem(hazards);
engine.registerSystem(tachometer);
engine.registerSystem(governor);
engine.registerSystem(overload);
engine.registerSystem(objectives);
engine.registerSystem({
  update(dt) {
    hud.update(dt);
  },
  render(ctx) {
    hud.render(ctx, currentLevel);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = GAME_CONFIG.mutedTextColor;
    ctx.font = "14px monospace";
    const levelTitle =
      currentLevel === 1
        ? "LEVEL 1: BLACKSMITH TRAINING ROOM"
        : currentLevel === 2
          ? "LEVEL 2: FURNACE CONTROL CHAMBER"
          : currentLevel === 3
            ? "LEVEL 3: MOLTEN MACHINERY HALL"
            : currentLevel === 4
              ? "LEVEL 4: INFERNAL BELLOW WORKSHOP"
              : "LEVEL 5: EMBER OVERLOAD CHAMBER";
    ctx.fillText(
      `RES: ${GAME_CONFIG.width}x${GAME_CONFIG.height} | FPS: ${engine.fps} | ${levelTitle}`,
      18,
      16
    );

    // Level guidance banner
    ctx.fillStyle = "rgba(14, 17, 24, 0.82)";
    ctx.fillRect(GAME_CONFIG.width / 2 - 380, GAME_CONFIG.height - 34, 760, 24);
    ctx.fillStyle = "#cbd5e1";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "12px monospace";
    ctx.fillText(
      "[1]-[5] Level | [Q]/[E] Speed | [F]/Click Switches | [G] Governor | [H] Help",
      GAME_CONFIG.width / 2,
      GAME_CONFIG.height - 22
    );
  },
});

/**
 * Configure canvas resolution and crispness for the current devicePixelRatio.
 */
function initCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = GAME_CONFIG.width * dpr;
  canvas.height = GAME_CONFIG.height * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

window.addEventListener("resize", initCanvas);
window.addEventListener("keydown", (e) => {
  if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    engine.togglePause();
  }
  if (e.key === "1") {
    currentLevel = 1;
    flywheels.setLevel(1);
    hazards.setLevel(1);
    overload.reset();
  }
  if (e.key === "2") {
    currentLevel = 2;
    flywheels.setLevel(2);
    hazards.setLevel(2);
    overload.reset();
  }
  if (e.key === "3") {
    currentLevel = 3;
    flywheels.setLevel(3);
    hazards.setLevel(3);
    overload.reset();
  }
  if (e.key === "4") {
    currentLevel = 4;
    flywheels.setLevel(4);
    hazards.setLevel(4);
    overload.reset();
  }
  if (e.key === "5") {
    currentLevel = 5;
    flywheels.setLevel(5);
    hazards.setLevel(5);
    overload.reset();
  }
});

initCanvas();
engine.start();
