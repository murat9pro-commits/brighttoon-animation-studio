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
import { getBrainTricksJumpTimes } from './brainTricksTimelineData';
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

const BYSTANDER_CFG: CharConfig = {
  id: 'bt_bystander',
  skin: 'tan',
  outfit: 'sweater',
  torsoColor: '#64748B',
  torsoShadow: '#475569',
  hair: 'slick',
  hairColor: '#3B2F2F',
};

function drawLivingRoomWithSharkWindow(
  ctx: CanvasRenderingContext2D,
  oceanProg: number,
  t: number
) {
  const op = clamp(oceanProg);

  // Overscanned room wall: cozy cream subtly cools as shark tank takes over
  ctx.fillStyle = lerpHex('#F4E8CF', '#172844', op * 0.72);
  ctx.fillRect(-350, -350, REF_W + 700, 1820);

  // Subtle wallpaper stripes
  ctx.fillStyle = op > 0.5 ? 'rgba(255,255,255,0.035)' : 'rgba(24,22,27,0.03)';
  for (let x = -300; x < REF_W + 300; x += 90) {
    ctx.fillRect(x, -300, 40, 1780);
  }

  // Wooden floor & baseboard
  ctx.fillStyle = lerpHex('#C8A27A', '#6A4C36', op * 0.65);
  ctx.fillRect(-350, 1465, REF_W + 700, 720);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-350, 1465);
  ctx.lineTo(REF_W + 350, 1465);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(24,22,27,0.22)';
  ctx.lineWidth = 4;
  for (let x = -220; x <= REF_W + 220; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 1465);
    ctx.lineTo(x + (x - 540) * 0.45, 2150);
    ctx.stroke();
  }

  // Center oval rug
  ctx.fillStyle = lerpHex('#DEC092', '#39527A', op * 0.65);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(540, 1550, 320, 62, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Panoramic Window -> Shark Tank (x: 230..850, y: 270..760)
  const wx = 230;
  const wy = 270;
  const ww = 620;
  const wh = 490;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 22);
  ctx.clip();

  // Gradient transitions from sunny sky to deep aquarium ocean
  const grad = ctx.createLinearGradient(0, wy, 0, wy + wh);
  grad.addColorStop(0, lerpHex('#63B8F6', '#065A82', op));
  grad.addColorStop(1, lerpHex('#CBEBFF', '#022C43', op));
  ctx.fillStyle = grad;
  ctx.fillRect(wx, wy, ww, wh);

  // Sunny day elements fade out silently
  if (op < 0.92) {
    ctx.save();
    ctx.globalAlpha = 1 - op;
    ctx.fillStyle = '#FACC15';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(715, 385, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    const cx1 = 360 + Math.sin(t * 0.45) * 14;
    ctx.beginPath();
    ctx.arc(cx1, 410, 36, 0, Math.PI * 2);
    ctx.arc(cx1 + 42, 400, 44, 0, Math.PI * 2);
    ctx.arc(cx1 + 85, 412, 32, 0, Math.PI * 2);
    ctx.fill();

    // Distant sunny hills
    ctx.fillStyle = '#65C466';
    ctx.beginPath();
    ctx.moveTo(wx, wy + wh);
    ctx.quadraticCurveTo(wx + 170, wy + wh - 115, wx + 340, wy + wh - 55);
    ctx.quadraticCurveTo(wx + 490, wy + wh - 125, wx + ww, wy + wh - 40);
    ctx.lineTo(wx + ww, wy + wh);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Trick 2: Underwater Shark Tank fades in silently
  if (op > 0.06) {
    ctx.save();
    ctx.globalAlpha = op;

    // Shimmering water light rays
    for (let r = 0; r < 4; r++) {
      const rx = wx + 80 + r * 145 + Math.sin(t * 0.9 + r) * 16;
      const rayG = ctx.createLinearGradient(rx, wy, rx + 40, wy + wh);
      rayG.addColorStop(0, 'rgba(125, 211, 252, 0.25)');
      rayG.addColorStop(1, 'rgba(125, 211, 252, 0)');
      ctx.fillStyle = rayG;
      ctx.beginPath();
      ctx.moveTo(rx, wy);
      ctx.lineTo(rx + 65, wy);
      ctx.lineTo(rx + 125, wy + wh);
      ctx.lineTo(rx + 25, wy + wh);
      ctx.closePath();
      ctx.fill();
    }

    // Sandy sea floor & swaying green kelp
    ctx.fillStyle = '#14532D';
    [wx + 65, wx + 115, wx + ww - 85, wx + ww - 45].forEach((kx, idx) => {
      ctx.beginPath();
      ctx.moveTo(kx - 14, wy + wh);
      const sway = Math.sin(t * 2.5 + idx * 1.3) * 18;
      ctx.quadraticCurveTo(kx + sway, wy + wh - 95, kx + sway * 1.4, wy + wh - 155);
      ctx.quadraticCurveTo(kx + 18 + sway, wy + wh - 90, kx + 14, wy + wh);
      ctx.closePath();
      ctx.fill();
    });

    // Animated Swimming Cartoon Shark
    const swimLoop = (t * 0.22) % 1;
    const sharkX = lerp(wx - 120, wx + ww + 130, swimLoop);
    const sharkY = wy + 255 + Math.sin(t * 3.1) * 18;
    drawCartoonShark(ctx, sharkX, sharkY, 1.05, t);

    // Little orange fish & rising bubbles
    const bubbles: [number, number, number][] = [
      [wx + 120, 0.2, 9],
      [wx + 145, 0.65, 6],
      [wx + 490, 0.35, 10],
      [wx + 520, 0.8, 7],
      [wx + 310, 0.5, 8],
    ];
    bubbles.forEach(([bx, phase, br]) => {
      const by = wy + wh - (((t * 0.28 + phase) % 1) * (wh - 40));
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
      ctx.fillStyle = 'rgba(186, 230, 253, 0.25)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(bx + Math.sin(t * 4 + phase * 6) * 8, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    ctx.restore();
  }

  ctx.restore();

  // Window wooden frame & crossbars
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.roundRect(wx, wy, ww, wh, 22);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh * 0.56);
  ctx.lineTo(wx + ww, wy + wh * 0.56);
  ctx.stroke();

  // Sill
  ctx.fillStyle = lerpHex('#B38458', '#5B402D', op * 0.6);
  ctx.fillRect(wx - 22, wy + wh - 6, ww + 44, 24);
  ctx.strokeRect(wx - 22, wy + wh - 6, ww + 44, 24);

  // Side framed wall art on right edge
  ctx.save();
  ctx.fillStyle = lerpHex('#FFF8EB', '#D6E4F0', op * 0.5);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(925, 420, 125, 165);
  ctx.strokeRect(925, 420, 125, 165);
  ctx.fillStyle = '#38BDF8';
  ctx.fillRect(942, 437, 91, 131);
  ctx.restore();

  // Floor lamp on the far right
  ctx.save();
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(955, 1465);
  ctx.lineTo(955, 990);
  ctx.stroke();
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.ellipse(955, 1468, 56, 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = lerpHex('#F7E8C6', '#FDE68A', op * 0.7);
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(895, 1000);
  ctx.lineTo(1015, 1000);
  ctx.lineTo(990, 910);
  ctx.lineTo(920, 910);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCartoonShark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const tailWag = Math.sin(t * 9) * 14;

  // Tail fin
  ctx.fillStyle = '#64748B';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-92, 0);
  ctx.lineTo(-148, -42 + tailWag);
  ctx.lineTo(-124, tailWag * 0.4);
  ctx.lineTo(-148, 42 + tailWag);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Top dorsal fin
  ctx.beginPath();
  ctx.moveTo(-18, -32);
  ctx.quadraticCurveTo(-8, -86, -44, -84);
  ctx.quadraticCurveTo(-24, -46, -42, -26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Main sleek gray body
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 105, 44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Crisp white lower belly
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.ellipse(10, 14, 82, 24, 0, 0, Math.PI);
  ctx.fill();

  // Side pectoral fin
  ctx.fillStyle = '#64748B';
  ctx.beginPath();
  ctx.moveTo(5, 12);
  ctx.quadraticCurveTo(-20, 56, -44, 52);
  ctx.quadraticCurveTo(-18, 30, -14, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eye & toothy grin
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.arc(58, -10, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(60, -12, 2.3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(62, 12, 22, 0.15, Math.PI * 0.72);
  ctx.stroke();

  // Gill slits
  for (let g = 0; g < 3; g++) {
    ctx.beginPath();
    ctx.moveTo(16 - g * 9, -8);
    ctx.lineTo(13 - g * 9, 10);
    ctx.stroke();
  }

  ctx.restore();
}

function drawPinkTRex(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  walkPhase: number,
  danceT: number,
  facingRight = false
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(24,22,27,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 85 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  const bounce = Math.abs(Math.sin(walkPhase)) * 12;
  ctx.scale(facingRight ? -scale : scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Back leg & Front leg (moonwalk / funky dino strut)
  [-1, 1].forEach((side) => {
    const ph = walkPhase + (side === 1 ? Math.PI : 0);
    const fx = side * 18 + Math.sin(ph) * 34;
    const fy = -Math.max(0, Math.cos(ph)) * 24;
    ctx.fillStyle = side === -1 ? '#DB2777' : '#FF5CA8';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(fx - 18, -95 - bounce * 0.4, 34, 95 + fy, 16);
    ctx.fill();
    ctx.stroke();
    // Little white claws
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.ellipse(fx - 12, fy - 4, 14, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  ctx.translate(0, -bounce);
  const grooveTilt = Math.sin(danceT * 7) * 0.08;
  ctx.rotate(grooveTilt);

  // Chunky Pink T-Rex Tail curving to the right
  ctx.fillStyle = '#FF5CA8';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(28, -140);
  ctx.quadraticCurveTo(135, -135, 165, -205 + Math.sin(danceT * 8) * 16);
  ctx.quadraticCurveTo(118, -95, 22, -88);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Chubby body
  ctx.fillStyle = '#FF5CA8';
  ctx.beginPath();
  ctx.ellipse(0, -170, 68, 92, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Lighter bubblegum belly stripe
  ctx.fillStyle = '#FFC2E2';
  ctx.beginPath();
  ctx.ellipse(-28, -162, 34, 68, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Tiny dancing T-Rex arms sticking out left
  const armWave = Math.sin(danceT * 11) * 16;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-48, -195);
  ctx.lineTo(-90, -182 + armWave);
  ctx.lineTo(-104, -166 + armWave);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-42, -172);
  ctx.lineTo(-82, -160 - armWave);
  ctx.lineTo(-96, -144 - armWave);
  ctx.stroke();

  // Big goofy T-Rex head + snout pointing left
  ctx.save();
  ctx.translate(-34, -278);
  ctx.rotate(Math.sin(danceT * 6) * 0.07);

  ctx.fillStyle = '#FF5CA8';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-108, -58, 146, 94, 38);
  ctx.fill();
  ctx.stroke();

  // Tooth smile
  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 4; i++) {
    const tx = -92 + i * 18;
    ctx.beginPath();
    ctx.moveTo(tx, 10);
    ctx.lineTo(tx + 7, 25);
    ctx.lineTo(tx + 14, 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-100, 10);
  ctx.lineTo(-22, 10);
  ctx.stroke();

  // Cool sunglasses or expressive cartoon eye
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-44, -22, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.arc(-48, -22, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // Back cute spine spikes
  ctx.fillStyle = '#F472B6';
  for (let s = 0; s < 3; s++) {
    ctx.beginPath();
    ctx.moveTo(22, -48 + s * 28);
    ctx.lineTo(48, -36 + s * 28);
    ctx.lineTo(26, -22 + s * 28);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore();
  ctx.restore();
}

function drawCoffeeCup(ctx: CanvasRenderingContext2D, x: number, y: number, scale: number) {
  ctx.save();
  ctx.translate(x + 92 * scale, y - 240 * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(-16, -22, 32, 42, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(16, -2, 10, -Math.PI / 2, Math.PI / 2);
  ctx.stroke();
  ctx.restore();
}

function drawCartoonAstronaut(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number
) {
  ctx.save();
  const hoverY = Math.sin(t * 3.5) * 14;
  ctx.translate(x, y);

  ctx.fillStyle = 'rgba(24,22,27,0.24)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 72 * scale, 18 * scale, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, hoverY - 14);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Backpack PLSS unit behind torso
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-84, -340, 168, 175, 28);
  ctx.fill();
  ctx.stroke();

  // Legs
  [-1, 1].forEach((side) => {
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(side * 28 - 22, -148, 44, 140, 20);
    ctx.fill();
    ctx.stroke();
    // Space boots
    ctx.fillStyle = '#94A3B8';
    ctx.beginPath();
    ctx.roundRect(side * 28 - 24, -30, 52, 32, 14);
    ctx.fill();
    ctx.stroke();
  });

  // Puffy white EVA suit torso
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-72, -335, 144, 202, 44);
  ctx.fill();
  ctx.stroke();

  // Chest NASA-style control box + red/blue stripes
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(-38, -280, 76, 60, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#EF4444';
  ctx.fillRect(-24, -264, 18, 14);
  ctx.fillStyle = '#3B82F6';
  ctx.fillRect(6, -264, 18, 14);

  // Arms (left hand waving cheerfully!)
  const waveAng = Math.sin(t * 7.5) * 16;
  ctx.fillStyle = '#F8FAFC';
  ctx.beginPath();
  ctx.roundRect(-110, -320, 42, 128, 20);
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(64, -305);
  ctx.rotate((-0.75 * Math.PI) / 4 + waveAng * 0.015);
  ctx.beginPath();
  ctx.roundRect(-18, -120, 40, 126, 20);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Big round space helmet with reflective gold visor
  ctx.save();
  ctx.translate(0, -425);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, 0, 102, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Metallic neck collar
  ctx.fillStyle = '#94A3B8';
  ctx.beginPath();
  ctx.roundRect(-58, 76, 116, 22, 10);
  ctx.fill();
  ctx.stroke();

  // Reflective gold visor
  const vGrad = ctx.createLinearGradient(-58, -50, 65, 45);
  vGrad.addColorStop(0, '#FEF08A');
  vGrad.addColorStop(0.45, '#F59E0B');
  vGrad.addColorStop(1, '#B45309');
  ctx.fillStyle = vGrad;
  ctx.beginPath();
  ctx.roundRect(-62, -48, 134, 92, 42);
  ctx.fill();
  ctx.stroke();

  // Visor highlight glare
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.beginPath();
  ctx.ellipse(-24, -22, 22, 10, -0.35, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();

  // Cute tiny orbiting mini-planet beside him
  const px = 122;
  const py = -490 + Math.cos(t * 2.8) * 14;
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(px, py, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(px, py, 34, 9, -0.3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawFocusRedDot(ctx: CanvasRenderingContext2D, t: number, alpha: number) {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const cx = 540;
  const cy = 975;
  const pulse = (t * 1.5) % 1;

  // Concentric radar pulse ring
  ctx.strokeStyle = `rgba(225, 29, 72, ${(1 - pulse) * 0.78})`;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 26 + pulse * 48, 0, Math.PI * 2);
  ctx.stroke();

  // Crisp glowing crimson dot
  ctx.fillStyle = '#E11D48';
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 21 + Math.sin(t * 7) * 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawCheckBadge(ctx: CanvasRenderingContext2D, cx: number, cy: number, prog: number) {
  if (prog <= 0) return;
  const sc = easeOutBack(clamp(prog));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = '#22C55E';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 14;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 2);
  ctx.lineTo(-8, 24);
  ctx.lineTo(32, -22);
  ctx.stroke();
  ctx.restore();
}

function drawRewindIcon(ctx: CanvasRenderingContext2D, cx: number, cy: number, t: number, prog: number) {
  if (prog <= 0) return;
  const sc = easeOutBack(clamp(prog)) * (1 + 0.05 * Math.sin(t * 7));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(sc, sc);
  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 12;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 0, 38, -Math.PI * 0.68, Math.PI * 0.92, false);
  ctx.stroke();

  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.moveTo(-36, -18);
  ctx.lineTo(-10, -34);
  ctx.lineTo(-16, -2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function renderBrainTricksFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  t: number,
  phrases: PhraseCue[],
  duration: number
) {
  const clampedT = clamp(t, 0, duration);
  let activeIdx = phrases.length - 1;
  for (let i = 0; i < phrases.length; i++) {
    if (clampedT < phrases[i].end) {
      activeIdx = i;
      break;
    }
  }
  const activePhrase = phrases[activeIdx] ?? phrases[0];
  const sid = activePhrase.shotId;
  const lt = Math.max(0, clampedT - activePhrase.start);
  const segLen = Math.max(0.2, activePhrase.end - activePhrase.start);
  const u = clamp(lt / segLen);

  const jumpTimes = getBrainTricksJumpTimes(phrases);
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const bt04 = byId.get('bt04');
  const bt07 = byId.get('bt07');
  const bt11 = byId.get('bt11');
  const bt12 = byId.get('bt12');
  const bt13 = byId.get('bt13');
  const bt14 = byId.get('bt14');
  const bt15 = byId.get('bt15');

  const trickStart = bt04 ? bt04.start + 0.65 : 8.15;
  const trickEnd = bt07 ? bt07.end - 0.55 : 13.85;

  // Trick 2: Window morphs silently into Underwater Shark Tank
  const oceanProg =
    sid >= 11 ? 1.0 : clamp((clampedT - trickStart) / Math.max(1.5, trickEnd - trickStart - 0.6));

  // Trick 1: Pink T-Rex moonwalk-dances behind jumper across 8.55..13.55
  const dinoStart = trickStart + 0.35;
  const dinoEnd = trickEnd - 0.2;
  const dinoInTrick = clampedT >= dinoStart && clampedT <= dinoEnd;
  const dinoProg = clamp((clampedT - dinoStart) / Math.max(1.0, dinoEnd - dinoStart));

  // Trick 3: Left bystander silently becomes an Astronaut mid-count
  const astroSwapT = trickStart + (trickEnd - trickStart) * 0.48;
  const isAstronaut = clampedT >= astroSwapT;
  const astroFlash =
    clampedT >= astroSwapT && clampedT < astroSwapT + 0.22
      ? 1 - (clampedT - astroSwapT) / 0.22
      : 0;

  // Trick 4: Center jumper hoodie silently morphs from Blue (#2563EB) to Bright Gold (#FACC15)
  const goldStart = trickStart + (trickEnd - trickStart) * 0.64;
  const goldProg = clamp((clampedT - goldStart) / 0.65);

  // Jump physics (5 clear leaps)
  let jumpYOffset = 0;
  let squashX = 1;
  let squashY = 1;
  let isAirborne = false;
  let landDustProg = -1;

  for (const jt of jumpTimes) {
    const dt = clampedT - jt;
    if (dt >= -0.08 && dt < 0) {
      const q = (dt + 0.08) / 0.08;
      squashY = lerp(1, 0.85, q);
      squashX = lerp(1, 1.12, q);
    } else if (dt >= 0 && dt <= 0.42) {
      const p = dt / 0.42;
      const arc = 4 * p * (1 - p);
      jumpYOffset = -235 * arc;
      squashY = 1 + 0.1 * (1 - arc);
      squashX = 1 - 0.06 * (1 - arc);
      isAirborne = true;
    } else if (dt > 0.42 && dt <= 0.56) {
      const lp = (dt - 0.42) / 0.14;
      squashY = lerp(0.84, 1, lp);
      squashX = lerp(1.12, 1, lp);
      landDustProg = lp;
    }
  }

  // Camera framing per shot
  let camX = 0;
  let camY = 0;
  let zoom = 1.0;

  if (sid === 1) {
    zoom = lerp(1.0, 1.08, easeOutCubic(u));
    camY = lerp(18, -10, u);
  } else if (sid === 2) {
    zoom = lerp(1.08, 1.16, easeOutCubic(u));
    camY = -30;
  } else if (sid >= 3 && sid <= 7) {
    // Locked camera during the Red-Dot Test so viewer's gaze anchors on center dot
    zoom = 1.0;
    camX = 0;
    camY = 0;
  } else if (sid === 8 || sid === 9) {
    zoom = lerp(1.02, 1.14, easeOutCubic(u));
    camY = -20;
  } else if (sid === 10) {
    zoom = lerp(1.14, 1.04, easeOutCubic(u));
    camY = -10;
  } else if (sid === 11 && bt11) {
    // Reveal 1: Zoom to Pink T-Rex
    const ru = easeOutCubic(clamp((clampedT - bt11.start) / 0.5));
    camX = lerp(0, 165, ru);
    camY = lerp(0, -15, ru);
    zoom = lerp(1.0, 1.24, ru);
  } else if (sid === 12 && bt12) {
    // Reveal 2: Pan up to Shark Tank Window
    const ru = easeOutCubic(clamp((clampedT - bt12.start) / 0.45));
    camX = lerp(165, 0, ru);
    camY = lerp(-15, -355, ru);
    zoom = lerp(1.24, 1.32, ru);
  } else if (sid === 13 && bt13) {
    // Reveal 3: Swing left to Astronaut
    const ru = easeOutCubic(clamp((clampedT - bt13.start) / 0.48));
    camX = lerp(0, -210, ru);
    camY = lerp(-355, -25, ru);
    zoom = lerp(1.32, 1.28, ru);
  } else if (sid === 14 && bt14) {
    // Reveal 4: Focus center jumper in shiny Gold Hoodie
    const ru = easeOutCubic(clamp((clampedT - bt14.start) / 0.45));
    camX = lerp(-210, 0, ru);
    camY = lerp(-25, 25, ru);
    zoom = lerp(1.28, 1.26, ru);
  } else if (sid === 15 && bt15) {
    // Wide finale showing all 4 reveals + Rewind icon
    const ru = easeInOutCubic(clamp((clampedT - bt15.start) / 0.55));
    camX = 0;
    camY = lerp(25, 0, ru);
    zoom = lerp(1.26, 1.0, ru);
  }

  ctx.save();
  ctx.scale(width / REF_W, height / REF_H);

  ctx.save();
  ctx.translate(REF_W / 2, REF_H / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-REF_W / 2 - camX, -REF_H / 2 - camY);

  // 1) Room + Morphing Shark Tank Window
  drawLivingRoomWithSharkWindow(ctx, oceanProg, clampedT);

  // 2) Pink T-Rex moonwalk-dancing behind the jumper
  if (dinoInTrick) {
    const dx = lerp(1180, -170, dinoProg);
    drawPinkTRex(ctx, dx, 1445, 0.96, dinoProg * 28, clampedT, false);
  } else if (sid === 11 || sid === 15) {
    const popSc = sid === 11 ? easeOutBack(clamp(lt / 0.32)) : 1;
    ctx.save();
    ctx.translate(805, 1445);
    ctx.scale(popSc, popSc);
    drawPinkTRex(ctx, 0, 0, 0.98, clampedT * 6, clampedT, false);
    ctx.restore();
  }

  // 3) Left Bystander -> Astronaut
  const bystanderX = 190;
  const bystanderY = 1525;
  if (!isAstronaut) {
    drawChar(
      ctx,
      BYSTANDER_CFG,
      {
        x: bystanderX,
        y: bystanderY,
        scale: 0.88,
        face: 0.45,
        pose: 'hold',
        emotion: 'neutral',
      },
      clampedT
    );
    drawCoffeeCup(ctx, bystanderX, bystanderY, 0.88);
  } else {
    drawCartoonAstronaut(ctx, bystanderX, bystanderY, 0.86, clampedT);
  }
  if (astroFlash > 0) {
    ctx.fillStyle = `rgba(255, 255, 255, ${astroFlash * 0.24})`;
    ctx.beginPath();
    ctx.arc(bystanderX, bystanderY - 240, 165, 0, Math.PI * 2);
    ctx.fill();
  }

  // 4) Landing Dust Ring on Floor
  if (landDustProg >= 0) {
    ctx.save();
    ctx.globalAlpha = 1 - landDustProg;
    ctx.strokeStyle = '#FFF6DC';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.ellipse(540, 1528, 70 + landDustProg * 85, 18 + landDustProg * 14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // 5) Center Jumper Stick Figure (Hoodie shifts silently from Blue to Gold!)
  const jumperCfg: CharConfig = {
    id: 'bt_hero',
    skin: 'fair',
    outfit: 'hoodie',
    torsoColor: lerpHex('#2563EB', '#FACC15', goldProg),
    torsoShadow: lerpHex('#1D4D82', '#CA8A04', goldProg),
    hair: 'short',
    hairColor: '#241D1A',
  };

  const heroX = sid === 11 ? 470 : sid === 13 ? 610 : 540;
  const heroPose = isAirborne
    ? 'celebrate'
    : sid === 1
      ? 'explain'
      : sid === 2
        ? 'point'
        : sid === 8 || sid === 9
          ? 'hips'
          : sid === 11
            ? 'present'
            : sid === 13
              ? 'present_left'
              : sid === 14
                ? 'celebrate'
                : sid === 15
                  ? 'point'
                  : 'idle';
  const heroEmo = isAirborne
    ? 'excited'
    : sid === 1
      ? 'smug'
      : sid === 8
        ? 'thinking'
        : sid === 9
          ? 'happy'
          : sid >= 10
            ? 'smug'
            : 'smile';

  drawChar(
    ctx,
    jumperCfg,
    {
      x: heroX,
      y: 1525 + jumpYOffset,
      scale: 1.08,
      face: sid === 11 ? 0.65 : sid === 13 ? -0.65 : 0.15,
      pose: heroPose,
      emotion: heroEmo,
      squashX,
      squashY,
      shadowAlpha: isAirborne ? 0.12 : 0.25,
    },
    clampedT
  );

  // 6) Red Marker Reveal Rings
  if (sid === 11 && bt11) {
    drawRedMarkerRing(ctx, 815, 1255, 195, 225, (clampedT - bt11.start) / 0.5);
  }
  if (sid === 12 && bt12) {
    drawRedMarkerRing(ctx, 540, 515, 340, 265, (clampedT - bt12.start) / 0.5);
  }
  if (sid === 13 && bt13) {
    drawRedMarkerRing(ctx, 190, 1245, 190, 315, (clampedT - bt13.start) / 0.5);
  }
  if (sid === 14 && bt14) {
    drawRedMarkerRing(ctx, 540, 1295, 180, 240, (clampedT - bt14.start) / 0.5);
  }
  if (sid === 15 && bt15) {
    const rp = clamp((clampedT - bt15.start) / 0.45 + 0.35);
    drawRedMarkerRing(ctx, 815, 1255, 185, 215, rp);
    drawRedMarkerRing(ctx, 540, 515, 330, 255, rp);
    drawRedMarkerRing(ctx, 190, 1245, 180, 300, rp);
    drawRedMarkerRing(ctx, 540, 1295, 165, 225, rp);
  }

  ctx.restore(); // End Camera Transform

  // 7) Screen-space pure graphic cues (ZERO text / ZERO subtitles)
  if (sid >= 3 && sid <= 7) {
    const fadeIn = clamp((clampedT - (phrases[2]?.start ?? 4.92) - 0.25) / 0.35);
    const fadeOut = sid === 7 ? clamp((1 - u) * 2.5) : 1;
    drawFocusRedDot(ctx, clampedT, fadeIn * fadeOut);
  } else if (sid === 9) {
    drawCheckBadge(ctx, 540, 875, lt / 0.32);
  } else if (sid === 15) {
    drawRewindIcon(ctx, 540, 915, clampedT, lt / 0.35);
  }

  // Paper vignette
  const vig = ctx.createRadialGradient(REF_W / 2, REF_H / 2, 460, REF_W / 2, REF_H / 2, 1140);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(12, 11, 16, 0.25)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, REF_W, REF_H);

  ctx.restore();
}
