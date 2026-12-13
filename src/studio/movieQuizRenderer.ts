import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  easeOutBack,
  easeOutCubic,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import {
  MOVIE_QUIZ_QUESTIONS,
  type QuizQuestionMeta,
} from './movieQuizTimelineData';
import type { PhraseCue } from './types';

const QUIZ_HOST_CFG: CharConfig = {
  id: 'movie_quiz_host',
  skin: 'fair',
  outfit: 'suit',
  torsoColor: '#1E293B',
  torsoShadow: '#0F172A',
  tieColor: '#F59E0B',
  hair: 'slick',
  hairColor: '#1F1A17',
};

const imageCache = new Map<string, HTMLImageElement>();
let preloadPromise: Promise<void> | null = null;

export function preloadMovieQuizAssets(onAnyLoad?: () => void): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  if (preloadPromise) {
    if (onAnyLoad) {
      void preloadPromise.then(() => onAnyLoad());
    }
    return preloadPromise;
  }

  preloadPromise = Promise.all(
    MOVIE_QUIZ_QUESTIONS.map(
      (q) =>
        new Promise<void>((resolve) => {
          const existing = imageCache.get(q.imageUrl);
          if (existing && existing.complete && existing.naturalWidth > 0) {
            resolve();
            return;
          }
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            imageCache.set(q.imageUrl, img);
            onAnyLoad?.();
            resolve();
          };
          img.onerror = () => {
            resolve();
          };
          img.src = q.imageUrl;
          imageCache.set(q.imageUrl, img);
        })
    )
  ).then(() => undefined);

  return preloadPromise;
}

// Kick off background loading on module import when in browser
if (typeof window !== 'undefined') {
  void preloadMovieQuizAssets();
}

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  zoom = 1.0
) {
  const iw = img.naturalWidth || 1;
  const ih = img.naturalHeight || 1;
  const targetRatio = dw / dh;
  const srcRatio = iw / ih;

  let sw = iw;
  let sh = ih;
  let sx = 0;
  let sy = 0;

  if (srcRatio > targetRatio) {
    sh = ih;
    sw = ih * targetRatio;
    sx = (iw - sw) * 0.5;
  } else {
    sw = iw;
    sh = iw / targetRatio;
    sy = (ih - sh) * 0.42; // Keep upper composition cleanly framed
  }

  // Apply gentle center zoom
  const zw = sw / zoom;
  const zh = sh / zoom;
  const zx = sx + (sw - zw) * 0.5;
  const zy = sy + (sh - zh) * 0.45;

  ctx.drawImage(img, zx, zy, zw, zh, dx, dy, dw, dh);
}

function drawQuizBackdrop(
  ctx: CanvasRenderingContext2D,
  t: number,
  accentHex: string
) {
  const grad = ctx.createLinearGradient(0, 0, 0, REF_H);
  grad.addColorStop(0, '#090D1C');
  grad.addColorStop(0.48, '#111830');
  grad.addColorStop(1, '#080B16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, REF_W, REF_H);

  // Subtle ambient spotlight glow behind main card
  const rad = ctx.createRadialGradient(540, 740, 80, 540, 740, 620);
  rad.addColorStop(0, `${accentHex}30`);
  rad.addColorStop(0.55, `${accentHex}10`);
  rad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 120, REF_W, 1300);

  // Subtle cinema grid dots
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let gx = 40; gx < REF_W; gx += 72) {
    for (let gy = 50; gy < REF_H; gy += 72) {
      const tw = 0.6 + 0.4 * Math.sin(t * 1.4 + gx * 0.02 + gy * 0.015);
      ctx.beginPath();
      ctx.arc(gx, gy, 2.2 * tw, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawCaptionCard(
  ctx: CanvasRenderingContext2D,
  phrase: PhraseCue,
  accentHex: string
) {
  const x = 355;
  const y = 1355;
  const w = 660;
  const h = 445;

  ctx.save();
  ctx.fillStyle = 'rgba(13, 18, 36, 0.92)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 28);
  ctx.fill();
  ctx.stroke();

  // Accent bar at top edge of card
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(x + 28, y + 24, 96, 8, 4);
  ctx.fill();

  // Wrap English caption cleanly into lines
  const words = phrase.phrase.split(/\s+/);
  ctx.font = '800 42px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const maxLineW = w - 72;
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxLineW && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);

  const lineH = 56;
  const totalH = lines.length * lineH;
  let ty = y + 54 + Math.max(24, (h - 78 - totalH) * 0.45);
  const keyLower = phrase.keyCue.toLowerCase();

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  for (const line of lines) {
    const lineLower = line.toLowerCase();
    const keyIdx = keyLower ? lineLower.indexOf(keyLower) : -1;
    if (keyIdx >= 0) {
      const pre = line.slice(0, keyIdx);
      const hit = line.slice(keyIdx, keyIdx + phrase.keyCue.length);
      const post = line.slice(keyIdx + phrase.keyCue.length);
      let cx = x + 36;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(pre, cx, ty);
      cx += ctx.measureText(pre).width;
      ctx.fillStyle = '#FACC15';
      ctx.fillText(hit, cx, ty);
      cx += ctx.measureText(hit).width;
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(post, cx, ty);
    } else {
      ctx.fillStyle = '#F8FAFC';
      ctx.fillText(line, x + 36, ty);
    }
    ty += lineH;
  }

  ctx.restore();
}

function renderHookIntro(
  ctx: CanvasRenderingContext2D,
  t: number,
  phrase: PhraseCue
) {
  drawQuizBackdrop(ctx, t, '#F59E0B');

  // Top Hook Headline
  const pop = easeOutBack(clamp(t / 0.45));
  ctx.save();
  ctx.translate(540, 145);
  ctx.scale(pop, pop);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 72px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = PALETTE.INK;
  ctx.strokeText('ONLY 1% GUESS', 0, -34);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('ONLY 1% GUESS', 0, -34);

  ctx.font = '900 84px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.strokeText('ALL 5 MOVIES!', 0, 54);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('ALL 5 MOVIES!', 0, 54);
  ctx.restore();

  // Fanned-out preview deck of the 5 quiz clues
  const cardSpecs = [
    { q: MOVIE_QUIZ_QUESTIONS[0], cx: 235, cy: 520, w: 300, h: 360, rot: -0.1, delay: 0.1 },
    { q: MOVIE_QUIZ_QUESTIONS[1], cx: 845, cy: 520, w: 300, h: 360, rot: 0.1, delay: 0.2 },
    { q: MOVIE_QUIZ_QUESTIONS[2], cx: 245, cy: 965, w: 300, h: 360, rot: -0.06, delay: 0.3 },
    { q: MOVIE_QUIZ_QUESTIONS[3], cx: 835, cy: 965, w: 300, h: 360, rot: 0.06, delay: 0.4 },
    { q: MOVIE_QUIZ_QUESTIONS[4], cx: 540, cy: 745, w: 360, h: 430, rot: 0, delay: 0.5 },
  ];

  for (const spec of cardSpecs) {
    const enter = easeOutBack(clamp((t - spec.delay) / 0.45));
    const bob = Math.sin(t * 2.4 + spec.q.index) * 8;
    ctx.save();
    ctx.translate(spec.cx, spec.cy + bob);
    ctx.rotate(spec.rot);
    ctx.scale(enter, enter);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.beginPath();
    ctx.roundRect(-spec.w / 2 + 8, -spec.h / 2 + 12, spec.w, spec.h, 24);
    ctx.fill();

    // Clip card image
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h, 24);
    ctx.clip();

    const img = imageCache.get(spec.q.imageUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverImage(ctx, img, -spec.w / 2, -spec.h / 2, spec.w, spec.h, 1.04);
    } else {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h);
    }

    // Slight mystery tint + giant "?"
    ctx.fillStyle = 'rgba(10, 15, 32, 0.28)';
    ctx.fillRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h);
    ctx.restore();

    // Card border
    ctx.strokeStyle = spec.q.accentColor;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-spec.w / 2, -spec.h / 2, spec.w, spec.h, 24);
    ctx.stroke();

    // Number tag
    ctx.fillStyle = PALETTE.INK;
    ctx.beginPath();
    ctx.roundRect(-spec.w / 2 + 14, -spec.h / 2 + 14, 72, 42, 12);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 26px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`#${spec.q.index}`, -spec.w / 2 + 50, -spec.h / 2 + 36);

    ctx.restore();
  }

  // Host + Subtitles
  drawChar(
    ctx,
    QUIZ_HOST_CFG,
    {
      x: 195,
      y: 1825,
      scale: 0.78,
      face: 0.35,
      emotion: 'excited',
      pose: 'present',
      rimLight: true,
      rimColor: '#FACC15',
    },
    t
  );
  drawCaptionCard(ctx, phrase, '#F59E0B');
}

function renderQuestionRound(
  ctx: CanvasRenderingContext2D,
  t: number,
  q: QuizQuestionMeta,
  phrase: PhraseCue
) {
  const isRevealed = t >= q.revealStart;
  const accent = isRevealed ? '#22C55E' : q.accentColor;
  drawQuizBackdrop(ctx, t, accent);

  // 1) Top Editorial Progress Header (Zero-pill clean text + progress dots)
  ctx.save();
  ctx.font = '900 40px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F8FAFC';
  ctx.fillText(`ROUND 0${q.index} / 05`, 96, 102);

  // Dot indicators center-right
  for (let i = 1; i <= 5; i++) {
    const dx = 495 + (i - 1) * 44;
    ctx.beginPath();
    ctx.arc(dx, 102, i === q.index ? 12 : 8, 0, Math.PI * 2);
    ctx.fillStyle =
      i < q.index ? '#22C55E' : i === q.index ? accent : 'rgba(255,255,255,0.22)';
    ctx.fill();
  }

  // Difficulty label top-right
  ctx.textAlign = 'right';
  ctx.font = '800 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = q.index === 5 ? '#FACC15' : q.accentColor;
  ctx.fillText(q.difficulty, 984, 102);
  ctx.restore();

  // 2) Countdown Progress Bar (y: 158..214)
  const totalQ = Math.max(0.5, q.revealStart - q.clueStart);
  const remainFrac = isRevealed ? 0 : clamp(1 - (t - q.clueStart) / totalQ);
  const secLeft = isRevealed ? 0 : Math.max(0, q.revealStart - t);
  const isUrgent = !isRevealed && secLeft <= 3.1;

  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.roundRect(96, 168, 888, 28, 14);
  ctx.fill();

  const barCol = isRevealed
    ? '#22C55E'
    : isUrgent
      ? Math.floor(t * 8) % 2 === 0
        ? '#EF4444'
        : '#FACC15'
      : q.accentColor;
  const fillW = isRevealed ? 888 : Math.max(28, 888 * remainFrac);
  ctx.fillStyle = barCol;
  ctx.beginPath();
  ctx.roundRect(96, 168, fillW, 28, 14);
  ctx.fill();

  // Crisp countdown label above right of bar
  ctx.font = '800 24px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = isRevealed ? '#4ADE80' : isUrgent ? '#FCA5A5' : '#CBD5E1';
  ctx.fillText(
    isRevealed ? 'ANSWER REVEALED' : `THINK FAST · ${secLeft.toFixed(1)}s`,
    984,
    146
  );
  ctx.restore();

  // 3) Main Framed Quiz Illustration Card
  const cardX = 110;
  const cardY = 238;
  const cardW = 860;
  const cardH = 1045;
  const roundAge = t - q.clueStart;
  const cardEnter = easeOutCubic(clamp(roundAge / 0.35));
  const revealPop = isRevealed
    ? 1 + Math.sin(clamp((t - q.revealStart) / 0.35) * Math.PI) * 0.025
    : 1;

  ctx.save();
  ctx.translate(540, cardY + cardH * 0.5);
  ctx.scale((0.94 + 0.06 * cardEnter) * revealPop, (0.94 + 0.06 * cardEnter) * revealPop);
  ctx.translate(-540, -(cardY + cardH * 0.5));

  // Outer drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.52)';
  ctx.beginPath();
  ctx.roundRect(cardX + 8, cardY + 14, cardW, cardH, 34);
  ctx.fill();

  // Clipped artwork with slow Ken Burns zoom
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 34);
  ctx.clip();

  const img = imageCache.get(q.imageUrl);
  const kenBurns = 1.0 + clamp((t - q.clueStart) / Math.max(1, q.endTime - q.clueStart)) * 0.055;
  if (img && img.complete && img.naturalWidth > 0) {
    drawCoverImage(ctx, img, cardX, cardY, cardW, cardH, kenBurns);
  } else {
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(cardX, cardY, cardW, cardH);
  }

  // Reveal bottom gradient + Answer Banner inside card
  if (isRevealed) {
    const revProg = easeOutBack(clamp((t - q.revealStart) / 0.32));
    const scrim = ctx.createLinearGradient(0, cardY + cardH - 360, 0, cardY + cardH);
    scrim.addColorStop(0, 'rgba(0,0,0,0)');
    scrim.addColorStop(0.5, 'rgba(8, 13, 28, 0.86)');
    scrim.addColorStop(1, 'rgba(8, 13, 28, 0.96)');
    ctx.fillStyle = scrim;
    ctx.fillRect(cardX, cardY + cardH - 360, cardW, 360);

    ctx.save();
    ctx.translate(540, cardY + cardH - 135);
    ctx.scale(revProg, revProg);

    // Emerald reveal pill bar
    ctx.fillStyle = '#16A34A';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(-370, -82, 740, 164, 24);
    ctx.fill();
    ctx.stroke();

    // Answer text
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 66px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(q.title, 0, -14);

    ctx.fillStyle = '#DCFCE7';
    ctx.font = '800 28px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillText(q.metaTag, 0, 44);
    ctx.restore();
  }
  ctx.restore();

  // Crisp glowing border
  ctx.strokeStyle = isRevealed ? '#4ADE80' : accent;
  ctx.lineWidth = isRevealed ? 9 : 6;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 34);
  ctx.stroke();

  // Big "3 · 2 · 1" countdown pop badge in top-right corner of card
  if (!isRevealed && t >= q.countdownStart) {
    const cdSpan = Math.max(0.3, q.revealStart - q.countdownStart);
    const stepIdx = Math.min(2, Math.floor(((t - q.countdownStart) / cdSpan) * 3));
    const numTxt = String(3 - stepIdx);
    const localBeat = ((t - q.countdownStart) / (cdSpan / 3)) % 1;
    const numPop = easeOutBack(clamp(localBeat / 0.35));

    ctx.save();
    ctx.translate(cardX + cardW - 86, cardY + 86);
    ctx.scale(numPop, numPop);
    ctx.fillStyle = '#EF4444';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 60px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(numTxt, 0, 3);
    ctx.restore();
  }

  ctx.restore();

  // 4) Bottom Stick-Figure Quiz Host + Subtitle Card
  const hostEmotion = isRevealed
    ? 'happy'
    : isUrgent
      ? 'excited'
      : 'thinking';
  const hostPose = isRevealed
    ? 'celebrate'
    : q.index % 2 === 0
      ? 'explain'
      : 'point';

  drawChar(
    ctx,
    QUIZ_HOST_CFG,
    {
      x: 195,
      y: 1825,
      scale: 0.78,
      face: 0.38,
      emotion: hostEmotion,
      pose: hostPose,
      rimLight: true,
      rimColor: accent,
    },
    t
  );

  drawCaptionCard(ctx, phrase, accent);
}

function renderScorecardOutro(
  ctx: CanvasRenderingContext2D,
  t: number,
  phrase: PhraseCue
) {
  drawQuizBackdrop(ctx, t, '#FACC15');

  const pop = easeOutBack(clamp((t - 52.05) / 0.4));
  ctx.save();
  ctx.translate(540, 145);
  ctx.scale(pop, pop);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 72px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.lineWidth = 14;
  ctx.strokeStyle = PALETTE.INK;
  ctx.strokeText('YOUR SCORE?', 0, -28);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('YOUR SCORE?', 0, -28);

  ctx.font = '800 38px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
  ctx.fillStyle = '#E2E8F0';
  ctx.fillText('COMMENT 0–5 BELOW!', 0, 44);
  ctx.restore();

  // 5 Revealed Summary Cards in clean 2 + 3 grid
  const slots = [
    { q: MOVIE_QUIZ_QUESTIONS[0], x: 110, y: 265, w: 410, h: 315 },
    { q: MOVIE_QUIZ_QUESTIONS[1], x: 560, y: 265, w: 410, h: 315 },
    { q: MOVIE_QUIZ_QUESTIONS[2], x: 90, y: 625, w: 280, h: 315 },
    { q: MOVIE_QUIZ_QUESTIONS[3], x: 400, y: 625, w: 280, h: 315 },
    { q: MOVIE_QUIZ_QUESTIONS[4], x: 710, y: 625, w: 280, h: 315 },
  ];

  slots.forEach((slot, idx) => {
    const enter = easeOutBack(clamp((t - 52.08 - idx * 0.07) / 0.35));
    ctx.save();
    ctx.translate(slot.x + slot.w * 0.5, slot.y + slot.h * 0.5);
    ctx.scale(enter, enter);
    ctx.translate(-(slot.x + slot.w * 0.5), -(slot.y + slot.h * 0.5));

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 24);
    ctx.clip();

    const img = imageCache.get(slot.q.imageUrl);
    if (img && img.complete && img.naturalWidth > 0) {
      drawCoverImage(ctx, img, slot.x, slot.y, slot.w, slot.h, 1.03);
    } else {
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(slot.x, slot.y, slot.w, slot.h);
    }

    const grad = ctx.createLinearGradient(0, slot.y + slot.h - 115, 0, slot.y + slot.h);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, 'rgba(8,13,28,0.94)');
    ctx.fillStyle = grad;
    ctx.fillRect(slot.x, slot.y + slot.h - 115, slot.w, 115);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${slot.q.index}. ${slot.q.title}`, slot.x + slot.w * 0.5, slot.y + slot.h - 38);
    ctx.restore();

    ctx.strokeStyle = '#22C55E';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.w, slot.h, 24);
    ctx.stroke();

    ctx.restore();
  });

  drawPopLabel(
    ctx,
    'BE HONEST: 0–5!',
    540,
    1120,
    clamp((t - 52.35) / 0.35),
    '#FACC15'
  );

  drawChar(
    ctx,
    QUIZ_HOST_CFG,
    {
      x: 195,
      y: 1825,
      scale: 0.78,
      face: 0.35,
      emotion: 'happy',
      pose: 'celebrate',
      rimLight: true,
      rimColor: '#FACC15',
    },
    t
  );
  drawCaptionCard(ctx, phrase, '#FACC15');
}

export function renderMovieQuizFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
) {
  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);
  const clampedT = clamp(t, 0, duration);

  let active = phrases[phrases.length - 1];
  for (const p of phrases) {
    if (clampedT < p.end) {
      active = p;
      break;
    }
  }

  if (clampedT < 5.05) {
    renderHookIntro(ctx, clampedT, active);
  } else if (clampedT < 52.05) {
    let q = MOVIE_QUIZ_QUESTIONS[0];
    for (const item of MOVIE_QUIZ_QUESTIONS) {
      if (clampedT >= item.clueStart && clampedT < item.endTime) {
        q = item;
        break;
      }
      if (clampedT >= item.endTime) q = item;
    }
    renderQuestionRound(ctx, clampedT, q, active);
  } else {
    renderScorecardOutro(ctx, clampedT, active);
  }

  ctx.restore();
}
