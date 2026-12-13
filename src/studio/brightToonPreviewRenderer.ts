import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  drawBrightToonChar,
  drawToonClassroomBg,
  drawToonDesk,
  drawToonHomeLivingRoomBg,
  drawToonPillBadge,
  drawToonSpeechBubble,
} from './brightToonCharRenderer';
import type { PhraseCue } from './types';

const INK = '#231A16';

function drawFlatDocumentCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number
) {
  const sc = easeOutBack(clamp(u / 0.25));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Clean flat drop shadow
  ctx.fillStyle = 'rgba(35, 26, 22, 0.14)';
  ctx.beginPath();
  ctx.roundRect(-200 + 9, -226 + 11, 400, 452, 14);
  ctx.fill();

  // Paper body
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-200, -226, 400, 452, 14);
  ctx.fill();
  ctx.stroke();

  // Subtle top tint strip
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-198, -224, 396, 114, [12, 12, 0, 0]);
  ctx.fill();
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-198, -110);
  ctx.lineTo(198, -110);
  ctx.stroke();

  // Top metallic binder clip
  ctx.fillStyle = '#64748B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(-42, -242, 84, 24, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.arc(0, -242, 10, Math.PI, 0);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = INK;
  ctx.font = '900 28px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('TEST BELGESİ', -168, -170);
  ctx.font = '700 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText('Öğrenci: Defne', -168, -134);

  for (let i = 0; i < 5; i++) {
    const ry = -60 + i * 54;
    ctx.fillStyle = '#64748B';
    ctx.font = '700 23px sans-serif';
    ctx.fillText(`${i + 1})`, -168, ry + 6);
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(-124, ry - 7, 210, 14, 7);
    ctx.fill();

    const isFail = u > 0.55 && (i === 2 || i === 4);
    ctx.strokeStyle = isFail ? '#DC2626' : '#16A34A';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    if (isFail) {
      ctx.moveTo(126, ry - 9);
      ctx.lineTo(148, ry + 11);
      ctx.moveTo(148, ry - 9);
      ctx.lineTo(126, ry + 11);
    } else {
      ctx.moveTo(122, ry);
      ctx.lineTo(134, ry + 10);
      ctx.lineTo(154, ry - 10);
    }
    ctx.stroke();
  }

  const switched = u > 0.55;
  const col = switched ? '#DC2626' : '#16A34A';
  ctx.strokeStyle = col;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.ellipse(115, -162, 56, 36, -0.06, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = col;
  ctx.font = '900 46px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(switched ? '45' : '100', 115, -160);

  ctx.restore();
}

function drawFlatComparisonChart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number
) {
  const sc = easeOutBack(clamp(u / 0.25));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Soft shadow
  ctx.fillStyle = 'rgba(35, 26, 22, 0.14)';
  ctx.beginPath();
  ctx.roundRect(-380 + 9, -222 + 10, 760, 444, 16);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-380, -222, 760, 444, 16);
  ctx.fill();
  ctx.stroke();

  // Chart header
  ctx.fillStyle = INK;
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SINIF PUAN TABLOSU', -340, -172);

  // Subtle horizontal guide lines
  const baseY = 142;
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 2;
  for (let g = 1; g <= 3; g++) {
    const gy = baseY - g * 80;
    ctx.beginPath();
    ctx.moveTo(-336, gy);
    ctx.lineTo(336, gy);
    ctx.stroke();
  }
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-336, baseY);
  ctx.lineTo(336, baseY);
  ctx.stroke();

  const bars = [
    { name: 'Defne', col: '#1D9A8E', from: 96, to: 48 },
    { name: 'Mert', col: '#2563EB', from: 92, to: 55 },
    { name: 'Can', col: '#3A8F3D', from: 70, to: 42 },
    { name: 'Aras', col: '#D97706', from: 30, to: 98 },
  ];

  const k = clamp((u - 0.25) / 0.55);
  bars.forEach((b, idx) => {
    const val = Math.round(lerp(b.from, b.to, easeOutCubic(k)));
    const bx = -258 + idx * 172;
    const bh = (val / 100) * 238;

    ctx.fillStyle = b.col;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(bx - 40, baseY - bh, 80, bh, [8, 8, 0, 0]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = INK;
    ctx.font = '900 28px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(val), bx, baseY - bh - 18);
    ctx.font = '800 25px "Trebuchet MS", sans-serif';
    ctx.fillText(b.name, bx, baseY + 36);
  });

  ctx.restore();
}

function drawMobileSampleSubtitle(ctx: CanvasRenderingContext2D, text: string) {
  ctx.save();
  ctx.font = '900 44px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 11;
  ctx.strokeStyle = '#181310';
  ctx.strokeText(text, REF_W / 2, 1650);
  ctx.fillStyle = '#FACC15';
  ctx.fillText(text, REF_W / 2, 1650);
  ctx.restore();
}

export function renderBrightToonPreviewFrame(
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
    drawToonClassroomBg(ctx, REF_W, REF_H);
    drawToonPillBadge(ctx, REF_W / 2, 158, 'YENİ ÇİZİM MOTORU · SINIF', '#2563EB');
    drawFlatDocumentCard(ctx, REF_W / 2, 528, u);

    drawBrightToonChar(
      ctx,
      392,
      1285,
      'mert',
      {
        scale: 1.05,
        facing: 1,
        lookX: u > 0.55 ? 0.45 : 0.1,
        lookY: -0.45,
        emo: u > 0.55 ? 'shocked' : 'happy',
        armPose: u > 0.55 ? 'hands_cheeks' : 'desk_rest',
        seated: true,
        talking: u > 0.08 && u < 0.45,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      688,
      1285,
      'defne',
      {
        scale: 1.05,
        facing: -1,
        lookX: -0.35,
        lookY: -0.45,
        emo: u > 0.55 ? 'sad' : 'excited',
        armPose: u > 0.55 ? 'desk_rest' : 'hands_up',
        seated: true,
        talking: false,
      },
      ct
    );
    drawToonDesk(ctx, REF_W / 2, 1270, 620);
    drawMobileSampleSubtitle(
      ctx,
      u < 0.55 ? 'Notumuz yüz görünüyordu...' : 'Bir anda kırk beşe düştü!'
    );
  } else if (sid === 2) {
    drawToonClassroomBg(ctx, REF_W, REF_H, 'DİYALOG & MİMİK');
    drawToonPillBadge(ctx, REF_W / 2, 158, 'DOĞAL ÇİZGİ & CANLI MİMİK', '#1D9A8E');

    const camZoom = lerp(1.0, 1.09, easeOutCubic(u));
    ctx.save();
    ctx.translate(REF_W / 2, 1190);
    ctx.scale(camZoom, camZoom);
    ctx.translate(-REF_W / 2, -1190);

    const defneSpeaks = u < 0.5;
    drawBrightToonChar(
      ctx,
      355,
      1475,
      'defne',
      {
        scale: 1.34,
        facing: 1,
        lookX: 0.65,
        emo: defneSpeaks ? 'excited' : 'shocked',
        armPose: defneSpeaks ? 'point' : 'hands_cheeks',
        talking: defneSpeaks,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      725,
      1475,
      'mert',
      {
        scale: 1.34,
        facing: -1,
        lookX: -0.65,
        emo: defneSpeaks ? 'thinking' : 'happy',
        armPose: defneSpeaks ? 'think_chin' : 'wave',
        talking: !defneSpeaks,
      },
      ct
    );
    ctx.restore();
    drawMobileSampleSubtitle(
      ctx,
      defneSpeaks ? 'Sadece konuşan ağız oynar,' : 'diğeri tepkiyle dinler!'
    );
  } else if (sid === 3) {
    drawToonClassroomBg(ctx, REF_W, REF_H);
    drawToonPillBadge(ctx, REF_W / 2, 158, 'KARŞILAŞTIRMA & BALON', '#D97706');
    drawFlatComparisonChart(ctx, REF_W / 2, 525, u);

    if (u > 0.25) {
      drawToonSpeechBubble(ctx, REF_W / 2, 905, 'Bu sıraya geçmeye ne dersin?', 640, 'right');
    }

    drawBrightToonChar(
      ctx,
      650,
      1475,
      'aras',
      {
        scale: 1.3,
        facing: -1,
        lookX: -0.5,
        emo: 'scheming',
        armPose: 'hold_prop',
        talking: u > 0.28 && u < 0.85,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      315,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: 1,
        lookX: 0.6,
        emo: 'shocked',
        armPose: 'arms_crossed',
        talking: false,
      },
      ct
    );
    drawMobileSampleSubtitle(ctx, 'Üstte grafik, ortada karakterler!');
  } else if (sid === 4) {
    drawToonClassroomBg(ctx, REF_W, REF_H, 'HAREKET & OTURMA');
    drawToonPillBadge(ctx, REF_W / 2, 158, 'YÜRÜME VE SIRA GEÇİŞİ', '#3A8F3D');

    const walkingPhase = u < 0.55;
    const walkT = clamp(u / 0.55);
    const canX = walkingPhase ? lerp(175, 540, easeOutCubic(walkT)) : 540;

    if (walkingPhase) {
      drawToonDesk(ctx, 540, 1270, 420);
      drawBrightToonChar(
        ctx,
        canX,
        1475,
        'can',
        {
          scale: 1.24,
          facing: 1,
          lookX: 0.5,
          emo: 'happy',
          armPose: 'idle',
          walking: true,
        },
        ct
      );
    } else {
      drawBrightToonChar(
        ctx,
        540,
        1285,
        'can',
        {
          scale: 1.24,
          facing: 1,
          lookX: 0,
          emo: u > 0.78 ? 'shocked' : 'sleeping',
          armPose: u > 0.78 ? 'hands_up' : 'desk_rest',
          seated: true,
          sweat: u > 0.78,
        },
        ct
      );
      drawToonDesk(ctx, 540, 1270, 420);
      if (u > 0.78) {
        drawToonPillBadge(ctx, 540, 825, '!! UYANDI !!', '#DC2626');
      }
    }
    drawMobileSampleSubtitle(
      ctx,
      walkingPhase ? 'Sıraya yürüyüp geçer,' : 'oturunca doğal poz alır.'
    );
  } else if (sid === 5) {
    drawToonHomeLivingRoomBg(ctx, REF_W, REF_H);
    drawToonPillBadge(ctx, REF_W / 2, 158, 'EV SALONU · AYNI ÇİZGİ DİLİ', '#B91C1C');

    drawBrightToonChar(
      ctx,
      365,
      1475,
      'mert',
      {
        scale: 1.3,
        facing: 1,
        lookX: 0.6,
        emo: 'thinking',
        armPose: 'think_chin',
        talking: u < 0.5,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      715,
      1475,
      'defne',
      {
        scale: 1.3,
        facing: -1,
        lookX: -0.6,
        emo: u > 0.5 ? 'excited' : 'happy',
        armPose: u > 0.5 ? 'hands_up' : 'wave',
        talking: u >= 0.5,
      },
      ct
    );
    drawMobileSampleSubtitle(ctx, 'Mekan değişir ama stil hiç bozulmaz!');
  } else {
    drawToonClassroomBg(ctx, REF_W, REF_H, 'ÖZGÜN KADRO');
    drawToonPillBadge(ctx, REF_W / 2, 158, 'TUTARLI ORANLAR & KARAKTERLER', '#16A34A');

    drawBrightToonChar(ctx, 185, 1475, 'mudur', { scale: 0.96, facing: 1, emo: 'happy', armPose: 'idle' }, ct);
    drawBrightToonChar(ctx, 355, 1475, 'selin_hoca', { scale: 0.96, facing: 1, emo: 'happy', armPose: 'point', talking: true }, ct);
    drawBrightToonChar(ctx, 525, 1475, 'mert', { scale: 0.96, facing: -1, emo: 'happy', armPose: 'wave' }, ct);
    drawBrightToonChar(ctx, 695, 1475, 'defne', { scale: 0.96, facing: -1, emo: 'excited', armPose: 'hands_up' }, ct);
    drawBrightToonChar(ctx, 865, 1475, 'aras', { scale: 0.96, facing: -1, emo: 'scheming', armPose: 'arms_crossed' }, ct);

    drawMobileSampleSubtitle(ctx, 'Onaylıyorsan ilk hikayemizi seçelim!');
  }

  ctx.restore();
}

export function renderBrightToonPreviewCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = REF_W;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  renderBrightToonPreviewFrame(ctx, REF_W, REF_H, 4.1, phrases, duration);

  // Flat solid top banner
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, REF_W, 245);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 245);
  ctx.lineTo(REF_W, 245);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 78px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 15;
  ctx.strokeStyle = INK;
  ctx.strokeText('YENİ ÇİZİM STİLİ', REF_W / 2, 125);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('YENİ ÇİZİM STİLİ', REF_W / 2, 125);
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.92);
}
