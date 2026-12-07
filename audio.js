(function (global) {
  "use strict";

  const AudioEngine = {
    ctx: null,
    sfxEnabled: true,
    musicEnabled: true,
    musicTimer: null,
    stepIndex: 0,
    isPlayingMusic: false,

    init() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
    },

    setSfx(enabled) {
      this.sfxEnabled = enabled;
    },

    setMusic(enabled) {
      this.musicEnabled = enabled;
      if (!enabled) {
        this.stopMusic();
      } else if (!this.isPlayingMusic) {
        this.startMusic();
      }
    },

    tone(freqStart, freqEnd, duration, type = "square", gainVal = 0.08, delay = 0) {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const now = this.ctx.currentTime + delay;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
      }

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(gainVal, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.01);
    },

    noise(duration, gainVal = 0.1) {
      if (!this.sfxEnabled) return;
      this.init();
      if (!this.ctx) return;

      const bufferSize = Math.floor(this.ctx.sampleRate * duration);
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }

      const src = this.ctx.createBufferSource();
      src.buffer = buffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 950;

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(gainVal, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      src.start();
    },

    jump() {
      this.tone(240, 580, 0.13, "square", 0.075);
    },

    shoot() {
      this.tone(920, 220, 0.09, "sawtooth", 0.065);
    },

    star() {
      this.tone(987.77, 987.77, 0.06, "square", 0.07, 0);
      this.tone(1318.51, 1318.51, 0.14, "square", 0.07, 0.055);
    },

    bark() {
      this.tone(360, 520, 0.05, "triangle", 0.11, 0);
      this.tone(420, 260, 0.07, "square", 0.08, 0.045);
      this.tone(390, 540, 0.05, "triangle", 0.1, 0.12);
    },

    fairy() {
      const notes = [659, 784, 988, 1318, 1568];
      notes.forEach((n, idx) => {
        this.tone(n, n * 1.02, 0.09, "sine", 0.07, idx * 0.045);
      });
    },

    stomp() {
      this.tone(320, 120, 0.1, "square", 0.08);
    },

    hit() {
      this.tone(420, 180, 0.08, "sawtooth", 0.07);
    },

    explosion() {
      this.noise(0.22, 0.13);
      this.tone(140, 42, 0.22, "sawtooth", 0.08);
    },

    hurt() {
      this.tone(280, 95, 0.25, "sawtooth", 0.1);
      this.noise(0.14, 0.08);
    },

    powerup() {
      const notes = [523, 659, 784, 1046];
      notes.forEach((n, idx) => this.tone(n, n, 0.08, "square", 0.065, idx * 0.06));
    },

    portal() {
      const notes = [523, 659, 784, 1046, 784, 1046, 1318];
      notes.forEach((n, idx) => this.tone(n, n, 0.11, "square", 0.075, idx * 0.085));
    },

    startMusic() {
      if (!this.musicEnabled || this.isPlayingMusic) return;
      this.init();
      this.isPlayingMusic = true;
      this.stepIndex = 0;

      // Melodía mística ancestral de 8 bits en Do menor / Dórico espacial
      const melody = [
        523.25, 0, 622.25, 587.33, 523.25, 0, 392.0, 466.16,
        523.25, 0, 698.46, 622.25, 587.33, 0, 466.16, 392.0,
        440.0, 523.25, 622.25, 0, 698.46, 783.99, 698.46, 622.25,
        587.33, 0, 466.16, 523.25, 392.0, 0, 349.23, 392.0
      ];
      const bass = [
        130.81, 130.81, 196.0, 130.81, 155.56, 155.56, 196.0, 155.56,
        174.61, 174.61, 233.08, 174.61, 146.83, 146.83, 196.0, 146.83,
        110.0, 110.0, 164.81, 110.0, 174.61, 174.61, 220.0, 174.61,
        146.83, 146.83, 196.0, 146.83, 130.81, 196.0, 130.81, 196.0
      ];

      const playStep = () => {
        if (!this.musicEnabled || !this.isPlayingMusic) return;
        if (!this.ctx || this.ctx.state !== "running") {
          this.musicTimer = setTimeout(playStep, 190);
          return;
        }
        const i = this.stepIndex % melody.length;
        const m = melody[i];
        const b = bass[i];
        const now = this.ctx.currentTime;

        if (m > 0) {
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          osc.type = "square";
          osc.frequency.setValueAtTime(m, now);
          gain.gain.setValueAtTime(0.022, now);
          gain.gain.exponentialRampToValueAtTime(0.0005, now + 0.16);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.start(now);
          osc.stop(now + 0.17);
        }

        if (b > 0) {
          const oscB = this.ctx.createOscillator();
          const gainB = this.ctx.createGain();
          oscB.type = "triangle";
          oscB.frequency.setValueAtTime(b, now);
          gainB.gain.setValueAtTime(0.035, now);
          gainB.gain.exponentialRampToValueAtTime(0.0005, now + 0.17);
          oscB.connect(gainB);
          gainB.connect(this.ctx.destination);
          oscB.start(now);
          oscB.stop(now + 0.18);
        }

        this.stepIndex++;
        this.musicTimer = setTimeout(playStep, 185);
      };

      playStep();
    },

    stopMusic() {
      this.isPlayingMusic = false;
      if (this.musicTimer) {
        clearTimeout(this.musicTimer);
        this.musicTimer = null;
      }
    }
  };

  global.AstroAudio = AudioEngine;
})(window);
