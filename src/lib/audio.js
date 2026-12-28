/**
 * Motor de sonido real mediante Web Audio API (sin archivos externos).
 * Produce sonidos limpios de madera/clic para mover, capturar, enrocar, jaque y fin de partida.
 */

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  _getContext() {
    if (typeof window === 'undefined') return null;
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

  setEnabled(enabled) {
    this.enabled = Boolean(enabled);
  }

  _tone({ freq = 300, endFreq = null, duration = 0.08, type = 'triangle', volume = 0.2, delay = 0 }) {
    if (!this.enabled) return;
    const ctx = this._getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  _noiseBurst({ duration = 0.045, volume = 0.14, freq = 1400, delay = 0 }) {
    if (!this.enabled) return;
    const ctx = this._getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);
  }

  playMove() {
    this._tone({ freq: 210, endFreq: 120, duration: 0.065, type: 'triangle', volume: 0.22 });
    this._noiseBurst({ duration: 0.035, volume: 0.11, freq: 950 });
  }

  playCapture() {
    this._tone({ freq: 165, endFreq: 72, duration: 0.09, type: 'sawtooth', volume: 0.14 });
    this._noiseBurst({ duration: 0.06, volume: 0.2, freq: 1650 });
  }

  playCastle() {
    this.playMove();
    this._tone({ freq: 240, endFreq: 135, duration: 0.065, type: 'triangle', volume: 0.2, delay: 0.09 });
    this._noiseBurst({ duration: 0.035, volume: 0.1, freq: 1050, delay: 0.09 });
  }

  playCheck() {
    this._tone({ freq: 520, endFreq: 660, duration: 0.11, type: 'sine', volume: 0.16 });
    this._tone({ freq: 780, endFreq: 740, duration: 0.14, type: 'triangle', volume: 0.12, delay: 0.05 });
  }

  playGameOver() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((f, idx) => {
      this._tone({ freq: f, duration: 0.22, type: 'triangle', volume: 0.14, delay: idx * 0.08 });
    });
  }

  playNotify() {
    this._tone({ freq: 620, endFreq: 760, duration: 0.09, type: 'sine', volume: 0.12 });
  }

  playClick() {
    this._tone({ freq: 380, endFreq: 250, duration: 0.035, type: 'sine', volume: 0.08 });
  }
}

export const soundEngine = new SoundEngine();
