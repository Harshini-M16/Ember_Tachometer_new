/**
 * G1024 - Ember Tachometer
 * Phase 23: Sound and Visual Enhancement
 * Web Audio API synthesizer for furnace ambience, switch clanks,
 * charcoal draft whooshes, and redline/overload warnings.
 */

class SoundSystem {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.initialized = false;

    const unlock = () => {
      this._init();
      window.removeEventListener("keydown", unlock);
      window.removeEventListener("mousedown", unlock);
    };
    window.addEventListener("keydown", unlock);
    window.addEventListener("mousedown", unlock);

    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        this.muted = !this.muted;
      }
    });
  }

  _init() {
    if (this.initialized) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.initialized = true;
    this._startFurnaceAmbience();
  }

  _startFurnaceAmbience() {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "triangle";
    osc.frequency.value = 58;
    gain.gain.value = 0.025;
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
  }

  playSwitch(active = true) {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "square";
    osc.frequency.setValueAtTime(active ? 320 : 220, now);
    osc.frequency.exponentialRampToValueAtTime(active ? 520 : 140, now + 0.07);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  playDraft() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.28);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playWarning() {
    if (this.muted || !this.ctx) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(740, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
  }
}
