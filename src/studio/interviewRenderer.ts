import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  drawSpeechThoughtBubble,
  drawStamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const APPLICANT_CFG: CharConfig = {
  id: 'job_applicant',
  skin: 'fair',
  outfit: 'suit',
  torsoColor: '#1E3A8A',
  torsoShadow: '#172554',
  tieColor: '#F59E0B',
  hair: 'short',
  hairColor: '#241B17',
};

const KOC_HR_CFG: CharConfig = {
  id: 'koc_hr',
  skin: 'tan',
  outfit: 'suit',
  torsoColor: '#334155',
  torsoShadow: '#1E293B',
  tieColor: '#DC2626',
  hair: 'slick',
  hairColor: '#292524',
  glasses: true,
};

const SABANCI_HR_CFG: CharConfig = {
  id: 'sabanci_hr',
  skin: 'olive',
  outfit: 'suit',
  torsoColor: '#475569',
  torsoShadow: '#334155',
  tieColor: '#2563EB',
  hair: 'bald',
  hairColor: '#57534E',
  glasses: true,
  moustache: true,
};

const KAMU_DIRECTOR_CFG: CharConfig = {
  id: 'kamu_director',
  skin: 'tan',
  outfit: 'suit',
  torsoColor: '#574132',
  torsoShadow: '#3B2B20',
  tieColor: '#B91C1C',
  hair: 'slick',
  hairColor: '#6B7280',
  moustache: true,
};

function drawWallClock(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  hourValue: number,
  highlightWindow: boolean
) {
  ctx.save();
  ctx.translate(cx, cy);

  // Soft shadow
  ctx.fillStyle = 'rgba(24,22,27,0.18)';
  ctx.beginPath();
  ctx.arc(8, 10, radius, 0, Math.PI * 2);
  ctx.fill();

  // Outer bezel
  ctx.fillStyle = PALETTE.WHITE;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Gold highlight wedge between 9 and 10 during punchline!
  if (highlightWindow) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.48)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    // 9 o'clock = PI rad, 10 o'clock = PI + PI/6 rad
    ctx.arc(0, 0, radius - 10, Math.PI, Math.PI + Math.PI / 6);
    ctx.closePath();
    ctx.fill();
  }

  // Hour ticks
  for (let i = 0; i < 12; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / 12;
    const inner = i % 3 === 0 ? radius - 22 : radius - 14;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = i % 3 === 0 ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * (radius - 6), Math.sin(a) * (radius - 6));
    ctx.stroke();
  }

  // 9 and 10 numerals clearly readable
  ctx.fillStyle = PALETTE.INK;
  ctx.font = '900 22px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('12', 0, -radius + 32);
  ctx.fillText('9', -radius + 30, 0);
  ctx.fillText('10', -radius * 0.62, -radius * 0.36);

  // Minute hand (sweeps full turn per hour)
  const minAngle = -Math.PI / 2 + (hourValue % 1) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.RED;
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(minAngle) * (radius - 26), Math.sin(minAngle) * (radius - 26));
  ctx.stroke();

  // Hour hand
  const hrAngle = -Math.PI / 2 + (hourValue / 12) * Math.PI * 2;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(Math.cos(hrAngle) * (radius - 44), Math.sin(hrAngle) * (radius - 44));
  ctx.stroke();

  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.arc(0, 0, 7, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawTurkishTeaGlass(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  pop: number,
  t: number
) {
  if (pop <= 0.01) return;
  const sc = pop < 1 ? easeOutBack(pop) : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);

  // Saucer
  ctx.fillStyle = '#E2E8F0';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 8, 34, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Tulip glass silhouette with crimson tea
  ctx.fillStyle = '#991B1B';
  ctx.beginPath();
  ctx.moveTo(-18, -42);
  ctx.quadraticCurveTo(-12, -22, -16, -6);
  ctx.quadraticCurveTo(-15, 6, 0, 6);
  ctx.quadraticCurveTo(15, 6, 16, -6);
  ctx.quadraticCurveTo(12, -22, 18, -42);
  ctx.closePath();
  ctx.fill();

  // Glass outline + rim
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.moveTo(-20, -48);
  ctx.quadraticCurveTo(-12, -22, -16, -6);
  ctx.quadraticCurveTo(-15, 6, 0, 6);
  ctx.quadraticCurveTo(15, 6, 16, -6);
  ctx.quadraticCurveTo(12, -22, 20, -48);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(0, -48, 20, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#7F1D1D';
  ctx.fill();
  ctx.stroke();

  // Animated steam wisps
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3.5;
  [-7, 6].forEach((sx, idx) => {
    const wave = Math.sin(t * 4.2 + idx * 1.7) * 5;
    ctx.beginPath();
    ctx.moveTo(sx, -56);
    ctx.quadraticCurveTo(sx + wave, -72, sx - wave * 0.7, -88);
    ctx.stroke();
  });

  ctx.restore();
}

function drawGraduationIntroBadge(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  u: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Cream postcard with flight arc ABD -> İNGİLTERE -> TR
  ctx.fillStyle = PALETTE.CREAM;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-360, -130, 720, 260, 24);
  ctx.fill();
  ctx.stroke();

  // Dashed flight curve
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#2563EB';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-260, 40);
  ctx.quadraticCurveTo(0, -110, 260, 40);
  ctx.stroke();
  ctx.setLineDash([]);

  // Plane gliding along curve
  const px = lerp(-260, 260, clamp(u * 1.35));
  const py = 40 - Math.sin(clamp(u * 1.35) * Math.PI) * 75;
  ctx.save();
  ctx.translate(px, py);
  ctx.fillStyle = PALETTE.RED;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-24, -8);
  ctx.lineTo(28, 0);
  ctx.lineTo(-24, 12);
  ctx.lineTo(-14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ABD & İNGİLTERE tags
  ctx.fillStyle = '#1E3A8A';
  ctx.font = '900 32px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('ABD LİSANS', -220, 82);
  ctx.fillStyle = '#991B1B';
  ctx.fillText('İNGİLTERE MASTER', 0, -68);
  ctx.fillStyle = '#15803D';
  ctx.fillText('TÜRKİYE', 235, 82);

  // Small grad cap icon top-left
  ctx.save();
  ctx.translate(-220, -45);
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(44, -8);
  ctx.lineTo(0, 8);
  ctx.lineTo(-44, -8);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-20, 4, 40, 18);
  ctx.restore();

  ctx.restore();
}

function drawOfficeStage(
  ctx: CanvasRenderingContext2D,
  mode: 'koc' | 'sabanci' | 'kamu',
  clockHour: number,
  highlightClock: boolean
) {
  if (mode === 'koc' || mode === 'sabanci') {
    // Sleek corporate holding glass office
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 1465);
    wallGrad.addColorStop(0, mode === 'koc' ? '#E2E8F0' : '#DBEAFE');
    wallGrad.addColorStop(1, mode === 'koc' ? '#CBD5E1' : '#BFDBFE');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-350, -350, REF_W + 700, 1850);

    // Tall skyline window behind desk
    ctx.fillStyle = '#93C5FD';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 7;
    ctx.fillRect(140, 180, 800, 740);
    ctx.strokeRect(140, 180, 800, 740);

    // Skyscraper silhouettes outside
    ctx.fillStyle = '#60A5FA';
    [190, 310, 480, 650, 780].forEach((bx, idx) => {
      const bh = 320 + (idx % 3) * 110;
      ctx.fillRect(bx, 920 - bh, 95, bh);
    });

    // Window mullions
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(540, 180);
    ctx.lineTo(540, 920);
    ctx.moveTo(140, 560);
    ctx.lineTo(940, 560);
    ctx.stroke();

    // Corporate Plaque Sign centered high
    ctx.fillStyle = mode === 'koc' ? '#991B1B' : '#1E3A8A';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(245, 235, 590, 96, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = PALETTE.WHITE;
    ctx.font = '900 46px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(mode === 'koc' ? 'KOÇ HOLDİNG' : 'SABANCI HOLDİNG', 540, 286);

    // Sleek carpet floor
    ctx.fillStyle = '#475569';
    ctx.fillRect(-350, 1465, REF_W + 700, 700);
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-350, 1465);
    ctx.lineTo(REF_W + 350, 1465);
    ctx.stroke();
  } else {
    // Classic warm Turkish Public Institution office ("KAMU KURUMU")
    const wallGrad = ctx.createLinearGradient(0, 0, 0, 1465);
    wallGrad.addColorStop(0, '#F5E8C7');
    wallGrad.addColorStop(1, '#E6CFA0');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(-350, -350, REF_W + 700, 1850);

    // Classic oak wood wainscoting
    ctx.fillStyle = '#85522F';
    ctx.fillRect(-350, 1110, REF_W + 700, 360);
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-350, 1110);
    ctx.lineTo(REF_W + 350, 1110);
    ctx.stroke();

    // Official Plaque ("T.C. KAMU KURUMU") on top-left/center
    ctx.fillStyle = '#B91C1C';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(145, 225, 515, 92, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.CREAM;
    ctx.font = '900 42px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KAMU KURUMU · İK', 402, 273);

    // Framed subtle portrait silhouette on left wall
    ctx.fillStyle = '#FFFDF5';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 10;
    ctx.fillRect(160, 415, 210, 260);
    ctx.strokeRect(160, 415, 210, 260);
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.arc(265, 515, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.roundRect(210, 565, 110, 95, 36);
    ctx.fill();

    // Prominent analog wall clock on right wall!
    drawWallClock(ctx, 795, 480, 148, clockHour, highlightClock);

    // Warm parquet floor
    ctx.fillStyle = '#9A6B42';
    ctx.fillRect(-350, 1465, REF_W + 700, 700);
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(-350, 1465);
    ctx.lineTo(REF_W + 350, 1465);
    ctx.stroke();
  }
}

function drawDeskForeground(
  ctx: CanvasRenderingContext2D,
  mode: 'koc' | 'sabanci' | 'kamu',
  cvGlow: number,
  stampAge: number | null
) {
  // Interview desk positioned under HR on the right so applicant stands cleanly on the left
  const deskX = 430;
  const deskY = 1225;
  const deskW = 520;
  const deskH = 240;

  ctx.fillStyle = mode === 'kamu' ? '#6D3B1B' : '#334155';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(deskX, deskY, deskW, deskH);
  ctx.strokeRect(deskX, deskY, deskW, deskH);

  ctx.fillStyle = mode === 'kamu' ? '#854D27' : '#475569';
  ctx.fillRect(deskX - 18, deskY - 26, deskW + 36, 32);
  ctx.strokeRect(deskX - 18, deskY - 26, deskW + 36, 32);

  // CV Document lying on desk
  ctx.save();
  ctx.translate(585, deskY - 34);
  ctx.fillStyle = cvGlow > 0.2 ? '#FEF08A' : PALETTE.WHITE;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-75, -18, 150, 26, 4);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  if (stampAge !== null && stampAge >= 0) {
    drawStamp(ctx, 'RED!', 620, 1110, stampAge, -12, PALETTE.RED);
  }
}

export function renderJobInterviewFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  _totalDuration: number
) {
  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  let pIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (t < phrases[i].end) {
      pIdx = i;
      break;
    }
  }
  const active = phrases[pIdx];
  const shotId = active.shotId;
  const lt = Math.max(0, t - active.start);
  const u = clamp(lt / Math.max(0.25, active.end - active.start));

  // Determine active company & clock state
  const officeMode: 'koc' | 'sabanci' | 'kamu' =
    shotId <= 4 ? 'koc' : shotId === 5 ? 'sabanci' : 'kamu';

  let clockHour = 9.0;
  if (shotId === 10) {
    clockHour = lerp(9.0, 10.0, easeInOutCubic(clamp((u - 0.3) / 0.35)));
  } else if (shotId >= 11) {
    clockHour = 10.0;
  }

  // Dynamic comedic camera framing & stamp micro-shake
  let camScale = 1.0;
  let camX = 0;
  let camY = 0;

  if (shotId === 1) {
    camScale = lerp(0.95, 1.04, u);
  } else if (shotId === 2) {
    camScale = 1.1;
    camY = -40;
  } else if (shotId === 3 || shotId === 8) {
    // Tight awkward whisper framing
    camScale = lerp(1.12, 1.32, easeOutCubic(clamp(u * 1.4)));
    camX = 35;
    camY = -120;
  } else if (shotId === 4) {
    camScale = 1.24;
    camX = -90;
    camY = -60;
    if (u > 0.38 && u < 0.56) {
      camX += Math.sin(t * 75) * 14;
      camY += Math.cos(t * 68) * 10;
    }
  } else if (shotId === 5) {
    camScale = 1.14;
    camY = -40;
    if (u > 0.76 && u < 0.92) {
      camX += Math.sin(t * 75) * 14;
      camY += Math.cos(t * 68) * 10;
    }
  } else if (shotId === 6) {
    camScale = lerp(1.02, 1.2, easeOutCubic(clamp(u * 1.4)));
    camX = -50;
    camY = -50;
  } else if (shotId === 7) {
    camScale = 1.12;
    camY = 20;
  } else if (shotId === 9) {
    // Close-up on thinking director + wall clock
    camScale = 1.32;
    camX = -150;
    camY = 40;
  } else if (shotId === 10) {
    // Focus wall clock spinning 9 -> 10
    camScale = lerp(1.22, 1.42, clamp(u / 0.5));
    camX = -140;
    camY = 120;
  } else if (shotId === 11) {
    // Baffled young applicant
    camScale = 1.36;
    camX = 210;
    camY = -120;
  } else if (shotId === 12) {
    // Wide punchline frame showing director leaning back with tea + censored joke + shocked guy
    camScale = lerp(1.24, 1.0, easeOutCubic(clamp(u / 0.35)));
    camY = 20;
    if (u > 0.78 && u < 0.94) {
      camX += Math.sin(t * 80) * 10;
      camY += Math.cos(t * 72) * 8;
    }
  }

  ctx.save();
  ctx.translate(REF_W / 2 + camX, REF_H / 2 + camY);
  ctx.scale(camScale, camScale);
  ctx.translate(-REF_W / 2, -REF_H / 2);

  drawOfficeStage(ctx, officeMode, clockHour, shotId === 12);

  // Shot 1 Flight / Diploma Intro Card in upper sky area
  if (shotId === 1) {
    drawGraduationIntroBadge(ctx, 540, 495, u);
  } else if (shotId === 5 && u < 0.35) {
    drawPopLabel(ctx, '1 HAFTA SONRA', 540, 445, clamp(u / 0.25), PALETTE.GOLD, 520, 48);
  }

  // HR / Director behind desk (right side x=760)
  const hrCfg =
    officeMode === 'koc'
      ? KOC_HR_CFG
      : officeMode === 'sabanci'
        ? SABANCI_HR_CFG
        : KAMU_DIRECTOR_CFG;

  const hrPose =
    shotId === 2 || shotId === 7
      ? 'celebrate'
      : shotId === 4 || (shotId === 5 && u > 0.72)
        ? 'push'
        : shotId === 6
          ? 'stressed'
          : shotId === 9
            ? 'think'
            : shotId === 10
              ? 'point'
              : shotId === 12
                ? 'sip'
                : 'idle';

  const hrEmo =
    shotId === 2 || shotId === 7
      ? 'happy'
      : shotId === 3 || shotId === 8
        ? 'shocked'
        : shotId === 4 || (shotId === 5 && u > 0.7)
          ? 'angry'
          : shotId === 6
            ? 'excited'
            : shotId === 9
              ? 'thinking'
              : shotId === 10 || shotId === 12
                ? 'smug'
                : 'smile';

  drawChar(
    ctx,
    hrCfg,
    {
      x: 760,
      y: 1470,
      scale: 0.98,
      face: -0.78,
      pose: hrPose,
      emotion: hrEmo,
      slumpAmt: shotId === 12 ? lerp(0, -0.18, clamp(u / 0.3)) : 0,
    },
    t
  );

  // Applicant (left side walking in during Shot 1, leaning in during Shots 3/8)
  const appX =
    shotId === 1
      ? lerp(95, 240, easeOutCubic(clamp(u * 1.4)))
      : shotId === 3 || shotId === 8
        ? lerp(240, 330, easeOutCubic(clamp(u * 1.6)))
        : 240;
  const appWalk = shotId === 1 && u < 0.7 ? lt * 8 : 0;
  const appPose =
    shotId === 1
      ? 'hold'
      : shotId === 2 && u < 0.55
        ? 'celebrate'
        : shotId === 3 || shotId === 8
          ? 'explain'
          : shotId === 4 || (shotId === 5 && u > 0.72) || shotId === 12
            ? 'stressed'
            : shotId === 11
              ? 'shrug'
              : 'idle';
  const appEmo =
    shotId === 1
      ? 'confident'
      : shotId === 2 && u < 0.55
        ? 'happy'
        : shotId === 3 || shotId === 8 || (shotId === 2 && u >= 0.55)
          ? 'embarrassed'
          : shotId === 4 || (shotId === 5 && u > 0.72) || shotId === 11 || shotId === 12
            ? 'shocked'
            : 'smile';

  drawChar(
    ctx,
    APPLICANT_CFG,
    {
      x: appX,
      y: 1490,
      scale: 0.98,
      face: 0.8,
      pose: appPose,
      emotion: appEmo,
      walkPhase: appWalk,
      handProp: shotId === 1 ? 'briefcase' : null,
    },
    t
  );

  // Foreground Desk + Stamp Slams
  let stampAge: number | null = null;
  if (shotId === 4 && u > 0.38) stampAge = lt - (active.end - active.start) * 0.38;
  if (shotId === 5 && u > 0.76) stampAge = lt - (active.end - active.start) * 0.76;

  drawDeskForeground(ctx, officeMode, shotId === 6 ? 1 : 0, stampAge);

  // Steaming Turkish tulip tea glasses on desk in Shot 12!
  if (shotId === 12) {
    const teaPop = clamp((u - 0.14) / 0.25);
    drawTurkishTeaGlass(ctx, 515, 1192, teaPop, t);
    drawTurkishTeaGlass(ctx, 645, 1192, clamp((u - 0.22) / 0.25), t);
  }

  // Diegetic Comic Bubbles & Pop Labels (Zero bottom subtitles!)
  if (shotId === 2 && u < 0.75) {
    drawPopLabel(ctx, 'İŞE ALINDINIZ!', 540, 620, clamp(u / 0.28), PALETTE.LIME, 560, 56);
  } else if (shotId === 3 || shotId === 8) {
    drawSpeechThoughtBubble(
      ctx,
      'Fıs... fıs...',
      440,
      905,
      395,
      1030,
      clamp(u / 0.3),
      false
    );
  } else if (shotId === 6) {
    drawPopLabel(
      ctx,
      'ABD + İNGİLTERE CV!',
      540,
      785,
      clamp((u - 0.25) / 0.3),
      PALETTE.GOLD,
      580,
      50
    );
  } else if (shotId === 7 && u > 0.45) {
    drawPopLabel(ctx, '09:00 İŞBAŞI!', 540, 770, clamp((u - 0.45) / 0.25), PALETTE.LIME, 540, 56);
  } else if (shotId === 9) {
    drawSpeechThoughtBubble(ctx, 'Hmm...', 690, 910, 735, 1020, clamp(u / 0.3), true);
  } else if (shotId === 10 && u > 0.32) {
    drawPopLabel(ctx, 'SAAT 10:00!', 540, 775, clamp((u - 0.32) / 0.25), PALETTE.GOLD, 540, 62);
  } else if (shotId === 11) {
    drawPopLabel(ctx, '9 ➜ 10 ?!', 335, 890, clamp(u / 0.28), PALETTE.RED, 340, 62);
  } else if (shotId === 12) {
    if (u > 0.28 && u < 0.77) {
      drawPopLabel(
        ctx,
        '09:00 - 10:00',
        540,
        740,
        clamp((u - 0.28) / 0.22),
        PALETTE.GOLD,
        520,
        56
      );
    } else if (u >= 0.77) {
      const punchPop = clamp((u - 0.77) / 0.14);
      drawPopLabel(
        ctx,
        '[ BİİİP ] MUHABBETİ!',
        540,
        740,
        punchPop,
        PALETTE.RED,
        760,
        62
      );
    }
  }

  ctx.restore();
  ctx.restore();
}
