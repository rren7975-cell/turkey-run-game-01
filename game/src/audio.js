// Gobble's Great Escape — all sound is synthesized live with WebAudio.
// No audio files: every gobble, chirp, sting and sizzle is an oscillator
// or a filtered noise burst built here, so the game ships zero assets.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  // Browsers only let audio start after a gesture; call from the first
  // key press or click and everything after it just works.
  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, gain, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(g).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  _noise(dur, gain, filterFreq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * dur));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter).connect(g).connect(this.ctx.destination);
    src.start(t0);
  }

  gobble() {
    // The turkey's own voice: three quick descending clucks.
    if (!this.ctx || this.muted) return;
    [520, 430, 340].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.09, 'square', 0.08, f * 0.7), i * 90);
    });
  }

  pickup(combo) {
    const base = 620 + Math.min(combo, 8) * 40;
    this._tone(base, 0.12, 'sine', 0.12, base * 1.5);
    this._tone(base * 2, 0.08, 'triangle', 0.05, base * 2.2);
  }

  dash() {
    this._noise(0.18, 0.14, 1400);
  }

  hurt() {
    this._tone(220, 0.25, 'sawtooth', 0.14, 90);
    this._noise(0.15, 0.1, 500);
  }

  spotted() {
    // Farmer's alarm: two sharp stabs when he sees the turkey.
    this._tone(880, 0.12, 'square', 0.1);
    setTimeout(() => this._tone(880, 0.12, 'square', 0.1), 140);
  }

  knifeThrow() {
    this._noise(0.12, 0.09, 2600);
  }

  ovenSizzle() {
    this._noise(0.35, 0.07, 3200);
  }

  gateOpen() {
    [523, 659, 784].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.18, 'triangle', 0.1), i * 110);
    });
  }

  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.3, 'triangle', 0.12), i * 150);
    });
  }

  sadTrombone() {
    [392, 370, 349, 311].forEach((f, i) => {
      setTimeout(() => this._tone(f, 0.28, 'sawtooth', 0.07), i * 220);
    });
  }

  startMusic() {
    if (!this.ctx || this.musicTimer) return;
    // A lazy autumn walk: a looping plucked bass line, quiet on purpose.
    const line = [196, 0, 247, 0, 220, 0, 175, 0, 196, 0, 262, 0, 247, 294, 220, 0];
    this.musicTimer = setInterval(() => {
      if (this.muted || !this.ctx) return;
      const f = line[this.musicStep % line.length];
      this.musicStep += 1;
      if (f) this._tone(f, 0.22, 'triangle', 0.035);
    }, 240);
  }

  stopMusic() {
    if (this.musicTimer) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}
