/**
 * G1024 - Ember Tachometer
 * Phase 12: Rotating Mirror Panel Mechanics
 * Mirror panels rotate exactly 45 degrees whenever their connected
 * switches are toggled, with smooth rotation animations.
 */

class MirrorPanelSystem {
  constructor() {
    this.stepRad = Math.PI / 4; // Exactly 45 degrees

    this.panels = [
      { id: "mirror_left", switchId: "left_damper", x: 220, y: 170, w: 72, h: 14, angle: 0, targetAngle: 0, steps: 0 },
      { id: "mirror_center", switchId: "center_bellows", x: 640, y: 115, w: 80, h: 14, angle: 0, targetAngle: 0, steps: 0 },
      { id: "mirror_right", switchId: "right_damper", x: 1060, y: 170, w: 72, h: 14, angle: 0, targetAngle: 0, steps: 0 },
      { id: "mirror_upper", switchId: "upper_bellows", x: 410, y: 145, w: 68, h: 14, angle: 0, targetAngle: 0, steps: 0 },
    ];
  }

  onSwitchToggled(switchId) {
    for (const p of this.panels) {
      if (p.switchId === switchId) {
        p.steps += 1;
        p.targetAngle = p.steps * this.stepRad;
      }
    }
  }

  update(dt) {
    for (const p of this.panels) {
      const diff = p.targetAngle - p.angle;
      if (Math.abs(diff) > 0.001) {
        p.angle += diff * Math.min(1, dt * 8);
      } else {
        p.angle = p.targetAngle;
      }
    }
  }

  render(ctx) {
    for (const p of this.panels) {
      ctx.save();
      ctx.translate(p.x, p.y);

      // Wall mount bracket
      ctx.fillStyle = "#2b3242";
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.fill();

      // Rotating mirror panel
      ctx.save();
      ctx.rotate(p.angle);

      // Iron backing
      ctx.fillStyle = "#3a4357";
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);

      // Reflective mirror surface
      const grad = ctx.createLinearGradient(-p.w / 2, 0, p.w / 2, 0);
      grad.addColorStop(0, "#7dd3fc");
      grad.addColorStop(0.5, "#e0f2fe");
      grad.addColorStop(1, "#38bdf8");
      ctx.fillStyle = grad;
      ctx.fillRect(-p.w / 2 + 4, -p.h / 2 + 2, p.w - 8, p.h - 4);

      // Center pivot pin
      ctx.fillStyle = "#ff6b2b";
      ctx.beginPath();
      ctx.arc(0, 0, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();

      // Angle readout
      const deg = (p.steps * 45) % 360;
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = "10px monospace";
      ctx.fillText(`${deg}°`, 0, 18);

      ctx.restore();
    }
  }
}
