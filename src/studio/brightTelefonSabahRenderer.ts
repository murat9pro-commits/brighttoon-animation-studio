import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  drawBrightToonChar,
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
  pivotY = 1040
) {
  ctx.translate(REF_W / 2 + panX, pivotY + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2, -pivotY);
}

function drawTopClockBoard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  headline: string,
  clockLabel: string,
  accent: string,
  popU = 1
) {
  const sc = easeOutBack(clamp(popU / 0.15));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  ctx.fillStyle = 'rgba(20, 16, 24, 0.22)';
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
  ctx.font = '900 35px "Trebuchet MS", sans-serif';
  ctx.fillText(headline, 10, -17);

  ctx.fillStyle = accent;
  ctx.font = '900 31px "Trebuchet MS", sans-serif';
  ctx.fillText(clockLabel, 10, 27);

  ctx.restore();
}

function drawBedroomBackground(
  ctx: CanvasRenderingContext2D,
  mode: 'night' | 'morning',
  doorOpenAmt: number,
  ct: number
) {
  const isNight = mode === 'night';

  // Bedroom walls
  ctx.fillStyle = isNight ? '#1E293B' : '#F6ECD4';
  ctx.fillRect(0, 0, REF_W, 950);
  ctx.fillStyle = isNight ? '#172033' : '#E7D8B6';
  ctx.fillRect(0, 950, REF_W, 530);

  // Molding rail
  ctx.fillStyle = isNight ? '#334155' : '#C3A87D';
  ctx.fillRect(0, 942, REF_W, 15);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.strokeRect(-4, 942, REF_W + 8, 15);

  // Warm wood floor
  ctx.fillStyle = isNight ? '#3E2B1E' : '#A97A4B';
  ctx.fillRect(0, 1480, REF_W, REF_H - 1480);
  ctx.strokeStyle = isNight ? '#271A12' : '#785230';
  ctx.lineWidth = 2.6;
  for (let i = 0; i < 7; i++) {
    const py = 1545 + i * 65;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(REF_W, py);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(0, 1480);
  ctx.lineTo(REF_W, 1480);
  ctx.stroke();

  // Left-center bedroom window (starry crescent moon vs sunny blue sky)
  ctx.fillStyle = isNight ? '#0F172A' : '#7DD3FC';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(86, 515, 290, 325, 10);
  ctx.fill();
  ctx.stroke();

  if (isNight) {
    // Twinkling stars + crescent moon
    ctx.fillStyle = '#FEF08A';
    ctx.beginPath();
    ctx.arc(170, 595, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(182, 588, 24, 0, Math.PI * 2);
    ctx.fill();

    [
      [270, 580],
      [320, 650],
      [145, 710],
      [255, 760],
    ].forEach(([sx, sy], idx) => {
      const r = 3.2 + Math.sin(ct * 4 + idx) * 1.1;
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    // Morning sunbeams + puffy cloud
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(155, 585, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(265, 635, 26, 0, Math.PI * 2);
    ctx.arc(298, 632, 30, 0, Math.PI * 2);
    ctx.arc(330, 642, 22, 0, Math.PI * 2);
    ctx.fill();

    // Diagonal sunbeams across bedroom
    ctx.fillStyle = 'rgba(254, 249, 195, 0.24)';
    ctx.beginPath();
    ctx.moveTo(86, 840);
    ctx.lineTo(376, 840);
    ctx.lineTo(680, 1480);
    ctx.lineTo(140, 1480);
    ctx.closePath();
    ctx.fill();
  }

  // Window mullions + curtains
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(231, 515);
  ctx.lineTo(231, 840);
  ctx.moveTo(86, 678);
  ctx.lineTo(376, 678);
  ctx.stroke();

  ctx.fillStyle = isNight ? '#312E81' : '#FB923C';
  ctx.fillRect(66, 505, 44, 355);
  ctx.strokeRect(66, 505, 44, 355);
  ctx.fillRect(352, 505, 44, 355);
  ctx.strokeRect(352, 505, 44, 355);

  // Gaming poster above beds
  ctx.fillStyle = isNight ? '#1E3A8A' : '#3B82F6';
  ctx.beginPath();
  ctx.roundRect(455, 560, 210, 165, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.font = '900 28px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('OYUN MODU', 560, 622);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 24px "Trebuchet MS", sans-serif';
  ctx.fillText('🎮 PRO', 560, 668);

  // Right-wall Bedroom Door (hallway warm light spills through when opened!)
  ctx.fillStyle = isNight ? '#475569' : '#7A4928';
  ctx.beginPath();
  ctx.roundRect(785, 650, 230, 830, [10, 10, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Warm hallway light interior
  ctx.fillStyle = doorOpenAmt > 0.05 ? '#FDE68A' : '#0F172A';
  ctx.fillRect(803, 668, 194, 812);
  ctx.strokeRect(803, 668, 194, 812);

  // Swinging door leaf
  const leafW = lerp(194, 34, clamp(doorOpenAmt));
  ctx.fillStyle = isNight ? '#64748B' : '#A1622D';
  ctx.fillRect(803 + (194 - leafW), 668, leafW, 812);
  ctx.strokeRect(803 + (194 - leafW), 668, leafW, 812);
  if (leafW > 46) {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(822 + (194 - leafW), 1085, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
}

function drawPhoneUnderPillowGlow(
  ctx: CanvasRenderingContext2D,
  px: number,
  py: number,
  ct: number,
  intensity: number,
  isHotRed = false
) {
  const pulse = 0.78 + Math.sin(ct * 8.5) * 0.22;
  const alpha = clamp(intensity) * pulse;
  if (alpha <= 0.01) return;

  ctx.save();
  // Soft cyan (or hot red) light spilling from under pillow corner!
  const grad = ctx.createRadialGradient(px, py + 8, 6, px, py + 8, 92);
  if (isHotRed) {
    grad.addColorStop(0, `rgba(249, 115, 22, ${0.82 * alpha})`);
    grad.addColorStop(0.5, `rgba(239, 68, 68, ${0.42 * alpha})`);
    grad.addColorStop(1, 'rgba(239, 68, 68, 0)');
  } else {
    grad.addColorStop(0, `rgba(56, 189, 248, ${0.88 * alpha})`);
    grad.addColorStop(0.5, `rgba(59, 130, 246, ${0.38 * alpha})`);
    grad.addColorStop(1, 'rgba(59, 130, 246, 0)');
  }
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(px, py + 8, 92, 42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tiny edge of the smartphone corner peeking out below the pillow
  ctx.fillStyle = isHotRed ? '#F97316' : '#38BDF8';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(px - 22, py - 2, 44, 14, 5);
  ctx.fill();
  ctx.stroke();

  if (isHotRed) {
    // Rising wavy heat shimmer lines
    ctx.strokeStyle = `rgba(239, 68, 68, ${0.75 * alpha})`;
    ctx.lineWidth = 3;
    [-16, 0, 16].forEach((hx, idx) => {
      const waveOff = ((ct * 26 + idx * 9) % 28);
      ctx.beginPath();
      ctx.moveTo(px + hx, py - 8 - waveOff);
      ctx.quadraticCurveTo(px + hx + 6, py - 20 - waveOff, px + hx - 3, py - 32 - waveOff);
      ctx.stroke();
    });
  }
  ctx.restore();
}

function drawKidsBedsAndBlankets(
  ctx: CanvasRenderingContext2D,
  opts: {
    mertOpts: BrightToonCharOpts;
    canOpts: BrightToonCharOpts;
    pillowLiftedAmt?: number;
    phoneUnderPillowGlow?: number;
    phoneHotRed?: boolean;
    mertSatUp?: boolean;
    canSatUp?: boolean;
    playingPhoneInHand?: boolean;
    showZzz?: boolean;
  },
  ct: number
) {
  const {
    mertOpts,
    canOpts,
    pillowLiftedAmt = 0,
    phoneUnderPillowGlow = 0.6,
    phoneHotRed = false,
    mertSatUp = false,
    canSatUp = false,
    playingPhoneInHand = false,
    showZzz = false,
  } = opts;

  // Bed 1 (Mert - Left, x=235) and Bed 2 (Can - Right, x=555)
  const beds = [
    { x: 235, blanket: '#2563EB', blanketDark: '#1D4ED8', frame: '#7A4928', who: 'mert' as const },
    { x: 555, blanket: '#16A34A', blanketDark: '#15803D', frame: '#7A4928', who: 'can' as const },
  ];

  beds.forEach((b) => {
    const isMert = b.who === 'mert';
    const satUp = isMert ? mertSatUp : canSatUp;
    const cOpts = isMert ? mertOpts : canOpts;

    // Headboard
    ctx.fillStyle = b.frame;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(b.x - 135, 1110, 270, 210, 14);
    ctx.fill();
    ctx.stroke();

    // Mattress base
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(b.x - 125, 1265, 250, 225, 12);
    ctx.fill();
    ctx.stroke();

    // Phone peeking & glowing on mattress right where pillow rests (if Mert!)
    if (isMert && phoneUnderPillowGlow > 0.02) {
      drawPhoneUnderPillowGlow(
        ctx,
        b.x + 28,
        1292,
        ct,
        phoneUnderPillowGlow,
        phoneHotRed
      );
    }

    // Exposed hot glowing phone on mattress when pillow is lifted!
    if (isMert && pillowLiftedAmt > 0.25) {
      ctx.save();
      ctx.translate(b.x + 14, 1280);
      ctx.rotate(-0.18);
      // Outer red heat aura
      ctx.fillStyle = 'rgba(239, 68, 68, 0.34)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 56, 42, 0, 0, Math.PI * 2);
      ctx.fill();

      // Smartphone body
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.roundRect(-24, -42, 48, 84, 9);
      ctx.fill();
      ctx.stroke();

      // Glowing red-hot screen
      ctx.fillStyle = '#FB923C';
      ctx.fillRect(-19, -34, 38, 66);
      ctx.fillStyle = '#FEF08A';
      ctx.font = '900 18px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('99°C', 0, -2);

      // Animated steam lines
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = 3;
      [-14, 0, 14].forEach((sx, idx) => {
        const yOff = ((ct * 28 + idx * 10) % 24);
        ctx.beginPath();
        ctx.moveTo(sx, -48 - yOff);
        ctx.quadraticCurveTo(sx + 6, -58 - yOff, sx - 2, -68 - yOff);
        ctx.stroke();
      });
      ctx.restore();
    }

    // Pillow (lifts high into the air on Shot 6 reveal!)
    const pilLiftY = isMert ? -pillowLiftedAmt * 210 : 0;
    const pilTilt = isMert ? pillowLiftedAmt * -0.45 : 0;
    ctx.save();
    ctx.translate(b.x, 1245 + pilLiftY);
    ctx.rotate(pilTilt);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.3;
    ctx.beginPath();
    ctx.roundRect(-92, -34, 184, 68, 22);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Character tucked into bed or sitting up
    drawBrightToonChar(
      ctx,
      b.x,
      satUp ? 1375 : 1390,
      b.who,
      {
        scale: 1.0,
        seated: true,
        ...cOpts,
      },
      ct
    );

    // Bed blanket covering lower body
    ctx.fillStyle = b.blanket;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(b.x - 125, 1340, 250, 155, 14);
    ctx.fill();
    ctx.stroke();

    // Folded blanket cuff
    ctx.fillStyle = '#FEF3C7';
    ctx.beginPath();
    ctx.roundRect(b.x - 125, 1332, 250, 26, 8);
    ctx.fill();
    ctx.stroke();

    // Footboard wood rail
    ctx.fillStyle = b.frame;
    ctx.beginPath();
    ctx.roundRect(b.x - 135, 1474, 270, 36, 8);
    ctx.fill();
    ctx.stroke();

    // Glowing phone held up during Shot 2 gaming
    if (isMert && playingPhoneInHand) {
      const bob = Math.sin(ct * 14) * 3;
      ctx.save();
      ctx.translate(b.x + 56, 1298 + bob);
      ctx.rotate(-0.18);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.beginPath();
      ctx.arc(0, 0, 48, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.roundRect(-18, -32, 36, 64, 7);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#38BDF8';
      ctx.fillRect(-14, -26, 28, 50);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(0, -4, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Fake "Zzz" bubbles when playing dead!
    if (showZzz) {
      const floatOff = ((ct * 26 + (isMert ? 0 : 12)) % 42);
      ctx.save();
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.font = '900 34px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeText('Zzz', b.x + 68, 1140 - floatOff);
      ctx.fillText('Zzz', b.x + 68, 1140 - floatOff);
      ctx.restore();
    }
  });
}

function getClockLabelForShot2(u: number): string {
  if (u < 0.33) return '🕛 SAAT: 00:15 · UYUDU!';
  if (u < 0.66) return '🕛 SAAT: 01:40 · SON 1 EL...';
  return '🕛 SAAT: 03:40 · HÂLÂ OYNUYOR!';
}

export function renderBrightTelefonSabahFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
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
  const segLen = Math.max(0.2, active.end - active.start);
  const u = clamp((ct - active.start) / segLen);
  const lt = ct - active.start;
  const sid = active.shotId;

  ctx.save();
  ctx.scale(w / REF_W, h / REF_H);

  // =========================================================================
  // SHOT 1 (0.00 - 4.00s): 23:30 Kanca — "Yatın artık! O telefonu kırarım!"
  // =========================================================================
  if (sid === 1) {
    // Sub-1.2s camera beats: punch-in on Anne -> pan to tucked-in kids -> slam shake!
    let camZoom = 1.03;
    let camPanX = 0;
    let camPanY = 0;
    if (u < 0.28) {
      const b = easeOutCubic(u / 0.28);
      camZoom = lerp(1.02, 1.18, b);
      camPanX = lerp(-20, -175, b);
      camPanY = lerp(0, -35, b);
    } else if (u < 0.68) {
      const b = easeOutCubic((u - 0.28) / 0.4);
      camZoom = lerp(1.18, 1.14, b);
      camPanX = lerp(-175, 110, b);
      camPanY = lerp(-35, -80, b);
    } else {
      const b = easeOutCubic((u - 0.68) / 0.32);
      camZoom = lerp(1.14, 1.06, b);
      camPanX = lerp(110, 0, b);
      camPanY = lerp(-80, 0, b);
    }
    const shake = u > 0.72 && u < 0.9 ? Math.sin(ct * 62) * 8 : 0;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX + shake, camPanY, 1180);
    drawBedroomBackground(ctx, 'night', 0.85, ct);

    // GENUINE 00:00 EASTER EGG: subtle cyan phone glow peeking from under Mert's pillow!
    drawKidsBedsAndBlankets(
      ctx,
      {
        mertOpts: {
          emo: u > 0.6 ? 'shocked' : 'thinking',
          lookX: 0.7,
          armPose: 'desk_rest',
          sweat: u > 0.55,
        },
        canOpts: {
          emo: u > 0.6 ? 'shocked' : 'thinking',
          lookX: 0.6,
          armPose: 'desk_rest',
        },
        phoneUnderPillowGlow: 0.78, // Clear enough to catch on 2nd watch, subtle on 1st!
      },
      ct
    );

    // Angry Mom at doorway pointing / threatening slipper
    drawBrightToonChar(
      ctx,
      860,
      1475,
      'anne',
      {
        scale: 1.18,
        facing: -1,
        lookX: -0.7,
        emo: 'angry',
        armPose: u > 0.62 ? 'slipper_raise' : 'point',
        talking: (lt > 0.02 && lt < 0.82) || (lt > 1.08 && lt < 3.6),
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, 'TELEFONLA SABAHLAYINCA 😅', '#DC2626');
    drawTopClockBoard(
      ctx,
      REF_W / 2,
      292,
      'UYUMA VAKTİ!',
      '🕛 SAAT: 23:30',
      '#2563EB',
      u
    );

    drawToonSpeechBubble(
      ctx,
      680,
      795,
      u < 0.25 ? 'Yatın artık!' : 'Bir çıt daha çıkarsa o telefonu kırarım!',
      830,
      'right'
    );
  }
  // =========================================================================
  // SHOT 2 (4.00 - 8.26s): 01:15 -> 03:40 — "Uyudu... Sadece bir el daha!"
  // =========================================================================
  else if (sid === 2) {
    const stepBeat = Math.floor(u * 4);
    const beatU = (u * 4) % 1;
    const camZoom = stepBeat % 2 === 0 ? lerp(1.08, 1.24, easeOutCubic(beatU)) : lerp(1.24, 1.16, easeOutCubic(beatU));
    const camPanX = stepBeat === 0 ? 150 : lerp(150, 95, u);
    const camPanY = -125;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, camPanY, 1220);
    drawBedroomBackground(ctx, 'night', 0.0, ct);

    const pullingOut = u > 0.22;
    drawKidsBedsAndBlankets(
      ctx,
      {
        mertOpts: {
          emo: pullingOut ? 'excited' : 'scheming',
          lookX: 0.45,
          armPose: pullingOut ? 'hold_prop' : 'desk_rest',
          talking: lt > 0.4 && lt < 3.94,
        },
        canOpts: {
          emo: pullingOut ? 'excited' : 'happy',
          lookX: -0.75,
          armPose: pullingOut ? 'hands_up' : 'desk_rest',
        },
        mertSatUp: pullingOut,
        canSatUp: u > 0.38,
        playingPhoneInHand: pullingOut,
        phoneUnderPillowGlow: pullingOut ? 0.0 : 0.78,
      },
      ct
    );

    // Subtle floating game sparks near Mert's bed when gaming!
    if (pullingOut) {
      ctx.save();
      ctx.fillStyle = '#38BDF8';
      ctx.font = '900 32px "Trebuchet MS", sans-serif';
      ctx.fillText('🎮', 325, 1185 + Math.sin(ct * 12) * 8);
      ctx.fillText('⚡', 165, 1205 - Math.sin(ct * 10) * 8);
      ctx.restore();
    }
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, 'GECE OPERASYONU BAŞLADI 🤫', '#7C3AED');
    drawTopClockBoard(
      ctx,
      REF_W / 2,
      292,
      'SADECE 1 EL DAHA...',
      getClockLabelForShot2(u),
      '#0EA5E9'
    );

    drawToonSpeechBubble(
      ctx,
      355,
      820,
      u < 0.28 ? 'Uyudu...' : 'Sadece bir el daha atıp hemen yatıyorum!',
      250,
      'left'
    );
  }
  // =========================================================================
  // SHOT 3 (8.26 - 12.06s): 05:50 — Ayak Sesi & Ölü Taklidi!
  // =========================================================================
  else if (sid === 3) {
    const isPlayDead = u > 0.48;
    const camZoom = !isPlayDead
      ? lerp(1.1, 1.28, easeOutCubic(u / 0.48))
      : lerp(1.28, 1.06, easeOutCubic((u - 0.48) / 0.52));
    const camPanX = !isPlayDead ? lerp(-60, -160, u / 0.48) : lerp(-160, 45, (u - 0.48) / 0.52);
    const alarmShake = !isPlayDead ? Math.sin(ct * 44) * 5 : 0;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX + alarmShake, -80, 1220);
    drawBedroomBackground(ctx, 'night', 0.02, ct);

    // Approaching footstep shadow glow under bedroom door!
    const stepPulse = 0.55 + Math.abs(Math.sin(ct * 7.5)) * 0.45;
    ctx.fillStyle = `rgba(250, 204, 21, ${0.42 * stepPulse})`;
    ctx.fillRect(803, 1468, 194, 14);
    ctx.fillStyle = '#EF4444';
    ctx.font = '900 32px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('TAK! TAK! 👣', 885, 1380 + Math.sin(ct * 14) * 6);

    drawKidsBedsAndBlankets(
      ctx,
      {
        mertOpts: {
          emo: isPlayDead ? 'sleeping' : 'shocked',
          lookX: 0.7,
          armPose: isPlayDead ? 'desk_rest' : 'hands_up',
          sweat: true,
        },
        canOpts: {
          emo: isPlayDead ? 'sleeping' : 'shocked',
          lookX: 0.7,
          armPose: isPlayDead ? 'desk_rest' : 'hands_cheeks',
          sweat: true,
          talking: !isPlayDead,
        },
        mertSatUp: !isPlayDead && u < 0.35,
        canSatUp: !isPlayDead && u < 0.4,
        phoneUnderPillowGlow: isPlayDead ? 0.92 : 0.35,
        showZzz: isPlayDead,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      136,
      isPlayDead ? 'ACİL ÖLÜ TAKLİDİ MODU! 😴' : '⚠️ KORİDORDA AYAK SESİ!',
      isPlayDead ? '#2563EB' : '#DC2626'
    );
    drawTopClockBoard(
      ctx,
      REF_W / 2,
      292,
      isPlayDead ? 'HİÇBİR ŞEY OLMAMIŞ GİBİ...' : 'EYVAH ANNE GELİYOR!',
      '🕛 SAAT: 05:50',
      isPlayDead ? '#2563EB' : '#DC2626'
    );

    drawToonSpeechBubble(
      ctx,
      545,
      820,
      u < 0.45 ? 'Şşt! Koridorda ayak sesi var!' : 'Çabuk ölü taklidi yap!',
      555,
      'center'
    );
  }
  // =========================================================================
  // SHOT 4 (12.06 - 16.44s): 07:00 Sabah Baskını — "Günaydın..."
  // =========================================================================
  else if (sid === 4) {
    let camZoom = 1.06;
    let camPanX = 0;
    let camPanY = 0;
    if (u < 0.36) {
      const b = easeOutCubic(u / 0.36);
      camZoom = lerp(1.04, 1.22, b);
      camPanX = lerp(0, -170, b);
      camPanY = lerp(0, -45, b);
    } else if (u < 0.72) {
      const b = easeOutCubic((u - 0.36) / 0.36);
      camZoom = lerp(1.22, 1.12, b);
      camPanX = lerp(-170, 85, b);
      camPanY = lerp(-45, -70, b);
    } else {
      const b = easeOutCubic((u - 0.72) / 0.28);
      camZoom = lerp(1.12, 1.26, b);
      camPanX = lerp(85, 165, b);
      camPanY = lerp(-70, -135, b);
    }

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, camPanY, 1200);
    drawBedroomBackground(ctx, 'morning', 0.92, ct);

    drawKidsBedsAndBlankets(
      ctx,
      {
        mertOpts: {
          emo: 'sleeping',
          armPose: 'desk_rest',
          sweat: true,
        },
        canOpts: {
          emo: 'sleeping',
          armPose: 'desk_rest',
          sweat: u > 0.45,
        },
        phoneUnderPillowGlow: 0.95,
        phoneHotRed: u > 0.55, // Subtle heat waves start rising under Mert's pillow!
        showZzz: true,
      },
      ct
    );

    // Mom standing suspiciously beside beds, arms crossed!
    drawBrightToonChar(
      ctx,
      835,
      1475,
      'anne',
      {
        scale: 1.22,
        facing: -1,
        lookX: -0.75,
        emo: 'scheming',
        armPose: 'arms_crossed',
        talking: lt > 0.38 && lt < 4.06,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, 'SABAH BASKINI GELDİ! ☀️', '#EA580C');
    drawTopClockBoard(
      ctx,
      REF_W / 2,
      292,
      'GÜNAYDIN ÇOCUKLAR...',
      '☀️ SAAT: 07:00',
      '#EA580C'
    );

    drawToonSpeechBubble(
      ctx,
      670,
      785,
      u < 0.34 ? 'Günaydın...' : 'Bütün gece mışıl mışıl uyudunuz mu?',
      815,
      'right'
    );
  }
  // =========================================================================
  // SHOT 5 (16.44 - 19.64s): Mert Savunma — "Gözümü bile açmadım!"
  // =========================================================================
  else if (sid === 5) {
    const camZoom = u < 0.5 ? lerp(1.16, 1.28, u / 0.5) : lerp(1.28, 1.18, (u - 0.5) / 0.5);
    const camPanX = u < 0.5 ? 165 : lerp(165, 95, (u - 0.5) / 0.5);

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, -110, 1220);
    drawBedroomBackground(ctx, 'morning', 0.92, ct);

    drawKidsBedsAndBlankets(
      ctx,
      {
        mertOpts: {
          emo: 'happy',
          lookX: 0.75,
          armPose: 'hands_up',
          sweat: true,
          talking: lt > 0.3 && lt < 3.04,
        },
        canOpts: {
          emo: 'happy',
          lookX: 0.75,
          armPose: 'desk_rest',
          angelHalo: true,
          sweat: true,
        },
        mertSatUp: true,
        canSatUp: true,
        phoneUnderPillowGlow: 1.0,
        phoneHotRed: true,
      },
      ct
    );

    drawBrightToonChar(
      ctx,
      835,
      1475,
      'anne',
      {
        scale: 1.22,
        facing: -1,
        lookX: -0.75,
        emo: 'scheming',
        armPose: 'hands_hips',
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 136, 'MASUMİYET ROLÜ (%100 YALAN) 😇', '#2563EB');
    drawTopClockBoard(
      ctx,
      REF_W / 2,
      292,
      'BİZ Mİ ANNE?!',
      '☀️ SAAT: 07:01 · HİÇ UYANMADIK!',
      '#2563EB'
    );

    drawToonSpeechBubble(
      ctx,
      355,
      790,
      u < 0.42 ? 'Valla anne...' : 'Gözümü bile açmadım, direkt uyudum!',
      250,
      'left'
    );
  }
  // =========================================================================
  // SHOT 6 (19.64 - 25.35s): Ters Köşe Final + Fırın Gibi Telefon + Gönder!
  // =========================================================================
  else {
    const isPillowLifted = u >= 0.22;
    const isSlam = u >= 0.72;
    const isShareCta = u >= 0.68;
    const slamShake = isSlam && u < 0.88 ? Math.sin(ct * 62) * 11 : 0;

    let camZoom = 1.1;
    let camPanX = 0;
    let camPanY = -60;
    if (u < 0.25) {
      const b = easeOutCubic(u / 0.25);
      camZoom = lerp(1.12, 1.24, b);
      camPanX = lerp(0, 120, b);
      camPanY = lerp(-60, -110, b);
    } else if (u < 0.68) {
      const b = easeOutCubic((u - 0.25) / 0.43);
      camZoom = lerp(1.24, 1.32, b);
      camPanX = lerp(120, 155, b);
      camPanY = lerp(-110, -145, b);
    } else {
      const b = easeOutCubic((u - 0.68) / 0.32);
      camZoom = lerp(1.32, 1.07, b);
      camPanX = lerp(155, 0, b);
      camPanY = lerp(-145, -20, b);
    }

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX + slamShake, camPanY, 1220);
    drawBedroomBackground(ctx, 'morning', 0.92, ct);

    drawKidsBedsAndBlankets(
      ctx,
      {
        mertOpts: {
          emo: isSlam ? 'sad' : 'shocked',
          lookX: 0.55,
          armPose: 'hands_cheeks',
          sweat: true,
        },
        canOpts: {
          emo: 'shocked',
          lookX: -0.35,
          armPose: 'hands_cheeks',
          sweat: true,
        },
        mertSatUp: true,
        canSatUp: true,
        pillowLiftedAmt: isPillowLifted ? easeOutBack(clamp((u - 0.22) / 0.16)) : 0,
        phoneUnderPillowGlow: isPillowLifted ? 0 : 1.0,
        phoneHotRed: true,
      },
      ct
    );

    // Mom snatching pillow -> raising red slipper!
    drawBrightToonChar(
      ctx,
      835,
      1475,
      'anne',
      {
        scale: 1.22,
        facing: -1,
        lookX: -0.75,
        emo: isSlam ? 'angry' : 'scheming',
        armPose: isSlam ? 'slipper_raise' : 'point',
        talking: lt > 0.16 && lt < 4.98,
      },
      ct
    );

    // Classic red slipper / busted burst!
    if (isSlam) {
      const hitU = clamp((u - 0.72) / 0.14);
      ctx.save();
      ctx.translate(450, 1110);
      ctx.scale(easeOutBack(hitU), easeOutBack(hitU));
      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      for (let i = 0; i < 12; i++) {
        const ang = (i * Math.PI) / 6;
        const rad = i % 2 === 0 ? 116 : 58;
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#DC2626';
      ctx.font = '900 40px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('YAKALANDI!', 0, 2);
      ctx.restore();
    }
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      136,
      isShareCta
        ? '📱 KANKANA / KUZENİNE GÖNDER 😂'
        : isPillowLifted
          ? '🔥 99°C FIRIN GİBİ TELEFON!'
          : 'ÖYLE Mİ?! 👀',
      isShareCta ? '#7C3AED' : '#DC2626'
    );

    if (isPillowLifted) {
      drawTopClockBoard(
        ctx,
        REF_W / 2,
        292,
        '🔁 00:00’DA BİLE PARLIYORDU!',
        isShareCta
          ? '⬆️ İnanmayan 00:00’a geri baksın!'
          : '🔥 YASTIK ALTI: FIRIN GİBİ SICAK!',
        isShareCta ? '#16A34A' : '#DC2626'
      );
    }

    drawToonSpeechBubble(
      ctx,
      670,
      780,
      u < 0.24
        ? 'Öyle mi?!'
        : u < 0.62
          ? 'İlk saniyeden beri yastığın altında parlıyor!'
          : 'Bu telefon niye fırın gibi sıcak?!',
      815,
      'right'
    );
  }

  ctx.restore();
}

export function renderBrightTelefonSabahCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = REF_W;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  renderBrightTelefonSabahFrame(ctx, REF_W, REF_H, 21.8, phrases, duration);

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
  ctx.font = '900 62px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 15;
  ctx.strokeStyle = INK;
  ctx.strokeText('ÖLÜ TAKLİDİ YAPTI AMA... 💀', REF_W / 2, 88);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('ÖLÜ TAKLİDİ YAPTI AMA... 💀', REF_W / 2, 88);

  ctx.font = '900 58px "Trebuchet MS", sans-serif';
  ctx.strokeText('99°C TELEFON ELE VERDİ! 🔥', REF_W / 2, 182);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('99°C TELEFON ELE VERDİ! 🔥', REF_W / 2, 182);
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.92);
}
