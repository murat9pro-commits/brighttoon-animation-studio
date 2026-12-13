import {
  PALETTE,
  clamp,
  drawChar,
  drawRedMarkerRing,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const GUARD_CFG: CharConfig = {
  id: 'night_guard',
  skin: 'fair',
  outfit: 'suit',
  torsoColor: '#1E2D45',
  torsoShadow: '#121C2E',
  tieColor: '#0F172A',
  hair: 'short',
  hairColor: '#1E1A18',
  hat: 'cap',
  hatColor: '#182438',
};

function drawLobbyBackdrop(
  ctx: CanvasRenderingContext2D,
  opts: {
    t: number;
    clockText: string;
    clockRed: boolean;
    elevLight: number; // 0..1
    elevNum: string;
    doorOpen: number; // 0..1
    rainLevel: number;
    lightning: number;
    flicker: number;
  }
) {
  const { t, clockText, clockRed, elevLight, elevNum, doorOpen, rainLevel, lightning, flicker } = opts;

  // Deep cold midnight lobby walls
  const wallBg = ctx.createLinearGradient(0, 0, 0, 1470);
  wallBg.addColorStop(0, '#090D16');
  wallBg.addColorStop(0.55, '#121926');
  wallBg.addColorStop(1, '#192232');
  ctx.fillStyle = wallBg;
  ctx.fillRect(-350, -350, REF_W + 700, 1850);

  // Subtle hallway perspective walls converging toward the elevator at center (x=540, y=930)
  ctx.fillStyle = '#0B101A';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;

  // Left angled lobby glass & rain window (x: -100..265, y: 210..1180)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(40, 220);
  ctx.lineTo(275, 340);
  ctx.lineTo(275, 1180);
  ctx.lineTo(40, 1290);
  ctx.closePath();
  ctx.clip();

  // Outside rainy night sky
  const outCol = lightning > 0.05 ? `rgba(175, 205, 255, ${0.35 + lightning * 0.55})` : '#050811';
  ctx.fillStyle = outCol;
  ctx.fillRect(30, 210, 260, 1100);

  // Distant dark streetlamp glow outside
  const slg = ctx.createRadialGradient(130, 620, 10, 130, 620, 170);
  slg.addColorStop(0, 'rgba(255, 210, 120, 0.28)');
  slg.addColorStop(1, 'rgba(255, 210, 120, 0)');
  ctx.fillStyle = slg;
  ctx.fillRect(30, 420, 260, 450);

  // Slanted rain streaks
  ctx.strokeStyle = `rgba(170, 210, 255, ${0.35 + 0.25 * rainLevel})`;
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 28; i++) {
    const rx = 48 + ((i * 53 + t * 28) % 210);
    const ry = 220 + ((i * 119 + t * 880) % 1040);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 14, ry + 48);
    ctx.stroke();
  }
  ctx.restore();

  // Window frame & mullions
  ctx.strokeStyle = '#273247';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(40, 220);
  ctx.lineTo(275, 340);
  ctx.lineTo(275, 1180);
  ctx.lineTo(40, 1290);
  ctx.closePath();
  ctx.stroke();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(155, 280);
  ctx.lineTo(155, 1235);
  ctx.moveTo(40, 740);
  ctx.lineTo(275, 760);
  ctx.stroke();

  // Corridor back wall & recessed hallway recess (x: 345..735, y: 360..1120)
  ctx.fillStyle = '#0D131F';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(345, 360, 390, 760);
  ctx.strokeRect(345, 360, 390, 760);

  // Corridor recessed side walls & ceiling perspective
  ctx.fillStyle = '#080C15';
  ctx.beginPath();
  ctx.moveTo(275, 340);
  ctx.lineTo(345, 360);
  ctx.lineTo(345, 1120);
  ctx.lineTo(275, 1180);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(805, 340);
  ctx.lineTo(735, 360);
  ctx.lineTo(735, 1120);
  ctx.lineTo(805, 1180);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flickering overhead fluorescent tube
  const tubeOn = flicker > 0.35;
  ctx.save();
  ctx.fillStyle = tubeOn ? '#E2F1FF' : '#2E3A4D';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.fillRect(420, 130, 240, 22);
  ctx.strokeRect(420, 130, 240, 22);
  if (tubeOn) {
    const fg = ctx.createRadialGradient(540, 145, 20, 540, 380, 520);
    fg.addColorStop(0, `rgba(185, 225, 255, ${0.22 * flicker})`);
    fg.addColorStop(1, 'rgba(185, 225, 255, 0)');
    ctx.fillStyle = fg;
    ctx.fillRect(100, 100, 880, 900);
  }
  ctx.restore();

  // Wall digital clock on right wall (x: 825..1015, y: 290..385)
  ctx.save();
  ctx.fillStyle = '#07090F';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(820, 285, 200, 92, 12);
  ctx.fill();
  ctx.stroke();
  ctx.font = '900 54px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = clockRed ? '#EF4444' : '#38BDF8';
  ctx.shadowColor = clockRed ? 'rgba(239,68,68,0.8)' : 'rgba(56,189,248,0.5)';
  ctx.shadowBlur = 16;
  ctx.fillText(clockText, 920, 333);
  ctx.restore();

  // Old Elevator Frame at end of corridor (x: 410..670, y: 495..1120)
  const ex = 415;
  const ey = 510;
  const ew = 250;
  const eh = 610;

  // Amber/eerie glow around elevator when lit
  if (elevLight > 0.02) {
    const eg = ctx.createRadialGradient(540, 740, 20, 540, 760, 360);
    eg.addColorStop(0, `rgba(245, 158, 11, ${0.34 * elevLight})`);
    eg.addColorStop(0.55, `rgba(220, 38, 38, ${0.14 * elevLight})`);
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(540, 760, 360, 0, Math.PI * 2);
    ctx.fill();
  }

  // Floor indicator housing above elevator
  ctx.fillStyle = '#0A0D14';
  ctx.strokeStyle = '#475569';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(475, 425, 130, 68, 10);
  ctx.fill();
  ctx.stroke();

  if (elevLight > 0.05) {
    ctx.save();
    ctx.font = '900 44px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#F87171';
    ctx.shadowColor = '#EF4444';
    ctx.shadowBlur = 16 * elevLight;
    ctx.globalAlpha = elevLight;
    ctx.fillText(elevNum, 540, 460);
    ctx.restore();
  }

  // Elevator interior shaft (pitch black when open)
  ctx.fillStyle = '#030407';
  ctx.fillRect(ex, ey, ew, eh);
  if (elevLight > 0.05 && doorOpen > 0.05) {
    const ig = ctx.createLinearGradient(0, ey, 0, ey + eh);
    ig.addColorStop(0, `rgba(180, 120, 45, ${0.28 * elevLight})`);
    ig.addColorStop(0.45, 'rgba(8, 10, 16, 0.96)');
    ig.addColorStop(1, 'rgba(2, 3, 6, 1)');
    ctx.fillStyle = ig;
    ctx.fillRect(ex, ey, ew, eh);
  }

  // Sliding metallic elevator doors
  const halfW = ew / 2;
  const openShift = clamp(doorOpen) * (halfW - 16);
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  // Left leaf
  ctx.save();
  ctx.beginPath();
  ctx.rect(ex, ey, ew, eh);
  ctx.clip();
  ctx.fillRect(ex - openShift, ey, halfW, eh);
  ctx.strokeRect(ex - openShift, ey, halfW, eh);
  // Right leaf
  ctx.fillRect(ex + halfW + openShift, ey, halfW, eh);
  ctx.strokeRect(ex + halfW + openShift, ey, halfW, eh);
  ctx.restore();

  // Outer brass/dark iron elevator arch
  ctx.strokeStyle = '#64748B';
  ctx.lineWidth = 10;
  ctx.strokeRect(ex, ey, ew, eh);

  // Checkered cold lobby tile floor (y: 1120..1920)
  ctx.fillStyle = '#151B28';
  ctx.fillRect(-350, 1120, REF_W + 700, 850);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)';
  ctx.lineWidth = 3;
  for (let row = 0; row < 8; row++) {
    const yy = 1120 + row * 95;
    ctx.beginPath();
    ctx.moveTo(-300, yy);
    ctx.lineTo(REF_W + 300, yy);
    ctx.stroke();
  }
  for (let col = -4; col <= 8; col++) {
    const xTop = 540 + col * 85;
    const xBot = 540 + col * 240;
    ctx.beginPath();
    ctx.moveTo(xTop, 1120);
    ctx.lineTo(xBot, 1920);
    ctx.stroke();
  }
}

function drawSecurityDesk(
  ctx: CanvasRenderingContext2D,
  opts: {
    t: number;
    noteShake: number;
    monitorMode: 'normal' | 'static' | 'reveal_empty' | 'reveal_behind';
    coffeeSteam: boolean;
  }
) {
  const { t, noteShake, monitorMode, coffeeSteam } = opts;

  // Front reception desk body (y: 1380..1920)
  const deskGrad = ctx.createLinearGradient(0, 1380, 0, 1920);
  deskGrad.addColorStop(0, '#4A3426');
  deskGrad.addColorStop(0.12, '#35241A');
  deskGrad.addColorStop(1, '#1B120D');
  ctx.fillStyle = deskGrad;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 7;
  ctx.fillRect(-40, 1385, REF_W + 80, 560);
  ctx.strokeRect(-40, 1385, REF_W + 80, 560);

  // Desk top ledge
  ctx.fillStyle = '#5E4230';
  ctx.fillRect(-40, 1360, REF_W + 80, 40);
  ctx.strokeRect(-40, 1360, REF_W + 80, 40);

  // Coffee mug on right
  ctx.save();
  ctx.translate(880, 1358);
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-24, -54, 48, 54, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(26, -28, 12, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  if (coffeeSteam) {
    ctx.strokeStyle = 'rgba(226,232,240,0.45)';
    ctx.lineWidth = 3;
    for (let s = 0; s < 2; s++) {
      ctx.beginPath();
      ctx.moveTo(-6 + s * 14, -64);
      ctx.quadraticCurveTo(
        -12 + s * 14 + Math.sin(t * 3 + s) * 8,
        -88,
        -4 + s * 14,
        -112
      );
      ctx.stroke();
    }
  }
  ctx.restore();

  // Yellow crumpled rule note pinned/placed on desk left (x: 195, y: 1352)
  ctx.save();
  ctx.translate(215 + Math.sin(t * 28) * noteShake * 3, 1355);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#FEF08A';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-75, -24, 150, 32, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.RED;
  ctx.font = '900 18px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('03:14!', 0, -4);
  ctx.restore();

  // CRT Security Monitor on desk left-center (x: 145..410, y: 1125..1358)
  ctx.save();
  ctx.fillStyle = '#334155';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(145, 1125, 255, 215, 16);
  ctx.fill();
  ctx.stroke();
  // Monitor base neck
  ctx.fillRect(240, 1340, 65, 22);
  ctx.strokeRect(240, 1340, 65, 22);

  // CRT screen glow
  ctx.fillStyle =
    monitorMode === 'reveal_empty' || monitorMode === 'reveal_behind' ? '#071F14' : '#09141C';
  ctx.fillRect(168, 1148, 208, 165);
  ctx.strokeRect(168, 1148, 208, 165);
  ctx.fillStyle = monitorMode === 'static' ? 'rgba(200,220,235,0.22)' : 'rgba(52,211,153,0.45)';
  ctx.font = '700 16px "Courier New", monospace';
  ctx.fillText('CAM-01 · LOBİ', 180, 1172);
  ctx.restore();
}

function drawShadowEntity(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  eyeGlow: number,
  t: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  const sway = Math.sin(t * 2.1) * 5;

  // Dripping tall black silhouette
  ctx.fillStyle = '#040508';
  ctx.beginPath();
  ctx.moveTo(-64, 0);
  ctx.quadraticCurveTo(-82, -260, -68 + sway, -510);
  ctx.arc(sway, -565, 62, Math.PI, 0);
  ctx.quadraticCurveTo(84 + sway, -260, 64, 0);
  ctx.closePath();
  ctx.fill();

  // Long skeletal fingers reaching slightly forward
  ctx.strokeStyle = '#040508';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 58 + sway * 0.6, -420);
    ctx.quadraticCurveTo(side * 108, -320, side * 90, -210 + Math.sin(t * 3 + side) * 8);
    ctx.stroke();
  });

  // Glowing pinprick pale eyes
  if (eyeGlow > 0.02) {
    ctx.fillStyle = `rgba(248, 250, 252, ${eyeGlow})`;
    ctx.shadowColor = 'rgba(239, 68, 68, 0.9)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.arc(-20 + sway, -572, 6, 0, Math.PI * 2);
    ctx.arc(20 + sway, -572, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRuleNoteCloseup(ctx: CanvasRenderingContext2D, u: number, t: number) {
  // Parchment paper close-up framed inside dark desk top
  ctx.fillStyle = '#120D0A';
  ctx.fillRect(0, 0, REF_W, REF_H);

  const pop = easeOutBack(clamp(u / 0.25));
  ctx.save();
  ctx.translate(540, 920);
  ctx.scale(pop, pop);
  ctx.rotate(-0.025 + Math.sin(t * 1.4) * 0.005);

  // Drop shadow
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(-355, -445, 740, 930);

  // Yellowed aged memo sheet
  ctx.fillStyle = '#F7ECC8';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(-370, -470, 740, 930, 14);
  ctx.fill();
  ctx.stroke();

  // Horizontal ruled paper lines
  ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
  ctx.lineWidth = 3;
  for (let ly = -290; ly <= 360; ly += 65) {
    ctx.beginPath();
    ctx.moveTo(-330, ly);
    ctx.lineTo(330, ly);
    ctx.stroke();
  }

  // Tape strip at top
  ctx.fillStyle = 'rgba(215, 200, 160, 0.78)';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.fillRect(-110, -500, 220, 62);
  ctx.strokeRect(-110, -500, 220, 62);

  // Header
  ctx.fillStyle = PALETTE.RED;
  ctx.font = '900 54px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('GECE VARDİYASI KURALI', 0, -345);

  // Big circled 03:14
  ctx.fillStyle = PALETTE.INK;
  ctx.font = '900 120px "Courier New", monospace';
  ctx.fillText('03:14', 0, -165);

  // Red hand-drawn circle around 03:14
  const ringP = clamp((u - 0.12) / 0.25);
  if (ringP > 0) {
    ctx.strokeStyle = PALETTE.RED;
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, -180, 225, 86, -0.04, 0, Math.PI * 2 * ringP);
    ctx.stroke();
  }

  // Handwritten rule lines on the paper
  ctx.fillStyle = PALETTE.INK;
  ctx.font = 'italic 700 44px "Comic Sans MS", "Segoe Print", cursive, sans-serif';
  ctx.fillText('Asansör lobiye inerse,', 0, 15);
  ctx.fillText('ne duyarsan duy...', 0, 95);

  const warnScale = u > 0.5 ? 1 + Math.sin((u - 0.5) * 18) * 0.03 : 1;
  ctx.save();
  ctx.translate(0, 235);
  ctx.scale(warnScale, warnScale);
  ctx.fillStyle = PALETTE.RED;
  ctx.font = '900 58px Impact, "Arial Black", sans-serif';
  ctx.fillText('SAKIN ARKANA BAKMA!', 0, 0);
  ctx.restore();

  ctx.restore();
}

function drawLockedDoorsScene(ctx: CanvasRenderingContext2D, u: number, t: number) {
  // Heavy locked lobby entrance glass doors rattling slightly in the stormy wind
  ctx.fillStyle = '#070B13';
  ctx.fillRect(0, 0, REF_W, REF_H);

  // Rain streaked glass panels
  for (let side = 0; side < 2; side++) {
    const dx = side === 0 ? 115 : 550;
    ctx.save();
    ctx.fillStyle = '#0B1324';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 12;
    ctx.fillRect(dx, 260, 415, 1340);
    ctx.strokeRect(dx, 260, 415, 1340);
    // Rain drops on glass
    ctx.strokeStyle = 'rgba(147, 197, 253, 0.35)';
    ctx.lineWidth = 3;
    for (let r = 0; r < 14; r++) {
      const rx = dx + 35 + ((r * 67 + side * 41) % 350);
      const ry = 300 + ((r * 131 + t * 520) % 1220);
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 10, ry + 42);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Rattle vibration
  const rattle = Math.sin(t * 42) * Math.sin(u * Math.PI) * 9;
  ctx.save();
  ctx.translate(540 + rattle, 960);

  // Door handles wrapped in heavy steel chain + padlock
  ctx.fillStyle = '#64748B';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 7;
  ctx.fillRect(-130, -90, 32, 180);
  ctx.strokeRect(-130, -90, 32, 180);
  ctx.fillRect(98, -90, 32, 180);
  ctx.strokeRect(98, -90, 32, 180);

  // Chain links
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(-114, 0);
  ctx.quadraticCurveTo(0, 34, 114, 0);
  ctx.moveTo(-114, -18);
  ctx.quadraticCurveTo(0, 12, 114, -18);
  ctx.stroke();

  // Heavy brass padlock
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(0, 10, 42, Math.PI, 0);
  ctx.stroke();

  ctx.fillStyle = PALETTE.GOLD;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-55, 8, 110, 98, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.INK;
  ctx.font = '900 32px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('KİLİTLİ', 0, 68);
  ctx.restore();
}

function drawCctvMonitorReveal(
  ctx: CanvasRenderingContext2D,
  opts: {
    t: number;
    shotId: number;
    u: number;
  }
) {
  const { t, shotId, u } = opts;

  // Tight CCTV monitor bezel filling screen smoothly
  const push = shotId === 13 ? easeOutCubic(clamp(u / 0.35)) : 1;
  const zoomBehind = shotId === 14 ? easeInOutCubic(clamp(u / 0.55)) : 0;

  ctx.fillStyle = '#05070A';
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.save();
  // In Shot 14, pan/zoom onto the dark corner behind the guard's chair inside the CRT screen
  const camScale = lerp(lerp(0.88, 1.0, push), 1.48, zoomBehind);
  const camOffX = lerp(0, -210, zoomBehind);
  const camOffY = lerp(0, -190, zoomBehind);
  ctx.translate(REF_W / 2 + camOffX, REF_H / 2 + camOffY);
  ctx.scale(camScale, camScale);
  ctx.translate(-REF_W / 2, -REF_H / 2);

  // CRT Screen Outer Frame
  ctx.fillStyle = '#061510';
  ctx.fillRect(40, 180, 1000, 1560);

  // High-angle ceiling corner CCTV camera perspective of the lobby
  const feedGrad = ctx.createLinearGradient(0, 220, 0, 1700);
  feedGrad.addColorStop(0, '#061712');
  feedGrad.addColorStop(1, '#0E2920');
  ctx.fillStyle = feedGrad;
  ctx.fillRect(60, 220, 960, 1480);

  // Far hallway elevator viewed from above — WIDE OPEN and COMPLETELY EMPTY!
  ctx.fillStyle = '#040C09';
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 4;
  ctx.fillRect(145, 420, 270, 520);
  ctx.strokeRect(145, 420, 270, 520);

  // Empty interior box lines inside the elevator
  ctx.strokeStyle = 'rgba(110, 231, 183, 0.38)';
  ctx.lineWidth = 3;
  ctx.strokeRect(185, 465, 190, 405);
  ctx.beginPath();
  ctx.moveTo(145, 420);
  ctx.lineTo(185, 465);
  ctx.moveTo(415, 420);
  ctx.lineTo(375, 465);
  ctx.moveTo(145, 940);
  ctx.lineTo(185, 870);
  ctx.moveTo(415, 940);
  ctx.lineTo(375, 870);
  ctx.stroke();

  // "BOŞ" tag pointing into the empty elevator during Shot 13
  if (shotId === 13) {
    ctx.save();
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 7;
    ctx.strokeRect(130, 405, 300, 550);
    ctx.fillStyle = '#EF4444';
    ctx.font = '900 48px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOŞ', 280, 380);
    ctx.restore();
  }

  // Guard seated at foreground desk looking down into his monitor
  ctx.save();
  ctx.fillStyle = '#09221A';
  ctx.strokeStyle = '#34D399';
  ctx.lineWidth = 5;
  ctx.fillRect(420, 1340, 560, 340);
  ctx.strokeRect(420, 1340, 560, 340);
  ctx.restore();

  drawChar(
    ctx,
    GUARD_CFG,
    {
      x: 635,
      y: 1375,
      scale: 0.85,
      face: -0.35,
      pose: 'stressed',
      emotion: 'shocked',
    },
    t
  );

  // THE DARK CORNER RIGHT BEHIND HIS CHAIR (x: 785, y: 1290) — ENTITY NEVER LEFT!
  drawShadowEntity(ctx, 795, 1335, 1.05, 0.96, 1.0, t);

  // Red surveillance detection lock-on bracket in Shot 14
  if (shotId === 14) {
    const pulse = 0.65 + 0.35 * Math.sin(t * 10);
    ctx.save();
    ctx.strokeStyle = `rgba(239, 68, 68, ${pulse})`;
    ctx.lineWidth = 8;
    // Corner brackets around entity behind chair
    const bx = 670,
      by = 665,
      bw = 250,
      bh = 690,
      cLen = 45;
    ctx.beginPath();
    ctx.moveTo(bx, by + cLen);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + cLen, by);
    ctx.moveTo(bx + bw - cLen, by);
    ctx.lineTo(bx + bw, by);
    ctx.lineTo(bx + bw, by + cLen);
    ctx.moveTo(bx, by + bh - cLen);
    ctx.lineTo(bx, by + bh);
    ctx.lineTo(bx + cLen, by + bh);
    ctx.moveTo(bx + bw - cLen, by + bh);
    ctx.lineTo(bx + bw, by + bh);
    ctx.lineTo(bx + bw, by + bh - cLen);
    ctx.stroke();
    ctx.restore();

    if (u > 0.35) {
      drawRedMarkerRing(ctx, 795, 760, 95, 95, clamp((u - 0.35) / 0.35));
    }
  }

  ctx.restore();

  // CRT Green/Black Scanlines & Timestamp HUD Overlay (unscaled screen frame)
  ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
  for (let y = 180; y < 1740; y += 10) {
    ctx.fillRect(40, y, 1000, 3);
  }

  // REC indicator + 03:15 HUD
  const blinkRec = Math.floor(t * 2.2) % 2 === 0;
  ctx.save();
  ctx.fillStyle = '#071712';
  ctx.fillRect(60, 195, 960, 74);
  if (blinkRec) {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(105, 232, 13, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#6EE7B7';
  ctx.font = '900 32px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('REC · CAM-01 LOBİ', 135, 243);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#EF4444';
  ctx.fillText('03:15', 990, 243);
  ctx.restore();

  // Heavy CRT bezel border
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 44;
  ctx.strokeRect(20, 160, 1040, 1600);
}

export function renderElevatorRuleFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  totalDuration: number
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
  let shotStart = active.start;
  let shotEnd = active.end;
  for (let i = pIdx - 1; i >= 0 && phrases[i].shotId === shotId; i--) shotStart = phrases[i].start;
  for (let i = pIdx + 1; i < phrases.length && phrases[i].shotId === shotId; i++) {
    shotEnd = phrases[i].end;
  }
  const lt = Math.max(0, t - shotStart);
  const u = clamp(lt / Math.max(0.25, shotEnd - shotStart));

  // Route dedicated close-up shots cleanly
  if (shotId === 2) {
    drawRuleNoteCloseup(ctx, u, t);
  } else if (shotId === 6) {
    drawLockedDoorsScene(ctx, u, t);
  } else if (shotId === 13 || shotId === 14) {
    drawCctvMonitorReveal(ctx, { t, shotId, u });
  } else {
    // Main lobby + desk + corridor stage with dynamic horror camera
    let camScale = 1.0;
    let camX = 0;
    let camY = 0;

    if (shotId === 4) {
      // Zoom slowly toward the dark corridor elevator as 03:11 hits
      const z = easeInOutCubic(u);
      camScale = lerp(1.0, 1.38, z);
      camY = lerp(0, 110, z);
    } else if (shotId === 5) {
      // Tight focus on the red countdown numbers
      camScale = lerp(1.38, 1.72, u);
      camY = 230;
    } else if (shotId === 7) {
      // 03:14 — elevator opens behind the guard!
      camScale = lerp(1.22, 1.08, u);
      camY = 40;
    } else if (shotId === 8) {
      // Guard squeezes eyes shut in chair
      camScale = lerp(1.08, 1.32, easeOutCubic(u));
      camX = -45;
      camY = -120;
    } else if (shotId === 9) {
      // Towering shadow looms behind chair
      camScale = lerp(1.18, 1.05, u);
      camY = -30;
    } else if (shotId === 10) {
      // Extreme tense close-up as "Neden bakmıyorsun?" whispers by ear
      camScale = lerp(1.35, 1.56, easeInOutCubic(u));
      camX = -55;
      camY = -95;
    } else if (shotId === 11) {
      // Freeze then retreating shadow
      camScale = lerp(1.12, 1.0, u);
      camY = 0;
    } else if (shotId === 12) {
      // Guard sighs in relief & looks toward his CRT screen
      camScale = lerp(1.0, 1.24, easeInOutCubic(u));
      camX = 115;
      camY = -150;
    }

    ctx.save();
    ctx.translate(REF_W / 2 + camX, REF_H / 2 + camY);
    ctx.scale(camScale, camScale);
    ctx.translate(-REF_W / 2, -REF_H / 2);

    // Dynamic elevator countdown number synced precisely with Shot 5 speech ("Altı... beş... dört... üç...")
    let elevNum = '6';
    if (shotId < 4) elevNum = '7';
    else if (shotId === 4) elevNum = '7';
    else if (shotId === 5) {
      if (u < 0.45) elevNum = '6';
      else if (u < 0.62) elevNum = '5';
      else if (u < 0.77) elevNum = '4';
      else elevNum = '3';
    } else if (shotId === 7) {
      elevNum = u < 0.25 ? '2' : '1';
    } else if (shotId >= 8) {
      elevNum = '1';
    }

    const clockText = shotId < 4 ? '02:58' : shotId < 7 ? '03:11' : '03:14';
    const clockRed = shotId >= 7;
    const elevLight = shotId >= 4 ? (shotId === 4 ? clamp(u * 1.4) : 1.0) : 0;
    let doorOpen = 0;
    if (shotId === 7) doorOpen = easeOutCubic(clamp((u - 0.35) / 0.6));
    else if (shotId >= 8 && shotId <= 10) doorOpen = 1.0;
    else if (shotId === 11) doorOpen = u < 0.68 ? 1.0 : 1 - easeInOutCubic(clamp((u - 0.68) / 0.28));

    const flicker =
      shotId === 1 || shotId === 4
        ? 0.6 + 0.4 * Math.sin(t * 23) * Math.sin(t * 7)
        : shotId >= 7 && shotId <= 10
          ? 0.25 + 0.15 * Math.sin(t * 17)
          : 0.75;
    const lightning = shotId === 3 && u > 0.55 && u < 0.68 ? Math.sin(((u - 0.55) / 0.13) * Math.PI) : 0;

    drawLobbyBackdrop(ctx, {
      t,
      clockText,
      clockRed,
      elevLight,
      elevNum,
      doorOpen,
      rainLevel: shotId === 3 ? 1.0 : 0.6,
      lightning,
      flicker,
    });

    // Cold creeping frost mist on floor when elevator opens (Shots 7..10)
    if (shotId >= 7 && shotId <= 10) {
      const fogAlpha = shotId === 7 ? clamp((u - 0.45) / 0.5) * 0.45 : 0.45;
      const fg = ctx.createLinearGradient(0, 1080, 0, 1400);
      fg.addColorStop(0, 'rgba(147, 197, 253, 0)');
      fg.addColorStop(0.5, `rgba(186, 230, 253, ${fogAlpha})`);
      fg.addColorStop(1, 'rgba(147, 197, 253, 0)');
      ctx.fillStyle = fg;
      ctx.fillRect(280, 1080, 520, 320);
    }

    // Wet dark footprints leading closer from elevator (Shot 9..12)
    if (shotId >= 9 && shotId <= 12) {
      const stepsShown = shotId === 9 ? Math.floor(clamp(u / 0.75) * 5) : 5;
      ctx.fillStyle = 'rgba(2, 6, 23, 0.72)';
      for (let s = 0; s < stepsShown; s++) {
        const fy = lerp(1135, 1345, s / 4);
        const fx = 540 + (s % 2 === 0 ? -24 : 24);
        ctx.beginPath();
        ctx.ellipse(fx, fy, 13, 21, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Towering shadow entity behind the desk/guard
    if (shotId === 9 || shotId === 10 || shotId === 11) {
      let entY = 1365;
      let entScale = 1.05;
      let entAlpha = 0.94;
      if (shotId === 9) {
        entScale = lerp(0.55, 1.08, easeOutCubic(clamp((u - 0.2) / 0.7)));
        entY = lerp(1150, 1365, easeOutCubic(clamp((u - 0.2) / 0.7)));
        entAlpha = clamp(u / 0.35) * 0.95;
      } else if (shotId === 10) {
        entScale = 1.18;
        entY = 1385;
      } else if (shotId === 11) {
        const rec = clamp((u - 0.38) / 0.45);
        entScale = lerp(1.08, 0.52, rec);
        entY = lerp(1365, 1135, rec);
        entAlpha = lerp(0.92, 0.0, rec);
      }
      drawShadowEntity(ctx, 645, entY, entScale, entAlpha, shotId === 10 ? 1.0 : 0.75, t);
    }

    // Guard seated behind desk (visible from chest/arms up above desk at y=1360)
    const guardPose =
      shotId === 3
        ? 'sip'
        : shotId === 8 || shotId === 9 || shotId === 10 || shotId === 11
          ? 'stressed'
          : shotId === 12
            ? 'point'
            : 'idle';
    const guardEmo =
      shotId === 1
        ? 'neutral'
        : shotId === 3
          ? 'calm'
          : shotId === 4 || shotId === 5
            ? 'worried'
            : shotId >= 7 && shotId <= 11
              ? 'shocked'
              : 'tired';

    // Subtle shiver while holding breath
    const shiverX =
      shotId >= 8 && shotId <= 11 ? Math.sin(t * 36) * 2.5 : 0;

    drawChar(
      ctx,
      GUARD_CFG,
      {
        x: 580 + shiverX,
        y: 1525,
        scale: 1.04,
        face: shotId === 12 ? -0.65 : shotId === 3 ? 0.3 : 0.05,
        pose: guardPose,
        emotion: guardEmo,
        sit: true,
        rimLight: elevLight > 0.3,
        rimColor: '#F59E0B',
      },
      t
    );

    // Override tightly shut eyes & sweat drops in Shot 8-11
    if (shotId >= 8 && shotId <= 11) {
      ctx.save();
      ctx.translate(580 + shiverX, 1085);
      // Paint skin circle over head eyes and draw squeezed >< eyes
      ctx.fillStyle = '#EBC79C';
      ctx.beginPath();
      ctx.ellipse(0, 0, 58, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 6.5;
      ctx.lineCap = 'round';
      // Left eye >
      ctx.beginPath();
      ctx.moveTo(-36, -12);
      ctx.lineTo(-16, -2);
      ctx.lineTo(-36, 8);
      ctx.stroke();
      // Right eye <
      ctx.beginPath();
      ctx.moveTo(36, -12);
      ctx.lineTo(16, -2);
      ctx.lineTo(36, 8);
      ctx.stroke();

      // Cold blue sweat drop
      ctx.fillStyle = '#60A5FA';
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(64, -22);
      ctx.quadraticCurveTo(75, -2, 64, 8);
      ctx.quadraticCurveTo(53, -2, 64, -22);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Front desk overlays guard's legs
    drawSecurityDesk(ctx, {
      t,
      noteShake: shotId === 8 || shotId === 10 ? 1.0 : 0.0,
      monitorMode: shotId === 12 ? 'static' : 'normal',
      coffeeSteam: shotId <= 4,
    });

    // Shot 9-10: Cold frost breath tendrils curling around the back of guard's neck/ear
    if (shotId === 9 || shotId === 10) {
      ctx.save();
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.65)';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      for (let w = 0; w < 3; w++) {
        const wy = 1045 + w * 24;
        ctx.beginPath();
        ctx.moveTo(680, wy);
        ctx.quadraticCurveTo(
          640,
          wy - 18 + Math.sin(t * 7 + w) * 10,
          595,
          wy + 4
        );
        ctx.stroke();
      }
      ctx.restore();
    }

    // Shot 10: Ghostly pale whisper waves & looming head inches behind guard's ear
    if (shotId === 10 && u > 0.3) {
      const wp = clamp((u - 0.3) / 0.4);
      ctx.save();
      ctx.translate(648, 1068);
      for (let r = 0; r < 3; r++) {
        const rad = 26 + r * 24 + ((t * 48) % 24);
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.42 * wp * (1 - r * 0.25)})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(0, 0, rad, Math.PI * 0.65, Math.PI * 1.35);
        ctx.stroke();
      }
      ctx.restore();
    }

    ctx.restore();
  }

  // Subtle dark horror vignette around edges (kept crisp, no heavy blur)
  const vig = ctx.createRadialGradient(540, 960, 440, 540, 960, 1140);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(4, 6, 12, 0.58)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  // Subtle top corner scene time watermark (diegetic shift clock, fades out during monitor reveal)
  if (shotId < 13 && t < totalDuration) {
    ctx.save();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.68)';
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(42, 46, 210, 52, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = shotId >= 7 ? '#F87171' : '#93C5FD';
    ctx.font = '900 28px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(shotId < 4 ? '02:58 GECE' : shotId < 7 ? '03:11 GECE' : '03:14 GECE', 147, 73);
    ctx.restore();
  }

  ctx.restore();
}
