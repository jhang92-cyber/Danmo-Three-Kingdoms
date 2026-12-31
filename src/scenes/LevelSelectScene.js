import { getLevel, getTotalLevels } from '../data/levels.js';

const CARD_W = 250;
const CARD_H = 215;
const COLS = [232, 502, 772, 1044];
const ROWS = [272, 508];

export default class LevelSelectScene extends Phaser.Scene {
  constructor() {
    super('LevelSelectScene');
    this.page = 0;
    this.perPage = 8;
  }

  preload() {
    this.load.image('level_select_design', 'assets/bg/level_select_design.jpg');
  }

  create() {
    const { width, height } = this.scale;
    const bg = this.add.image(width / 2, height / 2, 'level_select_design');
    bg.setDisplaySize(width, height);

    this.total = getTotalLevels();
    this.maxPage = Math.ceil(this.total / this.perPage) - 1;
    this.cardLayer = this.add.container(0, 0);

    // 圖上的「返回」
    this.add.zone(90, 668, 150, 70).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      this.scene.start('TitleScene');
    });

    this.prevBtn = this.add.text(500, 690, '上一頁', {
      fontSize: '22px',
      color: '#e8dcc8',
      fontFamily: 'serif',
      backgroundColor: '#1a1612cc',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.prevBtn.on('pointerdown', () => {
      if (this.page > 0) {
        this.page--;
        this.drawPage();
      }
    });

    this.nextBtn = this.add.text(1125, 688, '下一頁', {
      fontSize: '22px',
      color: '#e8dcc8',
      fontFamily: 'serif',
      backgroundColor: '#1a1612cc',
      padding: { x: 10, y: 4 }
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    this.nextBtn.on('pointerdown', () => {
      if (this.page < this.maxPage) {
        this.page++;
        this.drawPage();
      }
    });

    this.pageText = this.add.text(1040, 688, '', {
      fontSize: '18px',
      color: '#e8dcc8',
      fontFamily: 'serif',
      backgroundColor: '#1a1612cc',
      padding: { x: 8, y: 4 }
    }).setOrigin(0.5);

    this.drawPage();
  }

  drawPage() {
    this.cardLayer.removeAll(true);

    const start = this.page * this.perPage + 1;
    const laterPage = this.page > 0;

    for (let i = 0; i < this.perPage; i++) {
      const levelId = start + i;
      if (levelId > this.total) break;
      const level = getLevel(levelId);
      const col = i % 4;
      const row = Math.floor(i / 4);
      const x = COLS[col];
      const y = ROWS[row];

      if (laterPage) {
        const cover = this.add.rectangle(x, y + 6, CARD_W - 8, CARD_H + 8, 0x161310, 0.97);
        this.cardLayer.add(cover);
        this.cardLayer.add(this.add.text(x, y - 48, `第 ${levelId} 關`, {
          fontSize: '22px', color: '#e8dcc8', fontFamily: 'serif'
        }).setOrigin(0.5));
        const name = level.name.length > 8 ? level.name.slice(0, 8) + '…' : level.name;
        this.cardLayer.add(this.add.text(x, y, name, {
          fontSize: '28px', color: '#f3e6c8', fontFamily: 'serif'
        }).setOrigin(0.5));
        this.cardLayer.add(this.add.text(x, y + 48, `${level.waves} 波`, {
          fontSize: '18px', color: '#c8b8a0', fontFamily: 'serif'
        }).setOrigin(0.5));
      }

      const hit = this.add.zone(x, y, CARD_W, CARD_H).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        this.scene.start('MainScene', { levelId });
      });
      this.cardLayer.add(hit);
    }

    this.pageText.setText(`${this.page + 1} / ${this.maxPage + 1}`);
    this.prevBtn.setVisible(this.page > 0);
    this.pageText.setVisible(this.page > 0);
    this.nextBtn.setVisible(this.page < this.maxPage);
  }
}
