export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  preload() {
    this.load.image('title_design', 'assets/bg/title_design.jpg');
  }

  create() {
    const { width, height } = this.scale;
    const bg = this.add.image(width / 2, height / 2, 'title_design');
    bg.setDisplaySize(width, height);

    // 圖上的「進入戰場」按鈕位置
    const hit = this.add.zone(640, 530, 330, 110).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      this.cameras.main.fadeOut(500, 20, 16, 12);
      this.time.delayedCall(500, () => this.scene.start('LevelSelectScene'));
    });
  }
}
