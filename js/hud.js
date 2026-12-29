/**
 * G1024 - Ember Tachometer
 * Phase 21: HUD and Gameplay Instructions
 * Displays active switches, level progress, controls guide [H],
 * and live gameplay feedback notifications.
 */

class HudSystem {
  constructor(machinery, objectives, overload, config) {
    this.machinery = machinery;
    this.objectives = objectives;
    this.overload = overload;
    this.config = config;

    this.showHelp = false;
    this.feedbackText = "";
    this.feedbackTimer = 0;

    window.addEventListener("keydown", (e) => {
      if (e.key === "h" || e.key === "H") {
        this.showHelp = !this.showHelp;
      }
    });
  }

  notify(message, duration = 2.2) {
    this.feedbackText = message;
    this.feedbackTimer = duration;
  }

  update(dt) {
    if (this.feedbackTimer > 0) {
      this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
    }
  }

  render(ctx, currentLevel) {
    // Active Switches Panel (bottom-left)
    const sx = 18;
    const sy = this.config.height - 138;
    const swW = 220;
    const swH = 98;

    ctx.save();
    ctx.fillStyle = "rgba(14, 17, 24, 0.85)";
    ctx.fillRect(sx, sy, swW, swH);
    ctx.strokeStyle = "#3c455c";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(sx, sy, swW, swH);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "700 11px monospace";
    ctx.fillStyle = "#ff6b2b";
    ctx.fillText("ACTIVE SWITCHES", sx + 10, sy + 7);

    ctx.font = "10px monospace";
    this.machinery.switches.forEach((sw, i) => {
      const col = i < 3 ? 0 : 1;
      const row = i < 3 ? i : i - 3;
      const tx = sx + 10 + col * 106;
      const ty = sy + 26 + row * 20;
      ctx.fillStyle = sw.active ? "#4ade80" : "#64748b";
      ctx.fillText(`${sw.active ? "●" : "○"} ${sw.label.slice(0, 11)}`, tx, ty);
    });

    // Level Progress Indicator (top-center)
    const doneCount = this.objectives.objectives.filter((o) => o.check()).length;
    const totalCount = this.objectives.objectives.length;
    const progW = 240;
    const progX = this.config.width / 2 - progW / 2;
    const progY = 44;

    ctx.fillStyle = "rgba(14, 17, 24, 0.85)";
    ctx.fillRect(progX, progY, progW, 24);
    ctx.strokeStyle = "#3c455c";
    ctx.strokeRect(progX, progY, progW, 24);

    ctx.fillStyle = "#f4f1ea";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "700 11px monospace";
    ctx.fillText(`LEVEL ${currentLevel}/5  •  OBJECTIVES ${doneCount}/${totalCount}`, this.config.width / 2, progY + 12);

    // Gameplay feedback toast
    if (this.feedbackTimer > 0 && this.feedbackText) {
      ctx.fillStyle = "rgba(255, 107, 43, 0.9)";
      ctx.fillRect(this.config.width / 2 - 180, 74, 360, 22);
      ctx.fillStyle = "#090b10";
      ctx.font = "700 12px monospace";
      ctx.fillText(this.feedbackText, this.config.width / 2, 85);
    }

    // Help / Controls Overlay [H]
    if (this.showHelp) {
      const { width, height } = this.config;
      ctx.fillStyle = "rgba(9, 11, 16, 0.88)";
      ctx.fillRect(width / 2 - 260, height / 2 - 135, 520, 270);
      ctx.strokeStyle = "#ff6b2b";
      ctx.lineWidth = 2;
      ctx.strokeRect(width / 2 - 260, height / 2 - 135, 520, 270);

      ctx.textAlign = "center";
      ctx.fillStyle = "#ff6b2b";
      ctx.font = "700 20px system-ui, sans-serif";
      ctx.fillText("CONTROLS & GAMEPLAY GUIDE", width / 2, height / 2 - 102);

      ctx.textAlign = "left";
      ctx.fillStyle = "#e2e8f0";
      ctx.font = "13px monospace";
      const lines = [
        "WASD / Arrows     : Move & Climb Ladders",
        "Space             : Jump",
        "F / Enter / Click : Toggle Switches & Rotate Mirrors (45°)",
        "Q / E (or [ / ])  : Decrease / Increase Shaft Speed",
        "G                 : Toggle Auto-Governor (Redline Guard)",
        "R                 : Reposition / Reset Overload",
        "1 - 5             : Select Level (1: Training .. 5: Overload)",
        "P / Esc           : Pause   |   H : Toggle This Guide",
      ];
      lines.forEach((line, idx) => {
        ctx.fillText(line, width / 2 - 230, height / 2 - 64 + idx * 24);
      });
    }

    ctx.restore();
  }
}
