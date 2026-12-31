import { createEnemyBehaviorTree } from '../EnemyAI.js';
import { UNIT_LIST } from '../data/units.js';
import { getLevel } from '../data/levels.js';
import SoundManager from '../SoundManager.js';

export default class MainScene extends Phaser.Scene {
  constructor() {
    super('MainScene');
    this.allies = [];      // 我軍小兵
    this.enemies = [];     // 敵軍小兵
    this.towers = [];
    this.placementSpots = [];
    this.lives = 10;
    this.money = 200;
    this.selectedUnit = UNIT_LIST[0];
    this.wave = 0;
    this.waveInProgress = false;
    this.path = [
      { x: 60, y: 320 },
      { x: 300, y: 200 },
      { x: 600, y: 400 },
      { x: 900, y: 240 },
      { x: 1220, y: 320 }
    ];
    // 預設武將放置點（靠近路徑）
    this.spotPositions = [
      { x: 220, y: 280 },
      { x: 420, y: 340 },
      { x: 680, y: 260 },
      { x: 880, y: 380 },
      { x: 1050, y: 280 }
    ];
  }

  preload() {
    // 載入水墨單位圖片
    this.load.image('guanyu', 'assets/units/guanyu.png');
    this.load.image('zhaoyun', 'assets/units/zhaoyun.png');
    this.load.image('zhangfei', 'assets/units/zhangfei.jpg');
    this.load.image('huangzhong', 'assets/units/huangzhong.jpg');
    this.load.image('zhugeliang', 'assets/units/zhugeliang.png');
    this.load.image('zhouyu', 'assets/units/zhouyu.jpg');
    this.load.image('battle_bg', 'assets/bg/title_bg.jpg');
  }

  create(data) {
    this.soundMgr = new SoundManager(this);
    this.enemyTree = createEnemyBehaviorTree();
    this.cameras.main.setBackgroundColor('#1a1612');
    const battleBg = this.add.image(640, 360, 'battle_bg');
    battleBg.setDisplaySize(1280, 720);
    battleBg.setAlpha(0.55);
    this.add.rectangle(640, 360, 1280, 720, 0x1a1612, 0.35);

    // 從關卡選擇取得關卡
    const levelId = (data && data.levelId) ? data.levelId : 2;
    this.currentLevel = getLevel(levelId) || getLevel(1);
    this.path = this.currentLevel.path;
    this.spotPositions = this.currentLevel.spots;
    this.maxWaves = this.currentLevel.waves;
    this.paused = false;

    // 路徑
    const graphics = this.add.graphics();
    graphics.lineStyle(10, 0x6b4e31, 0.9);
    graphics.beginPath();
    graphics.moveTo(this.path[0].x, this.path[0].y);
    this.path.forEach(p => graphics.lineTo(p.x, p.y));
    graphics.strokePath();

    // 繪製放置點
    this.spotPositions.forEach((pos, i) => {
      const spot = this.add.circle(pos.x, pos.y, 28, 0x446644, 0.35);
      spot.setStrokeStyle(2, 0x88aa88);
      spot.occupied = false;
      spot.index = i;
      this.placementSpots.push(spot);
      this.add.text(pos.x, pos.y, '放置', { fontSize: '12px', fill: '#aaffaa' }).setOrigin(0.5);
    });

    // 頂部資訊
    this.livesText = this.add.text(20, 16, `生命: ${this.lives}`, { fontSize: '22px', fill: '#fff' });
    this.moneyText = this.add.text(180, 16, `軍餉: ${this.money}`, { fontSize: '22px', fill: '#ffd700' });
    this.waveText = this.add.text(380, 16, `波次: 0`, { fontSize: '22px', fill: '#aaa' });
    this.levelText = this.add.text(20, 48, (this.currentLevel && this.currentLevel.name) || '虎牢關', { fontSize: '16px', fill: '#aaa' });

    // 暫停 / 重新開始
    this.pauseBtn = this.add.text(980, 16, '暫停', {
      fontSize: '18px', fill: '#fff', backgroundColor: '#444', padding: { x: 8, y: 4 }
    }).setInteractive({ useHandCursor: true });
    this.pauseBtn.on('pointerdown', () => this.togglePause());

    this.restartBtn = this.add.text(1080, 48, '重新開始', {
      fontSize: '16px', fill: '#fff', backgroundColor: '#553333', padding: { x: 6, y: 3 }
    }).setInteractive({ useHandCursor: true });
    this.restartBtn.on('pointerdown', () => this.scene.restart({ levelId: this.currentLevel.id }));

    // 返回關卡選擇
    this.add.text(1100, 80, '關卡選擇', {
      fontSize: '15px', fill: '#ccc', backgroundColor: '#333', padding: { x: 6, y: 3 }
    }).setInteractive({ useHandCursor: true }).on('pointerdown', () => {
      this.scene.start('LevelSelectScene');
    });

    // 單位選擇列
    this.createUnitBar();

    // 開始波次按鈕
    this.startBtn = this.add.text(1100, 16, '開始波次', {
      fontSize: '20px',
      fill: '#fff',
      backgroundColor: '#4a6741',
      padding: { x: 12, y: 6 }
    }).setInteractive({ useHandCursor: true });

    this.startBtn.on('pointerdown', () => {
      this.soundMgr.playWaveStart();
      this.startWave();
    });

    // 點擊放置（只能放在放置點）
    this.input.on('pointerdown', (pointer) => {
      if (pointer.y > 640) return;
      const spot = this.getNearestSpot(pointer.x, pointer.y);
      if (spot && !spot.occupied && this.money >= this.selectedUnit.cost) {
        this.soundMgr.playPlace();
        this.placeTower(spot.x, spot.y, this.selectedUnit, spot);
        this.money -= this.selectedUnit.cost;
        this.updateUI();
      }
    });
  }

  getNearestSpot(x, y) {
    let nearest = null;
    let minDist = 40;
    this.placementSpots.forEach(spot => {
      const d = Phaser.Math.Distance.Between(x, y, spot.x, spot.y);
      if (d < minDist) {
        minDist = d;
        nearest = spot;
      }
    });
    return nearest;
  }

  createUnitBar() {
    const startX = 40;
    UNIT_LIST.forEach((unit, i) => {
      const x = startX + i * 140;
      const bg = this.add.rectangle(x, 680, 120, 68, 0x2a241c).setInteractive();
      const portrait = this.add.image(x - 32, 680, unit.id);
      portrait.setDisplaySize(52, 52);
      const name = this.add.text(x + 18, 668, unit.name, { fontSize: '16px', fill: '#f3e6c8' }).setOrigin(0.5);
      const cost = this.add.text(x + 18, 690, `${unit.cost} 軍餉`, { fontSize: '13px', fill: '#ffd700' }).setOrigin(0.5);

      bg.on('pointerdown', () => {
        this.selectedUnit = unit;
        this.highlightSelected();
      });

      unit.ui = { bg, name, cost };
    });
    this.highlightSelected();
  }

  highlightSelected() {
    UNIT_LIST.forEach(u => {
      u.ui.bg.setFillStyle(u === this.selectedUnit ? u.color : 0x333333);
    });
  }

  placeTower(x, y, unitData, spot) {
    spot.occupied = true;
    spot.setFillStyle(0x223322, 0.2);

    // 使用水墨圖片作為單位
    let tower = this.add.image(x, y, unitData.id);
    tower.setDisplaySize(64, 64);
    tower.setOrigin(0.5);

    this.physics.add.existing(tower);
    tower.unitData = unitData;
    tower.range = unitData.range;
    tower.damage = unitData.damage;
    tower.fireRate = unitData.fireRate;
    tower.level = 1;
    tower.lastSkill = 0;
    tower.lastUlt = 0;

    // 範圍感測器
    const sensor = this.add.circle(x, y, unitData.range);
    this.physics.add.existing(sensor);
    sensor.body.setCircle(unitData.range);
    sensor.setVisible(false);
    tower.rangeSensor = sensor;

    // 範圍顯示
    this.add.circle(x, y, unitData.range, unitData.color, 0.08);

    // 名稱標籤
    this.add.text(x, y - 28, unitData.name, { fontSize: '12px', fill: '#fff' }).setOrigin(0.5);

    // 點擊單位：左鍵升級，右鍵大招
    tower.setInteractive();
    tower.on('pointerdown', (pointer) => {
      pointer.event.stopPropagation();
      if (pointer.rightButtonDown()) {
        this.castUltimate(tower, this.time.now);
      } else {
        this.upgradeTower(tower);
      }
    });

    tower.on('pointerover', () => this.showTowerInfo(tower));
    tower.on('pointerout', () => this.hideTowerInfo());

    // 防止右鍵選單
    this.input.mouse.disableContextMenu();

    this.towers.push(tower);
  }

  upgradeTower(tower) {
    const cost = 40 + tower.level * 25;
    if (this.money < cost) {
      const tip = this.add.text(tower.x, tower.y - 40, '軍餉不足', { fontSize: '14px', fill: '#ff6666' }).setOrigin(0.5);
      this.time.delayedCall(600, () => tip.destroy());
      return;
    }
    this.money -= cost;
    tower.level++;
    // 簡易升級分支：奇數級加傷害，偶數級加射程
    if (tower.level % 2 === 1) {
      tower.damage = Math.floor(tower.damage * 1.3);
    } else {
      tower.range += 15;
      tower.rangeSensor.body.setCircle(tower.range);
    }
    this.soundMgr.playUpgrade();
    this.updateUI();

    const tip = this.add.text(tower.x, tower.y - 40, `升級 Lv.${tower.level}`, { fontSize: '14px', fill: '#88ff88' }).setOrigin(0.5);
    this.time.delayedCall(700, () => tip.destroy());
  }

  showTowerInfo(tower) {
    const u = tower.unitData;
    const cost = 40 + tower.level * 25;
    this.infoText = this.add.text(20, 90,
      `${u.name}  Lv.${tower.level}\n傷害: ${tower.damage}  距離: ${Math.floor(tower.range)}\n主動: ${u.skill.name}\n升級花費: ${cost}`,
      { fontSize: '16px', fill: '#fff', backgroundColor: '#000000aa', padding: { x: 8, y: 6 } }
    );
  }

  hideTowerInfo() {
    if (this.infoText) this.infoText.destroy();
    this.infoText = null;
  }

  togglePause() {
    this.paused = !this.paused;
    if (this.paused) {
      this.physics.pause();
      this.pauseBtn.setText('繼續');
      this.add.text(640, 300, '已暫停', { fontSize: '48px', fill: '#fff' }).setOrigin(0.5).setName('pauseText');
    } else {
      this.physics.resume();
      this.pauseBtn.setText('暫停');
      const pauseEl = this.children.getByName('pauseText');
      if (pauseEl) pauseEl.destroy();
    }
  }

  toggleSpeed() {
    this.gameSpeed = this.gameSpeed === 1 ? 2 : 1;
    this.physics.world.timeScale = 1 / this.gameSpeed;
    this.time.timeScale = this.gameSpeed;
    this.speedText.setText(`速度: ${this.gameSpeed}x`);
  }

  castUltimate(tower, time) {
    const cd = 45000; // 大招冷卻 45 秒
    if (time - (tower.lastUlt || 0) < cd) {
      const tip = this.add.text(tower.x, tower.y - 50, '大招冷卻中', { fontSize: '14px', fill: '#ff6666' }).setOrigin(0.5);
      this.time.delayedCall(700, () => tip.destroy());
      return;
    }
    tower.lastUlt = time;
    this.soundMgr.playUltimate();

    const id = tower.unitData.id;
    if (id === 'guanyu') this.ultGuanYu(tower);
    else if (id === 'zhaoyun') this.ultZhaoYun(tower);
    else if (id === 'zhangfei') this.ultZhangFei(tower);
    else if (id === 'huangzhong') this.ultHuangZhong(tower);
    else if (id === 'zhugeliang') this.ultZhuGeLiang(tower);
    else if (id === 'zhouyu') this.ultZhouYu(tower);

    const tip = this.add.text(tower.x, tower.y - 50, '大招！', { fontSize: '16px', fill: '#ff4444', fontStyle: 'bold' }).setOrigin(0.5);
    this.time.delayedCall(1000, () => tip.destroy());
  }

  ultGuanYu(tower) {
    // 水淹七軍
    const zone = this.add.circle(tower.x, tower.y, 200, 0x3366aa, 0.3);
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d < 200) {
        e.slowMultiplier = 0.3;
        e.hp -= 15;
      }
    });
    this.time.addEvent({
      delay: 1000,
      repeat: 5,
      callback: () => {
        this.enemies.forEach(e => {
          const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
          if (d < 200) e.hp -= 8;
        });
      }
    });
    this.time.delayedCall(6000, () => {
      zone.destroy();
      this.enemies.forEach(e => { if (e.active) e.slowMultiplier = 1; });
    });
  }

  ultZhaoYun(tower) {
    // 長坂坡
    tower.damage *= 1.8;
    tower.eliteBonus = true;
    this.time.delayedCall(8000, () => {
      tower.damage /= 1.8;
      tower.eliteBonus = false;
    });
    this.add.circle(tower.x, tower.y, 50, 0x4a90d9, 0.5);
  }

  ultZhangFei(tower) {
    // 萬人敵
    const origRange = tower.range;
    const origRate = tower.fireRate;
    tower.range = origRange * 1.6;
    tower.fireRate = origRate * 0.5;
    tower.knockbackPower = 180;
    this.time.delayedCall(6000, () => {
      tower.range = origRange;
      tower.fireRate = origRate;
      tower.knockbackPower = 100;
    });
    this.add.circle(tower.x, tower.y, 80, 0x8b4513, 0.4);
  }

  ultHuangZhong(tower) {
    // 定軍山
    const origRate = tower.fireRate;
    tower.fireRate = origRate * 0.4;
    tower.critChance = 0.6;
    this.time.delayedCall(7000, () => {
      tower.fireRate = origRate;
      tower.critChance = 0;
    });
    this.add.circle(tower.x, tower.y, 60, 0xdaa520, 0.45);
  }

  ultZhuGeLiang(tower) {
    // 八陣圖
    const zone = this.add.circle(tower.x, tower.y, 180, 0x6b4c9a, 0.35);
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d < 180) e.slowMultiplier = 0.2;
    });
    this.time.addEvent({
      delay: 800,
      repeat: 9,
      callback: () => {
        this.enemies.forEach(e => {
          const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
          if (d < 180) e.hp -= 6;
        });
      }
    });
    // 友方增益
    this.towers.forEach(t => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, t.x, t.y);
      if (d < 180 && t !== tower) t.damage *= 1.2;
    });
    this.time.delayedCall(8000, () => {
      zone.destroy();
      this.enemies.forEach(e => { if (e.active) e.slowMultiplier = 1; });
      this.towers.forEach(t => { if (t.damage) t.damage /= 1.2; });
    });
  }

  ultZhouYu(tower) {
    // 赤壁
    const fire = this.add.circle(tower.x, tower.y, 160, 0xff4400, 0.4);
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d < 160) {
        e.slowMultiplier = 0.5;
        e.damageTakenMult = 1.3;
      }
    });
    this.time.addEvent({
      delay: 500,
      repeat: 13,
      callback: () => {
        this.enemies.forEach(e => {
          const d = Phaser.Math.Distance.Between(fire.x, fire.y, e.x, e.y);
          if (d < 160) e.hp -= 7;
        });
      }
    });
    this.time.delayedCall(7000, () => {
      fire.destroy();
      this.enemies.forEach(e => {
        if (e.active) {
          e.slowMultiplier = 1;
          e.damageTakenMult = 1;
        }
      });
    });
  }

  tryAutoSkill(tower, time) {
    const cd = tower.unitData.skill.cooldown;
    if (time - tower.lastSkill < cd) return;

    // 有敵人在範圍內才自動放
    let hasTarget = false;
    this.enemies.forEach(e => {
      if (Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y) < tower.range + 30) {
        hasTarget = true;
      }
    });
    if (!hasTarget) return;

    tower.lastSkill = time;
    if (this.soundMgr) this.soundMgr.playSkill();
    const id = tower.unitData.id;
    if (id === 'guanyu') this.skillGuanYu(tower);
    else if (id === 'zhaoyun') this.skillZhaoYun(tower);
    else if (id === 'zhangfei') this.skillZhangFei(tower);
    else if (id === 'huangzhong') this.skillHuangZhong(tower);
    else if (id === 'zhugeliang') this.skillZhuGeLiang(tower);
    else if (id === 'zhouyu') this.skillZhouYu(tower);

    // 小提示
    const tip = this.add.text(tower.x, tower.y - 36, tower.unitData.skill.name, {
      fontSize: '12px', fill: '#aaddff'
    }).setOrigin(0.5);
    this.time.delayedCall(600, () => tip.destroy());
  }

  castSkill(tower, time) {
    const cd = tower.unitData.skill.cooldown;
    if (time - tower.lastSkill < cd) {
      // 冷卻中提示
      const tip = this.add.text(tower.x, tower.y - 40, '冷卻中', { fontSize: '14px', fill: '#ff6666' }).setOrigin(0.5);
      this.time.delayedCall(600, () => tip.destroy());
      return;
    }
    tower.lastSkill = time;

    const id = tower.unitData.id;
    if (id === 'guanyu') this.skillGuanYu(tower);
    else if (id === 'zhaoyun') this.skillZhaoYun(tower);
    else if (id === 'zhangfei') this.skillZhangFei(tower);
    else if (id === 'huangzhong') this.skillHuangZhong(tower);
    else if (id === 'zhugeliang') this.skillZhuGeLiang(tower);
    else if (id === 'zhouyu') this.skillZhouYu(tower);

    const tip = this.add.text(tower.x, tower.y - 40, tower.unitData.skill.name, { fontSize: '14px', fill: '#ffd700' }).setOrigin(0.5);
    this.time.delayedCall(800, () => tip.destroy());
  }

  skillGuanYu(tower) {
    // 拖刀計：對最近敵人高傷+眩暈
    let target = null;
    let min = tower.range;
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d < min) { min = d; target = e; }
    });
    if (target) {
      target.hp -= 40;
      target.stunned = true;
      this.time.delayedCall(1500, () => { if (target.active) target.stunned = false; });
      this.add.circle(target.x, target.y, 30, 0xc41e3a, 0.6);
    }
  }

  skillZhaoYun(tower) {
    // 七進七出：攻速提升
    const orig = tower.fireRate;
    tower.fireRate = orig * 0.45;
    this.time.delayedCall(4000, () => { tower.fireRate = orig; });
    this.add.circle(tower.x, tower.y, 40, 0x4a90d9, 0.4);
  }

  skillZhangFei(tower) {
    // 當陽橋吼：前方範圍擊退
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d < 140) {
        e.hp -= 20;
        const angle = Phaser.Math.Angle.Between(tower.x, tower.y, e.x, e.y);
        e.body.setVelocity(Math.cos(angle) * 220, Math.sin(angle) * 220);
        this.time.delayedCall(400, () => { if (e.active) e.body.setVelocity(0, 0); });
      }
    });
    this.add.circle(tower.x, tower.y, 140, 0x8b4513, 0.3);
  }

  skillHuangZhong(tower) {
    // 百步穿楊：必中最遠敵人高傷
    let target = null;
    let max = 0;
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d > max && d < tower.range + 40) { max = d; target = e; }
    });
    if (target) {
      target.hp -= 50;
      const line = this.add.line(0, 0, tower.x, tower.y, target.x, target.y, 0xdaa520).setOrigin(0).setLineWidth(3);
      this.time.delayedCall(200, () => line.destroy());
    }
  }

  skillZhuGeLiang(tower) {
    // 墨陣：範圍減速
    const zone = this.add.circle(tower.x, tower.y, 130, 0x6b4c9a, 0.25);
    this.enemies.forEach(e => {
      const d = Phaser.Math.Distance.Between(tower.x, tower.y, e.x, e.y);
      if (d < 130) {
        e.slowMultiplier = 0.4;
        this.time.delayedCall(5000, () => { if (e.active) e.slowMultiplier = 1; });
      }
    });
    this.time.delayedCall(5000, () => zone.destroy());
  }

  skillZhouYu(tower) {
    // 火攻：地面燃燒持續傷害
    const fire = this.add.circle(tower.x, tower.y + 30, 80, 0xe07a3d, 0.35);
    const burn = this.time.addEvent({
      delay: 500,
      repeat: 10,
      callback: () => {
        this.enemies.forEach(e => {
          const d = Phaser.Math.Distance.Between(fire.x, fire.y, e.x, e.y);
          if (d < 80) e.hp -= 4;
        });
      }
    });
    this.time.delayedCall(5500, () => {
      fire.destroy();
      burn.remove();
    });
  }

  startWave() {
    if (this.waveInProgress) return;
    this.wave++;
    this.waveInProgress = true;
    this.waveText.setText(`波次: ${this.wave}`);
    this.startBtn.setAlpha(0.5);

    const count = 6 + this.wave * 2;

    // 敵軍小兵（從右往左）
    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 700, () => this.spawnMinion('enemy'));
    }
    // 我軍小兵（從左往右）
    for (let i = 0; i < count; i++) {
      this.time.delayedCall(i * 700 + 200, () => this.spawnMinion('ally'));
    }

    this.time.delayedCall(count * 700 + 8000, () => {
      this.waveInProgress = false;
      this.startBtn.setAlpha(1);
      this.money += 40 + this.wave * 15;
      this.updateUI();
    });
  }

  spawnMinion(side) {
    const isAlly = side === 'ally';
    const start = isAlly ? this.path[0] : this.path[this.path.length - 1];
    const color = isAlly ? 0x66aaff : 0xff6666;
    const minion = this.add.circle(start.x, start.y, 10, color);
    this.physics.add.existing(minion);

    minion.side = side;
    minion.hp = 20 + this.wave * 4;
    minion.maxHp = minion.hp;
    minion.damage = 4 + this.wave;
    minion.speed = 50;
    minion.pathIndex = isAlly ? 0 : this.path.length - 1;
    minion.pathDir = isAlly ? 1 : -1;

    if (isAlly) this.allies.push(minion);
    else this.enemies.push(minion);
  }

  spawnEnemy() {
    this.enemiesSpawned++;
    const isElite = this.wave >= 3 && this.enemiesSpawned === this.enemiesToSpawn;

    const enemy = this.add.circle(this.path[0].x, this.path[0].y, isElite ? 20 : 14, isElite ? 0xffaa00 : 0xff5555);
    this.physics.add.existing(enemy);
    enemy.path = this.path;
    enemy.pathIndex = 0;
    enemy.speed = isElite ? 60 : 70 + this.wave * 4;
    enemy.hp = isElite ? 80 + this.wave * 20 : 25 + this.wave * 8;
    enemy.maxHp = enemy.hp;
    enemy.reachedEnd = false;
    enemy.skillReady = false;
    enemy.isEliteOrBoss = () => isElite;

    this.enemies.push(enemy);

    if (this.enemiesSpawned >= this.enemiesToSpawn) {
      this.time.delayedCall(3000, () => {
        if (this.enemies.filter(e => e.active).length === 0) {
          this.waveInProgress = false;
          this.startBtn.setAlpha(1);
          this.money += 30 + this.wave * 10;
          this.updateUI();
        }
      });
    }
  }

  updateUI() {
    this.livesText.setText(`生命: ${this.lives}`);
    this.moneyText.setText(`軍餉: ${this.money}`);
  }

  update(time, delta) {
    if (this.paused) return;
    // 清理已死亡單位
    this.allies = this.allies.filter(m => m.active);
    this.enemies = this.enemies.filter(m => m.active);

    // 小兵移動與交戰
    this.updateMinions(this.allies, time);
    this.updateMinions(this.enemies, time);
    this.handleMinionCombat();

    // 武將攻擊敵軍小兵
    this.towers.forEach(tower => {
      this.tryAutoSkill(tower, time);
      if (time - tower.lastFire < tower.fireRate) return;

      this.physics.overlap(tower.rangeSensor, this.enemies, (sensor, enemy) => {
        if (time - tower.lastFire < tower.fireRate) return;
        let dmg = tower.damage;
        if (tower.critChance && Math.random() < tower.critChance) dmg *= 2;
        enemy.hp -= dmg;
        tower.lastFire = time;
        this.soundMgr.playAttack();

        const line = this.add.line(0, 0, tower.x, tower.y, enemy.x, enemy.y, 0xffffaa).setOrigin(0);
        this.time.delayedCall(80, () => line.destroy());

        if (enemy.hp <= 0) {
          this.money += 5;
          this.updateUI();
          enemy.destroy();
        }
      });
    });
  }

  updateMinions(list, time) {
    list.forEach(m => {
      if (!m.active) return;
      const targetIndex = m.pathIndex + m.pathDir;
      if (targetIndex < 0 || targetIndex >= this.path.length) {
        // 到達終點
        if (m.side === 'enemy') {
          this.lives--;
          this.updateUI();
          if (this.lives <= 0) {
            this.add.text(640, 300, '遊戲結束', { fontSize: '64px', fill: '#ff4444' }).setOrigin(0.5);
            this.scene.pause();
          }
        }
        m.destroy();
        return;
      }
      const target = this.path[targetIndex];
      const angle = Phaser.Math.Angle.Between(m.x, m.y, target.x, target.y);
      m.body.setVelocity(Math.cos(angle) * m.speed, Math.sin(angle) * m.speed);
      if (Phaser.Math.Distance.Between(m.x, m.y, target.x, target.y) < 12) {
        m.pathIndex = targetIndex;
      }
    });
  }

  handleMinionCombat() {
    this.allies.forEach(ally => {
      this.enemies.forEach(enemy => {
        if (!ally.active || !enemy.active) return;
        const d = Phaser.Math.Distance.Between(ally.x, ally.y, enemy.x, enemy.y);
        if (d < 28) {
          ally.hp -= enemy.damage * 0.016;
          enemy.hp -= ally.damage * 0.016;
          if (Math.random() < 0.15) this.soundMgr.playHit();
          ally.body.setVelocity(0, 0);
          enemy.body.setVelocity(0, 0);
          if (ally.hp <= 0) ally.destroy();
          if (enemy.hp <= 0) {
            this.money += 3;
            enemy.destroy();
          }
        }
      });
    });
  }
}
