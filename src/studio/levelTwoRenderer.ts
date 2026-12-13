import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  drawRedMarkerRing,
  drawStamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import { getLevelTwoBounceSchedule } from './levelTwoTimelineData';
import type { PhraseCue } from './types';

function lerpHex(hexA: string, hexB: string, t: number): string {
  const u = clamp(t);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, u));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, u));
  const bl = Math.round(lerp(a & 255, b & 255, u));
  return `rgb(${r},${g},${bl})`;
}

const GUARD_CFG: CharConfig = {
  id: 'l2_guard',
  skin: 'tan',
  outfit: 'suit',
  torsoColor: '#1E3A8A',
  torsoShadow: '#172554',
  tieColor: '#FACC15',
  hair: 'short',
  hairColor: '#1F1A18',
  glasses: true,
};

const THIEF_CFG: CharConfig = {
  id: 'l2_thief',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#111827',
  torsoShadow: '#030712',
  hair: 'short',
  hairColor: '#09090B',
};

function drawMuseumGallery(
  ctx: CanvasRenderingContext2D,
  blindProg: number,
  t: number
) {
  const bp = clamp(blindProg);

  // Sleek Museum Vault wall (warm slate-ivory -> subtle moody dusk-violet as tricks happen)
  ctx.fillStyle = lerpHex('#EAE2D3', '#23283B', bp * 0.45);
  ctx.fillRect(-350, -350, REF_W + 700, 1830);

  // Subtle architectural wainscoting / wall paneling
  ctx.strokeStyle = 'rgba(24, 22, 27, 0.14)';
  ctx.lineWidth = 5;
  for (let px = -120; px < REF_W + 120; px += 340) {
    ctx.strokeRect(px, 600, 290, 820);
  }

  // Polished marble museum floor (clean y = 1465..1920 left open for CapCut captions)
  ctx.fillStyle = lerpHex('#B9A68B', '#484E64', bp * 0.5);
  ctx.fillRect(-350, 1465, REF_W + 700, 720);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-350, 1465);
  ctx.lineTo(REF_W + 350, 1465);
  ctx.stroke();

  // Floor perspective tile seams
  ctx.strokeStyle = 'rgba(24, 22, 27, 0.18)';
  ctx.lineWidth = 3;
  for (let x = -220; x <= REF_W + 220; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 1465);
    ctx.lineTo(x + (x - 540) * 0.45, 2150);
    ctx.stroke();
  }

  // Soft overhead gallery spotlight beams
  const beam = ctx.createRadialGradient(540, 250, 40, 540, 1080, 720);
  beam.addColorStop(0, 'rgba(255, 250, 225, 0.28)');
  beam.addColorStop(1, 'rgba(255, 250, 225, 0)');
  ctx.fillStyle = beam;
  ctx.fillRect(-100, 0, REF_W + 200, 1465);

  // =========================================================================
  // TRICK 3: Wall Plaque / Sign silently flips "LEVEL 2" -> "BLIND"
  // =========================================================================
  const sx = 540;
  const sy = 330;
  ctx.save();
  ctx.translate(sx, sy);

  // Hanging brass chains
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-165, -90);
  ctx.lineTo(-165, -340);
  ctx.moveTo(165, -90);
  ctx.lineTo(165, -340);
  ctx.stroke();

  // Plaque frame
  ctx.fillStyle = lerpHex('#1E293B', '#450A0A', bp);
  ctx.strokeStyle = lerpHex('#FACC15', '#EF4444', bp);
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-245, -92, 490, 184, 22);
  ctx.fill();
  ctx.stroke();

  // Inner subtle border
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-227, -74, 454, 148, 14);
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 84px Impact, "Arial Black", sans-serif';
  if (bp < 0.5) {
    ctx.globalAlpha = 1 - bp * 2;
    ctx.fillStyle = '#FACC15';
    ctx.fillText('LEVEL 2', 0, 4);
  } else {
    ctx.globalAlpha = (bp - 0.5) * 2;
    ctx.fillStyle = '#FCA5A5';
    ctx.fillText('BLIND', 0, 4 + Math.sin(t * 9) * 1.5);
  }
  ctx.restore();
}

function drawDiamondPedestal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  hasDiamond: boolean,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Tall marble display plinth
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-72, -310, 144, 310);
  ctx.strokeRect(-72, -310, 144, 310);

  // Pedestal top cap + velvet cushion
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-84, -334, 168, 28);
  ctx.strokeRect(-84, -334, 168, 28);

  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.roundRect(-64, -358, 128, 28, 10);
  ctx.fill();
  ctx.stroke();

  if (hasDiamond) {
    // Sparkling cyan diamond sitting on velvet cushion
    const bob = Math.sin(t * 4) * 4;
    ctx.save();
    ctx.translate(0, -408 + bob);

    const glow = ctx.createRadialGradient(0, 0, 6, 0, 0, 74);
    glow.addColorStop(0, 'rgba(56, 189, 248, 0.55)');
    glow.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-34, -22);
    ctx.lineTo(34, -22);
    ctx.lineTo(52, 4);
    ctx.lineTo(0, 50);
    ctx.lineTo(-52, 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Facet lines
    ctx.fillStyle = '#BAE6FD';
    ctx.beginPath();
    ctx.moveTo(-22, -22);
    ctx.lineTo(22, -22);
    ctx.lineTo(0, 44);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  } else {
    // Open empty glass case lid / tiny note "?" left behind
    ctx.fillStyle = 'rgba(239, 68, 68, 0.25)';
    ctx.beginPath();
    ctx.ellipse(0, -372, 44, 12, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawDiamondIcon(ctx: CanvasRenderingContext2D, x: number, y: number, scale = 0.7) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-34, -22);
  ctx.lineTo(34, -22);
  ctx.lineTo(52, 4);
  ctx.lineTo(0, 50);
  ctx.lineTo(-52, 4);
  ctx.closePath();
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

export function renderLevelTwoFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
) {
  const ct = clamp(t, 0, duration);
  let activeIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (ct < phrases[i].end) {
      activeIdx = i;
      break;
    }
  }
  const active = phrases[activeIdx] ?? phrases[0];
  const sid = active.shotId;
  const lt = Math.max(0, ct - active.start);
  const segLen = Math.max(0.2, active.end - active.start);
  const u = clamp(lt / segLen);

  const bounces = getLevelTwoBounceSchedule(phrases);
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const p03 = byId.get('l2_03');
  const p06 = byId.get('l2_06');
  const p10 = byId.get('l2_10');
  const p11 = byId.get('l2_11');
  const p12 = byId.get('l2_12');
  const p13 = byId.get('l2_13');
  const p14 = byId.get('l2_14');

  const b1 = bounces[0]?.tHit ?? 4.01;
  const b2 = bounces[1]?.tHit ?? 5.41;
  const b3 = bounces[2]?.tHit ?? 6.58;
  const b4 = bounces[3]?.tHit ?? 7.66;
  const b5 = bounces[4]?.tHit ?? 8.63;
  const b6 = bounces[5]?.tHit ?? 9.43;

  // =========================================================================
  // 4 SNEAKY REALITY SHIFTS (happening silently while eyes chase the ball!)
  // =========================================================================
  // 1) Guard on left calmly fades/slips out into the shadows (b2..b4)
  const guardAlpha = sid >= 10 ? 0 : 1 - easeInOutCubic(clamp((ct - b2) / Math.max(0.8, b4 - b2)));

  // 2) Sign flips silently "LEVEL 2" -> "BLIND" (b3..b5)
  const blindProg = sid >= 10 ? 1 : easeInOutCubic(clamp((ct - b3) / Math.max(0.8, b5 - b3)));

  // 3) Masked Thief silently walks in on right, steals diamond at b4+0.3s, walks off by b6
  const stealStart = b2 + 0.35;
  const grabT = b4 + 0.25;
  const stealEnd = b6 - 0.1;
  const hasDiamond = sid >= 10 ? false : ct < grabT;
  let thiefVisible = false;
  let thiefX = 1140;
  let thiefHasDiamond = false;
  if (ct >= stealStart && ct <= stealEnd && sid < 10) {
    thiefVisible = true;
    if (ct < grabT) {
      thiefX = lerp(1140, 910, easeOutCubic((ct - stealStart) / (grabT - stealStart)));
    } else {
      thiefX = lerp(910, 1150, easeInOutCubic((ct - grabT) / (stealEnd - grabT)));
      thiefHasDiamond = true;
    }
  } else if (sid === 11 || sid === 14) {
    thiefVisible = true;
    thiefX = sid === 11 ? 920 : 945;
    thiefHasDiamond = true;
  }

  // 4) THE BALL ITSELF silently shifts from Electric Blue -> Crimson Red across b4..b6!
  const ballRedProg = sid >= 10 ? 1 : easeInOutCubic(clamp((ct - b4) / Math.max(0.6, b6 - b4)));

  // =========================================================================
  // BALL BOUNCE PHYSICS (6 crisp floor hits across b1..b6)
  // =========================================================================
  const floorY = 1418;
  const ballR = 46;
  const restY = floorY - ballR;
  let ballX = 540;
  let ballY = 580;
  let ballSquashX = 1;
  let ballSquashY = 1;
  let bounceFlash = 0;
  let activeFloorRingX = 540;

  const entryStart = p03 ? p03.start + 0.2 : 2.95;
  if (ct < entryStart) {
    ballX = 540;
    ballY = 620 + Math.sin(ct * 3.5) * 14;
  } else if (ct < b1) {
    const k = clamp((ct - entryStart) / Math.max(0.25, b1 - entryStart));
    ballX = lerp(540, bounces[0].x, k);
    ballY = lerp(620, restY, k * k);
  } else if (ct <= b6) {
    // Find which bounce interval [bi, bi+1] we're inside
    for (let i = 0; i < bounces.length - 1; i++) {
      const a = bounces[i];
      const b = bounces[i + 1];
      if (ct >= a.tHit && ct <= b.tHit) {
        const span = Math.max(0.2, b.tHit - a.tHit);
        const k = clamp((ct - a.tHit) / span);
        const arc = 4 * k * (1 - k);
        const peakLift = i % 2 === 0 ? 590 : 510;
        ballX = lerp(a.x, b.x, k);
        ballY = restY - peakLift * arc;

        // Crisp impact squash near floor hits
        if (k < 0.14) {
          const s = 1 - k / 0.14;
          ballSquashX = 1 + 0.24 * s;
          ballSquashY = 1 - 0.22 * s;
          bounceFlash = s;
          activeFloorRingX = a.x;
        } else if (k > 0.88) {
          const s = (k - 0.88) / 0.12;
          ballSquashX = 1 + 0.18 * s;
          ballSquashY = 1 - 0.16 * s;
        }
        break;
      }
    }
  } else {
    // Settles cleanly after Bounce 6 on "And stop."
    const after = ct - b6;
    const settleArc = after < 0.26 ? Math.sin((after / 0.26) * Math.PI) * 75 : 0;
    ballX = 540;
    ballY = restY - settleArc;
    if (after < 0.16) {
      const s = 1 - after / 0.16;
      ballSquashX = 1 + 0.26 * s;
      ballSquashY = 1 - 0.24 * s;
      bounceFlash = s;
      activeFloorRingX = 540;
    }
  }

  // =========================================================================
  // CAMERA FRAMING PER SHOT
  // =========================================================================
  let camX = 0;
  let camY = 0;
  let zoom = 1.0;

  if (sid === 1) {
    zoom = lerp(1.0, 1.08, easeOutCubic(u));
    camY = -10;
  } else if (sid === 2) {
    zoom = lerp(1.08, 1.12, easeOutCubic(u));
    camY = -18;
  } else if (sid >= 3 && sid <= 6) {
    // Locked stable frame during counting so gaze tracking is silky smooth
    zoom = 1.0;
    camX = 0;
    camY = 0;
  } else if (sid === 7 || sid === 8) {
    zoom = lerp(1.0, 1.1, easeOutCubic(u));
    camY = 15;
  } else if (sid === 9) {
    zoom = lerp(1.1, 1.02, easeOutCubic(u));
    camY = 0;
  } else if (sid === 10 && p10) {
    // Reveal 1: Guard vanished on left
    const ru = easeOutCubic(clamp((ct - p10.start) / 0.35));
    camX = lerp(0, -230, ru);
    camY = lerp(0, 15, ru);
    zoom = lerp(1.0, 1.28, ru);
  } else if (sid === 11 && p11) {
    // Reveal 2: Thief stole diamond on right
    const ru = easeOutCubic(clamp((ct - p11.start) / 0.35));
    camX = lerp(-230, 235, ru);
    camY = lerp(15, 10, ru);
    zoom = lerp(1.28, 1.28, ru);
  } else if (sid === 12 && p12) {
    // Reveal 3: Wall sign flipped to BLIND
    const ru = easeOutCubic(clamp((ct - p12.start) / 0.35));
    camX = lerp(235, 0, ru);
    camY = lerp(10, -390, ru);
    zoom = lerp(1.28, 1.36, ru);
  } else if (sid === 13 && p13) {
    // Reveal 4: Ball turned RED
    const ru = easeOutCubic(clamp((ct - p13.start) / 0.35));
    camX = 0;
    camY = lerp(-390, 220, ru);
    zoom = lerp(1.36, 1.34, ru);
  } else if (sid === 14 && p14) {
    // Pull wide showing ALL 4 red rings simultaneously + Rewind CTA
    const ru = easeInOutCubic(clamp((ct - p14.start) / 0.45));
    camX = 0;
    camY = lerp(220, 0, ru);
    zoom = lerp(1.34, 1.0, ru);
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  ctx.save();
  ctx.translate(REF_W / 2, REF_H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2 - camX, -REF_H / 2 - camY);

  // 1) Museum Gallery + "LEVEL 2 -> BLIND" Sign
  drawMuseumGallery(ctx, blindProg, ct);

  // 2) Guard on Left (quietly vanishes during bounce 2 -> 4)
  if (guardAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = guardAlpha;
    drawChar(
      ctx,
      GUARD_CFG,
      { x: 185, y: 1470, scale: 0.9, face: 0.55, pose: 'hips', emotion: 'neutral' },
      ct
    );
    ctx.restore();
  } else if (sid === 10 || sid === 14) {
    // Faint dashed ghost outline showing where guard used to stand
    ctx.save();
    ctx.setLineDash([12, 10]);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(105, 1005, 160, 445, 45);
    ctx.stroke();
    ctx.restore();
  }

  // 3) Diamond Pedestal + Thief on Right
  drawDiamondPedestal(ctx, 895, 1465, hasDiamond, ct);
  if (thiefVisible) {
    drawChar(
      ctx,
      THIEF_CFG,
      {
        x: thiefX,
        y: 1470,
        scale: 0.88,
        face: thiefHasDiamond ? 0.6 : -0.75,
        pose: 'hold',
        emotion: 'smug',
        walkPhase: sid >= 10 ? 0 : ct * 11,
      },
      ct
    );
    if (thiefHasDiamond) {
      drawDiamondIcon(ctx, thiefX - 75, 1215, 0.65);
    }
  }

  // 4) Floor impact shock ring
  if (bounceFlash > 0) {
    ctx.save();
    ctx.globalAlpha = bounceFlash;
    ctx.strokeStyle = ballRedProg > 0.5 ? '#FCA5A5' : '#BAE6FD';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(
      activeFloorRingX,
      floorY + 6,
      54 + (1 - bounceFlash) * 65,
      14 + (1 - bounceFlash) * 12,
      0,
      0,
      Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  // 5) Bouncing Target Ball (Blue -> Red shift!)
  ctx.save();
  // Ground shadow scaled by height
  const heightFrac = clamp((restY - ballY) / 600);
  ctx.fillStyle = `rgba(15, 23, 42, ${lerp(0.34, 0.08, heightFrac)})`;
  ctx.beginPath();
  ctx.ellipse(ballX, floorY + 6, lerp(52, 24, heightFrac), lerp(14, 7, heightFrac), 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(ballX, ballY);
  ctx.scale(ballSquashX, ballSquashY);

  const bGlow = ctx.createRadialGradient(0, 0, ballR * 0.6, 0, 0, ballR * 1.55);
  bGlow.addColorStop(
    0,
    ballRedProg > 0.5 ? 'rgba(239, 68, 68, 0.42)' : 'rgba(56, 189, 248, 0.42)'
  );
  bGlow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = bGlow;
  ctx.beginPath();
  ctx.arc(0, 0, ballR * 1.55, 0, Math.PI * 2);
  ctx.fill();

  const ballGrad = ctx.createRadialGradient(-14, -14, 8, 0, 0, ballR);
  ballGrad.addColorStop(0, lerpHex('#93C5FD', '#FCA5A5', ballRedProg));
  ballGrad.addColorStop(0.55, lerpHex('#2563EB', '#EF4444', ballRedProg));
  ballGrad.addColorStop(1, lerpHex('#1E3A8A', '#991B1B', ballRedProg));
  ctx.fillStyle = ballGrad;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, 0, ballR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp highlight glint
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.beginPath();
  ctx.ellipse(-15, -17, 13, 8, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // 6) Red Marker Rings + Short Graphic Labels on Reveals (all above y=1450!)
  if (sid === 10 && p10) {
    drawRedMarkerRing(ctx, 185, 1230, 145, 250, (ct - p10.start) / 0.35);
    drawPopLabel(ctx, 'VANISHED!', 250, 900, (ct - p10.start) / 0.25, '#EF4444', 440, 56);
  }
  if (sid === 11 && p11) {
    drawRedMarkerRing(ctx, 895, 1185, 155, 260, (ct - p11.start) / 0.35);
    drawPopLabel(ctx, 'STOLEN!', 810, 860, (ct - p11.start) / 0.25, '#FACC15', 420, 58);
  }
  if (sid === 12 && p12) {
    drawRedMarkerRing(ctx, 540, 330, 275, 120, (ct - p12.start) / 0.35);
    drawPopLabel(ctx, 'CHANGED!', 540, 515, (ct - p12.start) / 0.25, '#FCA5A5', 480, 54);
  }
  if (sid === 13 && p13) {
    drawRedMarkerRing(ctx, 540, restY, 95, 95, (ct - p13.start) / 0.35);
    drawPopLabel(ctx, 'BLUE ➔ RED!', 540, 1185, (ct - p13.start) / 0.25, '#EF4444', 560, 62);
  }
  if (sid === 14 && p14) {
    const rp = clamp((ct - p14.start) / 0.4 + 0.3);
    drawRedMarkerRing(ctx, 185, 1230, 138, 240, rp);
    drawRedMarkerRing(ctx, 895, 1185, 150, 250, rp);
    drawRedMarkerRing(ctx, 540, 330, 265, 115, rp);
    drawRedMarkerRing(ctx, 540, restY, 85, 85, rp);
  }

  ctx.restore(); // End Camera Transform

  // 7) Screen-space non-subtitle focal visual hooks
  if (sid === 1 || sid === 2) {
    drawPopLabel(ctx, 'LEVEL 2', 540, 168, clamp(lt / 0.25), '#FACC15', 560, 66);
    if (sid === 2) {
      drawStamp(ctx, '99% FAIL', 540, 745, lt / 0.3, -8, '#EF4444');
    }
  } else if (sid === 7) {
    drawPopLabel(ctx, '6?', 540, 795, clamp(lt / 0.2), '#4ADE80', 340, 130);
    drawCheckBadge(ctx, 540, 965, (lt - 0.22) / 0.25);
  } else if (sid === 8) {
    drawCheckBadge(ctx, 540, 860, 1);
    drawPopLabel(ctx, 'EASY PART ✓', 540, 1020, clamp(lt / 0.22), '#FACC15', 640, 56);
  } else if (sid === 14) {
    drawRewindIcon(ctx, 540, 820, ct, lt / 0.3);
    drawStamp(ctx, 'REWIND & SCORE 👇', 540, 985, (u - 0.15) * 2.2, -5, '#FACC15');
  }

  // Subtle dark vignette (keeps bottom y >= 1500 crystal clear for CapCut captions)
  const vig = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 460, REF_W / 2, REF_H / 2, 1140);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(10, 12, 18, 0.28)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
