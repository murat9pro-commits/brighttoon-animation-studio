// Procedural Ink-on-Paper Stick-Figure Rig, Props, Icons, Documents & Overlays
// Native 1080x1920 (short edge = 1080 -> base ink lineWidth = 6)

export const PALETTE = {
  INK: '#18161B',
  LIME: '#B8F04A',
  CREAM: '#FFF6DC',
  GOLD: '#F2C14E',
  RED: '#C8242C',
  SKY: '#7FC8F8',
  PINK: '#FF6FA0',
  GREEN: '#5FCB72',
  ORANGE: '#FF9A3C',
  WHITE: '#FFFFFF',
  RIM_WARM: '#FFE6B0',
  PAPER: '#F3E6C8',
  PARCHMENT: '#F6EED4',
  FELT: '#2F6B45',
  POLAROID: '#F7F2E6',
};

export const SKIN_PRESETS = {
  light: { fill: '#F1CFA8', shadow: '#D6AE84' },
  fair: { fill: '#EBC79C', shadow: '#CFA677' },
  tan: { fill: '#E6BE8E', shadow: '#C99F70' },
  olive: { fill: '#C99C6E', shadow: '#A97E52' },
  brown: { fill: '#A8754D', shadow: '#8A5C38' },
  dark: { fill: '#7A4E32', shadow: '#603B24' },
} as const;

export type SkinKey = keyof typeof SKIN_PRESETS;
export type OutfitKind = 'suit' | 'hoodie' | 'tshirt' | 'sweater' | 'dress';
export type HairKind = 'short' | 'slick' | 'bun' | 'long' | 'curly' | 'bald' | 'none';
export type ArmPose =
  | 'idle'
  | 'present'
  | 'present_left'
  | 'explain'
  | 'think'
  | 'pockets'
  | 'celebrate'
  | 'shrug'
  | 'point'
  | 'hips'
  | 'hold'
  | 'tiphat'
  | 'wave'
  | 'arms_crossed'
  | 'facepalm'
  | 'stressed'
  | 'push'
  | 'hug'
  | 'reach'
  | 'door_pull'
  | 'sip'
  | 'pour'
  | 'slump';

export type EmotionKind =
  | 'neutral'
  | 'calm'
  | 'happy'
  | 'smile'
  | 'smug'
  | 'shocked'
  | 'nervous'
  | 'sad'
  | 'angry'
  | 'thinking'
  | 'excited'
  | 'tired'
  | 'confident'
  | 'worried'
  | 'embarrassed'
  | 'greedy';

export interface CharConfig {
  id: string;
  skin: SkinKey;
  outfit: OutfitKind;
  torsoColor: string;
  torsoShadow: string;
  tieColor?: string;
  hair: HairKind;
  hairColor: string;
  glasses?: boolean;
  moustache?: boolean;
  beard?: boolean;
  hat?: 'fedora' | 'cap' | null;
  hatColor?: string;
}

export interface CharState {
  x: number;
  y: number;
  scale?: number;
  face?: number; // -1..+1
  pose?: ArmPose;
  emotion?: EmotionKind;
  walkPhase?: number; // >0 activates walk cycle
  sit?: boolean;
  slumpAmt?: number; // 0..1 forward collapse
  squashX?: number;
  squashY?: number;
  rimLight?: boolean;
  rimColor?: string;
  handProp?: 'swab' | 'phone' | 'bag' | 'wine' | 'decanter' | 'dna_paper' | 'briefcase' | null;
  shadowAlpha?: number;
}

export const CAST: Record<'hero' | 'twin' | 'mafia_boss' | 'mafia_goon' | 'police', CharConfig> = {
  hero: {
    id: 'hero',
    skin: 'fair',
    outfit: 'hoodie',
    torsoColor: '#48799B',
    torsoShadow: '#325874',
    hair: 'short',
    hairColor: '#29201C',
  },
  twin: {
    id: 'twin',
    skin: 'fair',
    outfit: 'suit',
    torsoColor: '#6E1D2B',
    torsoShadow: '#4D111C',
    tieColor: PALETTE.GOLD,
    hair: 'slick',
    hairColor: '#29201C',
  },
  mafia_boss: {
    id: 'mafia_boss',
    skin: 'olive',
    outfit: 'suit',
    torsoColor: '#24252E',
    torsoShadow: '#16161C',
    tieColor: '#8C1D24',
    hair: 'bald',
    hairColor: '#363230',
    moustache: true,
    hat: 'fedora',
    hatColor: '#2B2B35',
  },
  mafia_goon: {
    id: 'mafia_goon',
    skin: 'tan',
    outfit: 'tshirt',
    torsoColor: '#2B2F3A',
    torsoShadow: '#1A1D24',
    hair: 'short',
    hairColor: '#1E1B18',
    beard: true,
  },
  police: {
    id: 'police',
    skin: 'tan',
    outfit: 'suit',
    torsoColor: '#1B2D52',
    torsoShadow: '#101C36',
    tieColor: '#111827',
    hair: 'short',
    hairColor: '#2C2623',
    hat: 'cap',
    hatColor: '#1B2D52',
  },
};

export function clamp(v: number, a = 0, b = 1): number {
  return Math.max(a, Math.min(b, v));
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function easeOutCubic(t: number): number {
  const u = clamp(t);
  return 1 - Math.pow(1 - u, 3);
}

export function easeOutBack(t: number, s = 1.70158): number {
  const u = clamp(t) - 1;
  return 1 + (s + 1) * u * u * u + s * u * u;
}

export function easeInOutCubic(t: number): number {
  const u = clamp(t);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

export function seededRand(seed: number): () => number {
  let s = seed | 0 || 987654;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Local system-only font stacks (no network requests!)
export const FONT_DISPLAY = 'italic 900 48px "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive, sans-serif';
export const FONT_STAMP = '900 56px Impact, "Arial Black", sans-serif';
export const FONT_HAND = 'italic 700 36px "Segoe Print", "Chalkboard SE", "Comic Sans MS", cursive, sans-serif';
export const FONT_SANS = '700 28px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif';

export function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines = 3
): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    const next = cur ? cur + ' ' + w : w;
    if (ctx.measureText(next).width <= maxWidth) {
      cur = next;
    } else {
      if (cur) lines.push(cur);
      cur = w;
      if (lines.length >= maxLines - 1) break;
    }
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines;
}

export function fitFontAndWrap(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  startSize: number,
  fontTemplate: (size: number) => string,
  maxLines = 2
): { size: number; lines: string[] } {
  let size = startSize;
  while (size > 16) {
    ctx.font = fontTemplate(size);
    const words = text.trim().split(/\s+/);
    let tooWide = false;
    for (const w of words) {
      if (ctx.measureText(w).width > maxWidth) {
        tooWide = true;
        break;
      }
    }
    const lines = wrapLines(ctx, text, maxWidth, maxLines + 2);
    if (!tooWide && lines.length <= maxLines) {
      return { size, lines };
    }
    size -= 2;
  }
  ctx.font = fontTemplate(18);
  return { size: 18, lines: wrapLines(ctx, text, maxWidth, maxLines) };
}

export function drawPopLabel(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  progress: number,
  color: string = PALETTE.LIME,
  maxWidth = 560,
  startSize = 54
) {
  if (progress <= 0) return;
  const pop = progress < 1 ? easeOutBack(progress, 2.0) : 1;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(pop, pop);
  ctx.transform(1, 0, -0.15, 1, 0, 0); // skewed -0.15 rad

  const { size, lines } = fitFontAndWrap(
    ctx,
    text,
    maxWidth,
    startSize,
    (sz) => `italic 900 ${sz}px "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive, sans-serif`,
    2
  );
  ctx.font = `italic 900 ${size}px "Comic Sans MS", "Chalkboard SE", "Segoe Print", cursive, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const lh = size * 1.15;
  const startY = -((lines.length - 1) * lh) / 2;

  lines.forEach((line, idx) => {
    const ly = startY + idx * lh;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = Math.max(11, size * 0.28);
    ctx.strokeText(line, 0, ly);
    ctx.fillStyle = color;
    ctx.fillText(line, 0, ly);
  });
  ctx.restore();
}

export function drawStamp(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  age: number,
  angleDeg = -11,
  color = PALETTE.RED
) {
  if (age < 0) return;
  const slamT = clamp(age / 0.16);
  const scale = slamT < 1 ? lerp(2.6, 1.0, easeOutCubic(slamT)) : 1.0;
  const alpha = clamp(age / 0.05);

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate((angleDeg * Math.PI) / 180);
  ctx.scale(scale, scale);

  ctx.font = '900 58px Impact, "Arial Black", sans-serif';
  const w = Math.max(220, ctx.measureText(text).width + 54);
  const h = 88;

  // Paper punch tint
  ctx.fillStyle = 'rgba(255, 246, 220, 0.88)';
  ctx.fillRect(-w / 2, -h / 2, w, h);

  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.strokeRect(-w / 2, -h / 2, w, h);
  ctx.lineWidth = 2.5;
  ctx.strokeRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16);

  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 3);
  ctx.restore();
}

export function drawTagBadge(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  alpha = 1
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = clamp(alpha);
  ctx.font = '700 24px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const tw = ctx.measureText(text).width;
  const w = tw + 46;
  const h = 48;
  ctx.fillStyle = 'rgba(24, 22, 27, 0.88)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 8);
  ctx.fill();

  ctx.fillStyle = PALETTE.GOLD;
  ctx.fillRect(x + 12, y + 10, 5, h - 20);

  ctx.fillStyle = PALETTE.CREAM;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + 28, y + h / 2 + 1);
  ctx.restore();
}

export function drawLowerThird(
  ctx: CanvasRenderingContext2D,
  name: string,
  subtitle: string,
  x: number,
  y: number,
  progress: number
) {
  if (progress <= 0) return;
  const slide = easeOutCubic(clamp(progress));
  ctx.save();
  ctx.translate(x - (1 - slide) * 260, y);
  ctx.globalAlpha = slide;

  ctx.font = '800 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const nw = ctx.measureText(name).width;
  ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  const sw = ctx.measureText(subtitle).width;
  const w = Math.max(nw, sw) + 52;
  const h = 84;

  ctx.fillStyle = 'rgba(24, 22, 27, 0.92)';
  ctx.strokeStyle = PALETTE.GOLD;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.GOLD;
  ctx.fillRect(14, 14, 6, h - 28);

  ctx.fillStyle = PALETTE.CREAM;
  ctx.font = '800 30px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(name, 30, 14);

  ctx.fillStyle = PALETTE.SKY;
  ctx.font = '600 21px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  ctx.fillText(subtitle, 30, 49);
  ctx.restore();
}

export function drawSpeechThoughtBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  tailX: number,
  tailY: number,
  progress: number,
  thought = false
) {
  if (progress <= 0) return;
  const pop = easeOutBack(clamp(progress));
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pop, pop);

  ctx.font = '700 26px "Comic Sans MS", "Chalkboard SE", cursive, sans-serif';
  const lines = wrapLines(ctx, text, 260, 2);
  let maxW = 120;
  for (const l of lines) maxW = Math.max(maxW, ctx.measureText(l).width);
  const w = maxW + 46;
  const h = lines.length * 34 + 34;

  if (thought) {
    // Trailing dots toward tail
    const dx = (tailX - cx) / pop;
    const dy = (tailY - cy) / pop;
    [0.45, 0.68].forEach((f, i) => {
      ctx.beginPath();
      ctx.arc(dx * f, dy * f, 12 - i * 4, 0, Math.PI * 2);
      ctx.fillStyle = PALETTE.WHITE;
      ctx.fill();
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 5;
      ctx.stroke();
    });
  }

  ctx.fillStyle = PALETTE.WHITE;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h / 2, w, h, 24);
  ctx.fill();
  ctx.stroke();

  if (!thought) {
    const dx = clamp((tailX - cx) / pop, -w / 2 + 24, w / 2 - 24);
    const dy = (tailY - cy) / pop;
    ctx.beginPath();
    ctx.moveTo(dx - 16, h / 2 - 2);
    ctx.lineTo(dx + (tailX > cx ? 12 : -12), Math.min(h / 2 + 42, dy));
    ctx.lineTo(dx + 16, h / 2 - 2);
    ctx.closePath();
    ctx.fillStyle = PALETTE.WHITE;
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = PALETTE.INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const startY = -((lines.length - 1) * 32) / 2;
  lines.forEach((l, idx) => ctx.fillText(l, 0, startY + idx * 32));
  ctx.restore();
}

export function drawRedMarkerRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  progress: number
) {
  if (progress <= 0) return;
  const p = clamp(progress);
  ctx.save();
  ctx.strokeStyle = '#D92626';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  const steps = 40;
  const maxStep = Math.floor(steps * p);
  for (let i = 0; i <= maxStep; i++) {
    const a = -Math.PI * 0.65 + (i / steps) * Math.PI * 2.18;
    const wobble = 1 + 0.04 * Math.sin(i * 1.3);
    const px = cx + Math.cos(a) * rx * wobble;
    const py = cy + Math.sin(a) * ry * wobble;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
  ctx.restore();
}

// Draw articulated round-head puppet anchored at feet (x, y)
export function drawChar(
  ctx: CanvasRenderingContext2D,
  cfg: CharConfig,
  st: CharState,
  t: number
) {
  const s = st.scale ?? 1;
  const face = clamp(st.face ?? 0, -1, 1);
  const pose = st.pose ?? 'idle';
  const emotion = st.emotion ?? 'neutral';
  const walk = st.walkPhase ?? 0;
  const slump = clamp(st.slumpAmt ?? 0);
  const skin = SKIN_PRESETS[cfg.skin];

  // Alive motion
  const bob = st.sit ? 1.5 * Math.sin(t * 2.4) : 2 + 2 * Math.sin(t * 3.0);
  const walkBounce = walk > 0 ? Math.abs(Math.sin(walk)) * 7 : 0;
  const headSway = ((1.4 * Math.sin(t * 2.2)) * Math.PI) / 180;
  const blink = (t + (cfg.id === 'twin' ? 1.1 : 0)) % 2.55 > 2.42;

  ctx.save();
  ctx.translate(st.x, st.y);

  // Grounded contact shadow
  const shAlpha = st.shadowAlpha ?? 0.24;
  if (shAlpha > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(24, 22, 27, ${shAlpha})`;
    ctx.beginPath();
    ctx.ellipse(0, 2, 74 * s, 18 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.scale(s * (st.squashX ?? 1), s * (st.squashY ?? 1));
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const inkW = 6;
  const BODY_TOP = -345;
  const BODY_BOT = -128;
  const HEAD_CY = -419;
  const HEAD_R = 100;

  // 1) LEGS
  const drawLeg = (side: -1 | 1) => {
    const hipX = side * 24;
    const hipY = -136 - walkBounce;
    let footX = side * 26;
    let footY = 0;
    let kneeX = hipX + face * 10;
    let kneeY = -68;

    if (st.sit) {
      footX = side * 26 + face * 54;
      footY = -4;
      kneeX = hipX + face * 68;
      kneeY = -122;
    } else if (walk > 0) {
      const ph = walk + (side === 1 ? Math.PI : 0);
      const stride = Math.sin(ph) * 44;
      const lift = Math.max(0, Math.cos(ph)) * 22;
      footX = side * 18 + stride;
      footY = -lift;
      kneeX = (hipX + footX) * 0.5 + (face >= 0 ? 14 : -14);
      kneeY = (hipY + footY) * 0.5 - lift * 0.4;
    }

    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 13;
    ctx.beginPath();
    ctx.moveTo(hipX, hipY);
    ctx.lineTo(kneeX, kneeY);
    ctx.lineTo(footX, footY);
    ctx.stroke();

    // Simple shoe
    ctx.fillStyle = PALETTE.INK;
    ctx.beginPath();
    ctx.ellipse(footX + (face >= 0 ? 10 : -10), footY - 2, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  };

  drawLeg(-1);
  drawLeg(1);

  // Upper body pivot for slump/breathing
  ctx.save();
  ctx.translate(0, -134 - walkBounce);
  ctx.rotate(slump * (face >= 0 ? 0.52 : -0.52));
  ctx.translate(0, 134 - bob);

  // Long hair behind head
  if (cfg.hair === 'long') {
    ctx.fillStyle = cfg.hairColor;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.roundRect(-108, HEAD_CY - 40, 216, 175, 76);
    ctx.fill();
    ctx.stroke();
  }

  // Helper to draw an articulated arm with hand & optional prop
  const drawArm = (side: -1 | 1) => {
    const shX = side * 56;
    const shY = -291;
    let handX = side * 98;
    let handY = -170;
    let elbowX = side * 88;
    let elbowY = -232;
    let hideHand = false;

    const p = pose;
    if (p === 'pockets') {
      handX = side * 58;
      handY = -175;
      elbowX = side * 90;
      elbowY = -232;
      hideHand = true;
    } else if (p === 'present' && side === 1) {
      handX = 165;
      handY = -265;
      elbowX = 112;
      elbowY = -245;
    } else if (p === 'present_left' && side === -1) {
      handX = -165;
      handY = -265;
      elbowX = -112;
      elbowY = -245;
    } else if (p === 'explain') {
      handX = side * 124;
      handY = -245 + (side === 1 ? Math.sin(t * 6) * 14 : 0);
      elbowX = side * 96;
      elbowY = -215;
    } else if (p === 'think' && side === 1) {
      handX = 28 + face * 26;
      handY = -326;
      elbowX = 98;
      elbowY = -236;
    } else if (p === 'celebrate') {
      handX = side * 122;
      handY = -418 + Math.sin(t * 7 + side) * 10;
      elbowX = side * 108;
      elbowY = -345;
    } else if (p === 'shrug') {
      handX = side * 138;
      handY = -278;
      elbowX = side * 92;
      elbowY = -222;
    } else if (p === 'point' && side === (face >= 0 ? 1 : -1)) {
      handX = side * 176;
      handY = -286;
      elbowX = side * 116;
      elbowY = -284;
    } else if (p === 'hips') {
      handX = side * 66;
      handY = -182;
      elbowX = side * 116;
      elbowY = -232;
    } else if (p === 'hold' && side === 1) {
      handX = 112 + face * 18;
      handY = -255;
      elbowX = 95;
      elbowY = -222;
    } else if (p === 'wave' && side === 1) {
      handX = 132 + Math.sin(t * 9) * 18;
      handY = -412;
      elbowX = 104;
      elbowY = -325;
    } else if (p === 'arms_crossed') {
      handX = -side * 36;
      handY = -236;
      elbowX = side * 86;
      elbowY = -234;
    } else if (p === 'facepalm' && side === 1) {
      handX = 10 + face * 20;
      handY = -410;
      elbowX = 92;
      elbowY = -310;
    } else if (p === 'stressed') {
      handX = side * 96;
      handY = -428;
      elbowX = side * 112;
      elbowY = -335;
    } else if (p === 'push' || p === 'reach' || p === 'door_pull') {
      const dir = face >= 0 ? 1 : -1;
      if (side === dir) {
        handX = dir * 165;
        handY = -282 + (p === 'door_pull' ? Math.sin(t * 28) * 10 : 0);
        elbowX = dir * 112;
        elbowY = -275;
      } else {
        handX = dir * 125;
        handY = -248;
        elbowX = dir * 65;
        elbowY = -245;
      }
    } else if (p === 'hug') {
      const dir = face >= 0 ? 1 : -1;
      handX = dir * 135;
      handY = -275;
      elbowX = dir * 82;
      elbowY = -240;
    } else if (p === 'sip' && side === 1) {
      handX = 48 + face * 36;
      handY = -345;
      elbowX = 108;
      elbowY = -248;
    } else if (p === 'pour' && side === 1) {
      handX = 148;
      handY = -305;
      elbowX = 105;
      elbowY = -275;
    } else if (p === 'slump') {
      handX = side * 82;
      handY = -140;
      elbowX = side * 84;
      elbowY = -215;
    } else if (walk > 0 && p === 'idle') {
      const swing = Math.sin(walk + (side === 1 ? 0 : Math.PI)) * 34;
      handX = side * 78 + swing;
      handY = -175;
      elbowX = side * 84 + swing * 0.4;
      elbowY = -232;
    }

    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 12;
    ctx.beginPath();
    ctx.moveTo(shX, shY);
    ctx.quadraticCurveTo(elbowX, elbowY, handX, handY);
    ctx.stroke();

    if (!hideHand) {
      ctx.fillStyle = skin.fill;
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(handX, handY, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Attached hand props
    if (side === 1 && st.handProp) {
      drawHandProp(ctx, st.handProp, handX, handY, face, t);
    }
  };

  // Far arm behind torso if turned
  if (face >= 0) drawArm(-1);
  else drawArm(1);

  // 2) TORSO (rounded pill -84..+84, BODY_TOP..BODY_BOT, radius 68)
  ctx.save();
  ctx.beginPath();
  if (cfg.outfit === 'dress') {
    ctx.moveTo(-64, BODY_TOP);
    ctx.quadraticCurveTo(0, BODY_TOP - 6, 64, BODY_TOP);
    ctx.lineTo(98, BODY_BOT + 24);
    ctx.quadraticCurveTo(0, BODY_BOT + 36, -98, BODY_BOT + 24);
    ctx.closePath();
  } else {
    ctx.roundRect(-84, BODY_TOP, 168, BODY_BOT - BODY_TOP, 68);
  }
  ctx.fillStyle = cfg.torsoColor;
  ctx.fill();

  // Clipped cel shadow on torso
  ctx.save();
  ctx.clip();
  ctx.fillStyle = cfg.torsoShadow;
  ctx.fillRect(face >= 0 ? -98 : 16, BODY_TOP - 10, 82, 260);

  // Outfit details
  if (cfg.outfit === 'suit') {
    // White shirt V
    ctx.fillStyle = PALETTE.WHITE;
    ctx.beginPath();
    ctx.moveTo(-26 + face * 14, BODY_TOP);
    ctx.lineTo(26 + face * 14, BODY_TOP);
    ctx.lineTo(face * 18, BODY_TOP + 88);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Tie
    ctx.fillStyle = cfg.tieColor ?? PALETTE.RED;
    ctx.beginPath();
    ctx.moveTo(-8 + face * 14, BODY_TOP + 8);
    ctx.lineTo(8 + face * 14, BODY_TOP + 8);
    ctx.lineTo(11 + face * 18, BODY_TOP + 82);
    ctx.lineTo(face * 18, BODY_TOP + 102);
    ctx.lineTo(-11 + face * 18, BODY_TOP + 82);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pocket square
    ctx.fillStyle = PALETTE.GOLD;
    ctx.beginPath();
    ctx.moveTo(32 + face * 10, BODY_TOP + 92);
    ctx.lineTo(54 + face * 10, BODY_TOP + 82);
    ctx.lineTo(58 + face * 10, BODY_TOP + 98);
    ctx.lineTo(30 + face * 10, BODY_TOP + 98);
    ctx.closePath();
    ctx.fill();
  } else if (cfg.outfit === 'hoodie') {
    // Hood collar + drawstrings + kangaroo pocket
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(face * 12, BODY_TOP + 10, 42, 0.1, Math.PI - 0.1);
    ctx.stroke();

    ctx.strokeStyle = PALETTE.CREAM;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-14 + face * 14, BODY_TOP + 34);
    ctx.lineTo(-16 + face * 14, BODY_TOP + 86);
    ctx.moveTo(14 + face * 14, BODY_TOP + 34);
    ctx.lineTo(16 + face * 14, BODY_TOP + 86);
    ctx.stroke();

    ctx.fillStyle = cfg.torsoShadow;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(-48 + face * 10, BODY_BOT - 62, 96, 46, 14);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // Torso outline
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = inkW;
  ctx.stroke();
  ctx.restore();

  // Near arm in front of torso
  if (face >= 0) drawArm(1);
  else drawArm(-1);

  // 3) HEAD (round, radius 100, centered at HEAD_CY)
  ctx.save();
  ctx.translate(0, HEAD_CY);
  ctx.rotate(headSway);

  // Head base + clipped cel shadow + optional night rim light
  ctx.beginPath();
  ctx.arc(0, 0, HEAD_R, 0, Math.PI * 2);
  ctx.fillStyle = skin.fill;
  ctx.fill();

  ctx.save();
  ctx.clip();
  // Hard-edged shadow crescent
  ctx.fillStyle = skin.shadow;
  ctx.beginPath();
  ctx.arc(face >= 0 ? -36 : 36, -10, HEAD_R * 1.05, 0, Math.PI * 2);
  ctx.rect(face >= 0 ? -130 : -130, -130, 260, 260);
  // Simpler crisp shadow strip on the far side
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(0, 0, HEAD_R, 0, Math.PI * 2);
  ctx.clip();
  ctx.fillStyle = skin.shadow;
  ctx.beginPath();
  ctx.arc(face >= 0 ? -36 : 36, 12, HEAD_R * 1.02, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = skin.fill;
  ctx.beginPath();
  ctx.arc(face >= 0 ? 18 : -18, -6, HEAD_R * 0.94, 0, Math.PI * 2);
  ctx.fill();

  if (st.rimLight) {
    ctx.strokeStyle = st.rimColor ?? PALETTE.RIM_WARM;
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, HEAD_R - 4, face >= 0 ? -Math.PI * 0.45 : Math.PI * 0.55, face >= 0 ? Math.PI * 0.45 : Math.PI * 1.45);
    ctx.stroke();
  }
  ctx.restore();

  // Head ink outline
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = inkW;
  ctx.beginPath();
  ctx.arc(0, 0, HEAD_R, 0, Math.PI * 2);
  ctx.stroke();

  // 4) FACE (3/4 turn: fx = face * 40, far eye foreshortened by 1 - 0.3*|face|)
  const fx = face * 40;
  const eyeY = -6;
  const farScale = 1 - 0.3 * Math.abs(face);
  const leftScale = face > 0 ? farScale : 1;
  const rightScale = face < 0 ? farScale : 1;

  const drawEye = (ex: number, sX: number) => {
    ctx.save();
    ctx.translate(ex, eyeY);
    ctx.scale(sX, 1);
    if (blink || emotion === 'tired') {
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-11, 2);
      ctx.lineTo(11, 2);
      ctx.stroke();
    } else if (emotion === 'shocked') {
      ctx.fillStyle = PALETTE.WHITE;
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.INK;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (emotion === 'smug' || emotion === 'confident') {
      ctx.fillStyle = PALETTE.INK;
      ctx.beginPath();
      ctx.ellipse(0, 2, 9, 6, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-11, -3);
      ctx.lineTo(11, -3);
      ctx.stroke();
    } else {
      const r = emotion === 'excited' || emotion === 'greedy' ? 10.5 : 8.5;
      ctx.fillStyle = PALETTE.INK;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      // Eye catchlight
      ctx.fillStyle = PALETTE.WHITE;
      ctx.beginPath();
      ctx.arc(-2.5, -3, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawEye(fx - 26, leftScale);
  drawEye(fx + 26, rightScale);

  // Glasses
  if (cfg.glasses) {
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.arc(fx - 26, eyeY, 19, 0, Math.PI * 2);
    ctx.moveTo(fx - 7, eyeY);
    ctx.lineTo(fx + 7, eyeY);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(fx + 26, eyeY, 19, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Brows
  let browTilt = 0;
  let browDrop = 0;
  if (emotion === 'angry' || emotion === 'smug') {
    browTilt = 8;
    browDrop = 4;
  } else if (emotion === 'worried' || emotion === 'sad' || emotion === 'nervous') {
    browTilt = -7;
    browDrop = -2;
  } else if (emotion === 'shocked' || emotion === 'excited') {
    browDrop = -11;
  }
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5.5;
  ctx.beginPath();
  ctx.moveTo(fx - 38, eyeY - 22 + browDrop - browTilt * 0.5);
  ctx.lineTo(fx - 14, eyeY - 22 + browDrop + browTilt * 0.5);
  ctx.moveTo(fx + 14, eyeY - 22 + browDrop + browTilt * 0.5);
  ctx.lineTo(fx + 38, eyeY - 22 + browDrop - browTilt * 0.5);
  ctx.stroke();

  // Moustache / beard
  if (cfg.moustache) {
    ctx.fillStyle = cfg.hairColor;
    ctx.beginPath();
    ctx.ellipse(fx - 9, 25, 13, 6, -0.2, 0, Math.PI * 2);
    ctx.ellipse(fx + 9, 25, 13, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Static Mouth (ONLY driven by emotional beats, NEVER speech/RMS)
  const mouthY = 38;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5.5;
  if (emotion === 'happy' || emotion === 'excited') {
    ctx.fillStyle = '#9E2A2B';
    ctx.beginPath();
    ctx.arc(fx, mouthY - 6, 22, 0.1, Math.PI - 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (emotion === 'smile' || emotion === 'calm' || emotion === 'confident') {
    ctx.beginPath();
    ctx.arc(fx, mouthY - 8, 19, 0.25, Math.PI - 0.25);
    ctx.stroke();
  } else if (emotion === 'smug') {
    ctx.beginPath();
    ctx.moveTo(fx - 14, mouthY);
    ctx.quadraticCurveTo(fx + 6, mouthY + 6, fx + 20, mouthY - 8);
    ctx.stroke();
  } else if (emotion === 'shocked') {
    ctx.fillStyle = '#4A181D';
    ctx.beginPath();
    ctx.ellipse(fx, mouthY + 4, 12, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (emotion === 'sad' || emotion === 'worried' || emotion === 'angry' || emotion === 'nervous') {
    ctx.beginPath();
    ctx.arc(fx, mouthY + 14, 17, Math.PI + 0.35, -0.35);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(fx - 14, mouthY);
    ctx.lineTo(fx + 14, mouthY);
    ctx.stroke();
  }

  // 5) HAIR
  ctx.fillStyle = cfg.hairColor;
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = inkW;
  if (cfg.hair === 'short') {
    ctx.beginPath();
    ctx.arc(0, -14, HEAD_R + 4, Math.PI * 1.05, -0.05);
    ctx.quadraticCurveTo(30, -56, -24, -46);
    ctx.quadraticCurveTo(-76, -56, -HEAD_R - 2, -14);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hair === 'slick') {
    ctx.beginPath();
    ctx.arc(0, -16, HEAD_R + 6, Math.PI * 1.02, -0.02);
    ctx.quadraticCurveTo(45, -72, 12, -52);
    ctx.quadraticCurveTo(-50, -68, -HEAD_R - 4, -14);
    ctx.fill();
    ctx.stroke();
    // Slick highlight arc
    ctx.strokeStyle = 'rgba(255,255,255,0.28)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(-8, -32, 68, Math.PI * 1.15, Math.PI * 1.75);
    ctx.stroke();
  } else if (cfg.hair === 'bald') {
    ctx.beginPath();
    ctx.arc(-HEAD_R + 4, -8, 18, Math.PI * 0.5, Math.PI * 1.5);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(HEAD_R - 4, -8, 18, -Math.PI * 0.5, Math.PI * 0.5);
    ctx.fill();
    ctx.stroke();
  }

  // Hat
  if (cfg.hat === 'fedora') {
    ctx.fillStyle = cfg.hatColor ?? '#2B2B35';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.roundRect(-64, -138, 128, 56, 16);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#8C1D24';
    ctx.fillRect(-62, -98, 124, 14);
    ctx.fillStyle = cfg.hatColor ?? '#2B2B35';
    ctx.beginPath();
    ctx.ellipse(0, -82, 114, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (cfg.hat === 'cap') {
    ctx.fillStyle = cfg.hatColor ?? '#1B2D52';
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = inkW;
    ctx.beginPath();
    ctx.arc(0, -48, 86, Math.PI, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(face >= 0 ? 52 : -52, -48, 64, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.GOLD;
    ctx.beginPath();
    ctx.arc(face * 18, -82, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Sweat drop for nervous/worried/embarrassed
  if (emotion === 'nervous' || emotion === 'worried' || emotion === 'embarrassed') {
    const dropY = ((t * 55) % 42) - 45;
    ctx.fillStyle = PALETTE.SKY;
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(74, dropY - 14);
    ctx.quadraticCurveTo(88, dropY + 4, 74, dropY + 12);
    ctx.quadraticCurveTo(60, dropY + 4, 74, dropY - 14);
    ctx.fill();
    ctx.stroke();
  }

  // 4-point star sparkle for excited/greedy
  if (emotion === 'excited' || emotion === 'greedy') {
    const sp = 1 + 0.2 * Math.sin(t * 9);
    const drawStar = (sx: number, sy: number, r: number) => {
      ctx.save();
      ctx.translate(sx, sy);
      ctx.scale(sp, sp);
      ctx.fillStyle = PALETTE.GOLD;
      ctx.strokeStyle = PALETTE.INK;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r : r * 0.3;
        if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
        else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    };
    drawStar(-96, -78, 20);
    drawStar(98, -68, 15);
  }

  ctx.restore(); // end head
  ctx.restore(); // end upper body
  ctx.restore(); // end char
}

function drawHandProp(
  ctx: CanvasRenderingContext2D,
  prop: NonNullable<CharState['handProp']>,
  hx: number,
  hy: number,
  face: number,
  _t: number
) {
  ctx.save();
  ctx.translate(hx, hy);
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  if (prop === 'swab') {
    ctx.rotate(-0.5);
    ctx.strokeStyle = PALETTE.WHITE;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(0, 10);
    ctx.lineTo(0, -68);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.INK;
    ctx.lineWidth = 3;
    ctx.strokeRect(-3, -68, 6, 78);
    ctx.fillStyle = PALETTE.WHITE;
    ctx.beginPath();
    ctx.ellipse(0, -76, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (prop === 'phone') {
    ctx.fillStyle = '#1E2430';
    ctx.beginPath();
    ctx.roundRect(-18, -56, 36, 66, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.SKY;
    ctx.fillRect(-13, -48, 26, 48);
  } else if (prop === 'bag' || prop === 'briefcase') {
    const isBrief = prop === 'briefcase';
    ctx.fillStyle = isBrief ? '#3B281E' : '#8C5A3C';
    ctx.beginPath();
    ctx.roundRect(-36, 8, 72, 54, 8);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 8, 16, Math.PI, 0);
    ctx.stroke();
    if (isBrief) {
      ctx.fillStyle = PALETTE.GOLD;
      ctx.fillRect(-12, 22, 24, 8);
    }
  } else if (prop === 'wine') {
    ctx.fillStyle = 'rgba(235,245,255,0.65)';
    ctx.beginPath();
    ctx.moveTo(-16, -54);
    ctx.lineTo(16, -54);
    ctx.quadraticCurveTo(18, -22, 0, -20);
    ctx.quadraticCurveTo(-18, -22, -16, -54);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#7A1228';
    ctx.beginPath();
    ctx.moveTo(-13, -40);
    ctx.lineTo(13, -40);
    ctx.quadraticCurveTo(14, -23, 0, -22);
    ctx.quadraticCurveTo(-14, -23, -13, -40);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0, -20);
    ctx.lineTo(0, 8);
    ctx.moveTo(-14, 8);
    ctx.lineTo(14, 8);
    ctx.stroke();
  } else if (prop === 'decanter') {
    ctx.rotate(face >= 0 ? 0.55 : -0.55);
    ctx.fillStyle = '#521121';
    ctx.beginPath();
    ctx.roundRect(-22, -62, 44, 68, 16);
    ctx.fill();
    ctx.stroke();
  } else if (prop === 'dna_paper') {
    ctx.fillStyle = PALETTE.CREAM;
    ctx.beginPath();
    ctx.rect(-24, -56, 48, 62);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = PALETTE.RED;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-14, -36);
    ctx.lineTo(14, -36);
    ctx.moveTo(-14, -22);
    ctx.lineTo(10, -22);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawNewspaperDoc(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rot: number,
  ringProg: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  // Soft layered shadow
  ctx.fillStyle = 'rgba(24,22,27,0.22)';
  ctx.fillRect(-350 + 14, -260 + 18, 700, 520);

  ctx.fillStyle = '#F7F1E1';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 6;
  ctx.fillRect(-350, -260, 700, 520);
  ctx.strokeRect(-350, -260, 700, 520);

  // Masthead
  ctx.fillStyle = PALETTE.INK;
  ctx.fillRect(-322, -236, 644, 58);
  ctx.fillStyle = PALETTE.CREAM;
  ctx.font = '900 32px Impact, "Arial Black", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('SON DAKİKA GAZETESİ', 0, -206);

  // Headline
  ctx.fillStyle = PALETTE.RED;
  ctx.font = '900 44px Impact, "Arial Black", sans-serif';
  ctx.fillText('MİLYARDER VARİS ÖLDÜ!', 0, -135);

  // Photo box
  ctx.fillStyle = '#CBD5E1';
  ctx.strokeStyle = PALETTE.INK;
  ctx.lineWidth = 5;
  ctx.fillRect(-318, -86, 260, 220);
  ctx.strokeRect(-318, -86, 260, 220);
  // Stick silhouette in photo
  ctx.fillStyle = PALETTE.INK;
  ctx.beginPath();
  ctx.arc(-188, -14, 40, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.roundRect(-224, 34, 72, 88, 28);
  ctx.fill();

  // Text lines
  ctx.fillStyle = '#52525B';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(-32, -78 + i * 36, i === 5 ? 210 : 340, 16);
  }

  // Sub-box
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(-318, 158, 636, 68);
  ctx.fillStyle = PALETTE.INK;
  ctx.font = '800 24px -apple-system, sans-serif';
  ctx.fillText('SERVET VE BORÇLAR YENİ KİMLİĞE DEVREDİLDİ', 0, 194);

  if (ringProg > 0) {
    drawRedMarkerRing(ctx, 0, -135, 290, 48, ringProg);
  }
  ctx.restore();
}
