export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  create() {
    const { width, height } = this.scale;

    // 背景（純白）
    this.cameras.main.setBackgroundColor('#f5f0e8');

    // 墨點動畫（更緩慢）
    const ink = this.add.circle(width / 2, height / 2, 4, 0x1a1a1a);
    this.tweens.add({
      targets: ink,
      scale: 80,
      alpha: 0.12,
      duration: 5000,
      ease: 'Sine.easeOut'
    });

    // 遠山（更緩慢淡入）
    const mountains = this.add.graphics();
    mountains.fillStyle(0x4a3c2a, 0.25);
    mountains.beginPath();
    mountains.moveTo(0, height * 0.7);
    mountains.lineTo(200, height * 0.55);
    mountains.lineTo(450, height * 0.68);
    mountains.lineTo(700, height * 0.5);
    mountains.lineTo(950, height * 0.65);
    mountains.lineTo(1280, height * 0.58);
    mountains.lineTo(1280, height);
    mountains.lineTo(0, height);
    mountains.closePath();
    mountains.fillPath();
    mountains.setAlpha(0);

    this.tweens.add({
      targets: mountains,
      alpha: 1,
      delay: 2000,
      duration: 3500
    });

    // 標題（更緩慢浮現）
    const title = this.add.text(width / 2, height * 0.38, '墨三國', {
      fontSize: '92px',
      color: '#1a1a1a',
      fontFamily: 'serif',
      fontStyle: 'bold'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: title,
      alpha: 1,
      y: height * 0.36,
      delay: 4800,
      duration: 2200,
      ease: 'Power2'
    });

    // 副標
    const subtitle = this.add.text(width / 2, height * 0.5, '水墨三國塔防', {
      fontSize: '28px',
      color: '#5a4a3a',
      fontFamily: 'serif'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: subtitle,
      alpha: 1,
      delay: 6500,
      duration: 1500
    });

    // 進入按鈕
    const btn = this.add.text(width / 2, height * 0.68, '進入戰場', {
      fontSize: '36px',
      color: '#1a1a1a',
      backgroundColor: '#e8dcc8',
      padding: { x: 28, y: 12 },
      fontFamily: 'serif'
    }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: btn,
      alpha: 1,
      delay: 7800,
      duration: 1200
    });

    btn.on('pointerover', () => btn.setStyle({ backgroundColor: '#d4c4a8' }));
    btn.on('pointerout', () => btn.setStyle({ backgroundColor: '#e8dcc8' }));
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(1000, 245, 240, 232);
      this.time.delayedCall(1000, () => {
        this.scene.start('LevelSelectScene');
      });
    });

    // 提示文字
    this.add.text(width / 2, height - 40, '點擊「進入戰場」開始', {
      fontSize: '16px',
      color: '#888'
    }).setOrigin(0.5).setAlpha(0.6);
  }
}
