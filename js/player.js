/**
 * G1024 - Ember Tachometer
 * Phase 5: Player Character Development
 * Canvas-drawn blacksmith character with walking, jumping,
 * ladder climbing, platform collision, and procedural animations.
 */

class Player {
  constructor(level) {
    this.level = level;
    this.w = 28;
    this.h = 46;
    this.x = 626;
    this.y = level.getBoundaries().floorY - this.h;

    this.vx = 0;
    this.vy = 0;
    this.speed = 260;
    this.jumpForce = 560;
    this.gravity = 1400;
    this.climbSpeed = 180;

    this.facing = 1; // 1 = right, -1 = left
    this.grounded = false;
    this.onLadder = false;
    this.state = "idle"; // idle | walk | jump | climb
    this.animTime = 0;

    this.keys = {
      left: false,
      right: false,
      up: false,
      down: false,
      jump: false,
    };

    this._bindInput();
  }

  _bindInput() {
    window.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") this.keys.left = true;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") this.keys.right = true;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") this.keys.up = true;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") this.keys.down = true;
      if (e.key === " ") {
        this.keys.jump = true;
        e.preventDefault();
      }
      if (e.key === "r" || e.key === "R") {
        this.reposition();
      }
    });

    window.addEventListener("keyup", (e) => {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") this.keys.left = false;
      if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") this.keys.right = false;
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") this.keys.up = false;
      if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") this.keys.down = false;
      if (e.key === " ") this.keys.jump = false;
    });
  }

  _aabbOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }

  reposition() {
    this.x = 626;
    this.y = this.level.getBoundaries().floorY - this.h;
    this.vx = 0;
    this.vy = 0;
    this.onLadder = false;
    this.grounded = true;
  }

  _findOverlappingLadder() {
    const cx = this.x + this.w / 2;
    const bottom = this.y + this.h;
    for (const lad of this.level.getLadders()) {
      if (cx >= lad.x && cx <= lad.x + lad.w && bottom >= lad.topY && this.y <= lad.bottomY) {
        return lad;
      }
    }
    return null;
  }

  update(dt) {
    this.animTime += dt;

    // Horizontal input
    let moveDir = 0;
    if (this.keys.left) moveDir -= 1;
    if (this.keys.right) moveDir += 1;

    if (moveDir !== 0) {
      this.facing = moveDir;
      this.vx = moveDir * this.speed;
    } else {
      this.vx *= Math.pow(0.001, dt);
      if (Math.abs(this.vx) < 5) this.vx = 0;
    }

    // Ladder check
    const ladder = this._findOverlappingLadder();
    if (ladder && (this.keys.up || this.keys.down)) {
      this.onLadder = true;
      this.grounded = false;
      this.x = ladder.x + ladder.w / 2 - this.w / 2;
      this.vx = 0;
    } else if (!ladder) {
      this.onLadder = false;
    }

    if (this.onLadder) {
      this.vy = 0;
      if (this.keys.up) this.vy = -this.climbSpeed;
      if (this.keys.down) this.vy = this.climbSpeed;
      this.y += this.vy * dt;

      if (this.keys.jump) {
        this.onLadder = false;
        this.vy = -this.jumpForce * 0.85;
      }
    } else {
      // Jump
      if ((this.keys.jump || this.keys.up) && this.grounded) {
        this.vy = -this.jumpForce;
        this.grounded = false;
      }

      // Gravity
      this.vy += this.gravity * dt;

      // Horizontal movement + solid obstacle collision
      this.x += this.vx * dt;
      for (const ob of this.level.getObstacles()) {
        if (this._aabbOverlap(this, ob)) {
          if (this.vx > 0) {
            this.x = ob.x - this.w;
          } else if (this.vx < 0) {
            this.x = ob.x + ob.w;
          }
          this.vx = 0;
        }
      }

      // Vertical movement + platform & obstacle collision
      const prevBottom = this.y + this.h;
      this.y += this.vy * dt;

      this.grounded = false;
      for (const ob of this.level.getObstacles()) {
        if (this._aabbOverlap(this, ob)) {
          if (this.vy > 0) {
            this.y = ob.y - this.h;
            this.vy = 0;
            this.grounded = true;
          } else if (this.vy < 0) {
            this.y = ob.y + ob.h;
            this.vy = 0;
          }
        }
      }

      if (this.vy >= 0) {
        const newBottom = this.y + this.h;
        for (const p of this.level.getPlatforms()) {
          const withinX = this.x + this.w > p.x + 4 && this.x < p.x + p.w - 4;
          if (withinX && prevBottom <= p.y + 6 && newBottom >= p.y) {
            this.y = p.y - this.h;
            this.vy = 0;
            this.grounded = true;
            break;
          }
        }
      }
    }

    // Keep within room boundaries
    this.level.clampToSafeArea(this);
    if (this.y + this.h >= this.level.getBoundaries().floorY) {
      this.grounded = true;
      this.vy = 0;
    }

    // Animation state
    if (this.onLadder) {
      this.state = "climb";
    } else if (!this.grounded) {
      this.state = "jump";
    } else if (Math.abs(this.vx) > 20) {
      this.state = "walk";
    } else {
      this.state = "idle";
    }
  }

  render(ctx) {
    const cx = this.x + this.w / 2;
    const cy = this.y + this.h / 2;

    const bob =
      this.state === "walk"
        ? Math.abs(Math.sin(this.animTime * 12)) * -3
        : this.state === "idle"
          ? Math.sin(this.animTime * 3) * 1.2
          : 0;

    const legSwing = this.state === "walk" ? Math.sin(this.animTime * 12) * 6 : 0;
    const armSwing =
      this.state === "walk"
        ? -Math.sin(this.animTime * 12) * 5
        : this.state === "climb"
          ? Math.sin(this.animTime * 10) * 5
          : 0;

    ctx.save();
    ctx.translate(cx, cy + bob);
    ctx.scale(this.facing, 1);

    // Shadow on ground when grounded
    if (this.grounded) {
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.beginPath();
      ctx.ellipse(0, this.h / 2 - bob, 14, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Legs / boots
    ctx.fillStyle = "#1b1f2a";
    if (this.state === "jump") {
      ctx.fillRect(-8, 10, 6, 10);
      ctx.fillRect(2, 8, 6, 10);
    } else {
      ctx.fillRect(-8 + legSwing * 0.5, 11, 6, 12);
      ctx.fillRect(2 - legSwing * 0.5, 11, 6, 12);
    }

    // Torso (dark tunic + leather blacksmith apron)
    ctx.fillStyle = "#2b3242";
    ctx.fillRect(-10, -7, 20, 20);
    ctx.fillStyle = "#7a4424"; // Leather apron
    ctx.fillRect(-8, -3, 16, 16);

    // Arm
    ctx.fillStyle = "#3a4357";
    ctx.fillRect(6, -5 + armSwing * 0.4, 5, 13);

    // Head
    ctx.fillStyle = "#e0b695";
    ctx.beginPath();
    ctx.roundRect(-8, -22, 16, 15, 4);
    ctx.fill();

    // Blacksmith visor / glowing ember goggles
    ctx.fillStyle = "#222734";
    ctx.fillRect(-8, -18, 16, 5);
    ctx.fillStyle = "#ff8533";
    ctx.fillRect(1, -17, 6, 3);

    ctx.restore();
  }
}
