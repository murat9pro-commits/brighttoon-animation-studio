import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import {
  drawBrightToonChar,
  drawToonPillBadge,
  type BrightToonArmPose,
  type BrightToonCharOpts,
  type BrightToonEmotion,
  type BrightToonRole,
} from './brightToonCharRenderer';
import {
  BRIGHT_LONG_YALAN_META_BY_ID,
  type LongBeatMeta,
} from './brightLongYalanData';
import type { LightingMode, PhraseCue } from './types';

export const LONG_W = 1920;
export const LONG_H = 1080;
const INK = '#231A16';

type SceneCameraMode =
  | 'classroom_front'
  | 'classroom_door_reverse'
  | 'classroom_desk_pov'
  | 'classroom_blackout_sparks'
  | 'highway_300km'
  | 'hallway_corridor'
  | 'hallway_intercom_upshot'
  | 'hallway_night_bench'
  | 'cafeteria_line'
  | 'cafeteria_tables'
  | 'principal_desk_ots'
  | 'cctv_console'
  | 'airport_dawn'
  | 'desk_insert'
  | 'split_vs';

function applyWideCamera(
  ctx: CanvasRenderingContext2D,
  zoom: number,
  panX = 0,
  panY = 0,
  pivotX = LONG_W / 2,
  pivotY = LONG_H * 0.56
) {
  ctx.translate(pivotX + panX, pivotY + panY);
  ctx.scale(zoom, zoom);
  ctx.translate(-pivotX, -pivotY);
}

function drawWideSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  tailX: number,
  tailY: number,
  accentColor = '#FFFFFF'
) {
  ctx.save();
  ctx.font = '900 30px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = clamp(tw + 66, 260, 900);
  const bh = 78;
  const x0 = clamp(cx - bw / 2, 36, LONG_W - bw - 36);
  const y0 = clamp(cy - bh / 2, 112, LONG_H - bh - 40);
  const clampedCx = x0 + bw / 2;

  ctx.fillStyle = 'rgba(18, 16, 22, 0.26)';
  ctx.beginPath();
  ctx.roundRect(x0 + 5, y0 + 6, bw, bh, 18);
  ctx.fill();

  ctx.fillStyle = accentColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.6;
  ctx.beginPath();
  ctx.roundRect(x0, y0, bw, bh, 18);
  ctx.fill();
  ctx.stroke();

  const tx = clamp(tailX, x0 + 36, x0 + bw - 36);
  const tipX = clamp(tailX, 60, LONG_W - 60);
  const tipY = clamp(tailY, y0 + bh + 18, y0 + bh + 65);
  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.moveTo(tx - 16, y0 + bh - 2);
  ctx.lineTo(tipX, tipY);
  ctx.lineTo(tx + 16, y0 + bh - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(tx - 18, y0 + bh - 6, 36, 8);

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, clampedCx, y0 + bh / 2 + 1);
  ctx.restore();
}

function drawDigitalCountdownHud(
  ctx: CanvasRenderingContext2D,
  clockText: string,
  elapsedInSeg: number,
  ct: number,
  isRed: boolean,
  isBroken: boolean
) {
  if (isBroken && clockText === '00:00:00') {
    return;
  }
  const parts = clockText.split(':').map((n) => Number.parseInt(n, 10) || 0);
  let totalSec = parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (totalSec > 0) {
    totalSec = Math.max(0, totalSec - Math.floor(elapsedInSeg));
  }
  const hh = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const ss = String(totalSec % 60).padStart(2, '0');
  const liveStr = `${hh}:${mm}:${ss}`;

  const pulse = isRed ? 0.94 + Math.sin(ct * 12) * 0.06 : 1;
  ctx.save();
  ctx.translate(LONG_W - 210, 82);
  ctx.scale(pulse, pulse);

  ctx.fillStyle = 'rgba(10, 14, 24, 0.35)';
  ctx.beginPath();
  ctx.roundRect(-162 + 6, -44 + 7, 324, 88, 18);
  ctx.fill();

  ctx.fillStyle = isRed ? '#450A0A' : '#0F172A';
  ctx.strokeStyle = isRed ? '#EF4444' : '#38BDF8';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-162, -44, 324, 88, 18);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = isRed ? '#FCA5A5' : '#94A3B8';
  ctx.font = '800 18px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(isRed ? '🚨 KALAN SÜRE (KRİTİK)' : '⏳ 24 SAAT SAYAÇ', 0, -21);

  ctx.fillStyle = isRed ? '#EF4444' : '#FACC15';
  ctx.font = '900 40px "Courier New", monospace';
  ctx.fillText(liveStr, 0, 18);
  ctx.restore();
}

function drawMagicShockwave(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  u: number,
  color = '#38BDF8'
) {
  const waveU = clamp(u / 0.55);
  if (waveU >= 1) return;
  const r = lerp(40, 560, easeOutCubic(waveU));
  const alpha = (1 - waveU) * 0.65;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = lerp(18, 2, waveU);
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * r * 0.72, cy + Math.sin(a) * r * 0.72);
    ctx.lineTo(cx + Math.cos(a) * (r + 50), cy + Math.sin(a) * (r + 50));
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpeedLinesOverlay(ctx: CanvasRenderingContext2D, ct: number, color = '#FFFFFF', alpha = 0.22) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 4;
  for (let i = 0; i < 24; i++) {
    const ang = (i / 24) * Math.PI * 2 + Math.sin(ct * 3 + i) * 0.04;
    const r1 = 640 + ((i * 53) % 140);
    const r2 = 1220;
    ctx.beginPath();
    ctx.moveTo(LONG_W / 2 + Math.cos(ang) * r1, LONG_H / 2 + Math.sin(ang) * r1);
    ctx.lineTo(LONG_W / 2 + Math.cos(ang) * r2, LONG_H / 2 + Math.sin(ang) * r2);
    ctx.stroke();
  }
  ctx.restore();
}

function drawClassroomWoodenDesk(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w = 240,
  h = 115,
  withBook = true
) {
  ctx.save();
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3;
  ctx.fillRect(x - w / 2 + 18, y + 18, 12, h - 18);
  ctx.strokeRect(x - w / 2 + 18, y + 18, 12, h - 18);
  ctx.fillRect(x + w / 2 - 30, y + 18, 12, h - 18);
  ctx.strokeRect(x + w / 2 - 30, y + 18, 12, h - 18);

  ctx.fillStyle = '#C88D55';
  ctx.beginPath();
  ctx.roundRect(x - w / 2, y, w, 24, 6);
  ctx.fill();
  ctx.stroke();

  if (withBook) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x - 42, y - 10, 62, 11);
    ctx.strokeRect(x - 42, y - 10, 62, 11);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x + 34, y - 8, 36, 9);
    ctx.strokeRect(x + 34, y - 8, 36, 9);
  }
  ctx.restore();
}

// =========================================================================
// 13 DISTINCT 16:9 FILM CAMERA ENVIRONMENTS
// =========================================================================

// 1) Classroom Front (Chalkboard, Windows, Teacher Podium)
function drawEnvClassroomFront(
  ctx: CanvasRenderingContext2D,
  lighting: LightingMode,
  boardMode: 'normal' | 'blackout' | 'broken' | 'fixed',
  boardClock: string,
  ct: number
) {
  const isNight = lighting === 'night' || lighting === 'noir';
  const isDusk = lighting === 'dusk';

  ctx.fillStyle = isNight ? '#1E293B' : isDusk ? '#E5D3B3' : '#F2E7CD';
  ctx.fillRect(0, 0, LONG_W, 560);
  ctx.fillStyle = isNight ? '#151E2E' : isDusk ? '#D1BA92' : '#DFCFAF';
  ctx.fillRect(0, 560, LONG_W, 250);

  ctx.fillStyle = isNight ? '#334155' : '#B89A6C';
  ctx.fillRect(0, 554, LONG_W, 14);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.strokeRect(-4, 554, LONG_W + 8, 14);

  ctx.fillStyle = isNight ? '#3A281C' : '#A67848';
  ctx.fillRect(0, 810, LONG_W, LONG_H - 810);
  ctx.strokeStyle = isNight ? '#241811' : '#7A5430';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 5; i++) {
    const py = 860 + i * 54;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(LONG_W, py);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(0, 810);
  ctx.lineTo(LONG_W, 810);
  ctx.stroke();

  // Windows left
  [70, 260].forEach((wx) => {
    ctx.fillStyle = isNight ? '#0F172A' : isDusk ? '#FDBA74' : '#7DD3FC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.roundRect(wx, 120, 160, 350, 8);
    ctx.fill();
    ctx.stroke();
    if (!isNight) {
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.beginPath();
      ctx.arc(wx + 55 + Math.sin(ct * 0.4) * 6, 200, 22, 0, Math.PI * 2);
      ctx.arc(wx + 85 + Math.sin(ct * 0.4) * 6, 200, 28, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.moveTo(wx + 80, 120);
    ctx.lineTo(wx + 80, 470);
    ctx.moveTo(wx, 295);
    ctx.lineTo(wx + 160, 295);
    ctx.stroke();
  });

  // Analog Wall Clock
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(510, 160, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(510, 160);
  ctx.lineTo(510, 134);
  ctx.moveTo(510, 160);
  ctx.lineTo(510 + Math.cos(ct) * 24, 160 + Math.sin(ct) * 24);
  ctx.stroke();

  // Wide Chalkboard / Smartboard
  ctx.fillStyle = '#7A4928';
  ctx.beginPath();
  ctx.roundRect(580, 145, 900, 405, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = boardMode === 'blackout' ? '#090D16' : boardMode === 'broken' ? '#1E1B2E' : '#144B32';
  ctx.beginPath();
  ctx.roundRect(602, 167, 856, 360, 6);
  ctx.fill();
  ctx.stroke();

  if (boardMode === 'blackout') {
    ctx.fillStyle = '#EF4444';
    ctx.font = '900 42px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('⚡ ELEKTRİK KESİNTİSİ!', 1030, 325);
    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 28px "Trebuchet MS", sans-serif';
    ctx.fillText('SINAV İPTAL EDİLDİ', 1030, 385);
  } else if (boardMode === 'broken') {
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(860, 260);
    ctx.lineTo(960, 340);
    ctx.lineTo(910, 380);
    ctx.lineTo(1080, 450);
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.font = '900 40px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('💥 SİSTEM HATASI · KABLO KOPUK', 1030, 320);
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.88)';
    ctx.font = '800 32px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(boardMode === 'fixed' ? '✅ SİSTEM NORMALE DÖNDÜ' : '8-B SINIFI · VELİ TOPLANTISI', 1030, 250);
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 46px "Courier New", monospace';
    ctx.fillText(`SAYAÇ: ${boardClock}`, 1030, 345);
  }

  // Right notice board
  ctx.fillStyle = '#B45309';
  ctx.fillRect(1560, 175, 290, 260);
  ctx.strokeRect(1560, 175, 290, 260);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(1585, 200, 110, 95);
  ctx.strokeRect(1585, 200, 110, 95);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(1715, 225, 105, 115);
  ctx.strokeRect(1715, 225, 105, 115);
}

// 2) Classroom Door Reverse Angle (Looking at hallway door swinging open!)
function drawEnvClassroomDoorReverse(
  ctx: CanvasRenderingContext2D,
  doorOpen: number,
  lighting: LightingMode
) {
  const isDusk = lighting === 'dusk';
  ctx.fillStyle = isDusk ? '#E5D3B3' : '#EFE4CE';
  ctx.fillRect(0, 0, LONG_W, 780);
  ctx.fillStyle = '#DFCFAF';
  ctx.fillRect(0, 540, LONG_W, 240);
  ctx.fillStyle = '#A67848';
  ctx.fillRect(0, 780, LONG_W, LONG_H - 780);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.strokeRect(-4, 780, LONG_W + 8, LONG_H - 780);

  // Coat hooks & student backpacks hanging on left wall
  ctx.fillStyle = '#7A4928';
  ctx.fillRect(120, 440, 420, 24);
  ctx.strokeRect(120, 440, 420, 24);
  [190, 320, 450].forEach((bx, idx) => {
    ctx.fillStyle = ['#2563EB', '#DC2626', '#16A34A'][idx];
    ctx.beginPath();
    ctx.roundRect(bx - 38, 470, 76, 105, 14);
    ctx.fill();
    ctx.stroke();
  });

  // Big Reverse Classroom Doorway Right-Center (x: 1120 -> 1580)
  ctx.fillStyle = '#7A4928';
  ctx.beginPath();
  ctx.roundRect(1100, 130, 480, 650, [14, 14, 0, 0]);
  ctx.fill();
  ctx.stroke();

  // Bright Sunlit Hallway visible through doorway
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(1130, 160, 420, 620);
  ctx.strokeRect(1130, 160, 420, 620);

  // Swinging 3D Door Leaf
  const swingW = lerp(420, 115, clamp(doorOpen));
  ctx.fillStyle = '#925B38';
  ctx.beginPath();
  ctx.moveTo(1130, 160);
  ctx.lineTo(1130 + swingW, 160 + (1 - clamp(doorOpen)) * 0 + clamp(doorOpen) * 40);
  ctx.lineTo(1130 + swingW, 780 + clamp(doorOpen) * 28);
  ctx.lineTo(1130, 780);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Sunbeam trapezoid spilling across floor when open
  if (doorOpen > 0.1) {
    ctx.save();
    ctx.fillStyle = `rgba(254, 240, 138, ${(0.35 * doorOpen).toFixed(2)})`;
    ctx.beginPath();
    ctx.moveTo(1130 + swingW, 780);
    ctx.lineTo(1550, 780);
    ctx.lineTo(1820, LONG_H);
    ctx.lineTo(740, LONG_H);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
}

// 3) Classroom Desk POV (Low desk-level close angle with notebooks & classmates behind!)
function drawEnvClassroomDeskPov(ctx: CanvasRenderingContext2D, lighting: LightingMode) {
  const isNight = lighting === 'night' || lighting === 'noir';
  ctx.fillStyle = isNight ? '#1E293B' : '#EFE4CE';
  ctx.fillRect(0, 0, LONG_W, 690);
  ctx.fillStyle = isNight ? '#3A281C' : '#9E7246';
  ctx.fillRect(0, 690, LONG_W, LONG_H - 690);

  // Back row empty desks + wall map
  ctx.fillStyle = '#BAE6FD';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.fillRect(140, 120, 420, 250);
  ctx.strokeRect(140, 120, 420, 250);
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.ellipse(320, 240, 110, 58, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

// 4) Classroom Blackout & Sparks
function drawEnvClassroomBlackoutSparks(
  ctx: CanvasRenderingContext2D,
  ct: number,
  u: number
) {
  // Pitch dark classroom with flickering fluorescent tube & phone flashlights!
  drawEnvClassroomFront(ctx, 'night', 'blackout', '16:10:00', ct);

  // Dark moody overlay
  ctx.fillStyle = u < 0.18 && Math.sin(ct * 48) > 0 ? 'rgba(250, 204, 21, 0.16)' : 'rgba(6, 10, 20, 0.62)';
  ctx.fillRect(0, 0, LONG_W, LONG_H);

  // Ceiling Sparking Fixture
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillRect(720, 18, 480, 28);
  ctx.strokeRect(720, 18, 480, 28);

  if (u < 0.45) {
    for (let s = 0; s < 8; s++) {
      const ang = s * 0.8 + ct * 7;
      const dist = 35 + ((ct * 240 + s * 45) % 130);
      ctx.strokeStyle = s % 2 === 0 ? '#FACC15' : '#38BDF8';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(960, 46);
      ctx.lineTo(960 + Math.cos(ang) * dist, 46 + Math.sin(Math.abs(ang)) * dist);
      ctx.stroke();
    }
  }

  // Phone flashlight cones from students!
  ctx.save();
  ctx.fillStyle = 'rgba(254, 249, 195, 0.18)';
  [420, 1460].forEach((fx, i) => {
    const sway = Math.sin(ct * 3 + i * 2) * 85;
    ctx.beginPath();
    ctx.moveTo(fx, 690);
    ctx.lineTo(fx - 180 + sway, 220);
    ctx.lineTo(fx + 180 + sway, 220);
    ctx.closePath();
    ctx.fill();
  });
  ctx.restore();
}

// 5) Highway 300 KM Outdoor Exterior (For Dad 300 KM away!)
function drawEnvHighway300Km(ctx: CanvasRenderingContext2D, ct: number, u: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, 680);
  sky.addColorStop(0, '#0284C7');
  sky.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LONG_W, 680);

  // Moving clouds
  for (let c = 0; c < 4; c++) {
    const cx = ((c * 520 + ct * 45) % (LONG_W + 300)) - 150;
    const cy = 140 + (c % 2) * 85;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(cx, cy, 46, 0, Math.PI * 2);
    ctx.arc(cx + 42, cy - 12, 54, 0, Math.PI * 2);
    ctx.arc(cx + 88, cy, 42, 0, Math.PI * 2);
    ctx.fill();
  }

  // Distant green hills + city skyline
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.moveTo(0, 680);
  ctx.quadraticCurveTo(420, 510, 960, 630);
  ctx.quadraticCurveTo(1480, 490, LONG_W, 650);
  ctx.lineTo(LONG_W, 680);
  ctx.closePath();
  ctx.fill();

  // Highway Asphalt
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 680, LONG_W, LONG_H - 680);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(-4, 680, LONG_W + 8, LONG_H - 680);

  // Moving dashed white road lines!
  ctx.fillStyle = '#F8FAFC';
  for (let d = 0; d < 9; d++) {
    const dx = LONG_W - (((d * 260 + ct * 480) % (LONG_W + 260)) - 130);
    ctx.fillRect(dx, 865, 130, 22);
  }

  // Giant Green Highway Sign: "ŞEHİR DIŞI · 300 KM"
  ctx.fillStyle = '#475569';
  ctx.fillRect(1420, 340, 24, 340);
  ctx.strokeRect(1420, 340, 24, 340);
  ctx.fillStyle = '#15803D';
  ctx.beginPath();
  ctx.roundRect(1180, 170, 500, 185, 16);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.strokeRect(1196, 186, 468, 153);
  ctx.fillStyle = '#FFFFFF';
  ctx.textAlign = 'center';
  ctx.font = '900 44px "Trebuchet MS", sans-serif';
  ctx.fillText('ŞEHİR DIŞI 🚗', 1430, 245);
  ctx.fillStyle = '#FACC15';
  ctx.font = '900 54px "Trebuchet MS", sans-serif';
  ctx.fillText('300 KM UZAKTA', 1430, 310);

  // Speeding Blue Sedan on Highway
  const carX = lerp(240, 960, easeOutCubic(u));
  const carBob = Math.sin(ct * 22) * 3;
  ctx.save();
  ctx.translate(carX, 825 + carBob);
  ctx.fillStyle = '#1E40AF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(-210, -70, 420, 86, 22);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-130, -135, 250, 74, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(-105, -120, 95, 52);
  ctx.strokeRect(-105, -120, 95, 52);
  ctx.fillRect(10, -120, 95, 52);
  ctx.strokeRect(10, -120, 95, 52);
  [-120, 120].forEach((wx) => {
    ctx.fillStyle = '#0F172A';
    ctx.beginPath();
    ctx.arc(wx, 18, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.arc(wx, 18, 18, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();
}

// 6) Deep School Hallway Corridor
function drawEnvHallwayCorridor(
  ctx: CanvasRenderingContext2D,
  lighting: LightingMode,
  paActive: boolean,
  ct: number
) {
  const isNight = lighting === 'night' || lighting === 'noir';
  const isDusk = lighting === 'dusk';

  ctx.fillStyle = isNight ? '#1E293B' : isDusk ? '#CBD5E1' : '#E2E8F0';
  ctx.fillRect(0, 0, LONG_W, 760);

  [120, 250].forEach((ly, i) => {
    const w = 340 - i * 100;
    ctx.fillStyle = isNight ? '#475569' : '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.fillRect(LONG_W / 2 - w / 2, ly - 16, w, 24);
    ctx.strokeRect(LONG_W / 2 - w / 2, ly - 16, w, 24);
  });

  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(700, 250, 520, 102, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FACC15';
  ctx.font = '900 44px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('KLAVYE LİSESİ', LONG_W / 2, 302);

  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.roundRect(905, 372, 110, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.fillText('ÇIKIŞ', LONG_W / 2, 392);

  ctx.fillStyle = '#3B6E9C';
  ctx.fillRect(720, 430, 480, 320);
  ctx.strokeRect(720, 430, 480, 320);
  ctx.beginPath();
  ctx.moveTo(LONG_W / 2, 430);
  ctx.lineTo(LONG_W / 2, 750);
  ctx.stroke();
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(765, 475, 145, 95);
  ctx.strokeRect(765, 475, 145, 95);
  ctx.fillRect(1010, 475, 145, 95);
  ctx.strokeRect(1010, 475, 145, 95);

  ctx.fillStyle = isNight ? '#5C442E' : isDusk ? '#C79B63' : '#E2BA78';
  ctx.beginPath();
  ctx.moveTo(720, 750);
  ctx.lineTo(1200, 750);
  ctx.lineTo(LONG_W, LONG_H);
  ctx.lineTo(0, LONG_H);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  [800, 890, 980].forEach((fy, idx) => {
    const rw = 160 + idx * 85;
    ctx.fillRect(LONG_W / 2 - rw / 2, fy, rw, 22);
  });

  [
    { side: -1, xOuter: 0, xInner: 680 },
    { side: 1, xOuter: LONG_W, xInner: 1240 },
  ].forEach(({ side, xOuter, xInner }) => {
    ctx.fillStyle = isNight ? '#0F766E' : '#149B8E';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(xOuter, 120);
    ctx.lineTo(xInner, 390);
    ctx.lineTo(xInner, 750);
    ctx.lineTo(xOuter, 940);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    for (let k = 1; k <= 5; k++) {
      const u = k / 6;
      ctx.beginPath();
      ctx.moveTo(lerp(xOuter, xInner, u), lerp(120, 390, u));
      ctx.lineTo(lerp(xOuter, xInner, u), lerp(940, 750, u));
      ctx.stroke();
    }

    for (let p = 0; p < 5; p++) {
      const px = side === -1 ? lerp(40, 620, p / 5) : lerp(LONG_W - 40, 1300, p / 5);
      const py = lerp(35, 195, p / 5);
      ctx.fillStyle = p % 2 === 0 ? '#FACC15' : '#1E3A8A';
      ctx.beginPath();
      ctx.moveTo(px - 22, py);
      ctx.lineTo(px + 22, py + 14);
      ctx.lineTo(px, py + 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  });

  ctx.save();
  ctx.translate(640, 240);
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(-34, -24, 68, 48, 8);
  ctx.fill();
  ctx.stroke();
  if (paActive) {
    const pulse = 1 + Math.sin(ct * 18) * 0.25;
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(44, 0, 18 * pulse, -0.7, 0.7);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(44, 0, 34 * pulse, -0.7, 0.7);
    ctx.stroke();
  }
  ctx.restore();
}

// 7) Hallway Intercom Low-Angle Upshot (Speaker booming overhead + stunned kids craning necks!)
function drawEnvHallwayIntercomUpshot(ctx: CanvasRenderingContext2D, ct: number) {
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(0, 0, LONG_W, 420);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 420, LONG_W, 500);
  ctx.fillStyle = '#C79B63';
  ctx.fillRect(0, 920, LONG_W, LONG_H - 920);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(-4, 920, LONG_W + 8, LONG_H - 920);

  // Giant Hero Wall-Mounted Intercom Box Center-Top!
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(780, 150, 360, 230, 24);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(820, 185, 280, 160, 12);
  ctx.fill();
  ctx.stroke();
  // Speaker grille lines
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 6;
  for (let g = 0; g < 6; g++) {
    ctx.beginPath();
    ctx.moveTo(850, 210 + g * 22);
    ctx.lineTo(1070, 210 + g * 22);
    ctx.stroke();
  }
  // Pulsing concentric yellow soundwave rings
  for (let r = 0; r < 4; r++) {
    const rad = 180 + ((ct * 240 + r * 95) % 340);
    ctx.save();
    ctx.strokeStyle = '#FACC15';
    ctx.globalAlpha = clamp(1 - (rad - 180) / 340);
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(960, 265, rad, 0.1, Math.PI - 0.1);
    ctx.stroke();
    ctx.restore();
  }
}

// 8) Night/Dusk Hallway Bench & Approaching Giant Father Shadow!
function drawEnvHallwayNightBench(
  ctx: CanvasRenderingContext2D,
  shadowProgress: number
) {
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(0, 0, LONG_W, 740);
  ctx.fillStyle = '#0F766E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.fillRect(0, 260, LONG_W, 480);
  ctx.strokeRect(-4, 260, LONG_W + 8, 480);
  for (let x = 120; x < LONG_W; x += 140) {
    ctx.beginPath();
    ctx.moveTo(x, 260);
    ctx.lineTo(x, 740);
    ctx.stroke();
  }
  // Corkboard in center
  ctx.fillStyle = '#B45309';
  ctx.fillRect(620, 285, 680, 260);
  ctx.strokeRect(620, 285, 680, 260);
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(660, 320, 180, 140);
  ctx.strokeRect(660, 320, 180, 140);
  ctx.fillStyle = '#FCA5A5';
  ctx.fillRect(960, 330, 240, 150);
  ctx.strokeRect(960, 330, 240, 150);

  // Hallway Floor
  ctx.fillStyle = '#4A3728';
  ctx.fillRect(0, 740, LONG_W, LONG_H - 740);
  ctx.strokeRect(-4, 740, LONG_W + 8, LONG_H - 740);

  // Wooden Hallway Bench
  ctx.fillStyle = '#925B38';
  ctx.beginPath();
  ctx.roundRect(560, 690, 800, 36, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(620, 726, 26, 95);
  ctx.strokeRect(620, 726, 26, 95);
  ctx.fillRect(1274, 726, 26, 95);
  ctx.strokeRect(1274, 726, 26, 95);

  // Approaching Shadow Silhouette on Left Floor & Wall
  if (shadowProgress > 0.05) {
    const sx = lerp(-120, 420, clamp(shadowProgress));
    ctx.save();
    ctx.fillStyle = 'rgba(2, 6, 23, 0.55)';
    ctx.beginPath();
    ctx.ellipse(sx, 880, 140, 36, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(sx - 60, 620, 95, 190, -0.22, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

// 9) Cafeteria Counter & Tray Rail
function drawEnvCafeteriaLine(ctx: CanvasRenderingContext2D, freeToast: boolean, ct: number) {
  ctx.fillStyle = '#FFF3D6';
  ctx.fillRect(0, 0, LONG_W, 740);
  ctx.fillStyle = '#D97706';
  ctx.fillRect(0, 740, LONG_W, LONG_H - 740);

  ctx.strokeStyle = 'rgba(180, 130, 80, 0.22)';
  ctx.lineWidth = 2;
  for (let x = 0; x < LONG_W; x += 120) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 740);
    ctx.stroke();
  }

  ctx.fillStyle = '#334155';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillRect(110, 500, 960, 260);
  ctx.strokeRect(110, 500, 960, 260);

  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#DC2626' : '#FFFFFF';
    ctx.fillRect(90 + i * 84, 140, 84, 95);
    ctx.strokeRect(90 + i * 84, 140, 84, 95);
  }
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(360, 255, 460, 100);
  ctx.strokeRect(360, 255, 460, 100);
  ctx.fillStyle = freeToast ? '#4ADE80' : '#FACC15';
  ctx.font = '900 36px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(freeToast ? '🥪 HERKESE BEDAVA TOST!' : 'KANTİN · TOST 25 TL', 590, 315);

  if (freeToast) {
    for (let tIdx = 0; tIdx < 5; tIdx++) {
      const tx = 260 + tIdx * 135;
      const bob = Math.sin(ct * 8 + tIdx) * 5;
      ctx.fillStyle = '#CBD5E1';
      ctx.fillRect(tx - 45, 476 + bob, 90, 18);
      ctx.strokeRect(tx - 45, 476 + bob, 90, 18);
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath();
      ctx.roundRect(tx - 32, 444 + bob, 64, 32, 6);
      ctx.fill();
      ctx.stroke();
    }
  }
}

// 10) Cafeteria Dining Tables Crowd View
function drawEnvCafeteriaTables(ctx: CanvasRenderingContext2D) {
  ctx.fillStyle = '#FEF3C7';
  ctx.fillRect(0, 0, LONG_W, 740);
  ctx.fillStyle = '#B45309';
  ctx.fillRect(0, 740, LONG_W, LONG_H - 740);

  // Two large picnic-style school canteen tables
  [440, 1440].forEach((tx) => {
    ctx.fillStyle = '#38BDF8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(tx - 240, 720, 480, 38, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#475569';
    ctx.fillRect(tx - 170, 758, 20, 150);
    ctx.strokeRect(tx - 170, 758, 20, 150);
    ctx.fillRect(tx + 150, 758, 20, 150);
    ctx.strokeRect(tx + 150, 758, 20, 150);
    // Toast plates on table
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(tx - 80, 696, 64, 24);
    ctx.strokeRect(tx - 80, 696, 64, 24);
    ctx.fillRect(tx + 30, 696, 64, 24);
    ctx.strokeRect(tx + 30, 696, 64, 24);
  });
}

// 11) Principal's Office OTS
function drawEnvPrincipalDesk(ctx: CanvasRenderingContext2D, isRedAlert: boolean, folderBounce = 0) {
  ctx.fillStyle = isRedAlert ? '#2B161B' : '#E7D5B8';
  ctx.fillRect(0, 0, LONG_W, 740);
  ctx.fillStyle = '#6D3F21';
  ctx.fillRect(0, 490, LONG_W, 250);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.strokeRect(-4, 490, LONG_W + 8, 250);
  ctx.fillStyle = '#8B5A2B';
  ctx.fillRect(0, 740, LONG_W, LONG_H - 740);
  ctx.strokeRect(-4, 740, LONG_W + 8, LONG_H - 740);

  // Bookshelf Left
  ctx.fillStyle = '#5B341B';
  ctx.fillRect(90, 140, 320, 580);
  ctx.strokeRect(90, 140, 320, 580);
  [260, 410, 560].forEach((sy) => {
    ctx.fillStyle = '#3E210F';
    ctx.fillRect(105, sy, 290, 16);
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = ['#DC2626', '#2563EB', '#16A34A', '#D97706', '#7C3AED', '#0EA5E9'][b];
      ctx.fillRect(118 + b * 44, sy - 84, 36, 84);
      ctx.strokeRect(118 + b * 44, sy - 84, 36, 84);
    }
  });

  // Framed MÜDÜR ODASI Plaque
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(720, 140, 480, 110, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = '900 40px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('MÜDÜR ODASI', 960, 206);

  // Desk
  ctx.fillStyle = '#7A4928';
  ctx.beginPath();
  ctx.roundRect(560, 620, 860, 210, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#925B38';
  ctx.fillRect(540, 600, 900, 30);
  ctx.strokeRect(540, 600, 900, 30);

  // Bouncing/slammed folder stack!
  const fy = 564 - folderBounce;
  ctx.fillStyle = isRedAlert ? '#DC2626' : '#FACC15';
  ctx.beginPath();
  ctx.roundRect(875, fy, 170, 36, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = isRedAlert ? '#FFFFFF' : INK;
  ctx.font = '900 18px "Trebuchet MS", sans-serif';
  ctx.fillText(isRedAlert ? 'DİSİPLİN' : 'GÖREVLER', 960, fy + 20);
}

// 12) Dark 4-Monitor CCTV Security Console Room
function drawEnvCctvConsole(ctx: CanvasRenderingContext2D, ct: number) {
  ctx.fillStyle = '#071318';
  ctx.fillRect(0, 0, LONG_W, LONG_H);

  const panels = [
    { x: 110, y: 110, w: 800, h: 400, label: 'CAM-01 · KORİDOR', alert: false },
    { x: 1010, y: 110, w: 800, h: 400, label: 'CAM-02 · SINIF (HEDEF)', alert: true },
    { x: 110, y: 560, w: 800, h: 400, label: 'CAM-03 · KANTİN', alert: false },
    { x: 1010, y: 560, w: 800, h: 400, label: 'CAM-04 · ÇIKIŞ KAPISI', alert: false },
  ];

  panels.forEach((p) => {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.w, p.h, 14);
    ctx.clip();

    if (p.alert) {
      drawEnvClassroomFront(ctx, 'noir', 'broken', '06:30:00', ct);
      drawBrightToonChar(
        ctx,
        1360,
        780,
        'mert',
        {
          scale: 0.95,
          facing: -1,
          emo: 'shocked',
          armPose: 'point',
          bodyLean: 0.14,
          sweat: true,
        },
        ct
      );
      ctx.fillStyle = 'rgba(239, 68, 68, 0.15)';
    } else {
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
    }
    ctx.fillRect(p.x, p.y, p.w, p.h);
    ctx.restore();

    ctx.strokeStyle = p.alert ? '#EF4444' : '#10B981';
    ctx.lineWidth = p.alert ? 8 : 5;
    ctx.strokeRect(p.x, p.y, p.w, p.h);

    ctx.fillStyle = p.alert ? '#EF4444' : '#10B981';
    ctx.font = '900 28px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(p.label, p.x + 24, p.y + 42);
  });

  if (Math.floor(ct * 3) % 2 === 0) {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(1740, 152, 16, 0, Math.PI * 2);
    ctx.fill();
  }
}

// 13) Dawn Airport Glass Terminal (For 06:15 AM Father Flight Twist!)
function drawEnvAirportDawn(ctx: CanvasRenderingContext2D, ct: number, u: number) {
  const sky = ctx.createLinearGradient(0, 0, 0, 760);
  sky.addColorStop(0, '#F59E0B');
  sky.addColorStop(0.55, '#FDE68A');
  sky.addColorStop(1, '#BAE6FD');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, LONG_W, 760);

  // Golden morning sun
  ctx.fillStyle = '#FFFBEB';
  ctx.beginPath();
  ctx.arc(1380, 290, 95, 0, Math.PI * 2);
  ctx.fill();

  // Animated Passenger Plane rising across sky!
  const px = lerp(1080, 1820, easeOutCubic(u));
  const py = lerp(420, 190, easeOutCubic(u));
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 145, 34, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2563EB';
  ctx.beginPath();
  ctx.moveTo(-110, -24);
  ctx.lineTo(-140, -82);
  ctx.lineTo(-82, -24);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Airport Terminal Glass Mullions + Floor
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 10;
  for (let x = 240; x < LONG_W; x += 380) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 760);
    ctx.stroke();
  }
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 760, LONG_W, LONG_H - 760);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(-4, 760, LONG_W + 8, LONG_H - 760);

  // Airport Departure Board "06:15 İLK UÇAĞI · İNİŞ YAPTI"
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(140, 120, 620, 120, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#4ADE80';
  ctx.font = '900 32px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('✈️ 06:15 İLK UÇAK · İNİŞ YAPTI', 450, 182);
  void ct;
}

export function drawBuiltinStudioEnvironment(
  ctx: CanvasRenderingContext2D,
  preset: Exclude<SceneCameraMode, 'desk_insert' | 'split_vs'>,
  ct: number,
  u: number
) {
  if (preset === 'classroom_door_reverse') {
    drawEnvClassroomDoorReverse(ctx, easeOutCubic(clamp(u * 2.1)), 'day');
  } else if (preset === 'classroom_desk_pov') {
    drawEnvClassroomDeskPov(ctx, 'day');
  } else if (preset === 'classroom_blackout_sparks') {
    drawEnvClassroomBlackoutSparks(ctx, ct, u);
  } else if (preset === 'highway_300km') {
    drawEnvHighway300Km(ctx, ct, u);
  } else if (preset === 'hallway_corridor') {
    drawEnvHallwayCorridor(ctx, 'day', false, ct);
  } else if (preset === 'hallway_intercom_upshot') {
    drawEnvHallwayIntercomUpshot(ctx, ct);
  } else if (preset === 'hallway_night_bench') {
    drawEnvHallwayNightBench(ctx, clamp(0.2 + u * 0.75));
  } else if (preset === 'cafeteria_line') {
    drawEnvCafeteriaLine(ctx, true, ct);
  } else if (preset === 'cafeteria_tables') {
    drawEnvCafeteriaTables(ctx);
  } else if (preset === 'principal_desk_ots') {
    drawEnvPrincipalDesk(ctx, false, 0);
  } else if (preset === 'cctv_console') {
    drawEnvCctvConsole(ctx, ct);
  } else if (preset === 'airport_dawn') {
    drawEnvAirportDawn(ctx, ct, u);
  } else {
    drawEnvClassroomFront(ctx, 'day', 'normal', '23:59:59', ct);
  }
}

export { drawWideSpeechBubble, drawClassroomWoodenDesk };


// =========================================================================
// SUB-BEAT CAMERA & BLOCKING DIRECTOR (Switches angles & setups every ~2.4s!)
// =========================================================================

function resolveCameraMode(
  active: PhraseCue,
  meta: LongBeatMeta,
  subBeatIdx: number
): SceneCameraMode {
  const k = active.keyCue;

  // Explicit single-purpose cuts
  if (meta.cut === 'cctv_feed') return 'cctv_console';
  if (meta.cut === 'desk_insert') {
    // On longer desk_insert beats (>5s), alternate between desk prop close-up & principal/classroom reaction!
    if (subBeatIdx % 2 === 1 && k === 'p1_duties_list') return 'principal_desk_ots';
    return 'desk_insert';
  }
  if (meta.cut === 'split_vs') {
    if (k === 'p1_dad_300km') return 'highway_300km';
    if (k === 'p3_early_flight_twist') return 'airport_dawn';
    if (subBeatIdx % 2 === 1 && k === 'p3_dad_and_file') return 'principal_desk_ots';
    return 'split_vs';
  }

  // KeyCue-specific cinematic shot choreography (changing setups every ~2.4s!)
  if (k === 'p1_lie_dad') {
    return subBeatIdx % 2 === 0 ? 'classroom_front' : 'classroom_desk_pov';
  }
  if (k === 'p1_dad_enters') {
    return subBeatIdx === 0 ? 'classroom_door_reverse' : 'classroom_front';
  }
  if (k === 'p1_timer_appears' || k === 'p1_rule_24h' || k === 'p1_power_realized' || k === 'p1_secret_ambition') {
    return subBeatIdx % 2 === 0 ? 'classroom_front' : 'classroom_desk_pov';
  }
  if (k === 'p1_homework_panic' || k === 'p1_cat_lie' || k === 'p1_teacher_doubt' || k === 'p1_can_no_cat') {
    return subBeatIdx % 2 === 0 ? 'classroom_desk_pov' : 'classroom_front';
  }
  if (k === 'p1_limit_warning') {
    return subBeatIdx === 0 ? 'highway_300km' : 'classroom_desk_pov';
  }
  if (k === 'p1_hallway_crowd' || k === 'p2_1420_debt' || k === 'p2_can_warning' || k === 'p2_arrogant_king') {
    return subBeatIdx % 2 === 0 ? 'hallway_corridor' : 'hallway_night_bench';
  }
  if (k === 'p1_pa_announce') {
    return subBeatIdx === 0 ? 'hallway_intercom_upshot' : 'hallway_corridor';
  }
  if (k === 'p1_crowd_clap') {
    return subBeatIdx % 2 === 0 ? 'hallway_corridor' : 'classroom_door_reverse';
  }
  if (k === 'p1_can_thumbsup') {
    return subBeatIdx % 2 === 0 ? 'hallway_corridor' : 'principal_desk_ots';
  }
  if (k === 'p1_hidden_bill') {
    return subBeatIdx === 0 ? 'hallway_corridor' : 'hallway_night_bench';
  }
  if (k === 'p2_free_toast') {
    return subBeatIdx === 0 ? 'cafeteria_line' : 'cafeteria_tables';
  }
  if (k === 'p2_math_blackout' || k === 'p2_exam_canceled') {
    return k === 'p2_math_blackout' && subBeatIdx === 0
      ? 'classroom_desk_pov'
      : 'classroom_blackout_sparks';
  }
  if (k === 'p2_staring_counter' || k === 'p2_rehearsal_fail' || k === 'p2_red_06_hours' || k === 'p3_final_10s') {
    return subBeatIdx % 2 === 0 ? 'classroom_front' : 'classroom_door_reverse';
  }
  if (k === 'p2_overconfident') {
    return subBeatIdx % 2 === 0 ? 'principal_desk_ots' : 'hallway_corridor';
  }
  if (k === 'p2_smartboard_crash' || k === 'p2_bag_search') {
    return subBeatIdx % 2 === 0 ? 'classroom_front' : 'classroom_desk_pov';
  }
  if (k === 'p2_cable_in_can_bag' || k === 'p2_can_plea' || k === 'p2_mert_takes_blame') {
    return subBeatIdx % 2 === 0 ? 'classroom_desk_pov' : 'classroom_front';
  }
  if (k === 'p3_rule_backfires' || k === 'p3_footsteps_panic' || k === 'p3_can_confrontation') {
    return subBeatIdx % 2 === 0 ? 'hallway_night_bench' : 'hallway_corridor';
  }
  if (k === 'p3_mert_awakening') {
    return subBeatIdx % 2 === 0 ? 'hallway_night_bench' : 'cafeteria_tables';
  }
  if (k === 'p3_dad_shoulder' || k === 'p3_apology_can' || k === 'p3_dad_proud' || k === 'p3_twist_question') {
    return subBeatIdx % 2 === 0 ? 'hallway_corridor' : 'principal_desk_ots';
  }

  // Fallback by logical location
  if (active.location === 'cafeteria') return 'cafeteria_line';
  if (active.location === 'principal_office') return 'principal_desk_ots';
  if (active.location === 'school_hallway') return 'hallway_corridor';
  if (active.location === 'flashback') return 'highway_300km';
  return 'classroom_front';
}

// =========================================================================
// MAIN 1920×1080 RENDERER
// =========================================================================

export function renderBrightLongYalanFrame(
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
  const meta: LongBeatMeta = BRIGHT_LONG_YALAN_META_BY_ID[active.id] ?? {
    cut: 'wide_establish',
    speaker: 'narrator',
    clockText: '23:59:59',
  };

  const segLen = Math.max(0.2, active.end - active.start);
  const lt = ct - active.start;
  const u = clamp(lt / segLen);
  const subBeatIdx = Math.floor(lt / 2.4);
  const subU = (lt % 2.4) / 2.4;

  const camMode = resolveCameraMode(active, meta, subBeatIdx);

  // Subtle camera energy synced to action (NO sterile slideshows!)
  let camZoom = 1.02;
  let camPanX = 0;
  let camPanY = 0;

  if (meta.cut === 'dramatic_closeup') {
    camZoom = lerp(1.12, 1.24, easeOutCubic(u));
    camPanY = -36;
  } else if (meta.cut === 'close_mert') {
    camZoom = subBeatIdx % 2 === 0 ? 1.16 : 1.08;
    camPanX = subBeatIdx % 2 === 0 ? 130 : 20;
    camPanY = -30;
  } else if (meta.cut === 'close_speaker') {
    camZoom = 1.15;
    camPanX = -130;
    camPanY = -30;
  } else if (meta.cut === 'board_zoom') {
    camZoom = lerp(1.06, 1.22, easeOutCubic(u));
    camPanY = 100;
  } else if (meta.cut === 'crowd_pan') {
    camZoom = 1.05;
    camPanX = lerp(-60, 60, u);
  } else {
    camZoom = subBeatIdx % 2 === 0 ? lerp(1.0, 1.05, subU) : lerp(1.05, 1.01, subU);
  }

  const shakeAmt =
    meta.magicBurst && u < 0.25
      ? Math.sin(ct * 58) * 10
      : meta.clockRed && subU < 0.14
        ? Math.sin(ct * 44) * 4
        : 0;

  ctx.save();
  ctx.scale(w / LONG_W, h / LONG_H);

  // =========================================================================
  // RENDER ACTIVE CAMERA SETUP + PHYSICAL ACTING CHOREOGRAPHY
  // =========================================================================

  if (camMode === 'cctv_console') {
    ctx.save();
    applyWideCamera(ctx, 1.02 + u * 0.05, shakeAmt, 0);
    drawEnvCctvConsole(ctx, ct);
    ctx.restore();
  } else if (camMode === 'airport_dawn') {
    ctx.save();
    applyWideCamera(ctx, 1.03, 0, 0);
    drawEnvAirportDawn(ctx, ct, u);
    // Father walking happily with suitcase/boarding pass + Mert turning in awe!
    drawBrightToonChar(
      ctx,
      lerp(560, 740, easeOutCubic(u)),
      880,
      'mert',
      {
        scale: 1.32,
        facing: 1,
        emo: 'shocked',
        armPose: 'hands_cheeks',
        bodyLean: -0.1,
        jumpY: u < 0.25 ? Math.sin(u * Math.PI * 4) * 18 : 0,
      },
      ct
    );
    drawBrightToonChar(
      ctx,
      lerp(1440, 1140, easeOutCubic(u)),
      880,
      'baba',
      {
        scale: 1.38,
        facing: -1,
        emo: 'happy',
        armPose: 'wave',
        walking: u < 0.72,
        talking: meta.speaker === 'baba',
        bodyLean: 0.08,
      },
      ct
    );
    ctx.restore();
  } else if (camMode === 'highway_300km') {
    ctx.save();
    applyWideCamera(ctx, 1.02, 0, 0);
    drawEnvHighway300Km(ctx, ct, u);
    // Tiny inset bubble showing Mert back at school!
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(280, 290, 150, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    ctx.arc(280, 290, 144, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = '#F2E7CD';
    ctx.fillRect(120, 130, 320, 320);
    drawBrightToonChar(
      ctx,
      280,
      450,
      'mert',
      { scale: 1.0, facing: 1, emo: 'scheming', armPose: 'whisper', bodyLean: 0.1 },
      ct
    );
    ctx.restore();
    ctx.restore();
  } else if (camMode === 'split_vs') {
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(0, 0, LONG_W / 2, LONG_H);
    ctx.fillStyle = '#0F172A';
    ctx.fillRect(LONG_W / 2, 0, LONG_W / 2, LONG_H);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, LONG_W / 2, LONG_H);
    ctx.clip();
    drawEnvClassroomFront(ctx, 'day', 'normal', meta.clockText, ct);
    drawBrightToonChar(
      ctx,
      480,
      860,
      'mert',
      {
        scale: 1.42,
        facing: 1,
        emo: meta.clockRed ? 'sad' : 'scheming',
        armPose: 'head_hold',
        bodyLean: Math.sin(ct * 4) * 0.08,
        sweat: true,
      },
      ct
    );
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.rect(LONG_W / 2, 0, LONG_W / 2, LONG_H);
    ctx.clip();
    drawEnvHallwayCorridor(ctx, active.lighting, false, ct);
    drawBrightToonChar(
      ctx,
      lerp(1540, 1360, u),
      870,
      active.keyCue === 'p1_crowd_clap' ? 'berkecan' : 'baba',
      {
        scale: 1.4,
        facing: -1,
        emo: active.keyCue === 'p1_crowd_clap' ? 'shocked' : 'thinking',
        armPose: active.keyCue === 'p1_crowd_clap' ? 'head_hold' : 'idle',
        walking: active.keyCue !== 'p1_crowd_clap' && u < 0.85,
        bodyLean: active.keyCue === 'p1_crowd_clap' ? -0.18 : 0.08,
      },
      ct
    );
    ctx.restore();

    ctx.fillStyle = INK;
    ctx.fillRect(LONG_W / 2 - 7, 0, 14, LONG_H);
  } else if (camMode === 'desk_insert') {
    ctx.fillStyle = '#925B38';
    ctx.fillRect(0, 0, LONG_W, LONG_H);
    ctx.save();
    applyWideCamera(ctx, 1.04 + u * 0.08, shakeAmt, 0);

    if (active.keyCue === 'p1_notebook_chewed') {
      // Animated chewing bite + paw stamps appearing sequentially!
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(540, 180, 840, 720, 20);
      ctx.fill();
      ctx.stroke();

      if (u > 0.15) {
        ctx.fillStyle = '#925B38';
        ctx.beginPath();
        ctx.moveTo(1180, 180);
        ctx.lineTo(1380, 180);
        ctx.lineTo(1380, 460);
        ctx.lineTo(1230, 390);
        ctx.lineTo(1280, 310);
        ctx.lineTo(1140, 260);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }

      [
        [820, 440, 0.28],
        [980, 620, 0.45],
        [750, 710, 0.62],
      ].forEach(([px, py, thr]) => {
        if (u < thr) return;
        const pop = easeOutBack(clamp((u - thr) / 0.14));
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(pop, pop);
        ctx.fillStyle = '#3E271E';
        ctx.beginPath();
        ctx.ellipse(0, 0, 34, 28, 0, 0, Math.PI * 2);
        ctx.fill();
        [-30, -10, 12, 32].forEach((ox, idx) => {
          ctx.beginPath();
          ctx.arc(ox, -38 + Math.abs(idx - 1.5) * 6, 11, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
      });
      drawToonPillBadge(ctx, 960, 955, '🐾 KEDİ DİŞ & PATİ İZLERİ?!', '#DC2626');
    } else if (active.keyCue === 'p3_red_file') {
      const slam = u < 0.25 ? lerp(1.3, 1.0, easeOutBack(u / 0.25)) : 1.0;
      ctx.save();
      ctx.translate(960, 530);
      ctx.scale(slam, slam);
      ctx.translate(-960, -530);
      ctx.fillStyle = '#DC2626';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(560, 190, 800, 680, 22);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(620, 260, 680, 540);
      ctx.strokeRect(620, 260, 680, 540);
      ctx.fillStyle = '#DC2626';
      ctx.font = '900 68px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('DİSİPLİN DOSYASI', 960, 380);
      ctx.fillStyle = INK;
      ctx.font = '800 38px "Trebuchet MS", sans-serif';
      ctx.fillText('ÖĞRENCİ: MERT (8-B)', 960, 490);
      ctx.fillText('SUÇ: AKILLI TAHTA HASARI', 960, 560);
      if (u > 0.35) {
        const stamp = easeOutBack(clamp((u - 0.35) / 0.2));
        ctx.save();
        ctx.translate(960, 672);
        ctx.scale(stamp, stamp);
        ctx.rotate(-0.08);
        ctx.strokeStyle = '#DC2626';
        ctx.lineWidth = 8;
        ctx.strokeRect(-240, -52, 480, 105);
        ctx.fillStyle = '#DC2626';
        ctx.font = '900 52px "Trebuchet MS", sans-serif';
        ctx.fillText('OKULDAN ATILMA!', 0, 16);
        ctx.restore();
      }
      ctx.restore();
    } else {
      ctx.fillStyle = '#FFFBEB';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.roundRect(520, 150, 880, 770, 20);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E3A8A';
      ctx.font = '900 44px "Trebuchet MS", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('📋 TEMSİLCİ GÖREV LİSTESİ', 960, 230);
      const items = [
        '1. Sınıf şikayetlerini çöz',
        '2. Kantin kavgalarını bitir',
        '3. Yarınki törende açılış konuşması',
        '4. Sınıf gezisi bütçesi + veli sunumu',
        '5. İMZA: ______________________',
      ];
      ctx.textAlign = 'left';
      ctx.font = '800 32px "Trebuchet MS", sans-serif';
      items.forEach((line, idx) => {
        const visible = u > idx * 0.14;
        if (!visible) return;
        ctx.fillStyle = idx === 4 ? '#DC2626' : INK;
        ctx.fillText(line, 600, 330 + idx * 95);
      });
    }
    ctx.restore();
  } else {
    // =========================================================================
    // FULL ANIMATED ACTING SCENES ACROSS ALL 10 REMAINING ENVIRONMENTS
    // =========================================================================
    ctx.save();
    applyWideCamera(ctx, camZoom, camPanX + shakeAmt, camPanY);

    // 1) Draw Active Environment
    if (camMode === 'classroom_door_reverse') {
      const doorOpen =
        active.keyCue === 'p1_dad_enters' ? easeOutCubic(clamp(u * 2.4)) : 0.9;
      drawEnvClassroomDoorReverse(ctx, doorOpen, active.lighting);
    } else if (camMode === 'classroom_desk_pov') {
      drawEnvClassroomDeskPov(ctx, active.lighting);
    } else if (camMode === 'classroom_blackout_sparks') {
      drawEnvClassroomBlackoutSparks(ctx, ct, u);
    } else if (camMode === 'hallway_corridor') {
      drawEnvHallwayCorridor(ctx, active.lighting, active.keyCue === 'p1_pa_announce', ct);
    } else if (camMode === 'hallway_intercom_upshot') {
      drawEnvHallwayIntercomUpshot(ctx, ct);
    } else if (camMode === 'hallway_night_bench') {
      const shadowProg =
        active.keyCue === 'p3_footsteps_panic' || active.keyCue === 'p3_dad_voice_closer'
          ? clamp(0.3 + u * 0.7)
          : 0.25;
      drawEnvHallwayNightBench(ctx, shadowProg);
    } else if (camMode === 'cafeteria_line') {
      drawEnvCafeteriaLine(ctx, active.keyCue === 'p2_free_toast', ct);
    } else if (camMode === 'cafeteria_tables') {
      drawEnvCafeteriaTables(ctx);
    } else if (camMode === 'principal_desk_ots') {
      const fBounce = u < 0.25 ? Math.abs(Math.sin((u / 0.25) * Math.PI * 2)) * 28 : 0;
      drawEnvPrincipalDesk(ctx, Boolean(meta.clockRed), fBounce);
    } else {
      const boardMode =
        active.keyCue === 'p3_counter_shatter'
          ? 'fixed'
          : meta.blackout
            ? 'blackout'
            : active.keyCue === 'p2_smartboard_crash'
              ? 'broken'
              : 'normal';
      drawEnvClassroomFront(ctx, active.lighting, boardMode, meta.clockText, ct);
    }

    // 2) LIVE MOVING BACKGROUND STUDENTS & INTERACTIONS (Never static!)
    if (camMode === 'hallway_corridor') {
      const isClap = active.keyCue === 'p1_crowd_clap' || active.keyCue === 'p1_pa_announce';
      const walkStream = [
        { role: 'defne' as BrightToonRole, base: 140, dir: 1 as const, spd: 85 },
        { role: 'aras' as BrightToonRole, base: 1580, dir: -1 as const, spd: 75 },
        { role: 'misafir_cocuk' as BrightToonRole, base: 420, dir: 1 as const, spd: 110 },
        { role: 'defne' as BrightToonRole, base: 1740, dir: -1 as const, spd: 90 },
      ];
      walkStream.forEach((st, idx) => {
        // When crowd claps or reacts, students stop & clap/cheer toward Mert; otherwise they walk continuously!
        const cx = isClap
          ? [240, 410, 1510, 1680][idx]
          : st.dir === 1
            ? ((st.base + ct * st.spd) % 2100) - 90
            : 2010 - ((st.base + ct * st.spd) % 2100);
        const faceDir: 1 | -1 = isClap ? (idx < 2 ? 1 : -1) : st.dir;
        drawBrightToonChar(
          ctx,
          cx,
          835 + (idx % 2) * 32,
          st.role,
          {
            scale: 0.88 + (idx % 2) * 0.06,
            facing: faceDir,
            walking: !isClap,
            bagStrap: true,
            emo: isClap ? 'excited' : meta.clockRed ? 'shocked' : 'happy',
            armPose: isClap ? 'clap' : 'idle',
            jumpY: isClap ? Math.abs(Math.sin(ct * 8 + idx)) * 22 : 0,
            blinkSeed: idx * 1.3,
          },
          ct
        );
      });
    } else if (camMode === 'cafeteria_tables') {
      [
        { x: 310, role: 'defne' as BrightToonRole, f: 1 as const },
        { x: 560, role: 'aras' as BrightToonRole, f: -1 as const },
        { x: 1310, role: 'misafir_cocuk' as BrightToonRole, f: 1 as const },
        { x: 1560, role: 'defne' as BrightToonRole, f: -1 as const },
      ].forEach((s, i) => {
        drawBrightToonChar(
          ctx,
          s.x,
          755,
          s.role,
          {
            scale: 0.96,
            facing: s.f,
            seated: true,
            emo: 'excited',
            armPose: 'hands_up',
            jumpY: Math.abs(Math.sin(ct * 9 + i)) * 12,
            blinkSeed: i * 1.1,
          },
          ct
        );
      });
    } else if (camMode === 'cafeteria_line') {
      const freeToast = active.keyCue === 'p2_free_toast';
      [
        { x: 240, role: 'defne' as BrightToonRole },
        { x: 420, role: 'aras' as BrightToonRole },
        { x: 1620, role: 'misafir_cocuk' as BrightToonRole },
      ].forEach((q, idx) => {
        const shiftX = freeToast ? Math.sin(ct * 5 + idx) * 18 : ((ct * 24 + idx * 14) % 40) - 20;
        drawBrightToonChar(
          ctx,
          q.x + shiftX,
          845,
          q.role,
          {
            scale: 0.94,
            facing: idx < 2 ? 1 : -1,
            walking: !freeToast && Math.sin(ct * 2 + idx) > 0.2,
            bagStrap: true,
            emo: freeToast ? 'excited' : 'thinking',
            armPose: freeToast ? 'clap' : 'idle',
            jumpY: freeToast ? Math.abs(Math.sin(ct * 8 + idx)) * 18 : 0,
            blinkSeed: idx * 1.4,
          },
          ct
        );
      });
    } else if (
      camMode === 'classroom_front' ||
      camMode === 'classroom_blackout_sparks' ||
      camMode === 'classroom_desk_pov' ||
      camMode === 'classroom_door_reverse'
    ) {
      // Classmates seated at actual school desks turning/reacting actively!
      [
        { x: 240, y: 840, role: 'defne' as BrightToonRole },
        { x: 455, y: 865, role: 'aras' as BrightToonRole },
        { x: 1640, y: 855, role: 'misafir_cocuk' as BrightToonRole },
      ].forEach((seat, idx) => {
        if (camMode === 'classroom_door_reverse' && idx === 2) return; // keep doorway clear!
        const isBlackout = camMode === 'classroom_blackout_sparks';
        const isClap = active.keyCue === 'p1_crowd_clap';
        drawBrightToonChar(
          ctx,
          seat.x,
          seat.y,
          seat.role,
          {
            scale: 0.95,
            facing: camMode === 'classroom_door_reverse' ? 1 : idx < 2 ? 1 : -1,
            seated: !isBlackout,
            emo: isClap ? 'excited' : isBlackout || meta.magicBurst ? 'shocked' : 'thinking',
            armPose: isClap
              ? 'clap'
              : isBlackout
                ? 'hands_up'
                : meta.magicBurst
                  ? 'hands_cheeks'
                  : 'desk_rest',
            bodyLean: meta.magicBurst ? -0.12 : Math.sin(ct * 2 + idx) * 0.06,
            headTilt: Math.sin(ct * 1.9 + idx) * 0.1,
            blinkSeed: idx * 1.7,
          },
          ct
        );
        if (!isBlackout) {
          drawClassroomWoodenDesk(ctx, seat.x, seat.y - 36, 195, 95, true);
        }
      });
    }

    // 3) HERO ACTORS WITH FULL PHYSICAL INTERACTION & MOVEMENT
    let mertX = 760;
    let mertY = 890;
    let mertFacing: 1 | -1 = 1;
    let mertWalk = false;
    let mertLean = 0;
    let mertJump = 0;
    let mertTilt = 0;
    let mertSeated = false;
    let mertEmo: BrightToonEmotion = meta.clockRed ? 'sad' : meta.magicBurst ? 'excited' : 'thinking';
    let mertArm: BrightToonArmPose = meta.speaker === 'mert' ? 'point' : 'idle';

    // Partner setup
    let partnerRole: BrightToonRole = 'can';
    let partnerX = 1190;
    let partnerY = 890;
    let partnerFacing: 1 | -1 = -1;
    let partnerWalk = false;
    let partnerLean = 0;
    let partnerJump = 0;
    let partnerSeated = false;
    let partnerEmo: BrightToonEmotion = 'thinking';
    let partnerArm: BrightToonArmPose = 'idle';

    if (active.keyCue === 'p1_lie_dad') {
      partnerRole = 'selin_hoca';
      partnerX = 1230;
      partnerEmo = 'thinking';
      partnerArm = 'hold_prop';
      partnerLean = 0.06;
      mertX = lerp(700, 810, easeOutCubic(u));
      mertWalk = u < 0.45;
      mertLean = 0.14;
      mertEmo = 'scheming';
      mertArm = 'point';
    } else if (active.keyCue === 'p1_dad_enters') {
      partnerRole = 'baba';
      partnerX = lerp(1640, 1290, easeOutCubic(clamp(u * 1.3)));
      partnerWalk = u < 0.72;
      partnerEmo = 'happy';
      partnerArm = 'wave';
      mertX = lerp(800, 660, easeOutCubic(clamp(u * 1.6)));
      mertJump = u < 0.4 ? Math.sin((u / 0.4) * Math.PI) * 34 : 0;
      mertLean = -0.22;
      mertEmo = 'shocked';
      mertArm = 'hands_cheeks';
    } else if (
      active.keyCue === 'p1_timer_appears' ||
      active.keyCue === 'p1_rule_24h' ||
      active.keyCue === 'p1_power_realized' ||
      active.keyCue === 'p1_secret_ambition'
    ) {
      mertX = 760 + Math.sin(ct * 1.8) * 65;
      mertWalk = Math.abs(Math.cos(ct * 1.8)) > 0.35;
      mertLean = active.keyCue === 'p1_power_realized' ? 0.14 : -0.06;
      mertEmo = active.keyCue === 'p1_power_realized' ? 'scheming' : 'shocked';
      mertArm = active.keyCue === 'p1_timer_appears' ? 'point' : 'think_chin';
      partnerRole = active.keyCue === 'p1_timer_appears' ? 'baba' : 'can';
      partnerX = 1240;
      partnerEmo = active.keyCue === 'p1_timer_appears' ? 'happy' : 'thinking';
      partnerArm = active.keyCue === 'p1_timer_appears' ? 'wave' : 'idle';
    } else if (active.keyCue === 'p1_homework_panic' || active.keyCue === 'p1_cat_lie') {
      mertSeated = true;
      mertX = 760;
      mertY = 835;
      mertLean = active.keyCue === 'p1_cat_lie' ? 0.22 : 0.16;
      mertArm = 'whisper';
      mertEmo = 'scheming';
      partnerSeated = true;
      partnerX = 1140;
      partnerY = 835;
      partnerEmo = 'shocked';
      partnerArm = 'think_chin';
      partnerLean = -0.1;
    } else if (active.keyCue === 'p1_can_no_cat') {
      mertSeated = true;
      mertX = 750;
      mertY = 835;
      mertLean = -0.12;
      mertEmo = 'scheming';
      mertArm = 'hands_up';
      partnerSeated = true;
      partnerX = 1130;
      partnerY = 835;
      partnerLean = 0.22;
      partnerEmo = 'shocked';
      partnerArm = 'point';
    } else if (active.keyCue === 'p1_teacher_doubt') {
      partnerRole = 'selin_hoca';
      partnerX = lerp(1460, 1140, easeOutCubic(clamp(u * 1.5)));
      partnerWalk = u < 0.6;
      partnerEmo = 'angry';
      partnerArm = 'point';
      partnerLean = 0.14;
      mertLean = -0.14;
      mertEmo = 'shocked';
      mertArm = 'hold_prop';
    } else if (active.keyCue === 'p1_berkecan_cut') {
      // Berkecan literally storms from right & shoves Mert backward!
      partnerRole = 'berkecan';
      partnerX = lerp(1520, 990, easeOutCubic(clamp(u * 1.6)));
      partnerWalk = u < 0.55;
      partnerLean = 0.22;
      partnerEmo = 'angry';
      partnerArm = u > 0.45 ? 'shove' : 'idle';

      mertX = u > 0.48 ? lerp(790, 630, easeOutCubic((u - 0.48) / 0.35)) : 790;
      mertJump = u > 0.48 && u < 0.72 ? Math.sin(((u - 0.48) / 0.24) * Math.PI) * 28 : 0;
      mertLean = u > 0.48 ? -0.24 : 0;
      mertEmo = 'shocked';
      mertArm = u > 0.48 ? 'hands_up' : 'idle';
    } else if (active.keyCue === 'p1_rep_lie') {
      partnerRole = 'berkecan';
      partnerX = 1230;
      partnerLean = -0.18;
      partnerEmo = 'shocked';
      partnerArm = 'hands_up';
      mertX = lerp(680, 840, easeOutCubic(clamp(u * 1.8)));
      mertLean = 0.18;
      mertEmo = 'excited';
      mertArm = 'point';
    } else if (active.keyCue === 'p1_pa_announce') {
      partnerRole = 'mudur';
      partnerX = 1260;
      partnerEmo = 'angry';
      partnerArm = 'point';
      mertX = 760;
      mertEmo = 'excited';
      mertArm = 'hands_up';
      mertJump = Math.abs(Math.sin(ct * 8)) * 18;
    } else if (active.keyCue === 'p1_office_folder' || active.keyCue === 'p1_mudur_expect') {
      partnerRole = 'mudur';
      partnerX = 1240;
      partnerLean = 0.14;
      partnerEmo = 'scheming';
      partnerArm = 'point';
      mertLean = -0.1;
      mertEmo = 'thinking';
      mertArm = 'think_chin';
    } else if (active.keyCue === 'p2_cable_in_can_bag') {
      mertX = 720;
      mertEmo = 'shocked';
      mertArm = 'hands_cheeks';
      mertLean = -0.14;
      partnerX = lerp(1120, 1280, easeOutCubic(u));
      partnerJump = u < 0.4 ? Math.sin((u / 0.4) * Math.PI) * 30 : 0;
      partnerLean = -0.22;
      partnerEmo = 'shocked';
      partnerArm = 'hands_up';
    } else if (active.keyCue === 'p2_mert_takes_blame') {
      // Mert sprints forward arms out shielding Can!
      partnerX = 1320;
      partnerEmo = 'shocked';
      partnerArm = 'hands_cheeks';
      mertX = lerp(620, 960, easeOutCubic(clamp(u * 2)));
      mertWalk = u < 0.45;
      mertLean = 0.18;
      mertEmo = 'angry';
      mertArm = 'shield';
    } else if (active.keyCue === 'p3_footsteps_panic' || active.keyCue === 'p3_dad_voice_closer') {
      // Mert pacing nervously back & forth in hallway!
      mertX = 860 + Math.sin(ct * 2.8) * 145;
      mertFacing = Math.cos(ct * 2.8) >= 0 ? 1 : -1;
      mertWalk = true;
      mertLean = 0.12;
      mertEmo = 'shocked';
      mertArm = 'head_hold';
      partnerX = 1340;
      partnerEmo = 'sad';
      partnerArm = 'think_chin';
    } else if (active.keyCue === 'p3_can_confrontation') {
      // Can marches right up nose-to-nose!
      mertX = 760;
      mertLean = -0.16;
      mertEmo = 'sad';
      mertArm = 'hands_cheeks';
      partnerX = lerp(1280, 1020, easeOutCubic(clamp(u * 1.5)));
      partnerWalk = u < 0.6;
      partnerLean = 0.2;
      partnerEmo = 'angry';
      partnerArm = 'point';
    } else if (active.keyCue === 'p3_confession') {
      mertX = 960;
      mertLean = 0.12;
      mertEmo = 'excited';
      mertArm = 'hands_up';
      partnerX = 1340;
      partnerEmo = 'shocked';
      partnerArm = 'hands_cheeks';
    } else if (active.keyCue === 'p3_dad_shoulder' || active.keyCue === 'p3_dad_proud' || active.keyCue === 'p3_twist_question') {
      partnerRole = 'baba';
      mertX = 840;
      mertLean = 0.05;
      mertEmo = active.keyCue === 'p3_twist_question' ? 'shocked' : 'happy';
      mertArm = active.keyCue === 'p3_twist_question' ? 'hands_cheeks' : 'idle';
      partnerX = lerp(1240, 1035, easeOutCubic(clamp(u * 1.6)));
      partnerWalk = u < 0.55;
      partnerEmo = 'happy';
      partnerArm = 'reach_shoulder';
    } else if (active.keyCue === 'p3_apology_can') {
      mertX = 820;
      mertLean = 0.14;
      mertTilt = 0.12;
      mertEmo = 'sad';
      mertArm = 'reach_shoulder';
      partnerX = 1090;
      partnerLean = -0.04;
      partnerEmo = 'happy';
      partnerArm = 'wave';
    } else if (active.keyCue === 'p1_hallway_crowd' || active.keyCue === 'p2_1420_debt' || active.keyCue === 'p2_arrogant_king') {
      mertX = lerp(640, 860, u);
      mertWalk = true;
      mertLean = active.keyCue === 'p2_arrogant_king' ? -0.1 : 0.08;
      mertEmo = active.keyCue === 'p2_arrogant_king' ? 'scheming' : 'thinking';
      mertArm = active.keyCue === 'p2_arrogant_king' ? 'point' : 'think_chin';
      partnerX = mertX + 340;
      partnerWalk = true;
      partnerEmo = active.keyCue === 'p1_hallway_crowd' ? 'happy' : 'sad';
      partnerArm = active.keyCue === 'p1_hallway_crowd' ? 'idle' : 'point';
    } else if (active.keyCue === 'p2_rehearsal_fail' || active.keyCue === 'p2_staring_counter') {
      mertX = 780 + Math.sin(ct * 2.4) * 110;
      mertFacing = Math.cos(ct * 2.4) >= 0 ? 1 : -1;
      mertWalk = true;
      mertLean = active.keyCue === 'p2_rehearsal_fail' ? 0.14 : -0.08;
      mertEmo = active.keyCue === 'p2_rehearsal_fail' ? 'sad' : 'shocked';
      mertArm = active.keyCue === 'p2_rehearsal_fail' ? 'hands_up' : 'think_chin';
      partnerX = 1240;
      partnerEmo = 'thinking';
      partnerArm = 'whisper';
    } else if (active.keyCue === 'p2_red_06_hours' || active.keyCue === 'p3_final_10s') {
      mertX = lerp(820, 740, easeOutCubic(u));
      mertLean = -0.2;
      mertEmo = 'shocked';
      mertArm = 'head_hold';
      mertJump = Math.sin(ct * 14) * 4;
      partnerX = 1260;
      partnerEmo = 'shocked';
      partnerArm = 'hands_cheeks';
    } else if (active.keyCue === 'p3_rule_backfires') {
      mertX = lerp(840, 680, easeOutCubic(u));
      mertLean = -0.18;
      mertEmo = 'shocked';
      mertArm = 'hands_up';
      partnerRole = 'mudur';
      partnerX = lerp(1420, 1140, easeOutCubic(u));
      partnerWalk = u < 0.65;
      partnerLean = 0.16;
      partnerEmo = 'angry';
      partnerArm = 'point';
    } else if (active.keyCue === 'p3_mert_awakening') {
      mertX = 780;
      mertLean = 0.16;
      mertTilt = 0.18;
      mertEmo = 'sad';
      mertArm = 'head_hold';
      partnerX = 1230;
      partnerEmo = 'sad';
      partnerArm = 'idle';
    } else if (active.keyCue === 'p3_outro_cta') {
      mertX = 960;
      mertEmo = 'happy';
      mertArm = 'wave';
      mertJump = Math.abs(Math.sin(ct * 5)) * 12;
      partnerRole = 'baba';
      partnerX = 1300;
      partnerEmo = 'happy';
      partnerArm = 'wave';
    }

    // Extra visual props in scene: Open spilled backpack + HDMI cable for Can bag shot!
    if (active.keyCue === 'p2_cable_in_can_bag') {
      ctx.fillStyle = '#166534';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(1020, 815, 92, 76, 16);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(1060, 865);
      ctx.bezierCurveTo(990, 915, 920, 865, 880, 915);
      ctx.stroke();
      ctx.fillStyle = '#EF4444';
      ctx.fillRect(866, 908, 22, 16);
      ctx.strokeRect(866, 908, 22, 16);
    }

    // Draw Hero Mert
    drawBrightToonChar(
      ctx,
      mertX,
      mertY,
      'mert',
      {
        scale: 1.32,
        facing: mertFacing,
        emo: mertEmo,
        armPose: mertArm,
        talking: meta.speaker === 'mert',
        walking: mertWalk,
        seated: mertSeated,
        bodyLean: mertLean,
        headTilt: mertTilt,
        jumpY: mertJump,
        bagStrap: camMode === 'hallway_corridor' || camMode === 'cafeteria_line',
        sweat: Boolean(meta.clockRed || active.keyCue === 'p1_lie_dad'),
      },
      ct
    );

    if (mertSeated) {
      drawClassroomWoodenDesk(ctx, mertX, mertY - 36, 250, 108, true);
    }

    // Draw Scene Partner
    if (active.keyCue !== 'p3_confession') {
      drawBrightToonChar(
        ctx,
        partnerX,
        partnerY,
        partnerRole,
        {
          scale: partnerRole === 'baba' || partnerRole === 'mudur' || partnerRole === 'selin_hoca' ? 1.36 : 1.3,
          facing: partnerFacing,
          emo: partnerEmo,
          armPose: partnerArm,
          talking: meta.speaker === partnerRole,
          walking: partnerWalk,
          seated: partnerSeated,
          bodyLean: partnerLean,
          jumpY: partnerJump,
          bagStrap:
            (camMode === 'hallway_corridor' || camMode === 'cafeteria_line') &&
            (partnerRole === 'can' || partnerRole === 'berkecan'),
          sweat: active.keyCue === 'p2_cable_in_can_bag',
        },
        ct
      );
      if (partnerSeated) {
        drawClassroomWoodenDesk(ctx, partnerX, partnerY - 36, 250, 108, true);
      }
    }

    // Shattering Holographic Counter Shards on Reset!
    if (active.keyCue === 'p3_counter_shatter' && u < 0.75) {
      for (let sh = 0; sh < 16; sh++) {
        const ang = (sh / 16) * Math.PI * 2;
        const dist = easeOutCubic(u / 0.75) * 420;
        const sx = 1480 + Math.cos(ang) * dist;
        const sy = 160 + Math.sin(ang) * dist + u * 260;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(ct * 8 + sh);
        ctx.fillStyle = sh % 2 === 0 ? '#38BDF8' : '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.5;
        ctx.fillRect(-16, -10, 32, 20);
        ctx.strokeRect(-16, -10, 32, 20);
        ctx.restore();
      }
    }

    if (meta.magicBurst) {
      drawMagicShockwave(ctx, 960, 540, u, meta.clockRed ? '#EF4444' : '#38BDF8');
    }
    ctx.restore();
  }

  if (meta.cut === 'dramatic_closeup' || meta.magicBurst) {
    drawSpeedLinesOverlay(ctx, ct, meta.clockRed ? '#EF4444' : '#FACC15', 0.2);
  }

  if (meta.badgeText) {
    drawToonPillBadge(ctx, 330, 74, meta.badgeText, meta.badgeColor ?? '#2563EB');
  }

  if (ct >= 11.6) {
    drawDigitalCountdownHud(
      ctx,
      meta.clockText,
      lt,
      ct,
      Boolean(meta.clockRed),
      Boolean(meta.clockBroken)
    );
  }

  if (meta.bubble && meta.speaker !== 'narrator') {
    const isLeftSpeaker = meta.speaker === 'mert';
    const bx = camMode === 'split_vs' && !isLeftSpeaker ? 1420 : isLeftSpeaker ? 680 : 1240;
    const tx = camMode === 'split_vs' && !isLeftSpeaker ? 1440 : isLeftSpeaker ? 760 : 1210;
    drawWideSpeechBubble(ctx, bx, 265, meta.bubble, tx, 385);
  }

  ctx.restore();
}

export function renderBrightLongYalanCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = LONG_W;
  c.height = LONG_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  drawEnvClassroomDoorReverse(ctx, 0.95, 'day');

  drawBrightToonChar(
    ctx,
    560,
    920,
    'mert',
    {
      scale: 1.65,
      facing: 1,
      emo: 'shocked',
      armPose: 'hands_cheeks',
      bodyLean: -0.15,
      sweat: true,
    },
    8.2
  );
  drawBrightToonChar(
    ctx,
    1440,
    900,
    'baba',
    {
      scale: 1.55,
      facing: -1,
      emo: 'happy',
      armPose: 'wave',
      walking: true,
    },
    8.2
  );

  drawWideSpeechBubble(ctx, 560, 290, 'BABAM GELİYOR?! 😱', 560, 415, '#FEF08A');
  drawDigitalCountdownHud(ctx, '23:59:59', 0, 12, false, false);

  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 104px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 22;
  ctx.strokeStyle = INK;
  ctx.strokeText('YALANIM GERÇEK OLDU!', LONG_W / 2, 130);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('YALANIM GERÇEK OLDU!', LONG_W / 2, 130);
  ctx.restore();

  void phrases;
  void duration;
  return c.toDataURL('image/jpeg', 0.92);
}
