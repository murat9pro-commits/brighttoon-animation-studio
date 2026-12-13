import { clamp, easeOutBack, easeOutCubic, lerp } from './charAndProps';

export type TipikSpriteKey =
  | 'mom_normal'
  | 'mom_angry'
  | 'boy_normal'
  | 'boy_shocked'
  | 'sister_normal'
  | 'sister_shocked'
  | 'dad_normal';

export type TipikRoomKey = 'living' | 'kitchen' | 'hallway';

export const TIPIK_ROOM_URLS: Record<TipikRoomKey, string> = {
  living: '/assets/tipik_cast/room_living.jpg',
  kitchen: '/assets/aistudio/Drawing_empty_cozy_Turkish_kitchen_52376f7c_2K_9b9e8b6c.jpg',
  hallway: '/assets/aistudio/Drawing_empty_Turkish_apartment___3a9bf61c_2K_ab15b816.jpg',
};

export interface SpriteMeta {
  url: string;
  w: number;
  h: number;
  axisX: number; // Horizontal body symmetry axis (0..1)
  feetY: number; // Bottom floor contact ratio (0..1)
  skin: string;
  eyeL: { x: number; y: number };
  eyeR: { x: number; y: number };
  eyeRx: number; // Normalized to sprite width
  eyeRy: number; // Normalized to sprite height
  mouth: { x: number; y: number };
  mouthOpenByDefault: boolean;
  headTopY: number;
  neckY: number;
  shoulderY: number;
  waistY: number;
  torsoHalfW: number; // Normalized to sprite width
}

export const TIPIK_SPRITE_META: Record<TipikSpriteKey, SpriteMeta> = {
  mom_normal: {
    url: '/assets/tipik_cast/mom_normal.png',
    w: 661,
    h: 1623,
    axisX: 0.5,
    feetY: 0.988,
    skin: '#E8AD81',
    eyeL: { x: 0.375, y: 0.182 },
    eyeR: { x: 0.623, y: 0.182 },
    eyeRx: 0.045,
    eyeRy: 0.018,
    mouth: { x: 0.5, y: 0.256 },
    mouthOpenByDefault: false,
    headTopY: 0.02,
    neckY: 0.305,
    shoulderY: 0.34,
    waistY: 0.615,
    torsoHalfW: 0.33,
  },
  mom_angry: {
    url: '/assets/tipik_cast/mom_angry.png',
    w: 799,
    h: 1623,
    axisX: 0.414,
    feetY: 0.988,
    skin: '#E7A97D',
    eyeL: { x: 0.304, y: 0.198 },
    eyeR: { x: 0.524, y: 0.198 },
    eyeRx: 0.056,
    eyeRy: 0.025,
    mouth: { x: 0.414, y: 0.261 },
    mouthOpenByDefault: true,
    headTopY: 0.02,
    neckY: 0.305,
    shoulderY: 0.34,
    waistY: 0.615,
    torsoHalfW: 0.28,
  },
  boy_normal: {
    url: '/assets/tipik_cast/boy_normal.png',
    w: 565,
    h: 1548,
    axisX: 0.5,
    feetY: 0.988,
    skin: '#EABA94',
    eyeL: { x: 0.374, y: 0.202 },
    eyeR: { x: 0.623, y: 0.202 },
    eyeRx: 0.058,
    eyeRy: 0.023,
    mouth: { x: 0.5, y: 0.266 },
    mouthOpenByDefault: false,
    headTopY: 0.03,
    neckY: 0.305,
    shoulderY: 0.335,
    waistY: 0.65,
    torsoHalfW: 0.47,
  },
  boy_shocked: {
    url: '/assets/tipik_cast/boy_shocked.png',
    w: 588,
    h: 1548,
    axisX: 0.5,
    feetY: 0.988,
    skin: '#EABA94',
    eyeL: { x: 0.386, y: 0.204 },
    eyeR: { x: 0.614, y: 0.204 },
    eyeRx: 0.068,
    eyeRy: 0.026,
    mouth: { x: 0.5, y: 0.264 },
    mouthOpenByDefault: true,
    headTopY: 0.03,
    neckY: 0.305,
    shoulderY: 0.335,
    waistY: 0.65,
    torsoHalfW: 0.47,
  },
  sister_normal: {
    url: '/assets/tipik_cast/sister_normal.png',
    w: 774,
    h: 1688,
    axisX: 0.5,
    feetY: 0.988,
    skin: '#E4B38F',
    eyeL: { x: 0.385, y: 0.18 },
    eyeR: { x: 0.612, y: 0.18 },
    eyeRx: 0.044,
    eyeRy: 0.021,
    mouth: { x: 0.5, y: 0.244 },
    mouthOpenByDefault: false,
    headTopY: 0.03,
    neckY: 0.286,
    shoulderY: 0.32,
    waistY: 0.64,
    torsoHalfW: 0.45,
  },
  sister_shocked: {
    url: '/assets/tipik_cast/sister_shocked.png',
    w: 697,
    h: 1688,
    axisX: 0.5,
    feetY: 0.988,
    skin: '#E4B38F',
    eyeL: { x: 0.372, y: 0.179 },
    eyeR: { x: 0.624, y: 0.179 },
    eyeRx: 0.065,
    eyeRy: 0.027,
    mouth: { x: 0.5, y: 0.244 },
    mouthOpenByDefault: true,
    headTopY: 0.02,
    neckY: 0.286,
    shoulderY: 0.325,
    waistY: 0.615,
    torsoHalfW: 0.3,
  },
  dad_normal: {
    url: '/assets/tipik_cast/dad_normal.png',
    w: 665,
    h: 1739,
    axisX: 0.5,
    feetY: 0.988,
    skin: '#E8AD81',
    eyeL: { x: 0.377, y: 0.164 },
    eyeR: { x: 0.622, y: 0.164 },
    eyeRx: 0.056,
    eyeRy: 0.024,
    mouth: { x: 0.5, y: 0.236 },
    mouthOpenByDefault: false,
    headTopY: 0.02,
    neckY: 0.275,
    shoulderY: 0.315,
    waistY: 0.59,
    torsoHalfW: 0.34,
  },
};

const imageCache = new Map<string, HTMLImageElement>();
let preloadPromise: Promise<void> | null = null;

export function getTipikImage(url: string): HTMLImageElement | null {
  const img = imageCache.get(url);
  if (img && img.complete && img.naturalWidth > 0) return img;
  return null;
}

export function preloadTipikCastAssets(onAnyLoad?: () => void): Promise<void> {
  if (typeof Image === 'undefined') return Promise.resolve();
  if (preloadPromise) {
    if (onAnyLoad) {
      void preloadPromise.then(() => onAnyLoad());
    }
    return preloadPromise;
  }

  const urls = [
    ...Object.values(TIPIK_ROOM_URLS),
    ...Object.values(TIPIK_SPRITE_META).map((m) => m.url),
  ];

  preloadPromise = Promise.all(
    urls.map(
      (url) =>
        new Promise<void>((resolve) => {
          const existing = imageCache.get(url);
          if (existing && existing.complete && existing.naturalWidth > 0) {
            resolve();
            return;
          }
          const img = new Image();
          img.crossOrigin = 'anonymous';
          img.onload = () => {
            imageCache.set(url, img);
            onAnyLoad?.();
            resolve();
          };
          img.onerror = () => {
            resolve();
          };
          img.src = url;
          imageCache.set(url, img);
        })
    )
  ).then(() => undefined);

  return preloadPromise;
}

const OUTLINE = '#2E1E19';

function drawBeanieHat(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  eyeY: number,
  hatW: number,
  mainCol: string,
  bandCol: string
) {
  const domeTop = topY - hatW * 0.08;
  const bandBottom = eyeY - hatW * 0.19;
  const bandH = hatW * 0.145;
  const bandTop = bandBottom - bandH;

  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Knit dome covering top hair cleanly
  ctx.fillStyle = mainCol;
  ctx.beginPath();
  ctx.ellipse(
    cx,
    bandTop + bandH * 0.35,
    hatW * 0.49,
    Math.max(28, bandTop - domeTop),
    0,
    Math.PI,
    0
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Soft rib lines inside dome
  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 3.2;
  [-0.22, 0, 0.22].forEach((f) => {
    ctx.beginPath();
    ctx.moveTo(cx + hatW * f, bandTop);
    ctx.quadraticCurveTo(cx + hatW * f * 0.55, (bandTop + domeTop) * 0.5, cx, domeTop + 4);
    ctx.stroke();
  });

  // Folded brim band sitting cleanly above eyebrows
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.fillStyle = bandCol;
  ctx.beginPath();
  ctx.roundRect(cx - hatW * 0.52, bandTop, hatW * 1.04, bandH, bandH * 0.42);
  ctx.fill();
  ctx.stroke();

  // Fluffy pompom on top
  ctx.fillStyle = '#FFFDF7';
  ctx.beginPath();
  ctx.arc(cx, domeTop - hatW * 0.055, hatW * 0.12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawWinterBlanketAndScarf(
  ctx: CanvasRenderingContext2D,
  cx: number,
  neckY: number,
  shoulderY: number,
  waistY: number,
  torsoW: number,
  skin: string,
  palette: {
    blanket: string;
    stripe: string;
    scarf: string;
    scarfStripe: string;
    mug: string;
  },
  t: number,
  phaseOffset: number
) {
  ctx.save();
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const bx = cx - torsoW * 0.54;
  const bw = torsoW * 1.08;
  const by = shoulderY - 10;
  const bh = Math.max(125, waistY - shoulderY + 34);

  // Oversized plaid blanket wrap covering torso & arms
  ctx.fillStyle = palette.blanket;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 42);
  ctx.fill();

  // Clipped tartan grid lines matching Flow's flat cel look
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(bx + 2, by + 2, bw - 4, bh - 4, 40);
  ctx.clip();
  ctx.strokeStyle = palette.stripe;
  ctx.lineWidth = 5.5;
  for (let gx = bx + 28; gx < bx + bw - 12; gx += 34) {
    ctx.beginPath();
    ctx.moveTo(gx, by);
    ctx.lineTo(gx, by + bh);
    ctx.stroke();
  }
  for (let gy = by + 30; gy < by + bh - 12; gy += 36) {
    ctx.beginPath();
    ctx.moveTo(bx, gy);
    ctx.lineTo(bx + bw, gy);
    ctx.stroke();
  }
  ctx.restore();

  // Clean outer outline on blanket
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.6;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 42);
  ctx.stroke();

  // Blanket bottom fringes
  for (let fx = bx + 16; fx <= bx + bw - 16; fx += 15) {
    ctx.fillStyle = '#F3E7CD';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.roundRect(fx - 3, by + bh - 5, 6, 17, 3);
    ctx.fill();
    ctx.stroke();
  }

  // Steaming hot tea/ihlamur mug held in front of chest
  const mugLift = Math.sin(t * 3.4 + phaseOffset) * 3.2;
  const mugW = bw * 0.24;
  const mugH = mugW * 1.22;
  const mugX = cx - mugW * 0.25;
  const mugY = by + bh * 0.34 + mugLift;

  // Left hand
  ctx.fillStyle = skin;
  ctx.lineWidth = 4.2;
  ctx.beginPath();
  ctx.arc(mugX - 10, mugY + mugH * 0.65, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Mug body + warm foam top
  ctx.fillStyle = palette.mug;
  ctx.beginPath();
  ctx.roundRect(mugX, mugY, mugW, mugH, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FAF2E4';
  ctx.beginPath();
  ctx.ellipse(mugX + mugW * 0.5, mugY + 4, mugW * 0.45, 5.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Right hand
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(mugX + mugW + 7, mugY + mugH * 0.52, 12.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Rising animated mug steam
  for (let sIdx = 0; sIdx < 3; sIdx++) {
    const sy = (t * 44 + sIdx * 13 + phaseOffset * 8) % 42;
    const waveX = Math.sin(t * 5.2 + sIdx * 2.1 + phaseOffset) * 5;
    ctx.strokeStyle = `rgba(255,255,255,${clamp(1 - sy / 42) * 0.88})`;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(mugX + 8 + sIdx * 11, mugY - 8 - sy);
    ctx.quadraticCurveTo(
      mugX + 8 + waveX + sIdx * 11,
      mugY - 20 - sy,
      mugX + 10 - waveX * 0.4 + sIdx * 11,
      mugY - 32 - sy
    );
    ctx.stroke();
  }

  // Striped scarf around neck + fluttering tail
  const scarfW = torsoW * 0.72;
  const tailSway = Math.sin(t * 4.2 + phaseOffset) * 0.065;
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.4;

  ctx.save();
  ctx.translate(cx - scarfW * 0.22, neckY + 14);
  ctx.rotate(tailSway);
  ctx.fillStyle = palette.scarf;
  ctx.beginPath();
  ctx.roundRect(-14, 0, 28, bh * 0.38, 9);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = palette.scarfStripe;
  ctx.fillRect(-12, 22, 24, 9);
  ctx.fillRect(-12, 44, 24, 9);
  ctx.restore();

  ctx.fillStyle = palette.scarf;
  ctx.beginPath();
  ctx.roundRect(cx - scarfW * 0.5, neckY - 8, scarfW, 28, 12);
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawSilverTeaTrayProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  t: number,
  tilt = 0
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(scale, scale);
  ctx.strokeStyle = OUTLINE;
  ctx.lineWidth = 4.4;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Silver tray
  ctx.fillStyle = '#D6DCE5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 15, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Two tulip tea glasses
  [-24, 24].forEach((gx, idx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.beginPath();
    ctx.moveTo(gx - 12, -38);
    ctx.quadraticCurveTo(gx - 8, -22, gx - 13, -4);
    ctx.lineTo(gx + 13, -4);
    ctx.quadraticCurveTo(gx + 8, -22, gx + 12, -38);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#C75812';
    ctx.beginPath();
    ctx.moveTo(gx - 10, -29);
    ctx.quadraticCurveTo(gx - 7, -18, gx - 11, -6);
    ctx.lineTo(gx + 11, -6);
    ctx.quadraticCurveTo(gx + 7, -18, gx + 10, -29);
    ctx.closePath();
    ctx.fill();

    const sy = Math.sin(t * 3.8 + idx * 1.4) * 4;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(gx, -44);
    ctx.quadraticCurveTo(gx - 5, -54 + sy, gx + 3, -64 + sy);
    ctx.stroke();
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4.4;
  });

  ctx.restore();
}

export function drawTipikSpriteChar(
  ctx: CanvasRenderingContext2D,
  key: TipikSpriteKey,
  x: number,
  y: number,
  targetH: number,
  opts: {
    facing?: 1 | -1; // 1 = original orientation, -1 = horizontal mirror
    talking?: boolean;
    walking?: boolean;
    shiver?: boolean;
    popU?: number;
    lean?: number;
    deadpan?: boolean;
    coughHandCover?: boolean;
    teaTray?: boolean;
    teaTrayTilt?: number;
    winterRole?: 'son' | 'sister';
    halo?: number;
  },
  t: number
) {
  const meta = TIPIK_SPRITE_META[key];
  const img = getTipikImage(meta.url);
  const popScale = opts.popU !== undefined ? lerp(0.72, 1.0, easeOutBack(clamp(opts.popU))) : 1;
  const facing = opts.facing ?? 1;
  const walkCycle = opts.walking ? t * 13 : 0;
  const bob = opts.walking ? Math.abs(Math.sin(walkCycle)) * 12 : Math.sin(t * 2.7 + (key.includes('sister') ? 1.1 : 0)) * 3;
  const walkTilt = opts.walking ? Math.sin(walkCycle) * 0.032 : 0;
  const shiverX = opts.shiver ? Math.sin(t * 34 + (key.includes('sister') ? 1.5 : 0)) * 2.2 : 0;
  const talkPhase = opts.talking ? Math.abs(Math.sin(t * 16)) : 0;
  const blink = (t + (key.includes('mom') ? 0.5 : key.includes('sister') ? 1.1 : 0.1)) % 2.45 > 2.32;

  const drawH = targetH * popScale;
  const drawW = drawH * (meta.w / meta.h);
  const left = -meta.axisX * drawW;
  const top = -meta.feetY * drawH;

  ctx.save();
  ctx.translate(x + shiverX, y);

  // Ground contact shadow
  ctx.fillStyle = 'rgba(43, 27, 20, 0.22)';
  ctx.beginPath();
  ctx.ellipse(-shiverX * 0.5, 4, drawW * 0.34, 15, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.translate(0, -bob);
  ctx.rotate((opts.lean ?? 0) + walkTilt);
  ctx.scale(facing, 1);

  // Subtle angelic halo behind head if requested
  if (opts.halo && opts.halo > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(opts.halo);
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, top + drawH * (meta.headTopY - 0.015), 54, 16, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Draw crisp Flow character cutout
  if (img) {
    ctx.drawImage(img, left, top, drawW, drawH);
  }

  // Local coordinates of facial landmarks inside transformed sprite space
  const lx = (fx: number) => left + fx * drawW;
  const ly = (fy: number) => top + fy * drawH;

  // 1) Deadpan half-lids OR natural eye blink overlay
  if (opts.deadpan) {
    [meta.eyeL, meta.eyeR].forEach((ep) => {
      const ex = lx(ep.x);
      const ey = ly(ep.y);
      const rx = meta.eyeRx * drawW;
      const ry = meta.eyeRy * drawH;
      if (blink) {
        ctx.fillStyle = meta.skin;
        ctx.beginPath();
        ctx.ellipse(ex, ey, rx * 1.05, ry * 1.05, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(ex - rx * 0.9, ey);
        ctx.lineTo(ex + rx * 0.9, ey);
        ctx.stroke();
      } else {
        // Drooping fed-up upper eyelids matching skin color
        ctx.fillStyle = meta.skin;
        ctx.beginPath();
        ctx.ellipse(ex, ey - ry * 0.45, rx * 1.05, ry * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = OUTLINE;
        ctx.lineWidth = 3.8;
        ctx.beginPath();
        ctx.moveTo(ex - rx * 0.95, ey - ry * 0.08);
        ctx.lineTo(ex + rx * 0.95, ey - ry * 0.08);
        ctx.stroke();
      }
    });
  } else if (blink) {
    [meta.eyeL, meta.eyeR].forEach((ep) => {
      const ex = lx(ep.x);
      const ey = ly(ep.y);
      const rx = meta.eyeRx * drawW;
      const ry = meta.eyeRy * drawH;
      ctx.fillStyle = meta.skin;
      ctx.beginPath();
      ctx.ellipse(ex, ey, rx * 1.08, ry * 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = OUTLINE;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(ex - rx * 0.85, ey + 1);
      ctx.quadraticCurveTo(ex, ey + 4, ex + rx * 0.85, ey + 1);
      ctx.stroke();
    });
  }

  // 2) Live talking mouth overlay (syncs with speech beat!)
  if (opts.talking) {
    const mx = lx(meta.mouth.x);
    const my = ly(meta.mouth.y);
    const mW = drawW * 0.058;
    const mH = (meta.mouthOpenByDefault ? 0.011 : 0.014) * drawH * (0.45 + talkPhase * 0.85);
    ctx.fillStyle = meta.skin;
    ctx.beginPath();
    ctx.ellipse(mx, my, mW * 1.35, drawH * 0.019, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#7A2430';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.ellipse(mx, my, mW, Math.max(4, mH), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Little tongue hint on wider open mouth
    if (talkPhase > 0.45) {
      ctx.fillStyle = '#E06D70';
      ctx.beginPath();
      ctx.ellipse(mx, my + Math.max(2, mH * 0.35), mW * 0.65, Math.max(2, mH * 0.35), 0, 0, Math.PI);
      ctx.fill();
    }
  }

  // 3) Winter bundle outfit seamlessly fitted onto Flow boy/sister!
  if (opts.winterRole) {
    const isSon = opts.winterRole === 'son';
    const pal = isSon
      ? {
          blanket: '#C43B32',
          stripe: '#E87354',
          scarf: '#F3B63A',
          scarfStripe: '#D93B3B',
          mug: '#EAA134',
          hat: '#3658B3',
          hatBand: '#F4EFE4',
        }
      : {
          blanket: '#7E57A6',
          stripe: '#A67CD1',
          scarf: '#F48FB1',
          scarfStripe: '#FFFFFF',
          mug: '#EAA134',
          hat: '#E58A34',
          hatBand: '#F4EFE4',
        };

    drawWinterBlanketAndScarf(
      ctx,
      0,
      ly(meta.neckY),
      ly(meta.shoulderY),
      ly(meta.waistY),
      meta.torsoHalfW * 2 * drawW,
      meta.skin,
      pal,
      t,
      isSon ? 0 : 1.4
    );

    drawBeanieHat(
      ctx,
      0,
      ly(meta.headTopY),
      ly(meta.eyeL.y),
      drawW * (isSon ? 0.78 : 0.66),
      pal.hat,
      pal.hatBand
    );
  }

  // 4) Cough hand covering mouth pose for Boy/Sister
  if (opts.coughHandCover && !opts.winterRole) {
    const mx = lx(meta.mouth.x);
    const my = ly(meta.mouth.y);
    const jiggle = Math.sin(t * 36) * 5;
    const armCol = key.includes('boy') ? '#E0882C' : '#F3DC6E';
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 20;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(drawW * 0.25, ly(meta.shoulderY + 0.06));
    ctx.lineTo(mx + 12, my + 8 + jiggle);
    ctx.stroke();
    ctx.strokeStyle = armCol;
    ctx.lineWidth = 11;
    ctx.stroke();

    ctx.fillStyle = meta.skin;
    ctx.strokeStyle = OUTLINE;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(mx + 8, my + 6 + jiggle, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 5) Optional silver tea tray held by Mom
  if (opts.teaTray) {
    drawSilverTeaTrayProp(
      ctx,
      drawW * 0.14,
      ly((meta.shoulderY + meta.waistY) * 0.52),
      0.78,
      t,
      opts.teaTrayTilt ?? 0
    );
  }

  ctx.restore();
}
