import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  drawSpeechThoughtBubble,
  drawStamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const ADAM_CFG: CharConfig = {
  id: 'cinema_adam',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#3B6E9C',
  torsoShadow: '#264B6E',
  hair: 'short',
  hairColor: '#241B17',
};

const TEMEL_CFG: CharConfig = {
  id: 'cinema_temel',
  skin: 'tan',
  outfit: 'sweater',
  torsoColor: '#D97706',
  torsoShadow: '#9A4D04',
  hair: 'short',
  hairColor: '#292524',
  moustache: true,
  hat: 'cap',
  hatColor: '#292524',
};

const BALD_CFG: CharConfig = {
  id: 'cinema_bald',
  skin: 'olive',
  outfit: 'tshirt',
  torsoColor: '#334155',
  torsoShadow: '#1E293B',
  hair: 'bald',
  hairColor: '#57534E',
};

function drawCinemaSeat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale = 1,
  rowTag?: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Seat back (velvet crimson)
  ctx.fillStyle = '#7F1D1D';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-72, -230, 144, 155, 22);
  ctx.fill();
  ctx.stroke();

  // Inner velvet cushion stitching
  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.roundRect(-56, -214, 112, 122, 14);
  ctx.fill();

  // Seat base cushion
  ctx.fillStyle = '#7F1D1D';
  ctx.beginPath();
  ctx.roundRect(-78, -90, 156, 46, 14);
  ctx.fill();
  ctx.stroke();

  // Armrests
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(-88, -110, 22, 64, 8);
  ctx.roundRect(66, -110, 22, 64, 8);
  ctx.fill();
  ctx.stroke();

  // Pedestal stand
  ctx.fillStyle = '#111827';
  ctx.fillRect(-20, -44, 40, 44);
  ctx.strokeRect(-20, -44, 40, 44);

  if (rowTag) {
    ctx.fillStyle = 'rgba(24,22,27,0.88)';
    ctx.strokeStyle = PALETTE.GOLD;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-52, -32, 104, 28, 7);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.GOLD;
    ctx.font = '800 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(rowTag, 0, -17);
  }

  ctx.restore();
}

function drawCinemaBackdrop(
  ctx: CanvasRenderingContext2D,
  t: number,
  frontMode: boolean
) {
  // Deep theater gradient wall
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 1560);
  wallGrad.addColorStop(0, '#130D21');
  wallGrad.addColorStop(0.55, '#211330');
  wallGrad.addColorStop(1, '#2D162C');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, REF_W, REF_H);

  // Side velvet drapes
  [0, REF_W - 88].forEach((cx, side) => {
    ctx.fillStyle = '#4A0D1D';
    ctx.fillRect(cx, 0, 88, 1550);
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    for (let px = 22; px < 88; px += 22) {
      ctx.beginPath();
      ctx.moveTo(cx + px, 0);
      ctx.lineTo(cx + px, 1550);
      ctx.stroke();
    }
    ctx.fillStyle = '#2B0610';
    ctx.fillRect(side === 0 ? cx + 68 : cx, 0, 20, 1550);
  });

  // Projection booth window + light cone from top-left
  ctx.fillStyle = '#0B0914';
  ctx.strokeStyle = PALETTE.GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(104, 118, 128, 76, 12);
  ctx.fill();
  ctx.stroke();

  const flicker = 0.85 + 0.15 * Math.sin(t * 21) + 0.08 * Math.cos(t * 13);
  ctx.fillStyle = `rgba(254, 240, 138, ${0.95 * flicker})`;
  ctx.beginPath();
  ctx.arc(168, 156, 20, 0, Math.PI * 2);
  ctx.fill();

  // Diagonal projector beam across the theater
  const beamGrad = ctx.createLinearGradient(168, 156, 1020, 960);
  beamGrad.addColorStop(0, `rgba(254, 243, 199, ${0.3 * flicker})`);
  beamGrad.addColorStop(0.5, `rgba(191, 219, 254, ${0.14 * flicker})`);
  beamGrad.addColorStop(1, 'rgba(191, 219, 254, 0.02)');
  ctx.fillStyle = beamGrad;
  ctx.beginPath();
  ctx.moveTo(168, 140);
  ctx.lineTo(1080, 460);
  ctx.lineTo(1080, 1260);
  ctx.lineTo(154, 174);
  ctx.closePath();
  ctx.fill();

  // Glowing EXIT / ÇIKIŞ sign top-right
  ctx.fillStyle = '#064E3B';
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(780, 120, 156, 52, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#A7F3D0';
  ctx.font = '900 26px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('ÇIKIŞ', 858, 148);

  // Movie screen strip peeking from right wall
  ctx.save();
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(frontMode ? 885 : 915, 290, 145, 760, 14);
  ctx.fill();
  ctx.stroke();
  const scrAlpha = 0.36 + 0.14 * Math.sin(t * 9.5);
  ctx.fillStyle = `rgba(147, 197, 253, ${scrAlpha})`;
  ctx.fillRect(frontMode ? 900 : 930, 315, 110, 710);
  ctx.restore();

  // Stepped theater carpet tiers
  ctx.fillStyle = '#251735';
  ctx.fillRect(0, 1330, REF_W, 590);

  // Upper step (rear row platform)
  ctx.fillStyle = '#331E47';
  ctx.fillRect(0, 1330, frontMode ? 520 : 540, 165);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 1495);
  ctx.lineTo(frontMode ? 520 : 540, 1495);
  ctx.lineTo(frontMode ? 520 : 540, 1650);
  ctx.lineTo(REF_W, 1650);
  ctx.stroke();

  // Gold step strip LEDs
  ctx.fillStyle = PALETTE.GOLD;
  ctx.fillRect(0, 1487, frontMode ? 516 : 536, 8);
  ctx.fillRect(frontMode ? 520 : 540, 1642, REF_W, 8);

  // Subtle floor carpet pattern
  ctx.fillStyle = '#1D1229';
  ctx.fillRect(0, 1650, REF_W, 270);
}

function drawBaldShineAndMarks(
  ctx: CanvasRenderingContext2D,
  headX: number,
  headY: number,
  slapCount: number,
  flashAge: number,
  glareBeamTo?: { x: number; y: number } | null,
  t = 0
) {
  ctx.save();
  // Blinding reflection beam from bald head into Adam's eyes
  if (glareBeamTo) {
    const pulse = 0.78 + 0.22 * Math.sin(t * 14);
    const beamG = ctx.createLinearGradient(headX, headY - 30, glareBeamTo.x, glareBeamTo.y);
    beamG.addColorStop(0, `rgba(254, 240, 138, ${0.82 * pulse})`);
    beamG.addColorStop(1, 'rgba(254, 240, 138, 0.05)');
    ctx.fillStyle = beamG;
    ctx.beginPath();
    ctx.moveTo(headX - 18, headY - 46);
    ctx.lineTo(glareBeamTo.x, glareBeamTo.y - 34);
    ctx.lineTo(glareBeamTo.x, glareBeamTo.y + 28);
    ctx.lineTo(headX - 4, headY - 20);
    ctx.closePath();
    ctx.fill();
  }

  // Shiny scalp highlight star
  const glintScale = 0.85 + 0.25 * Math.sin(t * 9);
  ctx.save();
  ctx.translate(headX - 24, headY - 62);
  ctx.scale(glintScale, glintScale);
  ctx.fillStyle = '#FEF9C3';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? 28 : 9;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Accumulating red palm-print / swelling bump marks after slaps
  if (slapCount > 0) {
    const redness = clamp(slapCount * 0.26 + (flashAge >= 0 && flashAge < 1.2 ? 0.25 : 0));
    ctx.fillStyle = `rgba(220, 38, 38, ${redness})`;
    ctx.beginPath();
    ctx.ellipse(headX - 36, headY + 28, 34, 22, -0.35, 0, Math.PI * 2);
    ctx.fill();

    // Comic handprint fingers on neck/back of scalp
    ctx.strokeStyle = `rgba(185, 28, 28, ${0.75 + slapCount * 0.08})`;
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    for (let f = -1; f <= 2; f++) {
      ctx.beginPath();
      ctx.moveTo(headX - 42 + f * 9, headY + 34);
      ctx.lineTo(headX - 48 + f * 10, headY + 14);
      ctx.stroke();
    }
  }

  // Steaming red bump at 2+ slaps
  if (slapCount >= 2) {
    const bumpR = 14 + slapCount * 4;
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(headX - 28, headY - 76, bumpR, Math.PI * 0.9, Math.PI * 2.1);
    ctx.fill();
    ctx.stroke();

    // Little steam squiggles
    ctx.strokeStyle = 'rgba(248, 113, 113, 0.85)';
    ctx.lineWidth = 4;
    [-10, 14].forEach((ox, idx) => {
      const wave = Math.sin(t * 7 + idx) * 6;
      const rise = ((t * 40 + idx * 14) % 28);
      ctx.beginPath();
      ctx.moveTo(headX - 28 + ox, headY - 94 - rise * 0.4);
      ctx.quadraticCurveTo(headX - 22 + ox + wave, headY - 110 - rise * 0.6, headX - 28 + ox, headY - 126 - rise * 0.7);
      ctx.stroke();
    });
  }

  ctx.restore();
}

function drawCashBanknotes(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  label: string,
  progress: number,
  wadCount = 1
) {
  if (progress <= 0) return;
  const pop = easeOutBack(clamp(progress));
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);

  for (let i = wadCount - 1; i >= 0; i--) {
    ctx.save();
    ctx.rotate((i - (wadCount - 1) / 2) * 0.16);
    ctx.fillStyle = '#4ADE80';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.roundRect(-58, -30, 116, 60, 8);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#14532D';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(-48, -22, 96, 44);

    if (i === 0) {
      ctx.fillStyle = '#052E16';
      ctx.font = '900 22px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(label, 0, 1);
    }
    ctx.restore();
  }

  ctx.restore();
}

function drawSlapBurst(
  ctx: CanvasRenderingContext2D,
  impactX: number,
  impactY: number,
  age: number,
  label: string,
  big = false
) {
  if (age < 0 || age > 0.75) return;
  const u = clamp(age / 0.22);
  const fade = age > 0.32 ? 1 - clamp((age - 0.32) / 0.43) : 1;
  const radius = lerp(24, big ? 175 : 130, easeOutCubic(u));

  ctx.save();
  ctx.globalAlpha = fade;
  ctx.translate(impactX, impactY);

  // Expanding shockwave ring
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = lerp(12, 3, u);
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.15, 0, Math.PI * 2);
  ctx.stroke();

  // Comic jagged starburst
  ctx.fillStyle = age < 0.08 ? '#FFFFFF' : '#FACC15';
  ctx.strokeStyle = PALETTE.RED;
  ctx.lineWidth = 6;
  ctx.beginPath();
  const spikes = 12;
  for (let i = 0; i < spikes * 2; i++) {
    const a = (i * Math.PI) / spikes;
    const r = (i % 2 === 0 ? 1.0 : 0.48) * radius * 0.75;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flying speed lines + comic slap palm streak
  ctx.strokeStyle = PALETTE.WHITE;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  [-0.5, -0.2, 0.15, 0.45].forEach((ang) => {
    ctx.beginPath();
    ctx.moveTo(Math.cos(ang + Math.PI) * 55, Math.sin(ang + Math.PI) * 55);
    ctx.lineTo(Math.cos(ang + Math.PI) * (95 + u * 55), Math.sin(ang + Math.PI) * (95 + u * 55));
    ctx.stroke();
  });

  // Comic word pop above impact
  drawPopLabel(
    ctx,
    label,
    0,
    -radius - 32,
    clamp(age / 0.12),
    big ? PALETTE.RED : '#FACC15',
    420,
    big ? 68 : 56
  );
  ctx.restore();
}

function drawSlapArmSwing(
  ctx: CanvasRenderingContext2D,
  fromX: number,
  fromY: number,
  toX: number,
  toY: number,
  swingT: number // -0.2..0.4 around slap moment
) {
  if (swingT < -0.24 || swingT > 0.28) return;
  const p = clamp((swingT + 0.24) / 0.26); // 0 = wound back, 1 = impact
  const retreat = swingT > 0 ? clamp(swingT / 0.28) : 0;
  const palmX = retreat > 0 ? lerp(toX, fromX + 40, easeOutCubic(retreat)) : lerp(fromX - 65, toX, p * p);
  const palmY = retreat > 0 ? lerp(toY, fromY + 30, easeOutCubic(retreat)) : lerp(fromY - 40, toY, p);

  ctx.save();
  // Motion arc blur right before & during hit
  if (p > 0.35 && retreat < 0.5) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 10;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fromX - 50, fromY - 25);
    ctx.quadraticCurveTo((fromX + toX) * 0.5, toY - 90, palmX, palmY);
    ctx.stroke();
  }

  // Ink arm
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(fromX, fromY);
  ctx.quadraticCurveTo((fromX + palmX) * 0.5, Math.min(fromY, palmY) - 45, palmX, palmY);
  ctx.stroke();

  // Open slapping palm
  ctx.translate(palmX, palmY);
  ctx.rotate(retreat > 0 ? -0.3 : 0.35);
  ctx.fillStyle = '#E6BE8E';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.ellipse(0, 0, 24, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderCinemaSlapFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
) {
  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  // Locate active phrase
  let pIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (t < phrases[i].end) {
      pIdx = i;
      break;
    }
  }
  const active = phrases[pIdx];
  const sid = active.shotId;
  const lt = Math.max(0, t - active.start);
  const u = clamp(lt / Math.max(0.25, active.end - active.start));

  // Exact acoustic slap trigger anchors anchored to phrase positions
  const cs04 = phrases.find((p) => p.id === 'cs04');
  const cs07 = phrases.find((p) => p.id === 'cs07');
  const cs11 = phrases.find((p) => p.id === 'cs11');
  const slap1At = cs04 ? cs04.start + (cs04.end - cs04.start) * 0.475 : 16.18;
  const slap2At = cs07 ? cs07.start + (cs07.end - cs07.start) * 0.969 : 28.62;
  const slap3At = cs11 ? cs11.start + (cs11.end - cs11.start) * 0.088 : 41.68;

  const age1 = t - slap1At;
  const age2 = t - slap2At;
  const age3 = t - slap3At;
  const slapCount = (age1 >= 0 ? 1 : 0) + (age2 >= 0 ? 1 : 0) + (age3 >= 0 ? 1 : 0);

  // Camera shake on impact frames
  let shakeX = 0;
  let shakeY = 0;
  if (age1 >= 0 && age1 < 0.28) {
    const s = (1 - age1 / 0.28) * 10;
    shakeX = Math.sin(t * 95) * s;
    shakeY = Math.cos(t * 110) * s * 0.7;
  } else if (age2 >= 0 && age2 < 0.32) {
    const s = (1 - age2 / 0.32) * 13;
    shakeX = Math.sin(t * 102) * s;
    shakeY = Math.cos(t * 116) * s * 0.75;
  } else if (age3 >= 0 && age3 < 0.38) {
    const s = (1 - age3 / 0.38) * 18;
    shakeX = Math.sin(t * 110) * s;
    shakeY = Math.cos(t * 124) * s * 0.85;
  }

  ctx.save();
  ctx.translate(shakeX, shakeY);

  // Front-row focus starting at shot 10
  const frontMode = sid >= 10;
  drawCinemaBackdrop(ctx, t, frontMode);

  // Rear row seats (always visible on left/upper tier)
  const rearSeatY = 1495;
  const frontSeatY = 1650;

  if (!frontMode) {
    // === SHOTS 1–9: Rear row (Adam + Temel) right behind Kel Adam ===
    drawCinemaSeat(ctx, 200, rearSeatY, 0.92);
    drawCinemaSeat(ctx, 375, rearSeatY, 0.92, 'ARKA SIRA');

    // Adam seated in rear left seat (205)
    const adamSquint = sid === 1 || sid === 2;
    drawChar(
      ctx,
      ADAM_CFG,
      {
        x: 205,
        y: rearSeatY - 5,
        scale: 0.86,
        face: sid === 3 || sid === 7 ? 0.82 : 0.72,
        emotion: adamSquint
          ? 'worried'
          : sid === 5
            ? 'nervous'
            : sid === 7
              ? 'excited'
              : 'smile',
        pose:
          sid === 1
            ? 'facepalm'
            : sid === 3 || sid === 7
              ? 'hold'
              : sid === 9
                ? 'point'
                : 'idle',
        sit: true,
      },
      t
    );

    // Temel arrives in Shot 3 and sits right next to Adam at x=390
    if (sid >= 3) {
      const enterX = sid === 3 ? lerp(40, 390, easeOutCubic(clamp(u / 0.45))) : 390;
      const temelFace = sid === 4 && age1 > 0.25 ? 0.88 : sid === 6 ? 0.82 : sid === 8 ? 0.88 : 0.72;
      drawChar(
        ctx,
        TEMEL_CFG,
        {
          x: enterX,
          y: rearSeatY - 5,
          scale: 0.86,
          face: temelFace,
          emotion: sid === 4 || sid === 8 ? 'excited' : sid === 6 ? 'embarrassed' : 'smug',
          pose:
            sid === 4 && age1 > 0.28
              ? 'point'
              : sid === 6
                ? 'shrug'
                : sid === 8
                  ? 'point'
                  : 'idle',
          walkPhase: sid === 3 && u < 0.45 ? lt * 9 : 0,
          sit: !(sid === 3 && u < 0.42),
        },
        t
      );
    }

    // Front-middle row seat where Kel Adam sits (x=760)
    drawCinemaSeat(ctx, 760, frontSeatY, 1.04, 'ÖNÜ');

    // Kel Adam position & storming-off walk in Shot 9
    const baldExit = sid === 9 ? clamp((u - 0.32) / 0.68) : 0;
    const baldX = sid === 9 ? lerp(760, 1140, easeInOutCubic(baldExit)) : 760;
    const baldSit = !(sid === 9 && u > 0.22);
    const baldFace =
      sid === 5 || sid === 6
        ? -0.9
        : sid === 8
          ? -0.88
          : sid === 9
            ? u < 0.28
              ? -0.85
              : 0.9
            : age1 >= 0 && age1 < 0.45
              ? -0.45
              : 0.78;
    // Slight head-jolt forward on slap impact!
    const joltX =
      age1 >= 0 && age1 < 0.22
        ? Math.sin((age1 / 0.22) * Math.PI) * 28
        : age2 >= 0 && age2 < 0.24
          ? Math.sin((age2 / 0.24) * Math.PI) * 34
          : 0;

    drawChar(
      ctx,
      BALD_CFG,
      {
        x: baldX + joltX,
        y: frontSeatY - (baldSit ? 5 : 0),
        scale: 1.08,
        face: baldFace,
        emotion:
          sid === 5 || sid === 8 || sid === 9
            ? 'angry'
            : (age1 >= 0 && age1 < 0.5) || (age2 >= 0 && age2 < 0.5)
              ? 'shocked'
              : 'neutral',
        pose: sid === 5 || sid === 9 ? 'hips' : 'idle',
        squashX: 1.18, // Broad "dolap gibi" shoulders!
        sit: baldSit,
        walkPhase: sid === 9 && u > 0.25 ? lt * 10 : 0,
      },
      t
    );

    // Bald shine + glare beam into Adam's eyes (Shot 1 & 2) + progressive slap marks
    const baldHeadX = baldX + joltX;
    const baldHeadY = frontSeatY - (baldSit ? 515 : 535);
    drawBaldShineAndMarks(
      ctx,
      baldHeadX,
      baldHeadY,
      slapCount,
      Math.max(age1, age2),
      sid === 1 ? { x: 245, y: rearSeatY - 405 } : null,
      t
    );

    // Slap arm animations & impact bursts (Slap 1 & Slap 2)
    drawSlapArmSwing(ctx, 435, rearSeatY - 305, baldHeadX - 45, baldHeadY + 25, age1);
    drawSlapBurst(ctx, baldHeadX - 35, baldHeadY + 20, age1, 'ŞAP!!', false);

    drawSlapArmSwing(ctx, 435, rearSeatY - 305, baldHeadX - 45, baldHeadY + 25, age2);
    drawSlapBurst(ctx, baldHeadX - 35, baldHeadY + 20, age2, 'ŞAAAP!!', true);

    // Props & Comic Bubbles for Shots 1–9
    if (sid === 2) {
      // Thought bubble showing giant flexing muscles ("DOLAP GİBİ")
      drawSpeechThoughtBubble(
        ctx,
        'Beni ikiye böler! 💪',
        265,
        rearSeatY - 565,
        220,
        rearSeatY - 445,
        clamp(u / 0.25),
        true
      );
      drawPopLabel(ctx, 'DOLAP GİBİ!', 745, 735, clamp((u - 0.35) / 0.22), PALETTE.RED, 440, 52);
    } else if (sid === 3) {
      drawCashBanknotes(
        ctx,
        lerp(285, 360, easeOutCubic(clamp((u - 0.45) / 0.4))),
        rearSeatY - 255,
        '5.000 TL',
        clamp((u - 0.35) / 0.25),
        1
      );
      drawSpeechThoughtBubble(
        ctx,
        'Şu kele vur: 5.000 TL!',
        295,
        rearSeatY - 575,
        245,
        rearSeatY - 455,
        clamp((u - 0.15) / 0.25)
      );
    } else if (sid === 4) {
      if (age1 < 0) {
        drawPopLabel(ctx, '5.000 Mİ? HEMEN!', 410, 775, clamp(u / 0.22), PALETTE.GOLD, 480, 48);
      } else if (age1 > 0.38) {
        drawSpeechThoughtBubble(
          ctx,
          'Ula Hasan, sen burada mıydın?!',
          415,
          rearSeatY - 575,
          390,
          rearSeatY - 455,
          clamp((age1 - 0.38) / 0.2)
        );
      }
    } else if (sid === 5) {
      drawSpeechThoughtBubble(
        ctx,
        "Ne Hasan'ı kardeşim?!",
        745,
        frontSeatY - 635,
        755,
        frontSeatY - 515,
        clamp(u / 0.25)
      );
    } else if (sid === 6) {
      drawSpeechThoughtBubble(
        ctx,
        'Pardon karanlıkta karıştırdım!',
        385,
        rearSeatY - 575,
        390,
        rearSeatY - 455,
        clamp(u / 0.25)
      );
    } else if (sid === 7) {
      drawCashBanknotes(
        ctx,
        lerp(285, 395, easeOutCubic(clamp(u / 0.35))),
        rearSeatY - 255,
        u > 0.45 ? '10.000 TL' : '5.000 TL',
        clamp(u / 0.2),
        u > 0.45 ? 2 : 1
      );
      if (age2 < 0) {
        drawPopLabel(ctx, '10.000 VERİYORUM!', 360, 745, clamp((u - 0.42) / 0.22), PALETTE.LIME, 500, 46);
      }
    } else if (sid === 8) {
      drawSpeechThoughtBubble(
        ctx,
        'Hasan sensin işte, yeme beni!',
        405,
        rearSeatY - 575,
        390,
        rearSeatY - 455,
        clamp(u / 0.22)
      );
    } else if (sid === 9) {
      drawSpeechThoughtBubble(
        ctx,
        "Hasan değilim! Bi' film izletmediniz!",
        650,
        frontSeatY - 650,
        baldX,
        frontSeatY - 525,
        clamp(u / 0.22)
      );
    }
  } else {
    // === SHOTS 10–12: Front Row Climax + Ultimate Punchline! ===
    drawCinemaSeat(ctx, 185, rearSeatY, 0.84, 'ARKA SIRA');
    drawCinemaSeat(ctx, 595, frontSeatY, 0.94);
    drawCinemaSeat(ctx, 820, frontSeatY, 1.0, 'EN ÖN SIRA');

    // Adam in rear seat (now laughing or pointing excitedly)
    const adamLaugh = sid === 12;
    drawChar(
      ctx,
      ADAM_CFG,
      {
        x: 190,
        y: rearSeatY - 5,
        scale: 0.8,
        face: 0.85,
        emotion: adamLaugh ? 'happy' : 'excited',
        pose: sid === 10 ? 'point' : adamLaugh ? 'celebrate' : 'idle',
        sit: true,
      },
      t
    );

    // Temel sneaking down to x=595 behind front row seat in Shot 10, then delivering SLAP #3 in Shot 11
    const temelMove = sid === 10 ? clamp((u - 0.38) / 0.58) : 1;
    const temelX = sid === 10 ? lerp(285, 595, easeInOutCubic(temelMove)) : 595;
    const temelY = sid === 10 ? lerp(rearSeatY - 5, frontSeatY - 5, easeInOutCubic(temelMove)) : frontSeatY - 5;
    const temelWalking = sid === 10 && u > 0.38 && u < 0.95;

    // In Shot 12 ("arkadaki adamı sen sanıp"), Temel points back-left toward Adam's rear row!
    const temelFace = sid === 12 && u > 0.22 ? -0.78 : 0.86;
    drawChar(
      ctx,
      TEMEL_CFG,
      {
        x: temelX,
        y: temelY,
        scale: 0.88,
        face: temelFace,
        emotion: sid === 11 ? 'excited' : sid === 12 ? 'smug' : 'smile',
        pose:
          sid === 12 && u > 0.2
            ? 'point'
            : sid === 11 && age3 > 0.3
              ? 'celebrate'
              : 'idle',
        walkPhase: temelWalking ? lt * 10 : 0,
        sit: false,
      },
      t
    );

    // Kel Adam seated far front-right (x=820)
    const jolt3 = age3 >= 0 && age3 < 0.28 ? Math.sin((age3 / 0.28) * Math.PI) * 42 : 0;
    const baldFaceFront =
      sid === 12 || (sid === 11 && age3 > 0.35) ? -0.88 : age3 >= 0 && age3 < 0.35 ? -0.35 : 0.85;

    drawChar(
      ctx,
      BALD_CFG,
      {
        x: 820 + jolt3,
        y: frontSeatY - 5,
        scale: 1.04,
        face: baldFaceFront,
        emotion: sid >= 11 ? 'shocked' : 'angry',
        pose: sid === 12 ? 'slump' : 'idle',
        squashX: 1.18,
        sit: true,
      },
      t
    );

    const fBaldHeadX = 820 + jolt3;
    const fBaldHeadY = frontSeatY - 500;
    drawBaldShineAndMarks(ctx, fBaldHeadX, fBaldHeadY, slapCount, age3, null, t);

    // Mega Slap #3 arm & starburst
    drawSlapArmSwing(ctx, 635, frontSeatY - 315, fBaldHeadX - 42, fBaldHeadY + 25, age3);
    drawSlapBurst(ctx, fBaldHeadX - 35, fBaldHeadY + 20, age3, 'GÜMM!! ŞAAAP!!', true);

    // Shot 10–12 Bubbles & Banknotes
    if (sid === 10) {
      if (u < 0.78) {
        drawCashBanknotes(
          ctx,
          lerp(245, temelX - 30, easeOutCubic(clamp((u - 0.35) / 0.4))),
          lerp(rearSeatY - 255, frontSeatY - 275, clamp((u - 0.38) / 0.5)),
          'TÜM PARA!',
          clamp((u - 0.3) / 0.22),
          3
        );
      }
      drawSpeechThoughtBubble(
        ctx,
        'En öne oturdu! Tüm parayı vericem!',
        355,
        rearSeatY - 565,
        220,
        rearSeatY - 425,
        clamp(u / 0.25)
      );
    } else if (sid === 11) {
      if (age3 > 0.35) {
        drawSpeechThoughtBubble(
          ctx,
          'Ula Hasan! Burada mıydın be?!',
          565,
          frontSeatY - 620,
          595,
          frontSeatY - 475,
          clamp((age3 - 0.35) / 0.2)
        );
      }
    } else if (sid === 12) {
      // Pointing arrow dashed arc from Temel back to rear row!
      ctx.save();
      ctx.setLineDash([12, 10]);
      ctx.strokeStyle = PALETTE.GOLD;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(525, frontSeatY - 340);
      ctx.quadraticCurveTo(370, rearSeatY - 470, 265, rearSeatY - 355);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();

      drawSpeechThoughtBubble(
        ctx,
        'Yarım saattir arkadaki adamı sen sanıyordum!',
        545,
        frontSeatY - 640,
        595,
        frontSeatY - 475,
        clamp(u / 0.2)
      );

      // Shocked "???" above Kel Adam & laughing emoji above Adam
      drawPopLabel(ctx, '???', fBaldHeadX - 10, fBaldHeadY - 125, clamp((u - 0.25) / 0.25), PALETTE.SKY, 240, 62);
      drawPopLabel(ctx, '😂😂😂', 200, rearSeatY - 515, clamp((u - 0.35) / 0.25), PALETTE.GOLD, 260, 50);

      // Final punchline stamp near end
      if (t > duration - 2.3) {
        drawStamp(
          ctx,
          'HASAN DEĞİLMİŞ!',
          540,
          520,
          t - (duration - 2.3),
          -7,
          PALETTE.GOLD
        );
      }
    }
  }

  // Subtle corner film badge
  ctx.fillStyle = 'rgba(24,22,27,0.72)';
  ctx.strokeStyle = 'rgba(242,193,78,0.45)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(42, 48, 224, 42, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.GOLD;
  ctx.font = '800 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SİNEMA SALONU · ŞAP!', 154, 70);

  ctx.restore();
  ctx.restore();
}
