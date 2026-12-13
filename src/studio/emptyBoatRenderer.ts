import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from './charAndProps';
import type { PhraseCue } from './types';

const PARCHMENT_SPECKS: ReadonlyArray<{ x: number; y: number; r: number; a: number }> = Array.from(
  { length: 140 },
  (_, idx) => {
    const s1 = Math.sin(idx * 17.312 + 41.91) * 43758.5453;
    const s2 = Math.sin(idx * 47.821 + 19.42) * 24634.6345;
    const s3 = Math.sin(idx * 63.112 + 8.71) * 19283.7192;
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

function drawInkRowboat(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: {
    scale?: number;
    tilt?: number;
    withRower?: boolean;
    rowerPose?: 'sit_row' | 'stand_angry' | 'calm_stand';
    angerLines?: number;
    goldInside?: number;
    alpha?: number;
  },
  t: number
) {
  const s = opts.scale ?? 1;
  const tilt = opts.tilt ?? 0;
  const alpha = opts.alpha ?? 1;
  if (alpha <= 0.01) return;

  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Optional warm golden stillness glow inside empty boat
  if ((opts.goldInside ?? 0) > 0.02) {
    const g = ctx.createRadialGradient(0, -18, 6, 0, -18, 120);
    g.addColorStop(0, `rgba(222, 168, 42, ${0.42 * clamp(opts.goldInside ?? 0)})`);
    g.addColorStop(1, 'rgba(222, 168, 42, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(0, -18, 120, 62, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Stick-figure rower inside boat (if present)
  if (opts.withRower) {
    const pose = opts.rowerPose ?? 'sit_row';
    const breath = Math.sin(t * 2.2) * 1.8;
    ctx.strokeStyle = '#1E1B18';
    ctx.fillStyle = '#1E1B18';
    ctx.lineWidth = 5.5;

    if (pose === 'sit_row') {
      // Torso sitting on bench
      ctx.beginPath();
      ctx.moveTo(-18, -28);
      ctx.lineTo(18, -28);
      ctx.lineTo(14, -92 + breath);
      ctx.lineTo(-14, -92 + breath);
      ctx.closePath();
      ctx.stroke();

      // Rowing oar & arms
      const strokeAng = Math.sin(t * 2.1) * 0.16;
      ctx.beginPath();
      ctx.moveTo(12, -84 + breath);
      ctx.lineTo(42, -62 + breath);
      ctx.stroke();

      ctx.save();
      ctx.translate(22, -32);
      ctx.rotate(strokeAng);
      ctx.strokeStyle = '#574A38';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.moveTo(18, -32);
      ctx.lineTo(-34, 48);
      ctx.stroke();
      ctx.restore();

      // Head + bun
      ctx.fillStyle = '#1E1B18';
      ctx.beginPath();
      ctx.arc(0, -124 + breath, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(-2, -150 + breath, 9, 0, Math.PI * 2);
      ctx.fill();

      // Serene eyes
      ctx.strokeStyle = '#EDE6D4';
      ctx.lineWidth = 2.4;
      [-8, 8].forEach((ex) => {
        ctx.beginPath();
        ctx.arc(ex, -125 + breath, 3.2, 0.15, Math.PI - 0.15);
        ctx.stroke();
      });
    } else {
      const isAngry = pose === 'stand_angry';
      // Legs standing in hull
      ctx.beginPath();
      ctx.moveTo(-11, -68);
      ctx.lineTo(-16, -24);
      ctx.moveTo(11, -68);
      ctx.lineTo(16, -24);
      ctx.stroke();

      // Torso
      ctx.beginPath();
      ctx.moveTo(-18, -68);
      ctx.lineTo(18, -68);
      ctx.lineTo(14, -134 + breath);
      ctx.lineTo(-14, -134 + breath);
      ctx.closePath();
      ctx.stroke();

      // Arms (raised shouting vs calm at sides)
      if (isAngry) {
        const wave = Math.sin(t * 11) * 6;
        ctx.beginPath();
        ctx.moveTo(-14, -126);
        ctx.lineTo(-42, -162 + wave);
        ctx.moveTo(14, -126);
        ctx.lineTo(44, -158 - wave);
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.moveTo(-14, -126);
        ctx.lineTo(-26, -80);
        ctx.moveTo(14, -126);
        ctx.lineTo(26, -80);
        ctx.stroke();
      }

      // Head + bun
      ctx.fillStyle = '#1E1B18';
      ctx.beginPath();
      ctx.arc(0, -168 + breath, 25, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0, -195 + breath, 9.5, 0, Math.PI * 2);
      ctx.fill();

      // Eyes & mouth
      ctx.strokeStyle = '#EDE6D4';
      ctx.lineWidth = 2.5;
      if (isAngry) {
        ctx.beginPath();
        ctx.moveTo(-12, -174 + breath);
        ctx.lineTo(-4, -169 + breath);
        ctx.moveTo(12, -174 + breath);
        ctx.lineTo(4, -169 + breath);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(3, -155 + breath, 7, 5, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        [-8, 8].forEach((ex) => {
          ctx.beginPath();
          ctx.arc(ex, -169 + breath, 3.2, 0.15, Math.PI - 0.15);
          ctx.stroke();
        });
        ctx.beginPath();
        ctx.arc(0, -158 + breath, 5.5, 0.25, Math.PI - 0.25);
        ctx.stroke();
      }

      // Subtle anger scribble lines above head
      if (isAngry && (opts.angerLines ?? 0) > 0.05) {
        ctx.save();
        ctx.globalAlpha = clamp(opts.angerLines ?? 0);
        ctx.strokeStyle = '#B91C1C';
        ctx.lineWidth = 3.5;
        [-28, 0, 28].forEach((ax, idx) => {
          const j = Math.sin(t * 14 + idx * 2) * 3;
          ctx.beginPath();
          ctx.moveTo(ax, -214 + j);
          ctx.lineTo(ax * 1.25, -234 + j);
          ctx.stroke();
        });
        ctx.restore();
      }
    }
  }

  // Wooden boat hull (classic minimalist ink rowboat matching cover art!)
  ctx.fillStyle = '#F5EEDB';
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-126, -28);
  ctx.quadraticCurveTo(-110, 14, -68, 18);
  ctx.lineTo(68, 18);
  ctx.quadraticCurveTo(114, 14, 130, -32);
  ctx.quadraticCurveTo(0, -12, -126, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner plank bench + wood grain line
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-118, -26);
  ctx.quadraticCurveTo(0, -40, 122, -30);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-36, -22);
  ctx.lineTo(36, -22);
  ctx.moveTo(-88, -3);
  ctx.quadraticCurveTo(0, 6, 92, -4);
  ctx.stroke();

  ctx.restore();
}

function drawMistBank(ctx: CanvasRenderingContext2D, density: number, t: number) {
  const d = clamp(density);
  if (d <= 0.01) return;

  ctx.save();
  const puffs = [
    { x: 640, y: 890, rx: 190, ry: 52, spd: 12 },
    { x: 740, y: 950, rx: 170, ry: 46, spd: -10 },
    { x: 520, y: 920, rx: 150, ry: 40, spd: 8 },
  ];
  for (const pf of puffs) {
    const px = pf.x + Math.sin(t * 0.7 + pf.spd) * 18;
    const g = ctx.createRadialGradient(px, pf.y, 12, px, pf.y, pf.rx);
    g.addColorStop(0, `rgba(238, 232, 216, ${0.88 * d})`);
    g.addColorStop(0.65, `rgba(224, 215, 195, ${0.52 * d})`);
    g.addColorStop(1, 'rgba(224, 215, 195, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(px, pf.y, pf.rx, pf.ry, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRiverRipples(ctx: CanvasRenderingContext2D, y: number, t: number, storm = 0) {
  ctx.save();
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 3.8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(185, y);
  for (let i = 0; i <= 24; i++) {
    const px = lerp(185, 895, i / 24);
    const wave = storm > 0.05 ? Math.sin(i * 0.8 + t * 4.5) * (storm * 9) : Math.sin(i * 0.6 + t * 1.4) * 2.2;
    ctx.lineTo(px, y + wave);
  }
  ctx.stroke();

  // Gentle secondary ripple strokes below main river line
  ctx.strokeStyle = 'rgba(30, 27, 24, 0.35)';
  ctx.lineWidth = 2.4;
  [
    [270, 420, y + 26],
    [520, 710, y + 34],
    [350, 560, y + 52],
  ].forEach(([x0, x1, ry], idx) => {
    const drift = Math.sin(t * 1.3 + idx * 2) * 10;
    ctx.beginPath();
    ctx.moveTo(x0 + drift, ry);
    ctx.lineTo(x1 + drift, ry);
    ctx.stroke();
  });
  ctx.restore();
}

export function renderEmptyBoatFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number,
  lang: 'en' | 'tr' = 'en'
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

  const tCalmEnd = shotEnd(2, 7.94);
  const tAngerStart = shotStart(4, 12.84);
  const tAngerEnd = shotEnd(8, 24.36);
  const tMistClearStart = shotStart(9, 24.36);
  const tRevealStart = shotStart(11, 28.26);
  const tStormStart = shotStart(14, 36.93);
  const tStormEnd = shotEnd(15, duration);

  // Scene state interpolation
  let mistDensity = 0.72;
  let goldAura = 0.15;
  let storm = 0;
  let boat1X = 330;
  let boat2X = 940;
  let boat2Alpha = 0;
  let boat1Tilt = Math.sin(ct * 1.6) * 0.02;
  let boat2Tilt = Math.sin(ct * 1.9 + 1) * 0.03;
  let rowerPose: 'sit_row' | 'stand_angry' | 'calm_stand' = 'sit_row';
  let angerLines = 0;
  let goldInsideBoat2 = 0;

  if (sid === 1 || sid === 2) {
    boat1X = lerp(340, 460, clamp(ct / Math.max(1, tCalmEnd)));
    mistDensity = 0.75;
    goldAura = 0.25;
  } else if (sid === 3) {
    // Second boat emerges out of fog and bumps right boat right at impact cue (~0.72)
    boat1X = 370;
    const hitU = easeOutCubic(clamp(u / 0.72));
    boat2X = lerp(900, 625, hitU);
    boat2Alpha = clamp(u * 2.5);
    mistDensity = lerp(0.88, 0.72, u);
    const impact = clamp(1 - Math.abs(u - 0.72) * 4.2);
    boat1Tilt = -impact * 0.12 + Math.sin(ct * 2.2) * 0.025;
    boat2Tilt = impact * 0.14;
    if (u > 0.72) {
      rowerPose = 'stand_angry';
      angerLines = clamp((u - 0.72) * 3.5);
    }
  } else if (sid >= 4 && sid <= 8) {
    boat1X = lerp(370, 415, clamp((ct - tAngerStart) / Math.max(1, tAngerEnd - tAngerStart)));
    boat2X = 640 + Math.sin(ct * 1.2) * 10;
    boat2Alpha = 1;
    mistDensity = sid >= 7 ? 0.68 : 0.78;
    rowerPose = 'stand_angry';
    angerLines = 1;
    goldAura = 0;
  } else if (sid === 9 || sid === 10) {
    // Mist clears away revealing the empty boat
    boat1X = 400;
    boat2X = 655;
    boat2Alpha = 1;
    mistDensity = lerp(
      0.7,
      0.06,
      easeInOutCubic(clamp((ct - tMistClearStart) / Math.max(1, tRevealStart - tMistClearStart)))
    );
    rowerPose = sid === 10 ? 'calm_stand' : 'stand_angry';
    angerLines = sid === 9 ? 1 - u : 0;
    goldInsideBoat2 = lerp(
      0,
      0.85,
      easeOutCubic(clamp((ct - tMistClearStart - 0.8) / Math.max(1, tRevealStart - tMistClearStart)))
    );
    goldAura = goldInsideBoat2 * 0.8;
  } else if (sid === 11 || sid === 12 || sid === 13) {
    // Centerpiece reveal: completely empty boat glowing warm gold; rage gone
    boat1X = lerp(400, 355, easeOutCubic(clamp((ct - tRevealStart) / 2.5)));
    boat2X = lerp(655, 620, easeOutCubic(clamp((ct - tRevealStart) / 2.5)));
    boat2Alpha = 1;
    mistDensity = 0.05;
    rowerPose = 'calm_stand';
    angerLines = 0;
    goldInsideBoat2 = 1.0;
    goldAura = 0.9;
  } else {
    // Shots 14-15: Empty boat drifting peacefully in its own storm
    boat1X = 330;
    boat2X = lerp(620, 675, clamp((ct - tStormStart) / Math.max(1, tStormEnd - tStormStart)));
    boat2Alpha = 1;
    mistDensity = 0.18;
    storm = sid === 14 ? 0.65 : lerp(0.65, 0.18, u);
    rowerPose = 'sit_row';
    goldInsideBoat2 = 1.0;
    goldAura = 1.0;
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  // 1) Parchment backdrop
  drawParchmentBackdrop(ctx, goldAura, boat2Alpha > 0.2 ? boat2X : boat1X, 950);

  // 2) Subtle tracked header (matches cover & Kintsugi!)
  ctx.fillStyle = '#7C7261';
  ctx.font = '600 26px "Inter", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    lang === 'tr' ? 'H A Y A T  ·  T A O İ Z M' : 'L I F E  ·  T A O I S M',
    REF_W / 2,
    235
  );

  // 3) Quiet key takeaway headline on reveal & ending
  if (sid === 11 || sid === 12) {
    ctx.font = '700 50px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#1E1B18';
    ctx.fillText(lang === 'tr' ? 'Tekne tamamen' : 'The boat was', REF_W / 2, 365);
    ctx.fillStyle = '#B8841E';
    ctx.fillText(lang === 'tr' ? 'bomboştu.' : 'completely empty.', REF_W / 2, 425);
  } else if (sid >= 14) {
    ctx.font = '700 48px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#1E1B18';
    ctx.fillText(lang === 'tr' ? 'Kimse sana' : 'Nobody is', REF_W / 2, 365);
    ctx.fillStyle = '#B8841E';
    ctx.fillText(lang === 'tr' ? 'karşı değil.' : 'against you.', REF_W / 2, 425);
  }

  // 4) Calm ink river & ripples at y = 1045
  drawRiverRipples(ctx, 1045, ct, storm);

  // 5) Boats
  const boat1Y = 1038 + Math.sin(ct * 1.8) * 3.5;
  drawInkRowboat(
    ctx,
    boat1X,
    boat1Y,
    {
      scale: 0.92,
      tilt: boat1Tilt,
      withRower: true,
      rowerPose,
      angerLines,
    },
    ct
  );

  if (boat2Alpha > 0.02) {
    const boat2Y = 1040 + Math.sin(ct * 1.7 + 1.4) * 4;
    drawInkRowboat(
      ctx,
      boat2X,
      boat2Y,
      {
        scale: sid >= 11 ? 1.02 : 0.94,
        tilt: boat2Tilt,
        withRower: false,
        goldInside: goldInsideBoat2,
        alpha: boat2Alpha,
      },
      ct
    );
  }

  // Impact ripple lines at collision (Shot 3)
  if (sid === 3 && u > 0.58 && u < 0.96) {
    const burst = clamp((u - 0.58) / 0.38);
    ctx.save();
    ctx.strokeStyle = `rgba(30, 27, 24, ${0.7 * (1 - burst)})`;
    ctx.lineWidth = 4;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(495, 990);
      ctx.lineTo(495 + dir * (18 + burst * 28), 955 - burst * 26);
      ctx.stroke();
    });
    ctx.restore();
  }

  // 6) Drifting mist clouds obscuring boat #2 until Shot 9
  drawMistBank(ctx, mistDensity, ct);

  // 7) Subtle serif anchor well above y >= 1500 CapCut zone
  ctx.textAlign = 'center';
  ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#5F5749';
  const anchorText =
    lang === 'tr'
      ? sid <= 2
        ? '“Durgun su.”'
        : sid <= 8
          ? '“Kavga etmeye hazır...”'
          : sid <= 13
            ? '“Suçlayacak kimse yok.”'
            : '“Boş bir tekneyle savaşma.”'
      : sid <= 2
        ? '“Still water.”'
        : sid <= 8
          ? '“Ready to fight...”'
          : sid <= 13
            ? '“No one to blame.”'
            : '“Don’t fight an empty boat.”';
  ctx.fillText(anchorText, REF_W / 2, 1285);

  ctx.restore();
}
