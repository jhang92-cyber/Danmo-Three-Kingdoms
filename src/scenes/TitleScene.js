export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  preload() {
    this.load.image('title_bg', 'assets/bg/title_bg.jpg');
  }

  create() {
    const { width, height } = this.scale;

    // 水墨背景
    const bg = this.add.image(width / 2, height / 2, 'title_bg');
    bg.setDisplaySize(width, height);
    bg.setAlpha(0.85);

    // 半透明遮罩讓文字更清晰
    this.add.rectangle(width / 2, height / 2, width, height, 0xf5f0e8, 0.35);

    // 墨點動畫
    const ink = this.add.circle(width / 2, height / 2, 4, 0x1a1a1a, 0.6);
    this.tweens.add({
      targets: ink,
      scale: 90,
      alpha: 0,
      duration: 5000,
      ease: 'Sine.easeOut'
    });

    // 標題
    const title = this.add.text(width / 2, height * 0.36, '墨三國', {
      fontSize: '96px',
      color: '#1a1a1a',
      fontFamily: 'serif',
      fontStyle: 'bold'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: title,
      alpha: 1,
      y: height * 0.34,
      delay: 1200,
      duration: 2000,
      ease: 'Power2'
    });

    // 副標
    const subtitle = this.add.text(width / 2, height * 0.48, '水墨三國塔防', {
      fontSize: '28px',
      color: '#3a2a1a',
      fontFamily: 'serif'
    }).setOrigin(0.5).setAlpha(0);

    this.tweens.add({
      targets: subtitle,
      alpha: 1,
      delay: 2800,
      duration: 1500
    });

    // 進入按鈕
    const btn = this.add.text(width / 2, height * 0.64, '進入戰場', {
      fontSize: '36px',
      color: '#1a1a1a',
      backgroundColor: '#e8dcc8',
      padding: { x: 28, y: 12 },
      fontFamily: 'serif'
    }).setOrigin(0.5).setAlpha(0).setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: btn,
      alpha: 1,
      delay: 4000,
      duration: 1200
    });

    btn.on('pointerover', () => btn.setStyle({ backgroundColor: '#d4c4a8' }));
    btn.on('pointerout', () => btn.setStyle({ backgroundColor: '#e8dcc8' }));
    btn.on('pointerdown', () => {
      this.cameras.main.fadeOut(800, 245, 240, 232);
      this.time.delayedCall(800, () => {
        this.scene.start('LevelSelectScene');
      });
    });

    this.add.text(width / 2, height - 36, '點擊「進入戰場」開始', {
      fontSize: '16px',
      color: '#666'
    }).setOrigin(0.5).setAlpha(0.7);
  }
}
