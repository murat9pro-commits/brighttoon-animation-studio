import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import { drawTipikChar } from './tipikGuestRenderer';
import type { PhraseCue } from './types';

const INK = '#2B1B14';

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

function drawKitchenBackdrop(
  ctx: CanvasRenderingContext2D,
  rageFlip: number,
  freezerOpen: number,
  t: number
) {
  // 1) Warm ochre-cream wall (identical TipikBiz palette!)
  const wallGrad = ctx.createLinearGradient(0, -150, 0, 1380);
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
  ctx.fillRect(-350, -350, REF_W + 700, 1730);

  // Wallpaper diamond rosettes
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

  // Left kitchen doorway frame (where Mom bursts in!)
  ctx.fillStyle = '#5B3722';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.fillRect(-20, 440, 215, 755);
  ctx.strokeRect(-20, 440, 215, 755);
  ctx.fillStyle = rageFlip > 0.35 ? '#431515' : '#273147';
  ctx.fillRect(-4, 464, 180, 731);
  ctx.strokeRect(-4, 464, 180, 731);

  // Upper wooden Turkish kitchen cabinets (center)
  ctx.fillStyle = '#C98A55';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(230, 290, 405, 255, 14);
  ctx.fill();
  ctx.stroke();

  // Two cabinet doors + spice jars shelf
  ctx.fillStyle = '#D89E68';
  ctx.beginPath();
  ctx.roundRect(248, 308, 176, 218, 10);
  ctx.roundRect(440, 308, 176, 218, 10);
  ctx.fill();
  ctx.stroke();

  // Knobs
  ctx.fillStyle = '#F7E7CE';
  ctx.beginPath();
  ctx.arc(406, 480, 7, 0, Math.PI * 2);
  ctx.arc(458, 480, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Decorative jars on top of upper cabinet
  [
    { x: 280, w: 38, h: 52, col: '#D9534F' },
    { x: 334, w: 34, h: 44, col: '#55967E' },
    { x: 384, w: 42, h: 58, col: '#E8A838' },
  ].forEach((jar) => {
    ctx.fillStyle = jar.col;
    ctx.beginPath();
    ctx.roundRect(jar.x, 290 - jar.h, jar.w, jar.h, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8F5636';
    ctx.fillRect(jar.x + 4, 290 - jar.h - 10, jar.w - 8, 12);
    ctx.strokeRect(jar.x + 4, 290 - jar.h - 10, jar.w - 8, 12);
  });

  // Checkered sage & cream backsplash tiles behind counter
  const tileX = 225;
  const tileY = 635;
  const tileW = 420;
  const tileH = 195;
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 6; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#F4ECD8' : '#73A694';
      ctx.fillRect(tileX + c * (tileW / 6), tileY + r * (tileH / 3), tileW / 6, tileH / 3);
      ctx.strokeStyle = 'rgba(43, 27, 20, 0.25)';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(tileX + c * (tileW / 6), tileY + r * (tileH / 3), tileW / 6, tileH / 3);
    }
  }

  // Kitchen Counter & Base Cabinets
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.fillStyle = '#B97848';
  ctx.fillRect(225, 830, 420, 365);
  ctx.strokeRect(225, 830, 420, 365);
  // Countertop slab
  ctx.fillStyle = '#F2E7D5';
  ctx.beginPath();
  ctx.roundRect(212, 816, 444, 34, 8);
  ctx.fill();
  ctx.stroke();

  // Turkish double teapot (çaydanlık) sitting on counter!
  ctx.save();
  ctx.translate(325, 816);
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(-28, -48, 56, 48, 16);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(-20, -82, 40, 36, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#D93B3B';
  ctx.beginPath();
  ctx.arc(0, -88, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Double-door Silver Refrigerator on the right (x = 675..1015, y = 395..1195)
  const fx = 685;
  const fy = 395;
  const fw = 325;
  const fh = 800;

  // Little orange TipikBiz cat sitting on top of the fridge!
  const catWag = Math.sin(t * 2.8) * 9;
  ctx.save();
  ctx.translate(fx + 225, fy);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillStyle = '#E69F45';
  ctx.beginPath();
  ctx.moveTo(16, -8);
  ctx.quadraticCurveTo(44, -22 + catWag, 38, -56 + catWag * 0.5);
  ctx.lineWidth = 10;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#E69F45';
  ctx.stroke();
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
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-6, -62, 2.8, 0, Math.PI * 2);
  ctx.arc(6, -62, 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Fridge body
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(fx, fy, fw, fh, 22);
  ctx.fill();
  ctx.stroke();

  // Lower fridge door
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(fx + 10, fy + 280, fw - 20, fh - 292, 14);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#94A3B8';
  ctx.fillRect(fx + 28, fy + 335, 14, 115);
  ctx.strokeRect(fx + 28, fy + 335, 14, 115);

  // Top Freezer Compartment (opens leftward when freezerOpen > 0!)
  const fzH = 262;
  if (freezerOpen > 0.04) {
    // Icy glowing blue freezer interior!
    const ice = ctx.createLinearGradient(fx + 14, fy + 14, fx + fw - 14, fy + fzH);
    ice.addColorStop(0, '#BAE6FD');
    ice.addColorStop(1, '#7DD3FC');
    ctx.fillStyle = ice;
    ctx.fillRect(fx + 14, fy + 14, fw - 28, fzH - 22);
    ctx.strokeRect(fx + 14, fy + 14, fw - 28, fzH - 22);

    // Shelf line inside freezer
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(fx + 16, fy + 145);
    ctx.lineTo(fx + fw - 16, fy + 145);
    ctx.stroke();

    // Swinging freezer door open to the right
    const doorSwing = lerp(fw - 20, 48, clamp(freezerOpen));
    ctx.fillStyle = '#CBD5E1';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.roundRect(fx + fw - doorSwing, fy + 10, doorSwing + 42 * clamp(freezerOpen), fzH, 12);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.fillStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.roundRect(fx + 10, fy + 12, fw - 20, fzH, 14);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#94A3B8';
    ctx.fillRect(fx + 28, fy + 85, 14, 95);
    ctx.strokeRect(fx + 28, fy + 85, 14, 95);
  }

  // 2) Honey-oak plank floor
  const floorY = 1195;
  ctx.fillStyle = rageFlip > 0.35 ? '#9B6B40' : '#BE8852';
  ctx.fillRect(-350, floorY, REF_W + 700, 750);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-350, floorY);
  ctx.lineTo(REF_W + 350, floorY);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(72, 42, 20, 0.35)';
  ctx.lineWidth = 3.5;
  for (let i = 1; i <= 4; i++) {
    const py = floorY + i * 74;
    ctx.beginPath();
    ctx.moveTo(-350, py);
    ctx.lineTo(REF_W + 350, py);
    ctx.stroke();
  }

  // 3) Turkish patterned blue kilim / rug edge at bottom (clean y = 1485..1920!)
  const rugY = 1485;
  ctx.fillStyle = '#3C5B94';
  ctx.fillRect(-350, rugY, REF_W + 700, 500);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-350, rugY);
  ctx.lineTo(REF_W + 350, rugY);
  ctx.stroke();

  const diamondW = 90;
  for (let i = -3; i <= 15; i++) {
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

  // Fiery rage aura & comic speedlines when Mom enters!
  if (rageFlip > 0.05) {
    const rGrad = ctx.createRadialGradient(540, 960, 120, 540, 960, 980);
    rGrad.addColorStop(0, `rgba(220, 38, 38, ${0.22 * clamp(rageFlip)})`);
    rGrad.addColorStop(1, `rgba(60, 12, 12, ${0.42 * clamp(rageFlip)})`);
    ctx.fillStyle = rGrad;
    ctx.fillRect(-350, -350, REF_W + 700, REF_H + 700);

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

function drawIceCreamTub(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  lidLift: number, // 0 = sealed, 1 = popped wide open showing sarma + salça!
  sparkle: number,
  t: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Heavenly golden sparkle aura before lid opens!
  if (sparkle > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(sparkle);
    const glow = ctx.createRadialGradient(0, -10, 10, 0, -10, 125);
    glow.addColorStop(0, 'rgba(250, 204, 21, 0.72)');
    glow.addColorStop(1, 'rgba(250, 204, 21, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, -10, 125, 0, Math.PI * 2);
    ctx.fill();

    // Orbiting stars
    ctx.fillStyle = '#FACC15';
    for (let i = 0; i < 4; i++) {
      const ang = t * 2.5 + i * 1.57;
      const sx = Math.cos(ang) * 95;
      const sy = -18 + Math.sin(ang) * 48;
      ctx.beginPath();
      ctx.arc(sx, sy, 6, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;

  // Tub bucket body (pastel pink + sunny yellow + sky blue stripe!)
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.moveTo(-62, -26);
  ctx.lineTo(62, -26);
  ctx.lineTo(50, 46);
  ctx.lineTo(-50, 46);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Cheerful diagonal yellow wave band
  ctx.fillStyle = '#FDE047';
  ctx.beginPath();
  ctx.moveTo(-58, 0);
  ctx.quadraticCurveTo(0, -18, 56, 6);
  ctx.lineTo(53, 24);
  ctx.quadraticCurveTo(0, 2, -55, 22);
  ctx.closePath();
  ctx.fill();

  // Cute tiny cone icon on tub front
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(0, -4, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#EAB308';
  ctx.beginPath();
  ctx.moveTo(-8, 2);
  ctx.lineTo(8, 2);
  ctx.lineTo(0, 20);
  ctx.closePath();
  ctx.fill();

  // Inside rim (visible when lid opens -> green YAPRAK SARMA + red SALÇA!!)
  if (lidLift > 0.08) {
    ctx.fillStyle = '#3F271E';
    ctx.beginPath();
    ctx.ellipse(0, -26, 60, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Red tomato paste (salça) mound in center
    ctx.fillStyle = '#B91C1C';
    ctx.beginPath();
    ctx.ellipse(0, -28, 24, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Rolled green stuffed vine leaves (yaprak sarma!) around rim
    const sarmaAngles = [-2.5, -1.8, -1.0, -0.2, 0.5, 1.3, 2.2];
    sarmaAngles.forEach((a, idx) => {
      const sx = Math.cos(a) * 34;
      const sy = -28 + Math.sin(a) * 8;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(a * 0.4 + (idx % 2) * 0.25);
      ctx.fillStyle = idx % 2 === 0 ? '#4D7C0F' : '#65A30D';
      ctx.beginPath();
      ctx.roundRect(-14, -6, 28, 12, 5);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  // Lid (pops upward & tilts back when lidLift rises!)
  ctx.save();
  ctx.translate(-56 * lidLift * 0.45, -28 - lidLift * 62);
  ctx.rotate(-lidLift * 0.58);
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.ellipse(0, 0, 66, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F472B6';
  ctx.beginPath();
  ctx.ellipse(0, -2, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

function drawFlyingSlipper(ctx: CanvasRenderingContext2D, x: number, y: number, angle: number, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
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

export function renderTipikIceCreamFrame(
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

  // Camera zoom / pan + comedy shake on Mom busting in!
  let camScale = 1.0;
  let camFocusX = 540;
  let camFocusY = 960;
  if (sid === 2) {
    camScale = lerp(1.0, 1.24, easeInOutCubic(u));
    camFocusX = lerp(540, 740, easeInOutCubic(u));
    camFocusY = lerp(960, 720, easeInOutCubic(u));
  } else if (sid === 3) {
    camScale = 1.28;
    camFocusX = 560;
    camFocusY = 890;
  } else if (sid === 4) {
    // Tight close-up straight onto the ice cream tub lid reveal!
    camScale = lerp(1.38, 2.05, easeOutCubic(clamp(u / 0.65)));
    camFocusX = 540;
    camFocusY = 945;
  } else if (sid === 5) {
    camScale = 1.22;
    camFocusX = 540;
    camFocusY = 940;
  }

  let shakeX = 0;
  let shakeY = 0;
  if (sid === 6 && u < 0.35) {
    const amp = (1 - u / 0.35) * 16;
    shakeX = Math.sin(ct * 64) * amp;
    shakeY = Math.cos(ct * 56) * amp * 0.7;
  }

  ctx.save();
  ctx.translate(REF_W / 2 + shakeX, REF_H / 2 + shakeY);
  ctx.scale(camScale, camScale);
  ctx.translate(-camFocusX, -camFocusY);

  const freezerOpen =
    sid === 1
      ? clamp((u - 0.66) / 0.28)
      : sid >= 2 && sid <= 6
        ? 1
        : sid === 7
          ? 1 - easeInOutCubic(clamp((u - 0.55) / 0.35))
          : 0;
  const rageFlip = sid <= 5 ? 0 : sid === 6 ? clamp(u * 2.4) : 1;

  // 1) Cozy Turkish Kitchen Backdrop (100% matching TipikBiz warm aesthetic!)
  drawKitchenBackdrop(ctx, rageFlip, freezerOpen, ct);

  const floorSpotY = 1290;

  if (sid === 1) {
    // Shot 1: Boy tiptoes from kitchen doorway toward silver fridge
    const sonX = lerp(225, 625, easeInOutCubic(clamp(u / 0.72)));
    const sonTalk = (u > 0.2 && u < 0.46) || (u > 0.64 && u < 0.96);
    drawTipikChar(
      ctx,
      sonX,
      floorSpotY,
      'son',
      {
        scale: 0.96,
        facing: 1,
        emo: 'happy',
        walking: u < 0.68,
        armPose: u > 0.64 ? 'point' : 'idle',
        talking: sonTalk,
      },
      ct
    );
  } else if (sid === 2) {
    // Shot 2: Freezer swings open -> glowing Ice Cream Tub in freezer shelf!
    drawIceCreamTub(ctx, 825, 515, 0.85, 0, clamp((u - 0.05) / 0.25), ct);
    drawTipikChar(
      ctx,
      540,
      floorSpotY,
      'son',
      {
        scale: 1.0,
        facing: 1,
        emo: 'happy',
        armPose: 'wave',
        talking: u > 0.04 && u < 0.95,
      },
      ct
    );
  } else if (sid === 3) {
    // Shot 3: Boy holds tub excitedly on counter ("Şölen var bu gece!")
    drawTipikChar(
      ctx,
      465,
      floorSpotY,
      'son',
      {
        scale: 1.05,
        facing: 1,
        emo: 'happy',
        armPose: 'tray',
        talking: u > 0.05 && u < 0.91,
      },
      ct
    );
    drawIceCreamTub(ctx, 565, 955, 1.12, 0, 1, ct);
  } else if (sid === 4) {
    // Shot 4: Close-up! Boy lifts lid on "kaşık—" -> silent 1.2s SARMA & SALÇA SHOCK REVEAL!
    const lidLift = easeOutBack(clamp((u - 0.28) / 0.24));
    const shock = u > 0.48;
    drawTipikChar(
      ctx,
      540,
      floorSpotY - 25,
      'son',
      {
        scale: 1.08,
        facing: 1,
        emo: shock ? 'shocked' : 'happy',
        armPose: shock ? 'hand_mouth' : 'idle',
        sweat: shock,
        talking: u > 0.09 && u < 0.48,
      },
      ct
    );
    drawIceCreamTub(ctx, 540, 975, 1.45, lidLift, shock ? 0 : 0.7, ct);
  } else if (sid === 5) {
    // Shot 5: Deadpan betrayal ("Öff ya...") -> frustrated ("Yine yaprak sarma mı dondurdun, anne?")
    const sonTalk5 = (u > 0.02 && u < 0.27) || (u > 0.35 && u < 0.96);
    drawTipikChar(
      ctx,
      540,
      floorSpotY,
      'son',
      {
        scale: 1.06,
        facing: -1,
        emo: u > 0.34 ? 'panic' : 'deadpan',
        armPose: 'defend',
        sweat: true,
        talking: sonTalk5,
      },
      ct
    );
    drawIceCreamTub(ctx, 435, 985, 1.15, 1, 0, ct);
  } else if (sid === 6) {
    // Shot 6: Mom bursts through doorway with red slipper!
    const momX = lerp(95, 345, easeOutCubic(clamp(u / 0.4)));
    drawTipikChar(
      ctx,
      momX,
      floorSpotY,
      'mom',
      {
        scale: 1.14,
        facing: 1,
        emo: 'angry',
        armPose: 'slipper',
        walking: u < 0.4,
        talking: u > 0.04 && u < 0.92,
        lean: 0.08,
      },
      ct
    );
    drawTipikChar(
      ctx,
      785,
      floorSpotY + 15,
      'son',
      {
        scale: 0.94,
        facing: -1,
        emo: 'panic',
        armPose: 'defend',
        sweat: true,
      },
      ct
    );
    drawIceCreamTub(ctx, 645, 995, 0.92, 0.85, 0, ct);
  } else if (sid === 7) {
    // Shot 7: Boy hastily slaps lid down and shoves tub back in freezer!
    const shut = 1 - easeInOutCubic(clamp(u / 0.42));
    const tubX = lerp(635, 825, easeInOutCubic(clamp((u - 0.28) / 0.52)));
    const tubY = lerp(975, 520, easeInOutCubic(clamp((u - 0.28) / 0.52)));
    drawIceCreamTub(ctx, tubX, tubY, 0.9, shut, 0, ct);

    drawTipikChar(
      ctx,
      275,
      floorSpotY,
      'mom',
      {
        scale: 1.08,
        facing: 1,
        emo: 'angry',
        armPose: 'slipper',
        lean: 0.1,
      },
      ct
    );
    drawTipikChar(
      ctx,
      645,
      floorSpotY + 10,
      'son',
      {
        scale: 0.98,
        facing: -1,
        emo: 'panic',
        armPose: 'defend',
        sweat: true,
        talking: u > 0.08 && u < 0.92,
      },
      ct
    );
  } else {
    // Shot 8: "Sus!" -> beat -> "O saklama kabı kaybolursa eve gelme!" + flying slipper!
    const chaseU = easeInOutCubic(clamp(u / 0.9));
    const sonX = lerp(660, 120, chaseU);
    const momX = lerp(310, 440, chaseU);
    const momTalk8 = (u > 0.04 && u < 0.16) || (u > 0.22 && u < 0.89);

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
        walking: u < 0.92,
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
        walking: u < 0.92,
        talking: momTalk8,
        lean: -0.12,
      },
      ct
    );

    const flyU = clamp((u - 0.25) / 0.62);
    if (flyU > 0.01 && flyU < 0.99) {
      const fx = lerp(momX - 60, sonX + 40, flyU);
      const fy = lerp(920, 990, flyU) - Math.sin(flyU * Math.PI) * 145;
      drawFlyingSlipper(ctx, fx, fy, flyU * 12, 0.95);
    }
  }

  ctx.restore();
  ctx.restore();
}
