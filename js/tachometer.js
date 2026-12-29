/**
 * G1024 - Ember Tachometer
 * Phase 8: Tachometer Mechanism Development
 * Functional analog/digital tachometer gauge with rotating needle,
 * flywheel RPM simulation, and dangerous redline limit indicators.
 */

class TachometerSystem {
  constructor(machinery) {
    this.machinery = machinery;
    this.rpm = 1200;
    this.targetRpm = 1200;
    this.maxRpm = 8000;
    this.redlineRpm = 6500;
    this.governorMultiplier = 1.0;
    this.time = 0;

    // Gauge position (top-right HUD)
    this.cx = 1165;
    this.cy = 105;
    this.radius = 74;
  }

  update(dt) {
    this.time += dt;

    // Calculate target flywheel RPM from active switches
    let activeHeat = 0;
    let exhaustOpen = false;
    for (const sw of this.machinery.switches) {
      if (sw.id === "exhaust_valve" || sw.id === "loft_valve") {
        exhaustOpen = sw.active;
      } else if (sw.active) {
        activeHeat += 1;
      }
    }

    this.targetRpm = (1000 + activeHeat * 2100 - (exhaustOpen ? 1600 : 0)) * this.governorMultiplier;
    this.targetRpm = Math.max(400, Math.min(this.maxRpm, this.targetRpm));

    // Smooth flywheel inertia
    this.rpm += (this.targetRpm - this.rpm) * Math.min(1, dt * 2.2);
  }

  isRedline() {
    return this.rpm >= this.redlineRpm;
  }

  render(ctx) {
    const { cx, cy, radius, rpm, maxRpm, redlineRpm } = this;
    const startAngle = Math.PI * 0.75; // 135 deg
    const endAngle = Math.PI * 2.25; // 405 deg (270 deg sweep)
    const sweep = endAngle - startAngle;
    const redlineRatio = redlineRpm / maxRpm;
    const redlineAngle = startAngle + sweep * redlineRatio;

    ctx.save();

    // Gauge outer bezel
    ctx.fillStyle = "rgba(14, 17, 24, 0.92)";
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = this.isRedline()
      ? `rgba(239, 68, 68, ${0.65 + 0.35 * Math.sin(this.time * 14)})`
      : "#3c455c";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Safe arc
    ctx.strokeStyle = "#4d5b78";
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 6, startAngle, redlineAngle);
    ctx.stroke();

    // Dangerous redline arc
    ctx.strokeStyle = "#ef4444";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(cx, cy, radius - 6, redlineAngle, endAngle);
    ctx.stroke();

    // Tick marks (0..8)
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "600 11px monospace";
    for (let i = 0; i <= 8; i++) {
      const ratio = i / 8;
      const angle = startAngle + sweep * ratio;
      const inner = radius - 16;
      const outer = radius - 4;

      ctx.strokeStyle = i * 1000 >= redlineRpm ? "#fca5a5" : "#94a3b8";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * inner, cy + Math.sin(angle) * inner);
      ctx.lineTo(cx + Math.cos(angle) * outer, cy + Math.sin(angle) * outer);
      ctx.stroke();

      const labelR = radius - 26;
      ctx.fillStyle = i * 1000 >= redlineRpm ? "#f87171" : "#cbd5e1";
      ctx.fillText(String(i), cx + Math.cos(angle) * labelR, cy + Math.sin(angle) * labelR);
    }

    // Rotating needle with subtle high-RPM vibration
    const jitter = this.isRedline() ? Math.sin(this.time * 45) * 0.025 : 0;
    const needleAngle = startAngle + sweep * (rpm / maxRpm) + jitter;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(needleAngle);
    ctx.strokeStyle = "#ff6b2b";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(radius - 12, 0);
    ctx.stroke();

    // Center hub
    ctx.fillStyle = "#f4f1ea";
    ctx.beginPath();
    ctx.arc(0, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Digital RPM readout
    ctx.fillStyle = this.isRedline() ? "#f87171" : "#f4f1ea";
    ctx.font = "700 13px monospace";
    ctx.fillText(`${Math.round(rpm)} RPM`, cx, cy + 32);

    ctx.fillStyle = "#8f9bb3";
    ctx.font = "10px monospace";
    ctx.fillText("FLYWHEEL x1000", cx, cy + 48);

    // Redline warning badge
    if (this.isRedline()) {
      const pulse = 0.6 + 0.4 * Math.sin(this.time * 12);
      ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
      ctx.fillRect(cx - 52, cy + radius + 12, 104, 18);
      ctx.fillStyle = "#ffffff";
      ctx.font = "700 11px monospace";
      ctx.fillText("REDLINE!", cx, cy + radius + 21);
    }

    ctx.restore();
  }
}
