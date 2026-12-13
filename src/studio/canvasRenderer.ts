import {
  CAST,
  PALETTE,
  clamp,
  drawChar,
  drawLowerThird,
  drawNewspaperDoc,
  drawPopLabel,
  drawRedMarkerRing,
  drawSpeechThoughtBubble,
  drawStamp,
  drawTagBadge,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seededRand,
} from './charAndProps';
import type { PhraseCue, ShotLocation } from './types';

export const REF_W = 1080;
export const REF_H = 1920;
const OVERSCAN_X = 420;
const OVERSCAN_Y = 260;

interface CachedSet {
  bg: HTMLCanvasElement;
  nightMask?: HTMLCanvasElement;
  glowMap?: HTMLCanvasElement;
}

const setCache = new Map<string, CachedSet>();

function getOrBuildSet(key: string, builder: () => CachedSet): CachedSet {
  const existing = setCache.get(key);
  if (existing) {
    setCache.delete(key);
    setCache.set(key, existing);
    return existing;
  }
  if (setCache.size >= 10) {
    const oldest = setCache.keys().next().value;
    if (oldest !== undefined) setCache.delete(oldest);
  }
  const built = builder();
  setCache.set(key, built);
  return built;
}

function makeOffscreen(w = REF_W + OVERSCAN_X * 2, h = REF_H + OVERSCAN_Y * 2): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawPaperSpeckles(ctx: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  const rng = seededRand(seed);
  ctx.save();
  for (let i = 0; i < 360; i++) {
    ctx.fillStyle = rng() > 0.5 ? 'rgba(24,22,27,0.035)' : 'rgba(255,255,255,0.22)';
    const x = rng() * w;
    const y = rng() * h;
    const r = 1 + rng() * 2.5;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function buildHomeSet(): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  const H = bg.height;
  ctx.translate(OVERSCAN_X, OVERSCAN_Y);

  // Warm patterned wallpaper
  ctx.fillStyle = '#E6D6BC';
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, H);
  ctx.strokeStyle = 'rgba(130, 102, 72, 0.16)';
  ctx.lineWidth = 6;
  for (let x = -380; x < REF_W + 380; x += 68) {
    ctx.beginPath();
    ctx.moveTo(x, -OVERSCAN_Y);
    ctx.lineTo(x, 1480);
    ctx.stroke();
  }

  // Wood wainscot + plank floor
  ctx.fillStyle = '#7C5438';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-OVERSCAN_X, 1180, W, 300);
  ctx.strokeRect(-OVERSCAN_X, 1180, W, 300);

  ctx.fillStyle = '#9C6B46';
  ctx.fillRect(-OVERSCAN_X, 1480, W, 700);
  ctx.strokeRect(-OVERSCAN_X, 1480, W, 700);
  for (let py = 1540; py < 2050; py += 65) {
    ctx.beginPath();
    ctx.moveTo(-OVERSCAN_X, py);
    ctx.lineTo(REF_W + OVERSCAN_X, py);
    ctx.stroke();
  }

  // Window left
  ctx.fillStyle = '#1E2D4D';
  ctx.fillRect(90, 320, 290, 460);
  ctx.strokeRect(90, 320, 290, 460);
  // Moon & stars
  ctx.fillStyle = PALETTE.CREAM;
  ctx.beginPath();
  ctx.arc(170, 410, 32, 0, Math.PI * 2);
  ctx.fill();
  // Window mullions
  ctx.strokeStyle = '#D9CBB8';
  ctx.lineWidth = 10;
  ctx.strokeRect(90, 320, 290, 460);
  ctx.beginPath();
  ctx.moveTo(235, 320);
  ctx.lineTo(235, 780);
  ctx.moveTo(90, 550);
  ctx.lineTo(380, 550);
  ctx.stroke();

  // Bookshelf center-left
  ctx.fillStyle = '#6A452C';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(110, 910, 250, 570);
  ctx.strokeRect(110, 910, 250, 570);
  const bCols = [PALETTE.RED, PALETTE.GOLD, PALETTE.SKY, PALETTE.GREEN, PALETTE.ORANGE];
  for (let row = 0; row < 3; row++) {
    const sy = 935 + row * 145;
    ctx.fillStyle = '#4E311E';
    ctx.fillRect(124, sy + 95, 222, 16);
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = bCols[(row + b) % bCols.length];
      ctx.fillRect(132 + b * 34, sy + 18, 28, 77);
      ctx.strokeRect(132 + b * 34, sy + 18, 28, 77);
    }
  }

  // Rug
  ctx.fillStyle = '#A8483B';
  ctx.beginPath();
  ctx.ellipse(540, 1650, 420, 88, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Standing lamp
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(450, 1490);
  ctx.lineTo(450, 920);
  ctx.stroke();
  ctx.fillStyle = '#F7DCA1';
  ctx.beginPath();
  ctx.moveTo(390, 920);
  ctx.lineTo(510, 920);
  ctx.lineTo(485, 830);
  ctx.lineTo(415, 830);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Night mask + glow
  const nightMask = makeOffscreen();
  const nm = nightMask.getContext('2d')!;
  nm.fillStyle = 'rgba(76, 92, 160, 0.36)';
  nm.fillRect(0, 0, W, H);
  nm.globalCompositeOperation = 'destination-out';
  const g1 = nm.createRadialGradient(OVERSCAN_X + 450, OVERSCAN_Y + 900, 40, OVERSCAN_X + 450, OVERSCAN_Y + 900, 480);
  g1.addColorStop(0, 'rgba(0,0,0,0.95)');
  g1.addColorStop(1, 'rgba(0,0,0,0)');
  nm.fillStyle = g1;
  nm.beginPath();
  nm.arc(OVERSCAN_X + 450, OVERSCAN_Y + 900, 480, 0, Math.PI * 2);
  nm.fill();

  const glowMap = makeOffscreen();
  const gm = glowMap.getContext('2d')!;
  const gg = gm.createRadialGradient(OVERSCAN_X + 450, OVERSCAN_Y + 890, 10, OVERSCAN_X + 450, OVERSCAN_Y + 890, 260);
  gg.addColorStop(0, 'rgba(255, 217, 138, 0.55)');
  gg.addColorStop(1, 'rgba(255, 217, 138, 0)');
  gm.fillStyle = gg;
  gm.beginPath();
  gm.arc(OVERSCAN_X + 450, OVERSCAN_Y + 890, 260, 0, Math.PI * 2);
  gm.fill();

  return { bg, nightMask, glowMap };
}

function buildMansionGateSet(): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  const H = bg.height;
  ctx.translate(OVERSCAN_X, OVERSCAN_Y);

  // Dusk twilight sky
  const sky = ctx.createLinearGradient(0, -OVERSCAN_Y, 0, 1200);
  sky.addColorStop(0, '#221C42');
  sky.addColorStop(0.55, '#6A4C7C');
  sky.addColorStop(1, '#E09F7D');
  ctx.fillStyle = sky;
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, 1500);

  // Stars + Crescent moon
  const rng = seededRand(404);
  ctx.fillStyle = PALETTE.CREAM;
  for (let i = 0; i < 45; i++) {
    ctx.beginPath();
    ctx.arc(rng() * 1100 - 20, rng() * 620, 1.5 + rng() * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath();
  ctx.arc(820, 310, 56, 0, Math.PI * 2);
  ctx.fill();

  // Distant cypress trees
  ctx.fillStyle = '#1D332B';
  for (let cx = -120; cx < 1200; cx += 130) {
    ctx.beginPath();
    ctx.ellipse(cx, 1020, 52, 220, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Grand luxury mansion silhouette & lit windows
  ctx.fillStyle = '#F2E7D5';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(160, 620, 760, 580);
  ctx.strokeRect(160, 620, 760, 580);
  // Roof pediment
  ctx.fillStyle = '#384666';
  ctx.beginPath();
  ctx.moveTo(120, 620);
  ctx.lineTo(540, 440);
  ctx.lineTo(960, 620);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Columns
  ctx.fillStyle = '#FFF7EA';
  for (let c = 0; c < 4; c++) {
    ctx.fillRect(280 + c * 158, 690, 38, 510);
    ctx.strokeRect(280 + c * 158, 690, 38, 510);
  }
  // Glowing mansion windows
  ctx.fillStyle = '#FFD166';
  for (let wx = 210; wx <= 820; wx += 155) {
    ctx.fillRect(wx, 720, 58, 110);
    ctx.strokeRect(wx, 720, 58, 110);
  }

  // Cobblestone driveway
  ctx.fillStyle = '#535461';
  ctx.fillRect(-OVERSCAN_X, 1200, W, 980);
  ctx.strokeStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.moveTo(-OVERSCAN_X, 1200);
  ctx.lineTo(REF_W + OVERSCAN_X, 1200);
  ctx.stroke();

  // Stone gate pillars
  ctx.fillStyle = '#C9B9A6';
  ctx.fillRect(90, 880, 110, 540);
  ctx.strokeRect(90, 880, 110, 540);
  ctx.fillRect(880, 880, 110, 540);
  ctx.strokeRect(880, 880, 110, 540);
  // Gold lamps on pillars
  ctx.fillStyle = PALETTE.GOLD;
  ctx.beginPath();
  ctx.arc(145, 855, 28, 0, Math.PI * 2);
  ctx.arc(935, 855, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const glowMap = makeOffscreen();
  const gm = glowMap.getContext('2d')!;
  [145, 935].forEach((lx) => {
    const g = gm.createRadialGradient(OVERSCAN_X + lx, OVERSCAN_Y + 855, 10, OVERSCAN_X + lx, OVERSCAN_Y + 855, 220);
    g.addColorStop(0, 'rgba(255, 217, 138, 0.6)');
    g.addColorStop(1, 'rgba(255, 217, 138, 0)');
    gm.fillStyle = g;
    gm.beginPath();
    gm.arc(OVERSCAN_X + lx, OVERSCAN_Y + 855, 220, 0, Math.PI * 2);
    gm.fill();
  });

  return { bg, glowMap };
}

function buildFoyerOrDiningSet(mode: 'foyer' | 'dining'): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  const H = bg.height;
  ctx.translate(OVERSCAN_X, OVERSCAN_Y);

  // Luxury striped mansion wall
  ctx.fillStyle = mode === 'foyer' ? '#3B2538' : '#26364F';
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, 1480);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = -380; x < REF_W + 380; x += 72) {
    ctx.fillRect(x, -OVERSCAN_Y, 32, 1480);
  }

  // Wood wainscot + marble/wood floor
  ctx.fillStyle = '#4B3022';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-OVERSCAN_X, 1180, W, 300);
  ctx.strokeRect(-OVERSCAN_X, 1180, W, 300);

  ctx.fillStyle = mode === 'foyer' ? '#E6DAC8' : '#5E3D29';
  ctx.fillRect(-OVERSCAN_X, 1480, W, 700);
  ctx.strokeRect(-OVERSCAN_X, 1480, W, 700);

  if (mode === 'foyer') {
    // Red grand carpet
    ctx.fillStyle = '#9E1F2E';
    ctx.beginPath();
    ctx.moveTo(390, 1480);
    ctx.lineTo(690, 1480);
    ctx.lineTo(840, 1950);
    ctx.lineTo(240, 1950);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tall portrait frame
    ctx.fillStyle = PALETTE.GOLD;
    ctx.fillRect(360, 480, 360, 420);
    ctx.strokeRect(360, 480, 360, 420);
    ctx.fillStyle = '#2B3A55';
    ctx.fillRect(390, 510, 300, 360);
    ctx.strokeRect(390, 510, 300, 360);
  } else {
    // Tall arched night window behind dining table
    ctx.fillStyle = '#121B36';
    ctx.beginPath();
    ctx.roundRect(350, 360, 380, 560, [190, 190, 12, 12]);
    ctx.fill();
    ctx.strokeStyle = PALETTE.GOLD;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.fillStyle = PALETTE.CREAM;
    ctx.beginPath();
    ctx.arc(600, 520, 36, 0, Math.PI * 2);
    ctx.fill();
  }

  // Crystal chandelier
  ctx.strokeStyle = PALETTE.GOLD;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(540, -100);
  ctx.lineTo(540, 260);
  ctx.stroke();
  ctx.fillStyle = PALETTE.GOLD;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(540, 270, 190, 36, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let cx = 390; cx <= 690; cx += 75) {
    ctx.fillStyle = '#FFF3C8';
    ctx.beginPath();
    ctx.arc(cx, 240, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  const nightMask = makeOffscreen();
  const nm = nightMask.getContext('2d')!;
  nm.fillStyle = mode === 'dining' ? 'rgba(60, 74, 145, 0.44)' : 'rgba(76, 92, 160, 0.28)';
  nm.fillRect(0, 0, W, H);
  nm.globalCompositeOperation = 'destination-out';
  const cg = nm.createRadialGradient(OVERSCAN_X + 540, OVERSCAN_Y + 950, 80, OVERSCAN_X + 540, OVERSCAN_Y + 950, 620);
  cg.addColorStop(0, 'rgba(0,0,0,0.92)');
  cg.addColorStop(1, 'rgba(0,0,0,0)');
  nm.fillStyle = cg;
  nm.beginPath();
  nm.arc(OVERSCAN_X + 540, OVERSCAN_Y + 950, 620, 0, Math.PI * 2);
  nm.fill();

  const glowMap = makeOffscreen();
  const gm = glowMap.getContext('2d')!;
  const gg = gm.createRadialGradient(OVERSCAN_X + 540, OVERSCAN_Y + 260, 20, OVERSCAN_X + 540, OVERSCAN_Y + 260, 360);
  gg.addColorStop(0, 'rgba(255, 232, 165, 0.55)');
  gg.addColorStop(1, 'rgba(255, 232, 165, 0)');
  gm.fillStyle = gg;
  gm.beginPath();
  gm.arc(OVERSCAN_X + 540, OVERSCAN_Y + 260, 360, 0, Math.PI * 2);
  gm.fill();

  return { bg, nightMask, glowMap };
}

function buildOfficeOrBoardSet(mode: 'office' | 'board'): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  ctx.translate(OVERSCAN_X, OVERSCAN_Y);

  ctx.fillStyle = mode === 'office' ? '#2E3E66' : '#263238';
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, 1480);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = -380; x < REF_W + 380; x += 64) {
    ctx.fillRect(x, -OVERSCAN_Y, 28, 1480);
  }

  ctx.fillStyle = '#4B3222';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-OVERSCAN_X, 1220, W, 260);
  ctx.strokeRect(-OVERSCAN_X, 1220, W, 260);
  ctx.fillStyle = '#6B4830';
  ctx.fillRect(-OVERSCAN_X, 1480, W, 700);
  ctx.strokeRect(-OVERSCAN_X, 1480, W, 700);

  if (mode === 'board') {
    // Wood-framed chalkboard
    ctx.fillStyle = '#7C5438';
    ctx.fillRect(90, 340, 900, 620);
    ctx.strokeRect(90, 340, 900, 620);
    ctx.fillStyle = '#2F5A46';
    ctx.fillRect(120, 370, 840, 560);
    ctx.strokeRect(120, 370, 840, 560);
  } else {
    // Office window + wall clock
    ctx.fillStyle = '#15203B';
    ctx.fillRect(660, 360, 300, 440);
    ctx.strokeRect(660, 360, 300, 440);
    ctx.fillStyle = PALETTE.CREAM;
    ctx.beginPath();
    ctx.arc(260, 460, 64, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(260, 460);
    ctx.lineTo(260, 418);
    ctx.moveTo(260, 460);
    ctx.lineTo(294, 468);
    ctx.stroke();
  }

  const nightMask = makeOffscreen();
  const nm = nightMask.getContext('2d')!;
  nm.fillStyle = 'rgba(46, 58, 112, 0.48)';
  nm.fillRect(0, 0, W, bg.height);
  nm.globalCompositeOperation = 'destination-out';
  const g = nm.createRadialGradient(OVERSCAN_X + 540, OVERSCAN_Y + 950, 80, OVERSCAN_X + 540, OVERSCAN_Y + 950, 580);
  g.addColorStop(0, 'rgba(0,0,0,0.92)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  nm.fillStyle = g;
  nm.beginPath();
  nm.arc(OVERSCAN_X + 540, OVERSCAN_Y + 950, 580, 0, Math.PI * 2);
  nm.fill();

  return { bg, nightMask };
}

function buildTableSet(): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  const H = bg.height;
  ctx.translate(OVERSCAN_X, OVERSCAN_Y);

  ctx.fillStyle = PALETTE.PARCHMENT;
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, H);
  drawPaperSpeckles(ctx, W, H, 771);

  // Dark green felt strips top and bottom
  ctx.fillStyle = PALETTE.FELT;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, 380);
  ctx.strokeRect(-OVERSCAN_X, -OVERSCAN_Y, W, 380);
  ctx.fillRect(-OVERSCAN_X, 1740, W, 440);
  ctx.strokeRect(-OVERSCAN_X, 1740, W, 440);

  return { bg };
}

function buildVoidSet(): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  const H = bg.height;
  const grad = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 1100);
  grad.addColorStop(0, '#FAF0DA');
  grad.addColorStop(1, '#E9D6B0');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);
  drawPaperSpeckles(ctx, W, H, 314);
  return { bg };
}

function buildBedroomSet(): CachedSet {
  const bg = makeOffscreen();
  const ctx = bg.getContext('2d')!;
  const W = bg.width;
  ctx.translate(OVERSCAN_X, OVERSCAN_Y);

  // Deep teal luxury bedroom walls
  ctx.fillStyle = '#22454B';
  ctx.fillRect(-OVERSCAN_X, -OVERSCAN_Y, W, 1480);
  ctx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let x = -380; x < REF_W + 380; x += 68) {
    ctx.fillRect(x, -OVERSCAN_Y, 30, 1480);
  }

  ctx.fillStyle = '#3B2820';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-OVERSCAN_X, 1480, W, 700);
  ctx.strokeRect(-OVERSCAN_X, 1480, W, 700);

  // Tall curtained night window left
  ctx.fillStyle = '#0D152B';
  ctx.fillRect(90, 420, 320, 620);
  ctx.strokeRect(90, 420, 320, 620);
  // Curtains
  ctx.fillStyle = '#6E1D2B';
  ctx.beginPath();
  ctx.roundRect(65, 405, 86, 670, 18);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(355, 405, 86, 670, 18);
  ctx.fill();
  ctx.stroke();

  // Ornate gold bed headboard center-left
  ctx.fillStyle = PALETTE.GOLD;
  ctx.beginPath();
  ctx.roundRect(140, 1080, 460, 260, [60, 60, 0, 0]);
  ctx.fill();
  ctx.stroke();
  // Bed mattress & silk blanket
  ctx.fillStyle = '#F5EDE0';
  ctx.fillRect(110, 1290, 520, 210);
  ctx.strokeRect(110, 1290, 520, 210);
  ctx.fillStyle = '#6E1D2B';
  ctx.fillRect(110, 1345, 520, 160);
  ctx.strokeRect(110, 1345, 520, 160);

  // Nightstand
  ctx.fillStyle = '#5E3D29';
  ctx.fillRect(650, 1270, 120, 220);
  ctx.strokeRect(650, 1270, 120, 220);

  const nightMask = makeOffscreen();
  const nm = nightMask.getContext('2d')!;
  nm.fillStyle = 'rgba(40, 52, 108, 0.45)';
  nm.fillRect(0, 0, W, bg.height);
  nm.globalCompositeOperation = 'destination-out';
  const cg = nm.createRadialGradient(OVERSCAN_X + 540, OVERSCAN_Y + 1150, 90, OVERSCAN_X + 540, OVERSCAN_Y + 1150, 620);
  cg.addColorStop(0, 'rgba(0,0,0,0.92)');
  cg.addColorStop(1, 'rgba(0,0,0,0)');
  nm.fillStyle = cg;
  nm.beginPath();
  nm.arc(OVERSCAN_X + 540, OVERSCAN_Y + 1150, 620, 0, Math.PI * 2);
  nm.fill();

  return { bg, nightMask };
}

function getSetForLocation(loc: ShotLocation): CachedSet {
  switch (loc) {
    case 'home':
      return getOrBuildSet('home', buildHomeSet);
    case 'mansion_gate':
      return getOrBuildSet('mansion_gate', buildMansionGateSet);
    case 'foyer':
      return getOrBuildSet('foyer', () => buildFoyerOrDiningSet('foyer'));
    case 'dining':
      return getOrBuildSet('dining', () => buildFoyerOrDiningSet('dining'));
    case 'office':
      return getOrBuildSet('office', () => buildOfficeOrBoardSet('office'));
    case 'board':
      return getOrBuildSet('board', () => buildOfficeOrBoardSet('board'));
    case 'table':
      return getOrBuildSet('table', buildTableSet);
    case 'void':
      return getOrBuildSet('void', buildVoidSet);
    case 'bedroom':
    case 'mirror':
      return getOrBuildSet('bedroom', buildBedroomSet);
    default:
      return getOrBuildSet('home', buildHomeSet);
  }
}

function drawSetLayers(
  ctx: CanvasRenderingContext2D,
  set: CachedSet,
  camX: number,
  camY: number,
  zoom: number,
  drawActors: () => void,
  nightOpacity = 1
) {
  ctx.save();
  ctx.translate(REF_W / 2, REF_H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2 - camX, -REF_H / 2 - camY);

  ctx.drawImage(set.bg, -OVERSCAN_X, -OVERSCAN_Y);
  drawActors();

  if (set.nightMask && nightOpacity > 0) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.globalAlpha = nightOpacity;
    ctx.drawImage(set.nightMask, -OVERSCAN_X, -OVERSCAN_Y);
    ctx.restore();
  }
  if (set.glowMap) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.drawImage(set.glowMap, -OVERSCAN_X, -OVERSCAN_Y);
    ctx.restore();
  }
  ctx.restore();
}

function drawDnaHelixCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  t: number,
  matchPct: number,
  ringProg: number
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-410, -290, 820, 580, 26);
  ctx.fill();
  ctx.stroke();

  // Header bar
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(-406, -286, 812, 74, [22, 22, 0, 0]);
  ctx.fill();
  ctx.fillStyle = PALETTE.SKY;
  ctx.font = '800 28px -apple-system, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('DNA VERİTABANI · KİMLİK EŞLEŞMESİ', -372, -248);

  // Two twin heads inside screen
  [-210, 210].forEach((px, idx) => {
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = idx === 0 ? PALETTE.SKY : PALETTE.GOLD;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(px - 105, -170, 210, 230, 18);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#EBC79C';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(px, -84, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#29201C';
    ctx.beginPath();
    ctx.arc(px, -94, 54, Math.PI, 0);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = idx === 0 ? '#48799B' : '#6E1D2B';
    ctx.beginPath();
    ctx.roundRect(px - 44, -22, 88, 68, 28);
    ctx.fill();
    ctx.stroke();
  });

  // Animated DNA strand between portraits
  ctx.lineWidth = 5;
  for (let i = 0; i < 8; i++) {
    const sy = -140 + i * 28;
    const wave = Math.sin(t * 5 + i * 0.7) * 44;
    ctx.strokeStyle = PALETTE.LIME;
    ctx.beginPath();
    ctx.moveTo(-wave, sy);
    ctx.lineTo(wave, sy);
    ctx.stroke();
    ctx.fillStyle = PALETTE.SKY;
    ctx.beginPath();
    ctx.arc(-wave, sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.PINK;
    ctx.beginPath();
    ctx.arc(wave, sy, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  // Match percentage readout
  ctx.fillStyle = PALETTE.LIME;
  ctx.font = '900 72px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`%${Math.round(matchPct)} EŞLEŞME`, 0, 165);

  if (ringProg > 0) {
    drawRedMarkerRing(ctx, 0, 165, 250, 56, ringProg);
  }
  ctx.restore();
}

export function renderFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  phrases: PhraseCue[],
  totalDuration: number
) {
  ctx.save();
  // Scale physical canvas to logical 1080x1920 portrait coordinate space
  const sx = w / REF_W;
  const sy = h / REF_H;
  ctx.scale(sx, sy);

  // Locate active phrase cue
  let pIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (t < phrases[i].end) {
      pIdx = i;
      break;
    }
  }
  const cur = phrases[pIdx];
  const shotId = cur.shotId;

  // Compute shot start & end across contiguous phrases of same shotId
  let shotStart = cur.start;
  let shotEnd = cur.end;
  for (let i = pIdx - 1; i >= 0 && phrases[i].shotId === shotId; i--) shotStart = phrases[i].start;
  for (let i = pIdx + 1; i < phrases.length && phrases[i].shotId === shotId; i++) shotEnd = phrases[i].end;
  const localT = Math.max(0, t - shotStart);
  const shotDur = Math.max(0.2, shotEnd - shotStart);
  const u = clamp(localT / shotDur);

  // Whip pan transition on major world location cuts
  const whipShots = new Set([4, 5, 10, 13]);
  let whipOffsetX = 0;
  if (whipShots.has(shotId) && localT < 0.14) {
    whipOffsetX = (1 - easeOutCubic(localT / 0.14)) * 1180;
  }

  // Reusable hero & twin states
  const heroBase = { ...CAST.hero };
  const twinBase = { ...CAST.twin };

  // Snapshot buffer for final polaroid freeze (from Shot 15 before 69.95s)
  const polaroidStart = Math.max(shotStart + 1.5, totalDuration - 1.15);
  const inPolaroid = shotId === 15 && t >= polaroidStart;

  const renderWorldShot = (renderT: number) => {
    const lt = Math.max(0, renderT - shotStart);
    const lu = clamp(lt / shotDur);

    if (shotId === 1) {
      // SHOT 1: DNA Testi & Kapıyı Araladı (0.00 - 6.10s)
      const p1 = phrases[0];
      const p2 = phrases[1];
      const splitT = p1.end - shotStart;
      const inPart2 = lt >= splitT;
      const p2u = clamp((lt - splitT) / Math.max(0.2, p2.end - p2.start));
      const doorOpen = inPart2 ? easeOutCubic(clamp((p2u - 0.35) / 0.45)) : 0;

      const set = getSetForLocation('home');
      const camX = inPart2 ? lerp(-40, 80, easeInOutCubic(p2u)) : lerp(-60, -40, lu);
      const camY = 0;
      const zoom = inPart2 ? lerp(1.04, 1.14, p2u) : lerp(1.06, 1.04, lu);

      drawSetLayers(ctx, set, camX, camY, zoom, () => {
        // Mystery golden door on the right
        ctx.save();
        ctx.translate(760, 820);
        // Golden light spill when door opens
        if (doorOpen > 0.02) {
          ctx.fillStyle = `rgba(255, 224, 130, ${0.75 * doorOpen})`;
          ctx.beginPath();
          ctx.moveTo(0, 0);
          ctx.lineTo(185, 0);
          ctx.lineTo(185, 660);
          ctx.lineTo(0, 660);
          ctx.closePath();
          ctx.fill();

          // Diagonal floor light spill
          ctx.fillStyle = `rgba(255, 230, 150, ${0.42 * doorOpen})`;
          ctx.beginPath();
          ctx.moveTo(0, 660);
          ctx.lineTo(185, 660);
          ctx.lineTo(-140, 1020);
          ctx.lineTo(-420, 1020);
          ctx.closePath();
          ctx.fill();
        }
        // Door frame
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 7;
        ctx.strokeRect(0, 0, 185, 660);
        // Hinged door panel swinging open
        ctx.save();
        ctx.scale(1 - doorOpen * 0.82, 1);
        ctx.fillStyle = '#5B3922';
        ctx.fillRect(0, 0, 185, 660);
        ctx.strokeRect(0, 0, 185, 660);
        ctx.fillStyle = PALETTE.GOLD;
        ctx.beginPath();
        ctx.arc(32, 340, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        ctx.restore();

        // Desk & Glowing Laptop
        ctx.save();
        ctx.fillStyle = '#6A452C';
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 6;
        ctx.fillRect(210, 1290, 380, 32);
        ctx.strokeRect(210, 1290, 380, 32);
        ctx.fillRect(240, 1322, 24, 175);
        ctx.strokeRect(240, 1322, 24, 175);
        ctx.fillRect(540, 1322, 24, 175);
        ctx.strokeRect(540, 1322, 24, 175);
        // Laptop
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.roundRect(275, 1185, 130, 100, 10);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = inPart2 ? PALETTE.LIME : PALETTE.SKY;
        ctx.fillRect(286, 1196, 108, 76);
        // DNA kit box on desk
        ctx.fillStyle = PALETTE.WHITE;
        ctx.fillRect(435, 1255, 96, 35);
        ctx.strokeRect(435, 1255, 96, 35);
        ctx.fillStyle = PALETTE.RED;
        ctx.font = '900 18px sans-serif';
        ctx.fillText('DNA', 462, 1279);
        ctx.restore();

        // Hero action: Frame 0 holds DNA swab -> stands -> walks to door -> opens door!
        const walkProg = inPart2 ? clamp(p2u / 0.45) : 0;
        const heroX = lerp(495, 680, easeInOutCubic(walkProg));
        const heroWalk = walkProg > 0 && walkProg < 0.95 ? walkProg * 12 : 0;
        drawChar(
          ctx,
          heroBase,
          {
            x: heroX,
            y: 1500,
            scale: 1.02,
            face: inPart2 ? 0.6 : -0.45,
            sit: !inPart2 && lt < 2.2,
            walkPhase: heroWalk,
            pose: inPart2 ? (p2u > 0.3 ? 'reach' : 'idle') : lt < 1.6 ? 'hold' : 'explain',
            emotion: doorOpen > 0.2 ? 'excited' : inPart2 ? 'shocked' : 'thinking',
            handProp: !inPart2 && lt < 2.2 ? 'swab' : null,
            rimLight: true,
          },
          renderT
        );
      });

      if (lt > 0.5 && lt < 2.8) {
        drawPopLabel(ctx, 'DNA TESTİ', 540, 420, clamp((lt - 0.5) / 0.25), PALETTE.LIME);
      } else if (inPart2 && p2u > 0.35) {
        drawPopLabel(ctx, 'YENİ BİR KAPI', 520, 410, clamp((p2u - 0.35) / 0.25), PALETTE.GOLD);
      }
    } else if (shotId === 2) {
      // SHOT 2: %100 Eşleşme + Milyarder Varis (6.10 - 13.10s)
      const p3 = phrases[2];
      const p4 = phrases[3];
      const splitT = p3.end - shotStart;
      const inPart2 = lt >= splitT;
      const p4u = clamp((lt - splitT) / Math.max(0.2, p4.end - p4.start));
      const set = getSetForLocation('void');

      drawSetLayers(ctx, set, 0, 0, 1.0, () => {
        const matchPct = lerp(42, 100, easeOutCubic(clamp(lt / 1.3)));
        const ringProg = clamp((lt - 1.3) / 0.65);
        drawDnaHelixCard(ctx, 540, 620, renderT, matchPct, ringProg);

        if (inPart2) {
          // Billionaire net worth rolling counter card
          const counterVal = Math.round(lerp(0, 12.5, easeOutCubic(clamp(p4u / 0.65))) * 10) / 10;
          ctx.save();
          ctx.translate(540, 1085);
          ctx.fillStyle = PALETTE.INK;
          ctx.beginPath();
          ctx.roundRect(-360, -90, 720, 180, 22);
          ctx.fill();
          ctx.strokeStyle = PALETTE.GOLD;
          ctx.lineWidth = 6;
          ctx.stroke();

          ctx.fillStyle = PALETTE.GOLD;
          ctx.font = '900 66px Impact, "Arial Black", sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(`$${counterVal.toFixed(1)} MİLYAR`, 0, -18);
          ctx.fillStyle = PALETTE.CREAM;
          ctx.font = '700 26px -apple-system, sans-serif';
          ctx.fillText('MİLYARDER AİLENİN TEK VARİSİ', 0, 46);
          ctx.restore();
        }

        // Hero reacting in lower frame
        drawChar(
          ctx,
          heroBase,
          {
            x: 340,
            y: 1710,
            scale: 1.25,
            face: 0.45,
            pose: inPart2 ? 'celebrate' : 'think',
            emotion: inPart2 ? 'excited' : 'shocked',
          },
          renderT
        );

        // Twin miniature portrait badge on right
        if (inPart2) {
          drawChar(
            ctx,
            twinBase,
            {
              x: 780,
              y: 1710,
              scale: 1.15,
              face: -0.35,
              pose: 'hips',
              emotion: 'confident',
            },
            renderT
          );
          drawLowerThird(ctx, 'MİLYARDER İKİZ', 'AİLENİN TEK VARİSİ', 80, 1185, clamp(p4u / 0.35));
        }
      });

      if (inPart2 && p4u > 0.2) {
        drawStamp(ctx, 'TEK VARİS', 770, 960, lt - splitT - 0.25, -9, PALETTE.RED);
      }
    } else if (shotId === 3) {
      // SHOT 3: Heyecanla Ona Ulaştın (13.10 - 15.05s)
      const set = getSetForLocation('home');
      drawSetLayers(ctx, set, -40, -120, 1.18, () => {
        drawChar(
          ctx,
          heroBase,
          {
            x: 340,
            y: 1680,
            scale: 1.78,
            face: 0.4,
            pose: 'hold',
            emotion: 'excited',
            handProp: 'phone',
            rimLight: true,
          },
          renderT
        );

        // Big chat bubble popup on right
        const msg1 = clamp(u / 0.45);
        const msg2 = clamp((u - 0.5) / 0.35);
        if (msg1 > 0) {
          drawSpeechThoughtBubble(ctx, 'Merhaba! Ben ikizinim!', 740, 740, 560, 1020, msg1, false);
        }
        if (msg2 > 0) {
          drawSpeechThoughtBubble(ctx, 'Hemen malikaneye gel!', 760, 920, 560, 1020, msg2, false);
        }
      });
      drawPopLabel(ctx, 'MESAJ GÖNDERİLDİ', 540, 340, clamp(u / 0.3), PALETTE.LIME);
    } else if (shotId === 4) {
      // SHOT 4: Lüks Malikaneye Davet & Masal Gibi Varış (15.05 - 20.40s)
      const set = getSetForLocation('mansion_gate');
      const camY = lerp(80, -40, easeInOutCubic(u));
      const zoom = lerp(1.02, 1.12, u);
      const gateOpen = easeOutCubic(clamp((u - 0.42) / 0.32));

      drawSetLayers(ctx, set, 0, camY, zoom, () => {
        // Wrought-iron gate halves swinging open
        ctx.save();
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 8;
        [-1, 1].forEach((side) => {
          ctx.save();
          const pivotX = side === -1 ? 200 : 880;
          ctx.translate(pivotX, 1180);
          ctx.scale((1 - gateOpen * 0.85) * side, 1);
          ctx.fillStyle = '#1E1B24';
          for (let bar = 0; bar < 7; bar++) {
            ctx.fillRect(bar * 48, -220, 10, 440);
          }
          ctx.fillRect(0, -140, 340, 14);
          ctx.fillRect(0, 140, 340, 14);
          ctx.restore();
        });
        ctx.restore();

        // Dreamy fairy-tale firefly sparkles ("masalın içinde sandın")
        const rng = seededRand(882);
        for (let i = 0; i < 18; i++) {
          const fx = 140 + rng() * 800;
          const fy = 420 + rng() * 760 - ((renderT * 28 + i * 20) % 90);
          const alpha = (0.4 + 0.5 * Math.sin(renderT * 4 + i)) * clamp((u - 0.3) / 0.3);
          ctx.fillStyle = `rgba(255, 224, 130, ${Math.max(0, alpha)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, 7, 0, Math.PI * 2);
          ctx.fill();
        }

        // Hero walking up driveway carrying bag
        const heroX = lerp(140, 540, easeOutCubic(u));
        const heroY = lerp(1640, 1480, u);
        const heroS = lerp(1.05, 0.86, u);
        drawChar(
          ctx,
          heroBase,
          {
            x: heroX,
            y: heroY,
            scale: heroS,
            face: 0.35,
            walkPhase: u < 0.92 ? lt * 8.5 : 0,
            pose: 'hold',
            emotion: 'happy',
            handProp: 'bag',
            rimLight: true,
          },
          renderT
        );
      });

      drawTagBadge(ctx, 'LÜKS MALİKANE · ÖZEL DAVET', 70, 1660, clamp(u / 0.25));
      if (u > 0.55) {
        drawPopLabel(ctx, 'BİR MASAL GİBİ', 540, 320, clamp((u - 0.55) / 0.25), PALETTE.GOLD);
      }
    } else if (shotId === 5) {
      // SHOT 5: Kapıda Karşılama & Sarılma (20.40 - 24.90s)
      const set = getSetForLocation('foyer');
      const hugT = clamp((u - 0.28) / 0.25);
      const sepT = clamp((u - 0.65) / 0.25);
      const zoom = lerp(1.0, 1.09, u);

      drawSetLayers(ctx, set, 0, 20, zoom, () => {
        const approach = easeInOutCubic(hugT) * (1 - easeInOutCubic(sepT) * 0.65);
        const hx = lerp(310, 488, approach);
        const tx = lerp(770, 592, approach);
        const isHugging = hugT > 0.45 && sepT < 0.4;

        drawChar(
          ctx,
          heroBase,
          {
            x: hx,
            y: 1580,
            scale: 1.08,
            face: 0.7,
            walkPhase: hugT > 0.05 && hugT < 0.9 ? lt * 8 : 0,
            pose: isHugging ? 'hug' : 'wave',
            emotion: 'happy',
            rimLight: true,
          },
          renderT
        );

        drawChar(
          ctx,
          twinBase,
          {
            x: tx,
            y: 1580,
            scale: 1.08,
            face: -0.7,
            walkPhase: hugT > 0.05 && hugT < 0.9 ? lt * 8 : 0,
            pose: isHugging ? 'hug' : sepT > 0.3 ? 'explain' : 'present_left',
            emotion: 'smile',
            rimLight: true,
          },
          renderT
        );

        if (sepT > 0.2) {
          drawSpeechThoughtBubble(
            ctx,
            'Yıllardır seni arıyordum!',
            680,
            920,
            tx,
            1160,
            clamp((sepT - 0.2) / 0.35),
            false
          );
        }
      });
    } else if (shotId === 6) {
      // SHOT 6: Şerefine Büyük Yemek (24.90 - 28.05s)
      const set = getSetForLocation('dining');
      drawSetLayers(ctx, set, 0, 30, lerp(1.0, 1.06, u), () => {
        // Hero & twin seated across grand candlelit table
        drawChar(
          ctx,
          heroBase,
          {
            x: 270,
            y: 1620,
            scale: 1.02,
            face: 0.75,
            sit: true,
            pose: u > 0.7 ? 'hold' : 'idle',
            emotion: 'happy',
            handProp: u > 0.7 ? 'wine' : null,
            rimLight: true,
          },
          renderT
        );

        drawChar(
          ctx,
          twinBase,
          {
            x: 810,
            y: 1620,
            scale: 1.02,
            face: -0.75,
            sit: true,
            pose: u < 0.68 ? 'pour' : 'celebrate',
            emotion: 'smile',
            handProp: u < 0.68 ? 'decanter' : 'wine',
            rimLight: true,
          },
          renderT
        );

        // Long banquet table
        ctx.save();
        ctx.fillStyle = '#FAF3E3';
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(210, 1345, 660, 130, 16);
        ctx.fill();
        ctx.stroke();

        // Silver candelabra with flickering flames
        ctx.fillStyle = PALETTE.GOLD;
        ctx.fillRect(532, 1230, 16, 115);
        ctx.strokeRect(532, 1230, 16, 115);
        ctx.fillRect(480, 1248, 120, 14);
        [485, 540, 595].forEach((fx, i) => {
          const flick = Math.sin(renderT * 14 + i) * 3;
          ctx.fillStyle = '#FF9A3C';
          ctx.beginPath();
          ctx.ellipse(fx + flick * 0.4, 1212, 8, 16, 0, 0, Math.PI * 2);
          ctx.fill();
        });

        // Wine pour stream onto hero glass
        if (u > 0.25 && u < 0.68) {
          ctx.strokeStyle = '#7A1228';
          ctx.lineWidth = 7;
          ctx.beginPath();
          ctx.moveTo(645, 1215);
          ctx.quadraticCurveTo(540, 1265, 415, 1320);
          ctx.stroke();
        }
        ctx.restore();
      });

      drawPopLabel(ctx, 'ŞEREFİNE ZİYAFET', 540, 310, clamp(u / 0.25), PALETTE.GOLD);
    } else if (shotId === 7) {
      // SHOT 7: Her Şey Kusursuzdu (28.05 - 30.00s)
      const set = getSetForLocation('dining');
      drawSetLayers(ctx, set, -120, -60, 1.25, () => {
        drawChar(
          ctx,
          heroBase,
          {
            x: 430,
            y: 1760,
            scale: 1.95,
            face: 0.35,
            pose: 'hold',
            emotion: 'happy',
            handProp: 'wine',
            rimLight: true,
          },
          renderT
        );
      });
      drawPopLabel(ctx, 'KUSURSUZ...', 660, 520, clamp(u / 0.35), PALETTE.CREAM);
    } else if (shotId === 8) {
      // SHOT 8: Şarabın Garip Tadı (30.00 - 34.00s)
      const set = getSetForLocation('dining');
      const drank = u > 0.38;
      drawSetLayers(
        ctx,
        set,
        -100,
        -40,
        lerp(1.22, 1.32, u),
        () => {
          drawChar(
            ctx,
            heroBase,
            {
              x: 420,
              y: 1760,
              scale: 1.95,
              face: 0.3,
              pose: drank ? 'stressed' : 'sip',
              emotion: drank ? 'worried' : 'thinking',
              handProp: drank ? null : 'wine',
              rimLight: true,
              rimColor: '#9AF5B4',
            },
            renderT
          );

          // Extreme floating glass insert showing toxic green-violet swirl!
          ctx.save();
          ctx.translate(780, 1140);
          ctx.fillStyle = 'rgba(20, 22, 34, 0.85)';
          ctx.strokeStyle = PALETTE.LIME;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, 145, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Wine glass inside zoom circle
          ctx.fillStyle = '#7A1228';
          ctx.beginPath();
          ctx.moveTo(-48, -32);
          ctx.lineTo(48, -32);
          ctx.quadraticCurveTo(50, 42, 0, 46);
          ctx.quadraticCurveTo(-50, 42, -48, -32);
          ctx.fill();
          // Swirling poison ripple
          ctx.strokeStyle = '#A3FF57';
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(Math.sin(renderT * 8) * 10, -10, 22, 0, Math.PI * 1.4);
          ctx.stroke();
          ctx.restore();
        },
        1.25
      );
      if (drank) {
        drawPopLabel(ctx, 'GARİP BİR TAT!', 540, 350, clamp((u - 0.38) / 0.25), PALETTE.PINK);
      }
    } else if (shotId === 9) {
      // SHOT 9: Gözler Kararırken Buz Gibi İfade (34.00 - 40.60s)
      const set = getSetForLocation('dining');
      const coldFlip = u > 0.58;
      const sway = Math.sin(renderT * 6) * (1 - u * 0.6) * 14;
      drawSetLayers(
        ctx,
        set,
        sway,
        lerp(-20, 50, u),
        lerp(1.1, 1.38, u),
        () => {
          // Twin looming across table, smiling warmly until coldFlip, then ice-cold smug!
          drawChar(
            ctx,
            twinBase,
            {
              x: 560,
              y: 1460,
              scale: 1.42,
              face: -0.15,
              pose: coldFlip ? 'arms_crossed' : 'idle',
              emotion: coldFlip ? 'smug' : 'smile',
              rimLight: true,
              rimColor: coldFlip ? '#7FC8F8' : PALETTE.RIM_WARM,
            },
            renderT
          );

          // Hero slumping onto foreground table
          drawChar(
            ctx,
            heroBase,
            {
              x: 340,
              y: 1790,
              scale: 1.25,
              face: 0.6,
              sit: true,
              slumpAmt: easeOutCubic(clamp(u / 0.5)),
              pose: 'slump',
              emotion: 'tired',
            },
            renderT
          );
        },
        1.4
      );

      // Eyelids closing blackout vignette
      const lid = clamp((u - 0.1) / 0.85);
      ctx.save();
      ctx.fillStyle = '#08090F';
      ctx.fillRect(0, 0, REF_W, lid * 490);
      ctx.fillRect(0, REF_H - lid * 490, REF_W, lid * 490);
      ctx.restore();

      if (coldFlip) {
        drawPopLabel(ctx, 'BUZ GİBİ BİR İFADE', 540, 520, clamp((u - 0.58) / 0.2), PALETTE.SKY);
      }
    } else if (shotId === 10) {
      // SHOT 10: Borç Batağı ve Mafya (40.60 - 45.25s)
      const set = getSetForLocation('office');
      const mafiaIn = easeOutCubic(clamp((u - 0.42) / 0.25));
      const stampAge = lt - 1.65;
      const shake = stampAge >= 0 && stampAge < 0.35 ? Math.sin(stampAge * 55) * 14 * (1 - stampAge / 0.35) : 0;

      drawSetLayers(ctx, set, shake, shake * 0.5, 1.05, () => {
        // Desk piled with red debt ledgers
        ctx.fillStyle = '#523422';
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 6;
        ctx.fillRect(140, 1280, 440, 210);
        ctx.strokeRect(140, 1280, 440, 210);
        for (let i = 0; i < 4; i++) {
          ctx.fillStyle = '#FEE2E2';
          ctx.fillRect(180 + i * 10, 1255 - i * 18, 170, 26);
          ctx.strokeRect(180 + i * 10, 1255 - i * 18, 170, 26);
        }

        // Twin stressed at desk
        drawChar(
          ctx,
          twinBase,
          {
            x: 340,
            y: 1520,
            scale: 1.02,
            face: 0.65,
            pose: 'facepalm',
            emotion: 'nervous',
            rimLight: true,
          },
          renderT
        );

        // Mafia Boss & Goon stepping in from right shadows
        const mx = lerp(1180, 740, mafiaIn);
        drawChar(
          ctx,
          CAST.mafia_boss,
          {
            x: mx,
            y: 1540,
            scale: 1.12,
            face: -0.75,
            pose: 'point',
            emotion: 'angry',
            rimLight: true,
          },
          renderT
        );
        drawChar(
          ctx,
          CAST.mafia_goon,
          {
            x: mx + 175,
            y: 1520,
            scale: 1.06,
            face: -0.75,
            pose: 'arms_crossed',
            emotion: 'angry',
          },
          renderT
        );
      });

      if (stampAge >= 0) {
        drawStamp(ctx, 'BORÇ BATAĞI', 370, 620, stampAge, -12, PALETTE.RED);
      }
      if (u > 0.48) {
        drawPopLabel(ctx, 'MAFYA TEHDİDİ', 540, 340, clamp((u - 0.48) / 0.25), PALETTE.ORANGE);
      }
    } else if (shotId === 11) {
      // SHOT 11: Şeytani Plan (45.25 - 49.75s)
      const set = getSetForLocation('board');
      const planOn = clamp((u - 0.45) / 0.35);

      drawSetLayers(ctx, set, 0, 0, 1.06, () => {
        // Chalkboard red-string diagram drawn progressively
        ctx.save();
        ctx.strokeStyle = PALETTE.CREAM;
        ctx.lineWidth = 6;
        ctx.font = '700 32px "Comic Sans MS", cursive, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = PALETTE.CREAM;
        ctx.fillText('1. İKİZİ ÇAĞIR', 330, 480);
        if (planOn > 0.25) {
          ctx.strokeStyle = PALETTE.RED;
          ctx.beginPath();
          ctx.moveTo(490, 480);
          ctx.lineTo(620, 480);
          ctx.stroke();
          ctx.fillStyle = PALETTE.GOLD;
          ctx.fillText('2. ÖLÜMÜ SAHTELE', 730, 560);
        }
        if (planOn > 0.6) {
          ctx.strokeStyle = PALETTE.RED;
          ctx.beginPath();
          ctx.moveTo(700, 600);
          ctx.lineTo(420, 720);
          ctx.stroke();
          ctx.fillStyle = PALETTE.LIME;
          ctx.font = '900 40px "Comic Sans MS", cursive, sans-serif';
          ctx.fillText('3. SUÇU YIK!', 420, 780);
        }
        ctx.restore();

        // Twin holding DNA sheet with evil lightbulb
        drawChar(
          ctx,
          twinBase,
          {
            x: 420,
            y: 1640,
            scale: 1.32,
            face: 0.45,
            pose: 'hold',
            emotion: planOn > 0.1 ? 'smug' : 'thinking',
            handProp: 'dna_paper',
            rimLight: true,
          },
          renderT
        );

        if (planOn > 0) {
          // Red sinister lightbulb with tiny horn strokes
          const pop = easeOutBack(clamp(planOn / 0.4));
          ctx.save();
          ctx.translate(420, 960);
          ctx.scale(pop, pop);
          ctx.fillStyle = PALETTE.RED;
          ctx.strokeStyle = PALETTE.INK;
          ctx.lineWidth = 6;
          ctx.beginPath();
          ctx.arc(0, 0, 46, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
          // Tiny horns
          ctx.fillStyle = PALETTE.INK;
          ctx.beginPath();
          ctx.moveTo(-26, -34);
          ctx.lineTo(-42, -62);
          ctx.lineTo(-10, -42);
          ctx.closePath();
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(26, -34);
          ctx.lineTo(42, -62);
          ctx.lineTo(10, -42);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      });

      if (planOn > 0.15) {
        drawPopLabel(ctx, 'ŞEYTANİ PLAN', 540, 260, clamp((planOn - 0.15) / 0.25), PALETTE.RED);
      }
    } else if (shotId === 12) {
      // SHOT 12: Sahte Ölüm ve Tüm Borçları/Suçları Yıkmak (49.75 - 54.60s)
      const set = getSetForLocation('table');
      const paperSlide = easeOutCubic(clamp(u / 0.25));
      const ringProg = clamp((u - 0.2) / 0.25);
      const stampAge = lt - 3.1;
      const shake = stampAge >= 0 && stampAge < 0.35 ? Math.sin(stampAge * 55) * 14 * (1 - stampAge / 0.35) : 0;

      drawSetLayers(ctx, set, shake, shake * 0.5, 1.0, () => {
        const drift = (Math.sin(renderT * 0.7) * 0.8 * Math.PI) / 180;
        // Newspaper sliding in
        drawNewspaperDoc(ctx, lerp(-500, 540, paperSlide), 680, drift - 0.02, ringProg);

        // Suit sleeve pushing newspaper
        if (paperSlide < 0.98) {
          ctx.save();
          ctx.fillStyle = '#6E1D2B';
          ctx.strokeStyle = PALETTE.INK;
          ctx.lineWidth = 6;
          ctx.fillRect(lerp(-950, 90, paperSlide) - 240, 640, 240, 90);
          ctx.strokeRect(lerp(-950, 90, paperSlide) - 240, 640, 240, 90);
          ctx.restore();
        }

        // Bottom half: Heavy red folders slamming onto Hero ID card!
        ctx.save();
        ctx.translate(540, 1340);
        // Hero ID card
        ctx.fillStyle = PALETTE.WHITE;
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(-240, -130, 480, 260, 18);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#48799B';
        ctx.fillRect(-200, -85, 130, 160);
        ctx.strokeRect(-200, -85, 130, 160);
        ctx.fillStyle = PALETTE.INK;
        ctx.font = '800 30px sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText('SENİN KİMLİĞİN', -45, -45);
        ctx.font = '700 24px sans-serif';
        ctx.fillStyle = PALETTE.RED;
        ctx.fillText('YENİ HEDEF', -45, 15);

        // Slamming folders ("SERVET", "BORÇLAR", "SUÇLAR")
        const folders = [
          { label: 'BORÇ DOSYASI', at: 0.45, dx: -70, dy: 25, rot: -0.08, col: '#FCA5A5' },
          { label: 'MAFYA SENEDİ', at: 0.58, dx: 60, dy: -20, rot: 0.09, col: '#FCD34D' },
          { label: 'SUÇ DOSYASI', at: 0.72, dx: 0, dy: 10, rot: -0.03, col: '#F87171' },
        ];
        folders.forEach((f) => {
          if (u >= f.at) {
            const p = easeOutCubic(clamp((u - f.at) / 0.12));
            const sc = lerp(2.2, 1.0, p);
            ctx.save();
            ctx.translate(f.dx, f.dy);
            ctx.rotate(f.rot);
            ctx.scale(sc, sc);
            ctx.fillStyle = f.col;
            ctx.strokeStyle = PALETTE.INK;
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.roundRect(-220, -90, 440, 180, 12);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = PALETTE.INK;
            ctx.font = '900 38px Impact, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(f.label, 0, 0);
            ctx.restore();
          }
        });
        ctx.restore();
      });

      if (stampAge >= 0) {
        drawStamp(ctx, 'SUÇLU', 540, 1340, stampAge, -10, PALETTE.RED);
      }
    } else if (shotId === 13) {
      // SHOT 13: Uyandığında Lüks Yatak Odası, Kapı Kilitli, Telefon Yok, Polis Sirenleri (54.60 - 62.60s)
      const set = getSetForLocation('bedroom');
      const p15 = phrases[14];
      const tInShot = lt;
      const bedPhaseEnd = p15.end - shotStart - 1.0; // ~2.9s: wake in bed
      const doorPhaseEnd = p15.end - shotStart; // ~3.9s: door locked!
      const phonePhaseEnd = p15.end - shotStart + 1.1; // ~5.0s: no phone!
      const sirenPhase = tInShot >= phonePhaseEnd;

      // Hero now wearing Twin's burgundy suit!
      const heroInTwinSuit = { ...twinBase, id: 'hero_framed', hair: 'short' as const };

      const doorShake =
        tInShot >= bedPhaseEnd && tInShot < doorPhaseEnd
          ? Math.sin(renderT * 46) * 10
          : 0;

      drawSetLayers(ctx, set, doorShake, 0, sirenPhase ? 1.1 : 1.02, () => {
        // Locked heavy oak door on right
        ctx.save();
        ctx.translate(825 + doorShake * 0.4, 830);
        ctx.fillStyle = '#4B2D1E';
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 7;
        ctx.fillRect(0, 0, 190, 660);
        ctx.strokeRect(0, 0, 190, 660);
        ctx.fillStyle = PALETTE.GOLD;
        ctx.beginPath();
        ctx.arc(32, 340, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Heavy Padlock icon when door is rattled
        if (tInShot >= bedPhaseEnd) {
          ctx.fillStyle = PALETTE.RED;
          ctx.beginPath();
          ctx.roundRect(14, 245, 76, 66, 10);
          ctx.fill();
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(52, 245, 24, Math.PI, 0);
          ctx.stroke();
        }
        ctx.restore();

        // Police siren strobes outside window
        if (sirenPhase) {
          const isRed = Math.floor(renderT * 6) % 2 === 0;
          ctx.save();
          ctx.fillStyle = isRed ? 'rgba(225, 29, 72, 0.42)' : 'rgba(37, 99, 235, 0.42)';
          ctx.fillRect(90, 420, 320, 620);
          // Diagonal light beams into bedroom
          ctx.beginPath();
          ctx.moveTo(90, 420);
          ctx.lineTo(410, 420);
          ctx.lineTo(950, 1520);
          ctx.lineTo(140, 1520);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }

        // Hero movement across bedroom beats
        let hx = 360;
        let hy = 1360;
        let hFace = 0.4;
        let hPose: 'door_pull' | 'pockets' | 'stressed' | 'idle' = 'idle';
        let hSit = false;

        if (tInShot < bedPhaseEnd) {
          hx = 350;
          hy = 1390;
          hSit = true;
          hPose = 'stressed';
        } else if (tInShot < doorPhaseEnd) {
          const move = easeOutCubic(clamp((tInShot - bedPhaseEnd) / 0.4));
          hx = lerp(450, 740, move);
          hy = 1520;
          hFace = 0.8;
          hPose = 'door_pull';
        } else if (tInShot < phonePhaseEnd) {
          hx = 610;
          hy = 1520;
          hFace = -0.35;
          hPose = 'pockets';
        } else {
          hx = 460;
          hy = 1520;
          hFace = -0.8;
          hPose = 'stressed';
        }

        drawChar(
          ctx,
          heroInTwinSuit,
          {
            x: hx,
            y: hy,
            scale: 1.04,
            face: hFace,
            sit: hSit,
            pose: hPose,
            emotion: 'shocked',
            rimLight: true,
            rimColor: sirenPhase
              ? Math.floor(renderT * 6) % 2 === 0
                ? '#FB7185'
                : '#60A5FA'
              : PALETTE.RIM_WARM,
          },
          renderT
        );
      });

      if (tInShot >= bedPhaseEnd && tInShot < doorPhaseEnd) {
        drawPopLabel(ctx, 'KAPI KİLİTLİ!', 640, 620, clamp((tInShot - bedPhaseEnd) / 0.2), PALETTE.RED);
      } else if (tInShot >= doorPhaseEnd && tInShot < phonePhaseEnd) {
        drawPopLabel(ctx, 'TELEFON YOK!', 540, 620, clamp((tInShot - doorPhaseEnd) / 0.2), PALETTE.ORANGE);
      } else if (sirenPhase) {
        drawPopLabel(ctx, 'POLİS SİRENLERİ!', 540, 340, clamp((tInShot - phonePhaseEnd) / 0.2), PALETTE.SKY);
      }
    } else if (shotId === 14) {
      // SHOT 14: Artık Sen O Zengin Varissin Ama Suçlarla Birlikte (62.60 - 67.85s)
      const isCrimeBeat = u > 0.46;
      const heroInTwinSuit = { ...twinBase, id: 'hero_varis', hair: 'short' as const };

      // Versus-style vertical / mirror split background
      ctx.save();
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(0, 0, REF_W, REF_H);

      // Left / Top half: Golden Wealth Mirror
      ctx.fillStyle = '#2B2318';
      ctx.fillRect(0, 0, REF_W, 960);
      // Right / Bottom half: Siren Crime Dossier
      ctx.fillStyle = isCrimeBeat
        ? Math.floor(renderT * 6) % 2 === 0
          ? '#361321'
          : '#13213D'
        : '#181E2E';
      ctx.fillRect(0, 960, REF_W, 960);

      // Jagged horizontal/diagonal divider
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 10;
      ctx.fillStyle = PALETTE.GOLD;
      ctx.beginPath();
      ctx.moveTo(0, 955);
      for (let x = 0; x <= REF_W; x += 90) {
        ctx.lineTo(x, 955 + (x % 180 === 0 ? -18 : 18));
      }
      ctx.stroke();

      // Top: Twin Luxury Reflection
      ctx.save();
      ctx.strokeStyle = PALETTE.GOLD;
      ctx.lineWidth = 12;
      ctx.strokeRect(210, 220, 660, 640);
      drawChar(
        ctx,
        heroInTwinSuit,
        {
          x: 540,
          y: 830,
          scale: 1.08,
          face: 0.15,
          pose: 'hips',
          emotion: 'worried',
          rimLight: true,
        },
        renderT
      );
      ctx.restore();

      // Bottom: Handcuffs + Crime Stamps
      drawChar(
        ctx,
        heroInTwinSuit,
        {
          x: 340,
          y: 1700,
          scale: 1.15,
          face: 0.55,
          pose: 'stressed',
          emotion: 'shocked',
          rimLight: true,
        },
        renderT
      );

      if (isCrimeBeat) {
        drawStamp(ctx, 'ARANAN', 740, 1240, lt - shotDur * 0.46, -12, PALETTE.RED);
        drawStamp(ctx, 'SUÇLU', 740, 1420, lt - shotDur * 0.62, 8, PALETTE.RED);
      }

      drawPopLabel(ctx, 'ZENGİN VARİS', 540, 150, clamp(u / 0.25), PALETTE.GOLD);
      if (isCrimeBeat) {
        drawPopLabel(ctx, 'İŞLENEN SUÇLAR', 540, 1060, clamp((u - 0.46) / 0.2), PALETTE.PINK);
      }
      ctx.restore();
    } else {
      // SHOT 15: Bu Kabustan Nasıl Kurtulacaksın? (67.85 - 70.83s)
      const set = getSetForLocation('bedroom');
      const heroInTwinSuit = { ...twinBase, id: 'hero_final', hair: 'short' as const };
      const freezeT = inPolaroid ? polaroidStart : renderT;
      const isRed = Math.floor(freezeT * 6) % 2 === 0;

      drawSetLayers(
        ctx,
        set,
        0,
        -40,
        1.22,
        () => {
          // Dramatic red/blue strobe wash
          ctx.fillStyle = isRed ? 'rgba(225, 29, 72, 0.26)' : 'rgba(37, 99, 235, 0.26)';
          ctx.fillRect(-100, -100, REF_W + 200, REF_H + 200);

          drawChar(
            ctx,
            heroInTwinSuit,
            {
              x: 540,
              y: 1740,
              scale: 1.95,
              face: -0.25,
              pose: 'stressed',
              emotion: 'shocked',
              rimLight: true,
              rimColor: isRed ? '#FB7185' : '#60A5FA',
            },
            freezeT
          );
        },
        1.35
      );

      drawPopLabel(ctx, 'NASIL KURTULACAKSIN?', 540, 420, clamp((freezeT - shotStart) / 0.4), PALETTE.LIME, 820, 62);
    }
  };

  if (inPolaroid) {
    // Polaroid ending freeze!
    const polAge = t - polaroidStart;
    // Capture frozen scene into temp offscreen canvas
    const snap = makeOffscreen(REF_W, REF_H);
    const sctx = snap.getContext('2d')!;
    renderWorldShot(polaroidStart);
    sctx.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, REF_W, REF_H);

    // Dark #0C0C16 backdrop
    ctx.fillStyle = '#0C0C16';
    ctx.fillRect(0, 0, REF_W, REF_H);

    // Tilted -4 deg, 0.67x scale Polaroid frame
    ctx.save();
    ctx.translate(REF_W / 2, REF_H / 2 - 40);
    ctx.rotate((-4 * Math.PI) / 180);
    ctx.scale(0.67, 0.67);

    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(-REF_W / 2 - 48 + 24, -REF_H / 2 - 48 + 30, REF_W + 96, REF_H + 240);

    // Cream Polaroid frame #F7F2E6
    ctx.fillStyle = PALETTE.POLAROID;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 8;
    ctx.fillRect(-REF_W / 2 - 48, -REF_H / 2 - 48, REF_W + 96, REF_H + 240);
    ctx.strokeRect(-REF_W / 2 - 48, -REF_H / 2 - 48, REF_W + 96, REF_H + 240);

    // Inner photo
    ctx.drawImage(snap, -REF_W / 2, -REF_H / 2);
    ctx.strokeRect(-REF_W / 2, -REF_H / 2, REF_W, REF_H);

    // Animated red marker ring around hero head
    drawRedMarkerRing(ctx, 0, 4, 240, 240, clamp(polAge / 0.45));

    // Handwritten red payoff caption on bottom margin
    ctx.fillStyle = PALETTE.RED;
    ctx.font = 'italic 900 72px "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.globalAlpha = clamp(polAge / 0.35);
    ctx.fillText('KİMSİN SEN?', 0, REF_H / 2 + 102);
    ctx.restore();

    // Bright white camera flash (0.22s)
    if (polAge < 0.22) {
      ctx.fillStyle = `rgba(255, 255, 255, ${1 - polAge / 0.22})`;
      ctx.fillRect(0, 0, REF_W, REF_H);
    }
  } else {
    ctx.save();
    if (whipOffsetX > 0.5) ctx.translate(whipOffsetX, 0);
    renderWorldShot(t);
    ctx.restore();

    // Radial dark vignette (~0.45; lighter on table/void)
    const vigAlpha = cur.location === 'table' || cur.location === 'void' ? 0.24 : 0.48;
    const vg = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 340, REF_W / 2, REF_H / 2, 1180);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, `rgba(10, 10, 16, ${vigAlpha})`);
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }

  ctx.restore();
}
