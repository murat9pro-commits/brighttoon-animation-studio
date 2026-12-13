import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const HERO_CFG: CharConfig = {
  id: 'ft_hero',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#1E293B',
  torsoShadow: '#0F172A',
  hair: 'short',
  hairColor: '#18181B',
};

const BULLY_CFG: CharConfig = {
  id: 'ft_bully',
  skin: 'tan',
  outfit: 'suit',
  torsoColor: '#7F1D1D',
  torsoShadow: '#450A0A',
  tieColor: '#111827',
  hair: 'bald',
  hairColor: '#1F1A18',
};

function drawPsychRoomBg(
  ctx: CanvasRenderingContext2D,
  t: number,
  spotlightFocusX: number,
  spotlightStrength: number,
  dangerGlow: number
) {
  // Deep slate-navy BrainSnap backdrop
  const bg = ctx.createLinearGradient(0, -350, 0, 1520);
  bg.addColorStop(0, '#070C17');
  bg.addColorStop(0.6, '#0E172A');
  bg.addColorStop(1, '#111C33');
  ctx.fillStyle = bg;
  ctx.fillRect(-450, -450, REF_W + 900, 1980);

  // Subtle dark psychological radar/grid lines
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.055)';
  ctx.lineWidth = 2;
  for (let gx = -260; gx <= REF_W + 260; gx += 120) {
    ctx.beginPath();
    ctx.moveTo(gx, -300);
    ctx.lineTo(gx, 1480);
    ctx.stroke();
  }
  for (let gy = -200; gy <= 1480; gy += 120) {
    ctx.beginPath();
    ctx.moveTo(-360, gy);
    ctx.lineTo(REF_W + 360, gy);
    ctx.stroke();
  }

  // Danger ambient pulse
  if (dangerGlow > 0.01) {
    const pulse = 0.78 + 0.22 * Math.sin(t * 7);
    const rg = ctx.createRadialGradient(740, 740, 40, 740, 740, 760);
    rg.addColorStop(0, `rgba(239, 68, 68, ${(0.22 * dangerGlow * pulse).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-450, -450, REF_W + 900, 1980);
  }

  // Spotlight cone
  if (spotlightStrength > 0.01) {
    const sg = ctx.createRadialGradient(
      spotlightFocusX,
      780,
      40,
      spotlightFocusX,
      900,
      580
    );
    sg.addColorStop(0, `rgba(250, 204, 21, ${(0.22 * spotlightStrength).toFixed(3)})`);
    sg.addColorStop(0.55, `rgba(250, 204, 21, ${(0.07 * spotlightStrength).toFixed(3)})`);
    sg.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = sg;
    ctx.fillRect(-450, -450, REF_W + 900, 1980);
  }

  // Sleek dark slate floor (keeps 1480..1920 clean for viewer / CapCut captions)
  ctx.fillStyle = '#090E1A';
  ctx.fillRect(-450, 1480, REF_W + 900, 700);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-450, 1480);
  ctx.lineTo(REF_W + 450, 1480);
  ctx.stroke();
}

function drawDottedGazeBeam(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  color: string,
  t: number,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.setLineDash([12, 16]);
  ctx.lineDashOffset = -t * 95;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.setLineDash([]);

  // Crisp arrowhead
  const ang = Math.atan2(y2 - y1, x2 - x1);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x2, y2);
  ctx.lineTo(x2 - Math.cos(ang - 0.45) * 20, y2 - Math.sin(ang - 0.45) * 20);
  ctx.lineTo(x2 - Math.cos(ang + 0.45) * 20, y2 - Math.sin(ang + 0.45) * 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawForeheadReticle(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  progress: number,
  t: number
) {
  if (progress <= 0.01) return;
  const pop = easeOutBack(clamp(progress));
  const pulse = 1 + 0.07 * Math.sin(t * 10);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);

  // Expanding sonar ring
  const ringP = (t * 1.4) % 1;
  ctx.strokeStyle = `rgba(239, 68, 68, ${((1 - ringP) * 0.72).toFixed(3)})`;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 22 + ringP * 64, 0, Math.PI * 2);
  ctx.stroke();

  // Outer reticle circle
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 24 * pulse, 0, Math.PI * 2);
  ctx.stroke();

  // Crosshair ticks
  const d1 = 14 * pulse;
  const d2 = 34 * pulse;
  ctx.beginPath();
  ctx.moveTo(-d2, 0);
  ctx.lineTo(-d1, 0);
  ctx.moveTo(d1, 0);
  ctx.lineTo(d2, 0);
  ctx.moveTo(0, -d2);
  ctx.lineTo(0, -d1);
  ctx.moveTo(0, d1);
  ctx.lineTo(0, d2);
  ctx.stroke();

  // Glowing crimson center dot
  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 16);
  glow.addColorStop(0, '#FFFFFF');
  glow.addColorStop(0.35, '#EF4444');
  glow.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(0, 0, 6.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawXrayBrainPanic(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  headScale: number,
  prog: number,
  t: number
) {
  if (prog <= 0.01) return;
  const alpha = clamp(prog);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(headScale, headScale);
  ctx.globalAlpha = alpha;

  // Translucent X-ray brain dome inside head
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, -26, 66, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Neural pathways firing red-gold panic arcs
  const nodes = [
    [-34, -34],
    [0, -48],
    [32, -32],
    [-20, -14],
    [18, -12],
    [0, -26],
  ];
  ctx.strokeStyle = Math.sin(t * 16) > 0 ? '#EF4444' : '#FACC15';
  ctx.lineWidth = 3.5;
  for (let i = 0; i < nodes.length - 1; i++) {
    ctx.beginPath();
    ctx.moveTo(nodes[i][0], nodes[i][1]);
    ctx.lineTo(nodes[(i + 1) % nodes.length][0], nodes[(i + 1) % nodes.length][1]);
    ctx.stroke();
  }
  nodes.forEach(([nx, ny], idx) => {
    const r = 4 + 2.5 * Math.sin(t * 14 + idx * 1.4);
    ctx.fillStyle = idx === 5 ? '#EF4444' : '#FDE047';
    ctx.beginPath();
    ctx.arc(nx, ny, Math.max(2, r), 0, Math.PI * 2);
    ctx.fill();
  });

  // Stress fracture zigzags
  ctx.strokeStyle = '#FCA5A5';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, -84);
  ctx.lineTo(-14, -56);
  ctx.lineTo(6, -42);
  ctx.lineTo(-6, -16);
  ctx.stroke();

  ctx.restore();
}

function drawSweatDrops(
  ctx: CanvasRenderingContext2D,
  hx: number,
  hy: number,
  scale: number,
  t: number,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  const drops = [
    { dx: 74, dy: -36, phase: 0 },
    { dx: 92, dy: 4, phase: 0.45 },
    { dx: -76, dy: -20, phase: 0.72 },
  ];
  for (const d of drops) {
    const u = (t * 1.2 + d.phase) % 1;
    const x = hx + d.dx * scale;
    const y = hy + (d.dy + u * 44) * scale;
    ctx.globalAlpha = clamp(alpha) * (1 - u * 0.75);
    ctx.fillStyle = '#7DD3FC';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y - 13 * scale);
    ctx.quadraticCurveTo(x + 11 * scale, y + 4 * scale, x, y + 12 * scale);
    ctx.quadraticCurveTo(x - 11 * scale, y + 4 * scale, x, y - 13 * scale);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawThreatHudBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  prog: number
) {
  if (prog <= 0.01) return;
  const sc = easeOutBack(clamp(prog));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-145, -34, 290, 68, 16);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#4ADE80';
  ctx.font = '900 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('THREAT: 0%', 0, 2);
  ctx.restore();
}

function drawCountdownRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  elapsedInShot: number,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  const secVal = Math.min(3, Math.floor(elapsedInShot * 1.45) + 1);
  const ringFrac = clamp((elapsedInShot * 1.45) / 3);
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.translate(cx, cy);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, 62, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = secVal >= 3 ? '#EF4444' : '#FACC15';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 62, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ringFrac);
  ctx.stroke();

  ctx.fillStyle = secVal >= 3 ? '#FCA5A5' : '#FACC15';
  ctx.font = '900 54px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${secVal}s`, 0, 3);

  ctx.restore();
}

function drawRushedSpeechScribbles(
  ctx: CanvasRenderingContext2D,
  mx: number,
  my: number,
  prog: number,
  t: number
) {
  if (prog <= 0.01) return;
  ctx.save();
  for (let i = 0; i < 4; i++) {
    const phase = (t * 2.4 + i * 0.25) % 1;
    const x = mx - 40 - phase * 185;
    const y = my - 15 - Math.sin(phase * 10 + i) * 38;
    const a = (1 - phase) * clamp(prog);
    ctx.globalAlpha = a;
    ctx.strokeStyle = i % 2 === 0 ? '#FCA5A5' : '#E2E8F0';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 28, y);
    ctx.lineTo(x + 12, y - 10);
    ctx.lineTo(x - 2, y + 9);
    ctx.lineTo(x - 18, y - 7);
    ctx.lineTo(x - 32, y + 6);
    ctx.stroke();
  }
  ctx.restore();
}

export function renderForeheadTrickFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
) {
  const safeDur = Math.max(duration, 24);
  const clampedT = clamp(t, 0, safeDur);

  let activeIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (clampedT < phrases[i].end) {
      activeIdx = i;
      break;
    }
  }
  const active = phrases[activeIdx] ?? phrases[0];
  const sid = active.shotId;
  const sDur = Math.max(0.2, active.end - active.start);
  const u = clamp((clampedT - active.start) / sDur);
  const lt = clampedT - active.start;

  ctx.save();
  ctx.scale(w / REF_W, h / REF_H);

  // =========================================================================
  // Character positions & dynamic camera framing per shot (close-ups & motion)
  // =========================================================================
  const heroX = sid === 8 ? lerp(285, 420, easeInOutCubic(u)) : 285;
  const heroY = 1480;
  const heroScale = sid === 8 ? lerp(1.04, 1.14, easeInOutCubic(u)) : 1.04;

  let bullyX = 785;
  if (sid === 1) bullyX = lerp(845, 745, easeOutCubic(clamp(u / 0.55)));
  if (sid === 8) bullyX = lerp(785, 865, easeInOutCubic(u));

  const bullyY = 1480;
  let bullyScale = 1.24;
  let bullySlump = 0;
  if (sid === 7) {
    // Posture physically drops inside 3 seconds (around u = 0.36 .. 0.65)
    const dropP = easeInOutCubic(clamp((u - 0.32) / 0.32));
    bullyScale = lerp(1.24, 0.96, dropP);
    bullySlump = lerp(0, 0.42, dropP);
  } else if (sid === 8) {
    bullyScale = 0.94;
    bullySlump = 0.42;
  }

  // Exact world coordinates for Hero eyes & Bully eyes/forehead
  const heroEyeX = heroX + 0.85 * 40 * heroScale;
  const heroEyeY = heroY - 425 * heroScale;

  // Approximate slumped head offset if slouching
  const slumpOffsetX = -bullySlump * 115 * bullyScale;
  const slumpOffsetY = bullySlump * 110 * bullyScale;
  const bullyEyeX = bullyX - 0.85 * 40 * bullyScale + slumpOffsetX;
  const bullyEyeY = bullyY - 425 * bullyScale + slumpOffsetY;
  const bullyForeheadX = bullyEyeX + 4 * bullyScale;
  const bullyForeheadY = bullyY - 472 * bullyScale + slumpOffsetY;

  // Camera zoom / pan targets
  let camScale = 1.0;
  let camFocusX = 540;
  let camFocusY = 1040;

  if (sid === 1) {
    camScale = lerp(1.0, 1.09, easeInOutCubic(u));
    camFocusX = 545;
    camFocusY = 1030;
  } else if (sid === 2) {
    // Close-up on eye-to-eye level, lifting toward 1 inch above eyes
    const lift = easeInOutCubic(u);
    camScale = lerp(1.12, 1.56, clamp(u / 0.45));
    camFocusX = lerp(540, 560, lift);
    camFocusY = lerp(1030, bullyEyeY - 10, lift);
  } else if (sid === 3) {
    // Tight close-up straight on Bully's forehead reticle!
    camScale = lerp(1.62, 2.18, easeOutCubic(clamp(u / 0.5)));
    camFocusX = bullyForeheadX - 18;
    camFocusY = bullyForeheadY + 28;
  } else if (sid === 4) {
    // Brain panic X-ray close-up
    camScale = lerp(2.05, 1.66, easeInOutCubic(u));
    camFocusX = bullyForeheadX - 24;
    camFocusY = bullyForeheadY + 55;
  } else if (sid === 5) {
    // Pan slightly toward calm Hero ("no threat")
    camScale = 1.32;
    camFocusX = lerp(bullyForeheadX - 60, 440, easeInOutCubic(clamp(u / 0.45)));
    camFocusY = 1055;
  } else if (sid === 6) {
    // Focus on Bully sweating & feeling judged
    camScale = lerp(1.32, 1.52, easeInOutCubic(u));
    camFocusX = lerp(470, bullyEyeX - 30, easeOutCubic(clamp(u / 0.4)));
    camFocusY = bullyEyeY + 35;
  } else if (sid === 7) {
    // Pull back enough to see full posture drop + countdown
    camScale = lerp(1.42, 1.12, easeOutCubic(clamp(u / 0.35)));
    camFocusX = 545;
    camFocusY = 1020;
  } else {
    // Hero owns the room
    camScale = lerp(1.12, 1.02, easeInOutCubic(u));
    camFocusX = lerp(545, 510, easeInOutCubic(u));
    camFocusY = 1035;
  }

  ctx.save();
  ctx.translate(REF_W / 2, REF_H / 2);
  ctx.scale(camScale, camScale);
  ctx.translate(-camFocusX, -camFocusY);

  // 1) Room Background
  const spotlightX = sid === 8 ? heroX : bullyX;
  const spotlightStrength = sid === 6 ? 0.95 : sid === 8 ? easeInOutCubic(u) : 0.25;
  const dangerGlow = sid === 3 || sid === 4 || sid === 6 ? 1 : sid === 7 ? 0.7 : 0.2;
  drawPsychRoomBg(ctx, clampedT, spotlightX, spotlightStrength, dangerGlow);

  // Subtle top-down subconscious spotlight beam in Shot 6
  if (sid === 6) {
    ctx.save();
    const beam = ctx.createLinearGradient(bullyForeheadX - 180, 420, bullyForeheadX, bullyForeheadY);
    beam.addColorStop(0, 'rgba(239, 68, 68, 0.28)');
    beam.addColorStop(1, 'rgba(250, 204, 21, 0.08)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(bullyForeheadX - 240, 340);
    ctx.lineTo(bullyForeheadX + 60, 340);
    ctx.lineTo(bullyForeheadX + 46, bullyForeheadY + 60);
    ctx.lineTo(bullyForeheadX - 64, bullyForeheadY + 60);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // 2) Draw Bully (background-right)
  let bullyEmotion: 'angry' | 'thinking' | 'nervous' | 'shocked' = 'angry';
  let bullyPose: 'point' | 'arms_crossed' | 'shrug' | 'stressed' | 'slump' = 'arms_crossed';
  if (sid === 1) {
    bullyEmotion = 'angry';
    bullyPose = u > 0.25 ? 'point' : 'arms_crossed';
  } else if (sid === 2 || sid === 3) {
    bullyEmotion = u > 0.6 && sid === 3 ? 'thinking' : 'angry';
    bullyPose = 'point';
  } else if (sid === 4 || sid === 5) {
    bullyEmotion = 'thinking';
    bullyPose = 'shrug';
  } else if (sid === 6) {
    bullyEmotion = 'nervous';
    bullyPose = 'stressed';
  } else if (sid === 7) {
    bullyEmotion = u > 0.55 ? 'shocked' : 'nervous';
    bullyPose = u > 0.35 ? 'slump' : 'stressed';
  } else {
    bullyEmotion = 'nervous';
    bullyPose = 'slump';
  }

  ctx.save();
  if (sid === 8) ctx.globalAlpha = lerp(0.95, 0.55, u);
  drawChar(
    ctx,
    BULLY_CFG,
    {
      x: bullyX,
      y: bullyY,
      scale: bullyScale,
      face: -0.85,
      pose: bullyPose,
      emotion: bullyEmotion,
      slumpAmt: bullySlump,
      rimLight: sid === 6 || sid === 3 || sid === 4,
      rimColor: '#EF4444',
      shadowAlpha: 0.35,
    },
    clampedT
  );
  ctx.restore();

  // 3) Draw Calm Hero (foreground-left)
  drawChar(
    ctx,
    HERO_CFG,
    {
      x: heroX,
      y: heroY,
      scale: heroScale,
      face: 0.85,
      pose: sid === 8 && u > 0.5 ? 'idle' : 'pockets',
      emotion: sid === 5 || sid === 8 ? 'confident' : 'calm',
      rimLight: true,
      rimColor: sid === 8 ? '#FACC15' : '#38BDF8',
      shadowAlpha: 0.32,
    },
    clampedT
  );

  // 4) Shot-specific animated dark-psychology overlays (minimal icons/HUD only, ZERO subtitles)
  if (sid === 1) {
    // Downward gaze beam toward floor -> slammed with red NO! cross around u = 0.62 ("never look down")
    const lookDownP = easeOutCubic(clamp((u - 0.15) / 0.35));
    const downX = lerp(heroEyeX, heroEyeX + 185, lookDownP);
    const downY = lerp(heroEyeY, heroY - 35, lookDownP);
    drawDottedGazeBeam(ctx, heroEyeX, heroEyeY, downX, downY, '#EF4444', clampedT, 0.9);

    if (u > 0.58) {
      const noScale = easeOutBack(clamp((u - 0.58) / 0.18));
      ctx.save();
      ctx.translate(heroEyeX + 125, heroEyeY + 190);
      ctx.scale(noScale, noScale);
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-42, -42);
      ctx.lineTo(42, 42);
      ctx.moveTo(42, -42);
      ctx.lineTo(-42, 42);
      ctx.stroke();
      ctx.restore();
    }
  } else if (sid === 2) {
    // Eye gaze shifts smoothly UP from bully's eyes to 1 inch above eyes!
    const upShift = easeInOutCubic(clamp((u - 0.32) / 0.45));
    const targetY = lerp(bullyEyeY, bullyForeheadY, upShift);
    drawDottedGazeBeam(ctx, heroEyeX, heroEyeY, bullyForeheadX - 24, targetY, '#FACC15', clampedT, 0.95);

    // Subtle "+1\"" height bracket next to forehead
    if (upShift > 0.2) {
      ctx.save();
      ctx.globalAlpha = clamp((upShift - 0.2) / 0.4);
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 4;
      const bx = bullyForeheadX + 88;
      ctx.beginPath();
      ctx.moveTo(bx, bullyEyeY);
      ctx.lineTo(bx + 18, bullyEyeY);
      ctx.lineTo(bx + 18, bullyForeheadY);
      ctx.lineTo(bx, bullyForeheadY);
      ctx.stroke();

      ctx.fillStyle = '#FACC15';
      ctx.font = '900 30px Impact, "Arial Black", sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('1 INCH', bx + 28, (bullyEyeY + bullyForeheadY) / 2);
      ctx.restore();
    }
  } else if (sid === 3) {
    // Pulsing crimson crosshair reticle right on the center of forehead
    drawDottedGazeBeam(
      ctx,
      heroEyeX,
      heroEyeY,
      bullyForeheadX - 36,
      bullyForeheadY,
      '#EF4444',
      clampedT,
      0.85
    );
    drawForeheadReticle(ctx, bullyForeheadX, bullyForeheadY, clamp(u / 0.35), clampedT);
  } else if (sid === 4) {
    // X-ray brain panic scan inside bully head
    drawForeheadReticle(ctx, bullyForeheadX, bullyForeheadY, 1, clampedT);
    drawXrayBrainPanic(ctx, bullyX + slumpOffsetX, bullyY - 419 * bullyScale + slumpOffsetY, bullyScale, clamp(u / 0.35), clampedT);
  } else if (sid === 5) {
    // Calm green THREAT: 0% meter near Hero
    drawDottedGazeBeam(
      ctx,
      heroEyeX,
      heroEyeY,
      bullyForeheadX - 28,
      bullyForeheadY,
      '#38BDF8',
      clampedT,
      0.7
    );
    drawThreatHudBadge(ctx, heroX + 10, heroY - 585, clamp(u / 0.32));
  } else if (sid === 6) {
    // Spotlight scrutiny + sweat drops + forehead lock
    drawForeheadReticle(ctx, bullyForeheadX, bullyForeheadY, 1, clampedT);
    drawSweatDrops(
      ctx,
      bullyX + slumpOffsetX,
      bullyY - 419 * bullyScale + slumpOffsetY,
      bullyScale,
      clampedT,
      clamp(u / 0.3)
    );
  } else if (sid === 7) {
    // Downward posture arrow when bully slouches + sweat + rushed speech scribbles
    drawSweatDrops(
      ctx,
      bullyX + slumpOffsetX,
      bullyY - 419 * bullyScale + slumpOffsetY,
      bullyScale,
      clampedT,
      0.9
    );
    if (u > 0.35) {
      const dropP = easeOutCubic(clamp((u - 0.35) / 0.25));
      ctx.save();
      ctx.globalAlpha = dropP;
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 7;
      ctx.lineCap = 'round';
      const ax = bullyX + 135;
      const ay1 = bullyY - 540;
      const ay2 = bullyY - 380;
      ctx.beginPath();
      ctx.moveTo(ax, ay1);
      ctx.lineTo(ax, ay2);
      ctx.moveTo(ax - 18, ay2 - 22);
      ctx.lineTo(ax, ay2);
      ctx.lineTo(ax + 18, ay2 - 22);
      ctx.stroke();
      ctx.restore();
    }
    if (u > 0.62) {
      drawRushedSpeechScribbles(
        ctx,
        bullyEyeX - 35,
        bullyEyeY + 38,
        clamp((u - 0.62) / 0.2),
        clampedT
      );
    }
  } else if (sid === 8) {
    // Golden control crown / halo glint above calm Hero
    const winP = easeOutCubic(clamp((u - 0.35) / 0.45));
    if (winP > 0.01) {
      ctx.save();
      ctx.globalAlpha = winP;
      const gx = heroX;
      const gy = heroY - 575 * heroScale;
      ctx.strokeStyle = '#FACC15';
      ctx.fillStyle = 'rgba(250, 204, 21, 0.22)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(gx - 38, gy + 16);
      ctx.lineTo(gx - 46, gy - 22);
      ctx.lineTo(gx - 16, gy - 2);
      ctx.lineTo(gx, gy - 32);
      ctx.lineTo(gx + 16, gy - 2);
      ctx.lineTo(gx + 46, gy - 22);
      ctx.lineTo(gx + 38, gy + 16);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore(); // end camera transform

  // =========================================================================
  // Screen-space ultra-clean HUD overlays (No burned-in subtitles!)
  // =========================================================================
  if (sid === 1 && u > 0.62) {
    drawPopLabel(ctx, 'NEVER LOOK DOWN', 540, 350, clamp((u - 0.62) / 0.24), '#EF4444', 760, 56);
  } else if (sid === 2 && u > 0.45) {
    drawPopLabel(ctx, '1 INCH ABOVE', 540, 330, clamp((u - 0.45) / 0.26), '#FACC15', 740, 58);
  } else if (sid === 7 && u < 0.62) {
    drawCountdownRing(ctx, 540, 360, lt, clamp(u / 0.14) * clamp((0.62 - u) / 0.14));
  } else if (sid === 8 && u > 0.48) {
    drawPopLabel(ctx, 'OWN THE ROOM', 540, 350, clamp((u - 0.48) / 0.3), '#FACC15', 760, 62);
  }

  // Subtle dark cinematic vignette
  const vig = ctx.createRadialGradient(540, 920, 420, 540, 960, 1180);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(3,6,14,0.48)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
