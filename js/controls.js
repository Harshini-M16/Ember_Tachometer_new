/**
 * G1024 - Ember Tachometer
 * Phase 6: Keyboard and Mouse Controls
 * Handles mouse interaction for blacksmith switches and machinery
 * (hover detection, click toggling, and visual feedback).
 */

class InteractiveMachinery {
  constructor(canvas, config) {
    this.canvas = canvas;
    this.config = config;
    this.mouseX = -1;
    this.mouseY = -1;

    this.switches = [
      { id: "left_damper", label: "LEFT DAMPER", x: 315, y: 495, w: 30, h: 36, active: true },
      { id: "center_bellows", label: "BELLOWS LEVER", x: 625, y: 412, w: 30, h: 36, active: false },
      { id: "right_damper", label: "RIGHT DAMPER", x: 935, y: 495, w: 30, h: 36, active: true },
      { id: "loft_valve", label: "EXHAUST VALVE", x: 625, y: 176, w: 30, h: 36, active: false },
    ];

    this._bindMouse();
  }

  _toLogicalCoords(clientX, clientY) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * this.config.width,
      y: ((clientY - rect.top) / rect.height) * this.config.height,
    };
  }

  _bindMouse() {
    this.canvas.addEventListener("mousemove", (e) => {
      const pos = this._toLogicalCoords(e.clientX, e.clientY);
      this.mouseX = pos.x;
      this.mouseY = pos.y;

      const hovered = this._getHoveredSwitch();
      this.canvas.style.cursor = hovered ? "pointer" : "default";
    });

    this.canvas.addEventListener("mouseleave", () => {
      this.mouseX = -1;
      this.mouseY = -1;
      this.canvas.style.cursor = "default";
    });

    this.canvas.addEventListener("mousedown", (e) => {
      const pos = this._toLogicalCoords(e.clientX, e.clientY);
      this.mouseX = pos.x;
      this.mouseY = pos.y;

      const target = this._getHoveredSwitch();
      if (target) {
        target.active = !target.active;
      }
    });
  }

  _getHoveredSwitch() {
    for (const sw of this.switches) {
      if (
        this.mouseX >= sw.x &&
        this.mouseX <= sw.x + sw.w &&
        this.mouseY >= sw.y &&
        this.mouseY <= sw.y + sw.h
      ) {
        return sw;
      }
    }
    return null;
  }

  render(ctx) {
    const hovered = this._getHoveredSwitch();

    for (const sw of this.switches) {
      const isHovered = hovered === sw;

      // Switch housing
      ctx.fillStyle = "#242a38";
      ctx.fillRect(sw.x, sw.y, sw.w, sw.h);
      ctx.strokeStyle = isHovered ? "#ffb366" : "#4a556e";
      ctx.lineWidth = isHovered ? 2.5 : 1.5;
      ctx.strokeRect(sw.x, sw.y, sw.w, sw.h);

      // Lever arm
      const cx = sw.x + sw.w / 2;
      const cy = sw.y + sw.h / 2;
      const angle = sw.active ? -0.55 : 0.55;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.strokeStyle = "#8f9bb3";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(0, -14);
      ctx.stroke();

      // Lever knob
      ctx.fillStyle = sw.active ? "#ff6b2b" : "#5c6782";
      ctx.beginPath();
      ctx.arc(0, -14, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Status LED
      ctx.fillStyle = sw.active ? "#4ade80" : "#ef4444";
      ctx.beginPath();
      ctx.arc(cx, sw.y + sw.h - 6, 3, 0, Math.PI * 2);
      ctx.fill();

      // Hover tooltip
      if (isHovered) {
        ctx.fillStyle = "rgba(10, 12, 18, 0.85)";
        ctx.fillRect(cx - 60, sw.y - 26, 120, 20);
        ctx.fillStyle = "#f4f1ea";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.font = "11px monospace";
        ctx.fillText(`${sw.label}: ${sw.active ? "ON" : "OFF"}`, cx, sw.y - 16);
      }
    }
  }
}
