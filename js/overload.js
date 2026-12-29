/**
 * G1024 - Ember Tachometer
 * Phase 14: Machinery Overload and Failure Detection
 * Monitors redline limits across all coupled flywheels,
 * applies overheating warnings/effects, and triggers failure state.
 */

class OverloadSystem {
  constructor(tachometer, flywheels, hazards, player, config) {
    this.tachometer = tachometer;
    this.flywheels = flywheels;
    this.hazards = hazards;
    this.player = player;
    this.config = config;

    this.heat = 0; // 0 to 100
    this.failed = false;
    this.time = 0;

    window.addEventListener("keydown", (e) => {
      if ((e.key === "r" || e.key === "R") && this.failed) {
        this.reset();
      }
    });
  }

  reset() {
    this.heat = 0;
    this.failed = false;
    this.hazards.resetHealth();
    this.player.reposition();
  }

  update(dt) {
    this.time += dt;
    if (this.failed) return;

    const redline = this.tachometer.redlineRpm;
    let redliningCount = 0;

    for (const w of this.flywheels.wheels) {
      if (w.rpm >= redline) {
        redliningCount += 1;
      }
    }

    if (redliningCount > 0) {
      this.heat = Math.min(100, this.heat + redliningCount * 18 * dt);
    } else {
      this.heat = Math.max(0, this.heat - 15 * dt);
    }

    if (this.heat >= 100) {
      this.failed = true;
    }
  }

  render(ctx) {
    const { width, height } = this.config;

    // Overheat heat-glow border when heat > 40%
    if (this.heat > 40 && !this.failed) {
      const intensity = ((this.heat - 40) / 60) * (0.18 + 0.1 * Math.sin(this.time * 10));
      ctx.fillStyle = `rgba(239, 68, 68, ${intensity})`;
      ctx.fillRect(0, 0, width, 10);
      ctx.fillRect(0, height - 10, width, 10);
    }

    // Heat / Overload HUD bar (top-left below HP)
    const barX = 18;
    const barY = 62;
    const barW = 180;
    const barH = 12;

    ctx.fillStyle = "rgba(14, 17, 24, 0.85)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = this.heat > 75 ? "#ef4444" : this.heat > 40 ? "#f59e0b" : "#38bdf8";
    ctx.fillRect(barX + 2, barY + 2, (barW - 4) * (this.heat / 100), barH - 4);
    ctx.strokeStyle = "#4a556e";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = this.heat > 75 ? "#fca5a5" : "#cbd5e1";
    ctx.font = "700 11px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`HEAT: ${Math.round(this.heat)}%`, barX + barW + 10, barY + barH / 2);

    // Overheat warning banner
    if (this.heat >= 60 && !this.failed) {
      const pulse = 0.65 + 0.35 * Math.sin(this.time * 12);
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.textAlign = "center";
      ctx.font = "700 16px monospace";
      ctx.fillText("WARNING: MACHINERY OVERHEATING!", width / 2, 26);
    }

    // Failure overlay
    if (this.failed) {
      ctx.fillStyle = "rgba(12, 6, 8, 0.78)";
      ctx.fillRect(0, 0, width, height);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#ef4444";
      ctx.font = "700 38px system-ui, sans-serif";
      ctx.fillText("MACHINERY OVERLOAD FAILURE", width / 2, height / 2 - 20);

      ctx.fillStyle = "#f4f1ea";
      ctx.font = "600 16px monospace";
      ctx.fillText("PRESS [R] TO RESET FORGE & REPOSITION", width / 2, height / 2 + 24);
    }
  }
}
