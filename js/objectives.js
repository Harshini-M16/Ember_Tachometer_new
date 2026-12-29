/**
 * G1024 - Ember Tachometer
 * Phase 15: Puzzle Logic and Objective System
 * Tracks shaft speed control, switch activation, and mirror positioning
 * objectives required to complete the level.
 */

class ObjectiveSystem {
  constructor(tachometer, machinery, mirrors, overload, config) {
    this.tachometer = tachometer;
    this.machinery = machinery;
    this.mirrors = mirrors;
    this.overload = overload;
    this.config = config;

    this.levelComplete = false;

    this.objectives = [
      {
        id: "speed",
        label: "Shaft Speed: 4500-6000 RPM",
        check: () => this.tachometer.rpm >= 4500 && this.tachometer.rpm <= 6000 && !this.overload.failed,
      },
      {
        id: "switches",
        label: "Switches: Bellows & Exhaust ON",
        check: () => {
          const bellows = this.machinery.switches.find((s) => s.id === "center_bellows");
          const exhaust = this.machinery.switches.find((s) => s.id === "loft_valve");
          return Boolean(bellows && bellows.active && exhaust && exhaust.active);
        },
      },
      {
        id: "mirrors",
        label: "Mirrors: Center 90° & Left 45°",
        check: () => {
          const center = this.mirrors.panels.find((p) => p.id === "mirror_center");
          const left = this.mirrors.panels.find((p) => p.id === "mirror_left");
          const cDeg = center ? (center.steps * 45) % 360 : 0;
          const lDeg = left ? (left.steps * 45) % 360 : 0;
          return cDeg === 90 && lDeg === 45;
        },
      },
    ];
  }

  update() {
    if (this.overload.failed) {
      this.levelComplete = false;
      return;
    }

    const allDone = this.objectives.every((obj) => obj.check());
    if (allDone) {
      this.levelComplete = true;
    }
  }

  render(ctx) {
    const x = 18;
    const y = 84;
    const w = 265;
    const h = 82;

    ctx.save();
    ctx.fillStyle = "rgba(14, 17, 24, 0.85)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = this.levelComplete ? "#4ade80" : "#3c455c";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "700 11px monospace";
    ctx.fillStyle = "#ff6b2b";
    ctx.fillText("FORGE OBJECTIVES", x + 10, y + 8);

    ctx.font = "11px monospace";
    this.objectives.forEach((obj, idx) => {
      const done = obj.check();
      ctx.fillStyle = done ? "#4ade80" : "#cbd5e1";
      ctx.fillText(`${done ? "[✓]" : "[ ]"} ${obj.label}`, x + 10, y + 26 + idx * 17);
    });

    if (this.levelComplete) {
      const { width, height } = this.config;
      ctx.fillStyle = "rgba(9, 14, 12, 0.72)";
      ctx.fillRect(width / 2 - 230, height / 2 - 55, 460, 110);
      ctx.strokeStyle = "#4ade80";
      ctx.lineWidth = 2;
      ctx.strokeRect(width / 2 - 230, height / 2 - 55, 460, 110);

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#4ade80";
      ctx.font = "700 28px system-ui, sans-serif";
      ctx.fillText("FORGE CALIBRATED — LEVEL COMPLETE!", width / 2, height / 2 - 14);

      ctx.fillStyle = "#f4f1ea";
      ctx.font = "14px monospace";
      ctx.fillText("ALL SHAFT, SWITCH & MIRROR OBJECTIVES MET", width / 2, height / 2 + 22);
    }

    ctx.restore();
  }
}
