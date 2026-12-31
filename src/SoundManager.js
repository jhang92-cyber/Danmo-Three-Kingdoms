// 簡單音效管理器（使用 Web Audio 即時生成，無需外部音檔）
export default class SoundManager {
  constructor(scene) {
    this.scene = scene;
    this.ctx = null;
    this.enabled = true;
    this.init();
  }

  init() {
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch (e) {
      console.warn('Web Audio not supported');
      this.enabled = false;
    }
  }

  resume() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq = 440, duration = 0.1, type = 'sine', volume = 0.15) {
    if (!this.enabled || !this.ctx) return;
    this.resume();

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  // 預設音效
  playPlace() {
    this.playTone(520, 0.08, 'square', 0.12);
    setTimeout(() => this.playTone(680, 0.1, 'square', 0.1), 60);
  }

  playAttack() {
    this.playTone(180, 0.06, 'sawtooth', 0.08);
  }

  playSkill() {
    this.playTone(440, 0.12, 'triangle', 0.14);
    setTimeout(() => this.playTone(660, 0.15, 'triangle', 0.12), 80);
  }

  playUltimate() {
    this.playTone(220, 0.2, 'sawtooth', 0.16);
    setTimeout(() => this.playTone(330, 0.25, 'sawtooth', 0.14), 100);
    setTimeout(() => this.playTone(440, 0.3, 'sawtooth', 0.12), 200);
  }

  playHit() {
    this.playTone(120, 0.05, 'square', 0.1);
  }

  playUpgrade() {
    this.playTone(600, 0.1, 'sine', 0.12);
    setTimeout(() => this.playTone(800, 0.12, 'sine', 0.1), 70);
  }

  playWaveStart() {
    this.playTone(300, 0.15, 'triangle', 0.13);
    setTimeout(() => this.playTone(400, 0.18, 'triangle', 0.11), 120);
  }

  playUI() {
    this.playTone(700, 0.05, 'sine', 0.08);
  }
}
