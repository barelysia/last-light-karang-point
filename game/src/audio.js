// Procedural WebAudio coastal soundscape and sound effects (100% offline, zero external files)

export class CoastalAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.rainFilter = null;
    this.muted = false;
    this.stormLevel = 0.25;
  }

  unlock() {
    if (this.muted) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.42;
      this.master.connect(this.ctx.destination);
      this._buildAmbientBed();
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.05);
    }
    if (!this.muted && !this.ctx) this.unlock();
    return this.muted;
  }

  setStormIntensity(level) {
    this.stormLevel = Math.max(0.15, Math.min(1, level));
    if (!this.ctx || !this.ambientGain || !this.rainFilter) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(0.08 + this.stormLevel * 0.14, now, 0.35);
    this.rainFilter.frequency.setTargetAtTime(650 + this.stormLevel * 1200, now, 0.35);
  }

  _ready() {
    if (this.muted) return false;
    if (!this.ctx) this.unlock();
    return Boolean(this.ctx && this.master);
  }

  _buildAmbientBed() {
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.04 * (Math.random() * 2 - 1)) / 1.04;
      data[i] = last * 2.4;
    }

    const ocean = ctx.createBufferSource();
    ocean.buffer = buf;
    ocean.loop = true;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;
    const waveGain = ctx.createGain();
    waveGain.gain.value = 0.14;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05;
    lfo.connect(lfoGain).connect(waveGain.gain);
    ocean.connect(lp).connect(waveGain).connect(this.master);

    const rain = ctx.createBufferSource();
    rain.buffer = buf;
    rain.loop = true;
    this.rainFilter = ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';
    this.rainFilter.frequency.value = 980;
    this.rainFilter.Q.value = 0.9;
    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.12;
    rain.connect(this.rainFilter).connect(this.ambientGain).connect(this.master);

    ocean.start();
    rain.start();
    lfo.start();
  }

  _tone(type, f0, f1, dur, vol, delay = 0, lpFreq = 0) {
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(f0, t);
    if (f1 !== f0) osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    if (lpFreq > 0) {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = lpFreq;
      osc.connect(lp).connect(g).connect(this.master);
    } else {
      osc.connect(g).connect(this.master);
    }
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _noise(dur, filterType, freq, vol, q = 1.2, shape = 'exp') {
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = shape === 'sin' ? Math.sin((i / len) * Math.PI) : Math.exp(-i / (len * 0.4));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const f = this.ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(f).connect(g).connect(this.master);
    src.start(now);
  }

  playFootstep(surface = 'stone') {
    if (!this._ready()) return;
    this._tone('triangle', (surface === 'metal' ? 168 : 118) + Math.random() * 24, 42, 0.08, 0.09);
  }

  playClick(accent = false) {
    if (!this._ready()) return;
    this._tone('sine', accent ? 640 : 480, accent ? 860 : 320, 0.065, 0.11);
  }

  playPaper() {
    if (!this._ready()) return;
    this._noise(0.16, 'highpass', 1400, 0.18, 1, 'sin');
  }

  playOilPour() {
    if (!this._ready()) return;
    for (let i = 0; i < 4; i++) this._tone('sine', 240 + i * 52, 420 + i * 64, 0.08, 0.12, i * 0.085);
  }

  playRadioCrackle() {
    if (!this._ready()) return;
    this._noise(0.32, 'bandpass', 1650, 0.18, 2.4);
    this._tone('square', 880, 880, 0.2, 0.05, 0.04);
  }

  playFoghorn() {
    if (!this._ready()) return;
    this._tone('sawtooth', 98, 94, 1.22, 0.15, 0, 340);
    this._tone('sawtooth', 147, 141, 1.22, 0.08, 0, 340);
  }

  playMatchStrike(litSuccess = true) {
    if (!this._ready()) return;
    this._noise(0.22, 'bandpass', 2600, 0.24, 1.4);
    if (litSuccess) this._tone('triangle', 160, 520, 0.42, 0.14, 0.08);
  }

  playCatPurr() {
    if (!this._ready()) return;
    this._tone('triangle', 520, 660, 0.13, 0.09);
    this._tone('triangle', 640, 440, 0.15, 0.08, 0.12);
  }

  playVictoryFanfare() {
    if (!this._ready()) return;
    [293.66, 369.99, 440.0, 587.33].forEach((f, i) => this._tone('triangle', f, f, 1.05, 0.14, i * 0.12));
  }

  playReefCrash() {
    if (!this._ready()) return;
    this._tone('sine', 110, 28, 0.76, 0.36);
    this._noise(1.15, 'bandpass', 720, 0.32, 1.3);
    this._tone('triangle', 320, 1180, 0.56, 0.11, 0.25);
    this.playFailureChord();
  }

  playFailureChord() {
    if (!this._ready()) return;
    [196.0, 185.0, 146.83].forEach((f, i) => this._tone('sawtooth', f, f, 0.9, 0.11, i * 0.16, 320));
  }
}
