/**
 * G1024 - Ember Tachometer
 * Phase 2: Blacksmith Environment Design
 * Renders stone walls, furnaces, charcoal beds, metal platforms,
 * animated fire, floating glowing embers, and atmospheric lighting.
 */

class BlacksmithEnvironment {
  constructor(width, height) {
    this.width = width;
    this.height = height;
    this.time = 0;

    // Define metal platforms (x, y, width, height)
    this.platforms = [
      { x: 60, y: 540, w: 320, h: 22 },
      { x: 460, y: 460, w: 360, h: 22 },
      { x: 900, y: 540, w: 320, h: 22 },
      { x: 220, y: 340, w: 220, h: 18 },
      { x: 840, y: 340, w: 220, h: 18 },
    ];

    // Define furnaces (x, y, width, height, hearthWidth, hearthHeight)
    this.furnaces = [
      { x: 130, y: 370, w: 180, h: 170, hearthW: 96, hearthH: 76 },
      { x: 970, y: 370, w: 180, h: 170, hearthW: 96, hearthH: 76 },
    ];

    // Define charcoal beds near the furnaces and center forge
    this.charcoalBeds = [
      { x: 155, y: 528, w: 130, h: 16 },
      { x: 540, y: 448, w: 200, h: 18 },
      { x: 995, y: 528, w: 130, h: 16 },
    ];

    // Pre-generate stone brick pattern for performance
    this.bricks = this._generateBricks();

    // Floating ember particles
    this.embers = [];
    for (let i = 0; i < 65; i++) {
      this.embers.push(this._createEmber(true));
    }
  }

  _generateBricks() {
    const bricks = [];
    const brickH = 36;
    const brickW = 80;
    for (let row = 0; row * brickH < this.height; row++) {
      const offset = (row % 2) * (brickW / 2);
      for (let col = -1; col * brickW < this.width + brickW; col++) {
        const shade = 18 + Math.floor(Math.random() * 14);
        bricks.push({
          x: col * brickW + offset,
          y: row * brickH,
          w: brickW - 3,
          h: brickH - 3,
          color: `rgb(${shade}, ${shade + 2}, ${shade + 8})`,
        });
      }
    }
    return bricks;
  }

  _createEmber(randomY = false) {
    // Spawn embers from one of the furnaces or center charcoal bed
    const sources = [
      { x: 220, y: 520, spread: 70 },
      { x: 640, y: 448, spread: 140 },
      { x: 1060, y: 520, spread: 70 },
    ];
    const src = sources[Math.floor(Math.random() * sources.length)];
    return {
      x: src.x + (Math.random() - 0.5) * src.spread,
      y: randomY ? Math.random() * this.height : src.y - Math.random() * 15,
      vy: 25 + Math.random() * 55,
      vx: (Math.random() - 0.5) * 18,
      size: 1.5 + Math.random() * 2.8,
      alpha: 0.4 + Math.random() * 0.6,
      life: Math.random() * 4,
      maxLife: 3 + Math.random() * 4,
      phase: Math.random() * Math.PI * 2,
    };
  }

  update(dt) {
    this.time += dt;

    for (let i = 0; i < this.embers.length; i++) {
      const e = this.embers[i];
      e.life += dt;
      e.y -= e.vy * dt;
      e.x += (e.vx + Math.sin(this.time * 2.5 + e.phase) * 14) * dt;

      if (e.life >= e.maxLife || e.y < -10) {
        this.embers[i] = this._createEmber(false);
      }
    }
  }

  render(ctx) {
    this._drawStoneWalls(ctx);
    this._drawFurnaces(ctx);
    this._drawCharcoalBeds(ctx);
    this._drawMetalPlatforms(ctx);
    this._drawEmbers(ctx);
    this._drawAtmosphericLighting(ctx);
  }

  _drawStoneWalls(ctx) {
    ctx.fillStyle = "#0e1118";
    ctx.fillRect(0, 0, this.width, this.height);

    for (const b of this.bricks) {
      ctx.fillStyle = b.color;
      ctx.fillRect(b.x, b.y, b.w, b.h);
    }

    // Subtle stone floor at bottom
    const floorGrad = ctx.createLinearGradient(0, this.height - 90, 0, this.height);
    floorGrad.addColorStop(0, "#141822");
    floorGrad.addColorStop(1, "#090b10");
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, this.height - 90, this.width, 90);

    ctx.fillStyle = "rgba(255, 110, 40, 0.12)";
    ctx.fillRect(0, this.height - 90, this.width, 2);
  }

  _drawFurnaces(ctx) {
    for (const f of this.furnaces) {
      const cx = f.x + f.w / 2;

      // Chimney hood
      ctx.fillStyle = "#1c202b";
      ctx.beginPath();
      ctx.moveTo(cx - 38, 0);
      ctx.lineTo(cx + 38, 0);
      ctx.lineTo(cx + 62, f.y);
      ctx.lineTo(cx - 62, f.y);
      ctx.closePath();
      ctx.fill();

      // Main stone/iron furnace body
      ctx.fillStyle = "#222734";
      ctx.fillRect(f.x, f.y, f.w, f.h);
      ctx.strokeStyle = "#353c4f";
      ctx.lineWidth = 3;
      ctx.strokeRect(f.x, f.y, f.w, f.h);

      // Hearth opening
      const hx = cx - f.hearthW / 2;
      const hy = f.y + f.h - f.hearthH - 12;

      ctx.fillStyle = "#120806";
      ctx.beginPath();
      ctx.roundRect(hx, hy, f.hearthW, f.hearthH, [f.hearthW / 2, f.hearthW / 2, 4, 4]);
      ctx.fill();

      // Animated fire inside hearth
      this._drawFire(ctx, cx, hy + f.hearthH - 4, f.hearthW * 0.78, f.hearthH * 0.78);

      // Iron grate bars
      ctx.strokeStyle = "#1a1d26";
      ctx.lineWidth = 4;
      for (let gx = hx + 16; gx < hx + f.hearthW - 8; gx += 18) {
        ctx.beginPath();
        ctx.moveTo(gx, hy + 18);
        ctx.lineTo(gx, hy + f.hearthH);
        ctx.stroke();
      }
    }
  }

  _drawFire(ctx, cx, baseY, maxW, maxH) {
    const flicker1 = Math.sin(this.time * 11 + cx) * 6;
    const flicker2 = Math.cos(this.time * 15 + cx) * 4;

    // Outer crimson/orange flame
    ctx.fillStyle = "rgba(255, 72, 20, 0.85)";
    ctx.beginPath();
    ctx.moveTo(cx - maxW / 2, baseY);
    ctx.quadraticCurveTo(cx - maxW * 0.35, baseY - maxH * 0.6, cx + flicker1, baseY - maxH - flicker2);
    ctx.quadraticCurveTo(cx + maxW * 0.35, baseY - maxH * 0.6, cx + maxW / 2, baseY);
    ctx.closePath();
    ctx.fill();

    // Mid amber flame
    ctx.fillStyle = "rgba(255, 155, 35, 0.9)";
    ctx.beginPath();
    ctx.moveTo(cx - maxW * 0.32, baseY);
    ctx.quadraticCurveTo(cx - maxW * 0.18, baseY - maxH * 0.45, cx - flicker2, baseY - maxH * 0.78 + flicker1 * 0.5);
    ctx.quadraticCurveTo(cx + maxW * 0.18, baseY - maxH * 0.45, cx + maxW * 0.32, baseY);
    ctx.closePath();
    ctx.fill();

    // Inner bright core
    ctx.fillStyle = "rgba(255, 235, 150, 0.95)";
    ctx.beginPath();
    ctx.moveTo(cx - maxW * 0.16, baseY);
    ctx.quadraticCurveTo(cx, baseY - maxH * 0.5, cx + maxW * 0.16, baseY);
    ctx.closePath();
    ctx.fill();
  }

  _drawCharcoalBeds(ctx) {
    const pulse = 0.65 + 0.35 * Math.sin(this.time * 4.5);

    for (const bed of this.charcoalBeds) {
      // Glowing ember base under charcoal
      ctx.fillStyle = `rgba(255, 75, 15, ${0.45 * pulse})`;
      ctx.fillRect(bed.x + 6, bed.y + 4, bed.w - 12, bed.h - 2);

      // Charcoal chunks
      const chunks = Math.floor(bed.w / 14);
      for (let i = 0; i < chunks; i++) {
        const cx = bed.x + 6 + i * 14;
        const cy = bed.y + ((i % 3) * 3);
        ctx.fillStyle = i % 2 === 0 ? "#1b1d24" : "#252833";
        ctx.beginPath();
        ctx.arc(cx, cy + 6, 7, 0, Math.PI * 2);
        ctx.fill();

        // Occasional glowing fissure
        if (i % 3 === 0) {
          ctx.fillStyle = `rgba(255, 110, 25, ${0.75 * pulse})`;
          ctx.beginPath();
          ctx.arc(cx + 2, cy + 8, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  _drawMetalPlatforms(ctx) {
    for (const p of this.platforms) {
      // Platform body
      const grad = ctx.createLinearGradient(p.x, p.y, p.x, p.y + p.h);
      grad.addColorStop(0, "#465066");
      grad.addColorStop(0.25, "#2d3444");
      grad.addColorStop(1, "#1a1f29");
      ctx.fillStyle = grad;
      ctx.fillRect(p.x, p.y, p.w, p.h);

      // Top metallic highlight
      ctx.fillStyle = "rgba(255, 190, 130, 0.25)";
      ctx.fillRect(p.x, p.y, p.w, 2);

      // Border
      ctx.strokeStyle = "#12151c";
      ctx.lineWidth = 2;
      ctx.strokeRect(p.x, p.y, p.w, p.h);

      // Rivets
      ctx.fillStyle = "#5c6782";
      for (let rx = p.x + 14; rx < p.x + p.w - 10; rx += 28) {
        ctx.beginPath();
        ctx.arc(rx, p.y + p.h / 2, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  _drawEmbers(ctx) {
    for (const e of this.embers) {
      const lifeRatio = 1 - e.life / e.maxLife;
      const alpha = Math.max(0, e.alpha * lifeRatio);

      ctx.fillStyle = `rgba(255, 140, 40, ${alpha})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();

      // Bright core
      ctx.fillStyle = `rgba(255, 230, 150, ${alpha * 0.9})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size * 0.45, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  _drawAtmosphericLighting(ctx) {
    const flicker = 0.92 + 0.08 * Math.sin(this.time * 9);

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    // Warm glow from each furnace
    for (const f of this.furnaces) {
      const cx = f.x + f.w / 2;
      const cy = f.y + f.h - 45;
      const radius = 260 * flicker;
      const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius);
      glow.addColorStop(0, "rgba(255, 110, 30, 0.28)");
      glow.addColorStop(0.5, "rgba(255, 70, 15, 0.09)");
      glow.addColorStop(1, "rgba(255, 50, 0, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    }

    // Center charcoal glow
    const centerGlow = ctx.createRadialGradient(640, 450, 10, 640, 450, 220 * flicker);
    centerGlow.addColorStop(0, "rgba(255, 95, 25, 0.18)");
    centerGlow.addColorStop(1, "rgba(255, 60, 0, 0)");
    ctx.fillStyle = centerGlow;
    ctx.fillRect(420, 230, 440, 440);

    ctx.restore();

    // Subtle dark vignette around screen edges
    const vignette = ctx.createRadialGradient(
      this.width / 2,
      this.height / 2,
      this.height * 0.35,
      this.width / 2,
      this.height / 2,
      this.width * 0.72
    );
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(5, 6, 10, 0.62)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, this.width, this.height);
  }
}
