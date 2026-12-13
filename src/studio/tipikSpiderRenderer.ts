import { REF_H, REF_W } from './canvasRenderer';
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp } from './charAndProps';
import { drawTipikSlimChar } from './tipikSlimCharRenderer';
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

function drawSpiderLivingRoom(
  ctx: CanvasRenderingContext2D,
  rageFlip: number,
  windowOpen: number,
  tvMode: 'alert' | 'escaped' | 'idle',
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

  // Subtle wallpaper diamond motifs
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

  // Left picture frame
  ctx.fillStyle = '#8F5636';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(105, 195, 185, 140, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F7EFD8';
  ctx.fillRect(122, 212, 151, 106);
  ctx.strokeRect(122, 212, 151, 106);
  ctx.fillStyle = '#55967E';
  ctx.beginPath();
  ctx.arc(197, 278, 30, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#E8A838';
  ctx.beginPath();
  ctx.arc(232, 238, 14, 0, Math.PI * 2);
  ctx.fill();

  // Bookshelf stack on far left
  ctx.fillStyle = '#754629';
  ctx.fillRect(0, 560, 195, 32);
  ctx.strokeRect(0, 560, 195, 32);
  ['#3B82A6', '#D97736', '#B93E4A', '#3B8273'].forEach((col, i) => {
    const by = 510 - i * 46;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.roundRect(-12, by, 178 - i * 8, 48, 13);
    ctx.fill();
    ctx.stroke();
  });

  // Night city window with orange curtains & cute orange window cat
  const wx = 435;
  const wy = 165;
  const ww = 410;
  const wh = 435;
  ctx.fillStyle = '#18243E';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 6;
  ctx.fillRect(wx, wy, ww, wh);
  ctx.strokeRect(wx, wy, ww, wh);

  // City skyline silhouette inside night window
  ctx.fillStyle = '#253659';
  [
    [wx + 24, wy + 185, 72, 245],
    [wx + 110, wy + 125, 84, 305],
    [wx + 210, wy + 165, 76, 265],
    [wx + 300, wy + 140, 86, 290],
  ].forEach(([bx, by, bw, bh]) => {
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = '#F5B041';
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.fillRect(bx + 14 + c * 28, by + 22 + r * 36, 16, 20);
      }
    }
    ctx.fillStyle = '#253659';
  });

  // Crescent moon
  ctx.fillStyle = '#F8EBBE';
  ctx.beginPath();
  ctx.arc(wx + 95, wy + 78, 28, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#18243E';
  ctx.beginPath();
  ctx.arc(wx + 109, wy + 72, 24, 0, Math.PI * 2);
  ctx.fill();

  // Window mullions / swinging right sash when open
  ctx.strokeStyle = '#754629';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(wx + ww / 2, wy);
  ctx.lineTo(wx + ww / 2, wy + wh);
  ctx.moveTo(wx, wy + wh / 2);
  ctx.lineTo(wx + ww, wy + wh / 2);
  ctx.stroke();

  if (windowOpen > 0.05) {
    const swingW = lerp(ww / 2, 58, clamp(windowOpen));
    ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
    ctx.strokeStyle = '#754629';
    ctx.lineWidth = 8;
    ctx.fillRect(wx + ww - swingW, wy + 8, swingW + 32 * clamp(windowOpen), wh - 16);
    ctx.strokeRect(wx + ww - swingW, wy + 8, swingW + 32 * clamp(windowOpen), wh - 16);
  }

  // Orange curtains framing window
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.fillStyle = '#DF7E3E';
  ctx.beginPath();
  ctx.roundRect(wx - 48, wy - 14, 72, wh + 32, 24);
  ctx.roundRect(wx + ww - 24, wy - 14, 72, wh + 32, 24);
  ctx.fill();
  ctx.stroke();

  // Little orange window cat
  const catWag = Math.sin(t * 2.8) * 8;
  ctx.save();
  ctx.translate(wx + 310, wy + wh - 6);
  ctx.fillStyle = '#E69F45';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -8);
  ctx.quadraticCurveTo(40, -22 + catWag, 34, -52 + catWag * 0.5);
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.lineWidth = 5.5;
  ctx.strokeStyle = '#E69F45';
  ctx.stroke();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, -22, 20, 25, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -54, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-14, -64);
  ctx.lineTo(-16, -80);
  ctx.lineTo(-4, -69);
  ctx.moveTo(14, -64);
  ctx.lineTo(16, -80);
  ctx.lineTo(4, -69);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(-5, -56, 2.5, 0, Math.PI * 2);
  ctx.arc(5, -56, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Cozy teal sofa across midground
  const sofaY = 945;
  ctx.fillStyle = '#2B7F74';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.roundRect(140, sofaY - 120, 815, 205, 32);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#36998C';
  ctx.beginPath();
  ctx.roundRect(185, sofaY - 18, 240, 102, 18);
  ctx.roundRect(428, sofaY - 18, 240, 102, 18);
  ctx.roundRect(671, sofaY - 18, 240, 102, 18);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#236960';
  ctx.beginPath();
  ctx.roundRect(124, sofaY - 60, 68, 166, 24);
  ctx.roundRect(904, sofaY - 60, 68, 166, 24);
  ctx.fill();
  ctx.stroke();

  // Honey-oak floor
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

  // TV on wooden stand (left side, visible & reactive for Shots 1, 5, 6, 7!)
  const tvX = 185;
  const tvY = 985;
  // Stand cabinet
  ctx.fillStyle = '#8F5636';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(tvX - 125, tvY + 115, 250, 105, 12);
  ctx.fill();
  ctx.stroke();
  // TV bezel
  ctx.fillStyle = '#1E293B';
  ctx.beginPath();
  ctx.roundRect(tvX - 135, tvY - 58, 270, 175, 16);
  ctx.fill();
  ctx.stroke();
  // TV screen
  const flash = Math.sin(t * 10) > 0;
  ctx.fillStyle = tvMode === 'alert' ? (flash ? '#1E3A8A' : '#172554') : '#0F172A';
  ctx.fillRect(tvX - 118, tvY - 42, 236, 138);
  ctx.strokeRect(tvX - 118, tvY - 42, 236, 138);

  if (tvMode === 'alert') {
    // Bank icon + flashing red siren
    ctx.fillStyle = flash ? '#EF4444' : '#B91C1C';
    ctx.beginPath();
    ctx.arc(tvX - 65, tvY + 10, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#E2E8F0';
    ctx.fillRect(tvX - 12, tvY - 6, 86, 62);
    ctx.fillStyle = '#FACC15';
    ctx.font = '900 22px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('$', tvX + 31, tvY + 34);
    // Red ticker bar
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(tvX - 118, tvY + 64, 236, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('SON DAKİKA', tvX, tvY + 86);
  } else if (tvMode === 'escaped') {
    // Burglar with money sack dashing out right!
    const runX = tvX - 40 + ((t * 140) % 140);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(runX - 18, tvY + 26, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(runX + 10, tvY + 12, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(runX + 4, tvY + 24, 12, 28);
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(tvX - 118, tvY + 64, 236, 32);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KAÇTILAR!', tvX, tvY + 86);
  } else {
    // Calm match green pitch glow
    ctx.fillStyle = '#15803D';
    ctx.fillRect(tvX - 112, tvY - 36, 224, 126);
    ctx.strokeStyle = 'rgba(255,255,255,0.45)';
    ctx.lineWidth = 3;
    ctx.strokeRect(tvX - 96, tvY - 22, 192, 98);
    ctx.beginPath();
    ctx.arc(tvX, tvY + 27, 22, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Bottom Turkish kilim rug (y = 1485..1920, completely clean for CapCut subtitles!)
  const rugY = 1485;
  ctx.fillStyle = '#3C5B94';
  ctx.fillRect(-350, rugY, REF_W + 700, 500);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-350, rugY);
  ctx.lineTo(REF_W + 350, rugY);
  ctx.stroke();
  for (let i = -3; i <= 15; i++) {
    const cx = i * 90;
    ctx.fillStyle = i % 2 === 0 ? '#D14545' : '#E7AD3B';
    ctx.beginPath();
    ctx.moveTo(cx, rugY + 14);
    ctx.lineTo(cx + 32, rugY + 48);
    ctx.lineTo(cx, rugY + 82);
    ctx.lineTo(cx - 32, rugY + 48);
    ctx.closePath();
    ctx.fill();
  }

  // Fiery rage vignette & comic speedlines when Mom enters!
  if (rageFlip > 0.05) {
    const rGrad = ctx.createRadialGradient(540, 960, 120, 540, 960, 980);
    rGrad.addColorStop(0, `rgba(220, 38, 38, ${0.2 * clamp(rageFlip)})`);
    rGrad.addColorStop(1, `rgba(60, 12, 12, ${0.38 * clamp(rageFlip)})`);
    ctx.fillStyle = rGrad;
    ctx.fillRect(-350, -350, REF_W + 700, REF_H + 700);
    ctx.save();
    ctx.globalAlpha = 0.22 * clamp(rageFlip);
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

function drawThermalIclikProp(ctx: CanvasRenderingContext2D, x: number, y: number, sway: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.fillStyle = '#F8FAFC';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-28, 0);
  ctx.lineTo(28, 0);
  ctx.lineTo(32, 92);
  ctx.lineTo(10, 92);
  ctx.lineTo(0, 34);
  ctx.lineTo(-10, 92);
  ctx.lineTo(-32, 92);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Ribbed waistband lines
  ctx.strokeStyle = '#94A3B8';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-25, 10);
  ctx.lineTo(25, 10);
  ctx.stroke();
  ctx.restore();
}

function drawBreadBagProp(ctx: CanvasRenderingContext2D, x: number, y: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  // Crusty loaves peeking out
  ctx.fillStyle = '#D97706';
  ctx.beginPath();
  ctx.ellipse(-12, -46, 16, 30, -0.15, 0, Math.PI * 2);
  ctx.ellipse(12, -48, 16, 32, 0.14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Cloth/kraft bread bag body
  ctx.fillStyle = '#E7C89A';
  ctx.beginPath();
  ctx.roundRect(-34, -36, 68, 76, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function renderTipikSpiderFrame(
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

  // Camera choreography
  let camScale = 1.0;
  let camFocusX = 540;
  let camFocusY = 960;
  if (sid === 1) {
    camScale = lerp(1.0, 1.18, easeInOutCubic(u));
    camFocusX = lerp(540, 380, easeInOutCubic(u));
    camFocusY = lerp(960, 990, easeInOutCubic(u));
  } else if (sid === 2) {
    camScale = lerp(1.06, 1.24, easeOutCubic(u));
    camFocusX = lerp(540, 620, easeOutCubic(u));
    camFocusY = lerp(940, 820, easeOutCubic(u));
  } else if (sid === 5) {
    camScale = lerp(1.05, 1.22, easeInOutCubic(clamp(u / 0.5)));
    camFocusX = 680;
    camFocusY = 940;
  } else if (sid === 7) {
    // Tight push straight to TV robber escape!
    camScale = lerp(1.22, 1.82, easeOutCubic(clamp(u / 0.55)));
    camFocusX = 240;
    camFocusY = 1005;
  }

  let shakeX = 0;
  let shakeY = 0;
  if (sid === 3 && u < 0.28) {
    const amp = (1 - u / 0.28) * 15;
    shakeX = Math.sin(ct * 64) * amp;
    shakeY = Math.cos(ct * 56) * amp * 0.7;
  }

  ctx.save();
  ctx.translate(REF_W / 2 + shakeX, REF_H / 2 + shakeY);
  ctx.scale(camScale, camScale);
  ctx.translate(-camFocusX, -camFocusY);

  const windowOpen = sid === 2 ? easeOutBack(clamp(u / 0.45)) : sid === 3 ? 1 - clamp(u / 0.4) : 0;
  const rageFlip = sid === 3 ? clamp(u * 2.5) : sid === 8 ? 0.65 : 0;
  const tvMode = sid <= 3 ? 'alert' : sid === 7 ? 'escaped' : 'idle';

  drawSpiderLivingRoom(ctx, rageFlip, windowOpen, tvMode, ct);

  const floorSpotY = 1295;

  if (sid === 1) {
    // Shot 1: TV Spikeri announces bank robbery -> Spider-Boy watches TV silently (mouth CLOSED!)
    drawTipikSlimChar(
      ctx,
      625,
      floorSpotY,
      'spider_son',
      {
        scale: 1.04,
        facing: -1,
        emo: 'shocked',
        armPose: 'idle',
        talking: false,
      },
      ct
    );
  } else if (sid === 2) {
    // Shot 2: "İşte benim anım! Camdan atlıyorum—" -> Spider-Boy leaps excitedly by open window!
    const jumpY = floorSpotY - Math.sin(clamp((u - 0.35) / 0.55) * Math.PI) * 58;
    drawTipikSlimChar(
      ctx,
      lerp(560, 685, easeOutCubic(u)),
      jumpY,
      'spider_son',
      {
        scale: 1.05,
        facing: 1,
        emo: 'happy',
        armPose: 'wave',
        talking: u > 0.08 && u < 0.88,
      },
      ct
    );
  } else if (sid === 3) {
    // Shot 3: Mom bursts in with white thermal iclik & red slipper! ONLY Mom talks!
    const momX = lerp(110, 355, easeOutCubic(clamp(u / 0.25)));
    drawTipikSlimChar(
      ctx,
      momX,
      floorSpotY,
      'mom',
      {
        scale: 1.12,
        facing: 1,
        emo: 'angry',
        armPose: 'slipper',
        walking: u < 0.25,
        talking: u > 0.07 && u < 0.9,
        lean: 0.06,
      },
      ct
    );
    // Floating white thermal long-johns (içlik) held out toward him
    drawThermalIclikProp(ctx, momX + 95, floorSpotY - 225, Math.sin(ct * 8) * 0.14);

    drawTipikSlimChar(
      ctx,
      745,
      floorSpotY + 10,
      'spider_son',
      {
        scale: 1.0,
        facing: -1,
        emo: 'shocked',
        armPose: 'hand_mouth',
        sweat: true,
        talking: false,
      },
      ct
    );
  } else if (sid === 4) {
    // Shot 4: Spider-Boy runs up to Dad on sofa -> ONLY Spider-Boy talks!
    drawTipikSlimChar(
      ctx,
      735,
      1155,
      'dad',
      {
        scale: 1.05,
        facing: -1,
        emo: 'deadpan',
        armPose: 'tea_remote',
        talking: false,
      },
      ct
    );
    const runX = lerp(220, 445, easeOutCubic(clamp(u / 0.35)));
    drawTipikSlimChar(
      ctx,
      runX,
      floorSpotY,
      'spider_son',
      {
        scale: 1.02,
        facing: 1,
        emo: 'panic',
        armPose: 'defend',
        walking: u < 0.35,
        sweat: true,
        talking: u > 0.18 && u < 0.9,
      },
      ct
    );
  } else if (sid === 5) {
    // Shot 5: Dad lectures about web fluid cost & SSK -> ONLY Dad talks!
    drawTipikSlimChar(
      ctx,
      735,
      1155,
      'dad',
      {
        scale: 1.08,
        facing: -1,
        emo: 'deadpan',
        armPose: 'point',
        talking: u > 0.06 && u < 0.94,
      },
      ct
    );

    // Floating comic cost / SSK bubbles beside Dad when he says "litresi kaç para, SSK'n mı var"
    if (u > 0.25) {
      const pop = easeOutBack(clamp((u - 0.25) / 0.2));
      ctx.save();
      ctx.translate(615, 765 - Math.sin(ct * 3) * 8);
      ctx.scale(pop, pop);
      ctx.fillStyle = '#FEF08A';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(-72, -32, 144, 62, 18);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#B91C1C';
      ctx.font = '900 30px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('₺?  SSK?', 0, 10);
      ctx.restore();
    }

    drawTipikSlimChar(
      ctx,
      430,
      floorSpotY,
      'spider_son',
      {
        scale: 1.0,
        facing: 1,
        emo: 'deadpan',
        armPose: 'idle',
        sweat: true,
        talking: false,
      },
      ct
    );
  } else if (sid === 6) {
    // Shot 6: Spider-Boy slumps in despair -> ONLY Spider-Boy talks!
    drawTipikSlimChar(
      ctx,
      735,
      1155,
      'dad',
      {
        scale: 1.05,
        facing: -1,
        emo: 'deadpan',
        armPose: 'tea_remote',
        talking: false,
      },
      ct
    );
    drawTipikSlimChar(
      ctx,
      445,
      floorSpotY + 12,
      'spider_son',
      {
        scale: 1.02,
        facing: 1,
        emo: 'panic',
        armPose: 'hand_mouth',
        sweat: true,
        talking: u > 0.14 && u < 0.92,
      },
      ct
    );
  } else if (sid === 7) {
    // Shot 7: TV Spikeri announces robbers escaped -> BOTH characters silent!
    drawTipikSlimChar(
      ctx,
      590,
      floorSpotY + 10,
      'spider_son',
      {
        scale: 1.02,
        facing: -1,
        emo: 'shocked',
        armPose: 'defend',
        sweat: true,
        talking: false,
      },
      ct
    );
  } else {
    // Shot 8: Mom enters with bread bag ("Hadi bakalım, şimdi fırına; iki sıcak ekmek al!") -> ONLY Mom talks!
    const momX = lerp(240, 395, easeOutCubic(clamp(u / 0.25)));
    const momTalk =
      (u > 0.08 && u < 0.24) || (u > 0.3 && u < 0.54) || (u > 0.6 && u < 0.9);
    drawTipikSlimChar(
      ctx,
      momX,
      floorSpotY,
      'mom',
      {
        scale: 1.08,
        facing: 1,
        emo: 'angry',
        armPose: 'slipper',
        walking: u < 0.25,
        talking: momTalk,
      },
      ct
    );

    drawTipikSlimChar(
      ctx,
      715,
      floorSpotY + 10,
      'spider_son',
      {
        scale: 1.02,
        facing: -1,
        emo: 'deadpan',
        armPose: 'idle',
        talking: false,
      },
      ct
    );

    // Kraft bread bag handed right into Spider-Boy's hands
    const bagX = lerp(momX + 95, 650, easeOutCubic(clamp((u - 0.18) / 0.32)));
    const bagY = floorSpotY - 148;
    drawBreadBagProp(ctx, bagX, bagY);
  }

  ctx.restore();
  ctx.restore();
}

export function renderTipikSpiderCoverDataUrl(
  phrases: PhraseCue[],
  duration: number
): string {
  if (typeof document === 'undefined') return '';
  const c = document.createElement('canvas');
  c.width = REF_W;
  c.height = REF_H;
  const ctx = c.getContext('2d');
  if (!ctx) return '';

  // Render Shot 3 pose (Mom with white iclik & slipper + sweating Spider-Boy + TV alert)
  const shot3 = phrases.find((p) => p.shotId === 3);
  const tCover = shot3 ? shot3.start + (shot3.end - shot3.start) * 0.34 : 6.55;
  renderTipikSpiderFrame(ctx, REF_W, REF_H, tCover, phrases, duration);

  // Subtle top dark gradient behind cover headline
  const topGrad = ctx.createLinearGradient(0, 0, 0, 560);
  topGrad.addColorStop(0, 'rgba(14, 10, 12, 0.88)');
  topGrad.addColorStop(0.62, 'rgba(14, 10, 12, 0.56)');
  topGrad.addColorStop(1, 'rgba(14, 10, 12, 0)');
  ctx.fillStyle = topGrad;
  ctx.fillRect(0, 0, REF_W, 560);

  // Bold 9:16 cover headlines
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';

  ctx.font = '900 104px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.lineWidth = 22;
  ctx.strokeStyle = '#18100C';
  ctx.strokeText('ÖRÜMCEK ADAM', REF_W / 2, 165);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('ÖRÜMCEK ADAM', REF_W / 2, 165);

  ctx.font = '900 108px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.lineWidth = 22;
  ctx.strokeText('TÜRK OLSAYDI!', REF_W / 2, 282);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('TÜRK OLSAYDI!', REF_W / 2, 282);

  // Red badge "BABANA SOR!"
  ctx.fillStyle = '#DC2626';
  ctx.strokeStyle = '#18100C';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.roundRect(REF_W / 2 - 235, 355, 470, 78, 18);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 50px "Trebuchet MS", "Arial Black", sans-serif';
  ctx.lineWidth = 10;
  ctx.strokeText('BABANA SOR! 🩴', REF_W / 2, 396);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('BABANA SOR! 🩴', REF_W / 2, 396);
  ctx.restore();

  return c.toDataURL('image/jpeg', 0.92);
}

