import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  drawStamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  seededRand,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

function lerpHex(hexA: string, hexB: string, t: number): string {
  const u = clamp(t);
  const a = parseInt(hexA.slice(1), 16);
  const b = parseInt(hexB.slice(1), 16);
  const r = Math.round(lerp((a >> 16) & 255, (b >> 16) & 255, u));
  const g = Math.round(lerp((a >> 8) & 255, (b >> 8) & 255, u));
  const bl = Math.round(lerp(a & 255, b & 255, u));
  return `rgb(${r},${g},${bl})`;
}

const WOMAN_A_CFG: CharConfig = {
  id: 'lp_woman_a',
  skin: 'fair',
  outfit: 'dress',
  torsoColor: '#FF5CA8',
  torsoShadow: '#DB2777',
  hair: 'long',
  hairColor: '#3B2318',
};

const WOMAN_B_CFG: CharConfig = {
  id: 'lp_woman_b',
  skin: 'tan',
  outfit: 'hoodie',
  torsoColor: '#38BDF8',
  torsoShadow: '#0284C7',
  hair: 'long',
  hairColor: '#1F1A18',
};

const DOCTOR_CFG: CharConfig = {
  id: 'lp_doctor',
  skin: 'light',
  outfit: 'suit',
  torsoColor: '#F8FAFC',
  torsoShadow: '#CBD5E1',
  tieColor: '#0D9488',
  hair: 'short',
  hairColor: '#332924',
  glasses: true,
};

const OFFICIAL_CFG: CharConfig = {
  id: 'lp_official',
  skin: 'olive',
  outfit: 'suit',
  torsoColor: '#1E293B',
  torsoShadow: '#0F172A',
  tieColor: '#FACC15',
  hair: 'slick',
  hairColor: '#292524',
};

const YOUNGEST_CFG: CharConfig = {
  id: 'lp_youngest',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#60A5FA',
  torsoShadow: '#2563EB',
  hair: 'short',
  hairColor: '#221C1A',
};

const ELDER_A_CFG: CharConfig = {
  id: 'lp_elder_a',
  skin: 'light',
  outfit: 'sweater',
  torsoColor: '#64748B',
  torsoShadow: '#475569',
  hair: 'bald',
  hairColor: '#CBD5E1',
  glasses: true,
};

function drawTopBanner(
  ctx: CanvasRenderingContext2D,
  label: string,
  accent: string,
  y = 148,
  prog = 1
) {
  if (prog <= 0) return;
  const sc = easeOutBack(clamp(prog));
  ctx.save();
  ctx.translate(REF_W / 2, y);
  ctx.scale(sc, sc);
  ctx.font = '900 32px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const tw = ctx.measureText(label).width;
  const w = Math.max(300, tw + 74);
  const h = 64;

  ctx.fillStyle = 'rgba(14, 16, 23, 0.9)';
  ctx.strokeStyle = accent;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = accent;
  ctx.fillRect(-w / 2 + 16, -16, 8, 32);

  ctx.fillStyle = '#F8FAFC';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 6, 1);
  ctx.restore();
}

function drawPlanetEarth(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  t: number,
  dangerAmt = 0
) {
  ctx.save();
  ctx.translate(cx, cy);

  const glow = ctx.createRadialGradient(0, 0, r * 0.78, 0, 0, r * 1.42);
  glow.addColorStop(
    0,
    dangerAmt > 0.5 ? 'rgba(239, 68, 68, 0.45)' : 'rgba(56, 189, 248, 0.45)'
  );
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.42, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = lerpHex('#1D8CE0', '#2B1D38', dangerAmt * 0.65);
  ctx.fill();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.clip();

  const shift = ((t * 42) % (r * 2.4)) - r * 1.2;
  ctx.fillStyle = lerpHex('#4ADE80', '#9F1239', dangerAmt * 0.45);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;

  ctx.beginPath();
  ctx.ellipse(-r * 0.4 + shift * 0.5, -r * 0.2, r * 0.34, r * 0.4, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(r * 0.36 + shift * 0.5, -r * 0.14, r * 0.4, r * 0.36, -0.18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(r * 0.26 + shift * 0.5, r * 0.34, r * 0.24, r * 0.3, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = 'rgba(10, 14, 28, 0.28)';
  ctx.beginPath();
  ctx.arc(r * 0.45, r * 0.2, r * 1.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawCalendarCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  topText: string,
  bigText: string,
  headerCol: string,
  scale = 1,
  rot = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
  ctx.beginPath();
  ctx.roundRect(-124 + 10, -134 + 14, 248, 268, 24);
  ctx.fill();

  ctx.fillStyle = '#FFFDF5';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.roundRect(-124, -134, 248, 268, 24);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-124, -134, 248, 268, 24);
  ctx.clip();
  ctx.fillStyle = headerCol;
  ctx.fillRect(-124, -134, 248, 76);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-124, -58);
  ctx.lineTo(124, -58);
  ctx.stroke();
  ctx.restore();

  [-62, 62].forEach((rx) => {
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(rx - 10, -152, 20, 38, 8);
    ctx.fill();
    ctx.stroke();
  });

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 32px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(topText, 0, -94);

  ctx.fillStyle = PALETTE.INK;
  ctx.font = '900 104px Impact, "Arial Black", sans-serif';
  ctx.fillText(bigText, 0, 42);
  ctx.restore();
}

function drawConfetti(ctx: CanvasRenderingContext2D, t: number, count = 42, yMax = 1480) {
  const rng = seededRand(88121);
  const cols = ['#FF5CA8', '#FACC15', '#4ADE80', '#38BDF8', '#FB923C'];
  for (let i = 0; i < count; i++) {
    const bx = rng() * REF_W;
    const speed = 170 + rng() * 210;
    const phase = rng() * yMax;
    const cy = ((phase + t * speed) % (yMax + 80)) - 40;
    const cx = bx + Math.sin(t * 3.5 + i) * 35;
    const rot = t * (2 + rng() * 3) + i;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.fillStyle = cols[i % cols.length];
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 2.5;
    ctx.fillRect(-13, -7, 26, 14);
    ctx.strokeRect(-13, -7, 26, 14);
    ctx.restore();
  }
}

function drawPadlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  closedAmt: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  const shackleY = lerp(-44, 0, clamp(closedAmt));
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 22;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, -68 + shackleY, 44, Math.PI, 0);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(0, -68 + shackleY, 55, Math.PI, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -68 + shackleY, 33, Math.PI, 0);
  ctx.stroke();

  ctx.fillStyle = '#F59E0B';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(-78, -62, 156, 128, 22);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.arc(0, -10, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-10, -4);
  ctx.lineTo(10, -4);
  ctx.lineTo(14, 34);
  ctx.lineTo(-14, 34);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawCleanFloorStage(
  ctx: CanvasRenderingContext2D,
  wallTop: string,
  wallBot: string,
  floorCol: string,
  floorY = 1465
) {
  const wg = ctx.createLinearGradient(0, 0, 0, floorY);
  wg.addColorStop(0, wallTop);
  wg.addColorStop(1, wallBot);
  ctx.fillStyle = wg;
  ctx.fillRect(-120, -120, REF_W + 240, floorY + 120);

  ctx.fillStyle = floorCol;
  ctx.fillRect(-120, floorY, REF_W + 240, REF_H - floorY + 160);

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-120, floorY);
  ctx.lineTo(REF_W + 120, floorY);
  ctx.stroke();
}

export function renderLastPeriodFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number,
  lang: 'en' | 'tr' = 'en'
) {
  const isTr = lang === 'tr';
  const ct = clamp(t, 0, duration);
  let activeIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (ct < phrases[i].end) {
      activeIdx = i;
      break;
    }
  }
  const active = phrases[activeIdx] ?? phrases[0];
  const sid = active.shotId;
  const lt = Math.max(0, ct - active.start);
  const segLen = Math.max(0.25, active.end - active.start);
  const u = clamp(lt / segLen);

  // Impact shake on shock beats
  let shakeX = 0;
  let shakeY = 0;
  if (
    (sid === 5 && lt < 0.35) ||
    (sid === 7 && u > 0.65 && u < 0.92) ||
    (sid === 9 && lt < 0.32) ||
    (sid === 12 && u > 0.66 && u < 0.88)
  ) {
    const mag = sid === 7 ? 14 : 10;
    shakeX = Math.sin(ct * 62) * mag;
    shakeY = Math.cos(ct * 54) * mag;
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);
  ctx.translate(shakeX, shakeY);

  // =========================================================================
  // SHOT 1: "What if every woman on Earth had her last period... today?"
  // =========================================================================
  if (sid === 1) {
    const bg = ctx.createLinearGradient(0, 0, 0, REF_H);
    bg.addColorStop(0, '#0B132B');
    bg.addColorStop(0.65, '#1C2541');
    bg.addColorStop(1, '#080B14');
    ctx.fillStyle = bg;
    ctx.fillRect(-40, -40, REF_W + 80, REF_H + 80);

    const rng = seededRand(410);
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    for (let i = 0; i < 42; i++) {
      ctx.beginPath();
      ctx.arc(rng() * REF_W, rng() * 1420, 1.5 + rng() * 2.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Shockwave when saying "today?"
    if (u > 0.72) {
      const rp = (u - 0.72) / 0.28;
      ctx.strokeStyle = `rgba(255, 92, 168, ${1 - rp})`;
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.arc(540, 760, 210 + rp * 420, 0, Math.PI * 2);
      ctx.stroke();
    }

    const earthScale = lerp(0.92, 1.05, easeOutCubic(u));
    drawPlanetEarth(ctx, 540, 760, 220 * earthScale, ct, u > 0.78 ? (u - 0.78) * 3 : 0);

    drawChar(
      ctx,
      WOMAN_A_CFG,
      { x: 210, y: 1410, scale: 0.84, face: 0.6, pose: 'shrug', emotion: 'thinking', rimLight: true },
      ct
    );
    drawChar(
      ctx,
      WOMAN_B_CFG,
      {
        x: 870,
        y: 1410,
        scale: 0.84,
        face: -0.6,
        pose: u > 0.7 ? 'stressed' : 'explain',
        emotion: u > 0.7 ? 'shocked' : 'thinking',
        rimLight: true,
      },
      ct
    );

    drawPopLabel(
      ctx,
      isTr ? 'YA BUGÜN DURSAYDI...' : 'WHAT IF IT STOPPED...',
      540,
      250,
      clamp(lt / 0.45),
      PALETTE.WHITE,
      900,
      62
    );
    const hitToday = isTr ? 0.69 : 0.74;
    if (u > hitToday) {
      drawCalendarCard(
        ctx,
        540,
        1180,
        isTr ? '1. GÜN' : 'DAY 1',
        isTr ? 'BUGÜN' : 'TODAY',
        '#E11D48',
        0.65 * easeOutBack(clamp((u - hitToday) / 0.16)),
        -0.06
      );
      drawPopLabel(
        ctx,
        isTr ? 'BUGÜN?!' : 'TODAY?!',
        540,
        355,
        clamp((u - hitToday) / 0.16),
        '#FACC15',
        700,
        82
      );
    }

    // =========================================================================
    // SHOT 2: "For the first month, half the planet celebrates."
    // =========================================================================
  } else if (sid === 2) {
    drawCleanFloorStage(ctx, '#FFE8B8', '#FFF6DC', '#D9A76A');
    drawConfetti(ctx, ct, 46, 1465);

    drawTopBanner(
      ctx,
      isTr ? '1. AY · DÜNYA BAYRAM EDİYOR' : 'MONTH 1 · GLOBAL CELEBRATION',
      '#16A34A',
      148,
      lt / 0.35
    );
    drawCalendarCard(ctx, 540, 425, isTr ? 'AY' : 'MONTH', '01', '#16A34A', 0.92, -0.04);

    const jump1 = Math.abs(Math.sin(ct * 8.5)) * 55;
    const jump2 = Math.abs(Math.sin(ct * 8.5 + 1.4)) * 55;
    drawChar(
      ctx,
      WOMAN_A_CFG,
      { x: 315, y: 1470 - jump1, scale: 0.95, face: 0.45, pose: 'celebrate', emotion: 'excited' },
      ct
    );
    drawChar(
      ctx,
      WOMAN_B_CFG,
      { x: 765, y: 1470 - jump2, scale: 0.95, face: -0.45, pose: 'celebrate', emotion: 'happy' },
      ct
    );

    drawPopLabel(
      ctx,
      isTr ? '%50 KUTLUYOR!' : '50% CELEBRATES!',
      540,
      725,
      clamp((u - 0.2) / 0.3),
      '#FACC15',
      860,
      66
    );

    // =========================================================================
    // SHOT 3: "No more cramps, no ruined plans,"
    // =========================================================================
  } else if (sid === 3) {
    drawCleanFloorStage(ctx, '#FFF4D6', '#FDE68A', '#C89660');
    drawTopBanner(
      ctx,
      isTr ? '1. AY · SIFIR YAN ETKİ' : 'MONTH 1 · ZERO SIDE EFFECTS',
      '#16A34A',
      148,
      1
    );

    // Two bright comparison cards
    const p1 = easeOutBack(clamp(lt / 0.35));
    const p2 = easeOutBack(clamp((lt - 0.9) / 0.35));

    // Left Card: CRAMPS -> 0% PAIN
    ctx.save();
    ctx.translate(295, 690);
    ctx.scale(p1, p1);
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(-210, -240, 420, 480, 28);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FEE2E2';
    ctx.beginPath();
    ctx.roundRect(-180, -205, 360, 260, 18);
    ctx.fill();
    ctx.stroke();

    // Lightning pain zig-zag icon crossed out
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(15, -160);
    ctx.lineTo(-42, -72);
    ctx.lineTo(2, -72);
    ctx.lineTo(-28, 18);
    ctx.lineTo(48, -90);
    ctx.lineTo(4, -90);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Green giant check
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(-110, -145);
    ctx.lineTo(110, -5);
    ctx.moveTo(110, -145);
    ctx.lineTo(-110, -5);
    ctx.stroke();

    ctx.fillStyle = PALETTE.INK;
    ctx.font = '900 40px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isTr ? 'SANCI YOK' : 'NO CRAMPS', 0, 128);
    ctx.fillStyle = '#16A34A';
    ctx.font = '900 32px -apple-system, sans-serif';
    ctx.fillText(isTr ? '%0 AĞRI ✓' : '0% PAIN ✓', 0, 182);
    ctx.restore();

    // Right Card: PLANS SAVED
    if (p2 > 0) {
      ctx.save();
      ctx.translate(785, 690);
      ctx.scale(p2, p2);
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.roundRect(-210, -240, 420, 480, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.roundRect(-180, -205, 360, 260, 18);
      ctx.fill();
      ctx.stroke();

      // Sun & Beach umbrella icon
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(92, -145, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(-18, -120);
      ctx.lineTo(-18, 22);
      ctx.stroke();

      ctx.fillStyle = '#FF5CA8';
      ctx.beginPath();
      ctx.arc(-18, -110, 78, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = PALETTE.INK;
      ctx.font = '900 36px -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(isTr ? 'TATİL KURTULDU' : 'PLANS SAVED', 0, 128);
      ctx.fillStyle = '#0284C7';
      ctx.font = '900 32px -apple-system, sans-serif';
      ctx.fillText(isTr ? 'PLANLAR TAMAM ✓' : 'VACATION ON ✓', 0, 182);
      ctx.restore();
    }

    drawChar(
      ctx,
      WOMAN_A_CFG,
      { x: 540, y: 1470, scale: 0.96, face: 0.2, pose: 'celebrate', emotion: 'happy' },
      ct
    );

    // =========================================================================
    // SHOT 4: "and drugstore aisles switch from pads to chocolate overnight."
    // =========================================================================
  } else if (sid === 4) {
    drawCleanFloorStage(ctx, '#FCE7F3', '#FBCFE8', '#D1A084');
    drawTopBanner(
      ctx,
      isTr ? 'MARKET · 4. REYON' : 'PHARMACY · AISLE 4',
      '#DB2777',
      148,
      1
    );

    const morphProg = easeInOutCubic(clamp((u - 0.34) / 0.28));

    // Store shelf unit
    ctx.fillStyle = '#F8FAFC';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(140, 280, 800, 720, 22);
    ctx.fill();
    ctx.stroke();

    // Signboard on top of shelf
    ctx.fillStyle = lerpHex('#EC4899', '#78350F', morphProg);
    ctx.fillRect(175, 315, 730, 84);
    ctx.strokeRect(175, 315, 730, 84);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 42px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(
      morphProg > 0.5
        ? isTr
          ? 'ÇİKOLATA REYONU 🍫'
          : 'CHOCOLATE AISLE 🍫'
        : isTr
          ? 'KİŞİSEL BAKIM REYONU'
          : 'FEMININE CARE AISLE',
      540,
      358
    );

    // 2 Shelves x 4 Items morphing from pastel Pads boxes into Gold Chocolate bars!
    [605, 835].forEach((shelfY, row) => {
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(160, shelfY, 760, 22);
      ctx.strokeRect(160, shelfY, 760, 22);

      for (let col = 0; col < 4; col++) {
        const bx = 255 + col * 190;
        const localM = clamp(morphProg * 1.4 - (row * 0.2 + col * 0.08));
        const flipScaleX = Math.max(0.12, Math.abs(Math.cos(localM * Math.PI)));
        const isChoco = localM >= 0.5;

        ctx.save();
        ctx.translate(bx, shelfY - 92);
        ctx.scale(flipScaleX, 1);
        ctx.fillStyle = isChoco ? '#78350F' : '#F472B6';
        ctx.strokeStyle = PALETTE.INK;
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.roundRect(-62, -88, 124, 176, 14);
        ctx.fill();
        ctx.stroke();

        // Gold wrapper corner if chocolate, white stripe if pad box
        ctx.fillStyle = isChoco ? '#FACC15' : '#FDF2F8';
        ctx.fillRect(-52, -72, 104, 52);
        ctx.fillStyle = PALETTE.INK;
        ctx.font = '900 22px -apple-system, sans-serif';
        ctx.fillText(
          isChoco ? (isTr ? 'ÇİKO' : 'CHOCO') : isTr ? 'PED' : 'PADS',
          0,
          25
        );
        ctx.restore();
      }
    });

    if (morphProg > 0.55) {
      drawPopLabel(
        ctx,
        isTr ? '%100 ÇİKOLATA!' : '100% CHOCOLATE!',
        540,
        1110,
        clamp((morphProg - 0.55) / 0.35),
        '#FACC15',
        860,
        64
      );
    }

    drawChar(
      ctx,
      WOMAN_B_CFG,
      {
        x: 240,
        y: 1475,
        scale: 0.9,
        face: 0.75,
        pose: morphProg > 0.5 ? 'celebrate' : 'hold',
        emotion: morphProg > 0.5 ? 'excited' : 'smile',
      },
      ct
    );

    // =========================================================================
    // SHOT 5: "Then month two hits, and doctors freeze."
    // =========================================================================
  } else if (sid === 5) {
    drawCleanFloorStage(ctx, '#091926', '#102A3D', '#1E293B');

    // Emergency teal/red strobe flicker
    if (Math.sin(ct * 16) > 0.35) {
      ctx.fillStyle = 'rgba(225, 29, 72, 0.14)';
      ctx.fillRect(0, 0, REF_W, REF_H);
    }

    drawTopBanner(
      ctx,
      isTr ? '2. AY · TIBBİ ALARM' : 'MONTH 02 · MEDICAL ALERT',
      '#EF4444',
      148,
      lt / 0.25
    );

    // Old Month 1 page flying off, Month 2 crimson page slamming in!
    const fallP = clamp(lt / 0.55);
    if (fallP < 1) {
      drawCalendarCard(
        ctx,
        540 - fallP * 420,
        420 + fallP * 320,
        isTr ? 'AY' : 'MONTH',
        '01',
        '#16A34A',
        0.86,
        -fallP * 0.9
      );
    }
    drawCalendarCard(
      ctx,
      540,
      430,
      isTr ? 'AY' : 'MONTH',
      '02',
      '#DC2626',
      0.95 * easeOutBack(clamp(lt / 0.32)),
      0.03
    );

    // Doctor freezing on the right looking at glowing medical chart
    drawChar(
      ctx,
      DOCTOR_CFG,
      {
        x: 730,
        y: 1475,
        scale: 1.04,
        face: -0.65,
        pose: 'stressed',
        emotion: 'shocked',
        rimLight: true,
        rimColor: '#38BDF8',
      },
      ct
    );

    // Ice frost crystals / freeze pop
    if (u > 0.45) {
      drawPopLabel(
        ctx,
        isTr ? 'DOKTORLAR DONAKALDI!' : 'DOCTORS FREEZE!',
        420,
        825,
        clamp((u - 0.45) / 0.22),
        '#7FC8F8',
        820,
        62
      );
    }

    // =========================================================================
    // SHOT 6: "No cycles means no eggs."
    // =========================================================================
  } else if (sid === 6) {
    drawCleanFloorStage(ctx, '#081224', '#0F172A', '#1E293B');
    drawTopBanner(
      ctx,
      isTr ? 'BİYOLOJİK TARAMA · SONUÇ' : 'BIOLOGICAL SCAN · RESULT',
      '#38BDF8',
      148,
      1
    );

    // Floating sci-fi hologram screen
    ctx.fillStyle = 'rgba(15, 23, 42, 0.92)';
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(100, 290, 880, 680, 30);
    ctx.fill();
    ctx.stroke();

    // Left panel: CYCLE = OFF
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(145, 370, 330, 370, 20);
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.arc(310, 515, 76, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(256, 461);
    ctx.lineTo(364, 569);
    ctx.stroke();

    ctx.fillStyle = '#FCA5A5';
    ctx.font = '900 32px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isTr ? 'DÖNGÜ: KAPALI' : 'CYCLES: OFF', 310, 670);

    // Center glowing arrow
    ctx.fillStyle = '#38BDF8';
    ctx.font = '900 72px sans-serif';
    ctx.fillText('➔', 540, 535);

    // Right panel: NEW EGGS = 0
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(605, 370, 330, 370, 20);
    ctx.fill();
    ctx.stroke();

    const eggCount = Math.max(0, Math.round(lerp(99, 0, easeOutCubic(clamp(u / 0.65)))));
    ctx.fillStyle = eggCount === 0 ? '#EF4444' : '#38BDF8';
    ctx.font = '900 130px Impact, sans-serif';
    ctx.fillText(String(eggCount), 770, 525);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 32px -apple-system, sans-serif';
    ctx.fillText(isTr ? 'YENİ YUMURTA: 0' : 'NEW EGGS: 0', 770, 670);

    drawPopLabel(
      ctx,
      isTr ? 'DÖNGÜ YOK = YUMURTA YOK' : 'NO CYCLES = NO EGGS',
      540,
      880,
      clamp((u - 0.35) / 0.25),
      '#FCA5A5',
      840,
      50
    );

    drawChar(
      ctx,
      DOCTOR_CFG,
      { x: 280, y: 1475, scale: 0.9, face: 0.75, pose: 'point', emotion: 'worried', rimLight: true },
      ct
    );

    // =========================================================================
    // SHOT 7: "And no eggs means humanity's birth rate just dropped to zero."
    // =========================================================================
  } else if (sid === 7) {
    drawCleanFloorStage(ctx, '#180912', '#2D0A1B', '#14080E');
    drawTopBanner(
      ctx,
      isTr ? 'KÜRESEL DOĞUM ORANI · CANLI' : 'GLOBAL DEMOGRAPHICS · LIVE',
      '#EF4444',
      148,
      1
    );

    // Giant Hologram Chart crashing to 0.00%
    ctx.fillStyle = 'rgba(15, 10, 18, 0.92)';
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(95, 280, 890, 670, 28);
    ctx.fill();
    ctx.stroke();

    // Grid lines
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 3;
    for (let gy = 360; gy <= 840; gy += 120) {
      ctx.beginPath();
      ctx.moveTo(140, gy);
      ctx.lineTo(940, gy);
      ctx.stroke();
    }

    const dropProg = easeInOutCubic(clamp(u / 0.76));
    const pts: [number, number][] = [
      [155, 420],
      [295, 435],
      [425, 415],
      [530, 445],
      [625, 650],
      [735, 835],
      [910, 840],
    ];
    const maxSeg = (pts.length - 1) * dropProg;
    ctx.strokeStyle = dropProg > 0.65 ? '#EF4444' : '#4ADE80';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) {
      if (i <= Math.floor(maxSeg)) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      } else if (i === Math.floor(maxSeg) + 1) {
        const f = maxSeg - Math.floor(maxSeg);
        ctx.lineTo(lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f));
        break;
      }
    }
    ctx.stroke();

    if (dropProg > 0.75) {
      drawPopLabel(
        ctx,
        isTr ? 'DOĞUM ORANI: %0.00' : 'BIRTH RATE: 0.00%',
        540,
        560,
        clamp((dropProg - 0.75) / 0.25),
        '#EF4444',
        860,
        70
      );
      drawStamp(
        ctx,
        isTr ? 'SIFIR DOĞUM' : 'ZERO BIRTHS',
        540,
        1085,
        (u - 0.68) * 1.4,
        -7,
        '#EF4444'
      );
    }

    drawChar(
      ctx,
      DOCTOR_CFG,
      {
        x: 780,
        y: 1475,
        scale: 0.92,
        face: -0.7,
        pose: 'facepalm',
        emotion: 'shocked',
        rimLight: true,
        rimColor: '#EF4444',
      },
      ct
    );

    // =========================================================================
    // SHOT 8: "Panic explodes overnight."
    // =========================================================================
  } else if (sid === 8) {
    const bg = ctx.createLinearGradient(0, 0, 0, 1465);
    bg.addColorStop(0, '#070A16');
    bg.addColorStop(1, '#260B18');
    ctx.fillStyle = bg;
    ctx.fillRect(-40, -40, REF_W + 80, 1520);

    // Flashing red/blue siren wash
    const isRed = Math.floor(ct * 8) % 2 === 0;
    ctx.fillStyle = isRed ? 'rgba(239, 68, 68, 0.26)' : 'rgba(59, 130, 246, 0.26)';
    ctx.fillRect(-40, -40, REF_W + 80, REF_H + 80);

    // City Skyline Silhouettes
    const bldgs: [number, number, number][] = [
      [30, 140, 480],
      [180, 170, 620],
      [360, 150, 530],
      [525, 190, 690],
      [730, 160, 560],
      [905, 165, 490],
    ];
    bldgs.forEach(([bx, bw, bh]) => {
      ctx.fillStyle = '#0F172A';
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 5;
      ctx.fillRect(bx, 1465 - bh, bw, bh);
      ctx.strokeRect(bx, 1465 - bh, bw, bh);
    });

    ctx.fillStyle = '#18181B';
    ctx.fillRect(-40, 1465, REF_W + 80, REF_H - 1465 + 80);

    // Frantic running stick figures
    drawChar(
      ctx,
      WOMAN_A_CFG,
      { x: lerp(180, 920, u), y: 1475, scale: 0.8, face: 0.9, pose: 'stressed', emotion: 'shocked', walkPhase: ct * 14, rimLight: true },
      ct
    );
    drawChar(
      ctx,
      YOUNGEST_CFG,
      { x: lerp(900, 160, u), y: 1480, scale: 0.85, face: -0.9, pose: 'stressed', emotion: 'shocked', walkPhase: ct * 16, rimLight: true },
      ct
    );

    drawTopBanner(
      ctx,
      isTr ? 'SON DAKİKA · KÜRESEL ACİL DURUM' : 'BREAKING NEWS · GLOBAL EMERGENCY',
      '#EF4444',
      150,
      1
    );
    drawPopLabel(
      ctx,
      isTr ? 'PANİK PATLADI!' : 'PANIC EXPLODES!',
      540,
      410,
      clamp(lt / 0.25),
      '#FACC15',
      900,
      74
    );

    // =========================================================================
    // SHOT 9: "Toy companies collapse,"
    // =========================================================================
  } else if (sid === 9) {
    drawCleanFloorStage(ctx, '#1F1B2E', '#2D253E', '#2A2338');
    drawTopBanner(
      ctx,
      isTr ? 'EKONOMİ · PİYASA ÇÖKTÜ' : 'GLOBAL ECONOMY · MARKET CRASH',
      '#F59E0B',
      148,
      1
    );

    const slumpTilt = easeOutCubic(clamp(lt / 0.45)) * 0.08;
    ctx.save();
    ctx.translate(540, 1465);
    ctx.rotate(slumpTilt);

    // Toy Factory Building
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 8;
    ctx.fillRect(-290, -760, 580, 760);
    ctx.strokeRect(-290, -760, 580, 760);

    // Striped awning
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(-310, -785, 620, 95);
    ctx.strokeRect(-310, -785, 620, 95);

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 54px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isTr ? 'OYUNCAK A.Ş.' : 'TOY CO. HQ', 0, -722);

    // Boarded-up dark windows
    ctx.fillStyle = '#0F172A';
    [-160, 40].forEach((wx) => {
      ctx.fillRect(wx, -590, 120, 150);
      ctx.strokeRect(wx, -590, 120, 150);
    });
    ctx.restore();

    // Giant crashing red arrow
    ctx.strokeStyle = '#EF4444';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(150, 390);
    ctx.lineTo(490, 620);
    ctx.lineTo(620, 540);
    ctx.lineTo(890, 990);
    ctx.stroke();

    drawStamp(ctx, isTr ? 'İFLAS' : 'BANKRUPT', 540, 780, lt - 0.12, -13, '#EF4444');

    // =========================================================================
    // SHOT 10: "governments offer a ten trillion dollar bounty for a cure,"
    // =========================================================================
  } else if (sid === 10) {
    drawCleanFloorStage(ctx, '#0B132B', '#1B2845', '#1F2430');

    // Dramatic spotlight cone
    const cone = ctx.createRadialGradient(540, 250, 60, 540, 950, 680);
    cone.addColorStop(0, 'rgba(250, 204, 21, 0.25)');
    cone.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 0, REF_W, 1465);

    drawTopBanner(
      ctx,
      isTr ? 'DÜNYA ACİL ZİRVESİ' : 'WORLD EMERGENCY SUMMIT',
      '#FACC15',
      148,
      1
    );

    // Suit official behind UN-style podium
    drawChar(
      ctx,
      OFFICIAL_CFG,
      { x: 540, y: 1475, scale: 0.96, face: 0.1, pose: 'explain', emotion: 'worried', rimLight: true },
      ct
    );

    // Podium front
    ctx.fillStyle = '#1E293B';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.roundRect(290, 1140, 500, 325, 16);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FACC15';
    ctx.font = '900 34px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(isTr ? 'KÜRESEL ÖDÜL' : 'GLOBAL BOUNTY', 540, 1235);

    // Huge Neon Gold $10 TRILLION card
    const numTril = Math.min(10, Math.ceil(easeOutCubic(clamp(u / 0.55)) * 10));
    drawPopLabel(
      ctx,
      isTr ? `${numTril} TRİLYON $` : `$${numTril} TRILLION`,
      540,
      420,
      clamp(lt / 0.28),
      '#FACC15',
      900,
      96
    );
    drawPopLabel(
      ctx,
      isTr ? 'ÇÖZÜM ÖDÜLÜ' : 'REWARD FOR A CURE',
      540,
      545,
      clamp((lt - 0.35) / 0.3),
      '#FFFFFF',
      860,
      46
    );
    if (u > 0.45) {
      drawStamp(
        ctx,
        isTr ? 'EN YÜKSEK ÖNCELİK' : 'TOP PRIORITY',
        540,
        740,
        u - 0.45,
        -8,
        '#22C55E'
      );
    }

    // =========================================================================
    // SHOT 11: "and nine months later, the final baby on Earth is born on live TV."
    // =========================================================================
  } else if (sid === 11) {
    drawCleanFloorStage(ctx, '#091526', '#16283D', '#1E293B');

    // Quick 9 Months Later header
    drawTopBanner(
      ctx,
      isTr ? '9 AY SONRA · KÜRESEL YAYIN' : '9 MONTHS LATER · GLOBAL BROADCAST',
      '#EF4444',
      148,
      1
    );

    // Giant Glowing LIVE TV Frame
    ctx.fillStyle = '#0F172A';
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.roundRect(75, 250, 930, 1080, 32);
    ctx.fill();
    ctx.stroke();

    // Inner Nursery Room screen
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(98, 273, 884, 1034, 22);
    ctx.clip();

    const scrG = ctx.createLinearGradient(0, 273, 0, 1300);
    scrG.addColorStop(0, '#E0F2FE');
    scrG.addColorStop(1, '#BAE6FD');
    ctx.fillStyle = scrG;
    ctx.fillRect(98, 273, 884, 1034);

    // Doctor holding swaddled baby
    drawChar(
      ctx,
      DOCTOR_CFG,
      { x: 540, y: 1220, scale: 0.94, face: 0, pose: 'hold', emotion: 'smile' },
      ct
    );

    // Cute swaddled glowing baby bundle in doctor's arms
    ctx.save();
    ctx.translate(580, 935);
    const babyGlow = ctx.createRadialGradient(0, 0, 10, 0, 0, 110);
    babyGlow.addColorStop(0, 'rgba(250, 204, 21, 0.55)');
    babyGlow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = babyGlow;
    ctx.beginPath();
    ctx.arc(0, 0, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#FFFDF5';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(0, 12, 52, 34, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F1CFA8';
    ctx.beginPath();
    ctx.arc(-28, -4, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // LIVE Badge top-left of TV screen
    const blinkDot = Math.sin(ct * 10) > 0;
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(130, 305, 165, 54, 12);
    ctx.fill();
    if (blinkDot) {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(158, 332, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '900 30px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(isTr ? 'CANLI' : 'LIVE', 180, 334);

    // Viewer counter top-right
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.beginPath();
    ctx.roundRect(650, 305, 300, 54, 12);
    ctx.fill();
    ctx.fillStyle = '#FACC15';
    ctx.textAlign = 'center';
    ctx.font = '800 24px -apple-system, sans-serif';
    ctx.fillText(isTr ? '👁 4.2 MR İZLİYOR' : '👁 4.2B WATCHING', 800, 334);

    // News Ticker inside TV bottom (y ~ 1215, well above y=1520!)
    ctx.fillStyle = '#991B1B';
    ctx.fillRect(98, 1210, 884, 97);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = isTr ? '900 33px -apple-system, sans-serif' : '900 38px -apple-system, sans-serif';
    ctx.fillText(
      isTr ? 'DÜNYADAKİ SON BEBEK CANLI YAYINDA' : 'FINAL BABY ON EARTH BORN LIVE',
      540,
      1260
    );

    // Camera flash bursts
    const flashT = (ct * 2.1) % 1;
    if (u > 0.45 && flashT < 0.14) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.48)';
      ctx.fillRect(98, 273, 884, 1034);
    }
    ctx.restore();

    // =========================================================================
    // SHOT 12: "20 years later, schools lock their gates for good."
    // =========================================================================
  } else if (sid === 12) {
    drawCleanFloorStage(ctx, '#2D1E3E', '#4A3248', '#27272A');
    drawTopBanner(ctx, isTr ? '20 YIL SONRA' : '20 YEARS LATER', '#FACC15', 148, lt / 0.28);

    // Brick school building behind iron gates
    ctx.fillStyle = '#7C2D12';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 7;
    ctx.fillRect(150, 390, 780, 620);
    ctx.strokeRect(150, 390, 780, 620);

    // Pediment & clock
    ctx.fillStyle = '#FFFDF5';
    ctx.fillRect(310, 420, 460, 95);
    ctx.strokeRect(310, 420, 460, 95);
    ctx.fillStyle = PALETTE.INK;
    ctx.font = '900 44px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isTr ? 'İLKOKUL' : 'ELEMENTARY SCHOOL', 540, 468);

    // Iron gates slamming shut
    const closeAmt = easeInOutCubic(clamp((u - 0.18) / 0.48));
    const gateSpan = lerp(240, 0, closeAmt);

    // Left Gate Panel & Right Gate Panel
    [-1, 1].forEach((side) => {
      const gx = side === -1 ? 150 - gateSpan : 540 + gateSpan;
      ctx.fillStyle = '#1E293B';
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 6;
      for (let b = 0; b < 5; b++) {
        ctx.fillRect(gx + b * 76 + 14, 590, 18, 875);
        ctx.strokeRect(gx + b * 76 + 14, 590, 18, 875);
      }
      ctx.fillRect(gx, 720, 390, 22);
      ctx.strokeRect(gx, 720, 390, 22);
      ctx.fillRect(gx, 1180, 390, 22);
      ctx.strokeRect(gx, 1180, 390, 22);
    });

    if (closeAmt > 0.8) {
      drawPadlock(ctx, 540, 965, 1.35 * easeOutBack(clamp((u - 0.6) / 0.2)), (u - 0.66) * 5);
      drawStamp(
        ctx,
        isTr ? 'SONSUZA DEK KAPALI' : 'CLOSED FOR GOOD',
        540,
        1280,
        (u - 0.72) * 2.0,
        -7,
        '#EF4444'
      );
    }

    // =========================================================================
    // SHOT 13: "Playgrounds rust in silence,"
    // =========================================================================
  } else if (sid === 13) {
    drawCleanFloorStage(ctx, '#422006', '#78350F', '#292524');
    drawTopBanner(
      ctx,
      isTr ? 'BOŞ PARKLAR · SESSİZLİK' : 'EMPTY PLAYGROUNDS · SILENCE',
      '#FB923C',
      148,
      1
    );

    // Empty Swing Set Frame (rusty brown/orange steel)
    ctx.strokeStyle = '#9A3412';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(220, 1465);
    ctx.lineTo(310, 460);
    ctx.lineTo(770, 460);
    ctx.lineTo(860, 1465);
    ctx.stroke();

    // Swinging empty seat gently creaking in wind
    const sway = Math.sin(ct * 2.2) * 0.14;
    ctx.save();
    ctx.translate(450, 460);
    ctx.rotate(sway);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-45, 0);
    ctx.lineTo(-45, 580);
    ctx.moveTo(45, 0);
    ctx.lineTo(45, 580);
    ctx.stroke();
    ctx.fillStyle = '#451A03';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.fillRect(-62, 575, 124, 24);
    ctx.strokeRect(-62, 575, 124, 24);
    ctx.restore();

    // Empty second seat hanging still
    ctx.save();
    ctx.translate(650, 460);
    ctx.rotate(-sway * 0.65);
    ctx.strokeStyle = '#64748B';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(-45, 0);
    ctx.lineTo(-45, 580);
    ctx.moveTo(45, 0);
    ctx.lineTo(45, 580);
    ctx.stroke();
    ctx.fillStyle = '#451A03';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.fillRect(-62, 575, 124, 24);
    ctx.strokeRect(-62, 575, 124, 24);
    ctx.restore();

    // Drifting dust / autumn leaves
    const rng = seededRand(1309);
    for (let i = 0; i < 14; i++) {
      const lx = ((rng() * REF_W + ct * (65 + rng() * 40)) % (REF_W + 80)) - 40;
      const ly = 320 + rng() * 1000 + Math.sin(ct * 2 + i) * 30;
      ctx.fillStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.beginPath();
      ctx.ellipse(lx, ly, 12, 6, ct + i, 0, Math.PI * 2);
      ctx.fill();
    }

    // =========================================================================
    // SHOT 14: "and the youngest person on Earth watches the final generation grow old."
    // =========================================================================
  } else if (sid === 14) {
    const bg = ctx.createLinearGradient(0, 0, 0, 1465);
    bg.addColorStop(0, '#090D1C');
    bg.addColorStop(0.55, '#1E1B4B');
    bg.addColorStop(1, '#312E81');
    ctx.fillStyle = bg;
    ctx.fillRect(-40, -40, REF_W + 80, 1520);

    // Pale glowing moon/Earth horizon
    drawPlanetEarth(ctx, 790, 420, 130, ct * 0.4, 0.35);

    ctx.fillStyle = '#111827';
    ctx.fillRect(-40, 1465, REF_W + 80, REF_H - 1465 + 80);

    drawTopBanner(ctx, isTr ? 'SON NESİL' : 'THE LAST GENERATION', '#93C5FD', 148, 1);

    // Aging elder figures ahead in twilight fog
    ctx.save();
    ctx.globalAlpha = lerp(0.95, 0.42, u);
    drawChar(
      ctx,
      ELDER_A_CFG,
      {
        x: lerp(640, 740, u),
        y: 1475,
        scale: 0.86,
        face: 0.7,
        pose: 'slump',
        slumpAmt: 0.35,
        emotion: 'tired',
        walkPhase: ct * 2.2,
      },
      ct
    );
    drawChar(
      ctx,
      ELDER_A_CFG,
      {
        x: lerp(790, 895, u),
        y: 1470,
        scale: 0.82,
        face: 0.7,
        pose: 'slump',
        slumpAmt: 0.4,
        emotion: 'tired',
        walkPhase: ct * 2.0 + 1.2,
      },
      ct
    );
    ctx.restore();

    // Youngest person (Age 20) watching from the left
    drawChar(
      ctx,
      YOUNGEST_CFG,
      {
        x: 245,
        y: 1475,
        scale: 0.96,
        face: 0.8,
        pose: 'pockets',
        emotion: 'sad',
        rimLight: true,
        rimColor: '#93C5FD',
      },
      ct
    );

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = '#60A5FA';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(110, 895, 270, 56, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 25px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isTr ? 'YAŞ 20 · EN GENÇ' : 'AGE 20 · YOUNGEST', 245, 924);

    // =========================================================================
    // SHOT 15: "Alone."
    // =========================================================================
  } else if (sid === 15) {
    const zoomOut = lerp(1.0, 0.82, easeOutCubic(u));
    const bg = ctx.createLinearGradient(0, 0, 0, REF_H);
    bg.addColorStop(0, '#04060E');
    bg.addColorStop(0.7, '#0F172A');
    bg.addColorStop(1, '#05070D');
    ctx.fillStyle = bg;
    ctx.fillRect(-40, -40, REF_W + 80, REF_H + 80);

    const rng = seededRand(990);
    ctx.fillStyle = 'rgba(255,255,255,0.6)';
    for (let i = 0; i < 65; i++) {
      ctx.beginPath();
      ctx.arc(rng() * REF_W, rng() * 1450, 1.2 + rng() * 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.save();
    ctx.translate(REF_W / 2, 1180);
    ctx.scale(zoomOut, zoomOut);
    ctx.translate(-REF_W / 2, -1180);

    drawPlanetEarth(ctx, 540, 540, 195, ct * 0.25, 0.6);

    // Lone spotlight hill
    ctx.fillStyle = '#090D16';
    ctx.beginPath();
    ctx.ellipse(540, 1495, 580, 120, 0, Math.PI, 0);
    ctx.fill();

    drawChar(
      ctx,
      YOUNGEST_CFG,
      {
        x: 540,
        y: 1450,
        scale: 0.78,
        face: 0,
        pose: 'pockets',
        emotion: 'sad',
        rimLight: true,
        rimColor: '#93C5FD',
      },
      ct
    );
    ctx.restore();

    drawPopLabel(
      ctx,
      isTr ? 'TEK BAŞINA.' : 'ALONE.',
      540,
      265,
      clamp(lt / 0.35),
      '#FFFFFF',
      700,
      94
    );

    // =========================================================================
    // SHOT 16: Final Dilemma Question
    // =========================================================================
  } else {
    // Dramatic split red/pink vs deep cyan dilemma arena
    const leftGrad = ctx.createLinearGradient(0, 0, 540, 1480);
    leftGrad.addColorStop(0, '#3B0722');
    leftGrad.addColorStop(1, '#1A0614');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(-40, -40, 580, 1520);

    const rightGrad = ctx.createLinearGradient(540, 0, REF_W, 1480);
    rightGrad.addColorStop(0, '#07223B');
    rightGrad.addColorStop(1, '#081021');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(540, -40, 580, 1520);

    // Clean dark floor leaving y >= 1465 ultra-clean for CapCut captions
    ctx.fillStyle = '#0B0E17';
    ctx.fillRect(-40, 1465, REF_W + 80, REF_H - 1465 + 80);

    // Center glowing bolt divider
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(540, 210);
    ctx.lineTo(518, 520);
    ctx.lineTo(562, 540);
    ctx.lineTo(540, 920);
    ctx.stroke();

    drawTopBanner(
      ctx,
      isTr ? 'SENİN KARARIN · YORUMA YAZ' : 'YOUR CHOICE · COMMENT BELOW',
      '#FACC15',
      148,
      lt / 0.25
    );
    drawPopLabel(
      ctx,
      isTr ? 'EVET Mİ HAYIR MI?!' : 'YES OR NO?!',
      540,
      285,
      clamp(lt / 0.3),
      '#FFFFFF',
      840,
      74
    );

    // In TR, "İnsanlığın sonu anlamına gelseydi" comes first (u=0.20) -> NO card, then "adet görmeyi bırakır mıydın" (u=0.54) -> YES card.
    const yesPop = easeOutBack(clamp((u - (isTr ? 0.54 : 0.18)) / 0.2));
    if (yesPop > 0) {
      const pulseL = 1 + 0.03 * Math.sin(ct * 6);
      ctx.save();
      ctx.translate(275, 625);
      ctx.scale(yesPop * pulseL, yesPop * pulseL);

      ctx.fillStyle = 'rgba(30, 8, 22, 0.94)';
      ctx.strokeStyle = '#FF5CA8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(-210, -210, 420, 420, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FF5CA8';
      ctx.beginPath();
      ctx.roundRect(-175, -175, 350, 96, 16);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 58px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isTr ? 'EVET' : 'YES', 0, -125);

      ctx.fillStyle = '#FDE047';
      ctx.font = '900 34px -apple-system, sans-serif';
      ctx.fillText(isTr ? 'ADET YOK' : 'NO PERIODS', 0, 2);
      ctx.fillStyle = '#F9A8D4';
      ctx.font = '700 26px -apple-system, sans-serif';
      ctx.fillText(isTr ? 'SONSUZA DEK SIFIR SANCI' : '0% PAIN FOREVER', 0, 62);
      ctx.fillText(isTr ? 'SINIRSIZ ÇİKOLATA' : 'FREE CHOCOLATE', 0, 114);
      ctx.restore();
    }

    const noPop = easeOutBack(clamp((u - (isTr ? 0.2 : 0.56)) / 0.2));
    if (noPop > 0) {
      const pulseR = 1 + 0.03 * Math.sin(ct * 6 + Math.PI);
      ctx.save();
      ctx.translate(805, 625);
      ctx.scale(noPop * pulseR, noPop * pulseR);

      ctx.fillStyle = 'rgba(8, 20, 38, 0.94)';
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(-210, -210, 420, 420, 28);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#0284C7';
      ctx.beginPath();
      ctx.roundRect(-175, -175, 350, 96, 16);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.font = '900 58px Impact, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isTr ? 'HAYIR' : 'NO', 0, -125);

      ctx.fillStyle = '#4ADE80';
      ctx.font = '900 32px -apple-system, sans-serif';
      ctx.fillText(isTr ? 'İNSANLIĞI KURTAR' : 'SAVE HUMANITY', 0, 2);
      ctx.fillStyle = '#BAE6FD';
      ctx.font = '700 28px -apple-system, sans-serif';
      ctx.fillText(isTr ? 'GELECEK YAŞASIN' : 'KEEP FUTURE ALIVE', 0, 62);
      ctx.fillText(isTr ? 'DÜNYA KURTULSUN' : 'EARTH SURVIVES', 0, 114);
      ctx.restore();
    }

    // Conflicted female stick-figure protagonist looking left & right between both choices
    const lookFace = Math.sin(ct * 3.4) * 0.65;
    drawChar(
      ctx,
      WOMAN_A_CFG,
      {
        x: 540,
        y: 1475,
        scale: 0.94,
        face: lookFace,
        pose: 'shrug',
        emotion: 'worried',
        rimLight: true,
        rimColor: '#FACC15',
      },
      ct
    );

    // Floating animated question marks above character
    [-110, 110].forEach((qx, idx) => {
      const qy = 955 + Math.sin(ct * 5 + idx * 2) * 14;
      drawPopLabel(ctx, '?', 540 + qx, qy, 1, idx === 0 ? '#FF5CA8' : '#38BDF8', 180, 74);
    });

    // Clean upper-mid CTA badge well above bottom CapCut zone (y=935)
    if (u > 0.74) {
      drawStamp(
        ctx,
        isTr ? 'YORUMA YAZ 👇' : 'COMMENT 👇',
        540,
        935,
        (u - 0.74) * 2.4,
        -4,
        '#FACC15'
      );
    }
  }

  // Subtle dark vignette (keeps bottom y >= 1520 completely crisp and unobstructed for CapCut subtitles!)
  const vig = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 480, REF_W / 2, REF_H / 2, 1160);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(5, 6, 12, 0.35)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
