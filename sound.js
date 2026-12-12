/**
 * Synthesized wooden chess sound effects via Web Audio API.
 * Zero external audio files required.
 */

class SoundFX {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  _ensureContext() {
    if (this.muted) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  _woodTap(freq = 240, duration = 0.06, gainPeak = 0.24, delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime + delay;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(Math.max(55, freq * 0.35), t + duration);

    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(gainPeak, t + 0.004);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.01);
  }

  playMove() {
    this._woodTap(260, 0.055, 0.22, 0);
  }

  playCapture() {
    this._woodTap(195, 0.075, 0.3, 0);
    this._woodTap(120, 0.06, 0.18, 0.02);
  }

  playCastle() {
    this._woodTap(250, 0.055, 0.22, 0);
    this._woodTap(310, 0.055, 0.22, 0.085);
  }

  playCheck() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    this._woodTap(220, 0.06, 0.22, 0);
    const t = ctx.currentTime + 0.04;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(587.33, t); // D5
    osc.frequency.setValueAtTime(783.99, t + 0.07); // G5
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.14, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.24);
  }

  playGameOver(isDraw = false) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const notes = isDraw ? [392, 349.23, 392] : [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = ctx.currentTime + i * 0.1;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }
}
