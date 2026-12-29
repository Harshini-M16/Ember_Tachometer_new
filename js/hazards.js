/**
 * G1024 - Ember Tachometer
 * Phase 13: Charcoal Draft Hazard System
 * Moving charcoal drafts with warning animations, hazard detection,
 * and player damage + invulnerability feedback.
 */

class CharcoalDraftSystem {
  constructor(player, config) {
    this.player = player;
    this.config = config;
    this.enabled = false; // Disabled in Level 1 (Training Room)
    this.time = 0;

    // Player health state
    this.maxHp = 100;
    this.hp = 100;
    this.iFrames = 0;
    this.damageFlash = 0;

    // Draft lanes: { y, h, dir: 1 | -1, phase: "cooldown"|"warning"|"active", timer, x, w, speed }
    this.drafts = [
      { y: 586, h: 38, dir: 1, phase: "cooldown", timer: 1.5, x: 32, w: 150, speed: 480 },
      { y: 420, h: 36, dir: -1, phase: "cooldown", timer: 3.5, x: config.width - 182, w: 140, speed: 440 },
      { y: 300, h: 34, dir: 1, phase: "cooldown", timer: 2.5, x: 32, w: 145, speed: 520, minLevel: 4 },
    ];
  }

  resetHealth() {
    this.hp = this.maxHp;
    this.iFrames = 0;
    this.damageFlash = 0;
  }

  setLevel(levelNum) {
    this.levelNum = levelNum;
    this.enabled = levelNum >= 2;
    const speedMult = levelNum >= 5 ? 1.75 : levelNum >= 4 ? 1.5 : levelNum >= 3 ? 1.35 : 1.0;
    this.drafts[0].speed = 480 * speedMult;
    this.drafts[1].speed = 440 * speedMult;
    this.drafts[2].speed = 520 * speedMult;
  }

  update(dt) {
    this.time += dt;
    if (!this.enabled) return;
    if (this.iFrames > 0) this.iFrames = Math.max(0, this.iFrames - dt);
    if (this.damageFlash > 0) this.damageFlash = Math.max(0, this.damageFlash - dt * 2.5);

    for (const d of this.drafts) {
      if (d.minLevel && (this.levelNum || 1) < d.minLevel) continue;
      d.timer -= dt;

      if (d.phase === "cooldown" && d.timer <= 0) {
        d.phase = "warning";
        d.timer = 1.4;
        d.x = d.dir === 1 ? 32 : this.config.width - 32 - d.w;
      } else if (d.phase === "warning" && d.timer <= 0) {
        d.phase = "active";
        d.timer = 2.4;
      } else if (d.phase === "active") {
        d.x += d.dir * d.speed * dt;

        // Check player collision
        if (this.iFrames <= 0 && this._overlapsPlayer(d)) {
          this.hp = Math.max(0, this.hp - 20);
          this.iFrames = 1.0;
          this.damageFlash = 1.0;
          this.player.vy = -220;
        }

        if (d.timer <= 0 || d.x < -d.w || d.x > this.config.width + d.w) {
          d.phase = "cooldown";
          d.timer = 2.2 + Math.random() * 1.5;
        }
      }
    }
  }

  _overlapsPlayer(d) {
    const p = this.player;
    return p.x < d.x + d.w && p.x + p.w > d.x && p.y < d.y + d.h && p.y + p.h > d.y;
  }

  render(ctx) {
    if (this.enabled) {
      for (const d of this.drafts) {
      if (d.phase === "warning") {
        const pulse = 0.25 + 0.35 * Math.abs(Math.sin(this.time * 12));
        ctx.fillStyle = `rgba(239, 68, 68, ${pulse})`;
        ctx.fillRect(32, d.y, this.config.width - 64, d.h);

        ctx.fillStyle = "#fca5a5";
        ctx.font = "700 12px monospace";
        ctx.textAlign = d.dir === 1 ? "left" : "right";
        ctx.textBaseline = "middle";
        const labelX = d.dir === 1 ? 48 : this.config.width - 48;
        ctx.fillText("! CHARCOAL DRAFT INCOMING !", labelX, d.y + d.h / 2);
      } else if (d.phase === "active") {
        // Sweeping charcoal & ember gust
        const grad = ctx.createLinearGradient(d.x, d.y, d.x + d.w, d.y);
        grad.addColorStop(0, "rgba(255, 80, 20, 0.15)");
        grad.addColorStop(0.5, "rgba(255, 110, 30, 0.78)");
        grad.addColorStop(1, "rgba(255, 80, 20, 0.15)");
        ctx.fillStyle = grad;
        ctx.fillRect(d.x, d.y, d.w, d.h);

        // Hot ember streaks inside draft
        ctx.fillStyle = "#fde047";
        for (let i = 0; i < 6; i++) {
          const sx = d.x + ((i * 27 + this.time * 220) % d.w);
          const sy = d.y + 6 + ((i * 11) % (d.h - 12));
          ctx.fillRect(sx, sy, 10, 2);
        }
      }
    }
    }

    // Damage screen flash
    if (this.damageFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${this.damageFlash * 0.25})`;
      ctx.fillRect(0, 0, this.config.width, this.config.height);
    }

    // Player Health Bar (top-left HUD)
    const barX = 18;
    const barY = 40;
    const barW = 180;
    const barH = 14;
    ctx.fillStyle = "rgba(14, 17, 24, 0.85)";
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = this.hp > 30 ? "#4ade80" : "#ef4444";
    ctx.fillRect(barX + 2, barY + 2, (barW - 4) * (this.hp / this.maxHp), barH - 4);
    ctx.strokeStyle = "#4a556e";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(barX, barY, barW, barH);

    ctx.fillStyle = "#f4f1ea";
    ctx.font = "700 11px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(`HP: ${this.hp}/${this.maxHp}`, barX + barW + 10, barY + barH / 2);
  }
}
