class AudioController {
  constructor() {
    this.ctx = null;
    this.enabled = true;
  }

  init() {
    if (this.ctx) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      this.ctx = new AudioContextClass();
    }
  }

  setEnabled(val) {
    this.enabled = val;
  }

  playChime() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;
    
    // Приятный сдвоенный колокольчик
    this.playTone(880, 0.03, 0.4, 0.15, t);
    this.playTone(1320, 0.05, 0.3, 0.1, t + 0.05);
  }

  playTone(freq, attack, decay, volume, startTime) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + attack + decay);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + attack + decay + 0.1);
  }

  playGong() {
    if (!this.enabled) return;
    this.init();
    if (!this.ctx) return;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }

    const t = this.ctx.currentTime;
    const duration = 4.0;

    // Синтез глубокого гонга с обертонами
    const frequencies = [110, 165, 220, 330, 440];
    const gains = [0.4, 0.25, 0.2, 0.1, 0.05];

    const masterGain = this.ctx.createGain();
    masterGain.gain.setValueAtTime(0, t);
    masterGain.gain.linearRampToValueAtTime(0.4, t + 0.1);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, t + duration);

    // Низкочастотный фильтр для тепла и затухания высоких обертонов
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(600, t);
    filter.frequency.exponentialRampToValueAtTime(150, t + duration);

    masterGain.connect(filter);
    filter.connect(this.ctx.destination);

    frequencies.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      // Чередование формы волны для металлического отзвука
      osc.type = index % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const oscGain = this.ctx.createGain();
      oscGain.gain.setValueAtTime(gains[index], t);

      osc.connect(oscGain);
      oscGain.connect(masterGain);

      osc.start(t);
      osc.stop(t + duration + 0.5);
    });
  }
}

export const audioController = new AudioController();
