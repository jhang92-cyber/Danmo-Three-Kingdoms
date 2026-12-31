// 墨三國 - MVP 單位資料
export const UNITS = {
  guanyu: {
    id: 'guanyu',
    name: '關羽',
    type: '武將',
    range: 220,
    damage: 20,          // 18 → 20
    fireRate: 900,
    cost: 60,
    color: 0xc41e3a,
    shape: 'diamond',
    skill: { name: '拖刀計', cooldown: 12000, desc: '高傷+眩暈' }
  },
  zhaoyun: {
    id: 'zhaoyun',
    name: '趙雲',
    type: '武將',
    range: 160,
    damage: 11,          // 12 → 11
    fireRate: 550,
    cost: 55,            // 50 → 55
    color: 0x4a90d9,
    shape: 'circle',
    skill: { name: '七進七出', cooldown: 15000, desc: '攻速提升' }
  },
  zhangfei: {
    id: 'zhangfei',
    name: '張飛',
    type: '武將',
    range: 130,          // 110 → 130
    damage: 15,
    fireRate: 700,
    cost: 55,
    color: 0x8b4513,
    shape: 'square',
    skill: { name: '當陽橋吼', cooldown: 14000, desc: '範圍擊退' }
  },
  huangzhong: {
    id: 'huangzhong',
    name: '黃忠',
    type: '武將',
    range: 280,
    damage: 24,          // 22 → 24
    fireRate: 1000,      // 1100 → 1000
    cost: 70,
    color: 0xdaa520,
    shape: 'triangle',
    skill: { name: '百步穿楊', cooldown: 10000, desc: '必中高傷' }
  },
  zhugeliang: {
    id: 'zhugeliang',
    name: '諸葛亮',
    type: '文將',
    range: 200,
    damage: 10,
    fireRate: 800,
    cost: 65,
    color: 0x6b4c9a,
    shape: 'hexagon',
    skill: { name: '墨陣', cooldown: 13000, desc: '範圍減速' }  // 16000 → 13000
  },
  zhouyu: {
    id: 'zhouyu',
    name: '周瑜',
    type: '文將',
    range: 190,
    damage: 11,          // 9 → 11
    fireRate: 750,
    cost: 60,
    color: 0xe07a3d,
    shape: 'star',
    skill: { name: '火攻', cooldown: 13000, desc: '地面燃燒' }
  }
};

export const UNIT_LIST = Object.values(UNITS);
