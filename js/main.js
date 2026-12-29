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
let currentLevel = 1;
let unlockedLevel = 1;
let gameState = "start"; // "start" | "playing" | "paused" | "victory" | "failure"
flywheels.setLevel(1);
hazards.setLevel(1);
const overload = new OverloadSystem(tachometer, flywheels, hazards, player, GAME_CONFIG);
const objectives = new ObjectiveSystem(tachometer, machinery, mirrors, overload, GAME_CONFIG);
const hud = new HudSystem(machinery, objectives, overload, GAME_CONFIG);
const sound = new SoundSystem();
machinery.onToggle = (switchId) => {
  mirrors.onSwitchToggled(switchId);
  const sw = machinery.switches.find((s) => s.id === switchId);
  sound.playSwitch(sw ? sw.active : true);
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
    if (gameState === "playing") {
      if (overload.failed || hazards.hp <= 0) {
        gameState = "failure";
      } else if (objectives.levelComplete) {
        gameState = "victory";
        if (currentLevel >= unlockedLevel && unlockedLevel < 5) {
          unlockedLevel = currentLevel + 1;
        }
      }
    }
  },
  render(ctx) {
    hud.render(ctx, currentLevel);
    const { width, height } = GAME_CONFIG;

    if (gameState === "start") {
      ctx.fillStyle = "rgba(9, 11, 16, 0.86)";
      ctx.fillRect(0, 0, width, height);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ff6b2b";
      ctx.font = "700 44px system-ui, sans-serif";
      ctx.fillText("EMBER TACHOMETER", width / 2, height / 2 - 42);
      ctx.fillStyle = "#cbd5e1";
      ctx.font = "16px monospace";
      ctx.fillText("G1024 • BLACKSMITH FORGE & FLYWHEEL CALIBRATION", width / 2, height / 2 + 4);
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 16px monospace";
      ctx.fillText("PRESS [ENTER] TO START", width / 2, height / 2 + 48);
    } else if (gameState === "victory") {
      ctx.fillStyle = "rgba(9, 14, 12, 0.78)";
      ctx.fillRect(width / 2 - 250, height / 2 + 65, 500, 44);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#f4f1ea";
      ctx.font = "700 14px monospace";
      const nextText = currentLevel < 5 ? "[N] NEXT LEVEL   |   [R] RESTART LEVEL" : "ALL 5 LEVELS COMPLETE!   |   [R] REPLAY";
      ctx.fillText(nextText, width / 2, height / 2 + 87);
    }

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
function loadLevel(levelNum) {
  if (levelNum > unlockedLevel) {
    hud.notify(`LEVEL ${levelNum} LOCKED (COMPLETE LEVEL ${unlockedLevel} FIRST)`, 1.8);
    return;
  }
  currentLevel = levelNum;
  flywheels.setLevel(levelNum);
  hazards.setLevel(levelNum);
  overload.reset();
  objectives.levelComplete = false;
  gameState = "playing";
  hud.notify(`LEVEL ${levelNum} STARTED`, 1.5);
}

window.addEventListener("keydown", (e) => {
  if (gameState === "start" && e.key === "Enter") {
    loadLevel(1);
    return;
  }
  if (gameState === "victory" && (e.key === "n" || e.key === "N") && currentLevel < 5) {
    loadLevel(currentLevel + 1);
    return;
  }
  if (e.key === "r" || e.key === "R") {
    loadLevel(currentLevel);
    return;
  }
  if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    engine.togglePause();
    gameState = engine.paused ? "paused" : "playing";
  }
  if (e.key >= "1" && e.key <= "5") {
    loadLevel(Number(e.key));
  }
});

initCanvas();
engine.start();
