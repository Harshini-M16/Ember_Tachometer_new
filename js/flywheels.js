/**
 * G1024 - Ember Tachometer
 * Phase 9: Coupled Flywheel System
 * Connected flywheels with individual rotational speeds and
 * gear-ratio speed transfer calculations.
 */

class CoupledFlywheelSystem {
  constructor(tachometer, machinery) {
    this.tachometer = tachometer;
    this.machinery = machinery;
    this.beltOffset = 0;
    this.setLevel(2);
  }

  setLevel(levelNum) {
    this.levelNum = levelNum;
    this.wheels = [
      {
        id: "primary",
        label: "PRIMARY",
        x: 640,
        y: 315,
        r: 42,
        ratio: 1.0,
        rpm: 0,
        angle: 0,
      },
      {
        id: "left_bellows",
        label: "BELLOWS",
        x: 280,
        y: 265,
        r: 32,
        ratio: levelNum === 1 ? 1.25 : 1.31,
        damperId: "left_damper",
        rpm: 0,
        angle: 0,
      },
    ];

    if (levelNum >= 2) {
      this.wheels.push({
        id: "right_hammer",
        label: "HAMMER",
        x: 1000,
        y: 265,
        r: 52,
        ratio: levelNum === 3 ? 0.85 : 0.8,
        damperId: "right_damper",
        rpm: 0,
        angle: 0,
      });
    }

    if (levelNum >= 3) {
      this.wheels.push({
        id: "top_turbine",
        label: "TURBINE",
        x: 640,
        y: 155,
        r: 26,
        ratio: 1.55,
        rpm: 0,
        angle: 0,
      });
    }

    if (levelNum >= 5) {
      this.wheels.push({
        id: "overdrive_core",
        label: "OVERDRIVE",
        x: 460,
        y: 155,
        r: 24,
        ratio: 1.72,
        rpm: 0,
        angle: 0,
      });
    }
  }

  _isSwitchActive(id) {
    const sw = this.machinery.switches.find((s) => s.id === id);
    return sw ? sw.active : true;
  }

  update(dt) {
    const baseRpm = this.tachometer.rpm;

    for (const w of this.wheels) {
      let targetRpm = baseRpm * w.ratio;
      if (w.damperId && !this._isSwitchActive(w.damperId)) {
        targetRpm *= 0.25; // Damper closed reduces transferred speed
      }

      // Smooth speed transfer
      w.rpm += (targetRpm - w.rpm) * Math.min(1, dt * 4);

      // Convert RPM to visual angular velocity (rad/s)
      const radPerSec = (w.rpm / 60) * 0.15;
      w.angle = (w.angle + radPerSec * dt) % (Math.PI * 2);
    }

    this.beltOffset = (this.beltOffset + (baseRpm / 60) * dt * 0.8) % 24;
  }

  render(ctx) {
    const primary = this.wheels[0];

    // Draw drive belts connecting primary to secondary flywheels
    for (let i = 1; i < this.wheels.length; i++) {
      const target = this.wheels[i];
      ctx.save();
      ctx.strokeStyle = "#3a4256";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(primary.x, primary.y - primary.r * 0.65);
      ctx.lineTo(target.x, target.y - target.r * 0.65);
      ctx.moveTo(primary.x, primary.y + primary.r * 0.65);
      ctx.lineTo(target.x, target.y + target.r * 0.65);
      ctx.stroke();

      // Animated belt motion dashes
      ctx.strokeStyle = "rgba(255, 140, 60, 0.35)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 16]);
      ctx.lineDashOffset = -this.beltOffset;
      ctx.beginPath();
      ctx.moveTo(primary.x, primary.y - primary.r * 0.65);
      ctx.lineTo(target.x, target.y - target.r * 0.65);
      ctx.stroke();
      ctx.restore();
    }

    // Draw each flywheel
    for (const w of this.wheels) {
      ctx.save();
      ctx.translate(w.x, w.y);

      // Rotating spokes & rim
      ctx.save();
      ctx.rotate(w.angle);

      ctx.strokeStyle = "#4b556b";
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(0, 0, w.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = "#697694";
      ctx.lineWidth = 4;
      for (let s = 0; s < 6; s++) {
        const a = (s * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * w.r, Math.sin(a) * w.r);
        ctx.stroke();
      }

      // Glowing ember hub
      ctx.fillStyle = this.tachometer.isRedline() ? "#ef4444" : "#ff6b2b";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Individual RPM readout
      ctx.fillStyle = "#cbd5e1";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "600 11px monospace";
      ctx.fillText(`${w.label}: ${Math.round(w.rpm)} RPM`, 0, w.r + 10);

      // Secondary mini-tachometer dial in Level 3 for non-primary wheels
      if (this.levelNum >= 3 && w.id !== "primary") {
        const dialX = w.r + 22;
        const dialY = -10;
        const dialR = 14;
        const ratio = Math.min(1, w.rpm / this.tachometer.maxRpm);
        const needleA = Math.PI * 0.75 + Math.PI * 1.5 * ratio;
        ctx.fillStyle = "rgba(14, 17, 24, 0.9)";
        ctx.beginPath();
        ctx.arc(dialX, dialY, dialR, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = w.rpm >= this.tachometer.redlineRpm ? "#ef4444" : "#4d5b78";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.strokeStyle = "#ff6b2b";
        ctx.beginPath();
        ctx.moveTo(dialX, dialY);
        ctx.lineTo(dialX + Math.cos(needleA) * (dialR - 3), dialY + Math.sin(needleA) * (dialR - 3));
        ctx.stroke();
      }

      ctx.restore();
    }
  }
}
