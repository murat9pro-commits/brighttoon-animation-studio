import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  drawBrightToonChar,
  drawToonClassroomBg,
  drawToonDesk,
  drawToonPillBadge,
  drawToonSpeechBubble,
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

function drawTopEvidenceBoard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  title: string,
  subLabel: string,
  accent: string,
  popU = 1
) {
  const sc = easeOutBack(clamp(popU / 0.18));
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

function drawExamPaperCard(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  opts: {
    studentName: string;
    scoreText: string;
    isPass: boolean;
    showSolvedLines: boolean;
    highlightRuleOne: boolean;
    highlightSweep?: number;
    scale?: number;
    stampPulse?: number;
  }
) {
  const sc = opts.scale ?? 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);

  // Subtle flat drop shadow
  ctx.fillStyle = 'rgba(35, 26, 22, 0.14)';
  ctx.beginPath();
  ctx.roundRect(-210 + 8, -245 + 10, 420, 490, 14);
  ctx.fill();

  // Paper body
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(-210, -245, 420, 490, 14);
  ctx.fill();
  ctx.stroke();

  // Header
  ctx.fillStyle = INK;
  ctx.font = '900 26px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SINAV KAĞIDI', -180, -196);
  ctx.font = '700 21px "Trebuchet MS", sans-serif';
  ctx.fillStyle = '#475569';
  ctx.fillText(`Ad: ${opts.studentName}`, -180, -160);

  // Rule 1 Strip — subtly visible at 00:00 (rewatch Easter egg!) and highlighted in Scenes 5 & 7!
  if (opts.highlightRuleOne) {
    const sweep = clamp(opts.highlightSweep ?? 1);
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(-188, -138, 376, 56, 8);
    ctx.fill();
    if (sweep > 0.02) {
      ctx.fillStyle = '#FEF08A';
      ctx.beginPath();
      ctx.roundRect(-186, -136, 372 * sweep, 52, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#D97706';
    ctx.beginPath();
    ctx.roundRect(-188, -138, 376, 56, 8);
    ctx.stroke();

    ctx.fillStyle = '#991B1B';
    ctx.font = '900 17px "Trebuchet MS", sans-serif';
    ctx.fillText('1) Hiçbir soruyu çözmeyin,', -176, -114);
    ctx.fillText('   sadece adınızı yazıp verin!', -176, -92);
  } else {
    // Authentic fine print at top of exam paper even at 00:00!
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-186, -135, 372, 46, 6);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#64748B';
    ctx.font = '700 13.5px "Trebuchet MS", sans-serif';
    ctx.fillText('1) Hiçbir soruyu çözmeyin, sadece adınızı yazın!', -176, -108);
  }

  // Questions 1..5
  for (let i = 0; i < 5; i++) {
    const ry = -46 + i * 54;
    ctx.fillStyle = '#64748B';
    ctx.font = '700 22px sans-serif';
    ctx.fillText(`${i + 1})`, -180, ry + 6);

    ctx.fillStyle = opts.showSolvedLines ? '#CBD5E1' : '#F1F5F9';
    ctx.beginPath();
    ctx.roundRect(-142, ry - 7, 232, 14, 7);
    ctx.fill();

    if (opts.showSolvedLines) {
      ctx.strokeStyle = '#16A34A';
      ctx.lineWidth = 3.8;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(118, ry);
      ctx.lineTo(130, ry + 10);
      ctx.lineTo(150, ry - 10);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#94A3B8';
      ctx.font = '700 18px sans-serif';
      ctx.fillText('BOŞ', 120, ry + 5);
    }
  }

  // Score Stamp with optional beat pulse
  const stampScale = opts.stampPulse ?? 1;
  ctx.save();
  ctx.translate(122, -182);
  ctx.scale(stampScale, stampScale);
  const col = opts.isPass ? '#16A34A' : '#DC2626';
  ctx.strokeStyle = col;
  ctx.lineWidth = 4.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 54, 34, -0.06, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = col;
  ctx.font = '900 44px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(opts.scoreText, 0, 2);
  ctx.restore();

  ctx.restore();
}

function drawRuleRevealSpotlightCard(ctx: CanvasRenderingContext2D, cx: number, cy: number, u: number) {
  const sc = easeOutBack(clamp(u / 0.16));
  const beatScale = u > 0.58 ? 1 + 0.03 * Math.sin((u - 0.58) * 14) : 1;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc * beatScale, sc * beatScale);

  // Drop shadow
  ctx.fillStyle = 'rgba(35, 26, 22, 0.18)';
  ctx.beginPath();
  ctx.roundRect(-430 + 9, -155 + 11, 860, 310, 18);
  ctx.fill();

  // White card with bright yellow highlighter block
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(-430, -155, 860, 310, 18);
  ctx.fill();
  ctx.stroke();

  const sweep = easeOutCubic(clamp((u - 0.06) / 0.28));
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.roundRect(-396, -86, 792, 178, 14);
  ctx.fill();

  ctx.fillStyle = '#FEF08A';
  ctx.beginPath();
  ctx.roundRect(-396, -86, 792 * sweep, 178, 14);
  ctx.fill();

  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.roundRect(-396, -86, 792, 178, 14);
  ctx.stroke();

  ctx.fillStyle = '#DC2626';
  ctx.font = '900 32px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MADDE 1 · OKUMA TESTİ', 0, -116);

  ctx.fillStyle = INK;
  ctx.font = '900 40px "Trebuchet MS", sans-serif';
  ctx.fillText('"Hiçbir soruyu çözmeyin,', 0, -24);
  ctx.fillText('sadece adınızı yazıp verin!"', 0, 34);

  if (u > 0.58) {
    ctx.fillStyle = '#DC2626';
    ctx.font = '900 28px "Trebuchet MS", sans-serif';
    ctx.fillText('⬆️ 00:00’DA EKRANDA YAZIYORDU!', 0, 124);
  }

  ctx.restore();
}

export function renderBrightSinifSifirYuzFrame(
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
    // HOOK [00:00 - 5.66]: 4 micro-beats (~1.2s each) — zero static frames > 1s!
    // Beat 1 (u<0.32): Punch-in left on Mert 0 paper
    // Beat 2 (0.32..0.68): Camera pans right to sleeping Berkecan 100 paper
    // Beat 3 (0.68..1.0): Snap back + zoom push on "NASIL TEK ONA 100?!"
    drawToonClassroomBg(ctx, REF_W, REF_H);

    let camZoom = 1.04;
    let camPanX = 0;
    let badgeText = 'BİRİNCİ: 0 ❌  ·  BERKECAN: 100 💯';
    let badgeCol = '#DC2626';

    if (u < 0.32) {
      const b = easeOutCubic(u / 0.32);
      camZoom = lerp(1.06, 1.11, b);
      camPanX = lerp(42, 24, b);
    } else if (u < 0.68) {
      const b = easeOutCubic((u - 0.32) / 0.36);
      camZoom = lerp(1.09, 1.12, b);
      camPanX = lerp(-18, -46, b);
      badgeText = 'BÜTÜN YIL UYUDU → NOT: 100?! 😴';
      badgeCol = '#16A34A';
    } else {
      const b = easeOutBack((u - 0.68) / 0.2);
      camZoom = lerp(1.03, 1.08, clamp(b));
      camPanX = 0;
      badgeText = 'NASIL TEK ONA 100 VERDİ?! 🤯';
      badgeCol = '#D97706';
    }

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, 0, 960);

    const pop = easeOutBack(clamp(u / 0.14));
    const mertPaperPulse = u < 0.32 ? 1.05 + 0.04 * Math.sin(u * 30) : 0.92;
    const berkPaperPulse = u >= 0.32 && u < 0.68 ? 1.06 + 0.04 * Math.sin(u * 26) : 0.92;

    drawExamPaperCard(ctx, 290, 490, {
      studentName: 'Mert (1.)',
      scoreText: '0',
      isPass: false,
      showSolvedLines: true,
      highlightRuleOne: false,
      scale: mertPaperPulse * pop,
      stampPulse: u < 0.32 ? 1.12 : 1.0,
    });
    drawExamPaperCard(ctx, 790, 490, {
      studentName: 'Berkecan',
      scoreText: '100',
      isPass: true,
      showSolvedLines: false,
      highlightRuleOne: false,
      scale: berkPaperPulse * pop,
      stampPulse: u >= 0.32 && u < 0.68 ? 1.14 : 1.0,
    });

    drawBrightToonChar(
      ctx,
      340,
      1285,
      'mert',
      {
        scale: 1.08,
        facing: 1,
        lookX: u < 0.32 ? -0.1 : 0.55,
        lookY: u > 0.68 ? -0.55 : -0.35,
        emo: u > 0.68 ? 'angry' : 'shocked',
        armPose: u > 0.68 ? 'hands_up' : 'hands_cheeks',
        seated: true,
        sweat: true,
        talking: (lt > 0.1 && lt < 3.76) || (lt > 4.06 && lt < 5.42),
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      740,
      1285,
      'can',
      {
        scale: 1.08,
        facing: -1,
        emo: 'sleeping',
        armPose: 'desk_rest',
        seated: true,
        talking: false,
      },
      ct
    );
    drawToonDesk(ctx, REF_W / 2, 1270, 680);

    // Floating Zzz over sleeping Berkecan
    ctx.save();
    ctx.fillStyle = '#2563EB';
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 6;
    ctx.font = '900 44px "Trebuchet MS", sans-serif';
    const zBob = Math.sin(ct * 4.5) * 10;
    ctx.strokeText('Zzz...', 785, 975 + zBob);
    ctx.fillText('Zzz...', 785, 975 + zBob);
    ctx.restore();

    ctx.restore();
    drawToonPillBadge(ctx, REF_W / 2, 132, badgeText, badgeCol);
  } else if (sid === 2) {
    // [5.66 - 10.71] Detective check: 3 dynamic beats every ~1.3s
    drawToonClassroomBg(ctx, REF_W, REF_H, 'KOPYA KONTROLÜ');

    let camZoom = 1.02;
    let camPanX = 0;
    if (u < 0.34) {
      const b = easeOutCubic(u / 0.34);
      camZoom = lerp(1.04, 1.11, b);
      camPanX = lerp(55, 25, b);
    } else if (u < 0.7) {
      const b = easeOutCubic((u - 0.34) / 0.36);
      camZoom = lerp(1.06, 1.13, b);
      camPanX = lerp(-10, -58, b);
    } else {
      const b = easeOutBack((u - 0.7) / 0.18);
      camZoom = lerp(1.03, 1.09, clamp(b));
      camPanX = 0;
    }

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, 0, 1180);

    drawBrightToonChar(
      ctx,
      305,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: 1,
        lookX: u < 0.34 ? 0.55 : 0.85,
        emo: u > 0.68 ? 'shocked' : 'thinking',
        armPose: u > 0.68 ? 'hands_up' : 'think_chin',
        sweat: u > 0.68,
        talking: lt > 0.25 && lt < 4.78,
      },
      ct
    );

    drawBrightToonChar(
      ctx,
      735,
      1285,
      'can',
      {
        scale: 1.08,
        facing: -1,
        lookX: -0.35,
        emo: u > 0.55 ? 'scheming' : 'happy',
        armPose: 'desk_rest',
        seated: true,
      },
      ct
    );
    drawToonDesk(ctx, 735, 1270, 410);
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      140,
      u < 0.45 ? 'KOPYA MI ÇEKTİ?! 🔍' : u < 0.72 ? 'SIRA KONTROLÜ: KOPYA YOK!' : 'SIRASI BOMBOŞTU! 🤯',
      u < 0.45 ? '#D97706' : '#16A34A'
    );

    if (u > 0.36) {
      drawTopEvidenceBoard(
        ctx,
        REF_W / 2,
        295,
        u < 0.72 ? 'KOPYA TARAMASI: %0' : 'KALEM YOK · KİTAP YOK · BOMBOŞ!',
        u < 0.72 ? 'Sırada tek bir not bile bulunamadı' : 'Buna rağmen 100 nasıl aldı?!',
        '#16A34A',
        (u - 0.36) / 0.2
      );
    }

    drawToonSpeechBubble(
      ctx,
      375,
      920,
      u < 0.5 ? 'Kopya mı çekti acaba?' : 'Yok! Sırası bomboştu!',
      315,
      'left'
    );
  } else if (sid === 3) {
    // [10.71 - 16.04] Mert protests to Teacher with camera shake & red stamp beats
    drawToonClassroomBg(ctx, REF_W, REF_H);

    const shake = u < 0.22 ? Math.sin(lt * 46) * 10 * (1 - u / 0.22) : 0;
    const camZoom =
      u < 0.38
        ? lerp(1.06, 1.11, easeOutCubic(u / 0.38))
        : u < 0.72
          ? lerp(1.11, 1.03, easeOutCubic((u - 0.38) / 0.34))
          : lerp(1.03, 1.09, easeOutCubic((u - 0.72) / 0.28));
    const camPanX = u < 0.38 ? 34 : u < 0.72 ? -30 : 0;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX + shake, 0, 1140);

    drawExamPaperCard(ctx, REF_W / 2, 470, {
      studentName: 'Mert (1.)',
      scoreText: '0',
      isPass: false,
      showSolvedLines: true,
      highlightRuleOne: false,
      scale: 0.86,
      stampPulse: u > 0.65 ? 1 + 0.14 * Math.abs(Math.sin(lt * 6)) : 1,
    });

    drawBrightToonChar(
      ctx,
      335,
      1475,
      'mert',
      {
        scale: 1.28,
        facing: 1,
        lookX: 0.7,
        emo: u > 0.62 ? 'shocked' : 'angry',
        armPose: u > 0.45 ? 'point' : 'hands_up',
        sweat: true,
        talking: lt > 0.28 && lt < 5.05,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      745,
      1475,
      'mudur',
      {
        scale: 1.32,
        facing: -1,
        lookX: -0.65,
        emo: u > 0.55 ? 'scheming' : 'thinking',
        armPose: 'arms_crossed',
        talking: false,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      140,
      u < 0.45 ? 'HOCAM İTİRAZ EDİYORUM! ✋' : 'HEPSİ DOĞRU → NOT: 0?! ❌',
      '#DC2626'
    );
    drawToonSpeechBubble(
      ctx,
      415,
      915,
      u < 0.45 ? 'Hocam itiraz ediyorum!' : 'Hepsini çözdüm, nasıl sıfır?!',
      345,
      'left'
    );
  } else if (sid === 4) {
    // [16.04 - 21.18] Berkecan yawns & brags with live 00:05 stopwatch + zoom beats
    drawToonClassroomBg(ctx, REF_W, REF_H, '5 SANİYE REKORU');

    const secCounter = clamp(Math.ceil(u * 5), 1, 5);
    const camZoom =
      u < 0.35
        ? lerp(1.02, 1.1, easeOutCubic(u / 0.35))
        : u < 0.72
          ? lerp(1.1, 1.05, easeOutCubic((u - 0.35) / 0.37))
          : lerp(1.05, 1.12, easeOutCubic((u - 0.72) / 0.28));
    const camPanX = u < 0.35 ? -44 : u < 0.72 ? -24 : 30;

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, 0, 1180);

    drawBrightToonChar(
      ctx,
      325,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: 1,
        lookX: 0.7,
        emo: u > 0.5 ? 'angry' : 'shocked',
        armPose: u > 0.5 ? 'hands_up' : 'hands_cheeks',
        sweat: true,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      735,
      1475,
      'can',
      {
        scale: 1.32,
        facing: -1,
        lookX: -0.65,
        emo: u > 0.45 ? 'happy' : 'scheming',
        armPose: u > 0.45 ? 'wave' : 'think_chin',
        talking: lt > 0.3 && lt < 4.95,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 140, `⏱️ SÜRE: SADECE ${secCounter} SANİYE!`, '#1D9A8E');
    drawTopEvidenceBoard(
      ctx,
      REF_W / 2,
      295,
      u < 0.5 ? 'KALEM HARCAMA: 0 SANİYE' : `BERKECAN REKORU: 00:0${secCounter} ⚡`,
      u < 0.5 ? 'Mert 40 dakika ter döktü...' : 'Adını yazıp kağıdı bıraktı!',
      '#1D9A8E',
      1
    );
    drawToonSpeechBubble(
      ctx,
      645,
      910,
      u < 0.45 ? 'Boşuna kalem harcamışsın...' : 'Ben sadece 5 saniye sürdüm!',
      725,
      'right'
    );
  } else if (sid === 5) {
    // [21.18 - 25.91] Teacher explains calmly while yellow highlighter sweeps across Line 1!
    drawToonClassroomBg(ctx, REF_W, REF_H);

    const camZoom =
      u < 0.45
        ? lerp(1.0, 1.07, easeOutCubic(u / 0.45))
        : lerp(1.07, 1.12, easeOutCubic((u - 0.45) / 0.55));
    const camPanY = u > 0.45 ? lerp(0, 65, easeOutCubic((u - 0.45) / 0.55)) : 0;

    ctx.save();
    applySceneCamera(ctx, camZoom, 0, camPanY, 820);

    drawExamPaperCard(ctx, REF_W / 2, 470, {
      studentName: 'Sınav',
      scoreText: '100',
      isPass: true,
      showSolvedLines: false,
      highlightRuleOne: true,
      highlightSweep: easeOutCubic(clamp((u - 0.25) / 0.5)),
      scale: 0.9,
    });

    drawBrightToonChar(
      ctx,
      350,
      1475,
      'mudur',
      {
        scale: 1.32,
        facing: 1,
        lookX: 0.55,
        lookY: u > 0.5 ? -0.35 : 0,
        emo: u > 0.55 ? 'scheming' : 'happy',
        armPose: 'point',
        talking: (lt > 0.2 && lt < 0.78) || (lt > 1.15 && lt < 4.5),
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      735,
      1475,
      'mert',
      {
        scale: 1.24,
        facing: -1,
        lookX: -0.65,
        emo: 'shocked',
        armPose: u > 0.55 ? 'hands_cheeks' : 'idle',
        sweat: true,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      140,
      u < 0.5 ? 'HOCADAN ŞOK İPUCU 📖' : 'KAĞIDIN EN TEPESİNE BAK! 👀',
      '#2563EB'
    );
    drawToonSpeechBubble(ctx, 430, 915, 'En tepedeki ilk maddeyi okusaydınız.', 360, 'left');
  } else if (sid === 6) {
    // [25.91 - 27.41] Rapid snap panic close-up on Mert: "Ne yazıyordu ki orda?!"
    drawToonClassroomBg(ctx, REF_W, REF_H);

    const snapZoom = lerp(1.1, 1.28, easeOutCubic(u));
    const microShake = Math.sin(lt * 55) * 8;
    ctx.save();
    applySceneCamera(ctx, snapZoom, microShake, 0, 1180);

    drawBrightToonChar(
      ctx,
      REF_W / 2,
      1495,
      'mert',
      {
        scale: 1.46,
        facing: 1,
        lookX: 0,
        lookY: -0.35,
        emo: 'shocked',
        armPose: 'hands_cheeks',
        sweat: true,
        talking: lt > 0.24 && lt < 1.32,
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(ctx, REF_W / 2, 140, 'MADDE 1 NEYDİ?! 😱', '#DC2626');
    drawToonSpeechBubble(ctx, REF_W / 2, 760, 'Ne yazıyordu ki orda?!', REF_W / 2, 'center');
  } else {
    // [27.41 - 34.10] FINALE: Giant Rule 1 Reveal + Rewatch Hook ("00:00'da bile yazıyordu!")
    drawToonClassroomBg(ctx, REF_W, REF_H);

    let camZoom = 1.02;
    let camPanX = 0;
    if (u < 0.35) {
      camZoom = lerp(1.0, 1.07, easeOutCubic(u / 0.35));
    } else if (u < 0.68) {
      camZoom = lerp(1.07, 1.02, easeOutCubic((u - 0.35) / 0.33));
      camPanX = -20;
    } else {
      camZoom = lerp(1.02, 1.1, easeOutCubic((u - 0.68) / 0.32));
      camPanX = 0;
    }

    ctx.save();
    applySceneCamera(ctx, camZoom, camPanX, 0, 900);

    drawRuleRevealSpotlightCard(ctx, REF_W / 2, 430, u);

    drawBrightToonChar(
      ctx,
      235,
      1475,
      'mudur',
      {
        scale: 1.18,
        facing: 1,
        lookX: 0.45,
        emo: u > 0.62 ? 'happy' : 'scheming',
        armPose: 'point',
        talking: lt > 0.2 && lt < 6.32,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      545,
      1475,
      'mert',
      {
        scale: 1.12,
        facing: -1,
        lookX: -0.45,
        emo: u > 0.55 ? 'shocked' : 'sad',
        armPose: 'hands_cheeks',
        sweat: true,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      850,
      1475,
      'can',
      {
        scale: 1.12,
        facing: -1,
        lookX: -0.5,
        emo: 'excited',
        armPose: 'wave',
      },
      ct
    );
    ctx.restore();

    drawToonPillBadge(
      ctx,
      REF_W / 2,
      136,
      u < 0.58 ? 'BU BİR OKUMA TESTİYDİ! 😂' : '🔁 00:00’A BAK! İLK SANİYEDE VARDI!',
      u < 0.58 ? '#16A34A' : '#D97706'
    );
    drawToonSpeechBubble(
      ctx,
      355,
      920,
      u < 0.55 ? 'Sadece adınızı yazıp verin!' : 'İlk saniyede bile ekranda yazıyordu!',
      250,
      'left'
    );
  }

  ctx.restore();
}

export function renderBrightSinifSifirYuzCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = REF_W;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  renderBrightSinifSifirYuzFrame(ctx, REF_W, REF_H, 1.2, phrases, duration);

  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, REF_W, 260);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, 260);
  ctx.lineTo(REF_W, 260);
  ctx.stroke();

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 74px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 16;
  ctx.strokeStyle = INK;
  ctx.strokeText('BİRİNCİYE 0 ❌', REF_W / 2, 95);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('BİRİNCİYE 0 ❌', REF_W / 2, 95);

  ctx.font = '900 66px "Trebuchet MS", sans-serif';
  ctx.strokeText('UYUYANA 100 💯?!', REF_W / 2, 188);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('UYUYANA 100 💯?!', REF_W / 2, 188);
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.92);
}
