import {
  PALETTE,
  clamp,
  drawChar,
  drawPopLabel,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  lerp,
  type CharConfig,
} from './charAndProps';
import { REF_H, REF_W } from './canvasRenderer';
import type { PhraseCue } from './types';

const CUSTOMER_CFG: CharConfig = {
  id: 'pet_customer',
  skin: 'fair',
  outfit: 'hoodie',
  torsoColor: '#3B82F6',
  torsoShadow: '#1D4ED8',
  hair: 'short',
  hairColor: '#29201C',
};

const SELLER_CFG: CharConfig = {
  id: 'pet_seller',
  skin: 'tan',
  outfit: 'suit',
  torsoColor: '#15803D',
  torsoShadow: '#14532D',
  tieColor: '#FACC15',
  hair: 'slick',
  hairColor: '#3E2723',
  moustache: true,
};

interface ParrotOpts {
  bodyColor: string;
  wingColor: string;
  crestColor: string;
  scale?: number;
  facing?: -1 | 1;
  flap?: number; // 0..1 wing excitement
  talk?: number; // 0..1 beak opening
  bow?: number; // 0..1 bowing forward/upward in respect
  glasses?: boolean; // nerd round glasses
  sunglasses?: boolean; // cool boss shades
  bowtie?: boolean;
  crownGlow?: number;
}

function drawParrot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  opts: ParrotOpts,
  t: number
) {
  const s = opts.scale ?? 1;
  const f = opts.facing ?? -1;
  const flap = opts.flap ?? 0;
  const talk = opts.talk ?? 0;
  const bow = opts.bow ?? 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s * f, s);
  ctx.rotate(bow * 0.42);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Tail feathers hanging below perch
  ctx.fillStyle = opts.wingColor;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-14, 15);
  ctx.lineTo(-42, 130);
  ctx.lineTo(-10, 120);
  ctx.lineTo(8, 138);
  ctx.lineTo(14, 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Plump oval parrot body
  ctx.fillStyle = opts.bodyColor;
  ctx.beginPath();
  ctx.ellipse(0, -45, 48, 66, 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Flapping wing on side
  const wingAngle = flap > 0 ? Math.sin(t * 22) * 0.55 * flap : 0;
  ctx.save();
  ctx.translate(-8, -58);
  ctx.rotate(wingAngle);
  ctx.fillStyle = opts.wingColor;
  ctx.beginPath();
  ctx.ellipse(-18, 22, 26, 48, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Crest feathers on head
  ctx.fillStyle = opts.crestColor;
  ctx.beginPath();
  ctx.moveTo(8, -135);
  ctx.quadraticCurveTo(-18, -172, -32, -155);
  ctx.quadraticCurveTo(-10, -142, -4, -128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Head
  ctx.fillStyle = opts.bodyColor;
  ctx.beginPath();
  ctx.arc(8, -108, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheek patch
  ctx.fillStyle = '#FFFDF5';
  ctx.beginPath();
  ctx.ellipse(22, -108, 17, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  // Beak (upper + lower jaw)
  const jawDrop = talk > 0 ? Math.abs(Math.sin(t * 18)) * 11 * talk : 0;
  ctx.fillStyle = '#FACC15';
  ctx.beginPath();
  ctx.moveTo(36, -118);
  ctx.quadraticCurveTo(68, -114, 58, -90);
  ctx.lineTo(35, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#EAB308';
  ctx.beginPath();
  ctx.moveTo(36, -98 + jawDrop);
  ctx.quadraticCurveTo(54, -90 + jawDrop, 46, -82 + jawDrop);
  ctx.lineTo(32, -88 + jawDrop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Eyes / Glasses / Sunglasses
  if (opts.sunglasses) {
    // Cool dark boss sunglasses
    ctx.fillStyle = '#090B0F';
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(4, -124, 34, 20, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-22, -116);
    ctx.lineTo(4, -114);
    ctx.stroke();
    // Glint on sunglasses
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(10, -121);
    ctx.lineTo(22, -107);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.INK;
    ctx.beginPath();
    ctx.arc(24, -110, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(26, -112, 2.2, 0, Math.PI * 2);
    ctx.fill();

    if (opts.glasses) {
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(24, -110, 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-12, -112);
      ctx.lineTo(10, -110);
      ctx.stroke();
    }
  }

  // Professor bow-tie for Parrot #3
  if (opts.bowtie) {
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, -72);
    ctx.lineTo(-6, -82);
    ctx.lineTo(-6, -62);
    ctx.closePath();
    ctx.moveTo(10, -72);
    ctx.lineTo(26, -82);
    ctx.lineTo(26, -62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Claws gripping perch at y=0
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 6;
  [-12, 12].forEach((cx) => {
    ctx.beginPath();
    ctx.moveTo(cx, -8);
    ctx.lineTo(cx, 12);
    ctx.stroke();
  });

  // Subtle boss golden crown aura for #4
  if (opts.crownGlow && opts.crownGlow > 0.05) {
    ctx.save();
    ctx.globalAlpha = opts.crownGlow;
    ctx.fillStyle = PALETTE.GOLD;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-16, -152);
    ctx.lineTo(-22, -182);
    ctx.lineTo(-4, -165);
    ctx.lineTo(8, -190);
    ctx.lineTo(20, -165);
    ctx.lineTo(36, -182);
    ctx.lineTo(30, -152);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

function drawPriceTag(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  priceText: string,
  popProgress: number,
  gold = false
) {
  if (popProgress <= 0.01) return;
  const sc = popProgress < 1 ? easeOutBack(popProgress) : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(sc, sc);
  ctx.rotate(-0.04);

  const w = gold ? 245 : 185;
  const h = gold ? 82 : 66;
  ctx.fillStyle = gold ? '#FACC15' : '#FFFBEB';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 14);
  ctx.fill();
  ctx.stroke();

  // Tag hole
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.arc(-w / 2 + 20, 0, 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = gold ? PALETTE.RED : PALETTE.INK;
  ctx.font = gold ? '900 40px Impact, sans-serif' : '900 32px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(priceText, 10, 2);
  ctx.restore();
}

function drawPetShopStage(ctx: CanvasRenderingContext2D) {
  // Warm cheerful sunlit pet shop interior
  const wallGrad = ctx.createLinearGradient(0, 0, 0, 1465);
  wallGrad.addColorStop(0, '#FFF4D6');
  wallGrad.addColorStop(1, '#F5DFAF');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-350, -350, REF_W + 700, 1850);

  // Diagonal pastel wall wainscoting
  ctx.fillStyle = '#E6C285';
  ctx.fillRect(-350, 1140, REF_W + 700, 340);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-350, 1140);
  ctx.lineTo(REF_W + 350, 1140);
  ctx.stroke();

  // Warm wooden plank floor
  ctx.fillStyle = '#B87E4E';
  ctx.fillRect(-350, 1465, REF_W + 700, 700);
  ctx.beginPath();
  ctx.moveTo(-350, 1465);
  ctx.lineTo(REF_W + 350, 1465);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(24,22,27,0.2)';
  ctx.lineWidth = 4;
  for (let x = -220; x <= REF_W + 220; x += 180) {
    ctx.beginPath();
    ctx.moveTo(x, 1465);
    ctx.lineTo(x + (x - 540) * 0.45, 2150);
    ctx.stroke();
  }

  // Hanging wooden "PET SHOP" sign top-left
  ctx.save();
  ctx.translate(215, 210);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-95, -210);
  ctx.lineTo(-95, -35);
  ctx.moveTo(95, -210);
  ctx.lineTo(95, -35);
  ctx.stroke();
  ctx.fillStyle = '#7C3AED';
  ctx.beginPath();
  ctx.roundRect(-130, -45, 260, 88, 16);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF08A';
  ctx.font = '900 44px Impact, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PET SHOP', 0, 2);
  ctx.restore();

  // Wooden pet shop counter on right-mid (x: 680..1040, y: 1210..1465)
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(675, 1230, 385, 235);
  ctx.strokeRect(675, 1230, 385, 235);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(660, 1205, 415, 34);
  ctx.strokeRect(660, 1205, 415, 34);

  // Perch 1 stand (x: 340, y: 1020)
  ctx.strokeStyle = '#573B26';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(340, 1465);
  ctx.lineTo(340, 1020);
  ctx.moveTo(285, 1020);
  ctx.lineTo(395, 1020);
  ctx.stroke();

  // Perch 2 stand (x: 560, y: 980)
  ctx.beginPath();
  ctx.moveTo(560, 1465);
  ctx.lineTo(560, 980);
  ctx.moveTo(505, 980);
  ctx.lineTo(615, 980);
  ctx.stroke();

  // Perch 3 stand (x: 780, y: 1020)
  ctx.beginPath();
  ctx.moveTo(780, 1205);
  ctx.lineTo(780, 1020);
  ctx.moveTo(725, 1020);
  ctx.lineTo(835, 1020);
  ctx.stroke();

  // High VIP Golden Perch at the very top (x: 560, y: 465) hanging from ceiling!
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(465, -40);
  ctx.lineTo(465, 465);
  ctx.moveTo(655, -40);
  ctx.lineTo(655, 465);
  ctx.stroke();
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(435, 465);
  ctx.lineTo(685, 465);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 4;
  ctx.strokeRect(432, 458, 256, 14);
}

export function renderParrotBossFrame(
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

  // Dynamic comedic camera framing
  let camScale = 1.0;
  let camX = 0;
  let camY = 0;

  if (shotId === 1) {
    camScale = lerp(0.96, 1.04, u);
  } else if (shotId === 2 || shotId === 3) {
    // Focus on Parrot #1 + shocked customer
    camScale = lerp(1.04, 1.24, easeOutCubic(clamp(u * 1.5)));
    camX = 110;
    camY = -80;
  } else if (shotId === 4) {
    // Pan across to Parrot #2
    camScale = 1.22;
    camX = lerp(90, -20, easeInOutCubic(clamp(u * 2.0)));
    camY = -75;
  } else if (shotId === 5) {
    // Pan right to Parrot #3
    camScale = 1.22;
    camX = lerp(-20, -160, easeInOutCubic(clamp(u * 2.0)));
    camY = -75;
  } else if (shotId === 6) {
    // Tilt/pan straight UP to Boss Parrot #4!
    const pan = easeInOutCubic(clamp(u / 0.55));
    camScale = lerp(1.12, 1.48, pan);
    camX = lerp(-120, -20, pan);
    camY = lerp(-40, 440, pan);
  } else if (shotId === 7) {
    // Cut to Seller hesitating & $100.000 slam
    camScale = lerp(1.25, 1.38, clamp((u - 0.5) / 0.3));
    camX = -210;
    camY = 60;
  } else if (shotId === 8) {
    // Customer disbelief
    camScale = 1.28;
    camX = 210;
    camY = -120;
  } else if (shotId === 9) {
    // Seller nonchalant shrug
    camScale = 1.35;
    camX = -230;
    camY = -90;
  } else if (shotId === 10) {
    // Deadpan zoom on silent sunglasses Boss Parrot #4
    camScale = lerp(1.6, 1.85, u);
    camX = -25;
    camY = 510;
  } else if (shotId === 11) {
    // Wide reveal punchline showing all 3 parrots bowing to Boss Parrot #4!
    camScale = lerp(1.22, 1.0, easeOutCubic(clamp(u / 0.35)));
    camX = 0;
    camY = 20;
  }

  ctx.save();
  ctx.translate(REF_W / 2 + camX, REF_H / 2 + camY);
  ctx.scale(camScale, camScale);
  ctx.translate(-REF_W / 2, -REF_H / 2);

  drawPetShopStage(ctx);

  // Seller behind counter (x: 880, y: 1475)
  const sellerPose =
    shotId === 9
      ? 'shrug'
      : shotId === 7 && u < 0.5
        ? 'think'
        : shotId === 2 || shotId === 4 || shotId === 5
          ? 'present_left'
          : 'idle';
  const sellerEmo =
    shotId === 7
      ? 'nervous'
      : shotId === 9 || shotId === 11
        ? 'smug'
        : 'smile';

  drawChar(
    ctx,
    SELLER_CFG,
    {
      x: 890,
      y: 1495,
      scale: 0.96,
      face: -0.75,
      pose: sellerPose,
      emotion: sellerEmo,
    },
    t
  );

  // Redraw counter front over Seller's legs
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(675, 1230, 385, 235);
  ctx.strokeRect(675, 1230, 385, 235);
  ctx.fillStyle = '#92400E';
  ctx.fillRect(660, 1205, 415, 34);
  ctx.strokeRect(660, 1205, 415, 34);

  // Customer (enters from left in Shot 1, reacts across Shots 2-11)
  const custX =
    shotId === 1
      ? lerp(80, 195, easeOutCubic(clamp(u * 1.4)))
      : shotId === 4
        ? lerp(195, 320, easeInOutCubic(clamp(u * 1.6)))
        : shotId === 5
          ? lerp(320, 445, easeInOutCubic(clamp(u * 1.6)))
          : shotId >= 6 && shotId <= 8
            ? 240
            : 205;
  const custWalk = shotId === 1 && u < 0.7 ? lt * 8 : 0;
  const custPose =
    shotId === 1 || shotId === 4 || shotId === 5 || shotId === 6
      ? 'point'
      : shotId === 8 || shotId === 11
        ? 'stressed'
        : shotId === 2
          ? 'celebrate'
          : 'idle';
  const custEmo =
    shotId === 2 || shotId === 7 || shotId === 8 || shotId === 11
      ? 'shocked'
      : shotId === 4 || shotId === 5 || shotId === 6
        ? 'thinking'
        : 'neutral';

  drawChar(
    ctx,
    CUSTOMER_CFG,
    {
      x: custX,
      y: 1525,
      scale: 1.0,
      face: 0.8,
      pose: custPose,
      emotion: custEmo,
      walkPhase: custWalk,
    },
    t
  );

  // Bow factor on all 3 lower parrots during the Shot 11 "HOCAM" punchline!
  const bowAmt = shotId === 11 ? easeOutCubic(clamp((u - 0.15) / 0.45)) : 0;

  // PARROT #1 (Red & Gold - 300 words)
  drawParrot(
    ctx,
    340,
    1020,
    {
      bodyColor: '#EF4444',
      wingColor: '#FACC15',
      crestColor: '#DC2626',
      scale: 0.95,
      facing: shotId === 11 ? 1 : -1,
      flap: shotId === 3 ? 1.0 : 0.15,
      talk: shotId === 3 ? 1.0 : shotId === 11 ? 0.8 : 0,
      bow: bowAmt,
    },
    t
  );

  // PARROT #2 (Blue & Cyan - Bilingual TR/EN)
  drawParrot(
    ctx,
    560,
    980,
    {
      bodyColor: '#2563EB',
      wingColor: '#38BDF8',
      crestColor: '#1D4ED8',
      scale: 0.95,
      facing: -1,
      flap: shotId === 4 && u > 0.55 ? 0.9 : 0.1,
      talk: shotId === 4 && u > 0.55 ? 1.0 : shotId === 11 ? 0.8 : 0,
      bow: bowAmt,
      glasses: true,
    },
    t
  );

  // PARROT #3 (Emerald & Gold - Every Language)
  drawParrot(
    ctx,
    780,
    1020,
    {
      bodyColor: '#16A34A',
      wingColor: '#FBBF24',
      crestColor: '#15803D',
      scale: 0.95,
      facing: -1,
      flap: shotId === 5 && u > 0.5 ? 0.95 : 0.1,
      talk: shotId === 5 && u > 0.5 ? 1.0 : shotId === 11 ? 0.8 : 0,
      bow: bowAmt,
      bowtie: true,
    },
    t
  );

  // PARROT #4 ("HOCAM" - Giant Silent Boss Parrot at the very top!)
  drawParrot(
    ctx,
    560,
    465,
    {
      bodyColor: '#1E1B4B',
      wingColor: '#7C3AED',
      crestColor: '#FACC15',
      scale: 1.24,
      facing: -1,
      flap: 0, // completely unfazed
      talk: 0, // silent!
      sunglasses: true,
      crownGlow: shotId === 11 ? easeOutCubic(clamp(u / 0.4)) : shotId >= 7 ? 0.35 : 0,
    },
    t
  );

  // Price Tags popping at exact speech reveals!
  if (shotId >= 2) {
    const p1 = shotId === 2 ? clamp((u - 0.15) / 0.25) : 1;
    drawPriceTag(ctx, 340, 825, '10.000$', p1);
  }
  if (shotId >= 4) {
    const p2 = shotId === 4 ? clamp((u - 0.45) / 0.2) : 1;
    drawPriceTag(ctx, 560, 785, '20.000$', p2);
  }
  if (shotId >= 5) {
    const p3 = shotId === 5 ? clamp((u - 0.35) / 0.2) : 1;
    drawPriceTag(ctx, 780, 825, '30.000$', p3);
  }
  if (shotId >= 7) {
    const p4 = shotId === 7 ? clamp((u - 0.58) / 0.18) : 1;
    drawPriceTag(ctx, 560, 220, '100.000$', p4, true);
  }

  // Diegetic Skill Badges above each parrot during their spotlight
  if (shotId === 3) {
    drawPopLabel(ctx, '300 KELİME!', 340, 725, clamp(u / 0.35), PALETTE.GOLD, 320, 42);
  } else if (shotId === 4 && u > 0.62) {
    drawPopLabel(
      ctx,
      'TR + EN',
      560,
      690,
      clamp((u - 0.62) / 0.25),
      PALETTE.SKY,
      260,
      44
    );
  } else if (shotId === 5 && u > 0.58) {
    drawPopLabel(
      ctx,
      'TÜM DİLLER!',
      780,
      725,
      clamp((u - 0.58) / 0.25),
      PALETTE.LIME,
      300,
      42
    );
  }

  // Comic "?" above Customer when confused in Shot 1, 6, 8
  if (shotId === 1 || shotId === 6 || shotId === 8) {
    const bobQ = Math.sin(t * 7) * 6;
    ctx.save();
    ctx.translate(custX + 10, 1005 + bobQ);
    ctx.font = '900 58px Impact, sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 10;
    ctx.strokeStyle = PALETTE.INK;
    ctx.strokeText(shotId === 8 ? '?!' : '?', 0, 0);
    ctx.fillStyle = shotId === 8 ? PALETTE.RED : PALETTE.GOLD;
    ctx.fillText(shotId === 8 ? '?!' : '?', 0, 0);
    ctx.restore();
  }

  // Shot 11 FINAL PUNCHLINE: "HOCAM!" stamp & respect motion lines from the 3 lower parrots!
  if (shotId === 11 && u > 0.35) {
    drawPopLabel(
      ctx,
      'HOCAM!',
      560,
      625,
      clamp((u - 0.35) / 0.3),
      PALETTE.GOLD,
      480,
      74
    );
  }

  ctx.restore();
  ctx.restore();
}
