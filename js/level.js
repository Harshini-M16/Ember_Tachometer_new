/**
 * G1024 - Ember Tachometer
 * Phase 3: Platform and Room Design
 * Defines blacksmith bellow room layout: platforms, ledges, ladders,
 * pathways, room boundaries, and safe movement areas.
 */

class BellowRoomLevel {
  constructor(width, height) {
    this.width = width;
    this.height = height;

    // Room boundaries (playable interior)
    this.boundaries = {
      left: 32,
      right: width - 32,
      top: 32,
      floorY: height - 90, // 630
    };

    // Platforms & ledges: { x, y, w, h, type: "platform" | "ledge" | "floor" }
    this.platforms = [
      // Main forge floor
      { x: 32, y: 630, w: width - 64, h: 90, type: "floor" },
      // Lower bellow platforms
      { x: 60, y: 540, w: 320, h: 22, type: "platform" },
      { x: 900, y: 540, w: 320, h: 22, type: "platform" },
      // Center forge bridge
      { x: 460, y: 460, w: 360, h: 22, type: "platform" },
      // Upper catwalk ledges
      { x: 200, y: 340, w: 240, h: 18, type: "ledge" },
      { x: 840, y: 340, w: 240, h: 18, type: "ledge" },
      // Top bellow-loft pathway
      { x: 440, y: 220, w: 400, h: 18, type: "ledge" },
    ];

    // Ladders connecting levels: { x, topY, bottomY, w }
    this.ladders = [
      { x: 95, topY: 540, bottomY: 630, w: 34 },
      { x: 340, topY: 340, bottomY: 540, w: 34 },
      { x: 1150, topY: 540, bottomY: 630, w: 34 },
      { x: 905, topY: 340, bottomY: 540, w: 34 },
      { x: 455, topY: 220, bottomY: 340, w: 34 },
      { x: 790, topY: 220, bottomY: 340, w: 34 },
    ];

    // Safe movement zones (walkable spans away from open furnace mouths)
    this.safeZones = [
      { x: 32, y: 630, w: width - 64, label: "MAIN FLOOR PATHWAY" },
      { x: 460, y: 460, w: 360, label: "CENTER BRIDGE" },
      { x: 440, y: 220, w: 400, label: "BELLOW LOFT" },
    ];

    // Solid obstacles: { x, y, w, h, kind: "anvil" | "barrel" | "crate" }
    this.obstacles = [
      { x: 410, y: 590, w: 54, h: 40, kind: "anvil" },
      { x: 810, y: 582, w: 42, h: 48, kind: "barrel" },
      { x: 250, y: 504, w: 40, h: 36, kind: "crate" },
      { x: 960, y: 504, w: 40, h: 36, kind: "crate" },
    ];
  }

  getPlatforms() {
    return this.platforms;
  }

  getLadders() {
    return this.ladders;
  }

  getObstacles() {
    return this.obstacles;
  }

  getBoundaries() {
    return this.boundaries;
  }

  /**
   * Clamp an entity { x, y, w, h } within the room's safe boundaries.
   */
  clampToSafeArea(entity) {
    if (entity.x < this.boundaries.left) {
      entity.x = this.boundaries.left;
    }
    if (entity.x + entity.w > this.boundaries.right) {
      entity.x = this.boundaries.right - entity.w;
    }
    if (entity.y < this.boundaries.top) {
      entity.y = this.boundaries.top;
    }
    if (entity.y + entity.h > this.boundaries.floorY) {
      entity.y = this.boundaries.floorY - entity.h;
    }
  }

  render(ctx) {
    this._drawRoomBoundaries(ctx);
    this._drawLadders(ctx);
    this._drawPlatformsAndLedges(ctx);
    this._drawObstacles(ctx);
    this._drawPathwayMarkers(ctx);
  }

  _drawRoomBoundaries(ctx) {
    const { left, right, top } = this.boundaries;

    // Left & right stone boundary pillars
    ctx.fillStyle = "#181c26";
    ctx.fillRect(0, 0, left, this.height);
    ctx.fillRect(right, 0, this.width - right, this.height);

    // Top ceiling beam
    ctx.fillRect(0, 0, this.width, top);

    // Inner boundary trim
    ctx.strokeStyle = "#363e52";
    ctx.lineWidth = 2;
    ctx.strokeRect(left, top, right - left, this.height - top);
  }

  _drawLadders(ctx) {
    for (const lad of this.ladders) {
      const leftRail = lad.x;
      const rightRail = lad.x + lad.w;

      // Side rails
      ctx.strokeStyle = "#6c7894";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(leftRail, lad.topY);
      ctx.lineTo(leftRail, lad.bottomY);
      ctx.moveTo(rightRail, lad.topY);
      ctx.lineTo(rightRail, lad.bottomY);
      ctx.stroke();

      // Rungs
      ctx.strokeStyle = "#4d566e";
      ctx.lineWidth = 3;
      for (let ry = lad.topY + 14; ry < lad.bottomY - 6; ry += 18) {
        ctx.beginPath();
        ctx.moveTo(leftRail, ry);
        ctx.lineTo(rightRail, ry);
        ctx.stroke();
      }
    }
  }

  _drawPlatformsAndLedges(ctx) {
    for (const p of this.platforms) {
      if (p.type === "floor") continue;

      // Platform/ledge body
      const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      grad.addColorStop(0, p.type === "ledge" ? "#505b73" : "#465066");
      grad.addColorStop(0.3, "#2d3444");
      grad.addColorStop(1, "#1a1f29");
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top edge highlight
      ctx.fillStyle = "rgba(255, 190, 130, 0.28)";
      ctx.fillRect(p.x, p.y, p.w, 2);

      // Safety edge posts at ends of ledges
      if (p.type === "ledge") {
        ctx.fillStyle = "#5c6782";
        ctx.fillRect(p.x + 2, p.y - 10, 4, 10);
        ctx.fillRect(p.x + p.w - 6, p.y - 10, 4, 10);
      }

      // Border
      ctx.strokeStyle = "#12151c";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);
    }
  }

  _drawObstacles(ctx) {
    for (const ob of this.obstacles) {
      if (ob.kind === "anvil") {
        // Cast-iron anvil
        ctx.fillStyle = "#313848";
        ctx.fillRect(ob.x + 8, ob.y + 18, ob.w - 16, ob.h - 18);
        ctx.fillStyle = "#485268";
        ctx.fillRect(ob.x, ob.y + 6, ob.w, 14);
        ctx.fillStyle = "#626f8c";
        ctx.fillRect(ob.x + 4, ob.y + 6, ob.w - 8, 3);
      } else if (ob.kind === "barrel") {
        // Quenching barrel
        ctx.fillStyle = "#4a2e1b";
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.fillStyle = "#2b3242";
        ctx.fillRect(ob.x, ob.y + 8, ob.w, 5);
        ctx.fillRect(ob.x, ob.y + ob.h - 13, ob.w, 5);
      } else {
        // Iron-bound crate
        ctx.fillStyle = "#2e3545";
        ctx.fillRect(ob.x, ob.y, ob.w, ob.h);
        ctx.strokeStyle = "#4d5770";
        ctx.lineWidth = 2;
        ctx.strokeRect(ob.x, ob.y, ob.w, ob.h);
      }
    }
  }

  _drawPathwayMarkers(ctx) {
    // Subtle safe-movement indicator strips along the main floor
    ctx.fillStyle = "rgba(92, 184, 138, 0.22)";
    ctx.fillRect(this.boundaries.left + 8, this.boundaries.floorY - 3, this.boundaries.right - this.boundaries.left - 16, 3);
  }
}
