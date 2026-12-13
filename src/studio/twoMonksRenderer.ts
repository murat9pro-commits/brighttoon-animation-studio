import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from './charAndProps';
import type { PhraseCue } from './types';

const PARCHMENT_SPECKS: ReadonlyArray<{ x: number; y: number; r: number; a: number }> = Array.from(
  { length: 140 },
  (_, idx) => {
    const s1 = Math.sin(idx * 21.713 + 31.17) * 43758.5453;
    const s2 = Math.sin(idx * 53.219 + 11.83) * 24634.6345;
    const s3 = Math.sin(idx * 71.903 + 6.41) * 19283.7192;
    const f1 = s1 - Math.floor(s1);
    const f2 = s2 - Math.floor(s2);
    const f3 = s3 - Math.floor(s3);
    return {
      x: f1 * REF_W,
      y: f2 * REF_H,
      r: 1.0 + f3 * 2.2,
      a: 0.025 + f3 * 0.04,
    };
  }
);

function drawParchmentBackdrop(
  ctx: CanvasRenderingContext2D,
  warmGoldAura: number,
  auraX = 540,
  auraY = 920
) {
  ctx.fillStyle = '#EDE6D4';
  ctx.fillRect(0, 0, REF_W, REF_H);

  const vig = ctx.createRadialGradient(
    REF_W * 0.5,
    REF_H * 0.46,
    180,
    REF_W * 0.5,
    REF_H * 0.5,
    1120
  );
  vig.addColorStop(0, 'rgba(250, 246, 236, 0.85)');
  vig.addColorStop(0.62, 'rgba(235, 227, 206, 0.25)');
  vig.addColorStop(1, 'rgba(182, 169, 141, 0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  for (const sp of PARCHMENT_SPECKS) {
    ctx.fillStyle = `rgba(110, 96, 72, ${sp.a})`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  }

  if (warmGoldAura > 0.01) {
    const glow = ctx.createRadialGradient(auraX, auraY, 14, auraX, auraY, 340);
    glow.addColorStop(0, `rgba(218, 165, 42, ${0.26 * clamp(warmGoldAura)})`);
    glow.addColorStop(0.55, `rgba(218, 165, 42, ${0.09 * clamp(warmGoldAura)})`);
    glow.addColorStop(1, 'rgba(218, 165, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }
}

function drawInkMonk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: {
    scale?: number;
    facing?: 1 | -1;
    walkPhase?: number;
    walking?: boolean;
    hunch?: number; // 0..1 forward hunch when carrying burden
    burden?: number; // 0..1 dark stone size on back
    burdenGlow?: number; // 0..1 golden dissolve outline on burden
    angry?: number; // 0..1 anger scribble & furrowed brows
    carryWoman?: boolean;
    alpha?: number;
  },
  t: number
) {
  const s = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const hunch = clamp(opts.hunch ?? 0);
  const burden = clamp(opts.burden ?? 0);
  const alpha = opts.alpha ?? 1;
  if (alpha <= 0.01) return;

  const wp = opts.walkPhase ?? t * 4.2;
  const stride = opts.walking ? Math.sin(wp) * 16 : 0;
  const bob = opts.walking ? Math.abs(Math.cos(wp)) * 5 : Math.sin(t * 2.1) * 1.5;

  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y - bob);
  ctx.scale(facing * s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft ground shadow
  ctx.fillStyle = 'rgba(30, 27, 24, 0.12)';
  ctx.beginPath();
  ctx.ellipse(0, 4 + bob * 0.4, 34, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#1E1B18';
  ctx.fillStyle = '#1E1B18';
  ctx.lineWidth = 5;

  // Legs
  ctx.beginPath();
  ctx.moveTo(-8, -44);
  ctx.lineTo(-10 - stride * 0.7, 0);
  ctx.moveTo(8, -44);
  ctx.lineTo(10 + stride * 0.7, 0);
  ctx.stroke();

  // Tilted torso (hunched forward if carrying mental stone)
  const lean = hunch * 0.28 + (opts.carryWoman ? 0.14 : 0);
  ctx.save();
  ctx.translate(0, -44);
  ctx.rotate(lean);

  // Robe / tunic trapezoid
  ctx.fillStyle = '#F5EEDB';
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.lineTo(22, 6);
  ctx.lineTo(15, -76);
  ctx.lineTo(-15, -76);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Waist belt
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-19, -20);
  ctx.lineTo(19, -20);
  ctx.stroke();

  // Carrying burden stone on back (matches Turkish cover illustration!)
  if (burden > 0.03) {
    ctx.save();
    const stoneScale = lerp(0.35, 1.08, burden);
    ctx.translate(-22, -52);
    ctx.scale(stoneScale, stoneScale);
    if ((opts.burdenGlow ?? 0) > 0.04) {
      const g = ctx.createRadialGradient(0, 0, 6, 0, 0, 66);
      g.addColorStop(0, `rgba(222, 168, 42, ${0.48 * clamp(opts.burdenGlow ?? 0)})`);
      g.addColorStop(1, 'rgba(222, 168, 42, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, 66, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = (opts.burdenGlow ?? 0) > 0.4 ? 'rgba(54, 48, 39, 0.55)' : '#2C2722';
    ctx.strokeStyle = (opts.burdenGlow ?? 0) > 0.3 ? '#C6921E' : '#1E1B18';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, 16);
    ctx.quadraticCurveTo(-34, -8, -14, -28);
    ctx.quadraticCurveTo(10, -34, 24, -14);
    ctx.quadraticCurveTo(28, 18, 6, 26);
    ctx.quadraticCurveTo(-12, 28, -22, 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Optional carried traveler on older monk's back (Shots 4-5)
  if (opts.carryWoman) {
    ctx.save();
    ctx.translate(-26, -54);
    // Traveler robe
    ctx.fillStyle = '#E8DEC3';
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.ellipse(0, 4, 18, 30, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Traveler head
    ctx.fillStyle = '#F5EEDB';
    ctx.beginPath();
    ctx.arc(-6, -36, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Arm around older monk's shoulder
    ctx.beginPath();
    ctx.moveTo(4, -18);
    ctx.lineTo(32, -8);
    ctx.stroke();
    ctx.restore();
  }

  // Arms
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 4.8;
  if ((opts.angry ?? 0) > 0.25) {
    const wave = Math.sin(t * 10) * 6;
    ctx.beginPath();
    ctx.moveTo(14, -64);
    ctx.lineTo(44, -92 + wave);
    ctx.moveTo(-12, -64);
    ctx.lineTo(-30, -38);
    ctx.stroke();
  } else if (opts.carryWoman) {
    ctx.beginPath();
    ctx.moveTo(-12, -56);
    ctx.lineTo(-28, -26);
    ctx.moveTo(12, -56);
    ctx.lineTo(24, -34);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-12, -64);
    ctx.lineTo(-22 - stride * 0.3, -24);
    ctx.moveTo(12, -64);
    ctx.lineTo(22 + stride * 0.3, -24);
    ctx.stroke();
  }

  // Head + minimalist bun (matches cover art)
  ctx.fillStyle = '#F5EEDB';
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(2, -104, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.arc(-4, -130, 8.5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes / expression
  if ((opts.angry ?? 0) > 0.25) {
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(2, -112);
    ctx.lineTo(13, -107);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(10, -101, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(13, -91, 5.5, 4, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Anger scribbles above head
    ctx.save();
    ctx.globalAlpha = clamp(opts.angry ?? 0);
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 3.2;
    [-18, 6, 26].forEach((ax, idx) => {
      const j = Math.sin(t * 14 + idx * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(ax, -148 + j);
      ctx.lineTo(ax * 1.15, -166 + j);
      ctx.stroke();
    });
    ctx.restore();
  } else {
    ctx.fillStyle = '#1E1B18';
    ctx.beginPath();
    ctx.arc(10, -104, 2.6, 0, Math.PI * 2);
    ctx.arc(-2, -104, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
  ctx.restore();
}

function drawInkTraveler(ctx: CanvasRenderingContext2D, x: number, y: number, t: number, alpha = 1) {
  if (alpha <= 0.01) return;
  const breath = Math.sin(t * 2) * 1.4;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y - breath);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1E1B18';
  ctx.fillStyle = '#E8DEC3';
  ctx.lineWidth = 4.5;

  // Feet
  ctx.beginPath();
  ctx.moveTo(-7, -34);
  ctx.lineTo(-9, 0);
  ctx.moveTo(7, -34);
  ctx.lineTo(9, 0);
  ctx.stroke();

  // Long dress / robe
  ctx.beginPath();
  ctx.moveTo(-18, -8);
  ctx.lineTo(18, -8);
  ctx.lineTo(11, -78);
  ctx.lineTo(-11, -78);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head + hair bun
  ctx.fillStyle = '#F5EEDB';
  ctx.beginPath();
  ctx.arc(0, -102, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.arc(12, -118, 7, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.beginPath();
  ctx.arc(-6, -102, 2.3, 0, Math.PI * 2);
  ctx.arc(5, -102, 2.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawInkRiverScene(ctx: CanvasRenderingContext2D, y: number, t: number, rainLevel: number) {
  ctx.save();
  // Banks + muddy rushing water dip in center
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  // Left bank
  ctx.beginPath();
  ctx.moveTo(160, y);
  ctx.lineTo(395, y);
  ctx.stroke();

  // Right bank
  ctx.beginPath();
  ctx.moveTo(695, y);
  ctx.lineTo(920, y);
  ctx.stroke();

  // Turbulent ink river surface between banks
  ctx.fillStyle = 'rgba(130, 118, 95, 0.22)';
  ctx.beginPath();
  ctx.moveTo(395, y + 6);
  for (let i = 0; i <= 14; i++) {
    const rx = lerp(395, 695, i / 14);
    const ry = y + 8 + Math.sin(i * 1.1 + t * 5.2) * 5;
    ctx.lineTo(rx, ry);
  }
  ctx.lineTo(695, y + 44);
  ctx.lineTo(395, y + 44);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  for (let i = 0; i <= 14; i++) {
    const rx = lerp(395, 695, i / 14);
    const ry = y + 8 + Math.sin(i * 1.1 + t * 5.2) * 5;
    if (i === 0) ctx.moveTo(rx, ry);
    else ctx.lineTo(rx, ry);
  }
  ctx.stroke();

  // Light ink rain strokes
  if (rainLevel > 0.05) {
    ctx.strokeStyle = `rgba(80, 72, 58, ${0.28 * clamp(rainLevel)})`;
    ctx.lineWidth = 2;
    for (let i = 0; i < 16; i++) {
      const rx = 210 + ((i * 67 + t * 40) % 660);
      const ry = 610 + ((i * 113 + t * 420) % 420);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 8, ry + 26);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawPathLine(ctx: CanvasRenderingContext2D, y: number) {
  ctx.save();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(160, y);
  ctx.quadraticCurveTo(540, y - 10, 920, y);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(30, 27, 24, 0.28)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(250, y + 26);
  ctx.lineTo(430, y + 24);
  ctx.moveTo(610, y + 28);
  ctx.lineTo(790, y + 25);
  ctx.stroke();
  ctx.restore();
}

export function renderTwoMonksFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number,
  lang: 'tr' | 'en' = 'tr'
) {
  const ct = clamp(t, 0, duration);
  let active = phrases[phrases.length - 1];
  for (const p of phrases) {
    if (ct < p.end) {
      active = p;
      break;
    }
  }
  const sid = active.shotId;
  const lt = Math.max(0, ct - active.start);
  const u = clamp(lt / Math.max(0.2, active.end - active.start));

  const shotStart = (id: number, fallback: number) =>
    phrases.find((p) => p.shotId === id)?.start ?? fallback;
  const shotEnd = (id: number, fallback: number) =>
    phrases.find((p) => p.shotId === id)?.end ?? fallback;

  const tWalkStart = shotStart(6, 17.8);
  const tWalkEnd = shotEnd(7, 24.6);
  const tRevealStart = shotStart(12, 35.6);

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  const goldAura =
    sid >= 12 ? 0.92 : sid >= 10 ? lerp(0.15, 0.65, u) : sid <= 5 ? 0.16 : 0.04;

  // 1) Parchment backdrop
  drawParchmentBackdrop(ctx, goldAura, 540, 950);

  // 2) Subtle tracked header
  ctx.fillStyle = '#7C7261';
  ctx.font = '600 26px "Inter", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    lang === 'tr' ? 'H A Y A T  ·  Z E N' : 'L I F E  ·  Z E N',
    REF_W / 2,
    235
  );

  // 3) Quiet key takeaway headline on twist & ending
  if (sid === 12 || sid === 13) {
    ctx.font = '700 46px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#1E1B18';
    ctx.fillText(
      lang === 'tr' ? 'Ben onu bıraktım.' : 'I left her at the river.',
      REF_W / 2,
      365
    );
    ctx.fillStyle = '#B8841E';
    ctx.fillText(
      lang === 'tr' ? 'Sen niye hâlâ taşıyorsun?' : 'Why are you still carrying her?',
      REF_W / 2,
      425
    );
  } else if (sid >= 14) {
    ctx.font = '700 48px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#1E1B18';
    ctx.fillText(
      lang === 'tr' ? 'Bıraktığın an' : 'The moment you let go,',
      REF_W / 2,
      365
    );
    ctx.fillStyle = '#B8841E';
    ctx.fillText(
      lang === 'tr' ? 'yükün hafifler.' : 'you feel lighter.',
      REF_W / 2,
      425
    );
  }

  const groundY = 1045;

  // 4) Scene choreography
  if (sid <= 5) {
    // Riverbank crossing scenes (Shots 1-5)
    drawInkRiverScene(ctx, groundY, ct, sid <= 3 ? 0.9 : 0.45);

    if (sid <= 3) {
      drawInkMonk(ctx, 250, groundY, { scale: 0.94, facing: 1 }, ct);
      drawInkMonk(ctx, 345, groundY, { scale: 1.0, facing: 1 }, ct);
      drawInkTraveler(ctx, 735, groundY, ct, 1);
    } else if (sid === 4) {
      // Older monk crosses to traveler and picks her up
      const moveU = easeInOutCubic(u);
      const olderX = lerp(345, 675, moveU);
      drawInkMonk(ctx, 250, groundY, { scale: 0.94, facing: 1 }, ct);
      drawInkMonk(
        ctx,
        olderX,
        groundY - Math.sin(moveU * Math.PI) * 18,
        { scale: 1.0, facing: 1, walking: true, carryWoman: u > 0.68 },
        ct
      );
      if (u <= 0.68) {
        drawInkTraveler(ctx, 735, groundY, ct, 1);
      }
    } else {
      // Shot 5: Carries back safely to bank & sets down
      const crossU = easeOutCubic(u);
      const olderX = lerp(675, 760, crossU);
      drawInkMonk(ctx, 250, groundY, { scale: 0.94, facing: 1 }, ct);
      drawInkMonk(
        ctx,
        olderX,
        groundY,
        { scale: 1.0, facing: 1, walking: u < 0.72, carryWoman: u < 0.72 },
        ct
      );
      if (u >= 0.72) {
        drawInkTraveler(ctx, 840, groundY, ct, clamp((u - 0.72) * 3.5));
      }
    }
  } else if (sid <= 9) {
    // Mountain path walk: younger monk accumulates invisible boulder on back! (Shots 6-9)
    drawPathLine(ctx, groundY);
    const walkProg = clamp((ct - tWalkStart) / Math.max(1, tWalkEnd - tWalkStart));
    const youngX = sid <= 7 ? lerp(275, 395, walkProg) : 410;
    const oldX = sid <= 7 ? lerp(485, 645, walkProg) : 650;
    const burdenGrow = sid <= 7 ? lerp(0.35, 1.0, walkProg) : 1.0;

    drawInkMonk(
      ctx,
      youngX,
      groundY,
      {
        scale: 0.98,
        facing: 1,
        walking: sid <= 7,
        hunch: burdenGrow,
        burden: burdenGrow,
        angry: sid >= 8 ? 1.0 : sid === 6 ? 0.35 : 0.25,
      },
      ct
    );
    drawInkMonk(
      ctx,
      oldX,
      groundY,
      { scale: 1.04, facing: sid >= 9 ? -1 : 1, walking: sid <= 7 },
      ct
    );
  } else if (sid <= 13) {
    // Older monk stops & delivers the twist; burden glows & begins dissolving (Shots 10-13)
    drawPathLine(ctx, groundY);
    const dissolve = sid >= 13 ? clamp(u * 0.85) : sid === 12 ? clamp(u * 0.25) : 0;

    drawInkMonk(
      ctx,
      405,
      groundY,
      {
        scale: 0.98,
        facing: 1,
        hunch: lerp(0.95, 0.25, dissolve),
        burden: lerp(1.0, 0.35, dissolve),
        burdenGlow: sid >= 12 ? clamp((ct - tRevealStart) / 2.2) : 0,
        angry: sid <= 10 ? 0.45 : 0,
      },
      ct
    );
    drawInkMonk(
      ctx,
      650,
      groundY,
      { scale: 1.04, facing: -1 },
      ct
    );
  } else {
    // Shots 14-15: Burden gone; calm upright walk with warm golden stillness
    drawPathLine(ctx, groundY);
    const freeU = easeOutCubic(u);
    const shift = sid === 14 ? lerp(0, 35, freeU) : lerp(35, 60, freeU);

    drawInkMonk(
      ctx,
      405 + shift,
      groundY,
      { scale: 0.98, facing: 1, walking: true },
      ct
    );
    drawInkMonk(
      ctx,
      645 + shift,
      groundY,
      { scale: 1.04, facing: 1, walking: true },
      ct
    );
  }

  // 5) Subtle serif anchor well above y >= 1500 CapCut zone
  ctx.textAlign = 'center';
  ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#5F5749';
  const anchorText =
    lang === 'tr'
      ? sid <= 5
        ? '“Nehrin kıyısında.”'
        : sid <= 9
          ? '“Saatler süren öfke...”'
          : sid <= 13
            ? '“Ben onu bıraktım.”'
            : '“Yükünü bırak.”'
      : sid <= 5
        ? '“By the river.”'
        : sid <= 9
          ? '“Hours of resentment...”'
          : sid <= 13
            ? '“I left her at the river.”'
            : '“Put the weight down.”';
  ctx.fillText(anchorText, REF_W / 2, 1285);

  ctx.restore();
}
