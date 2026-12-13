import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  drawBrightToonChar,
  drawToonHomeLivingRoomBg,
  drawToonPillBadge,
  drawToonSpeechBubble,
} from './brightToonCharRenderer';
import type { PhraseCue } from './types';

const INK = '#231A16';

function drawSalonCoffeeTable(ctx: CanvasRenderingContext2D, cx: number, topY: number) {
  ctx.save();
  // Legs
  ctx.fillStyle = '#5C3419';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.fillRect(cx - 145, topY + 22, 18, 128);
  ctx.strokeRect(cx - 145, topY + 22, 18, 128);
  ctx.fillRect(cx + 127, topY + 22, 18, 128);
  ctx.strokeRect(cx + 127, topY + 22, 18, 128);

  // Wooden tabletop
  ctx.fillStyle = '#8B5630';
  ctx.beginPath();
  ctx.roundRect(cx - 172, topY, 344, 26, 8);
  ctx.fill();
  ctx.stroke();

  // Turkish lace table runner (dantel ortu)
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.moveTo(cx - 88, topY + 2);
  ctx.lineTo(cx + 88, topY + 2);
  ctx.lineTo(cx + 68, topY + 22);
  ctx.lineTo(cx - 68, topY + 22);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawGuestPorcelainPlate(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale = 1,
  sparkleT = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);

  // Outer golden sparkle rays
  if (sparkleT > 0) {
    const pulse = 0.75 + Math.sin(sparkleT * 6) * 0.25;
    ctx.fillStyle = `rgba(250, 204, 21, ${0.42 * pulse})`;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 30, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#FEF3C7';
  ctx.beginPath();
  ctx.arc(0, 0, 22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGameConsoleProp(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  broken = false,
  angle = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);

  if (!broken) {
    // Sleek handheld/controller console
    ctx.fillStyle = '#2563EB';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-48, -24, 96, 48, 16);
    ctx.fill();
    ctx.stroke();

    // Screen
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(-24, -15, 48, 30);
    ctx.strokeRect(-24, -15, 48, 30);

    // D-pad & buttons
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(-34, 0, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(34, -5, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(34, 6, 4.5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Broken split pieces + comic crack lines!
    ctx.save();
    ctx.translate(-24, 6);
    ctx.rotate(-0.35);
    ctx.fillStyle = '#1D4ED8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-24, -18, 44, 38, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(28, 10);
    ctx.rotate(0.42);
    ctx.fillStyle = '#1D4ED8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-22, -16, 42, 34, 10);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Comic shatter sparks
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 3.6;
    [
      [-45, -24, -64, -40],
      [0, -28, 2, -52],
      [46, -20, 66, -38],
    ].forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
  }
  ctx.restore();
}

function drawRuleComparisonCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number,
  momLabel: string,
  momValue: string,
  kidLabel: string,
  kidValue: string,
  kidBroken = false
) {
  const sc = easeOutBack(clamp(u / 0.22));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Soft drop shadow
  ctx.fillStyle = 'rgba(35, 26, 22, 0.16)';
  ctx.beginPath();
  ctx.roundRect(-410 + 8, -145 + 10, 820, 290, 18);
  ctx.fill();

  // Main comparison board
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(-410, -145, 820, 290, 18);
  ctx.fill();
  ctx.stroke();

  // Center VS divider
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -125);
  ctx.lineTo(0, 125);
  ctx.stroke();

  // Left side: ANNE EŞYASI (High value / gold-green)
  ctx.fillStyle = '#ECFDF5';
  ctx.beginPath();
  ctx.roundRect(-390, -125, 370, 250, 12);
  ctx.fill();
  ctx.strokeStyle = '#16A34A';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.fillStyle = '#166534';
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(momLabel, -205, -82);

  drawGuestPorcelainPlate(ctx, -205, -8, 0.85, 1);

  ctx.fillStyle = '#15803D';
  ctx.font = '900 38px "Trebuchet MS", sans-serif';
  ctx.fillText(momValue, -205, 86);

  // Right side: SENİN EŞYAN (Low value / broken red)
  ctx.fillStyle = kidBroken ? '#FEF2F2' : '#FFF7ED';
  ctx.beginPath();
  ctx.roundRect(20, -125, 370, 250, 12);
  ctx.fill();
  ctx.strokeStyle = kidBroken ? '#DC2626' : '#EA580C';
  ctx.lineWidth = 3.2;
  ctx.stroke();

  ctx.fillStyle = kidBroken ? '#991B1B' : '#9A3412';
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.fillText(kidLabel, 205, -82);

  drawGameConsoleProp(ctx, 205, -8, kidBroken, kidBroken ? 0.05 : -0.05);

  ctx.fillStyle = kidBroken ? '#DC2626' : '#C2410C';
  ctx.font = '900 38px "Trebuchet MS", sans-serif';
  ctx.fillText(kidValue, 205, 86);

  // Center VS badge
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('VS', 0, 2);

  ctx.restore();
}

export function renderBrightAnneEsyaFrame(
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

  // Always grounded inside the rich Turkish Salon set!
  drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

  if (sid === 1) {
    // HOOK: First second value comparison + Mom catching Mert touching the guest plate!
    drawToonPillBadge(ctx, REF_W / 2, 145, 'ANNEMİN "DOKUNMA" KURALI', '#DC2626');
    drawRuleComparisonCard(
      ctx,
      REF_W / 2,
      395,
      u,
      'ANNENİN TABAĞI',
      '100.000 TL',
      'SENİN EŞYAN',
      '0 TL',
      false
    );

    drawSalonCoffeeTable(ctx, 360, 1340);
    drawGuestPorcelainPlate(ctx, 360, 1308, 0.78, ct);

    drawBrightToonChar(
      ctx,
      365,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: 1,
        lookX: 0.65,
        emo: 'shocked',
        armPose: 'point',
        sweat: true,
        talking: false,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      745,
      1475,
      'anne',
      {
        scale: 1.32,
        facing: -1,
        lookX: -0.7,
        emo: 'angry',
        armPose: 'point',
        talking: lt > 0.04 && lt < 2.02,
      },
      ct
    );
    drawToonSpeechBubble(ctx, 645, 920, 'Sakın o tabağa dokunma!', 735, 'right');
  } else if (sid === 2) {
    // Mom scolding & protecting the sparkling porcelain plate
    drawToonPillBadge(ctx, REF_W / 2, 145, 'SALON VİTRİNİ KORUMA MODU', '#B91C1C');
    drawRuleComparisonCard(
      ctx,
      REF_W / 2,
      395,
      1,
      'ANNENİN TABAĞI',
      'KUTSAL 🛡️',
      'SENİN EŞYAN',
      'ÖNEMSİZ',
      false
    );

    const camZoom = lerp(1.0, 1.07, easeOutCubic(u));
    ctx.save();
    ctx.translate(REF_W / 2, 1220);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-REF_W / 2, -1220);

    drawSalonCoffeeTable(ctx, 540, 1340);
    drawGuestPorcelainPlate(ctx, 540, 1308, 0.85, ct);

    drawBrightToonChar(
      ctx,
      340,
      1475,
      'mert',
      {
        scale: 1.22,
        facing: 1,
        lookX: 0.65,
        emo: 'sad',
        armPose: 'hands_cheeks',
        sweat: true,
        talking: false,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      740,
      1475,
      'anne',
      {
        scale: 1.32,
        facing: -1,
        lookX: -0.65,
        emo: 'angry',
        armPose: 'hands_hips',
        talking: lt > 0.16 && lt < 2.5,
      },
      ct
    );
    ctx.restore();

    drawToonSpeechBubble(ctx, 620, 915, 'Kırılırsa dünyayı yıkarım!', 720, 'right');
  } else if (sid === 3) {
    // Doorbell! Guest kid struts into the living room!
    drawToonPillBadge(ctx, REF_W / 2, 145, '⚠️ MİSAFİR ÇOCUĞU GELDİ!', '#D97706');
    drawToonSpeechBubble(ctx, REF_W / 2, 340, 'DİNG-DONG! Hoş geldiniz!', 720, 'right');

    const guestX = lerp(960, 690, easeOutCubic(u));
    drawSalonCoffeeTable(ctx, 540, 1340);
    drawGameConsoleProp(ctx, 540, 1320, false);

    drawBrightToonChar(
      ctx,
      275,
      1475,
      'mert',
      {
        scale: 1.2,
        facing: 1,
        lookX: 0.7,
        emo: 'shocked',
        armPose: 'arms_crossed',
        sweat: true,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      515,
      1475,
      'anne',
      {
        scale: 1.26,
        facing: 1,
        lookX: 0.6,
        emo: 'happy',
        armPose: 'wave',
        talking: false,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      guestX,
      1475,
      'misafir_cocuk',
      {
        scale: 1.15,
        facing: -1,
        lookX: -0.65,
        emo: 'scheming',
        armPose: 'idle',
        walking: u < 0.8,
      },
      ct
    );
  } else if (sid === 4) {
    // Guest kid grabs Mert's favorite game console; Mert panics!
    drawToonPillBadge(ctx, REF_W / 2, 145, 'TEHLİKE: MERT\'İN KONSOLU!', '#DC2626');
    drawRuleComparisonCard(
      ctx,
      REF_W / 2,
      395,
      1,
      'ANNENİN TABAĞI',
      'DOKUNULMAZ',
      'SENİN KONSOL',
      'TEHLİKEDE!',
      false
    );

    drawSalonCoffeeTable(ctx, 640, 1340);
    // Guest kid holding console in air!
    drawBrightToonChar(
      ctx,
      780,
      1475,
      'misafir_cocuk',
      {
        scale: 1.18,
        facing: -1,
        lookX: -0.45,
        emo: 'excited',
        armPose: 'hands_up',
      },
      ct
    );
    drawGameConsoleProp(ctx, 780, 1085 + Math.sin(ct * 9) * 14, false, 0.25);

    drawBrightToonChar(
      ctx,
      305,
      1475,
      'mert',
      {
        scale: 1.28,
        facing: 1,
        lookX: 0.7,
        emo: 'shocked',
        armPose: 'hands_cheeks',
        talking: lt > 0.28 && lt < 3.22,
        sweat: true,
      },
      ct
    );
    drawToonSpeechBubble(ctx, 385, 920, 'Anne! En sevdiğim konsol, kıracak!', 315, 'left');
  } else if (sid === 5) {
    // Mom goes Angel Mode: "Ay ne olacak oğlum, çocuk o! Ver oynasın!"
    drawToonPillBadge(ctx, REF_W / 2, 145, 'ANNE MELEK MODU AÇILDI 😇', '#16A34A');

    drawBrightToonChar(
      ctx,
      345,
      1475,
      'anne',
      {
        scale: 1.32,
        facing: 1,
        lookX: 0.45,
        emo: 'happy',
        armPose: 'wave',
        angelHalo: true,
        talking: lt > 0.2 && lt < 3.68,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      745,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: -1,
        lookX: -0.65,
        emo: 'sad',
        armPose: 'hands_up',
        sweat: true,
      },
      ct
    );

    drawToonSpeechBubble(ctx, 435, 900, 'Ay çocuk o! Ver oynasın, kırılmaz!', 355, 'left');
  } else if (sid === 6) {
    // CRASH! Console smashes onto the living room rug!
    const shakeX = u < 0.35 ? Math.sin(ct * 55) * 10 : 0;
    const shakeY = u < 0.35 ? Math.cos(ct * 48) * 8 : 0;
    ctx.save();
    ctx.translate(shakeX, shakeY);

    drawToonPillBadge(ctx, REF_W / 2, 145, '💥 ÇATIRT! PARAMPARÇA!', '#DC2626');
    drawRuleComparisonCard(
      ctx,
      REF_W / 2,
      395,
      1,
      'ANNENİN TABAĞI',
      '100.000 TL',
      'SENİN KONSOL',
      'KIRILDI 💥',
      true
    );

    // Broken console on carpet
    drawGameConsoleProp(ctx, 540, 1495, true);

    drawBrightToonChar(
      ctx,
      305,
      1475,
      'mert',
      {
        scale: 1.28,
        facing: 1,
        lookX: 0.5,
        lookY: 0.65,
        emo: 'shocked',
        armPose: 'hands_cheeks',
        sweat: true,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      790,
      1475,
      'misafir_cocuk',
      {
        scale: 1.15,
        facing: -1,
        lookX: -0.5,
        emo: 'scheming',
        armPose: 'idle',
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, 540, 895, 'ÇATIRT!!', '#DC2626');
  } else if (sid === 7) {
    // Mert grabs the sacred porcelain guest plate for revenge!
    drawToonPillBadge(ctx, REF_W / 2, 145, 'MERT İNTİKAM MODUNDA 😈', '#2563EB');

    drawSalonCoffeeTable(ctx, 360, 1340);
    drawBrightToonChar(
      ctx,
      465,
      1475,
      'mert',
      {
        scale: 1.32,
        facing: 1,
        lookX: 0.3,
        emo: 'scheming',
        armPose: 'hands_up',
        talking: (lt > 0.45 && lt < 1.8) || (lt > 2.15 && lt < 4.08),
      },
      ct
    );
    // Mert holds the sparkling porcelain guest plate!
    drawGuestPorcelainPlate(ctx, 565, 1110 + Math.sin(ct * 8) * 10, 0.92, ct);

    drawBrightToonChar(
      ctx,
      815,
      1475,
      'anne',
      {
        scale: 1.28,
        facing: -1,
        lookX: -0.75,
        emo: 'shocked',
        armPose: 'hands_cheeks',
        sweat: true,
      },
      ct
    );

    drawToonSpeechBubble(ctx, 435, 880, 'Ben de şu tabakla oynayayım bari!', 465, 'left');
  } else {
    // FINALE: Red alert flash + Mom slipper missile chase!
    const flash = Math.sin(ct * 18) > 0;
    if (flash) {
      ctx.fillStyle = 'rgba(220, 38, 38, 0.14)';
      ctx.fillRect(0, 0, REF_W, REF_H);
    }

    drawToonPillBadge(ctx, REF_W / 2, 145, 'ADALET: %0 😂 YORUMA YAZ!', '#B91C1C');
    drawRuleComparisonCard(
      ctx,
      REF_W / 2,
      395,
      1,
      'ANNENİN TABAĞI',
      'TERLİK SEBEBİ 🩴',
      'SENİN KONSOL',
      'UNUTULDU 💀',
      true
    );

    const runShift = lerp(0, 110, easeOutCubic(u));
    drawBrightToonChar(
      ctx,
      710 + runShift * 0.45,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: 1,
        lookX: -0.7,
        emo: 'shocked',
        armPose: 'hands_up',
        walking: true,
        sweat: true,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      355 + runShift * 0.65,
      1475,
      'anne',
      {
        scale: 1.34,
        facing: 1,
        lookX: 0.75,
        emo: 'angry',
        armPose: 'slipper_raise',
        walking: true,
        talking: (lt > 0.16 && lt < 0.88) || (lt > 1.15 && lt < 2.7),
      },
      ct
    );

    drawToonSpeechBubble(ctx, 430, 880, 'GEL BURAYA! O ELİNİ...', 390, 'left');
  }

  ctx.restore();
}

export function renderBrightAnneEsyaCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = REF_W;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  // Rich Turkish living room backdrop
  drawToonHomeLivingRoomBg(ctx, REF_W, REF_H, 'turkish_salon');

  // Dramatic red-yellow top banner (viral Shorts contrast!)
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, REF_W, 290);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 290);
  ctx.lineTo(REF_W, 290);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 74px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.strokeText('ANNEMİN EŞYASI', REF_W / 2, 102);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('ANNEMİN EŞYASI', REF_W / 2, 102);

  ctx.font = '900 68px "Trebuchet MS", sans-serif';
  ctx.strokeText('vs BENİM EŞYAM! 🩴', REF_W / 2, 206);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('vs BENİM EŞYAM! 🩴', REF_W / 2, 206);
  ctx.restore();

  drawRuleComparisonCard(
    ctx,
    REF_W / 2,
    495,
    1,
    'MİSAFİR TABAĞI',
    '100.000 TL 💎',
    'SENİN KONSOL',
    'KIRILDI 💥',
    true
  );

  // Showcase characters in the salon!
  drawBrightToonChar(
    ctx,
    250,
    1490,
    'anne',
    {
      scale: 1.32,
      facing: 1,
      lookX: 0.7,
      emo: 'angry',
      armPose: 'slipper_raise',
      talking: true,
    },
    0.4
  );
  drawBrightToonChar(
    ctx,
    585,
    1490,
    'mert',
    {
      scale: 1.24,
      facing: -1,
      lookX: -0.7,
      emo: 'shocked',
      armPose: 'hands_cheeks',
      sweat: true,
    },
    0.4
  );
  drawBrightToonChar(
    ctx,
    865,
    1490,
    'misafir_cocuk',
    {
      scale: 1.14,
      facing: -1,
      lookX: -0.5,
      emo: 'scheming',
      armPose: 'idle',
    },
    0.4
  );
  drawGameConsoleProp(ctx, 815, 1495, true);

  // Avoid unused param warnings while matching standard cover helper signature
  void phrases;
  void duration;

  return c.toDataURL('image/jpeg', 0.92);
}
