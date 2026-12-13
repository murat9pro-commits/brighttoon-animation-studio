import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutCubic, lerp } from './charAndProps';
import type { PhraseCue } from './types';

const PARCHMENT_SPECKS: ReadonlyArray<{ x: number; y: number; r: number; a: number }> = Array.from(
  { length: 140 },
  (_, idx) => {
    const s1 = Math.sin(idx * 12.9898 + 78.233) * 43758.5453;
    const s2 = Math.sin(idx * 39.346 + 11.135) * 24634.6345;
    const s3 = Math.sin(idx * 73.156 + 4.912) * 19283.7192;
    const f1 = s1 - Math.floor(s1);
    const f2 = s2 - Math.floor(s2);
    const f3 = s3 - Math.floor(s3);
    return {
      x: f1 * REF_W,
      y: f2 * REF_H,
      r: 1.0 + (f3 * 2.2),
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
  // Base warm parchment fill
  ctx.fillStyle = '#EDE6D4';
  ctx.fillRect(0, 0, REF_W, REF_H);

  // Subtle paper vignette (warm cream center -> soft sepia edges)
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

  // Fine organic paper grain flecks
  for (const sp of PARCHMENT_SPECKS) {
    ctx.fillStyle = `rgba(110, 96, 72, ${sp.a})`;
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Optional warm golden aura behind repaired bowl / character
  if (warmGoldAura > 0.01) {
    const glow = ctx.createRadialGradient(auraX, auraY, 12, auraX, auraY, 330);
    glow.addColorStop(0, `rgba(218, 165, 42, ${0.26 * clamp(warmGoldAura)})`);
    glow.addColorStop(0.5, `rgba(218, 165, 42, ${0.1 * clamp(warmGoldAura)})`);
    glow.addColorStop(1, 'rgba(218, 165, 42, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, REF_W, REF_H);
  }
}

function drawMinimalInkArtisan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: {
    scale?: number;
    pose?: 'meditate' | 'hold_brush' | 'stand' | 'head_bow';
    emotion?: 'calm' | 'sad' | 'serene';
    goldHeart?: number;
  },
  t: number
) {
  const s = opts.scale ?? 1;
  const pose = opts.pose ?? 'meditate';
  const emo = opts.emotion ?? 'calm';
  const breathe = Math.sin(t * 2.1) * 2.2;
  const blink = t % 3.4 > 3.26;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = '#1E1B18';
  ctx.fillStyle = '#1E1B18';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (pose === 'meditate') {
    // Minimalist crossed seated legs like screenshot
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.moveTo(-46, -24);
    ctx.lineTo(-10, -55);
    ctx.lineTo(10, -55);
    ctx.lineTo(46, -24);
    ctx.lineTo(-46, -24);
    ctx.stroke();

    // Torso box/trapezoid silhouette in thin ink
    ctx.beginPath();
    ctx.moveTo(-36, -64 + breathe);
    ctx.lineTo(36, -64 + breathe);
    ctx.lineTo(22, -148 + breathe);
    ctx.lineTo(-22, -148 + breathe);
    ctx.closePath();
    ctx.stroke();

    // Arms resting calmly on knees
    ctx.beginPath();
    ctx.moveTo(-22, -138 + breathe);
    ctx.lineTo(-42, -96 + breathe);
    ctx.lineTo(-18, -74 + breathe);
    ctx.moveTo(22, -138 + breathe);
    ctx.lineTo(42, -96 + breathe);
    ctx.lineTo(18, -74 + breathe);
    ctx.stroke();
  } else {
    // Standing or slightly bowed minimalist ink stick figure
    const lean = pose === 'head_bow' ? 12 : 0;
    ctx.lineWidth = 6.5;
    // Legs
    ctx.beginPath();
    ctx.moveTo(-14, -76);
    ctx.lineTo(-24, 0);
    ctx.moveTo(14, -76);
    ctx.lineTo(24, 0);
    ctx.stroke();

    // Torso
    ctx.beginPath();
    ctx.moveTo(-22, -76);
    ctx.lineTo(22, -76);
    ctx.lineTo(16 + lean * 0.4, -158 + breathe);
    ctx.lineTo(-16 + lean * 0.4, -158 + breathe);
    ctx.closePath();
    ctx.stroke();

    // Arms
    if (pose === 'hold_brush') {
      ctx.beginPath();
      ctx.moveTo(-16, -146 + breathe);
      ctx.lineTo(-34, -104 + breathe);
      ctx.moveTo(16, -146 + breathe);
      ctx.lineTo(58, -124 + breathe);
      ctx.lineTo(92, -132 + breathe);
      ctx.stroke();
      // Fine urushi brush tip with golden drop
      ctx.strokeStyle = '#6B4F2B';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(86, -134 + breathe);
      ctx.lineTo(118, -112 + breathe);
      ctx.stroke();
      ctx.fillStyle = '#D49E24';
      ctx.beginPath();
      ctx.arc(121, -110 + breathe, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E1B18';
    } else if (pose === 'head_bow') {
      ctx.beginPath();
      ctx.moveTo(-12, -144 + breathe);
      ctx.lineTo(-28, -94 + breathe);
      ctx.moveTo(16, -144 + breathe);
      ctx.lineTo(30, -94 + breathe);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-16, -146 + breathe);
      ctx.lineTo(-32, -92 + breathe);
      ctx.moveTo(16, -146 + breathe);
      ctx.lineTo(32, -92 + breathe);
      ctx.stroke();
    }
  }

  // Optional golden kintsugi heart crack on torso (Shots 12-15)
  if ((opts.goldHeart ?? 0) > 0.05) {
    const gh = clamp(opts.goldHeart ?? 0);
    ctx.save();
    ctx.strokeStyle = `rgba(205, 146, 28, ${gh})`;
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    const cy = pose === 'meditate' ? -108 : -118;
    ctx.moveTo(-10, cy - 16 + breathe);
    ctx.lineTo(2, cy - 2 + breathe);
    ctx.lineTo(-5, cy + 10 + breathe);
    ctx.lineTo(11, cy + 22 + breathe);
    ctx.stroke();
    ctx.restore();
  }

  // Minimalist solid ink round head + topknot bun (like screenshot!)
  const headX = pose === 'head_bow' ? 14 : 0;
  const headY = (pose === 'meditate' ? -194 : -202) + breathe + (pose === 'head_bow' ? 10 : 0);
  ctx.fillStyle = '#1E1B18';
  ctx.beginPath();
  ctx.arc(headX, headY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Traditional topknot bun
  ctx.beginPath();
  ctx.arc(headX - (pose === 'head_bow' ? 4 : 0), headY - 37, 13, 0, Math.PI * 2);
  ctx.fill();

  // Gentle cream eyes & serene expression inside ink head
  ctx.strokeStyle = '#EDE6D4';
  ctx.lineWidth = 2.8;
  [-11, 11].forEach((ex) => {
    ctx.beginPath();
    if (blink || emo === 'serene') {
      ctx.arc(headX + ex, headY - 2, 4.5, 0.15, Math.PI - 0.15);
    } else if (emo === 'sad') {
      ctx.moveTo(headX + ex - 4, headY - 1);
      ctx.lineTo(headX + ex + 4, headY + 2);
    } else {
      ctx.arc(headX + ex, headY - 2, 4.5, Math.PI + 0.2, -0.2);
    }
    ctx.stroke();
  });

  ctx.beginPath();
  if (emo === 'sad') {
    ctx.arc(headX, headY + 18, 7, Math.PI + 0.35, -0.35);
  } else {
    ctx.arc(headX, headY + 10, 7, 0.25, Math.PI - 0.25);
  }
  ctx.stroke();

  ctx.restore();
}

function drawKintsugiBowl(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: {
    scale?: number;
    brokenOpen?: number; // 0 = intact, 1 = split gap
    metalStaples?: number; // 0..1 ugly grey staples
    goldFill?: number; // 0..1 radiant gold seam progress
    steam?: boolean;
  },
  t: number
) {
  const s = opts.scale ?? 1;
  const split = (opts.brokenOpen ?? 0) * 14;
  const gold = clamp(opts.goldFill ?? 0);
  const staples = clamp(opts.metalStaples ?? 0);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Gentle tea steam wisps when intact/mended
  if (opts.steam) {
    ctx.strokeStyle = 'rgba(130, 118, 98, 0.36)';
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i += 2) {
      const sway = Math.sin(t * 2.2 + i) * 6;
      ctx.beginPath();
      ctx.moveTo(i * 22, -108);
      ctx.quadraticCurveTo(i * 22 + sway, -138, i * 22 - sway * 0.7, -168);
      ctx.stroke();
    }
  }

  // Left half of bowl
  ctx.save();
  ctx.translate(-split, 0);
  ctx.fillStyle = '#F7F1E2';
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-98, -86);
  ctx.quadraticCurveTo(-96, -16, -34, -8);
  ctx.lineTo(-4, -8);
  ctx.lineTo(-10, -40);
  ctx.lineTo(4, -64);
  ctx.lineTo(-6, -86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Right half of bowl
  ctx.save();
  ctx.translate(split, 0);
  ctx.fillStyle = '#F7F1E2';
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(-6, -86);
  ctx.lineTo(4, -64);
  ctx.lineTo(-10, -40);
  ctx.lineTo(-4, -8);
  ctx.lineTo(34, -8);
  ctx.quadraticCurveTo(96, -16, 98, -86);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Top rim ellipse
  if (split < 2) {
    ctx.strokeStyle = '#1E1B18';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, -86, 98, 16, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Foot ring
    ctx.beginPath();
    ctx.roundRect(-34, -8, 68, 12, 4);
    ctx.fillStyle = '#EDE4CE';
    ctx.fill();
    ctx.stroke();
  }

  // Ugly metal staples (Shot 5-6)
  if (staples > 0.05) {
    ctx.save();
    ctx.globalAlpha = staples;
    ctx.strokeStyle = '#4B5563';
    ctx.lineWidth = 5;
    [-68, -44, -22].forEach((sy) => {
      ctx.beginPath();
      ctx.moveTo(-22, sy);
      ctx.lineTo(20, sy + 2);
      ctx.stroke();
      ctx.fillStyle = '#374151';
      ctx.beginPath();
      ctx.arc(-22, sy, 3.5, 0, Math.PI * 2);
      ctx.arc(20, sy + 2, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Radiant Kintsugi Gold Cracks (Shots 2, 7-15)
  if (gold > 0.02) {
    ctx.save();
    // Soft gold halo
    ctx.strokeStyle = `rgba(234, 179, 44, ${0.42 * gold})`;
    ctx.lineWidth = 11;
    ctx.beginPath();
    ctx.moveTo(-6, -86);
    ctx.lineTo(4, -64);
    ctx.lineTo(-10, -40);
    ctx.lineTo(-4, -8);
    ctx.moveTo(-10, -40);
    ctx.lineTo(-54, -26);
    ctx.moveTo(4, -64);
    ctx.lineTo(52, -48);
    ctx.stroke();

    // Pure metallic gold vein
    ctx.strokeStyle = `rgba(198, 146, 30, ${gold})`;
    ctx.lineWidth = 5.2;
    ctx.beginPath();
    ctx.moveTo(-6, -86);
    ctx.lineTo(4, -64);
    ctx.lineTo(-10, -40);
    ctx.lineTo(-4, -8);
    ctx.moveTo(-10, -40);
    ctx.lineTo(-54, -26);
    ctx.moveTo(4, -64);
    ctx.lineTo(52, -48);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function renderKintsugiFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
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

  // Determine gold aura & bowl state per shot
  let goldAura = 0.2;
  let goldFill = 0.25;
  let staples = 0;
  let brokenOpen = 0;
  let goldHeart = 0;

  if (sid === 1) {
    brokenOpen = 0.22;
    goldFill = 0.25;
  } else if (sid === 2) {
    goldFill = lerp(0.25, 1.0, easeOutCubic(u));
    goldAura = lerp(0.2, 0.85, u);
  } else if (sid === 3) {
    brokenOpen = lerp(0, 0.85, easeOutCubic(clamp((u - 0.3) / 0.45)));
    goldFill = 0;
    goldAura = 0.1;
  } else if (sid === 4) {
    brokenOpen = 0.7;
    goldFill = 0;
    goldAura = 0.05;
  } else if (sid === 5) {
    brokenOpen = 0.08;
    staples = easeOutCubic(u);
    goldFill = 0;
    goldAura = 0;
  } else if (sid === 6) {
    staples = 1 - easeInOutCubic(u);
    brokenOpen = lerp(0.08, 0.25, u);
    goldFill = 0;
    goldAura = 0.1;
  } else if (sid === 7 || sid === 8) {
    const p7 = sid === 7 ? u * 0.5 : 0.5 + u * 0.5;
    goldFill = easeOutCubic(p7);
    goldAura = lerp(0.2, 0.9, p7);
    brokenOpen = 0;
  } else if (sid >= 9 && sid <= 11) {
    goldFill = 1.0;
    goldAura = 0.85 + 0.15 * Math.sin(ct * 2.2);
  } else if (sid >= 12) {
    goldFill = 1.0;
    goldHeart = sid === 12 ? lerp(0.1, 0.65, u) : sid === 13 ? 0.75 : 1.0;
    goldAura = sid >= 14 ? 1.0 : 0.65;
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  // 1) Warm textured Parchment backdrop
  const bowlCenterX = sid >= 9 ? 540 : 620;
  const bowlCenterY = sid >= 9 && sid <= 11 ? 890 : 940;
  drawParchmentBackdrop(ctx, goldAura, bowlCenterX, bowlCenterY);

  // 2) Top subtle tracked category label (matching screenshot: "LIFE · KINTSUGI")
  ctx.fillStyle = '#7C7261';
  ctx.font = '600 26px "Inter", "Segoe UI", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const trackedHeader = 'L I F E  ·  K I N T S U G I';
  ctx.fillText(trackedHeader, REF_W / 2, 235);

  // 3) Quiet poetic chapter header (clean sans-serif with warm gold accent word)
  if (sid >= 9 && sid <= 11) {
    ctx.textAlign = 'center';
    ctx.font = '700 54px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#1E1B18';
    ctx.fillText('KINTSUGI', REF_W / 2, 375);
    ctx.font = '500 30px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#B8841E';
    ctx.fillText('“Golden Joinery”', REF_W / 2, 435);
  } else if (sid >= 14) {
    ctx.textAlign = 'center';
    ctx.font = '700 48px "Inter", "Segoe UI", sans-serif';
    ctx.fillStyle = '#1E1B18';
    ctx.fillText('Strength through', REF_W / 2, 365);
    ctx.fillStyle = '#B8841E';
    ctx.fillText('the cracks.', REF_W / 2, 425);
  }

  // 4) Ground ink horizon line (clean minimal ink stroke centered at y = 1040)
  ctx.strokeStyle = '#1E1B18';
  ctx.lineWidth = 4.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(225, 1040);
  ctx.lineTo(855, 1040);
  ctx.stroke();

  // 5) Scene composition per phase
  if (sid <= 2) {
    // Opening: Meditating monk on left + cracked/gold bowl on right (exact match to screenshot!)
    drawMinimalInkArtisan(
      ctx,
      390,
      1038,
      { scale: 1.05, pose: 'meditate', emotion: 'serene' },
      ct
    );
    drawKintsugiBowl(
      ctx,
      675,
      1038,
      { scale: 1.05, brokenOpen, goldFill, steam: sid === 2 },
      ct
    );
  } else if (sid === 3 || sid === 4) {
    // Shogun / bowl cracked + journey dashed arc to China
    drawMinimalInkArtisan(
      ctx,
      340,
      1038,
      { scale: 1.02, pose: 'stand', emotion: 'sad' },
      ct
    );
    const bowlX = sid === 4 ? lerp(580, 740, easeInOutCubic(u)) : 610;
    const bowlY = sid === 4 ? 1038 - Math.sin(u * Math.PI) * 90 : 1038;
    drawKintsugiBowl(
      ctx,
      bowlX,
      bowlY,
      { scale: 1.0, brokenOpen, goldFill: 0 },
      ct
    );
    if (sid === 4) {
      ctx.save();
      ctx.setLineDash([10, 10]);
      ctx.strokeStyle = 'rgba(124, 114, 97, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(490, 960);
      ctx.quadraticCurveTo(615, 815, 740, 945);
      ctx.stroke();
      ctx.restore();
    }
  } else if (sid === 5 || sid === 6) {
    // Metal staples repair vs refusal
    drawMinimalInkArtisan(
      ctx,
      365,
      1038,
      { scale: 1.02, pose: sid === 6 ? 'head_bow' : 'stand', emotion: 'sad' },
      ct
    );
    drawKintsugiBowl(
      ctx,
      660,
      1038,
      { scale: 1.1, brokenOpen, metalStaples: staples, goldFill: 0 },
      ct
    );
  } else if (sid === 7 || sid === 8) {
    // Craftsman blending urushi lacquer & pure gold dust onto the crack
    drawMinimalInkArtisan(
      ctx,
      375,
      1038,
      { scale: 1.04, pose: 'hold_brush', emotion: 'calm' },
      ct
    );
    drawKintsugiBowl(
      ctx,
      645,
      1038,
      { scale: 1.15, brokenOpen: 0, goldFill, steam: false },
      ct
    );
    // Subtle floating gold dust particles
    for (let i = 0; i < 8; i++) {
      const px = 540 + Math.sin(ct * 1.9 + i * 1.4) * 95;
      const py = 920 - ((ct * 35 + i * 24) % 120);
      ctx.fillStyle = `rgba(212, 158, 36, ${0.45 * clamp(goldFill)})`;
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (sid >= 9 && sid <= 11) {
    // Hero centerpiece: glowing golden-seamed Kintsugi bowl centered
    const heroScale = lerp(1.38, 1.52, easeOutCubic(clamp((ct - 24.4) / 3.0)));
    drawKintsugiBowl(
      ctx,
      540,
      1038,
      { scale: heroScale, brokenOpen: 0, goldFill: 1.0, steam: true },
      ct
    );
  } else {
    // Human reflection (Shots 12-15): figure with glowing golden kintsugi seam on chest beside bowl
    drawMinimalInkArtisan(
      ctx,
      430,
      1038,
      {
        scale: 1.12,
        pose: sid <= 13 ? 'head_bow' : 'meditate',
        emotion: sid <= 13 ? 'sad' : 'serene',
        goldHeart,
      },
      ct
    );
    drawKintsugiBowl(
      ctx,
      695,
      1038,
      { scale: 0.92, brokenOpen: 0, goldFill: 1.0, steam: sid >= 14 },
      ct
    );
  }

  // 6) Tiny subtle serif anchor note well above y >= 1500 CapCut zone
  ctx.textAlign = 'center';
  ctx.font = 'italic 30px Georgia, "Times New Roman", serif';
  ctx.fillStyle = '#5F5749';
  const anchorText =
    sid <= 2
      ? '“Never thrown away.”'
      : sid <= 6
        ? '“Mended, not hidden.”'
        : sid <= 11
          ? '“More valuable than before.”'
          : '“Keep your gold.”';
  ctx.fillText(anchorText, REF_W / 2, 1285);

  ctx.restore();
}
