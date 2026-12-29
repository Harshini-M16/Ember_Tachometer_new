/**
 * G1024 - Ember Tachometer
 * Phase 4: Game Loop and Rendering System
 * Provides GameEngine (requestAnimationFrame loop, dt, pause/visibility)
 * and AnimationSystem (time-based animations & smooth interpolation).
 */

class AnimationSystem {
  constructor() {
    this.time = 0;
    this.animations = [];
  }

  /**
   * Register an animated object with { update(dt, time), render(ctx) }.
   */
  add(anim) {
    this.animations.push(anim);
    return anim;
  }

  update(dt) {
    this.time += dt;
    for (const anim of this.animations) {
      if (anim.update) {
        anim.update(dt, this.time);
      }
    }
  }

  render(ctx) {
    for (const anim of this.animations) {
      if (anim.render) {
        anim.render(ctx);
      }
    }
  }
}

class GameEngine {
  constructor(canvas, ctx, config) {
    this.canvas = canvas;
    this.ctx = ctx;
    this.config = config;

    this.updatables = [];
    this.renderables = [];

    this.running = false;
    this.paused = false;
    this.lastTimestamp = 0;
    this.fps = 0;
    this.frameCount = 0;
    this.fpsTimer = 0;
    this.rafId = null;

    this._bindEvents();
  }

  _bindEvents() {
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        this.lastTimestamp = 0;
      }
    });
  }

  registerSystem(system) {
    if (typeof system.update === "function") {
      this.updatables.push(system);
    }
    if (typeof system.render === "function") {
      this.renderables.push(system);
    }
  }

  togglePause() {
    this.paused = !this.paused;
    if (!this.paused) {
      this.lastTimestamp = 0;
    }
  }

  start() {
    if (this.running) return;
    this.running = true;
    this.lastTimestamp = 0;
    this.rafId = requestAnimationFrame((ts) => this._loop(ts));
  }

  stop() {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _loop(timestamp) {
    if (!this.running) return;

    if (!this.lastTimestamp) {
      this.lastTimestamp = timestamp;
    }

    const rawDt = (timestamp - this.lastTimestamp) / 1000;
    const dt = Math.min(Math.max(rawDt, 0), 0.1);
    this.lastTimestamp = timestamp;

    this._updateFps(dt);

    if (!this.paused) {
      this.update(dt);
    }
    this.render();

    this.rafId = requestAnimationFrame((ts) => this._loop(ts));
  }

  _updateFps(dt) {
    this.frameCount += 1;
    this.fpsTimer += dt;
    if (this.fpsTimer >= 0.5) {
      this.fps = Math.round(this.frameCount / this.fpsTimer);
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
  }

  update(dt) {
    for (const sys of this.updatables) {
      sys.update(dt);
    }
  }

  render() {
    const { width, height } = this.config;
    this.ctx.clearRect(0, 0, width, height);

    for (const sys of this.renderables) {
      sys.render(this.ctx);
    }

    if (this.paused) {
      this.ctx.fillStyle = "rgba(9, 11, 16, 0.55)";
      this.ctx.fillRect(0, 0, width, height);
      this.ctx.fillStyle = "#f4f1ea";
      this.ctx.textAlign = "center";
      this.ctx.textBaseline = "middle";
      this.ctx.font = "700 32px system-ui, sans-serif";
      this.ctx.fillText("PAUSED", width / 2, height / 2);
    }
  }
}
