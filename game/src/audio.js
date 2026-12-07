// Arunika — sound: small WebAudio synth, no audio files. A soft thrust hum
// while the engine burns, a ping for a scan, a chime for a discovery, a click
// for the interface.
export function createAudio() {
  const audio = {
    ctx: null,
    muted: false,
    hum: null,
    humGain: null,
    unlock() {
      if (!this.ctx) {
        try {
          this.ctx = new (window.AudioContext || window.webkitAudioContext)();
          const osc = this.ctx.createOscillator();
          osc.type = 'sawtooth';
          osc.frequency.value = 55;
          const filter = this.ctx.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.value = 240;
          this.humGain = this.ctx.createGain();
          this.humGain.gain.value = 0;
          osc.connect(filter);
          filter.connect(this.humGain);
          this.humGain.connect(this.ctx.destination);
          osc.start();
          this.hum = osc;
        } catch (e) {
          this.ctx = null;
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
    },
    setThrust(on) {
      if (!this.ctx || !this.humGain) return;
      const t = this.ctx.currentTime;
      this.humGain.gain.setTargetAtTime(on && !this.muted ? 0.05 : 0, t, 0.1);
    },
    toggleMute() {
      this.muted = !this.muted;
      if (this.humGain && this.ctx) {
        this.humGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      return this.muted;
    },
    blip(freq, dur, type = 'sine', vol = 0.12) {
      if (!this.ctx || this.muted) return;
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + dur);
    },
    click() {
      this.blip(720, 0.07, 'triangle', 0.08);
    },
    ping() {
      this.blip(880, 0.35, 'sine', 0.1);
      setTimeout(() => this.blip(1320, 0.3, 'sine', 0.07), 90);
    },
    chime() {
      this.blip(523, 0.25, 'sine', 0.1);
      setTimeout(() => this.blip(659, 0.25, 'sine', 0.1), 110);
      setTimeout(() => this.blip(784, 0.4, 'sine', 0.1), 220);
    },
  };
  return audio;
}
