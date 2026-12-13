import {
  PALETTE,
  clamp,
  drawChar,
  drawRedMarkerRing,
  easeInOutCubic,
  easeOutCubic,
  lerp,
  seededRand,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const TEEN_CFG: CharConfig = {
  id: 'teen',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#3B5998',
  torsoShadow: '#283E6E',
  hair: 'short',
  hairColor: '#241D1A',
  glasses: true,
};

const KID_CFG: CharConfig = {
  id: 'kid',
  skin: 'light',
  outfit: 'tshirt',
  torsoColor: '#FF9A3C',
  torsoShadow: '#D97218',
  hair: 'short',
  hairColor: '#5B341E',
};

let cachedRoomBg: HTMLCanvasElement | null = null;
const OX = 420;
const OY = 260;

function getTeenRoomBg(): HTMLCanvasElement {
  if (cachedRoomBg) return cachedRoomBg;
  const c = document.createElement('canvas');
  c.width = REF_W + OX * 2;
  c.height = REF_H + OY * 2;
  const ctx = c.getContext('2d')!;
  ctx.translate(OX, OY);

  // Soft gamer/teen room wall
  ctx.fillStyle = '#2B364E';
  ctx.fillRect(-OX, -OY, c.width, 1480);
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  for (let x = -360; x < REF_W + 360; x += 68) {
    ctx.fillRect(x, -OY, 32, 1480);
  }

  // Wall posters (pure graphic shapes, zero readable text)
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillStyle = '#3F4F73';
  ctx.fillRect(140, 390, 210, 270);
  ctx.strokeRect(140, 390, 210, 270);
  ctx.fillStyle = PALETTE.GOLD;
  ctx.beginPath();
  ctx.arc(245, 525, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Floor planks
  ctx.fillStyle = '#855B3D';
  ctx.fillRect(-OX, 1480, c.width, 700);
  ctx.strokeRect(-OX, 1480, c.width, 700);
  ctx.strokeStyle = 'rgba(24,22,27,0.35)';
  ctx.lineWidth = 4;
  for (let y = 1550; y < 2080; y += 64) {
    ctx.beginPath();
    ctx.moveTo(-OX, y);
    ctx.lineTo(REF_W + OX, y);
    ctx.stroke();
  }

  // Display shelf for rare collectible figures
  ctx.fillStyle = '#523421';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(410, 800, 240, 26);
  ctx.strokeRect(410, 800, 240, 26);

  // Rug
  ctx.fillStyle = '#3B6E8C';
  ctx.beginPath();
  ctx.ellipse(530, 1660, 410, 88, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  cachedRoomBg = c;
  return c;
}

function drawFigureToy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  color: string,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;
  // Base
  ctx.fillRect(-20, -6, 40, 8);
  ctx.strokeRect(-20, -6, 40, 8);
  // Heroic figure silhouette
  ctx.beginPath();
  ctx.roundRect(-14, -46, 28, 40, 8);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -58, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawGamepad(ctx: CanvasRenderingContext2D, x: number, y: number, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#1E2430';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-34, -18, 68, 36, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.SKY;
  ctx.beginPath();
  ctx.arc(-16, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.LIME;
  ctx.beginPath();
  ctx.arc(16, -4, 4.5, 0, Math.PI * 2);
  ctx.arc(22, 4, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawChocoBread(ctx: CanvasRenderingContext2D, x: number, y: number, biteAmt = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.18);
  // Toast crust
  ctx.fillStyle = '#D99B58';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-32, -36, 64, 72, 12);
  ctx.fill();
  ctx.stroke();
  // Thick chocolate spread
  ctx.fillStyle = '#4B2514';
  ctx.beginPath();
  ctx.roundRect(-24, -26, 48, 52, 8);
  ctx.fill();
  // Dripping chocolate drop
  ctx.beginPath();
  ctx.arc(12, 34 + (biteAmt % 1) * 6, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRoomProps(
  ctx: CanvasRenderingContext2D,
  opts: {
    figuresOnShelf: boolean;
    closetOpen: number;
    pillowLift: number;
    gamepadUnderPillow: boolean;
    pcAwake: boolean;
    doorOpen: number;
    handleAngle: number;
  }
) {
  ctx.save();
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;

  // 1) Wardrobe (left)
  ctx.fillStyle = '#6A452C';
  ctx.fillRect(65, 860, 270, 620);
  ctx.strokeRect(65, 860, 270, 620);
  if (opts.closetOpen > 0.05) {
    ctx.fillStyle = '#2B1B12';
    ctx.fillRect(82, 880, 236, 580);
    // Figures tossed inside closet
    if (!opts.figuresOnShelf) {
      drawFigureToy(ctx, 145, 1180, PALETTE.RED, 0.9);
      drawFigureToy(ctx, 200, 1180, PALETTE.GOLD, 0.9);
      drawFigureToy(ctx, 255, 1180, PALETTE.SKY, 0.9);
    }
    // Swinging door flap
    ctx.save();
    ctx.translate(65, 860);
    ctx.scale(1 - opts.closetOpen * 0.78, 1);
    ctx.fillStyle = '#7E5438';
    ctx.fillRect(0, 0, 135, 620);
    ctx.strokeRect(0, 0, 135, 620);
    ctx.restore();
  } else {
    ctx.fillStyle = '#7E5438';
    ctx.fillRect(65, 860, 135, 620);
    ctx.strokeRect(65, 860, 135, 620);
    ctx.fillRect(200, 860, 135, 620);
    ctx.strokeRect(200, 860, 135, 620);
    ctx.fillStyle = PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(182, 1170, 8, 0, Math.PI * 2);
    ctx.arc(218, 1170, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2) Figures on shelf
  if (opts.figuresOnShelf) {
    drawFigureToy(ctx, 455, 800, PALETTE.RED, 1);
    drawFigureToy(ctx, 530, 800, PALETTE.GOLD, 1);
    drawFigureToy(ctx, 605, 800, PALETTE.SKY, 1);
  }

  // 3) Bed + Pillow (lower left)
  ctx.fillStyle = '#4B3022';
  ctx.fillRect(50, 1290, 390, 195);
  ctx.strokeRect(50, 1290, 390, 195);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(65, 1275, 360, 80);
  ctx.strokeRect(65, 1275, 360, 80);
  ctx.fillStyle = '#3B5998';
  ctx.fillRect(180, 1290, 245, 140);
  ctx.strokeRect(180, 1290, 245, 140);

  if (opts.gamepadUnderPillow) {
    drawGamepad(ctx, 135, 1270, 0.12);
  }
  // Fluffy pillow
  ctx.save();
  ctx.translate(135, 1265 - opts.pillowLift * 85);
  ctx.rotate(-opts.pillowLift * 0.35);
  ctx.fillStyle = PALETTE.WHITE;
  ctx.beginPath();
  ctx.roundRect(-65, -24, 130, 48, 22);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // 4) Gaming Desk & PC Monitor (center-right)
  ctx.fillStyle = '#523421';
  ctx.fillRect(500, 1260, 360, 30);
  ctx.strokeRect(500, 1260, 360, 30);
  ctx.fillRect(525, 1290, 22, 190);
  ctx.strokeRect(525, 1290, 22, 190);
  ctx.fillRect(815, 1290, 22, 190);
  ctx.strokeRect(815, 1290, 22, 190);

  // Monitor
  ctx.fillStyle = '#111827';
  ctx.fillRect(655, 1210, 40, 50);
  ctx.strokeRect(655, 1210, 40, 50);
  ctx.beginPath();
  ctx.roundRect(545, 1020, 260, 195, 14);
  ctx.fill();
  ctx.stroke();

  if (opts.pcAwake) {
    // Colorful game screen (no text!)
    ctx.fillStyle = '#1E3A8A';
    ctx.fillRect(560, 1035, 230, 165);
    ctx.fillStyle = PALETTE.LIME;
    ctx.beginPath();
    ctx.arc(630, 1110, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ORANGE;
    ctx.fillRect(695, 1085, 65, 65);
  } else {
    // Sleeping dark screen with crescent moon icon
    ctx.fillStyle = '#090D16';
    ctx.fillRect(560, 1035, 230, 165);
    ctx.fillStyle = PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(675, 1115, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#090D16';
    ctx.beginPath();
    ctx.arc(686, 1108, 20, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mechanical keyboard on desk
  ctx.fillStyle = '#1F2937';
  ctx.fillRect(565, 1236, 165, 24);
  ctx.strokeRect(565, 1236, 165, 24);

  // 5) Bedroom Door (far right)
  ctx.save();
  ctx.translate(895, 830);
  // Hallway glow behind door when open
  if (opts.doorOpen > 0.02) {
    ctx.fillStyle = '#FFE8B8';
    ctx.fillRect(0, 0, 175, 650);
    ctx.strokeRect(0, 0, 175, 650);
  }
  ctx.save();
  ctx.scale(1 - opts.doorOpen * 0.85, 1);
  ctx.fillStyle = '#7C5438';
  ctx.fillRect(0, 0, 175, 650);
  ctx.strokeRect(0, 0, 175, 650);
  ctx.strokeRect(24, 42, 127, 230);
  ctx.strokeRect(24, 320, 127, 280);
  // Door handle
  ctx.save();
  ctx.translate(28, 330);
  ctx.rotate(opts.handleAngle);
  ctx.fillStyle = PALETTE.GOLD;
  ctx.beginPath();
  ctx.roundRect(-8, -10, 48, 20, 8);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  ctx.restore();
  ctx.restore();

  ctx.restore();
}

export function renderKidProtocolFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  phrases: PhraseCue[],
  totalDuration: number
) {
  ctx.save();
  ctx.scale(w / REF_W, h / REF_H);

  let pIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (t < phrases[i].end) {
      pIdx = i;
      break;
    }
  }
  const cur = phrases[pIdx];
  const sid = cur.shotId;
  let s0 = cur.start;
  let s1 = cur.end;
  for (let i = pIdx - 1; i >= 0 && phrases[i].shotId === sid; i--) s0 = phrases[i].start;
  for (let i = pIdx + 1; i < phrases.length && phrases[i].shotId === sid; i++) s1 = phrases[i].end;

  const lt = Math.max(0, t - s0);
  const dur = Math.max(0.2, s1 - s0);
  const u = clamp(lt / dur);

  const bg = getTeenRoomBg();

  const drawWorld = (camX: number, camY: number, zoom: number, props: Parameters<typeof drawRoomProps>[1], actors: () => void) => {
    ctx.save();
    ctx.translate(REF_W / 2, REF_H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-REF_W / 2 - camX, -REF_H / 2 - camY);
    ctx.drawImage(bg, -OX, -OY);
    drawRoomProps(ctx, props);
    actors();
    ctx.restore();
  };

  if (sid === 1) {
    // SHOT 1: Doorbell rings -> Survival protocol kicks in! (0.00 - 5.40s)
    const p1 = phrases[0];
    const inPart2 = lt >= p1.end - s0;
    const ringPulse = !inPart2 ? clamp(lt / 1.4) : 0;
    const jump = !inPart2 ? Math.sin(clamp((lt - 0.35) / 0.55) * Math.PI) * 55 : 0;

    drawWorld(
      inPart2 ? lerp(40, 0, easeInOutCubic(u)) : 40,
      0,
      inPart2 ? 1.06 : 1.02,
      {
        figuresOnShelf: true,
        closetOpen: 0,
        pillowLift: 0,
        gamepadUnderPillow: false,
        pcAwake: true,
        doorOpen: 0,
        handleAngle: 0,
      },
      () => {
        drawChar(
          ctx,
          TEEN_CFG,
          {
            x: 680,
            y: 1500 - jump,
            scale: 1.02,
            face: -0.35,
            pose: inPart2 ? 'hips' : 'stressed',
            emotion: inPart2 ? 'confident' : 'shocked',
            squashX: jump > 10 ? 0.92 : 1,
            squashY: jump > 10 ? 1.08 : 1,
          },
          t
        );
        if (!inPart2) drawGamepad(ctx, 635, 1235, 0.2);

        // Visual doorbell sound-wave rings pulsing from right door (NO text!)
        if (ringPulse > 0) {
          for (let r = 0; r < 3; r++) {
            const prog = (ringPulse * 2.5 + r * 0.3) % 1;
            ctx.strokeStyle = `rgba(242, 193, 78, ${1 - prog})`;
            ctx.lineWidth = 7;
            ctx.beginPath();
            ctx.arc(920, 790, 28 + prog * 135, Math.PI * 0.75, Math.PI * 1.45);
            ctx.stroke();
          }
        }
      }
    );

    // Subtle red alert pulse for "hayatta kalma protokolü"
    if (inPart2) {
      const alertA = 0.14 + 0.1 * Math.sin(t * 10);
      ctx.fillStyle = `rgba(200, 36, 44, ${alertA})`;
      ctx.fillRect(0, 0, REF_W, REF_H);
    }
  } else if (sid === 2) {
    // SHOT 2: Rare figures rushed into closet! (5.40 - 8.80s)
    const grabbed = u > 0.28;
    const closetOpen = u > 0.38 && u < 0.85 ? easeOutCubic(clamp((u - 0.38) / 0.18)) : 0;
    const teenX = u < 0.35 ? lerp(640, 490, u / 0.35) : lerp(490, 260, clamp((u - 0.35) / 0.45));
    const slamShake = u > 0.84 ? Math.sin((u - 0.84) * 95) * 12 * (1 - (u - 0.84) / 0.16) : 0;

    drawWorld(
      lerp(0, -140, u) + slamShake,
      slamShake * 0.4,
      1.08,
      {
        figuresOnShelf: !grabbed,
        closetOpen,
        pillowLift: 0,
        gamepadUnderPillow: false,
        pcAwake: true,
        doorOpen: 0,
        handleAngle: 0,
      },
      () => {
        drawChar(
          ctx,
          TEEN_CFG,
          {
            x: teenX,
            y: 1510,
            scale: 1.02,
            face: -0.75,
            walkPhase: u < 0.82 ? lt * 12 : 0,
            pose: u > 0.78 ? 'push' : 'hold',
            emotion: 'nervous',
          },
          t
        );
        // Carried figures in hands while running to closet
        if (grabbed && u < 0.72) {
          drawFigureToy(ctx, teenX - 85, 1270, PALETTE.RED, 0.85);
          drawFigureToy(ctx, teenX - 55, 1265, PALETTE.GOLD, 0.85);
        }
      }
    );
  } else if (sid === 3) {
    // SHOT 3: Gamepad shoved under pillow! (8.80 - 10.75s)
    const lift = Math.sin(clamp(u / 0.8) * Math.PI);
    const tucked = u > 0.45;
    drawWorld(
      -180,
      100,
      1.18,
      {
        figuresOnShelf: false,
        closetOpen: 0,
        pillowLift: lift,
        gamepadUnderPillow: tucked,
        pcAwake: true,
        doorOpen: 0,
        handleAngle: 0,
      },
      () => {
        drawChar(
          ctx,
          TEEN_CFG,
          {
            x: 310,
            y: 1540,
            scale: 1.05,
            face: -0.7,
            pose: u > 0.75 ? 'push' : 'reach',
            emotion: 'nervous',
          },
          t
        );
        if (!tucked) {
          drawGamepad(ctx, lerp(255, 145, u / 0.45), lerp(1240, 1265, u / 0.45), 0.25);
        }
      }
    );
  } else if (sid === 4) {
    // SHOT 4: PC quietly put into sleep mode (10.75 - 13.45s)
    const slept = u > 0.48;
    drawWorld(
      110,
      40,
      1.12,
      {
        figuresOnShelf: false,
        closetOpen: 0,
        pillowLift: 0,
        gamepadUnderPillow: false,
        pcAwake: !slept,
        doorOpen: 0,
        handleAngle: 0,
      },
      () => {
        drawChar(
          ctx,
          TEEN_CFG,
          {
            x: lerp(440, 560, clamp(u / 0.45)),
            y: 1510,
            scale: 1.02,
            face: 0.65,
            walkPhase: u < 0.4 ? lt * 6 : 0,
            pose: slept ? 'pockets' : 'reach',
            emotion: slept ? 'calm' : 'thinking',
          },
          t
        );
      }
    );
  } else if (sid === 5) {
    // SHOT 5: However, danger is closer than expected (13.45 - 16.05s)
    drawWorld(
      lerp(120, 260, u),
      0,
      lerp(1.1, 1.24, u),
      {
        figuresOnShelf: false,
        closetOpen: 0,
        pillowLift: 0,
        gamepadUnderPillow: false,
        pcAwake: false,
        doorOpen: 0,
        handleAngle: 0,
      },
      () => {
        drawChar(
          ctx,
          TEEN_CFG,
          {
            x: 540,
            y: 1510,
            scale: 1.02,
            face: 0.8,
            pose: 'idle',
            emotion: 'worried',
            rimLight: true,
          },
          t
        );

        // Creeping shadow + thud ripples under closed door crack!
        const stepPulse = Math.abs(Math.sin(t * 7));
        ctx.fillStyle = `rgba(10, 10, 18, ${0.45 + stepPulse * 0.35})`;
        ctx.beginPath();
        ctx.ellipse(960, 1485, 85 + stepPulse * 24, 18, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    );
  } else if (sid === 6) {
    // SHOT 6: Door handle drops, 6-year-old guest creeps in with chocolate bread! (16.05 - 21.35s)
    const p7 = phrases[6];
    const handlePhase = lt < p7.end - s0;
    const handleProg = clamp(lt / Math.max(0.2, p7.end - s0));
    const openProg = handlePhase
      ? clamp((handleProg - 0.55) / 0.45) * 0.25
      : lerp(0.25, 0.92, clamp((lt - (p7.end - s0)) / 1.4));

    if (handlePhase) {
      // Tight close-up on the brass door handle turning downward!
      ctx.fillStyle = '#7C5438';
      ctx.fillRect(0, 0, REF_W, REF_H);
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 10;
      ctx.strokeRect(45, 45, REF_W - 90, REF_H - 90);

      // Door handle zoomed center
      ctx.save();
      ctx.translate(380, 960);
      ctx.fillStyle = '#4B3022';
      ctx.beginPath();
      ctx.roundRect(-80, -140, 160, 320, 26);
      ctx.fill();
      ctx.stroke();

      ctx.rotate(easeInOutCubic(handleProg) * 0.65);
      ctx.fillStyle = PALETTE.GOLD;
      ctx.beginPath();
      ctx.roundRect(-36, -38, 380, 76, 36);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    } else {
      const kU = clamp((lt - (p7.end - s0)) / Math.max(0.2, s1 - p7.end));
      drawWorld(
        lerp(220, 40, kU),
        0,
        1.06,
        {
          figuresOnShelf: false,
          closetOpen: 0,
          pillowLift: 0,
          gamepadUnderPillow: false,
          pcAwake: false,
          doorOpen: openProg,
          handleAngle: 0.45,
        },
        () => {
          // Teen backing left in horror
          drawChar(
            ctx,
            TEEN_CFG,
            {
              x: lerp(510, 340, kU),
              y: 1510,
              scale: 1.02,
              face: 0.85,
              pose: 'stressed',
              emotion: 'shocked',
            },
            t
          );

          // 6-year-old guest walking in holding chocolate bread!
          const kx = lerp(965, 760, easeOutCubic(kU));
          drawChar(
            ctx,
            KID_CFG,
            {
              x: kx,
              y: 1530,
              scale: 0.76,
              face: -0.7,
              walkPhase: kU < 0.85 ? lt * 8 : 0,
              pose: 'hold',
              emotion: 'greedy',
            },
            t
          );
          drawChocoBread(ctx, kx - 82, 1340, t * 2);
        }
      );
    }
  } else if (sid === 7) {
    // SHOT 7: Target locked! (21.35 - 22.75s)
    ctx.fillStyle = '#1E2538';
    ctx.fillRect(0, 0, REF_W, REF_H);

    // Tight close-up of kid with sparkling target lock eyes!
    drawChar(
      ctx,
      KID_CFG,
      {
        x: 540,
        y: 1960,
        scale: 2.35,
        face: -0.15,
        pose: 'idle',
        emotion: 'excited',
      },
      t
    );
    drawChocoBread(ctx, 320, 1480, t);

    // Chocolate crumb smudge near corner of mouth
    ctx.fillStyle = '#4B2514';
    ctx.beginPath();
    ctx.ellipse(470, 1082, 14, 7, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Red target ring reflection over eyes
    drawRedMarkerRing(ctx, 495, 965, 195, 85, clamp(u / 0.65));
  } else if (sid === 8) {
    // SHOT 8: Sticky chocolate fingers approaching mechanical keyboard! (22.75 - 26.90s)
    ctx.fillStyle = '#151B29';
    ctx.fillRect(0, 0, REF_W, REF_H);

    // Teen trembling behind desk in soft background
    drawChar(
      ctx,
      TEEN_CFG,
      {
        x: 780,
        y: 1320,
        scale: 0.95,
        face: -0.6,
        pose: 'stressed',
        emotion: 'shocked',
      },
      t
    );

    // Giant foreground gaming desk & mechanical keyboard
    ctx.fillStyle = '#523421';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 8;
    ctx.fillRect(-40, 1180, REF_W + 80, 760);
    ctx.strokeRect(-40, 1180, REF_W + 80, 760);

    // Detailed mechanical keyboard
    ctx.fillStyle = '#1F2937';
    ctx.beginPath();
    ctx.roundRect(120, 1290, 840, 320, 24);
    ctx.fill();
    ctx.stroke();

    const keys = ['Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F'];
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 4; col++) {
        const kx = 175 + col * 185;
        const ky = 1335 + row * 125;
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.roundRect(kx, ky, 150, 96, 14);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = PALETTE.CREAM;
        ctx.font = '800 34px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(keys[row * 4 + col], kx + 75, ky + 48);
      }
    }

    // Sticky chocolate-stained kid arm/hand descending onto W key!
    const handY = lerp(520, 1280, easeInOutCubic(u));
    const wobbleX = Math.sin(t * 7) * 14;
    ctx.save();
    ctx.translate(390 + wobbleX, handY);
    // Sleeve & stick arm
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 34;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-120, -680);
    ctx.quadraticCurveTo(-80, -240, 0, 0);
    ctx.stroke();

    // Round hand with sticky fingers + dripping brown chocolate blobs!
    ctx.fillStyle = '#F1CFA8';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    [-44, -12, 22, 52].forEach((fx, i) => {
      ctx.fillStyle = '#F1CFA8';
      ctx.beginPath();
      ctx.roundRect(fx - 13, 44, 26, 72, 13);
      ctx.fill();
      ctx.stroke();
      // Chocolate smear on fingertip!
      ctx.fillStyle = '#4B2514';
      ctx.beginPath();
      ctx.arc(fx, 106, 13, 0, Math.PI * 2);
      ctx.fill();
      if (i % 2 === 0) {
        const dropOff = ((t * 45 + i * 20) % 55);
        ctx.beginPath();
        ctx.arc(fx, 118 + dropOff, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();
  } else {
    // SHOT 9: Final Child Question ("Bilgisayarında oyun var mı?") (26.90 - 29.35s)
    // ZERO subtitles or text! Expressive close-up + Polaroid freeze flash at end!
    const polStart = Math.max(s0 + 1.65, totalDuration - 0.65);
    const inPol = t >= polStart;
    const freezeT = inPol ? polStart : t;

    const renderFinalScene = (ft: number) => {
      const fu = clamp((ft - s0) / Math.max(0.2, s1 - s0));
      ctx.fillStyle = '#1E273B';
      ctx.fillRect(0, 0, REF_W, REF_H);

      // Teen frozen in background despair
      drawChar(
        ctx,
        TEEN_CFG,
        {
          x: 240,
          y: 1450,
          scale: 0.92,
          face: 0.7,
          pose: 'facepalm',
          emotion: 'shocked',
        },
        ft
      );

      // Kid leaning right into lens with innocent wide sparkly eyes!
      drawChar(
        ctx,
        KID_CFG,
        {
          x: 610,
          y: lerp(1880, 1820, fu),
          scale: lerp(1.95, 2.12, fu),
          face: -0.22,
          pose: 'hold',
          emotion: 'excited',
        },
        ft
      );
      drawChocoBread(ctx, 355, 1380, ft);

      // Chocolate smudge on cheek
      ctx.fillStyle = '#4B2514';
      ctx.beginPath();
      ctx.ellipse(535, 1020, 16, 8, 0.25, 0, Math.PI * 2);
      ctx.fill();
    };

    if (inPol) {
      const polAge = t - polStart;
      const snap = document.createElement('canvas');
      snap.width = REF_W;
      snap.height = REF_H;
      const sctx = snap.getContext('2d')!;
      renderFinalScene(polStart);
      sctx.drawImage(ctx.canvas, 0, 0, w, h, 0, 0, REF_W, REF_H);

      ctx.fillStyle = '#0C0C16';
      ctx.fillRect(0, 0, REF_W, REF_H);

      ctx.save();
      ctx.translate(REF_W / 2, REF_H / 2 - 40);
      ctx.rotate((-3.5 * Math.PI) / 180);
      ctx.scale(0.68, 0.68);
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(-REF_W / 2 - 44 + 22, -REF_H / 2 - 44 + 28, REF_W + 88, REF_H + 220);
      ctx.fillStyle = PALETTE.POLAROID;
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 8;
      ctx.fillRect(-REF_W / 2 - 44, -REF_H / 2 - 44, REF_W + 88, REF_H + 220);
      ctx.strokeRect(-REF_W / 2 - 44, -REF_H / 2 - 44, REF_W + 88, REF_H + 220);
      ctx.drawImage(snap, -REF_W / 2, -REF_H / 2);
      ctx.strokeRect(-REF_W / 2, -REF_H / 2, REF_W, REF_H);

      // Red marker ring circling the kid's face (NO subtitle text on frame!)
      drawRedMarkerRing(ctx, 50, -35, 220, 220, clamp(polAge / 0.4));
      ctx.restore();

      if (polAge < 0.2) {
        ctx.fillStyle = `rgba(255, 255, 255, ${1 - polAge / 0.2})`;
        ctx.fillRect(0, 0, REF_W, REF_H);
      }
    } else {
      renderFinalScene(freezeT);
    }
  }

  // Subtle radial dark vignette
  const vg = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 340, REF_W / 2, REF_H / 2, 1180);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(10, 10, 16, 0.42)');
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
