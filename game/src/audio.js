// Procedural WebAudio coastal soundscape and sound effects (100% offline, zero external files)

export class CoastalAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.ambientGain = null;
    this.rainFilter = null;
    this.waveGain = null;
    this.muted = false;
    this.started = false;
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
      this.started = true;
    } else if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(flag) {
    this.muted = Boolean(flag);
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.42, this.ctx.currentTime, 0.05);
    }
    if (!this.muted && !this.ctx) {
      this.unlock();
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  setStormIntensity(intensity) {
    this.stormLevel = Math.max(0.15, Math.min(1, intensity));
    if (!this.ctx || !this.ambientGain || !this.rainFilter) return;
    const now = this.ctx.currentTime;
    this.ambientGain.gain.setTargetAtTime(0.08 + this.stormLevel * 0.14, now, 0.35);
    this.rainFilter.frequency.setTargetAtTime(650 + this.stormLevel * 1200, now, 0.35);
  }

  _buildAmbientBed() {
    const ctx = this.ctx;
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.04 * white) / 1.04;
      data[i] = last * 2.4;
    }

    const oceanSource = ctx.createBufferSource();
    oceanSource.buffer = noiseBuffer;
    oceanSource.loop = true;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 340;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.13;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.05;

    this.waveGain = ctx.createGain();
    this.waveGain.gain.value = 0.14;
    lfo.connect(lfoGain);
    lfoGain.connect(this.waveGain.gain);

    const rainSource = ctx.createBufferSource();
    rainSource.buffer = noiseBuffer;
    rainSource.loop = true;

    this.rainFilter = ctx.createBiquadFilter();
    this.rainFilter.type = 'bandpass';
    this.rainFilter.frequency.value = 980;
    this.rainFilter.Q.value = 0.9;

    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.value = 0.12;

    oceanSource.connect(lowpass);
    lowpass.connect(this.waveGain);
    this.waveGain.connect(this.master);

    rainSource.connect(this.rainFilter);
    this.rainFilter.connect(this.ambientGain);
    this.ambientGain.connect(this.master);

    oceanSource.start();
    rainSource.start();
    lfo.start();
  }

  _ready() {
    if (this.muted) return false;
    if (!this.ctx) this.unlock();
    return Boolean(this.ctx && this.master);
  }

  playFootstep(surface = 'stone') {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    const baseFreq = surface === 'metal' ? 168 : 118;
    osc.frequency.setValueAtTime(baseFreq + Math.random() * 24, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.075);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  playClick(accent = false) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(accent ? 640 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(accent ? 860 : 320, now + 0.06);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  playPaper() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.16);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 1400;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    src.start(now);
  }

  playOilPour() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 4; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240 + i * 52, t);
      osc.frequency.exponentialRampToValueAtTime(420 + i * 64, t + 0.07);
      gain.gain.setValueAtTime(0.12, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.09);
    }
  }

  playRadioCrackle() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.32);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * (i % 70 < 16 ? 0.9 : 0.25);
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1650;
    bp.Q.value = 2.4;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    src.connect(bp);
    bp.connect(gain);
    gain.connect(this.master);
    src.start(now);

    const beep = this.ctx.createOscillator();
    const beepGain = this.ctx.createGain();
    beep.type = 'square';
    beep.frequency.setValueAtTime(880, now + 0.04);
    beepGain.gain.setValueAtTime(0.05, now + 0.04);
    beepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    beep.connect(beepGain);
    beepGain.connect(this.master);
    beep.start(now + 0.04);
    beep.stop(now + 0.25);
  }

  playFoghorn() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    [98, 147].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.linearRampToValueAtTime(freq * 0.96, now + 1.15);
      filter.type = 'lowpass';
      filter.frequency.value = 340;
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.16 : 0.08, now + 0.14);
      gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.07, now + 0.78);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.25);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      osc.start(now);
      osc.stop(now + 1.28);
    });
  }

  playMatchStrike(litSuccess = true) {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * 0.22);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.35));
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 2600;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(this.master);
    src.start(now);

    if (litSuccess) {
      const whoosh = this.ctx.createOscillator();
      const wg = this.ctx.createGain();
      whoosh.type = 'triangle';
      whoosh.frequency.setValueAtTime(160, now + 0.08);
      whoosh.frequency.exponentialRampToValueAtTime(520, now + 0.42);
      wg.gain.setValueAtTime(0.14, now + 0.08);
      wg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      whoosh.connect(wg);
      wg.connect(this.master);
      whoosh.start(now + 0.08);
      whoosh.stop(now + 0.5);
    }
  }

  playCatPurr() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(660, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.26);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playVictoryFanfare() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [293.66, 369.99, 440.0, 587.33];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.12;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  playReefCrash() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;

    // 1. Deep hull impact sub-boom
    const boom = this.ctx.createOscillator();
    const boomGain = this.ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(110, now);
    boom.frequency.exponentialRampToValueAtTime(28, now + 0.72);
    boomGain.gain.setValueAtTime(0.36, now);
    boomGain.gain.exponentialRampToValueAtTime(0.001, now + 0.78);
    boom.connect(boomGain);
    boomGain.connect(this.master);
    boom.start(now);
    boom.stop(now + 0.8);

    // 2. Grinding steel hull & crashing wave spray burst
    const len = Math.floor(this.ctx.sampleRate * 1.15);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const env = Math.exp(-i / (len * 0.42));
      ch[i] = (Math.random() * 2 - 1) * env;
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buf;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(920, now);
    bp.frequency.exponentialRampToValueAtTime(260, now + 1.05);
    bp.Q.value = 1.4;
    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.32, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 1.15);
    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(this.master);
    noise.start(now);

    // 3. Distress flare whoosh + metallic groan
    const flare = this.ctx.createOscillator();
    const fGain = this.ctx.createGain();
    flare.type = 'triangle';
    flare.frequency.setValueAtTime(320, now + 0.25);
    flare.frequency.exponentialRampToValueAtTime(1180, now + 0.75);
    fGain.gain.setValueAtTime(0.001, now + 0.25);
    fGain.gain.linearRampToValueAtTime(0.11, now + 0.34);
    fGain.gain.exponentialRampToValueAtTime(0.001, now + 0.82);
    flare.connect(fGain);
    fGain.connect(this.master);
    flare.start(now + 0.25);
    flare.stop(now + 0.85);

    this.playFailureChord();
  }

  playFailureChord() {
    if (!this._ready()) return;
    const now = this.ctx.currentTime;
    const notes = [196.0, 185.0, 146.83];
    notes.forEach((freq, idx) => {
      const t = now + idx * 0.16;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(this.master);
      osc.start(t);
      osc.stop(t + 0.95);
    });
  }
}
