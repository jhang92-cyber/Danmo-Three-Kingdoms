// 關卡資料（支援最多 1000 關）
// 前 5 關為手動設計，之後由程式生成

const HANDCRAFTED = [
  {
    id: 1,
    name: '教學關・黃巾之亂',
    path: [
      { x: 80, y: 360 },
      { x: 400, y: 280 },
      { x: 800, y: 420 },
      { x: 1200, y: 360 }
    ],
    spots: [
      { x: 250, y: 300 },
      { x: 600, y: 350 },
      { x: 950, y: 300 }
    ],
    waves: 3,
    description: '簡單單路徑，熟悉操作'
  },
  {
    id: 2,
    name: '虎牢關',
    path: [
      { x: 60, y: 300 },
      { x: 280, y: 180 },
      { x: 550, y: 380 },
      { x: 850, y: 200 },
      { x: 1220, y: 300 }
    ],
    spots: [
      { x: 200, y: 260 },
      { x: 420, y: 320 },
      { x: 680, y: 240 },
      { x: 900, y: 360 },
      { x: 1080, y: 260 }
    ],
    waves: 6,
    description: '有瓶頸的單路徑'
  },
  {
    id: 3,
    name: '官渡之戰',
    path: [
      { x: 50, y: 200 },
      { x: 300, y: 400 },
      { x: 600, y: 150 },
      { x: 900, y: 450 },
      { x: 1230, y: 280 }
    ],
    spots: [
      { x: 180, y: 320 },
      { x: 450, y: 250 },
      { x: 750, y: 350 },
      { x: 1000, y: 220 }
    ],
    waves: 8,
    description: '路徑起伏較大'
  },
  {
    id: 4,
    name: '赤壁之戰',
    path: [
      { x: 40, y: 400 },
      { x: 250, y: 200 },
      { x: 500, y: 450 },
      { x: 750, y: 180 },
      { x: 1000, y: 400 },
      { x: 1240, y: 250 }
    ],
    spots: [
      { x: 150, y: 300 },
      { x: 380, y: 380 },
      { x: 620, y: 280 },
      { x: 850, y: 320 },
      { x: 1080, y: 220 }
    ],
    waves: 10,
    description: '較長路徑，適合遠程'
  },
  {
    id: 5,
    name: '夷陵之戰',
    path: [
      { x: 60, y: 250 },
      { x: 200, y: 400 },
      { x: 400, y: 180 },
      { x: 650, y: 420 },
      { x: 850, y: 200 },
      { x: 1050, y: 380 },
      { x: 1230, y: 280 }
    ],
    spots: [
      { x: 140, y: 340 },
      { x: 320, y: 260 },
      { x: 520, y: 360 },
      { x: 740, y: 280 },
      { x: 940, y: 340 },
      { x: 1120, y: 220 }
    ],
    waves: 12,
    description: '多轉折，考驗佈局'
  }
];

// 用種子生成可重複的隨機數
function seededRandom(seed) {
  let s = Math.abs(seed) % 2147483647 || 1;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// 限制數值範圍
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// 兩點距離
function dist(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

// 路徑風格
const PATH_STYLES = ['gentle', 'zigzag', 's-curve', 'bottleneck', 'wide'];

function generatePath(rand, style, pointCount) {
  const path = [];
  const startY = 180 + rand() * 280;
  path.push({ x: 50, y: Math.round(startY) });

  const usableWidth = 1180;
  const step = usableWidth / (pointCount - 1);

  for (let i = 1; i < pointCount; i++) {
    const x = 50 + i * step;
    let y;

    if (style === 'gentle') {
      y = path[i - 1].y + (rand() - 0.5) * 120;
    } else if (style === 'zigzag') {
      const dir = i % 2 === 0 ? 1 : -1;
      y = 320 + dir * (80 + rand() * 140);
    } else if (style === 's-curve') {
      const t = i / (pointCount - 1);
      y = 320 + Math.sin(t * Math.PI * 2) * (100 + rand() * 80);
    } else if (style === 'bottleneck') {
      const mid = Math.floor(pointCount / 2);
      const tightness = Math.abs(i - mid) / mid;
      y = 320 + (rand() - 0.5) * 180 * tightness;
    } else {
      // wide
      y = path[i - 1].y + (rand() - 0.5) * 200;
    }

    y = clamp(y, 140, 500);
    path.push({ x: Math.round(x), y: Math.round(y) });
  }

  // 確保終點在合理位置
  path[path.length - 1].x = 1240;
  path[path.length - 1].y = clamp(path[path.length - 1].y, 200, 450);

  return path;
}

// 沿路徑生成放置點（避開重疊、離路徑適中）
function generateSpots(rand, path, count) {
  const spots = [];
  const minSpotDist = 90;
  const minPathDist = 40;
  const maxPathDist = 110;

  // 在路徑上均勻取樣位置
  const samples = [];
  for (let i = 0; i < path.length - 1; i++) {
    const a = path[i], b = path[i + 1];
    const segLen = dist(a, b);
    const steps = Math.max(1, Math.floor(segLen / 80));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      samples.push({
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        seg: i
      });
    }
  }

  // 嘗試放置
  const used = [];
  let attempts = 0;
  while (spots.length < count && attempts < count * 30) {
    attempts++;
    const sample = samples[Math.floor(rand() * samples.length)];
    const side = rand() > 0.5 ? 1 : -1;
    const offset = minPathDist + rand() * (maxPathDist - minPathDist);
    const perpAngle = Math.atan2(
      path[sample.seg + 1].y - path[sample.seg].y,
      path[sample.seg + 1].x - path[sample.seg].x
    ) + Math.PI / 2;

    const spot = {
      x: Math.round(sample.x + Math.cos(perpAngle) * offset * side),
      y: Math.round(sample.y + Math.sin(perpAngle) * offset * side)
    };

    // 邊界檢查
    if (spot.x < 80 || spot.x > 1200 || spot.y < 100 || spot.y > 560) continue;

    // 與其他放置點距離檢查
    let tooClose = false;
    for (const u of used) {
      if (dist(spot, u) < minSpotDist) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;

    spots.push(spot);
    used.push(spot);
  }

  // 若不足則退回較寬鬆條件補足
  while (spots.length < count) {
    const sample = samples[Math.floor(rand() * samples.length)];
    spots.push({
      x: Math.round(clamp(sample.x + (rand() - 0.5) * 80, 100, 1180)),
      y: Math.round(clamp(sample.y + (rand() - 0.5) * 100, 120, 540))
    });
  }

  return spots;
}

function generateLevel(id) {
  const rand = seededRandom(id * 9973 + 42);

  // 難度曲線（更平滑）
  const difficulty = Math.min(1 + Math.floor((id - 6) / 15), 10);
  const waves = Math.min(6 + Math.floor((id - 6) / 8) + Math.floor(rand() * 3), 28);

  // 路徑點數隨難度微增
  const pointCount = 5 + Math.min(Math.floor((id - 6) / 40), 3) + Math.floor(rand() * 2);

  // 風格輪替 + 隨機
  const styleIdx = (id + Math.floor(rand() * 2)) % PATH_STYLES.length;
  const style = PATH_STYLES[styleIdx];

  const path = generatePath(rand, style, pointCount);

  // 放置點數量
  const spotCount = clamp(4 + Math.floor((id - 6) / 25) + Math.floor(rand() * 2), 4, 8);
  const spots = generateSpots(rand, path, spotCount);

  const battleNames = ['黃巾', '虎牢', '官渡', '赤壁', '夷陵', '合肥', '樊城', '街亭', '漢中', '定軍', '白帝', '江陵', '襄陽', '壽春', '許昌', '長坂', '新野', '博望', '渭南', '潼關'];
  const nameBase = battleNames[(id - 1) % battleNames.length];
  const name = id <= 15 ? `${nameBase}之戰` : `第 ${id} 關・${nameBase}`;

  const styleName = {
    gentle: '平緩',
    zigzag: '折線',
    's-curve': 'S形',
    bottleneck: '瓶頸',
    wide: '寬闊'
  }[style] || '';

  return {
    id,
    name,
    path,
    spots,
    waves,
    description: `難度 ${difficulty}・${styleName}・${waves} 波`
  };
}

// 取得指定關卡（1-based）
export function getLevel(id) {
  if (id >= 1 && id <= HANDCRAFTED.length) {
    return HANDCRAFTED[id - 1];
  }
  if (id >= 1 && id <= 1000) {
    return generateLevel(id);
  }
  return null;
}

export function getTotalLevels() {
  return 1000;
}

export function getHandcraftedCount() {
  return HANDCRAFTED.length;
}
