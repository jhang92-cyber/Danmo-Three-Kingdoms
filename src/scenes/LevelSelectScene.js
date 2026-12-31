import { getLevel, getTotalLevels } from '../data/levels.js';

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
    this.page = 0;
    this.perPage = 10;
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#1a1612');

    this.add.text(width / 2, 50, '選擇關卡', {
      fontSize: '42px',
      color: '#e8dcc8',
      fontFamily: 'serif'
    }).setOrigin(0.5);

    this.total = getTotalLevels();
    this.maxPage = Math.ceil(this.total / this.perPage) - 1;

    this.drawPage();

    // 返回標題
    this.add.text(60, 50, '← 返回', {
      fontSize: '22px',
      color: '#aaa',
      fontFamily: 'serif'
    }).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      this.scene.start('TitleScene');
    });
  }

  drawPage() {
    // 清除舊的關卡按鈕
    this.children.list
      .filter(c => c.getData && c.getData('isLevelBtn'))
      .forEach(c => c.destroy());

    const start = this.page * this.perPage + 1;
    const end = Math.min(start + this.perPage - 1, this.total);

    for (let i = start; i <= end; i++) {
      const level = getLevel(i);
      const idx = i - start;
      const col = idx % 5;
      const row = Math.floor(idx / 5);
      const x = 180 + col * 200;
      const y = 180 + row * 160;

      const bg = this.add.rectangle(x, y, 170, 130, 0x2a241c)
        .setInteractive({ useHandCursor: true })
        .setData('isLevelBtn', true);

      bg.on('pointerover', () => bg.setFillStyle(0x3a342c));
      bg.on('pointerout', () => bg.setFillStyle(0x2a241c));
      bg.on('pointerdown', () => {
        this.scene.start('MainScene', { levelId: i });
      });

      this.add.text(x, y - 30, `第 ${i} 關`, {
        fontSize: '20px',
        color: '#e8dcc8',
        fontFamily: 'serif'
      }).setOrigin(0.5).setData('isLevelBtn', true);

      this.add.text(x, y + 5, level.name.length > 10 ? level.name.slice(0, 10) + '…' : level.name, {
        fontSize: '14px',
        color: '#c8b8a0',
        fontFamily: 'serif'
      }).setOrigin(0.5).setData('isLevelBtn', true);

      this.add.text(x, y + 35, `${level.waves} 波`, {
        fontSize: '13px',
        color: '#888'
      }).setOrigin(0.5).setData('isLevelBtn', true);
    }

    // 頁面資訊
    if (this.pageText) this.pageText.destroy();
    this.pageText = this.add.text(this.scale.width / 2, 620, `第 ${this.page + 1} / ${this.maxPage + 1} 頁`, {
      fontSize: '18px',
      color: '#aaa'
    }).setOrigin(0.5);

    // 上一頁 / 下一頁
    if (this.prevBtn) this.prevBtn.destroy();
    if (this.nextBtn) this.nextBtn.destroy();

    this.prevBtn = this.add.text(200, 620, '← 上一頁', {
      fontSize: '20px',
      color: this.page > 0 ? '#e8dcc8' : '#555',
      fontFamily: 'serif'
    }).setInteractive({ useHandCursor: this.page > 0 });
    if (this.page > 0) {
      this.prevBtn.on('pointerdown', () => {
        this.page--;
        this.drawPage();
      });
    }

    this.nextBtn = this.add.text(this.scale.width - 200, 620, '下一頁 →', {
      fontSize: '20px',
      color: this.page < this.maxPage ? '#e8dcc8' : '#555',
      fontFamily: 'serif'
    }).setOrigin(1, 0).setInteractive({ useHandCursor: this.page < this.maxPage });
    if (this.page < this.maxPage) {
      this.nextBtn.on('pointerdown', () => {
        this.page++;
        this.drawPage();
      });
    }
  }
}
