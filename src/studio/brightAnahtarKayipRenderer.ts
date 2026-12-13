import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  drawBrightToonChar,
  drawToonHomeLivingRoomBg,
  drawToonPillBadge,
  drawToonSpeechBubble,
  type BrightToonCharOpts,
} from './brightToonCharRenderer';
import type { PhraseCue } from './types';

const INK = '#231A16';

function applySceneCamera(
  ctx: CanvasRenderingContext2D,
  zoom: number,
  panX = 0,
  panY = 0,
  pivotY = 980
) {
  ctx.translate(REF_W / 2 + panX, pivotY + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2, -pivotY);
}

function drawTopCounterBoard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  title: string,
  subLabel: string,
  accent: string,
  popU = 1
) {
  const sc = easeOutBack(clamp(popU / 0.16));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  ctx.fillStyle = 'rgba(35, 26, 22, 0.16)';
  ctx.beginPath();
  ctx.roundRect(-410 + 7, -64 + 8, 820, 128, 22);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-410, -64, 820, 128, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(-396, -50, 26, 100, 10);
  ctx.fill();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = INK;
  ctx.font = '900 37px "Trebuchet MS", sans-serif';
  ctx.fillText(title, 8, -16);

  ctx.fillStyle = accent;
  ctx.font = '900 28px "Trebuchet MS", sans-serif';
  ctx.fillText(subLabel, 8, 28);

  ctx.restore();
}

/**
 * Draws the golden house key + tiny red keyring dangling right on Mert's blue hoodie collar.
 * Present from 00:00 frame 1 as the genuine rewatch Easter egg!
 */
function drawCollarKeyOnMert(
  ctx: CanvasRenderingContext2D,
  charX: number,
  charY: number,
  scale: number,
  facing: 1 | -1,
  ct: number,
  spotlightMode = false
) {
  const keyX = charX + facing * 13 * scale;
  const keyY = charY - 168 * scale;
  const sway = Math.sin(ct * 5.2) * 0.12 + (spotlightMode ? Math.sin(ct * 12) * 0.08 : 0);

  ctx.save();
  ctx.translate(keyX, keyY);
  ctx.scale(scale * (spotlightMode ? 1.55 : 1.0), scale * (spotlightMode ? 1.55 : 1.0));
  ctx.rotate(sway + (facing === -1 ? 0.16 : -0.16));

  // Tiny red keyring tab clipped onto collar
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
  ctx.fill();

  // Golden house key hanging straight down on his hoodie chest
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(0, 12, 8.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(0, 12, 3, 0, Math.PI * 2);
  ctx.fill();

  // Key blade + teeth
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.roundRect(-2.6, 19, 5.2, 20, 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.rect(2.4, 28, 6, 4);
  ctx.rect(2.4, 34, 5, 4);
  ctx.fill();
  ctx.stroke();

  // Subtle metallic shine dot
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(-2.5, 9.5, 2, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  if (spotlightMode) {
    // Glowing red highlight ring + arrow pointing right at the key on his collar!
    const pulse = 1 + 0.08 * Math.sin(ct * 14);
    ctx.save();
    ctx.translate(keyX, keyY + 26 * scale);
    ctx.scale(pulse, pulse);
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, 64, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

function drawMertWithCollarKey(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: BrightToonCharOpts,
  ct: number,
  spotlightKey = false
) {
  drawBrightToonChar(ctx, x, y, 'mert', opts, ct);
  const sc = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  drawCollarKeyOnMert(ctx, x, y, sc, facing, ct, spotlightKey);
}

function drawCartoonWashingMachineBg(ctx: CanvasRenderingContext2D, w: number, h: number, ct: number) {
  // Warm tiled bathroom/laundry room
  ctx.fillStyle = '#DBEAFE';
  ctx.fillRect(0, 0, w, 1480);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
  ctx.lineWidth = 2;
  for (let gx = 0; gx < w; gx += 120) {
    ctx.beginPath();
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, 1480);
    ctx.stroke();
  }
  for (let gy = 0; gy < 1480; gy += 120) {
    ctx.beginPath();
    ctx.moveTo(0, gy);
    ctx.lineTo(w, gy);
    ctx.stroke();
  }

  // Floor
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(0, 1480, w, h - 1480);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 1480);
  ctx.lineTo(w, 1480);
  ctx.stroke();

  // Giant front-loading washing machine on right
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.roundRect(530, 880, 440, 600, 26);
  ctx.fill();
  ctx.stroke();

  // Control panel top
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(548, 902, 404, 88);
  ctx.strokeRect(548, 902, 404, 88);
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(600, 946, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(790, 926, 128, 40);
  ctx.strokeRect(790, 926, 128, 40);

  // Open round glass door / drum
  ctx.fillStyle = '#475569';
  ctx.beginPath();
  ctx.arc(750, 1210, 148, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.arc(750, 1210, 114, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Spinning colorful clothes inside drum
  ctx.save();
  ctx.translate(750, 1210);
  ctx.rotate(ct * 2.5);
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.ellipse(-38, -22, 34, 22, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#F87171';
  ctx.beginPath();
  ctx.ellipse(34, 28, 36, 20, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCartoonStreetBg(ctx: CanvasRenderingContext2D, w: number, h: number) {
  // Sunny blue sky + fluffy clouds
  ctx.fillStyle = '#7DD3FC';
  ctx.fillRect(0, 0, w, 1260);
  ctx.fillStyle = '#FFFFFF';
  [
    [180, 310, 90],
    [820, 380, 110],
  ].forEach(([cx, cy, r]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.55, 0, Math.PI * 2);
    ctx.arc(cx - r * 0.45, cy + 12, r * 0.4, 0, Math.PI * 2);
    ctx.arc(cx + r * 0.48, cy + 12, r * 0.42, 0, Math.PI * 2);
    ctx.fill();
  });

  // Pastel apartment buildings
  const bldgs = [
    { x: 30, y: 520, w: 300, h: 740, col: '#FDE68A' },
    { x: 345, y: 430, w: 360, h: 830, col: '#FCA5A5' },
    { x: 720, y: 560, w: 330, h: 700, col: '#A7F3D0' },
  ];
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  bldgs.forEach((b) => {
    ctx.fillStyle = b.col;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    ctx.strokeRect(b.x, b.y, b.w, b.h);
    for (let wy = b.y + 50; wy < 1180; wy += 120) {
      for (let wx = b.x + 36; wx < b.x + b.w - 60; wx += 95) {
        ctx.fillStyle = '#E0F2FE';
        ctx.fillRect(wx, wy, 56, 72);
        ctx.strokeRect(wx, wy, 56, 72);
      }
    }
  });

  // Sidewalk + Asphalt street
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 1260, w, 240);
  ctx.strokeRect(0, 1260, w, 240);

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 1500, w, h - 1500);
  ctx.strokeRect(0, 1500, w, h - 1500);

  // Dashed road line
  ctx.fillStyle = '#FACC15';
  for (let rx = 40; rx < w; rx += 180) {
    ctx.fillRect(rx, 1650, 96, 20);
  }
}

function drawSatelliteRadarCard(ctx: CanvasRenderingContext2D, cx: number, cy: number, u: number) {
  const sc = easeOutBack(clamp(u / 0.25));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.beginPath();
  ctx.roundRect(-390 + 10, -200 + 12, 780, 400, 24);
  ctx.fill();

  // Dark radar map box
  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-390, -200, 780, 400, 24);
  ctx.fill();
  ctx.stroke();

  // Grid streets
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 3;
  for (let gx = -320; gx <= 320; gx += 80) {
    ctx.beginPath();
    ctx.moveTo(gx, -170);
    ctx.lineTo(gx, 170);
    ctx.stroke();
  }
  for (let gy = -140; gy <= 140; gy += 70) {
    ctx.beginPath();
    ctx.moveTo(-360, gy);
    ctx.lineTo(360, gy);
    ctx.stroke();
  }

  // Green radar scan sweep
  const scanX = lerp(-340, 340, (u * 2.2) % 1);
  ctx.strokeStyle = '#22C55E';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(scanX, -170);
  ctx.lineTo(scanX, 170);
  ctx.stroke();

  // Target reticle
  ctx.strokeStyle = '#EF4444';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(0, 0, 90, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#F8FAFC';
  ctx.font = '900 30px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('🛰️ UYDU HARİTASI TARAMASI', 0, -145);

  ctx.fillStyle = '#EF4444';
  ctx.font = '900 38px "Trebuchet MS", sans-serif';
  ctx.fillText('SONUÇ: 0 ANAHTAR ❌', 0, 148);

  ctx.restore();
}

function drawCartoonMarsBg(ctx: CanvasRenderingContext2D, w: number, h: number, u: number) {
  // Deep cartoon space sky + stars + tiny Earth in top-left!
  ctx.fillStyle = '#1E1B4B';
  ctx.fillRect(0, 0, w, 1300);

  ctx.fillStyle = '#FEF9C3';
  [
    [130, 320],
    [290, 410],
    [480, 290],
    [660, 370],
    [890, 310],
    [970, 520],
    [180, 620],
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Tiny blue Earth in distance
  ctx.fillStyle = '#38BDF8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(170, 450, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.ellipse(158, 442, 22, 14, 0.3, 0, Math.PI * 2);
  ctx.fill();

  // Reddish-orange Mars horizon & craters
  ctx.fillStyle = '#EA580C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(0, 1280);
  ctx.quadraticCurveTo(w / 2, 1180, w, 1280);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Mars craters
  ctx.fillStyle = '#C2410C';
  [
    [230, 1480, 75, 22],
    [820, 1550, 95, 26],
  ].forEach(([cx, cy, rx, ry]) => {
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Cartoon red-and-white rocket landed on right
  const rocketY = lerp(420, 1190, easeOutCubic(clamp(u / 0.35)));
  ctx.save();
  ctx.translate(820, rocketY);
  ctx.rotate(-0.08);
  // Rocket flame if descending
  if (u < 0.35) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-26, 95);
    ctx.lineTo(0, 195 + Math.sin(u * 90) * 18);
    ctx.lineTo(26, 95);
    ctx.closePath();
    ctx.fill();
  }
  // Fins
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-42, 40);
  ctx.lineTo(-82, 105);
  ctx.lineTo(-34, 95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(42, 40);
  ctx.lineTo(82, 105);
  ctx.lineTo(34, 95);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Rocket body
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 118, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Nose cone
  ctx.fillStyle = '#DC2626';
  ctx.beginPath();
  ctx.moveTo(-42, -55);
  ctx.quadraticCurveTo(0, -145, 42, -55);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Porthole window
  ctx.fillStyle = '#7DD3FC';
  ctx.beginPath();
  ctx.arc(0, -8, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderBrightAnahtarKayipFrame(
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

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  if (sid === 1) {
    // HOOK [0.00 - 5.61]: 47 yer aradım yok! + "Ben gelip bulursam..." + key ALREADY on Mert's collar at 00:00!
    const shake = u > 0.68 ? Math.sin(lt * 44) * 9 : 0;
    const camZoom =
      u < 0.34
        ? lerp(1.04, 1.12, easeOutCubic(u / 0.34))
        : u < 0.68
          ? lerp(1.12, 1.05, easeOutCubic((u - 0.34) / 0.34))
          : lerp(1.05, 1.14, easeOutCubic((u - 0.68) / 0.32));
    const camPanX = u < 0.34 ? -30 : u < 0.68 ? 32 : 0;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX + shake, 0, 1140);
    drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

    if (u >= 0.34) {
      drawBrightToonChar(
        ctx,
        255,
        1475,
        'anne',
        {
          scale: 1.24,
          facing: 1,
          lookX: 0.7,
          emo: u > 0.68 ? 'angry' : 'scheming',
          armPose: u > 0.68 ? 'slipper_raise' : 'hands_hips',
          talking: false,
        },
        ct
      );
    }

    drawMertWithCollarKey(
      ctx,
      u < 0.34 ? REF_W / 2 : 695,
      1475,
      {
        scale: 1.32,
        facing: u < 0.34 ? 1 : -1,
        lookX: u < 0.34 ? 0.15 : -0.65,
        emo: u > 0.68 ? 'shocked' : 'angry',
        armPose: u > 0.68 ? 'hands_up' : 'hands_cheeks',
        sweat: true,
        talking: lt > 0.06 && lt < 5.22,
      },
      ct,
      false
    );
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      134,
      u < 0.4 ? 'KAYIP: EV ANAHTARI 🔑❌' : u < 0.72 ? 'ANNEM: "BEN GELİP BULURSAM..." 👀' : 'FİZİK KURALLARI BOZULDU! ⚡',
      u < 0.4 ? '#DC2626' : '#D97706'
    );
    drawTopCounterBoard(
      ctx,
      REF_W / 2,
      292,
      `ARANAN YER: ${clamp(Math.ceil(u * 47), 12, 47)}  ·  BULUNAN: 0 ❌`,
      u < 0.5 ? 'Evin altı üstüne getirildi...' : 'Şimdi annem devreye giriyor!',
      '#DC2626',
      u < 0.2 ? u / 0.2 : 1
    );
    drawToonSpeechBubble(
      ctx,
      u < 0.34 ? REF_W / 2 : 655,
      895,
      u < 0.45 ? 'Tam 47 yer aradım, anahtar YOK!' : 'Annem "Ben gelip bulursam" dedi!',
      u < 0.34 ? REF_W / 2 : 695,
      u < 0.34 ? 'center' : 'right'
    );
  } else if (sid === 2) {
    // [5.61 - 10.67] Sofa cushions flying -> Washing machine drum search -> "YOK!"
    if (u < 0.38) {
      const shake = Math.sin(lt * 34) * 7;
      ctx.save();
      applySceneCamera(ctx, lerp(1.02, 1.12, easeOutCubic(u / 0.38)), shake, 0, 1180);
      drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

      // Flying colorful cushions tossed in the air!
      const toss = Math.sin((u / 0.38) * Math.PI);
      [
        { x: 240, y: 1030 - toss * 260, rot: u * 7, col: '#F59E0B' },
        { x: 820, y: 1000 - toss * 290, rot: -u * 8, col: '#DC2626' },
      ].forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.col;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(-48, -48, 96, 96, 16);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });

      drawMertWithCollarKey(
        ctx,
        540,
        1475,
        {
          scale: 1.32,
          facing: 1,
          lookX: 0.4,
          emo: 'angry',
          armPose: 'hands_up',
          sweat: true,
          talking: lt > 0.38 && lt < 4.65,
        },
        ct
      );
      ctx.restore();
    } else {
      const camZoom = lerp(1.04, 1.15, easeOutCubic((u - 0.38) / 0.62));
      ctx.save();
      applySceneCamera(ctx, camZoom, -30, 0, 1220);
      drawCartoonWashingMachineBg(ctx, REF_W, REF_H, ct);
      drawMertWithCollarKey(
        ctx,
        355,
        1475,
        {
          scale: 1.3,
          facing: 1,
          lookX: 0.85,
          emo: u > 0.78 ? 'shocked' : 'thinking',
          armPose: u > 0.78 ? 'hands_cheeks' : 'point',
          sweat: true,
          talking: lt > 0.38 && lt < 4.65,
        },
        ct
      );
      ctx.restore();
    }

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      136,
      u < 0.38 ? 'KOLTUKLAR SÖKÜLDÜ! 🛋️💨' : 'ÇAMAŞIR MAKİNESİ BİLE ARANDI! 🫧',
      '#2563EB'
    );
    drawTopCounterBoard(
      ctx,
      REF_W / 2,
      292,
      `ARANAN YER: ${clamp(Math.floor(lerp(12, 27, u)), 12, 27)}  ·  SONUÇ: YOK ❌`,
      u < 0.38 ? 'Yastıklar havada uçuşuyor...' : 'Tamburun içi bile bomboş!',
      '#DC2626'
    );
    drawToonSpeechBubble(
      ctx,
      380,
      890,
      u < 0.4 ? 'Koltuğu söktüm, yastıkları attım!' : 'Çamaşır makinesinde bile YOK!',
      360,
      'left'
    );
  } else if (sid === 3) {
    // [10.67 - 14.88] Street search -> Google Satellite map scan
    const camZoom = u < 0.45 ? lerp(1.02, 1.1, easeOutCubic(u / 0.45)) : lerp(1.05, 1.12, easeOutCubic((u - 0.45) / 0.55));
    ctx.save();
    applySceneCamera(ctx, camZoom, u < 0.45 ? 30 : -20, 0, 1180);
    drawCartoonStreetBg(ctx, REF_W, REF_H);

    drawMertWithCollarKey(
      ctx,
      u < 0.45 ? 420 : 310,
      1495,
      {
        scale: 1.28,
        facing: 1,
        lookX: 0.65,
        emo: u > 0.6 ? 'shocked' : 'thinking',
        armPose: u > 0.5 ? 'hands_up' : 'think_chin',
        sweat: true,
        walking: u < 0.42,
        talking: lt > 0.42 && lt < 4.05,
      },
      ct
    );

    if (u >= 0.42) {
      drawSatelliteRadarCard(ctx, REF_W / 2, 565, (u - 0.42) / 0.58);
    }
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      136,
      u < 0.42 ? 'SOKAĞA BİLE İNDİ! 🏃💨' : 'UYDU HARİTASI DEVREDE! 🛰️',
      '#1D9A8E'
    );
    if (u < 0.42) {
      drawTopCounterBoard(
        ctx,
        REF_W / 2,
        292,
        'ARANAN YER: 34 · SOKAK TARAMASI',
        'Kaldırım taşlarının altı bile arandı!',
        '#1D9A8E'
      );
    }
    drawToonSpeechBubble(
      ctx,
      465,
      910,
      u < 0.45 ? 'Yetmedi, sokağa çıktım!' : 'Uydu haritasında bile YOK!',
      360,
      'left'
    );
  } else if (sid === 4) {
    // [14.88 - 19.05] MARS ROCKET ESCALATION!
    const shake = u < 0.3 ? Math.sin(lt * 50) * 10 * (1 - u / 0.3) : 0;
    const camZoom = lerp(1.0, 1.12, easeOutCubic(u));
    ctx.save();
    applySceneCamera(ctx, camZoom, shake, 0, 1180);
    drawCartoonMarsBg(ctx, REF_W, REF_H, u);

    drawMertWithCollarKey(
      ctx,
      365,
      1475,
      {
        scale: 1.32,
        facing: 1,
        lookX: 0.55,
        emo: 'shocked',
        armPose: u > 0.5 ? 'hands_cheeks' : 'hands_up',
        sweat: true,
        talking: lt > 0.16 && lt < 3.78,
      },
      ct
    );

    // Translucent cute cartoon astronaut glass bubble around Mert's head (doesn't hide collar key!)
    ctx.save();
    ctx.strokeStyle = '#38BDF8';
    ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(365, 1126, 118, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, 'MARS’A ROKET ATILDI! 🚀🪐', '#7C3AED');
    drawTopCounterBoard(
      ctx,
      REF_W / 2,
      292,
      'ARANAN YER: 47 / 47  ·  MARS BİLE YOK! ❌',
      'Dünya dışı gezegen taraması başarısız!',
      '#7C3AED'
    );
    drawToonSpeechBubble(ctx, 415, 895, 'Koca gezegende bile YOK!', 375, 'left');
  } else if (sid === 5) {
    // [19.05 - 22.84] Anne Girişi ("Çekil şurdan! Ben gelip bulursam...")
    const camZoom =
      u < 0.42
        ? lerp(1.03, 1.11, easeOutCubic(u / 0.42))
        : lerp(1.11, 1.18, easeOutCubic((u - 0.42) / 0.58));
    const camPanX = u > 0.42 ? lerp(0, 48, easeOutCubic((u - 0.42) / 0.58)) : 0;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, 0, 1160);
    drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

    drawBrightToonChar(
      ctx,
      365,
      1475,
      'anne',
      {
        scale: 1.34,
        facing: 1,
        lookX: 0.65,
        emo: 'angry',
        armPose: u > 0.4 ? 'slipper_raise' : 'point',
        talking: (lt > 0.41 && lt < 1.17) || (lt > 1.55 && lt < 3.57),
      },
      ct
    );
    drawMertWithCollarKey(
      ctx,
      780,
      1475,
      {
        scale: 1.2,
        facing: -1,
        lookX: -0.7,
        emo: 'shocked',
        armPose: 'hands_cheeks',
        sweat: true,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, '⚠️ ANNE SAHNEYE GİRDİ! 🩴', '#DC2626');
    drawTopCounterBoard(
      ctx,
      REF_W / 2,
      292,
      '"BEN GELİP BULURSAM..."',
      'Türk annesi tehdit seviyesi: %100 🔥',
      '#DC2626'
    );
    drawToonSpeechBubble(
      ctx,
      430,
      890,
      u < 0.35 ? 'Çekil şurdan!' : 'Ne olacağını biliyorsun değil mi?!',
      370,
      'left'
    );
  } else if (sid === 6) {
    // [22.84 - 25.53] Mert desperate defense close-up (key STILL hanging right under his chin!)
    const shake = Math.sin(lt * 32) * 5;
    const snapZoom = lerp(1.08, 1.24, easeOutCubic(u));
    ctx.save();
    applySceneCamera(ctx, snapZoom, shake, 0, 1160);
    drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

    drawMertWithCollarKey(
      ctx,
      REF_W / 2,
      1495,
      {
        scale: 1.44,
        facing: 1,
        lookX: -0.35,
        emo: 'shocked',
        armPose: 'hands_up',
        sweat: true,
        talking: lt > 0.22 && lt < 2.44,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, 'MERT YEMİN EDİYOR! 😰', '#D97706');
    drawToonSpeechBubble(ctx, REF_W / 2, 760, 'Vallahi baktım, HİÇBİR ŞEY YOK!', REF_W / 2, 'center');
  } else {
    // [25.53 - 33.25] ÇİFT TERS KÖŞE + 00:00 DÖNGÜ + TERLİK FİNALİ!
    const isReveal = u >= 0.24 && u < 0.76;
    const isSlam = u >= 0.78;
    const slamShake = isSlam ? Math.sin(lt * 58) * 14 * clamp(1 - (u - 0.78) / 0.18) : 0;

    let camZoom = 1.04;
    let camPanX = 0;
    let camPanY = 0;
    if (u < 0.24) {
      camZoom = lerp(1.02, 1.09, easeOutCubic(u / 0.24));
    } else if (u < 0.62) {
      const b = easeOutCubic((u - 0.24) / 0.25);
      camZoom = lerp(1.09, 1.32, b);
      camPanX = lerp(0, -145, b);
      camPanY = lerp(0, -85, b);
    } else {
      const b = easeOutCubic((u - 0.62) / 0.2);
      camZoom = lerp(1.32, 1.08, b);
      camPanX = lerp(-145, 0, b);
      camPanY = lerp(-85, 0, b);
    }

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX + slamShake, camPanY, 1200);
    drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

    drawBrightToonChar(
      ctx,
      320,
      1475,
      'anne',
      {
        scale: 1.3,
        facing: 1,
        lookX: 0.7,
        emo: isSlam ? 'angry' : 'scheming',
        armPose: u > 0.68 ? 'slipper_raise' : 'point',
        talking:
          (lt > 0.25 && lt < 1.43) ||
          (lt > 1.83 && lt < 3.89) ||
          (lt > 4.27 && lt < 5.53) ||
          (lt > 6.17 && lt < 7.05),
      },
      ct
    );

    drawMertWithCollarKey(
      ctx,
      725,
      1475,
      {
        scale: 1.28,
        facing: -1,
        lookX: -0.65,
        emo: isSlam ? 'sad' : 'shocked',
        armPose: 'hands_cheeks',
        sweat: true,
      },
      ct,
      isReveal
    );

    // Classic red slipper impact burst on "Al sana terlik!"
    if (isSlam) {
      const hitU = clamp((u - 0.78) / 0.14);
      ctx.save();
      ctx.translate(650, 1140);
      ctx.scale(easeOutBack(hitU), easeOutBack(hitU));
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6;
        const rad = i % 2 === 0 ? 115 : 58;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#DC2626';
      ctx.font = '900 44px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('PAT! 🩴', 0, 2);
      ctx.restore();
    }

    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      136,
      u < 0.24
        ? 'OĞLUM GÖZÜNÜ AÇ! 👀'
        : u < 0.76
          ? '🔁 00:00’DA BİLE YAKASINDAYDI!'
          : 'AL SANA TERLİK! 🩴😂',
      u < 0.24 ? '#2563EB' : u < 0.76 ? '#16A34A' : '#DC2626'
    );

    if (u >= 0.24) {
      drawTopCounterBoard(
        ctx,
        REF_W / 2,
        292,
        '🔑 ANAHTAR: KENDİ YAKASINDAYDI!',
        u >= 0.76 ? '🩴 ANNENE GÖNDER 😅 (00:00’a Bak!)' : '⬆️ İnanmayan 00:00’a geri baksın!',
        '#16A34A'
      );
    }

    drawToonSpeechBubble(
      ctx,
      430,
      890,
      u < 0.24
        ? 'Oğlum, gözünü aç!'
        : u < 0.65
          ? 'İlk saniyeden beri yakanda sallanıyor!'
          : 'Al sana terlik!',
      340,
      'left'
    );
  }

  ctx.restore();
}

export function renderBrightAnahtarKayipCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = REF_W;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  renderBrightAnahtarKayipFrame(ctx, REF_W, REF_H, 28.2, phrases, duration);

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, REF_W, 256);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(REF_W, 256);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 66px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 15;
  ctx.strokeStyle = INK;
  ctx.strokeText('47 YER ARADI YOK! ❌', REF_W / 2, 88);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('47 YER ARADI YOK! ❌', REF_W / 2, 88);

  ctx.font = '900 58px "Trebuchet MS", sans-serif';
  ctx.strokeText('00:00’DA YAKASINDAYDI 🔑', REF_W / 2, 182);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('00:00’DA YAKASINDAYDI 🔑', REF_W / 2, 182);
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.92);
}
