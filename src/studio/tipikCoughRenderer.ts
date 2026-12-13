import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  TIPIK_ROOM_URLS,
  drawTipikSpriteChar,
  getTipikImage,
} from './tipikCastAssets';
import type { PhraseCue } from './types';

const INK = '#2E1E19';

function drawCoughPuffs(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: 1 | -1,
  phase: number,
  active: boolean
) {
  if (!active) return;
  const p = (phase * 2.8) % 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir, 1);
  ctx.lineCap = 'round';

  for (let i = 0; i < 3; i++) {
    const spread = (i - 1) * 0.34;
    const dist = lerp(18, 98, easeOutCubic(p));
    const px = Math.cos(spread) * dist;
    const py = Math.sin(spread) * dist;
    const alpha = clamp(1 - p * 1.15) * 0.9;

    ctx.strokeStyle = `rgba(46, 30, 25, ${alpha})`;
    ctx.fillStyle = `rgba(255, 250, 238, ${alpha})`;
    ctx.lineWidth = 3.6;

    ctx.beginPath();
    ctx.arc(px, py, lerp(8, 17, p), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(px * 0.45, py * 0.45);
    ctx.lineTo(px * 0.72, py * 0.72);
    ctx.stroke();
  }
  ctx.restore();
}

function drawShockMarks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  intensity: number,
  t: number
) {
  if (intensity <= 0.05) return;
  const pop = easeOutBack(clamp(intensity));
  const jitter = Math.sin(t * 28) * 3;
  ctx.save();
  ctx.translate(x + jitter, y);
  ctx.scale(pop, pop);
  ctx.strokeStyle = INK;
  ctx.fillStyle = '#FACC15';
  ctx.lineWidth = 5;

  [-18, 18].forEach((bx, idx) => {
    const rot = idx === 0 ? -0.18 : 0.16;
    ctx.save();
    ctx.translate(bx, 0);
    ctx.rotate(rot);
    ctx.beginPath();
    ctx.roundRect(-7, -38, 14, 34, 6);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 10, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });
  ctx.restore();
}

function drawSparkleBurst(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
  if (u <= 0 || u >= 0.65) return;
  const p = u / 0.65;
  const alpha = clamp(1 - p);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.35;
    const dist = lerp(35, 185, easeOutCubic(p));
    const sx = x + Math.cos(a) * dist;
    const sy = y + Math.sin(a) * dist - p * 34;
    const r = lerp(17, 5, p);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(p * 3 + i);
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.35, -r * 0.35);
    ctx.lineTo(r, 0);
    ctx.lineTo(r * 0.35, r * 0.35);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.35, r * 0.35);
    ctx.lineTo(-r, 0);
    ctx.lineTo(-r * 0.35, -r * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function drawMagicPoof(ctx: CanvasRenderingContext2D, x: number, y: number, u: number) {
  if (u <= 0 || u >= 0.45) return;
  const p = u / 0.45;
  ctx.save();
  ctx.globalAlpha = clamp(1 - p);
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + p * 0.4;
    const dist = lerp(24, 170, easeOutCubic(p));
    const r = lerp(48, 12, p);
    ctx.beginPath();
    ctx.arc(Math.cos(a) * dist, Math.sin(a) * dist, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawLivingRoomBackdrop(ctx: CanvasRenderingContext2D, rageAura: number, t: number) {
  const roomImg = getTipikImage(TIPIK_ROOM_URLS.living);
  if (roomImg) {
    ctx.drawImage(roomImg, 0, 0, REF_W, REF_H);
  } else {
    ctx.fillStyle = '#EAD4A2';
    ctx.fillRect(0, 0, REF_W, REF_H);
  }

  if (rageAura > 0.04) {
    const g = ctx.createRadialGradient(540, 960, 120, 540, 960, 960);
    g.addColorStop(0, `rgba(220, 38, 38, ${0.18 * clamp(rageAura)})`);
    g.addColorStop(1, `rgba(75, 14, 14, ${0.42 * clamp(rageAura)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, REF_W, REF_H);

    ctx.save();
    ctx.globalAlpha = 0.24 * clamp(rageAura);
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 6;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.sin(t * 9) * 0.05;
      ctx.beginPath();
      ctx.moveTo(540 + Math.cos(a) * 320, 900 + Math.sin(a) * 320);
      ctx.lineTo(540 + Math.cos(a) * 950, 900 + Math.sin(a) * 950);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function renderTipikCoughFrame(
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

  // Dynamic virtual camera (always clamped inside [0..REF_W, 0..REF_H])
  let camZoom = 1.03;
  let camX = REF_W / 2;
  let camY = REF_H / 2;
  let shakeX = 0;
  let shakeY = 0;
  let rageAura = 0;

  if (sid === 1) {
    // Medium shot pushing gently onto Boy right as he coughs
    camZoom = lerp(1.03, 1.16, easeInOutCubic(u));
    camX = lerp(540, 470, easeInOutCubic(u));
    camY = lerp(990, 1005, easeInOutCubic(u));
    if (u > 0.56 && u < 0.92) {
      shakeX = Math.sin(ct * 52) * 5;
      shakeY = Math.cos(ct * 46) * 4;
    }
  } else if (sid === 2) {
    // Snap shock close-up on Mom ("Öksürdün mü sen?!")
    const zEase = easeOutCubic(clamp(u * 2.5));
    camZoom = lerp(1.26, 1.42, zEase);
    camX = lerp(600, 665, zEase);
    camY = 935;
    shakeX = Math.sin(ct * 38) * (1 - clamp(u * 1.4)) * 7;
  } else if (sid === 3) {
    // Quick counter-pan & close-up toward panicked Boy defending himself
    const pan = easeOutCubic(clamp(u * 2.2));
    camZoom = lerp(1.2, 1.32, pan);
    camX = lerp(490, 420, pan);
    camY = 965;
  } else if (sid === 4) {
    if (u < 0.27) {
      // "Sus!" — tight furious beat on Mom
      rageAura = lerp(0.3, 0.8, u / 0.27);
      camZoom = lerp(1.16, 1.26, u / 0.27);
      camX = 620;
      camY = 945;
      shakeX = Math.sin(ct * 48) * 6;
    } else {
      // "Kesin terliksiz gezdin!" — POOF + CLOSE-UP ON WRAPPED BOY!
      const closeU = easeOutCubic(clamp((u - 0.27) * 2.5));
      camZoom = lerp(1.24, 1.54, closeU);
      camX = lerp(455, 380, closeU);
      camY = lerp(975, 920, closeU);
      if (u < 0.42) {
        const imp = 1 - (u - 0.27) / 0.15;
        shakeX = Math.sin(ct * 60) * 10 * imp;
        shakeY = Math.cos(ct * 54) * 8 * imp;
      }
    }
  } else if (sid === 5) {
    // Pull back to reveal Sister walking in, then tighten slightly as she coughs
    camZoom = lerp(1.06, 1.2, easeInOutCubic(u));
    camX = lerp(555, 520, easeInOutCubic(u));
    camY = 985;
    if (u > 0.68 && u < 0.93) {
      shakeX = Math.sin(ct * 50) * 5;
      shakeY = Math.cos(ct * 44) * 4;
    }
  } else if (sid === 6) {
    // POOF + CLOSE-UP ON BOTH BUNDLED KIDS SIDE-BY-SIDE!
    const zEase = easeOutCubic(clamp(u * 2.1));
    camZoom = lerp(1.22, 1.38, zEase);
    camX = 540;
    camY = lerp(970, 930, zEase);
    if (u < 0.16) {
      const imp = 1 - u / 0.16;
      shakeX = Math.sin(ct * 58) * 9 * imp;
      shakeY = Math.cos(ct * 52) * 7 * imp;
    }
  } else {
    // Final CTA reveal: smooth pull-back showing proud Mom behind both bundled kids
    const pull = easeOutCubic(clamp(u * 1.45));
    camZoom = lerp(1.28, 1.03, pull);
    camX = 540;
    camY = lerp(955, 985, pull);
  }

  const safeHalfW = REF_W / (2 * camZoom);
  const safeHalfH = REF_H / (2 * camZoom);
  const clampedCamX = clamp(camX, safeHalfW, REF_W - safeHalfW);
  const clampedCamY = clamp(camY, safeHalfH, REF_H - safeHalfH);

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  ctx.beginPath();
  ctx.rect(0, 0, REF_W, REF_H);
  ctx.clip();
  ctx.translate(REF_W / 2 + shakeX, REF_H / 2 + shakeY);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-clampedCamX, -clampedCamY);

  drawLivingRoomBackdrop(ctx, rageAura, ct);

  const floorY = 1365;

  if (sid === 1) {
    // Shot 1: Boy steps in, speaks, then coughs with comic air puffs; Mom freezes with tea tray!
    const walkU = clamp(u / 0.25);
    const sonX = lerp(280, 355, easeOutCubic(walkU));
    const isCoughing = u > 0.56 && u < 0.92;
    const coughHeave = isCoughing ? Math.sin(ct * 42) * 6 : 0;
    const momReact = u > 0.65;

    drawTipikSpriteChar(
      ctx,
      isCoughing || u >= 0.92 ? 'boy_shocked' : 'boy_normal',
      sonX + coughHeave,
      floorY,
      710,
      {
        walking: walkU < 0.95,
        talking: u > 0.08 && u < 0.54,
        coughHandCover: isCoughing || u >= 0.92,
        lean: isCoughing ? 0.06 + Math.sin(ct * 36) * 0.03 : 0,
      },
      ct
    );
    drawCoughPuffs(ctx, sonX + 52, floorY - 510, 1, ct, isCoughing);

    drawTipikSpriteChar(
      ctx,
      'mom_normal',
      745,
      floorY,
      740,
      {
        facing: -1,
        teaTray: true,
        teaTrayTilt: momReact ? Math.sin(ct * 32) * 0.06 : 0,
        lean: momReact ? -0.04 : 0,
      },
      ct
    );
    drawShockMarks(ctx, 745, floorY - 785, momReact ? clamp((u - 0.65) * 4) : 0, ct);
  } else if (sid === 2) {
    // Shot 2: Close-up on shocked/angry Mom with trembling tea tray: "Öksürdün mü sen?!"
    drawTipikSpriteChar(
      ctx,
      'boy_shocked',
      275,
      floorY,
      690,
      { coughHandCover: true },
      ct
    );
    drawTipikSpriteChar(
      ctx,
      'mom_angry',
      695,
      floorY,
      790,
      {
        facing: -1,
        talking: u > 0.14 && u < 0.82,
        teaTray: true,
        teaTrayTilt: Math.sin(ct * 28) * 0.07,
        lean: -0.05 + Math.sin(ct * 14) * 0.02,
      },
      ct
    );
    drawShockMarks(ctx, 690, floorY - 835, clamp(u * 3), ct);
  } else if (sid === 3) {
    // Shot 3: Panicking Boy raises both hands defensively ("Anne, sadece boğazım gıcıklandı!")
    const bounceY = Math.abs(Math.sin(ct * 9.5)) * 10;
    drawTipikSpriteChar(
      ctx,
      'boy_shocked',
      355,
      floorY - bounceY,
      745,
      {
        talking: u > 0.1 && u < 0.88,
        lean: Math.sin(ct * 11) * 0.04,
      },
      ct
    );
    const momX = lerp(810, 735, easeOutCubic(u));
    drawTipikSpriteChar(
      ctx,
      'mom_angry',
      momX,
      floorY,
      755,
      {
        facing: -1,
        walking: u < 0.65,
        lean: -0.04,
      },
      ct
    );
  } else if (sid === 4) {
    if (u < 0.27) {
      // "Sus!" — Mom points furiously
      drawTipikSpriteChar(
        ctx,
        'boy_shocked',
        345,
        floorY,
        720,
        { lean: -0.06 },
        ct
      );
      drawTipikSpriteChar(
        ctx,
        'mom_angry',
        720,
        floorY,
        790,
        {
          facing: -1,
          talking: true,
          lean: -0.07,
        },
        ct
      );
    } else {
      // "Kesin terliksiz gezdin!" — POOF + CLOSE-UP on Boy bundled in winter beanie/scarf/blanket!
      const popRelU = clamp((u - 0.27) / 0.73);
      drawTipikSpriteChar(
        ctx,
        'boy_normal',
        360,
        floorY + 12,
        755,
        {
          popU: clamp(popRelU * 3.2),
          shiver: true,
          deadpan: true,
          winterRole: 'son',
        },
        ct
      );
      drawMagicPoof(ctx, 360, floorY - 380, popRelU);
      drawSparkleBurst(ctx, 360, floorY - 520, popRelU);

      drawTipikSpriteChar(
        ctx,
        'mom_angry',
        745,
        floorY,
        760,
        {
          facing: -1,
          talking: u > 0.38 && u < 0.9,
          lean: -0.04 + Math.sin(ct * 16) * 0.02,
        },
        ct
      );
    }
  } else if (sid === 5) {
    // Shot 5: Wrapped Boy watches in deadpan; Sister walks briskly in & coughs!
    const sisWalkU = clamp(u / 0.42);
    const sisX = lerp(980, 705, easeOutCubic(sisWalkU));
    const sisCoughing = u > 0.66 && u < 0.94;
    const sisShake = sisCoughing ? Math.sin(ct * 44) * 5 : 0;

    drawTipikSpriteChar(
      ctx,
      'boy_normal',
      295,
      floorY + 8,
      705,
      {
        shiver: true,
        deadpan: true,
        winterRole: 'son',
      },
      ct
    );

    drawTipikSpriteChar(
      ctx,
      sisCoughing || u >= 0.94 ? 'sister_shocked' : 'sister_normal',
      sisX + sisShake,
      floorY + 6,
      725,
      {
        facing: -1,
        walking: sisWalkU < 0.95,
        talking: u > 0.1 && u < 0.64,
        coughHandCover: sisCoughing || u >= 0.94,
        lean: sisCoughing ? -0.05 : 0,
      },
      ct
    );
    drawCoughPuffs(ctx, sisX - 48, floorY - 525, -1, ct, sisCoughing);
    drawShockMarks(ctx, 295, floorY - 775, sisCoughing ? clamp((u - 0.66) * 5) : 0, ct);
  } else if (sid === 6) {
    // Shot 6: CLOSE-UP ON BOTH WRAPPED IN WINTER BLANKETS + BEANIES + SCARVES + MUGS!
    drawTipikSpriteChar(
      ctx,
      'boy_normal',
      355,
      floorY + 14,
      740,
      {
        talking: u > 0.08 && u < 0.9,
        shiver: true,
        deadpan: true,
        winterRole: 'son',
      },
      ct
    );
    drawTipikSpriteChar(
      ctx,
      'sister_normal',
      725,
      floorY + 14,
      740,
      {
        popU: clamp(u * 3.0),
        shiver: true,
        deadpan: true,
        winterRole: 'sister',
      },
      ct
    );
    drawMagicPoof(ctx, 725, floorY - 380, u);
    drawSparkleBurst(ctx, 725, floorY - 520, u);
  } else {
    // Shot 7: Final CTA reveal — proud Mom pops up behind both bundled kids with tea tray & halo!
    const momPopY = lerp(1310, 1215, easeOutBack(clamp(u * 2.4)));
    drawTipikSpriteChar(
      ctx,
      'mom_normal',
      540,
      momPopY,
      685,
      {
        teaTray: true,
        halo: 0.85,
      },
      ct
    );
    drawSparkleBurst(ctx, 540, momPopY - 620, clamp(u * 1.1));

    drawTipikSpriteChar(
      ctx,
      'boy_normal',
      335,
      floorY + 16,
      730,
      {
        talking: u > 0.1 && u < 0.82,
        shiver: true,
        deadpan: true,
        winterRole: 'son',
      },
      ct
    );
    drawTipikSpriteChar(
      ctx,
      'sister_normal',
      745,
      floorY + 16,
      730,
      {
        shiver: true,
        deadpan: true,
        winterRole: 'sister',
      },
      ct
    );
  }

  ctx.restore();
}
