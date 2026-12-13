import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import { drawTipikSlimChar, getTipikCharacterStyle } from './tipikSlimCharRenderer';
import type { PhraseCue } from './types';

const INK = '#2B1B14';

// Wallpaper diamond pattern offsets
const WALL_MOTIFS: ReadonlyArray<{ x: number; y: number }> = (() => {
  const arr: { x: number; y: number }[] = [];
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 6; col++) {
      arr.push({
        x: 90 + col * 185 + (row % 2) * 90,
        y: 120 + row * 195,
      });
    }
  }
  return arr;
})();

export function drawTipikRoomBackdrop(
  ctx: CanvasRenderingContext2D,
  mode: 'living' | 'hallway',
  rageFlip: number, // 0 = warm guest glow, 1 = fiery red comedy rage aura
  t: number
) {
  // 1) Warm ochre-cream wall (shifts slightly cooler/dramatic when rageFlip rises)
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 1380);
  if (rageFlip > 0.35) {
    wallGrad.addColorStop(0, '#D9C096');
    wallGrad.addColorStop(0.65, '#C9A978');
    wallGrad.addColorStop(1, '#B68F5E');
  } else {
    wallGrad.addColorStop(0, '#F4E5BE');
    wallGrad.addColorStop(0.65, '#EAD4A2');
    wallGrad.addColorStop(1, '#DEC184');
  }
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, REF_W, 1380);

  // Subtle wallpaper rosettes (classic TipikBiz cozy home feel)
  ctx.save();
  ctx.strokeStyle = rageFlip > 0.35 ? 'rgba(120, 62, 34, 0.14)' : 'rgba(170, 128, 65, 0.17)';
  ctx.lineWidth = 3;
  for (const m of WALL_MOTIFS) {
    ctx.beginPath();
    ctx.moveTo(m.x, m.y - 12);
    ctx.lineTo(m.x + 10, m.y);
    ctx.lineTo(m.x, m.y + 12);
    ctx.lineTo(m.x - 10, m.y);
    ctx.closePath();
    ctx.stroke();
  }
  ctx.restore();

  if (mode === 'living') {
    // Evening window on right-center with cute cat silhouette on windowsill
    const wx = 535;
    const wy = 215;
    const ww = 395;
    const wh = 435;

    // Terracotta curtains framing window
    ctx.fillStyle = '#C9684B';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(wx - 68, wy - 26, 84, wh + 68, 18);
    ctx.roundRect(wx + ww - 16, wy - 26, 84, wh + 68, 18);
    ctx.fill();
    ctx.stroke();

    // Window outer frame
    ctx.fillStyle = '#8F5636';
    ctx.beginPath();
    ctx.roundRect(wx, wy, ww, wh, 14);
    ctx.fill();
    ctx.stroke();

    // Night sky glass
    const sky = ctx.createLinearGradient(wx, wy, wx, wy + wh);
    sky.addColorStop(0, '#273558');
    sky.addColorStop(1, '#465B88');
    ctx.fillStyle = sky;
    ctx.fillRect(wx + 22, wy + 22, ww - 44, wh - 44);
    ctx.strokeRect(wx + 22, wy + 22, ww - 44, wh - 44);

    // Distant neighborhood buildings & warm lit windows
    ctx.fillStyle = '#1D2743';
    ctx.fillRect(wx + 24, wy + 245, 110, wh - 269);
    ctx.fillRect(wx + 150, wy + 215, 130, wh - 239);
    ctx.fillRect(wx + 292, wy + 260, 78, wh - 284);
    ctx.fillStyle = '#F7CA63';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(wx + 42 + (i % 2) * 44, wy + 275 + Math.floor(i / 2) * 46, 22, 26);
      ctx.fillRect(wx + 172 + (i % 2) * 52, wy + 245 + Math.floor(i / 2) * 50, 24, 28);
    }

    // Crescent moon & stars
    ctx.fillStyle = '#FFF3C4';
    ctx.beginPath();
    ctx.arc(wx + 90, wy + 92, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2B3A61';
    ctx.beginPath();
    ctx.arc(wx + 100, wy + 86, 19, 0, Math.PI * 2);
    ctx.fill();

    // Cross muntins
    ctx.strokeStyle = '#8F5636';
    ctx.lineWidth = 14;
    ctx.beginPath();
    ctx.moveTo(wx + ww / 2, wy + 20);
    ctx.lineTo(wx + ww / 2, wy + wh - 20);
    ctx.moveTo(wx + 20, wy + wh * 0.52);
    ctx.lineTo(wx + ww - 20, wy + wh * 0.52);
    ctx.stroke();

    // Little orange cat sitting on windowsill (signature TipikBiz charm!)
    const catWag = Math.sin(t * 2.8) * 10;
    ctx.save();
    ctx.translate(wx + 318, wy + wh - 28);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#E69F45';
    // Tail
    ctx.beginPath();
    ctx.moveTo(16, -8);
    ctx.quadraticCurveTo(44, -22 + catWag, 38, -56 + catWag * 0.5);
    ctx.lineWidth = 10;
    ctx.strokeStyle = INK;
    ctx.stroke();
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#E69F45';
    ctx.stroke();
    // Cat body + head
    ctx.lineWidth = 4;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.ellipse(0, -24, 22, 28, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -60, 19, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    // Ears
    ctx.beginPath();
    ctx.moveTo(-16, -70);
    ctx.lineTo(-18, -88);
    ctx.lineTo(-4, -76);
    ctx.moveTo(16, -70);
    ctx.lineTo(18, -88);
    ctx.lineTo(4, -76);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Tiny eyes
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(-6, -62, 2.8, 0, Math.PI * 2);
    ctx.arc(6, -62, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Left stack of colorful folded blankets / shelf (exact left framing from screenshots!)
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.fillStyle = '#B97848';
    ctx.fillRect(0, 560, 205, 34);
    ctx.strokeRect(0, 560, 205, 34);
    const blankets = ['#3B82A6', '#D97736', '#B93E4A', '#3B8273'];
    blankets.forEach((col, i) => {
      const by = 508 - i * 48;
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.roundRect(-12, by, 188 - i * 8, 50, 14);
      ctx.fill();
      ctx.stroke();
    });

    // Wall picture frame on upper left
    ctx.fillStyle = '#8F5636';
    ctx.beginPath();
    ctx.roundRect(140, 205, 190, 145, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F7EFD8';
    ctx.fillRect(158, 223, 154, 109);
    ctx.strokeRect(158, 223, 154, 109);
    ctx.fillStyle = '#55967E';
    ctx.beginPath();
    ctx.arc(235, 290, 32, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#E8A838';
    ctx.beginPath();
    ctx.arc(272, 250, 15, 0, Math.PI * 2);
    ctx.fill();

    // Cozy teal sofa across midground
    const sofaY = 935;
    ctx.fillStyle = '#2B7F74';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.roundRect(95, sofaY - 125, 890, 215, 34);
    ctx.fill();
    ctx.stroke();
    // Sofa cushions
    ctx.fillStyle = '#36998C';
    ctx.beginPath();
    ctx.roundRect(145, sofaY - 18, 262, 108, 20);
    ctx.roundRect(410, sofaY - 18, 262, 108, 20);
    ctx.roundRect(675, sofaY - 18, 262, 108, 20);
    ctx.fill();
    ctx.stroke();
    // Armrests
    ctx.fillStyle = '#236960';
    ctx.beginPath();
    ctx.roundRect(78, sofaY - 62, 74, 175, 26);
    ctx.roundRect(928, sofaY - 62, 74, 175, 26);
    ctx.fill();
    ctx.stroke();
  } else {
    // Hallway / front door wall (Shots 4-5)
    ctx.fillStyle = '#9D623C';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(120, 240, 155, 195, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#D5DFEB';
    ctx.fillRect(138, 258, 119, 159);
    ctx.strokeRect(138, 258, 119, 159);
    // Coat hooks on left wall
    ctx.fillStyle = '#734427';
    ctx.beginPath();
    ctx.roundRect(68, 560, 255, 42, 10);
    ctx.fill();
    ctx.stroke();
    [115, 195, 275].forEach((hx) => {
      ctx.fillStyle = '#D8B467';
      ctx.beginPath();
      ctx.arc(hx, 581, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // 2) Honey-oak plank floor
  const floorY = 1195;
  ctx.fillStyle = rageFlip > 0.35 ? '#9B6B40' : '#BE8852';
  ctx.fillRect(0, floorY, REF_W, REF_H - floorY);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, floorY);
  ctx.lineTo(REF_W, floorY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(72, 42, 20, 0.35)';
  ctx.lineWidth = 3.5;
  for (let i = 1; i <= 4; i++) {
    const py = floorY + i * 74;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(REF_W, py);
    ctx.stroke();
  }
  for (let i = 0; i < 8; i++) {
    const xTop = i * 165 - 60;
    const xBot = xTop - 80;
    ctx.beginPath();
    ctx.moveTo(xTop, floorY);
    ctx.lineTo(xBot, REF_H);
    ctx.stroke();
  }

  // 3) Turkish patterned kilim / rug edge at bottom (exact TipikBiz floor detail, clean of any text!)
  const rugY = 1485;
  ctx.fillStyle = '#3C5B94';
  ctx.fillRect(0, rugY, REF_W, 435);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, rugY);
  ctx.lineTo(REF_W, rugY);
  ctx.stroke();

  // Warm crimson & gold geometric diamonds along upper border of kilim
  const diamondW = 90;
  for (let i = 0; i <= 12; i++) {
    const cx = i * diamondW;
    ctx.fillStyle = i % 2 === 0 ? '#D14545' : '#E7AD3B';
    ctx.beginPath();
    ctx.moveTo(cx, rugY + 14);
    ctx.lineTo(cx + 32, rugY + 48);
    ctx.lineTo(cx, rugY + 82);
    ctx.lineTo(cx - 32, rugY + 48);
    ctx.closePath();
    ctx.fill();
  }

  // Subtle crimson vignette / dramatic comic speedlines during rageFlip
  if (rageFlip > 0.05) {
    const rGrad = ctx.createRadialGradient(540, 960, 120, 540, 960, 980);
    rGrad.addColorStop(0, `rgba(220, 38, 38, ${0.22 * clamp(rageFlip)})`);
    rGrad.addColorStop(1, `rgba(60, 12, 12, ${0.42 * clamp(rageFlip)})`);
    ctx.fillStyle = rGrad;
    ctx.fillRect(0, 0, REF_W, REF_H);

    // Comic rage burst lines
    ctx.save();
    ctx.globalAlpha = 0.25 * clamp(rageFlip);
    ctx.strokeStyle = '#991B1B';
    ctx.lineWidth = 6;
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + Math.sin(t * 9) * 0.05;
      ctx.beginPath();
      ctx.moveTo(540 + Math.cos(a) * 320, 860 + Math.sin(a) * 320);
      ctx.lineTo(540 + Math.cos(a) * 950, 860 + Math.sin(a) * 950);
      ctx.stroke();
    }
    ctx.restore();
  }
}

type TipikRole = 'son' | 'mom' | 'guest';
type TipikEmotion = 'happy' | 'angel' | 'shocked' | 'polite' | 'angry' | 'deadpan' | 'panic';

function drawSlipper(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  // Classic red Turkish ev terliği
  ctx.fillStyle = '#D93B3B';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 46, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F59E9E';
  ctx.beginPath();
  ctx.roundRect(-21, -20, 42, 24, 10);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawTeaTray(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;

  // Silver round tray
  ctx.fillStyle = '#D6DCE5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Two tulip glasses (ince belli çay!)
  [-24, 24].forEach((gx, idx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.68)';
    ctx.beginPath();
    ctx.moveTo(gx - 12, -38);
    ctx.quadraticCurveTo(gx - 8, -22, gx - 13, -4);
    ctx.lineTo(gx + 13, -4);
    ctx.quadraticCurveTo(gx + 8, -22, gx + 12, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Rich amber tea inside
    ctx.fillStyle = '#C75812';
    ctx.beginPath();
    ctx.moveTo(gx - 10, -29);
    ctx.quadraticCurveTo(gx - 7, -18, gx - 11, -6);
    ctx.lineTo(gx + 11, -6);
    ctx.quadraticCurveTo(gx + 7, -18, gx + 10, -29);
    ctx.closePath();
    ctx.fill();

    // Steam wisp
    const sy = Math.sin(t * 3.5 + idx * 1.4) * 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, -44);
    ctx.quadraticCurveTo(gx - 6, -54 + sy, gx + 3, -64 + sy);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
  });

  ctx.restore();
}

export function drawTipikChar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  role: TipikRole,
  opts: {
    scale?: number;
    facing?: 1 | -1;
    emo?: TipikEmotion;
    talking?: boolean;
    armPose?: 'idle' | 'tray' | 'hand_mouth' | 'wave' | 'point' | 'slipper' | 'defend';
    walking?: boolean;
    halo?: number;
    sweat?: boolean;
    lean?: number;
  },
  t: number
) {
  if (getTipikCharacterStyle() === 'slim') {
    drawTipikSlimChar(ctx, x, y, role, opts, t);
    return;
  }

  const s = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const emo = opts.emo ?? 'happy';
  const talkPhase = opts.talking ? Math.abs(Math.sin(t * 14)) : 0;
  const bob = opts.walking ? Math.abs(Math.sin(t * 12)) * 10 : Math.sin(t * 2.4) * 2.5;
  const stride = opts.walking ? Math.sin(t * 12) * 24 : 0;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * s, s);
  ctx.rotate(opts.lean ?? 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft ground shadow
  ctx.fillStyle = 'rgba(43, 27, 20, 0.18)';
  ctx.beginPath();
  ctx.ellipse(0, 6 + bob * 0.4, 72, 16, 0, 0, Math.PI * 2);
  ctx.fill();

  const skin = role === 'son' ? '#E4B187' : role === 'mom' ? '#ECC29B' : '#E7BC96';
  const shirt = role === 'son' ? '#3B5CC4' : role === 'mom' ? '#209E82' : '#8F3A59';
  const pants = role === 'son' ? '#4C688C' : role === 'mom' ? '#4D425F' : '#3C354A';

  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;

  // Legs
  const drawLeg = (lx: number, footShift: number) => {
    ctx.fillStyle = pants;
    ctx.beginPath();
    ctx.roundRect(lx - 18 + footShift * 0.4, -108, 36, 98, 12);
    ctx.fill();
    ctx.stroke();

    // Feet / slippers
    if (role === 'son') {
      // Bare feet with cute little toes (classic TipikBiz!)
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.ellipse(lx + 4 + footShift * 0.6, -4, 24, 13, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = role === 'mom' ? '#C93B3B' : '#312A3E';
      ctx.beginPath();
      ctx.ellipse(lx + 6 + footShift * 0.6, -4, 28, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  };
  drawLeg(-26, -stride);
  drawLeg(26, stride);

  // Torso (rounded chibi cartoon hoodie / sweater)
  ctx.fillStyle = shirt;
  ctx.beginPath();
  ctx.roundRect(-58, -252, 116, 152, 34);
  ctx.fill();
  ctx.stroke();

  if (role === 'son') {
    // Hoodie drawstrings + front pocket
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, -242);
    ctx.lineTo(-14, -206);
    ctx.moveTo(14, -242);
    ctx.lineTo(14, -206);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
    ctx.fillStyle = '#324FA8';
    ctx.beginPath();
    ctx.roundRect(-34, -158, 68, 42, 12);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'mom') {
    // Soft V-collar & pearl necklace detail
    ctx.fillStyle = '#F4EFE4';
    ctx.beginPath();
    ctx.moveTo(-22, -252);
    ctx.lineTo(0, -230);
    ctx.lineTo(22, -252);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'guest') {
    // Guest cream inner blouse + cardigan opening + pearl necklace
    ctx.fillStyle = '#F6EFE2';
    ctx.beginPath();
    ctx.roundRect(-22, -252, 44, 148, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FFFFFF';
    [-12, 0, 12].forEach((px, i) => {
      ctx.beginPath();
      ctx.arc(px, -238 + (i === 1 ? 4 : 0), 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Back hair layer for Mom & Guest
  if (role === 'mom') {
    ctx.fillStyle = '#5C3522';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.roundRect(-78, -368, 156, 155, 58);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'guest') {
    ctx.fillStyle = '#75462D';
    ctx.beginPath();
    ctx.arc(0, -322, 80, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Head (large rounded cartoon head)
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.arc(0, -326, 72, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Warm cheek blush when polite / angelic
  if (emo === 'angel' || emo === 'polite' || emo === 'happy') {
    ctx.fillStyle = 'rgba(235, 110, 100, 0.25)';
    ctx.beginPath();
    ctx.ellipse(-36, -304, 13, 8, 0, 0, Math.PI * 2);
    ctx.ellipse(36, -304, 13, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Front hair
  if (role === 'son') {
    ctx.fillStyle = '#3B261E';
    ctx.beginPath();
    ctx.arc(0, -342, 72, Math.PI * 0.96, Math.PI * 2.04);
    ctx.quadraticCurveTo(42, -356, 22, -372);
    ctx.quadraticCurveTo(0, -352, -22, -374);
    ctx.quadraticCurveTo(-48, -352, -70, -338);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'mom') {
    ctx.fillStyle = '#5C3522';
    ctx.beginPath();
    ctx.arc(0, -336, 73, Math.PI * 1.02, Math.PI * 1.98);
    ctx.quadraticCurveTo(28, -358, -12, -386);
    ctx.quadraticCurveTo(-48, -365, -72, -328);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#75462D';
    ctx.beginPath();
    ctx.arc(0, -338, 73, Math.PI * 1.04, Math.PI * 1.96);
    ctx.quadraticCurveTo(22, -368, 0, -384);
    ctx.quadraticCurveTo(-30, -362, -72, -330);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Eyes (big white almond/oval TipikBiz eyes!)
  const eyeY = -326;
  [-24, 24].forEach((ex, idx) => {
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.2;
    const eyeH = emo === 'shocked' || emo === 'panic' ? 21 : 17;
    ctx.beginPath();
    ctx.ellipse(ex, eyeY, 15, eyeH, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Pupil
    const lookX = emo === 'panic' ? -3 : 3;
    const pr = emo === 'shocked' || emo === 'panic' ? 4.5 : 6.2;
    ctx.fillStyle = INK;
    ctx.beginPath();
    ctx.arc(ex + lookX, eyeY + 1, pr, 0, Math.PI * 2);
    ctx.fill();

    // Eyelid drop for deadpan / annoyed look
    if (emo === 'deadpan') {
      ctx.fillStyle = skin;
      ctx.beginPath();
      ctx.rect(ex - 16, eyeY - 20, 32, 16);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(ex - 15, eyeY - 4);
      ctx.lineTo(ex + 15, eyeY - 4);
      ctx.stroke();
    }

    // Guest auntie round glasses
    if (role === 'guest') {
      ctx.strokeStyle = '#5B3A29';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(ex, eyeY, 21, 0, Math.PI * 2);
      ctx.stroke();
      if (idx === 0) {
        ctx.beginPath();
        ctx.moveTo(-3, eyeY);
        ctx.lineTo(3, eyeY);
        ctx.stroke();
      }
    }
  });

  // Expressive eyebrows
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  if (emo === 'angry') {
    ctx.beginPath();
    ctx.moveTo(-40, -356);
    ctx.lineTo(-10, -342);
    ctx.moveTo(40, -356);
    ctx.lineTo(10, -342);
    ctx.stroke();
  } else if (emo === 'shocked' || emo === 'panic') {
    ctx.beginPath();
    ctx.moveTo(-38, -358);
    ctx.quadraticCurveTo(-24, -366, -10, -356);
    ctx.moveTo(10, -356);
    ctx.quadraticCurveTo(24, -366, 38, -358);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-38, -350);
    ctx.quadraticCurveTo(-24, -356, -10, -350);
    ctx.moveTo(10, -350);
    ctx.quadraticCurveTo(24, -356, 38, -350);
    ctx.stroke();
  }

  // Cute small nose
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.arc(3, -311, 5.5, -0.4, Math.PI * 0.7);
  ctx.stroke();

  // Mouth (matches emotional beat + talking animation)
  const my = -286;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  if (emo === 'angry') {
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.roundRect(-22, my - 6, 44, 18 + talkPhase * 12, 8);
    ctx.fill();
    ctx.stroke();
    // Gritted teeth top line
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-16, my - 4, 32, 7);
  } else if (emo === 'shocked' || emo === 'panic') {
    ctx.fillStyle = '#7F1D1D';
    ctx.beginPath();
    ctx.ellipse(0, my + 2, 14, 12 + talkPhase * 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (opts.talking) {
    ctx.fillStyle = '#8B2635';
    ctx.beginPath();
    ctx.ellipse(0, my, 17, 6 + talkPhase * 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (emo === 'angel' || emo === 'polite' || emo === 'happy') {
    ctx.beginPath();
    ctx.arc(0, my - 6, 18, 0.18 * Math.PI, 0.82 * Math.PI);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(-14, my + 2);
    ctx.lineTo(14, my + 2);
    ctx.stroke();
  }

  // Sweat drop for nervous panic / forced politeness
  if (opts.sweat) {
    const sy = -345 + (Math.sin(t * 5) * 3);
    ctx.fillStyle = '#7DD3FC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(54, sy - 14);
    ctx.quadraticCurveTo(64, sy + 2, 54, sy + 10);
    ctx.quadraticCurveTo(44, sy + 2, 54, sy - 14);
    ctx.fill();
    ctx.stroke();
  }

  // Angelic golden halo + sparkles (Mom in guest mode!)
  if ((opts.halo ?? 0) > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(opts.halo ?? 0);
    const hy = -422 + Math.sin(t * 3) * 4;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.ellipse(0, hy, 44, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.restore();
  }

  // Arms + Props
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  const armPose = opts.armPose ?? 'idle';

  const drawArm = (sx: number, sy: number, ex: number, ey: number, handCol = skin) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 22;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = shirt;
    ctx.lineWidth = 12;
    ctx.stroke();
    // Classic TipikBiz rounded mitten hand
    ctx.fillStyle = handCol;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(ex, ey, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  if (armPose === 'tray') {
    drawArm(-48, -220, -28, -162);
    drawArm(48, -220, 32, -162);
    drawTeaTray(ctx, 18, -172, t);
  } else if (armPose === 'hand_mouth') {
    // Classic shocked hand-over-mouth from screenshot #1!
    drawArm(-50, -220, -78, -165);
    drawArm(46, -222, 16, -284);
  } else if (armPose === 'wave') {
    const wy = Math.sin(t * 10) * 14;
    drawArm(-50, -220, -76, -164);
    drawArm(48, -222, 92, -286 + wy);
  } else if (armPose === 'point') {
    drawArm(-50, -220, -76, -166);
    drawArm(48, -222, 118, -225);
  } else if (armPose === 'slipper') {
    const swing = Math.sin(t * 11) * 14;
    drawArm(-50, -220, -84, -176);
    drawArm(48, -226, 94, -304 + swing);
    drawSlipper(ctx, 108, -338 + swing, -0.45 + Math.sin(t * 11) * 0.2, 0.92);
  } else if (armPose === 'defend') {
    drawArm(-46, -222, -88, -278);
    drawArm(46, -222, 88, -278);
  } else {
    drawArm(-52, -220, -76, -160);
    drawArm(52, -220, 76, -160);
  }

  ctx.restore();
}

function drawCoffeeTableWithSpill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  spilled: boolean,
  spillU: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;

  // Table legs
  ctx.fillStyle = '#754629';
  ctx.fillRect(-135, 16, 22, 82);
  ctx.strokeRect(-135, 16, 22, 82);
  ctx.fillRect(113, 16, 22, 82);
  ctx.strokeRect(113, 16, 22, 82);

  // Tabletop
  ctx.fillStyle = '#9D623C';
  ctx.beginPath();
  ctx.roundRect(-165, -18, 330, 38, 12);
  ctx.fill();
  ctx.stroke();

  if (!spilled) {
    // Upright tea glass on saucer
    ctx.fillStyle = '#E5E7EB';
    ctx.beginPath();
    ctx.ellipse(-45, -18, 22, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#C75812';
    ctx.beginPath();
    ctx.roundRect(-56, -54, 22, 34, 6);
    ctx.fill();
    ctx.stroke();
  } else {
    // Tipped glass + spreading amber tea puddle!
    const spread = lerp(18, 128, easeOutCubic(spillU));
    ctx.fillStyle = 'rgba(180, 74, 14, 0.85)';
    ctx.beginPath();
    ctx.ellipse(22, -10, spread, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    // Drips onto floor
    const dripY = ((t * 140) % 72);
    ctx.beginPath();
    ctx.arc(85, 8 + dripY, 6, 0, Math.PI * 2);
    ctx.fill();

    // Tipped glass on side
    ctx.save();
    ctx.translate(-38, -26);
    ctx.rotate(1.38);
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.roundRect(-11, -20, 22, 36, 6);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

export function renderTipikGuestFrame(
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

  // Subtle camera shake on door slam (Shot 5) & mom rage entrance (Shot 6)
  let shakeX = 0;
  let shakeY = 0;
  if (sid === 5 && u > 0.25 && u < 0.55) {
    const amp = (1 - (u - 0.25) / 0.3) * 14;
    shakeX = Math.sin(ct * 62) * amp;
    shakeY = Math.cos(ct * 54) * amp * 0.7;
  }
  ctx.translate(shakeX, shakeY);

  const isHallway = sid === 4 || sid === 5;
  const rageFlip = sid <= 4 ? 0 : sid === 5 ? clamp((u - 0.32) * 2.4) : 1;

  // 1) Detailed warm Turkish house backdrop (zero subtitles / zero top pills!)
  drawTipikRoomBackdrop(ctx, isHallway ? 'hallway' : 'living', rageFlip, ct);

  const floorSpotY = 1290;

  if (sid === 1) {
    // Shot 1: Misafir on sofa, Mom with glowing halo & tea tray, Son smiling innocently
    drawTipikChar(
      ctx,
      785,
      1155,
      'guest',
      { scale: 0.92, facing: -1, emo: 'happy' },
      ct
    );
    drawCoffeeTableWithSpill(ctx, 520, 1170, false, 0, ct);

    const momX = lerp(165, 360, easeOutCubic(u));
    drawTipikChar(
      ctx,
      momX,
      floorSpotY,
      'mom',
      {
        scale: 1.0,
        facing: 1,
        emo: 'angel',
        armPose: 'tray',
        walking: u < 0.7,
        halo: 1,
      },
      ct
    );
    drawTipikChar(
      ctx,
      205,
      floorSpotY + 25,
      'son',
      { scale: 0.9, facing: 1, emo: 'happy', talking: true },
      ct
    );
  } else if (sid === 2) {
    // Shot 2: Tea spills across table! Son panics hand-over-mouth
    drawTipikChar(
      ctx,
      795,
      1155,
      'guest',
      { scale: 0.92, facing: -1, emo: 'shocked' },
      ct
    );
    drawCoffeeTableWithSpill(ctx, 540, 1175, true, u, ct);
    drawTipikChar(
      ctx,
      275,
      floorSpotY,
      'son',
      {
        scale: 0.96,
        facing: 1,
        emo: 'panic',
        armPose: 'hand_mouth',
        sweat: true,
        talking: true,
      },
      ct
    );
  } else if (sid === 3) {
    // Shot 3: Angel Mom flashes angelic smile with sparkles (+ tiny hidden sweat drop)
    drawCoffeeTableWithSpill(ctx, 680, 1185, true, 1, ct);
    drawTipikChar(
      ctx,
      820,
      1155,
      'guest',
      { scale: 0.9, facing: -1, emo: 'polite' },
      ct
    );
    drawTipikChar(
      ctx,
      430,
      floorSpotY,
      'mom',
      {
        scale: 1.08,
        facing: 1,
        emo: 'angel',
        armPose: 'wave',
        halo: 1,
        sweat: true,
        talking: true,
      },
      ct
    );
    // Sparkle stars around angel Mom
    ctx.fillStyle = '#FACC15';
    [
      [250, 740],
      [605, 765],
      [275, 920],
    ].forEach(([sx, sy], idx) => {
      const sc = 0.7 + 0.4 * Math.sin(ct * 6 + idx);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sc, sc);
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(5, -5);
      ctx.lineTo(18, 0);
      ctx.lineTo(5, 5);
      ctx.lineTo(0, 18);
      ctx.lineTo(-5, 5);
      ctx.lineTo(-18, 0);
      ctx.lineTo(-5, -5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  } else if (sid === 4 || sid === 5) {
    // Shots 4-5: Front hallway door
    const doorOpenFrac =
      sid === 4 ? 1 : 1 - easeInOutCubic(clamp((u - 0.08) / 0.25));

    // Door frame
    const dx = 610;
    const dy = 385;
    const dw = 335;
    const dh = 810;

    // Exterior bright corridor visible while door open
    ctx.fillStyle = doorOpenFrac > 0.05 ? '#DFEAFA' : '#2D1E17';
    ctx.fillRect(dx, dy, dw, dh);

    if (doorOpenFrac > 0.05) {
      ctx.save();
      ctx.globalAlpha = clamp(doorOpenFrac);
      drawTipikChar(
        ctx,
        dx + 175 + (1 - doorOpenFrac) * 60,
        1185,
        'guest',
        {
          scale: 0.9,
          facing: -1,
          emo: 'polite',
          armPose: 'wave',
          talking: sid === 4,
        },
        ct
      );
      ctx.restore();
    }

    // Swinging wooden door leaf
    const leafW = lerp(dw, 52, doorOpenFrac);
    ctx.fillStyle = '#7A4627';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 6;
    ctx.fillRect(dx + dw - leafW, dy, leafW, dh);
    ctx.strokeRect(dx + dw - leafW, dy, leafW, dh);
    // Door knob
    ctx.fillStyle = '#F4B942';
    ctx.beginPath();
    ctx.arc(dx + dw - leafW + 16, dy + 420, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Door frame trim
    ctx.strokeStyle = '#4B2814';
    ctx.lineWidth = 14;
    ctx.strokeRect(dx, dy, dw, dh);

    if (sid === 4) {
      // Polite waving Mom & peeking Son
      drawTipikChar(
        ctx,
        365,
        floorSpotY,
        'mom',
        {
          scale: 1.02,
          facing: 1,
          emo: 'angel',
          armPose: 'wave',
          halo: 0.9,
        },
        ct
      );
      drawTipikChar(
        ctx,
        155,
        floorSpotY + 25,
        'son',
        { scale: 0.88, facing: 1, emo: 'deadpan' },
        ct
      );
    } else {
      // Shot 5: Door SLAMS -> Mom snaps around into rage mode!
      const flipped = u > 0.35;
      drawTipikChar(
        ctx,
        435,
        floorSpotY,
        'mom',
        {
          scale: 1.06,
          facing: flipped ? -1 : 1,
          emo: flipped ? 'angry' : 'deadpan',
          armPose: flipped ? 'slipper' : 'idle',
          halo: flipped ? 0 : 0.4,
        },
        ct
      );
      drawTipikChar(
        ctx,
        175,
        floorSpotY + 20,
        'son',
        { scale: 0.9, facing: 1, emo: flipped ? 'panic' : 'deadpan', sweat: flipped },
        ct
      );

      // Comic SLAM burst symbol at doorway
      if (u > 0.26 && u < 0.65) {
        const pop = easeOutBack(clamp((u - 0.26) / 0.16));
        ctx.save();
        ctx.translate(615, 760);
        ctx.scale(pop, pop);
        ctx.fillStyle = '#FACC15';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 5;
        ctx.beginPath();
        for (let i = 0; i < 12; i++) {
          const a = (i / 12) * Math.PI * 2;
          const r = i % 2 === 0 ? 58 : 26;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  } else if (sid === 6) {
    // Shot 6: Mom erupts in living room, points to tea spill & raises slipper!
    drawCoffeeTableWithSpill(ctx, 735, 1185, true, 1, ct);
    drawTipikChar(
      ctx,
      365,
      floorSpotY,
      'mom',
      {
        scale: 1.15,
        facing: 1,
        emo: 'angry',
        armPose: 'slipper',
        talking: true,
        lean: 0.06,
      },
      ct
    );
    drawTipikChar(
      ctx,
      820,
      floorSpotY + 20,
      'son',
      { scale: 0.92, facing: -1, emo: 'panic', armPose: 'defend', sweat: true },
      ct
    );
  } else if (sid === 7) {
    // Shot 7: Son begs defensively with sweating terrified eyes
    drawCoffeeTableWithSpill(ctx, 770, 1185, true, 1, ct);
    drawTipikChar(
      ctx,
      250,
      floorSpotY,
      'mom',
      { scale: 1.05, facing: 1, emo: 'angry', armPose: 'slipper', lean: 0.1 },
      ct
    );
    const hop = Math.sin(u * Math.PI) * 28;
    drawTipikChar(
      ctx,
      625,
      floorSpotY - hop,
      'son',
      {
        scale: 1.1,
        facing: -1,
        emo: 'panic',
        armPose: 'defend',
        sweat: true,
        talking: true,
        lean: -0.09,
      },
      ct
    );
  } else {
    // Shot 8: Comedic chase across living room!
    drawCoffeeTableWithSpill(ctx, 815, 1190, true, 1, ct);
    const chaseU = easeInOutCubic(u);
    const sonX = lerp(630, 160, chaseU);
    const momX = lerp(310, 440, chaseU);

    drawTipikChar(
      ctx,
      sonX,
      floorSpotY + 10,
      'son',
      {
        scale: 0.96,
        facing: -1,
        emo: 'panic',
        armPose: 'defend',
        walking: true,
        sweat: true,
        lean: -0.14,
      },
      ct
    );
    drawTipikChar(
      ctx,
      momX,
      floorSpotY,
      'mom',
      {
        scale: 1.08,
        facing: -1,
        emo: 'angry',
        armPose: 'slipper',
        walking: true,
        talking: true,
        lean: -0.12,
      },
      ct
    );

    // Flying spare slipper arc!
    const flyU = clamp((u - 0.25) / 0.65);
    if (flyU > 0.01 && flyU < 0.99) {
      const fx = lerp(momX - 60, sonX + 40, flyU);
      const fy = lerp(920, 990, flyU) - Math.sin(flyU * Math.PI) * 140;
      drawSlipper(ctx, fx, fy, flyU * 12, 0.95);
    }
  }

  ctx.restore();
}
