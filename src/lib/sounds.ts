class SoundManager {
  private ctx: AudioContext | null = null;
  private sizzleSource: AudioBufferSourceNode | null = null;
  private alarmInterval: number | null = null;

  init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol: number = 0.1) {
    this.init();
    if (!this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = type;
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch (e) {
      console.error("Audio playback error", e);
    }
  }

  playCorrect() {
    this.playTone(600, 'sine', 0.1, 0.2);
    setTimeout(() => this.playTone(800, 'sine', 0.15, 0.2), 100);
  }

  playWrong() {
    this.playTone(300, 'sawtooth', 0.2, 0.2);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.3, 0.2), 150);
  }

  playLevelUp() {
    [400, 500, 600, 800].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 'square', 0.1, 0.1), i * 100);
    });
  }

  playGameOver() {
    [400, 350, 300, 200].forEach((freq, i) => {
      setTimeout(() => this.playTone(freq, 'sawtooth', 0.3, 0.2), i * 200);
    });
  }

  playChop() {
    this.init();
    if (!this.ctx) return;
    try {
      // Low frequency thud
      const oscLow = this.ctx.createOscillator();
      const gainLow = this.ctx.createGain();
      oscLow.type = 'triangle';
      oscLow.frequency.setValueAtTime(120, this.ctx.currentTime);
      oscLow.frequency.exponentialRampToValueAtTime(10, this.ctx.currentTime + 0.08);
      
      gainLow.gain.setValueAtTime(0.25, this.ctx.currentTime);
      gainLow.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);
      
      // High frequency knife click
      const oscHigh = this.ctx.createOscillator();
      const gainHigh = this.ctx.createGain();
      oscHigh.type = 'sawtooth';
      oscHigh.frequency.setValueAtTime(3200, this.ctx.currentTime);
      
      gainHigh.gain.setValueAtTime(0.04, this.ctx.currentTime);
      gainHigh.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.03);
      
      oscLow.connect(gainLow);
      gainLow.connect(this.ctx.destination);
      
      oscHigh.connect(gainHigh);
      gainHigh.connect(this.ctx.destination);
      
      oscLow.start();
      oscLow.stop(this.ctx.currentTime + 0.08);
      
      oscHigh.start();
      oscHigh.stop(this.ctx.currentTime + 0.03);
    } catch (e) {
      console.error(e);
    }
  }

  startSizzle() {
    this.init();
    if (!this.ctx) return;
    try {
      this.stopSizzle();
      
      const bufferSize = this.ctx.sampleRate * 2.0;
      const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.15;
      }
      
      const noise = this.ctx.createBufferSource();
      noise.buffer = buffer;
      noise.loop = true;
      
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = 1600;
      
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.04, this.ctx.currentTime);
      
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      
      noise.start();
      this.sizzleSource = noise;
    } catch (e) {
      console.error(e);
    }
  }

  stopSizzle() {
    if (this.sizzleSource) {
      try {
        this.sizzleSource.stop();
      } catch (e) {}
      this.sizzleSource = null;
    }
  }

  startFireAlarm() {
    this.init();
    if (this.alarmInterval) return;
    
    this.alarmInterval = window.setInterval(() => {
      this.playTone(2800, 'sine', 0.15, 0.4);
      setTimeout(() => {
        this.playTone(2800, 'sine', 0.15, 0.4);
      }, 200);
    }, 900);
  }

  stopFireAlarm() {
    if (this.alarmInterval) {
      clearInterval(this.alarmInterval);
      this.alarmInterval = null;
    }
  }

  playTimerDing() {
    this.playTone(987.77, 'sine', 0.2, 0.3); // B5 note
    setTimeout(() => this.playTone(1318.51, 'sine', 0.4, 0.3), 120); // E6 note
  }
}

export const sounds = new SoundManager();
