import {
  PALETTE,
  clamp,
  drawChar,
  drawRedMarkerRing,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

// Dealer starts in cobalt blue shirt WITH handlebar moustache
const DEALER_BLUE_CFG: CharConfig = {
  id: 'cup_dealer_blue',
  skin: 'tan',
  outfit: 'tshirt',
  torsoColor: '#2563EB',
  torsoShadow: '#1D4ED8',
  hair: 'slick',
  hairColor: '#27201C',
  moustache: true,
};

// Mid-shuffle Trick 1: shirt silently turns crimson red (moustache still present until Trick 3)
const DEALER_RED_STACHE_CFG: CharConfig = {
  id: 'cup_dealer_red_stache',
  skin: 'tan',
  outfit: 'tshirt',
  torsoColor: '#DC2626',
  torsoShadow: '#991B1B',
  hair: 'slick',
  hairColor: '#27201C',
  moustache: true,
};

// Mid-shuffle Trick 3: moustache silently disappears!
const DEALER_RED_CLEAN_CFG: CharConfig = {
  id: 'cup_dealer_red_clean',
  skin: 'tan',
  outfit: 'tshirt',
  torsoColor: '#DC2626',
  torsoShadow: '#991B1B',
  hair: 'slick',
  hairColor: '#27201C',
  moustache: false,
};

const SLOT_X = [270, 540, 810];
const TABLE_TOP_Y = 1265;

interface SwapStep {
  t0: number;
  t1: number;
  a: number; // slot index A
  b: number; // slot index B
}

// 5 clean swaps from 7.65s..12.30s; coin starts at slot 1 and ends at slot 1!
// Start: [cup0, cup1*, cup2] -> (1<->2) -> [0, 2, 1*] -> (0<->2) -> [1*, 2, 0]
// -> (0<->1) -> [2, 1*, 0] -> (1<->2) -> [2, 0, 1*] -> (2<->1) -> [2, 1*, 0] (COIN IN CENTER!)
const CUP_SWAPS: SwapStep[] = [
  { t0: 7.65, t1: 8.5, a: 1, b: 2 },
  { t0: 8.6, t1: 9.45, a: 0, b: 2 },
  { t0: 9.55, t1: 10.4, a: 0, b: 1 },
  { t0: 10.5, t1: 11.35, a: 1, b: 2 },
  { t0: 11.45, t1: 12.3, a: 2, b: 1 },
];

function computeCupPositions(t: number): { x: number; yOff: number; z: number }[] {
  // Each cup id (0, 1=coinCup, 2) starts at slot 0, 1, 2
  const slotOfCup = [0, 1, 2];
  for (const sw of CUP_SWAPS) {
    if (t >= sw.t1) {
      // Finalize swap
      const cupA = slotOfCup.indexOf(sw.a);
      const cupB = slotOfCup.indexOf(sw.b);
      slotOfCup[cupA] = sw.b;
      slotOfCup[cupB] = sw.a;
    } else if (t >= sw.t0) {
      const p = easeInOutCubic((t - sw.t0) / (sw.t1 - sw.t0));
      const cupA = slotOfCup.indexOf(sw.a);
      const cupB = slotOfCup.indexOf(sw.b);
      const xA = lerp(SLOT_X[sw.a], SLOT_X[sw.b], p);
      const xB = lerp(SLOT_X[sw.b], SLOT_X[sw.a], p);
      const arcA = -Math.sin(p * Math.PI) * 52; // comes slightly forward/up
      const arcB = Math.sin(p * Math.PI) * 34; // goes slightly back
      return [0, 1, 2].map((cid) => {
        if (cid === cupA) return { x: xA, yOff: arcA, z: 2 };
        if (cid === cupB) return { x: xB, yOff: arcB, z: 0 };
        return { x: SLOT_X[slotOfCup[cid]], yOff: 0, z: 1 };
      });
    }
  }
  return slotOfCup.map((sl) => ({ x: SLOT_X[sl], yOff: 0, z: 1 }));
}

function drawWallPainting(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  isCat: boolean,
  t: number
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Frame shadow
  ctx.fillStyle = 'rgba(24,22,27,0.2)';
  ctx.fillRect(-130 + 10, -105 + 12, 260, 210);

  // Wooden frame
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 7;
  ctx.fillRect(-130, -105, 260, 210);
  ctx.strokeRect(-130, -105, 260, 210);

  // Inner canvas
  ctx.save();
  ctx.beginPath();
  ctx.rect(-108, -83, 216, 166);
  ctx.clip();

  if (!isCat) {
    // Calm mountain landscape painting
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(-108, -83, 216, 166);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(58, -42, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#64748B';
    ctx.beginPath();
    ctx.moveTo(-110, 83);
    ctx.lineTo(-22, -28);
    ctx.lineTo(52, 83);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(0, 83);
    ctx.lineTo(75, -10);
    ctx.lineTo(120, 83);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.fillRect(-108, 48, 216, 40);
  } else {
    // Trick 2: Cute ginger cat portrait silently replaces the mountain!
    ctx.fillStyle = '#FEF3C7';
    ctx.fillRect(-108, -83, 216, 166);

    // Cat ears
    ctx.fillStyle = '#F97316';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-48, -12);
    ctx.lineTo(-58, -62);
    ctx.lineTo(-14, -36);
    ctx.closePath();
    ctx.moveTo(48, -12);
    ctx.lineTo(58, -62);
    ctx.lineTo(14, -36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cat shoulders & head
    ctx.beginPath();
    ctx.ellipse(0, 88, 62, 54, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -2, 54, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Big bright cat eyes
    [-20, 20].forEach((ex) => {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.arc(ex, -8, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.INK;
      ctx.beginPath();
      ctx.ellipse(ex, -8, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    });

    // Cute nose & whiskers
    ctx.fillStyle = '#FB7185';
    ctx.beginPath();
    ctx.arc(0, 8, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-18, 16);
    ctx.lineTo(-46, 12);
    ctx.moveTo(-18, 24);
    ctx.lineTo(-44, 28);
    ctx.moveTo(18, 16);
    ctx.lineTo(46, 12);
    ctx.moveTo(18, 24);
    ctx.lineTo(44, 28);
    ctx.stroke();

    // Little raised waving paw!
    const pawWave = Math.sin(t * 7) * 8;
    ctx.fillStyle = '#F97316';
    ctx.beginPath();
    ctx.arc(58 + pawWave * 0.4, 42 - pawWave * 0.3, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 7;
  ctx.strokeRect(-108, -83, 216, 166);
  ctx.restore();
}

function drawRoomStage(ctx: CanvasRenderingContext2D, isCat: boolean, t: number) {
  // Warm cream studio room
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 1465);
  wallGrad.addColorStop(0, '#F7ECD4');
  wallGrad.addColorStop(1, '#EAD6AE');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-350, -350, REF_W + 700, 1850);

  // Subtle wall stripes
  ctx.fillStyle = 'rgba(24,22,27,0.03)';
  for (let x = -300; x < REF_W + 300; x += 95) {
    ctx.fillRect(x, -300, 42, 1780);
  }

  // Hanging painting in upper-right wall (y: 445, x: 800) - crisp & clearly visible!
  drawWallPainting(ctx, 800, 465, isCat, t);

  // Cozy floor
  ctx.fillStyle = '#BA8757';
  ctx.fillRect(-350, 1465, REF_W + 700, 720);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-350, 1465);
  ctx.lineTo(REF_W + 350, 1465);
  ctx.stroke();
}

function drawGoldCoin(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  glowAlpha: number
) {
  ctx.save();
  ctx.translate(x, y);

  if (glowAlpha > 0.05) {
    const pulse = 1 + 0.14 * Math.sin(t * 7);
    const rg = ctx.createRadialGradient(0, 0, 10, 0, 0, 78 * pulse);
    rg.addColorStop(0, `rgba(250, 204, 21, ${0.65 * glowAlpha})`);
    rg.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.arc(0, 0, 78 * pulse, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 34, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#CA8A04';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 0, 23, 11, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Sparkle glint
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-11, -5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCup(
  ctx: CanvasRenderingContext2D,
  x: number,
  baseY: number,
  liftY: number,
  tilt: number,
  cupColor: string,
  highlight: boolean
) {
  ctx.save();
  ctx.translate(x, baseY - liftY);

  // Table contact shadow under cup
  ctx.fillStyle = `rgba(24,22,27,${liftY > 15 ? 0.14 : 0.28})`;
  ctx.beginPath();
  ctx.ellipse(0, liftY + 6, 72 - liftY * 0.12, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(tilt);

  // Inverted shell-game cup silhouette
  ctx.fillStyle = cupColor;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-66, 0);
  ctx.lineTo(-46, -145);
  ctx.quadraticCurveTo(0, -162, 46, -145);
  ctx.lineTo(66, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom rim band
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.roundRect(-70, -16, 140, 20, 8);
  ctx.fill();
  ctx.stroke();

  // Specular highlight stripe
  ctx.fillStyle = highlight ? 'rgba(255,255,255,0.42)' : 'rgba(255,255,255,0.22)';
  ctx.beginPath();
  ctx.moveTo(-36, -24);
  ctx.lineTo(-24, -135);
  ctx.lineTo(-10, -137);
  ctx.lineTo(-18, -24);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawCheckBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, prog: number) {
  if (prog <= 0) return;
  const sc = easeOutBack(clamp(prog));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = '#22C55E';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-28, 2);
  ctx.lineTo(-7, 22);
  ctx.lineTo(30, -20);
  ctx.stroke();
  ctx.restore();
}

function drawRewindIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, prog: number) {
  if (prog <= 0) return;
  const sc = easeOutBack(clamp(prog)) * (1 + 0.05 * Math.sin(t * 7));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 36, -Math.PI * 0.68, Math.PI * 0.92, false);
  ctx.stroke();

  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.moveTo(-34, -17);
  ctx.lineTo(-9, -32);
  ctx.lineTo(-15, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderCupTrickFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
) {
  const clampedT = clamp(t, 0, duration);
  let activeIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (clampedT < phrases[i].end) {
      activeIdx = i;
      break;
    }
  }
  const active = phrases[activeIdx] ?? phrases[0];
  const sid = active.shotId;
  const lt = Math.max(0, clampedT - active.start);
  const u = clamp(lt / Math.max(0.2, active.end - active.start));

  // 3 silent background changes during the fast cup shuffle (7.65s..12.30s):
  // 1) Shirt turns Blue -> Red at 9.10s
  // 2) Mountain painting swaps to Cat at 10.05s
  // 3) Handlebar moustache disappears at 11.05s
  const isRedShirt = clampedT >= 9.1;
  const isCatPainting = clampedT >= 10.05;
  const hasMoustache = clampedT < 11.05;

  const dealerCfg = !isRedShirt
    ? DEALER_BLUE_CFG
    : hasMoustache
      ? DEALER_RED_STACHE_CFG
      : DEALER_RED_CLEAN_CFG;

  // Center cup lift amount (raised at start so viewer sees coin, drops at 5.8s, lifts again at 15.1s!)
  let coinCupLift = 0;
  let coinCupTilt = 0;
  if (clampedT < 5.6) {
    coinCupLift = 115;
    coinCupTilt = -0.14;
  } else if (clampedT >= 5.6 && clampedT < 6.45) {
    const p = easeInOutCubic((clampedT - 5.6) / 0.85);
    coinCupLift = lerp(115, 0, p);
    coinCupTilt = lerp(-0.14, 0, p);
  } else if (sid === 9) {
    const p = easeOutCubic(clamp(u / 0.35));
    coinCupLift = lerp(0, 128, p);
    coinCupTilt = lerp(0, -0.16, p);
  } else if (sid >= 10) {
    coinCupLift = 115;
    coinCupTilt = -0.14;
  }

  // Camera stays rock-steady during the shuffle (shots 3..7) so eyes stay locked on cups!
  let camX = 0;
  let camY = 0;
  let zoom = 1.0;

  if (sid === 1) {
    zoom = lerp(0.98, 1.06, u);
  } else if (sid === 2) {
    zoom = 1.08;
    camY = -30;
  } else if (sid >= 3 && sid <= 8) {
    zoom = 1.0;
    camX = 0;
    camY = 0;
  } else if (sid === 9) {
    zoom = lerp(1.0, 1.12, easeOutCubic(u));
    camY = 40;
  } else if (sid === 10) {
    // Point out shirt color change
    const ru = easeOutCubic(clamp(lt / 0.45));
    camX = lerp(0, -100, ru);
    camY = lerp(40, -120, ru);
    zoom = lerp(1.12, 1.28, ru);
  } else if (sid === 11) {
    // Pan up-right to cat painting
    const ru = easeOutCubic(clamp(lt / 0.45));
    camX = lerp(-100, 190, ru);
    camY = lerp(-120, -400, ru);
    zoom = lerp(1.28, 1.36, ru);
  } else if (sid === 12) {
    // Swing back to dealer's clean-shaven upper lip!
    const ru = easeOutCubic(clamp(lt / 0.45));
    camX = lerp(190, -130, ru);
    camY = lerp(-400, -250, ru);
    zoom = lerp(1.36, 1.42, ru);
  } else if (sid === 13) {
    // Pull back wide to show all 3 rings + rewind icon
    const ru = easeInOutCubic(clamp(lt / 0.5));
    camX = lerp(-130, 0, ru);
    camY = lerp(-250, 0, ru);
    zoom = lerp(1.42, 1.0, ru);
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  ctx.save();
  ctx.translate(REF_W / 2, REF_H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2 - camX, -REF_H / 2 - camY);

  // 1) Room + Morphing Cat Painting
  drawRoomStage(ctx, isCatPainting, clampedT);

  // 2) Dealer behind the game table (positioned at x=365 so right-side painting at x=800 stays clean & unblocked!)
  const dealerPose =
    sid === 1
      ? 'point'
      : sid === 2
        ? 'explain'
        : sid === 4 || sid === 5 || sid === 6
          ? 'pour' // hands active near table!
          : sid === 9
            ? 'celebrate'
            : sid >= 10
              ? 'shrug'
              : 'idle';
  const dealerEmo =
    sid === 1 || sid >= 9 ? 'smug' : sid >= 4 && sid <= 7 ? 'confident' : 'smile';

  drawChar(
    ctx,
    dealerCfg,
    {
      x: 390,
      y: 1475,
      scale: 1.02,
      face: 0.25,
      pose: dealerPose,
      emotion: dealerEmo,
    },
    clampedT
  );

  // 3) Foreground Game Table spanning across x=110..970
  ctx.fillStyle = '#5C3419';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(110, TABLE_TOP_Y, 860, 235);
  ctx.strokeRect(110, TABLE_TOP_Y, 860, 235);

  // Green felt table top
  ctx.fillStyle = '#255E3D';
  ctx.beginPath();
  ctx.roundRect(92, TABLE_TOP_Y - 26, 896, 36, 10);
  ctx.fill();
  ctx.stroke();

  // 4) Gold Coin + 3 Shuffling Cups on Table
  const cupPos = computeCupPositions(clampedT);
  const coinCupPos = cupPos[1];
  const showCoin = coinCupLift > 8 || clampedT < 6.3 || sid >= 9;
  if (showCoin) {
    drawGoldCoin(
      ctx,
      coinCupPos.x,
      TABLE_TOP_Y - 22,
      clampedT,
      sid === 3 || sid >= 9 ? 1 : 0.4
    );
  }

  const cupColors = ['#B91C1C', '#DC2626', '#991B1B'];
  const drawOrder = [0, 1, 2].sort((a, b) => cupPos[a].z - cupPos[b].z);
  for (const cid of drawOrder) {
    const cp = cupPos[cid];
    drawCup(
      ctx,
      cp.x,
      TABLE_TOP_Y - 10 + cp.yOff,
      cid === 1 ? coinCupLift : 0,
      cid === 1 ? coinCupTilt : 0,
      cupColors[cid],
      sid === 8 && cid === 1
    );
  }

  // Subtle "?" over center cup in shot 8 ("Ortadaki bardağı mı seçtin?")
  if (sid === 8) {
    const qBob = Math.sin(clampedT * 9) * 8;
    ctx.save();
    ctx.translate(540, TABLE_TOP_Y - 210 + qBob);
    ctx.font = '900 72px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 11;
    ctx.strokeStyle = PALETTE.INK;
    ctx.strokeText('?', 0, 0);
    ctx.fillStyle = PALETTE.GOLD;
    ctx.fillText('?', 0, 0);
    ctx.restore();
  }

  // 5) Red Marker Reveal Rings on the 3 hidden tricks (shots 10..13)
  if (sid === 10) {
    drawRedMarkerRing(ctx, 390, 1185, 115, 130, lt / 0.5);
  } else if (sid === 11) {
    drawRedMarkerRing(ctx, 800, 465, 165, 135, lt / 0.5);
  } else if (sid === 12) {
    drawRedMarkerRing(ctx, 405, 1072, 62, 42, lt / 0.48);
  } else if (sid === 13) {
    const rp = clamp(lt / 0.45 + 0.35);
    drawRedMarkerRing(ctx, 390, 1185, 115, 130, rp);
    drawRedMarkerRing(ctx, 800, 465, 165, 135, rp);
    drawRedMarkerRing(ctx, 405, 1072, 62, 42, rp);
  }

  ctx.restore(); // end camera transform

  // Screen-space pure visual cues (NO subtitles!)
  if (sid === 9) {
    drawCheckBadge(ctx, 540, 880, lt / 0.3);
  }
  if (sid === 13) {
    drawRewindIcon(ctx, 540, 910, clampedT, lt / 0.32);
  }

  // Subtle vignette
  const vig = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 460, REF_W / 2, REF_H / 2, 1140);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(12, 11, 16, 0.25)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
