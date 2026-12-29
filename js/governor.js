/**
 * G1024 - Ember Tachometer
 * Phase 10: Shaft Speed Governing Mechanism
 * Controls to increase/decrease shaft speed (Q/E or [/]) and
 * automatic centrifugal governor (G to toggle AUTO/MANUAL)
 * to keep coupled flywheels below redline limits.
 */

class ShaftGovernor {
  constructor(tachometer, flywheels) {
    this.tachometer = tachometer;
    this.flywheels = flywheels;
    this.throttle = 1.0; // 0.25 to 1.50
    this.autoLimit = true;
    this.limiting = false;

    this._bindInput();
  }

  _bindInput() {
    window.addEventListener("keydown", (e) => {
      if (e.key === "q" || e.key === "Q" || e.key === "[") {
        this.throttle = Math.max(0.25, +(this.throttle - 0.1).toFixed(2));
      }
      if (e.key === "e" || e.key === "E" || e.key === "]") {
        this.throttle = Math.min(1.5, +(this.throttle + 0.1).toFixed(2));
      }
      if (e.key === "g" || e.key === "G") {
        this.autoLimit = !this.autoLimit;
      }
    });
  }

  update(dt) {
    const redline = this.tachometer.redlineRpm;
    let peakRpm = this.tachometer.rpm;
    for (const w of this.flywheels.wheels) {
      if (w.rpm > peakRpm) peakRpm = w.rpm;
    }

    this.limiting = false;
    if (this.autoLimit && peakRpm > redline * 0.92) {
      // Gently govern throttle down to keep all coupled flywheels below redline
      this.throttle = Math.max(0.25, this.throttle - dt * 0.45);
      this.limiting = true;
    }

    this.tachometer.governorMultiplier = this.throttle;
  }

  render(ctx) {
    const x = 1085;
    const y = 212;
    const w = 160;
    const h = 56;

    ctx.save();
    ctx.fillStyle = "rgba(14, 17, 24, 0.88)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = this.limiting ? "#f59e0b" : "#3c455c";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);

    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.font = "700 11px monospace";
    ctx.fillStyle = this.autoLimit ? "#4ade80" : "#f59e0b";
    ctx.fillText(`GOV [G]: ${this.autoLimit ? "AUTO" : "MANUAL"}`, x + 8, y + 7);

    // Throttle bar
    const barW = w - 16;
    const fillRatio = (this.throttle - 0.25) / 1.25;
    ctx.fillStyle = "#1e2433";
    ctx.fillRect(x + 8, y + 25, barW, 10);
    ctx.fillStyle = this.limiting ? "#f59e0b" : "#ff6b2b";
    ctx.fillRect(x + 8, y + 25, barW * Math.max(0, Math.min(1, fillRatio)), 10);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "10px monospace";
    ctx.fillText(`Q/E: ${Math.round(this.throttle * 100)}%${this.limiting ? " (LIMIT)" : ""}`, x + 8, y + 40);
    ctx.restore();
  }
}
