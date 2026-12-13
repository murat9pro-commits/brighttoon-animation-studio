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
import { getBrainJumpTimes } from './brainTimelineData';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const HERO_CFG: CharConfig = {
  id: 'brain_hero',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#2E6FB5',
  torsoShadow: '#1D4D82',
  hair: 'short',
  hairColor: '#241D1A',
};

const BYSTANDER_DAY_CFG: CharConfig = {
  id: 'bystander_day',
  skin: 'tan',
  outfit: 'sweater',
  torsoColor: '#64748B',
  torsoShadow: '#475569',
  hair: 'slick',
  hairColor: '#3B2F2F',
};

const BYSTANDER_TRICK_CFG: CharConfig = {
  id: 'bystander_trick',
  skin: 'tan',
  outfit: 'suit',
  torsoColor: '#DC2626',
  torsoShadow: '#991B1B',
  tieColor: '#FACC15',
  hair: 'slick',
  hairColor: '#3B2F2F',
  glasses: true,
};

function lerpHex(hexA: string, hexB: string, t: number): string {
  const u = clamp(t);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, u));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, u));
  const bl = Math.round(lerp(a & 255, b & 255, u));
  return `rgb(${r},${g},${bl})`;
}

function drawRoomStage(ctx: CanvasRenderingContext2D, nightProg: number, t: number) {
  const np = clamp(nightProg);

  // Overscanned room backdrop
  ctx.fillStyle = lerpHex('#F2E7CF', '#1A2440', np);
  ctx.fillRect(-350, -350, REF_W + 700, 1820);

  // Subtle vertical wallpaper stripes
  ctx.fillStyle = np > 0.5 ? 'rgba(255,255,255,0.03)' : 'rgba(24,22,27,0.03)';
  for (let x = -300; x < REF_W + 300; x += 90) {
    ctx.fillRect(x, -300, 40, 1780);
  }

  // Baseboard & warm wooden floor
  ctx.fillStyle = lerpHex('#C8A27A', '#5C402B', np);
  ctx.fillRect(-350, 1465, REF_W + 700, 720);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-350, 1465);
  ctx.lineTo(REF_W + 350, 1465);
  ctx.stroke();

  // Floor perspective lines
  ctx.strokeStyle = 'rgba(24,22,27,0.22)';
  ctx.lineWidth = 4;
  for (let x = -220; x <= REF_W + 220; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 1465);
    ctx.lineTo(x + (x - 540) * 0.45, 2150);
    ctx.stroke();
  }

  // Cozy oval rug in center
  ctx.fillStyle = lerpHex('#D9B98A', '#3D4C6E', np);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(540, 1550, 320, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Large panoramic sky window (x: 230..850, y: 270..780)
  const wx = 230;
  const wy = 270;
  const ww = 620;
  const wh = 490;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 22);
  ctx.clip();

  // Sky gradient: sunny blue -> starry indigo
  const skyGrad = ctx.createLinearGradient(0, wy, 0, wy + wh);
  skyGrad.addColorStop(0, lerpHex('#63B8F6', '#090F24', np));
  skyGrad.addColorStop(1, lerpHex('#BCE6FF', '#192952', np));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(wx, wy, ww, wh);

  // Sun fades out as moon & stars fade in
  if (np < 0.92) {
    ctx.save();
    ctx.globalAlpha = 1 - np;
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(715, 390, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Fluffy white clouds
    ctx.fillStyle = '#FFFFFF';
    const cx1 = 365 + Math.sin(t * 0.4) * 14;
    ctx.beginPath();
    ctx.arc(cx1, 415, 36, 0, Math.PI * 2);
    ctx.arc(cx1 + 42, 405, 44, 0, Math.PI * 2);
    ctx.arc(cx1 + 85, 418, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Stars & glowing crescent moon fade in during nightProg
  if (np > 0.08) {
    ctx.save();
    ctx.globalAlpha = np;
    const starPts: [number, number, number][] = [
      [295, 340, 5],
      [390, 395, 4],
      [460, 325, 6],
      [555, 370, 4.5],
      [630, 330, 5],
      [785, 355, 5.5],
      [340, 470, 4],
      [605, 465, 5],
      [795, 480, 4],
    ];
    starPts.forEach(([sx, sy, sr], idx) => {
      const tw = 0.65 + 0.35 * Math.sin(t * 4.5 + idx * 1.4);
      ctx.fillStyle = `rgba(255, 246, 200, ${tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fill();
    });

    // Golden crescent moon
    ctx.save();
    ctx.translate(715, 390);
    ctx.fillStyle = '#FDE047';
    ctx.beginPath();
    ctx.arc(0, 0, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0D1734';
    ctx.beginPath();
    ctx.arc(22, -14, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  // Distant green/dark hills at bottom of window
  ctx.fillStyle = lerpHex('#65C466', '#142622', np);
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.quadraticCurveTo(wx + 170, wy + wh - 115, wx + 340, wy + wh - 55);
  ctx.quadraticCurveTo(wx + 490, wy + wh - 125, wx + ww, wy + wh - 40);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Window wooden frame & crossbars
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 22);
  ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.56);
  ctx.lineTo(wx + ww, wy + wh * 0.56);
  ctx.stroke();
  // Window sill
  ctx.fillStyle = lerpHex('#B38458', '#4F3725', np);
  ctx.fillRect(wx - 22, wy + wh - 6, ww + 44, 24);
  ctx.strokeRect(wx - 22, wy + wh - 6, ww + 44, 24);

  // Standing lamp on the right (glows warmly when night arrives)
  ctx.save();
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(940, 1465);
  ctx.lineTo(940, 990);
  ctx.stroke();
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.ellipse(940, 1468, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  if (np > 0.15) {
    const lg = ctx.createRadialGradient(940, 1020, 20, 940, 1080, 280);
    lg.addColorStop(0, `rgba(255, 225, 130, ${0.42 * np})`);
    lg.addColorStop(1, 'rgba(255, 225, 130, 0)');
    ctx.fillStyle = lg;
    ctx.beginPath();
    ctx.arc(940, 1080, 280, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = lerpHex('#F7E8C6', '#FDE68A', np);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(880, 1000);
  ctx.lineTo(1000, 1000);
  ctx.lineTo(975, 910);
  ctx.lineTo(905, 910);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCartoonAlien(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  walkPhase: number,
  waveT: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(24,22,27,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 62 * scale, 16 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const bounce = Math.abs(Math.sin(walkPhase)) * 8;
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  [-1, 1].forEach((side) => {
    const ph = walkPhase + (side === 1 ? Math.PI : 0);
    const fx = side * 20 + Math.sin(ph) * 34;
    const fy = -Math.max(0, Math.cos(ph)) * 20;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(side * 22, -110 - bounce);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    ctx.fillStyle = '#2563EB';
    ctx.beginPath();
    ctx.ellipse(fx - 6, fy - 2, 17, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.translate(0, -bounce);

  // Cute alien torso
  ctx.fillStyle = '#65D83A';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-54, -270, 108, 165, 50);
  ctx.fill();
  ctx.stroke();

  // Purple space belt
  ctx.fillStyle = '#7C3AED';
  ctx.fillRect(-52, -160, 104, 24);
  ctx.strokeRect(-52, -160, 104, 24);

  // Left arm (normal swing) & Right arm (friendly waving!)
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-48, -230);
  ctx.quadraticCurveTo(-84, -195, -72, -145);
  ctx.stroke();
  ctx.fillStyle = '#65D83A';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(-72, -145, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const waveAng = Math.sin(waveT * 10) * 18;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(48, -235);
  ctx.quadraticCurveTo(96, -285, 102 + waveAng, -335);
  ctx.stroke();
  ctx.fillStyle = '#65D83A';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(102 + waveAng, -335, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Big oval alien head
  ctx.save();
  ctx.translate(0, -338);
  // Twin wobbling antennae
  [-1, 1].forEach((s) => {
    const wob = Math.sin(waveT * 7 + s) * 10;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(s * 28, -70);
    ctx.quadraticCurveTo(s * 45 + wob, -118, s * 56 + wob, -135);
    ctx.stroke();
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(s * 56 + wob, -138, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = '#7CE84A';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, 0, 86, 74, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // 3 big round eyes
  [
    [-34, -4],
    [0, -24],
    [34, -4],
  ].forEach(([ex, ey]) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ex, ey, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.INK;
    ctx.beginPath();
    ctx.arc(ex - 2, ey, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  // Big cheeky smile
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(0, 22, 24, 0.15, Math.PI - 0.15);
  ctx.stroke();

  ctx.restore();
  ctx.restore();
}

function drawCrownAndBalloon(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  scale: number,
  t: number
) {
  ctx.save();
  // Shiny gold crown atop bystander head
  const headTopY = charY - 520 * scale;
  ctx.save();
  ctx.translate(charX, headTopY);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-54, 10);
  ctx.lineTo(-64, -52);
  ctx.lineTo(-24, -18);
  ctx.lineTo(0, -68);
  ctx.lineTo(24, -18);
  ctx.lineTo(64, -52);
  ctx.lineTo(54, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Floating glossy balloon in hand
  const handX = charX - 96 * scale;
  const handY = charY - 235 * scale;
  const bx = handX - 42;
  const by = handY - 255 + Math.sin(t * 3.1) * 14;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(handX, handY);
  ctx.quadraticCurveTo(handX - 28, handY - 120, bx, by + 54);
  ctx.stroke();

  ctx.fillStyle = '#EF4444';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(bx, by, 44, 54, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(bx - 14, by - 18, 10, 18, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoffeeCup(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x + 92 * scale, y - 240 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-16, -22, 32, 42, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(16, -2, 10, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

function drawFocusRedDot(ctx: CanvasRenderingContext2D, t: number, alpha: number) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = 540;
  const cy = 1020;
  const pulse = (t * 1.45) % 1;
  ctx.strokeStyle = `rgba(225, 29, 72, ${(1 - pulse) * 0.72})`;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 24 + pulse * 44, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#E11D48';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 20 + Math.sin(t * 7) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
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
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.lineTo(-8, 24);
  ctx.lineTo(32, -22);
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
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Counter-clockwise replay loop arrow (no text)
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 38, -Math.PI * 0.68, Math.PI * 0.92, false);
  ctx.stroke();

  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.moveTo(-36, -18);
  ctx.lineTo(-10, -34);
  ctx.lineTo(-16, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderBrainLieFrame(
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
  const activePhrase = phrases[activeIdx] ?? phrases[0];
  const sid = activePhrase.shotId;
  const lt = Math.max(0, clampedT - activePhrase.start);
  const segLen = Math.max(0.2, activePhrase.end - activePhrase.start);
  const u = clamp(lt / segLen);

  const jumpTimes = getBrainJumpTimes(phrases);
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const b04 = byId.get('b04');
  const b06 = byId.get('b06');
  const b09 = byId.get('b09');
  const b10 = byId.get('b10');
  const b11 = byId.get('b11');
  const b12 = byId.get('b12');

  const trickStart = b04 ? b04.start - 0.15 : 9.2;
  const trickEnd = b06 ? b06.end - 0.2 : 14.1;

  // Trick 1: Sky & room darken silently across trickStart..trickEnd
  const nightProg = clamp((clampedT - trickStart) / Math.max(1.5, trickEnd - trickStart));

  // Trick 2: Left bystander transforms silently mid-count
  const morphT = trickStart + (trickEnd - trickStart) * 0.48;
  const isMorphed = clampedT >= morphT;
  const morphFlash =
    clampedT >= morphT && clampedT < morphT + 0.25 ? 1 - (clampedT - morphT) / 0.25 : 0;

  // Trick 3: Alien walks behind the jumper from right to left across trickStart+0.4 .. trickEnd-0.25
  const alienStart = trickStart + 0.45;
  const alienEnd = trickEnd - 0.2;
  const alienInTrick = clampedT >= alienStart && clampedT <= alienEnd;
  const alienProg = clamp((clampedT - alienStart) / Math.max(1.0, alienEnd - alienStart));

  // Compute jumper parabolic bounce & landing dust from the 5 jump timestamps
  let jumpYOffset = 0;
  let squashX = 1;
  let squashY = 1;
  let isAirborne = false;
  let landDustProg = -1;

  for (const jt of jumpTimes) {
    const dt = clampedT - jt;
    if (dt >= -0.08 && dt < 0) {
      // Anticipation squat
      const q = (dt + 0.08) / 0.08;
      squashY = lerp(1, 0.85, q);
      squashX = lerp(1, 1.12, q);
    } else if (dt >= 0 && dt <= 0.42) {
      // Parabolic air leap
      const p = dt / 0.42;
      const arc = 4 * p * (1 - p);
      jumpYOffset = -230 * arc;
      squashY = 1 + 0.1 * (1 - arc);
      squashX = 1 - 0.06 * (1 - arc);
      isAirborne = true;
    } else if (dt > 0.42 && dt <= 0.56) {
      // Landing cushion + dust puff
      const lp = (dt - 0.42) / 0.14;
      squashY = lerp(0.84, 1, lp);
      squashX = lerp(1.12, 1, lp);
      landDustProg = lp;
    }
  }

  // Camera framing
  let camX = 0;
  let camY = 0;
  let zoom = 1.0;

  if (sid === 1) {
    zoom = lerp(1.0, 1.08, easeOutCubic(u));
    camY = lerp(20, -10, u);
  } else if (sid === 2) {
    zoom = lerp(1.12, 1.2, easeOutCubic(u));
    camY = -40;
  } else if (sid >= 3 && sid <= 6) {
    // Locked rock-steady frame during focus test so viewer's eyes stay fixed on red dot
    zoom = 1.0;
    camX = 0;
    camY = 0;
  } else if (sid === 7 || sid === 8) {
    zoom = lerp(1.04, 1.16, easeOutCubic(u));
    camY = -30;
  } else if (sid === 9 && b09) {
    // Reveal 1: Zoom to alien in center-right background
    const ru = easeOutCubic(clamp((clampedT - b09.start) / 0.55));
    camX = lerp(0, 130, ru);
    camY = lerp(0, -40, ru);
    zoom = lerp(1.0, 1.24, ru);
  } else if (sid === 10 && b10) {
    // Reveal 2: Pan up to darkened starry night window & moon
    const ru = easeOutCubic(clamp((clampedT - b10.start) / 0.45));
    camX = lerp(130, 0, ru);
    camY = lerp(-40, -340, ru);
    zoom = lerp(1.24, 1.32, ru);
  } else if (sid === 11 && b11) {
    // Reveal 3: Swing left to transformed red crowned bystander + balloon
    const ru = easeOutCubic(clamp((clampedT - b11.start) / 0.5));
    camX = lerp(0, -210, ru);
    camY = lerp(-340, -25, ru);
    zoom = lerp(1.32, 1.28, ru);
  } else if (sid === 12 && b12) {
    // Finale: Pull back wide to show all 3 rings + replay icon
    const ru = easeInOutCubic(clamp((clampedT - b12.start) / 0.6));
    camX = lerp(-210, 0, ru);
    camY = lerp(-25, 0, ru);
    zoom = lerp(1.28, 1.0, ru);
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  ctx.save();
  ctx.translate(REF_W / 2, REF_H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2 - camX, -REF_H / 2 - camY);

  // 1) Room & Morphing Window
  drawRoomStage(ctx, nightProg, clampedT);

  // 2) Alien walking behind (or standing in reveal shots 9 & 12)
  if (alienInTrick) {
    const ax = lerp(1160, -140, alienProg);
    drawCartoonAlien(ctx, ax, 1445, 0.88, alienProg * 28, clampedT);
  } else if (sid === 9 || sid === 12) {
    const popSc = sid === 9 ? easeOutBack(clamp(lt / 0.35)) : 1;
    ctx.save();
    ctx.translate(770, 1445);
    ctx.scale(popSc, popSc);
    drawCartoonAlien(ctx, 0, 0, 0.9, clampedT * 4, clampedT);
    ctx.restore();
  }

  // 3) Left Bystander (silent morph into red suit + crown + sunglasses + balloon)
  const bystanderX = 195;
  const bystanderY = 1525;
  const bystanderScale = 0.88;
  drawChar(
    ctx,
    isMorphed ? BYSTANDER_TRICK_CFG : BYSTANDER_DAY_CFG,
    {
      x: bystanderX,
      y: bystanderY,
      scale: bystanderScale,
      face: 0.45,
      pose: isMorphed ? 'wave' : 'hold',
      emotion: isMorphed ? 'smug' : 'neutral',
    },
    clampedT
  );
  if (!isMorphed) {
    drawCoffeeCup(ctx, bystanderX, bystanderY, bystanderScale);
  } else {
    drawCrownAndBalloon(ctx, bystanderX, bystanderY, bystanderScale, clampedT);
  }
  if (morphFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${morphFlash * 0.25})`;
    ctx.beginPath();
    ctx.arc(bystanderX, bystanderY - 240, 170, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Landing Dust Puff on Floor
  if (landDustProg >= 0) {
    ctx.save();
    ctx.globalAlpha = 1 - landDustProg;
    ctx.strokeStyle = '#FFF6DC';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(540, 1528, 70 + landDustProg * 85, 18 + landDustProg * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5) Center Jumper Stick Figure
  const heroX = sid >= 9 && sid <= 11 ? 575 : 540;
  const heroPose = isAirborne
    ? 'celebrate'
    : sid === 1
      ? 'explain'
      : sid === 2
        ? 'point'
        : sid === 7 || sid === 8
          ? 'hips'
          : sid === 9
            ? 'present'
            : sid === 11
              ? 'present_left'
              : sid === 12
                ? 'point'
                : 'idle';
  const heroEmo = isAirborne
    ? 'excited'
    : sid === 1
      ? 'smug'
      : sid === 7
        ? 'thinking'
        : sid === 8
          ? 'happy'
          : sid >= 9
            ? 'smug'
            : 'smile';

  drawChar(
    ctx,
    HERO_CFG,
    {
      x: heroX,
      y: 1525 + jumpYOffset,
      scale: 1.08,
      face: sid === 9 ? 0.65 : sid === 11 ? -0.65 : 0.15,
      pose: heroPose,
      emotion: heroEmo,
      squashX,
      squashY,
      shadowAlpha: isAirborne ? 0.12 : 0.25,
    },
    clampedT
  );

  // 6) Red Marker Reveal Rings (World Space so camera zoom frames them!)
  if (sid === 9 && b09) {
    drawRedMarkerRing(ctx, 770, 1220, 155, 250, (clampedT - b09.start) / 0.55);
  }
  if (sid === 10 && b10) {
    drawRedMarkerRing(ctx, 540, 515, 340, 265, (clampedT - b10.start) / 0.5);
  }
  if (sid === 11 && b11) {
    drawRedMarkerRing(ctx, 190, 1240, 195, 325, (clampedT - b11.start) / 0.55);
  }
  if (sid === 12 && b12) {
    const rp = clamp((clampedT - b12.start) / 0.45 + 0.35);
    drawRedMarkerRing(ctx, 770, 1220, 150, 240, rp);
    drawRedMarkerRing(ctx, 540, 515, 330, 255, rp);
    drawRedMarkerRing(ctx, 190, 1240, 185, 315, rp);
  }

  ctx.restore(); // End Camera Transform

  // 7) Screen-space pure graphic cues (ZERO text / ZERO subtitles)
  // Hypnotic Red Focus Dot during counting window (shots 3..6)
  if (sid >= 3 && sid <= 6) {
    const fadeIn = clamp((clampedT - (phrases[2]?.start ?? 4.55) - 0.3) / 0.35);
    const fadeOut = sid === 6 ? clamp((1 - u) * 2.5) : 1;
    drawFocusRedDot(ctx, clampedT, fadeIn * fadeOut);
  }

  // Green check badge in shot 8 ("Tebrikler, doğru bildin.")
  if (sid === 8) {
    drawCheckBadge(ctx, 540, 880, lt / 0.32);
  }

  // Circular rewind/replay graphic arrow in finale shot 12
  if (sid === 12) {
    drawRewindIcon(ctx, 540, 915, clampedT, lt / 0.35);
  }

  // Subtle paper vignette
  const vig = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 460, REF_W / 2, REF_H / 2, 1140);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(12, 11, 16, 0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
