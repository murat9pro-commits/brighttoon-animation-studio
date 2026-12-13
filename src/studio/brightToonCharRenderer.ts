import { clamp } from './charAndProps';

const INK = '#231A16';

export type BrightToonRole =
  | 'mert'
  | 'defne'
  | 'aras'
  | 'can'
  | 'selin_hoca'
  | 'mudur'
  | 'anne'
  | 'misafir_cocuk'
  | 'baba'
  | 'berkecan';

export type BrightToonEmotion =
  | 'happy'
  | 'excited'
  | 'shocked'
  | 'sad'
  | 'scheming'
  | 'sleeping'
  | 'angry'
  | 'thinking';

export type BrightToonArmPose =
  | 'idle'
  | 'desk_rest'
  | 'hands_up'
  | 'hands_cheeks'
  | 'arms_crossed'
  | 'wave'
  | 'point'
  | 'hold_prop'
  | 'think_chin'
  | 'hands_hips'
  | 'slipper_raise'
  | 'clap'
  | 'whisper'
  | 'shove'
  | 'shield'
  | 'reach_shoulder'
  | 'head_hold';

export interface BrightToonCharOpts {
  scale?: number;
  facing?: 1 | -1;
  lookX?: number;
  lookY?: number;
  emo?: BrightToonEmotion;
  armPose?: BrightToonArmPose;
  talking?: boolean;
  seated?: boolean;
  walking?: boolean;
  sweat?: boolean;
  angelHalo?: boolean;
  blinkSeed?: number;
  bodyLean?: number;
  headTilt?: number;
  jumpY?: number;
  squashX?: number;
  squashY?: number;
  walkPhase?: number;
  bagStrap?: boolean;
}

interface RolePalette {
  skin: string;
  skinShadow: string;
  hair: string;
  hairDark: string;
  iris: string;
  torso: string;
  torsoDark: string;
  torsoAccent: string;
  collar: string;
  pants: string;
  shoes: string;
  cheekColor: string;
  hasFreckles?: boolean;
}

const ROLE_PALETTES: Record<BrightToonRole, RolePalette> = {
  mert: {
    skin: '#F7D2B4',
    skinShadow: '#E5B48F',
    hair: '#3E271E',
    hairDark: '#291812',
    iris: '#3E2A1E',
    torso: '#2D6CDF',
    torsoDark: '#1E4EA8',
    torsoAccent: '#F8D44C',
    collar: '#FFFFFF',
    pants: '#2B3E58',
    shoes: '#3B495E',
    cheekColor: 'rgba(238, 134, 134, 0.45)',
  },
  defne: {
    skin: '#FAD9BE',
    skinShadow: '#E8BC99',
    hair: '#693E2A',
    hairDark: '#4D2B1C',
    iris: '#423026',
    torso: '#249E92',
    torsoDark: '#197A70',
    torsoAccent: '#F2FBF9',
    collar: '#FFFFFF',
    pants: '#34445B',
    shoes: '#526075',
    cheekColor: 'rgba(240, 128, 136, 0.5)',
    hasFreckles: true,
  },
  aras: {
    skin: '#F9DBBF',
    skinShadow: '#E6BE9B',
    hair: '#D6A84A',
    hairDark: '#B3852D',
    iris: '#3B4C5E',
    torso: '#253B59',
    torsoDark: '#192940',
    torsoAccent: '#A63A3A',
    collar: '#FFFFFF',
    pants: '#2E3A4D',
    shoes: '#1D2430',
    cheekColor: 'rgba(236, 140, 140, 0.32)',
  },
  can: {
    skin: '#F0C39E',
    skinShadow: '#DDA980',
    hair: '#2A1E19',
    hairDark: '#19110E',
    iris: '#2B211C',
    torso: '#3E9141',
    torsoDark: '#2C6E2E',
    torsoAccent: '#DCFCE7',
    collar: '#FFFFFF',
    pants: '#28364A',
    shoes: '#3B485C',
    cheekColor: 'rgba(232, 128, 128, 0.42)',
  },
  selin_hoca: {
    skin: '#F7D4B8',
    skinShadow: '#E4B793',
    hair: '#241B18',
    hairDark: '#150F0D',
    iris: '#362720',
    torso: '#C67E2F',
    torsoDark: '#A1621F',
    torsoAccent: '#FEF3C7',
    collar: '#FFFFFF',
    pants: '#2B3F5E',
    shoes: '#472B1C',
    cheekColor: 'rgba(238, 136, 140, 0.4)',
  },
  mudur: {
    skin: '#EDC2A1',
    skinShadow: '#D9A782',
    hair: '#8A99AD',
    hairDark: '#64748B',
    iris: '#334155',
    torso: '#37465B',
    torsoDark: '#253142',
    torsoAccent: '#5B3A9E',
    collar: '#F8FAFC',
    pants: '#1E293B',
    shoes: '#111827',
    cheekColor: 'rgba(225, 130, 130, 0.3)',
  },
  anne: {
    skin: '#FADAC0',
    skinShadow: '#E8BC9A',
    hair: '#5A3122',
    hairDark: '#3E1F14',
    iris: '#3B281E',
    torso: '#E15B64',
    torsoDark: '#B83D47',
    torsoAccent: '#FDE68A',
    collar: '#FFFBEB',
    pants: '#2B3F5E',
    shoes: '#991B1B',
    cheekColor: 'rgba(242, 126, 132, 0.45)',
  },
  misafir_cocuk: {
    skin: '#F8D4B4',
    skinShadow: '#E6B790',
    hair: '#C46427',
    hairDark: '#9A4614',
    iris: '#2E231D',
    torso: '#F59E0B',
    torsoDark: '#D97706',
    torsoAccent: '#FEF3C7',
    collar: '#FFFFFF',
    pants: '#334155',
    shoes: '#DC2626',
    cheekColor: 'rgba(240, 128, 128, 0.44)',
    hasFreckles: true,
  },
  baba: {
    skin: '#F0C5A3',
    skinShadow: '#DBA983',
    hair: '#4B362C',
    hairDark: '#2E2019',
    iris: '#33251D',
    torso: '#1E4E68',
    torsoDark: '#133649',
    torsoAccent: '#E2E8F0',
    collar: '#F8FAFC',
    pants: '#1F2937',
    shoes: '#271E19',
    cheekColor: 'rgba(220, 128, 128, 0.34)',
  },
  berkecan: {
    skin: '#F6CCA8',
    skinShadow: '#E0AE85',
    hair: '#1D191B',
    hairDark: '#0F0D0E',
    iris: '#261C17',
    torso: '#DC2626',
    torsoDark: '#991B1B',
    torsoAccent: '#18181B',
    collar: '#FFFFFF',
    pants: '#1E293B',
    shoes: '#F8FAFC',
    cheekColor: 'rgba(232, 128, 128, 0.36)',
  },
};

function drawCartoonHand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale: number,
  skin: string,
  skinShadow: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.fillStyle = skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.1;
  // Palm + subtle thumb bump (natural cartoon hand, not a raw ball)
  ctx.beginPath();
  ctx.ellipse(0, 0, 10.5, 11.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-7, -3, 4.2, 6.2, -0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Subtle palm crease
  ctx.strokeStyle = skinShadow;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.arc(1, 2, 4.5, 0.3, Math.PI - 0.3);
  ctx.stroke();
  ctx.restore();
}

function drawDocumentProp(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 3.5) * 0.04 - 0.1);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-22, -28, 44, 56, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(8, -11, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#CBD5E1';
  ctx.fillRect(-14, 3, 28, 4.5);
  ctx.fillRect(-14, 12, 22, 4.5);
  ctx.restore();
}

function traceSculptedHeadPath(ctx: CanvasRenderingContext2D, headY: number) {
  // Natural animated cartoon head: slightly fuller rounded cheeks & soft tapered chin
  ctx.beginPath();
  ctx.moveTo(0, headY - 68);
  ctx.bezierCurveTo(46, headY - 68, 70, headY - 36, 68, headY + 4);
  ctx.bezierCurveTo(66, headY + 44, 38, headY + 66, 0, headY + 67);
  ctx.bezierCurveTo(-38, headY + 66, -66, headY + 44, -68, headY + 4);
  ctx.bezierCurveTo(-70, headY - 36, -46, headY - 68, 0, headY - 68);
  ctx.closePath();
}

export function drawBrightToonChar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  role: BrightToonRole,
  opts: BrightToonCharOpts,
  t: number
) {
  const pal = ROLE_PALETTES[role];
  const scale = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const lookDirX = opts.lookX ?? facing * 0.35;
  const lookDirY = opts.lookY ?? 0;
  const emo = opts.emo ?? 'happy';
  const armPose = opts.armPose ?? (opts.seated ? 'desk_rest' : 'idle');
  const talking = opts.talking ?? false;
  const seated = opts.seated ?? false;
  const walking = opts.walking ?? false;
  const blinkSeed = opts.blinkSeed ?? role.charCodeAt(0) * 0.71;
  const bodyLean = opts.bodyLean ?? 0;
  const headTilt = opts.headTilt ?? 0;
  const jumpY = opts.jumpY ?? 0;
  const squashX = opts.squashX ?? 1;
  const squashY = opts.squashY ?? 1;
  const wPhase = opts.walkPhase ?? t * 9.5 + blinkSeed;

  const bodyH =
    role === 'selin_hoca' || role === 'mudur' || role === 'anne' || role === 'baba'
      ? 124
      : role === 'berkecan'
        ? 118
        : role === 'misafir_cocuk'
          ? 104
          : 112;
  const legH = seated ? 14 : role === 'misafir_cocuk' ? 68 : role === 'baba' || role === 'berkecan' ? 80 : 76;

  const walkBob = walking ? Math.abs(Math.sin(wPhase)) * 6.5 : 0;
  const breathe = Math.sin(t * 2.5 + blinkSeed) * 1.6;
  const talkBounce = talking ? Math.sin(t * 13 + blinkSeed) * 2.1 : 0;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft floor contact oval (stays grounded on floor & shrinks as character jumps!)
  if (!seated) {
    const shScale = clamp(1 - jumpY / 180, 0.45, 1);
    ctx.fillStyle = `rgba(28, 20, 15, ${(0.16 * shScale).toFixed(2)})`;
    ctx.beginPath();
    ctx.ellipse(0, 1, 50 * shScale, 9.5 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.translate(0, -walkBob - jumpY);
  ctx.scale(squashX, squashY);

  const footY = -4;
  const hipY = footY - legH;
  const torsoTop = hipY - bodyH + breathe + talkBounce;
  const headY = torsoTop - 68;
  const shoulderY = torsoTop + 18;
  const sleeveColor = role === 'aras' ? '#FFFFFF' : pal.torso;
  const sleeveCuffColor = role === 'aras' ? '#FFFFFF' : pal.torsoDark;

  // 1) Sculpted Cartoon Legs & Shoes (standing)
  if (!seated) {
    const stepL = walking ? Math.sin(wPhase) * 13 : 0;
    const stepR = walking ? -Math.sin(wPhase) * 13 : 0;

    if (role === 'selin_hoca') {
      // Skirt hem + sleek legs
      [
        { lx: -16, dy: stepL },
        { lx: 16, dy: stepR },
      ].forEach(({ lx, dy }) => {
        ctx.fillStyle = pal.skin;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.roundRect(lx - 9, hipY - 4, 18, legH * 0.72 + dy * 0.4, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = pal.shoes;
        ctx.beginPath();
        ctx.ellipse(lx + facing * 4, footY - 4 + dy * 0.45, 17, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      });

      // Skirt
      ctx.fillStyle = pal.pants;
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.3;
      ctx.beginPath();
      ctx.moveTo(-40, hipY - 12);
      ctx.lineTo(40, hipY - 12);
      ctx.lineTo(46, hipY + 34);
      ctx.quadraticCurveTo(0, hipY + 39, -46, hipY + 34);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      [
        { lx: -18, dy: stepL },
        { lx: 18, dy: stepR },
      ].forEach(({ lx, dy }) => {
        // Tapered cartoon trouser leg
        ctx.fillStyle = pal.pants;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.3;
        ctx.beginPath();
        ctx.moveTo(lx - 13, hipY - 8);
        ctx.lineTo(lx + 13, hipY - 8);
        ctx.lineTo(lx + 10.5, footY - 10 + dy * 0.4);
        ctx.lineTo(lx - 10.5, footY - 10 + dy * 0.4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        // Rounded sneaker with subtle sole
        ctx.fillStyle = pal.shoes;
        ctx.beginPath();
        ctx.moveTo(lx - 13, footY - 1 + dy * 0.45);
        ctx.quadraticCurveTo(lx + facing * 4, footY - 22 + dy * 0.45, lx + 18 * facing + (facing === -1 ? -4 : 0), footY - 1 + dy * 0.45);
        ctx.ellipse(lx + facing * 3, footY - 4 + dy * 0.45, 18, 9.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(lx - 12 + facing * 2, footY - 1 + dy * 0.45, 29, 4);
        ctx.strokeRect(lx - 12 + facing * 2, footY - 1 + dy * 0.45, 29, 4);
      });
    }
  }

  // Rotate upper body + head around hip pivot for dynamic leaning/lunging/recoiling!
  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(bodyLean);
  ctx.translate(0, -hipY);

  // Optional School Backpack behind torso
  if (opts.bagStrap) {
    ctx.fillStyle = role === 'mert' ? '#1E3A8A' : role === 'can' ? '#166534' : '#9F1239';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-facing * 38 - 18, torsoTop + 10, 36, 74, 12);
    ctx.fill();
    ctx.stroke();
  }

  // 2) Back Hair Volume (Defne & Selin Hoca)
  if (role === 'defne') {
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    // Soft flowing side ponytail
    ctx.beginPath();
    ctx.moveTo(46, headY - 34);
    ctx.bezierCurveTo(86, headY - 36, 94, headY + 12, 72, headY + 34);
    ctx.bezierCurveTo(58, headY + 26, 56, headY + 2, 46, headY - 16);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute hair band
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(54, headY - 25, 7, 10, 0.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'selin_hoca') {
    // Layered curved bob
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.moveTo(-68, headY - 24);
    ctx.bezierCurveTo(-82, headY + 18, -76, headY + 58, -48, headY + 68);
    ctx.lineTo(48, headY + 68);
    ctx.bezierCurveTo(76, headY + 58, 82, headY + 18, 68, headY - 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'anne') {
    // Classic warm mom top bun + soft hair volume
    ctx.fillStyle = pal.hair;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.arc(0, headY - 76, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Scrunchie band around bun
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.ellipse(0, headY - 56, 21, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // 3) Helper for Tapered Cartoon Sleeves with Wrist Cuffs
  const drawNaturalSleeve = (
    sx: number,
    sy: number,
    ex: number,
    ey: number,
    cx: number,
    cy: number
  ) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 23;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();

    ctx.strokeStyle = sleeveColor;
    ctx.lineWidth = 16.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(cx, cy, ex, ey);
    ctx.stroke();

    // Subtle sleeve cuff accent at wrist
    const ang = Math.atan2(ey - cy, ex - cx);
    ctx.save();
    ctx.translate(ex, ey);
    ctx.rotate(ang);
    ctx.fillStyle = sleeveCuffColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.roundRect(-5, -9, 7, 18, 3);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  };

  // Back/side arm poses
  if (armPose === 'idle') {
    const swing = walking
      ? Math.sin(wPhase) * 26
      : talking
        ? Math.sin(t * 7.5 + blinkSeed) * 14
        : Math.sin(t * 2.5 + blinkSeed) * 3;
    const talkLift = talking ? -14 - Math.abs(Math.sin(t * 6.5)) * 14 : 0;
    drawNaturalSleeve(-39, shoulderY, -51 + swing * 0.65, hipY - 12 + talkLift * 0.4, -55, shoulderY + 28);
    drawNaturalSleeve(39, shoulderY, 51 - swing * 0.65, hipY - 12 + talkLift, 55, shoulderY + 28);
    drawCartoonHand(ctx, -52 + swing * 0.65, hipY - 6 + talkLift * 0.4, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 52 - swing * 0.65, hipY - 6 + talkLift, -0.15, 0.95, pal.skin, pal.skinShadow);
  } else if (armPose === 'desk_rest') {
    drawNaturalSleeve(-39, shoulderY, -28, hipY + 1, -49, shoulderY + 26);
    drawNaturalSleeve(39, shoulderY, 28, hipY + 1, 49, shoulderY + 26);
  } else if (armPose === 'hands_up') {
    const bob = Math.sin(t * 8 + blinkSeed) * 6;
    drawNaturalSleeve(-39, shoulderY, -64, torsoTop - 34 + bob, -64, shoulderY - 8);
    drawNaturalSleeve(39, shoulderY, 64, torsoTop - 34 - bob, 64, shoulderY - 8);
    drawCartoonHand(ctx, -66, torsoTop - 38 + bob, -0.3, 1.0, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 66, torsoTop - 38 - bob, 0.3, 1.0, pal.skin, pal.skinShadow);
  } else if (armPose === 'wave') {
    const waveOff = Math.sin(t * 9.5) * 12;
    drawNaturalSleeve(-39, shoulderY, -51, hipY - 12, -53, shoulderY + 32);
    drawCartoonHand(ctx, -52, hipY - 6, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawNaturalSleeve(
      39,
      shoulderY,
      68 + waveOff * 0.35,
      torsoTop - 28 + waveOff * 0.25,
      63,
      shoulderY - 8
    );
    drawCartoonHand(
      ctx,
      70 + waveOff * 0.35,
      torsoTop - 33 + waveOff * 0.25,
      0.25,
      1.0,
      pal.skin,
      pal.skinShadow
    );
  } else if (armPose === 'point') {
    const jab = talking ? Math.sin(t * 10) * 8 : 0;
    drawNaturalSleeve(-39, shoulderY, -51, hipY - 12, -53, shoulderY + 32);
    drawCartoonHand(ctx, -52, hipY - 6, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawNaturalSleeve(39 * facing, shoulderY, (78 + jab) * facing, shoulderY - 10, 58 * facing, shoulderY + 6);
    drawCartoonHand(ctx, (83 + jab) * facing, shoulderY - 11, facing * 0.4, 0.95, pal.skin, pal.skinShadow);
  } else if (armPose === 'hold_prop') {
    drawNaturalSleeve(-39, shoulderY, -51, hipY - 12, -53, shoulderY + 32);
    drawCartoonHand(ctx, -52, hipY - 6, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawNaturalSleeve(39, shoulderY, 66, shoulderY + 12, 56, shoulderY + 24);
    drawDocumentProp(ctx, 82, shoulderY - 2, t);
    drawCartoonHand(ctx, 68, shoulderY + 12, -0.2, 0.95, pal.skin, pal.skinShadow);
  } else if (armPose === 'hands_hips') {
    drawNaturalSleeve(-39, shoulderY, -42, hipY - 16, -68, shoulderY + 20);
    drawNaturalSleeve(39, shoulderY, 42, hipY - 16, 68, shoulderY + 20);
    drawCartoonHand(ctx, -40, hipY - 15, 0.35, 0.92, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 40, hipY - 15, -0.35, 0.92, pal.skin, pal.skinShadow);
  } else if (armPose === 'clap') {
    const clapDist = Math.abs(Math.sin(t * 12 + blinkSeed)) * 22;
    drawNaturalSleeve(-39, shoulderY, -12 - clapDist, shoulderY + 12, -58, shoulderY + 22);
    drawNaturalSleeve(39, shoulderY, 12 + clapDist, shoulderY + 12, 58, shoulderY + 22);
    drawCartoonHand(ctx, -10 - clapDist, shoulderY + 12, 0.3, 0.95, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 10 + clapDist, shoulderY + 12, -0.3, 0.95, pal.skin, pal.skinShadow);
  } else if (armPose === 'whisper') {
    drawNaturalSleeve(-39 * facing, shoulderY, -46 * facing, hipY - 14, -52 * facing, shoulderY + 28);
    drawCartoonHand(ctx, -47 * facing, hipY - 9, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawNaturalSleeve(39 * facing, shoulderY, 18 * facing, headY + 34, 58 * facing, shoulderY + 6);
    drawCartoonHand(ctx, 16 * facing, headY + 31, facing * 0.45, 0.92, pal.skin, pal.skinShadow);
  } else if (armPose === 'shove') {
    const push = Math.sin(t * 8) * 6;
    drawNaturalSleeve(-34 * facing, shoulderY, (72 + push) * facing, shoulderY + 6, 30 * facing, shoulderY + 24);
    drawNaturalSleeve(39 * facing, shoulderY, (86 + push) * facing, shoulderY - 4, 62 * facing, shoulderY + 10);
    drawCartoonHand(ctx, (74 + push) * facing, shoulderY + 6, facing * 0.2, 0.95, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, (89 + push) * facing, shoulderY - 4, facing * 0.25, 0.98, pal.skin, pal.skinShadow);
  } else if (armPose === 'shield') {
    drawNaturalSleeve(-39, shoulderY, -78, shoulderY - 6, -62, shoulderY + 14);
    drawNaturalSleeve(39, shoulderY, 78, shoulderY - 6, 62, shoulderY + 14);
    drawCartoonHand(ctx, -82, shoulderY - 7, -0.35, 1.0, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 82, shoulderY - 7, 0.35, 1.0, pal.skin, pal.skinShadow);
  } else if (armPose === 'reach_shoulder') {
    drawNaturalSleeve(-39 * facing, shoulderY, -48 * facing, hipY - 14, -52 * facing, shoulderY + 28);
    drawCartoonHand(ctx, -49 * facing, hipY - 9, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawNaturalSleeve(39 * facing, shoulderY, 92 * facing, shoulderY + 6, 66 * facing, shoulderY + 14);
    drawCartoonHand(ctx, 96 * facing, shoulderY + 6, facing * 0.25, 0.98, pal.skin, pal.skinShadow);
  } else if (armPose === 'head_hold') {
    const tremble = Math.sin(t * 16) * 2.5;
    drawNaturalSleeve(-39, shoulderY, -54 + tremble, headY - 26, -70, shoulderY - 10);
    drawNaturalSleeve(39, shoulderY, 54 - tremble, headY - 26, 70, shoulderY - 10);
    drawCartoonHand(ctx, -52 + tremble, headY - 30, -0.5, 0.95, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 52 - tremble, headY - 30, 0.5, 0.95, pal.skin, pal.skinShadow);
  } else if (armPose === 'slipper_raise') {
    const shake = Math.sin(t * 18) * 5;
    drawNaturalSleeve(-39 * facing, shoulderY, -44 * facing, hipY - 16, -66 * facing, shoulderY + 20);
    drawCartoonHand(ctx, -42 * facing, hipY - 15, 0.35 * facing, 0.92, pal.skin, pal.skinShadow);
    const sx = 64 * facing + shake * 0.4;
    const sy = torsoTop - 36 + shake * 0.3;
    drawNaturalSleeve(39 * facing, shoulderY, sx, sy, 62 * facing, shoulderY - 6);
    // Red Turkish Mom Slipper (Anne Terligi!)
    ctx.save();
    ctx.translate(sx + 8 * facing, sy - 12);
    ctx.rotate(facing * 0.45);
    ctx.fillStyle = '#DC2626';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 14, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#F8FAFC';
    ctx.beginPath();
    ctx.roundRect(-12, -8, 24, 13, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    drawCartoonHand(ctx, sx, sy, facing * 0.25, 0.98, pal.skin, pal.skinShadow);
  }

  // 4) Sculpted Organic Cartoon Torso (sloped shoulders, tapered waist/hem — NOT a raw pill!)
  ctx.fillStyle = pal.torso;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-30, torsoTop);
  ctx.quadraticCurveTo(0, torsoTop - 3, 30, torsoTop);
  ctx.bezierCurveTo(44, torsoTop + 3, 47, torsoTop + 26, 44, hipY - 10);
  ctx.quadraticCurveTo(43, hipY + 2, 34, hipY + 3);
  ctx.lineTo(-34, hipY + 3);
  ctx.quadraticCurveTo(-43, hipY + 2, -44, hipY - 10);
  ctx.bezierCurveTo(-47, torsoTop + 26, -44, torsoTop + 3, -30, torsoTop);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Bottom hem/waistband line for garment structure
  if (role === 'mert' || role === 'can' || role === 'defne') {
    ctx.fillStyle = pal.torsoDark;
    ctx.beginPath();
    ctx.roundRect(-41, hipY - 10, 82, 13, 5);
    ctx.fill();
    ctx.stroke();
  }

  // Garment details
  if (role === 'mert' || role === 'can') {
    // Hoodie collar cowl + kangaroo pocket + drawstrings
    ctx.fillStyle = pal.torsoDark;
    ctx.beginPath();
    ctx.ellipse(0, torsoTop + 6, 26, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (role === 'mert') {
      // Crisp varsity chest band
      ctx.fillStyle = pal.torsoAccent;
      ctx.fillRect(-42, torsoTop + 34, 84, 15);
      ctx.strokeRect(-42, torsoTop + 34, 84, 15);
    }

    // Kangaroo pocket
    ctx.fillStyle = pal.torsoDark;
    ctx.beginPath();
    ctx.moveTo(-24, hipY - 38);
    ctx.lineTo(24, hipY - 38);
    ctx.lineTo(29, hipY - 12);
    ctx.lineTo(-29, hipY - 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Drawstrings
    ctx.strokeStyle = pal.collar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-10, torsoTop + 12);
    ctx.quadraticCurveTo(-12, torsoTop + 25, -11, torsoTop + 36);
    ctx.moveTo(10, torsoTop + 12);
    ctx.quadraticCurveTo(12, torsoTop + 25, 11, torsoTop + 36);
    ctx.stroke();
  } else if (role === 'defne') {
    // Clean horizontal sweater stripes + cute rounded collar
    ctx.fillStyle = pal.torsoAccent;
    ctx.fillRect(-43, torsoTop + 36, 86, 12);
    ctx.fillRect(-43, torsoTop + 62, 86, 12);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-43, torsoTop + 36);
    ctx.lineTo(43, torsoTop + 36);
    ctx.moveTo(-43, torsoTop + 48);
    ctx.lineTo(43, torsoTop + 48);
    ctx.moveTo(-43, torsoTop + 62);
    ctx.lineTo(43, torsoTop + 62);
    ctx.moveTo(-43, torsoTop + 74);
    ctx.lineTo(43, torsoTop + 74);
    ctx.stroke();

    // Peter-Pan collar
    ctx.fillStyle = pal.collar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(-14, torsoTop + 8, 15, 8.5, 0.28, 0, Math.PI * 2);
    ctx.ellipse(14, torsoTop + 8, 15, 8.5, -0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'aras') {
    // Preppy sweater vest V-neck over crisp shirt + tie
    ctx.fillStyle = pal.collar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-21, torsoTop + 1);
    ctx.lineTo(21, torsoTop + 1);
    ctx.lineTo(0, torsoTop + 40);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = pal.torsoAccent;
    ctx.beginPath();
    ctx.moveTo(-4, torsoTop + 12);
    ctx.lineTo(4, torsoTop + 12);
    ctx.lineTo(6.5, torsoTop + 50);
    ctx.lineTo(0, torsoTop + 58);
    ctx.lineTo(-6.5, torsoTop + 50);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'selin_hoca' || role === 'mudur') {
    ctx.fillStyle = pal.collar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-19, torsoTop + 1);
    ctx.lineTo(19, torsoTop + 1);
    ctx.lineTo(0, torsoTop + 52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Lapel lines
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(-19, torsoTop + 2);
    ctx.lineTo(-24, torsoTop + 26);
    ctx.lineTo(0, torsoTop + 52);
    ctx.moveTo(19, torsoTop + 2);
    ctx.lineTo(24, torsoTop + 26);
    ctx.lineTo(0, torsoTop + 52);
    ctx.stroke();

    if (role === 'mudur') {
      ctx.fillStyle = pal.torsoAccent;
      ctx.beginPath();
      ctx.moveTo(-4.5, torsoTop + 13);
      ctx.lineTo(4.5, torsoTop + 13);
      ctx.lineTo(6, torsoTop + 62);
      ctx.lineTo(0, torsoTop + 70);
      ctx.lineTo(-6, torsoTop + 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else if (role === 'anne') {
    // Cozy cardigan neckline + pearl necklace + belt trim
    ctx.fillStyle = pal.collar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-21, torsoTop + 1);
    ctx.lineTo(21, torsoTop + 1);
    ctx.lineTo(0, torsoTop + 34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small pearl beads
    ctx.fillStyle = '#FFFFFF';
    [-12, -6, 0, 6, 12].forEach((px, i) => {
      const py = torsoTop + 12 + (2 - Math.abs(i - 2)) * 4;
      ctx.beginPath();
      ctx.arc(px, py, 3.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Cardigan center button seam
    ctx.strokeStyle = pal.torsoDark;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(0, torsoTop + 34);
    ctx.lineTo(0, hipY - 10);
    ctx.stroke();

    ctx.fillStyle = pal.torsoDark;
    ctx.strokeStyle = INK;
    ctx.beginPath();
    ctx.roundRect(-41, hipY - 12, 82, 13, 5);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'misafir_cocuk') {
    // Mischievous striped t-shirt
    ctx.fillStyle = pal.torsoAccent;
    ctx.fillRect(-43, torsoTop + 30, 86, 13);
    ctx.fillRect(-43, torsoTop + 56, 86, 13);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-43, torsoTop + 30);
    ctx.lineTo(43, torsoTop + 30);
    ctx.moveTo(-43, torsoTop + 43);
    ctx.lineTo(43, torsoTop + 43);
    ctx.moveTo(-43, torsoTop + 56);
    ctx.lineTo(43, torsoTop + 56);
    ctx.moveTo(-43, torsoTop + 69);
    ctx.lineTo(43, torsoTop + 69);
    ctx.stroke();

    ctx.fillStyle = pal.collar;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(0, torsoTop + 5, 22, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'baba') {
    // Open-collar smart coat + crisp inner tee + pocket zip
    ctx.fillStyle = pal.collar;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-20, torsoTop + 1);
    ctx.lineTo(20, torsoTop + 1);
    ctx.lineTo(0, torsoTop + 44);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.strokeStyle = pal.torsoDark;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, torsoTop + 44);
    ctx.lineTo(0, hipY - 4);
    ctx.stroke();
  } else if (role === 'berkecan') {
    // Athletic varsity jacket chest stripe + bold white collar cuff
    ctx.fillStyle = pal.torsoAccent;
    ctx.fillRect(-43, torsoTop + 30, 86, 17);
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-43, torsoTop + 30, 86, 17);
    ctx.fillStyle = pal.collar;
    ctx.beginPath();
    ctx.ellipse(0, torsoTop + 5, 24, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Foreground arm poses
  if (armPose === 'hands_cheeks') {
    drawNaturalSleeve(-39, shoulderY, -52, headY + 34, -68, shoulderY + 8);
    drawNaturalSleeve(39, shoulderY, 52, headY + 34, 68, shoulderY + 8);
    drawCartoonHand(ctx, -55, headY + 29, -0.35, 0.95, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 55, headY + 29, 0.35, 0.95, pal.skin, pal.skinShadow);
  } else if (armPose === 'arms_crossed') {
    ctx.fillStyle = sleeveColor;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.roundRect(-45, shoulderY + 14, 90, 24, 12);
    ctx.fill();
    ctx.stroke();
    drawCartoonHand(ctx, -31, shoulderY + 26, 0.2, 0.88, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 31, shoulderY + 26, -0.2, 0.88, pal.skin, pal.skinShadow);
  } else if (armPose === 'think_chin') {
    drawNaturalSleeve(-39, shoulderY, -51, hipY - 12, -53, shoulderY + 32);
    drawCartoonHand(ctx, -52, hipY - 6, 0.15, 0.95, pal.skin, pal.skinShadow);
    drawNaturalSleeve(39, shoulderY, 15, headY + 55, 56, shoulderY + 16);
    drawCartoonHand(ctx, 13, headY + 52, -0.4, 0.9, pal.skin, pal.skinShadow);
  }

  if (seated && armPose === 'desk_rest') {
    drawCartoonHand(ctx, -27, hipY + 3, 0, 0.95, pal.skin, pal.skinShadow);
    drawCartoonHand(ctx, 27, hipY + 3, 0, 0.95, pal.skin, pal.skinShadow);
  }

  // Backpack front straps across shoulders
  if (opts.bagStrap) {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-26, torsoTop + 3);
    ctx.quadraticCurveTo(-29, torsoTop + 32, -33, hipY - 22);
    ctx.moveTo(26, torsoTop + 3);
    ctx.quadraticCurveTo(29, torsoTop + 32, 33, hipY - 22);
    ctx.stroke();
    ctx.strokeStyle = role === 'mert' ? '#1E3A8A' : role === 'can' ? '#166534' : '#9F1239';
    ctx.lineWidth = 4.5;
    ctx.stroke();
  }

  // 5) Tapered Neck + Soft Chin Shadow + Head Tilt Pivot + Sculpted Head & Ears
  ctx.fillStyle = pal.skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.3;
  ctx.beginPath();
  ctx.roundRect(-12, torsoTop - 14, 24, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = pal.skinShadow;
  ctx.fillRect(-10, torsoTop - 9, 20, 7);

  ctx.save();
  ctx.translate(0, torsoTop - 4);
  ctx.rotate(headTilt + (talking ? Math.sin(t * 9 + blinkSeed) * 0.035 : 0));
  ctx.translate(0, -(torsoTop - 4));

  // Ears with subtle inner crease
  [-1, 1].forEach((s) => {
    ctx.fillStyle = pal.skin;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.ellipse(s * 66, headY + 8, 10, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = pal.skinShadow;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(s * 64, headY + 8, 5, s === 1 ? -0.9 : Math.PI - 0.9, s === 1 ? 0.9 : Math.PI + 0.9);
    ctx.stroke();
  });

  // Sculpted organic head shape
  ctx.fillStyle = pal.skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  traceSculptedHeadPath(ctx, headY);
  ctx.fill();
  ctx.stroke();

  // Soft cheeks or subtle freckles
  if (pal.hasFreckles) {
    ctx.fillStyle = '#DF7A7A';
    [-34, 34].forEach((cx) => {
      const fxBase = cx + facing * 2;
      ctx.beginPath();
      ctx.arc(fxBase - 5, headY + 15, 2, 0, Math.PI * 2);
      ctx.arc(fxBase + 5, headY + 14, 2, 0, Math.PI * 2);
      ctx.arc(fxBase, headY + 19, 2, 0, Math.PI * 2);
      ctx.fill();
    });
  } else {
    ctx.fillStyle = pal.cheekColor;
    [-34, 34].forEach((cx) => {
      ctx.beginPath();
      ctx.ellipse(cx + facing * 2, headY + 16, 12, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // 6) Expressive Polished Cartoon Eyes (Almond/Oval Sclera + Warm Iris + Upper Lash Line)
  const fx = facing * 3;
  const blinkPhase = (t + blinkSeed) % 3.6;
  const isBlinking = blinkPhase > 3.46 || emo === 'sleeping';

  [-22, 22].forEach((ex, idx) => {
    const eyeX = ex + fx;
    const eyeY = headY - 3;

    if (isBlinking) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      if (emo === 'sleeping') {
        ctx.arc(eyeX, eyeY + 3, 11.5, 0.2, Math.PI - 0.2);
      } else {
        ctx.moveTo(eyeX - 13, eyeY);
        ctx.quadraticCurveTo(eyeX, eyeY + 4, eyeX + 13, eyeY);
      }
      ctx.stroke();
    } else if (emo === 'excited' && talking && Math.sin(t * 6) > 0.78) {
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY + 4, 12, Math.PI + 0.25, -0.25);
      ctx.stroke();
    } else {
      const rx = emo === 'shocked' ? 16 : 15.5;
      const ry = emo === 'shocked' ? 19.5 : emo === 'scheming' ? 13.5 : 17;

      // White sclera
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.ellipse(eyeX, eyeY, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Iris + Pupil + Specular dot (Balanced expressive proportions, shrinking on shock!)
      const px = clamp(lookDirX, -1, 1) * 4.5;
      const py = clamp(lookDirY, -1, 1) * 3.5;
      const irisR = emo === 'shocked' ? 6.2 : 9.2;
      const pupilR = emo === 'shocked' ? 3.5 : 5.2;

      ctx.fillStyle = pal.iris;
      ctx.beginPath();
      ctx.arc(eyeX + px, eyeY + py, irisR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#111111';
      ctx.beginPath();
      ctx.arc(eyeX + px, eyeY + py, pupilR, 0, Math.PI * 2);
      ctx.fill();

      // Single crisp catchlight dot
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(eyeX + px - 2.6, eyeY + py - 2.8, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Subtle upper eyelid polish or scheming half-lid
      if (emo === 'scheming') {
        ctx.fillStyle = pal.skin;
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.rect(eyeX - rx - 1, eyeY - ry - 2, rx * 2 + 2, 11);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(eyeX - rx, eyeY - ry + 9);
        ctx.lineTo(eyeX + rx, eyeY - ry + 9);
        ctx.stroke();
      } else {
        // Polished upper lash arc for character warmth
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.ellipse(eyeX, eyeY, rx, ry, 0, Math.PI + 0.35, -0.35);
        ctx.stroke();
      }

      if (emo === 'sad') {
        ctx.fillStyle = '#60A5FA';
        ctx.strokeStyle = INK;
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(eyeX + (idx === 0 ? -6 : 6), eyeY + 18, 3.8, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }

    // Distinct character-matched eyebrows
    ctx.strokeStyle = role === 'aras' ? '#8C6520' : pal.hairDark;
    ctx.lineWidth = role === 'mudur' ? 4.4 : 3.4;
    ctx.beginPath();
    if (emo === 'angry' || emo === 'scheming') {
      const tilt = idx === 0 ? 4.5 : -4.5;
      ctx.moveTo(eyeX - 12, eyeY - 22 - tilt);
      ctx.lineTo(eyeX + 12, eyeY - 22 + tilt);
    } else if (emo === 'sad' || emo === 'shocked') {
      const tilt = idx === 0 ? -4.5 : 4.5;
      ctx.moveTo(eyeX - 11, eyeY - 24 - tilt);
      ctx.quadraticCurveTo(eyeX, eyeY - 27, eyeX + 11, eyeY - 24 + tilt);
    } else {
      ctx.arc(eyeX, eyeY - 19, 12, Math.PI + 0.5, -0.5);
    }
    ctx.stroke();
  });

  // Glasses (Selin Hoca & Mudur)
  if (role === 'selin_hoca' || role === 'mudur') {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    [-22, 22].forEach((gx) => {
      ctx.beginPath();
      ctx.arc(gx + fx, headY - 3, 20, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(-2 + fx, headY - 3);
    ctx.lineTo(2 + fx, headY - 3);
    ctx.stroke();
  }

  // Mustache (Mudur)
  if (role === 'mudur') {
    ctx.fillStyle = pal.hairDark;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(-8.5 + fx, headY + 21, 10.5, 5, -0.15, 0, Math.PI * 2);
    ctx.ellipse(8.5 + fx, headY + 21, 10.5, 5, 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  // Soft minimal nose
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(fx + facing * 1.5, headY + 11, 3.2, -0.1, Math.PI * 0.72);
  ctx.stroke();

  // 7) Natural Expressive Mouths
  const mx = fx;
  const my = headY + 32;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.1;

  if (talking) {
    const open = 4.5 + Math.abs(Math.sin(t * 15 + blinkSeed)) * 8.5;
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.ellipse(mx, my, 11.5, open, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    if (open > 7.5) {
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.ellipse(mx, my + open * 0.4, 6.5, open * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (emo === 'happy' || emo === 'excited') {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(mx, my - 4, 14, 0.15, Math.PI - 0.15);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (emo === 'shocked') {
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 9, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (emo === 'sad' || emo === 'angry') {
    ctx.beginPath();
    ctx.arc(mx, my + 10, 12, Math.PI + 0.38, -0.38);
    ctx.stroke();
  } else if (emo === 'scheming') {
    ctx.beginPath();
    ctx.moveTo(mx - 10, my + 1);
    ctx.quadraticCurveTo(mx + 2, my + 6, mx + 13, my - 4);
    ctx.stroke();
  } else if (emo === 'sleeping') {
    ctx.fillStyle = '#881337';
    ctx.beginPath();
    ctx.arc(mx, my + 2, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(mx - 9, my + 1);
    ctx.quadraticCurveTo(mx, my + 3, mx + 9, my + 1);
    ctx.stroke();
  }

  // 8) Sculpted, Individual Hair Silhouettes & Volume!
  ctx.fillStyle = pal.hair;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;

  if (role === 'mert') {
    // Voluminous curly cloud crown + sideburns
    ctx.beginPath();
    ctx.moveTo(-66, headY - 8);
    ctx.bezierCurveTo(-76, headY - 36, -64, headY - 68, -42, headY - 72);
    ctx.quadraticCurveTo(-30, headY - 86, -12, headY - 82);
    ctx.quadraticCurveTo(4, headY - 94, 22, headY - 82);
    ctx.quadraticCurveTo(44, headY - 86, 54, headY - 68);
    ctx.bezierCurveTo(72, headY - 58, 74, headY - 28, 66, headY - 8);
    ctx.quadraticCurveTo(56, headY - 26, 42, headY - 34);
    ctx.quadraticCurveTo(18, headY - 28, 0, headY - 36);
    ctx.quadraticCurveTo(-20, headY - 28, -42, headY - 34);
    ctx.quadraticCurveTo(-56, headY - 26, -66, headY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'defne') {
    // Soft parted curtain bangs framing face
    ctx.beginPath();
    ctx.moveTo(-67, headY + 2);
    ctx.bezierCurveTo(-72, headY - 46, -40, headY - 74, 0, headY - 74);
    ctx.bezierCurveTo(42, headY - 74, 72, headY - 46, 67, headY + 2);
    ctx.bezierCurveTo(54, headY - 24, 30, headY - 38, 6, headY - 38);
    ctx.lineTo(0, headY - 26);
    ctx.lineTo(-6, headY - 38);
    ctx.bezierCurveTo(-30, headY - 38, -54, headY - 24, -67, headY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cute star/bar hairclip
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.roundRect(-42, headY - 46, 20, 8, 4);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'aras') {
    // Sleek preppy side-parted hair with tapered temple notch
    ctx.beginPath();
    ctx.moveTo(-66, headY - 6);
    ctx.bezierCurveTo(-72, headY - 48, -44, headY - 78, -6, headY - 78);
    ctx.bezierCurveTo(44, headY - 78, 72, headY - 46, 66, headY - 6);
    ctx.quadraticCurveTo(56, headY - 26, 38, headY - 34);
    ctx.quadraticCurveTo(8, headY - 28, -14, headY - 38);
    ctx.quadraticCurveTo(-28, headY - 28, -46, headY - 34);
    ctx.quadraticCurveTo(-58, headY - 24, -66, headY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'can') {
    // Dynamic messy spiked boy tufts
    ctx.beginPath();
    ctx.moveTo(-66, headY - 8);
    ctx.lineTo(-68, headY - 42);
    ctx.lineTo(-48, headY - 68);
    ctx.lineTo(-34, headY - 60);
    ctx.lineTo(-20, headY - 82);
    ctx.lineTo(-2, headY - 66);
    ctx.lineTo(14, headY - 84);
    ctx.lineTo(28, headY - 64);
    ctx.lineTo(48, headY - 72);
    ctx.lineTo(66, headY - 40);
    ctx.lineTo(66, headY - 8);
    ctx.quadraticCurveTo(36, headY - 34, 0, headY - 32);
    ctx.quadraticCurveTo(-36, headY - 34, -66, headY - 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'selin_hoca') {
    // Side-swept bangs
    ctx.beginPath();
    ctx.moveTo(-67, headY - 4);
    ctx.bezierCurveTo(-70, headY - 48, -40, headY - 74, 0, headY - 74);
    ctx.bezierCurveTo(40, headY - 74, 70, headY - 48, 67, headY - 4);
    ctx.quadraticCurveTo(34, headY - 34, -4, headY - 38);
    ctx.quadraticCurveTo(-38, headY - 36, -67, headY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'mudur') {
    // Neat side temple hair leaving classic dome
    [-1, 1].forEach((s) => {
      ctx.beginPath();
      ctx.ellipse(s * 62, headY - 14, 9, 20, s * 0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (role === 'anne') {
    // Soft side-parted warm mom bangs framing face + pearl earrings
    ctx.beginPath();
    ctx.moveTo(-67, headY - 2);
    ctx.bezierCurveTo(-72, headY - 46, -42, headY - 74, 0, headY - 74);
    ctx.bezierCurveTo(42, headY - 74, 72, headY - 46, 67, headY - 2);
    ctx.quadraticCurveTo(38, headY - 30, 8, headY - 36);
    ctx.quadraticCurveTo(-24, headY - 26, -44, headY - 34);
    ctx.quadraticCurveTo(-58, headY - 24, -67, headY - 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Small pearl earrings
    ctx.fillStyle = '#FFFFFF';
    ctx.lineWidth = 2.4;
    [-66, 66].forEach((ex) => {
      ctx.beginPath();
      ctx.arc(ex, headY + 21, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (role === 'misafir_cocuk') {
    // Fluffy chaotic ginger curls (mischievous guest kid silhouette!)
    ctx.beginPath();
    ctx.moveTo(-66, headY - 6);
    ctx.bezierCurveTo(-80, headY - 34, -70, headY - 64, -44, headY - 68);
    ctx.quadraticCurveTo(-30, headY - 88, -10, headY - 78);
    ctx.quadraticCurveTo(10, headY - 94, 30, headY - 76);
    ctx.quadraticCurveTo(54, headY - 82, 62, headY - 58);
    ctx.bezierCurveTo(78, headY - 42, 74, headY - 16, 66, headY - 6);
    ctx.quadraticCurveTo(48, headY - 28, 22, headY - 34);
    ctx.quadraticCurveTo(0, headY - 24, -24, headY - 34);
    ctx.quadraticCurveTo(-48, headY - 26, -66, headY - 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (role === 'baba') {
    // Warm short dad hair with slight silver temple streak + light beard stubble
    ctx.beginPath();
    ctx.moveTo(-66, headY - 4);
    ctx.bezierCurveTo(-72, headY - 46, -42, headY - 76, 0, headY - 76);
    ctx.bezierCurveTo(42, headY - 76, 72, headY - 46, 66, headY - 4);
    ctx.quadraticCurveTo(48, headY - 28, 22, headY - 36);
    ctx.quadraticCurveTo(0, headY - 30, -24, headY - 36);
    ctx.quadraticCurveTo(-50, headY - 26, -66, headY - 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Subtle silver streaks at temples
    ctx.fillStyle = '#CBD5E1';
    ctx.beginPath();
    ctx.ellipse(-56, headY - 14, 5.5, 11, -0.2, 0, Math.PI * 2);
    ctx.ellipse(56, headY - 14, 5.5, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
  } else if (role === 'berkecan') {
    // Tall spiky pompadour/fade hair
    ctx.beginPath();
    ctx.moveTo(-64, headY - 10);
    ctx.lineTo(-68, headY - 42);
    ctx.lineTo(-42, headY - 74);
    ctx.lineTo(-14, headY - 94);
    ctx.lineTo(14, headY - 92);
    ctx.lineTo(42, headY - 76);
    ctx.lineTo(66, headY - 42);
    ctx.lineTo(64, headY - 10);
    ctx.quadraticCurveTo(36, headY - 36, 0, headY - 34);
    ctx.quadraticCurveTo(-36, headY - 36, -64, headY - 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  if (opts.angelHalo) {
    const hover = Math.sin(t * 5) * 3;
    ctx.strokeStyle = '#D97706';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.ellipse(0, headY - 108 + hover, 44, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, headY - 108 + hover, 44, 12, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (opts.sweat) {
    const sy = headY - 38 + ((t * 22) % 12);
    ctx.fillStyle = '#60A5FA';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(50, sy - 9);
    ctx.quadraticCurveTo(58, sy + 2, 50, sy + 8);
    ctx.quadraticCurveTo(42, sy + 2, 50, sy - 9);
    ctx.fill();
    ctx.stroke();
  }

  ctx.restore(); // close headTilt
  ctx.restore(); // close bodyLean
  ctx.restore();
}

// ---------- ILLUSTRATED CLASSROOM & INTERIOR ENVIRONMENTS ----------

export function drawToonClassroomBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  boardTitle?: string
) {
  // Warm flat wall panels
  ctx.fillStyle = '#EAE0C6';
  ctx.fillRect(0, 0, w, 900);
  ctx.fillStyle = '#D8CAA6';
  ctx.fillRect(0, 900, w, 580);

  // Wall trim rail
  ctx.fillStyle = '#B89F74';
  ctx.fillRect(0, 892, w, 15);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 892);
  ctx.lineTo(w, 892);
  ctx.moveTo(0, 907);
  ctx.lineTo(w, 907);
  ctx.stroke();

  // Warm wood floor planks with staggered joints
  ctx.fillStyle = '#9A6E42';
  ctx.fillRect(0, 1480, w, h - 1480);
  ctx.strokeStyle = '#6E4B2B';
  ctx.lineWidth = 2.5;
  for (let idx = 0; idx < 7; idx++) {
    const py = 1545 + idx * 65;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
    const jx = ((idx * 340 + 180) % (w - 160)) + 80;
    ctx.beginPath();
    ctx.moveTo(jx, py - 65);
    ctx.lineTo(jx, py);
    ctx.stroke();
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(0, 1480);
  ctx.lineTo(w, 1480);
  ctx.stroke();

  // Left wall framed educational poster + clock (matching reference composition)
  ctx.fillStyle = '#7A4928';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.fillRect(-16, 470, 94, 210);
  ctx.strokeRect(-16, 470, 94, 210);
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(-6, 484, 72, 182);
  ctx.strokeRect(-6, 484, 72, 182);
  ctx.fillStyle = '#4ADE80';
  ctx.beginPath();
  ctx.ellipse(26, 545, 22, 34, 0.25, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Analog clock
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(76, 385, 38, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(76, 385);
  ctx.lineTo(76, 361);
  ctx.moveTo(76, 385);
  ctx.lineTo(96, 392);
  ctx.stroke();

  // Right wall window pane + shelf/globe edge
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(988, 300, 112, 330);
  ctx.strokeRect(988, 300, 112, 330);
  ctx.beginPath();
  ctx.moveTo(988, 465);
  ctx.lineTo(1100, 465);
  ctx.stroke();

  // Small globe peeking on right shelf
  ctx.fillStyle = '#7A4928';
  ctx.fillRect(975, 840, 110, 18);
  ctx.strokeRect(975, 840, 110, 18);
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(1030, 795, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#22C55E';
  ctx.beginPath();
  ctx.ellipse(1022, 790, 16, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Center green chalkboard with wood frame & chalk sticks
  ctx.fillStyle = '#7A4928';
  ctx.beginPath();
  ctx.roundRect(145, 290, 790, 402, 10);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#144B32';
  ctx.beginPath();
  ctx.roundRect(166, 311, 748, 358, 5);
  ctx.fill();
  ctx.stroke();

  // Chalk ledge + 2 chalk sticks
  ctx.fillStyle = '#925B38';
  ctx.fillRect(138, 680, 804, 20);
  ctx.strokeRect(138, 680, 804, 20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(240, 671, 38, 9);
  ctx.strokeRect(240, 671, 38, 9);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(292, 671, 34, 9);
  ctx.strokeRect(292, 671, 34, 9);

  if (boardTitle) {
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 42px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(boardTitle, w / 2, 488);
  }
}

export function drawToonHomeLivingRoomBg(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  variant: 'cozy' | 'turkish_salon' = 'cozy'
) {
  ctx.fillStyle = variant === 'turkish_salon' ? '#EFE4CE' : '#EAE0C6';
  ctx.fillRect(0, 0, w, 920);
  ctx.fillStyle = variant === 'turkish_salon' ? '#DFCFAF' : '#D6C8A8';
  ctx.fillRect(0, 920, w, 560);

  ctx.fillStyle = '#B89F74';
  ctx.fillRect(0, 912, w, 15);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(0, 912);
  ctx.lineTo(w, 912);
  ctx.moveTo(0, 927);
  ctx.lineTo(w, 927);
  ctx.stroke();

  // Flat wooden floor with plank lines + staggered joints
  ctx.fillStyle = '#9E7246';
  ctx.fillRect(0, 1480, w, h - 1480);
  ctx.strokeStyle = '#6E4B2B';
  ctx.lineWidth = 2.5;
  for (let idx = 0; idx < 7; idx++) {
    const py = 1545 + idx * 65;
    ctx.beginPath();
    ctx.moveTo(0, py);
    ctx.lineTo(w, py);
    ctx.stroke();
    if (variant === 'turkish_salon') {
      const jx = ((idx * 340 + 210) % (w - 160)) + 80;
      ctx.beginPath();
      ctx.moveTo(jx, py - 65);
      ctx.lineTo(jx, py);
      ctx.stroke();
    }
  }
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.8;
  ctx.beginPath();
  ctx.moveTo(0, 1480);
  ctx.lineTo(w, 1480);
  ctx.stroke();

  // Cozy warm Turkish carpet/rug on floor
  ctx.fillStyle = variant === 'turkish_salon' ? '#B91C1C' : '#C2410C';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.ellipse(540, 1528, 395, 48, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (variant === 'turkish_salon') {
    ctx.strokeStyle = '#FDE68A';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.ellipse(540, 1528, 340, 34, 0, 0, Math.PI * 2);
    ctx.stroke();
  }

  if (variant === 'turkish_salon') {
    // Top warm salon chandelier edge
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.moveTo(540, 0);
    ctx.lineTo(540, 62);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(465, 62);
    ctx.quadraticCurveTo(540, 92, 615, 62);
    ctx.stroke();
    ctx.fillStyle = '#FEF08A';
    [475, 540, 605].forEach((bx) => {
      ctx.beginPath();
      ctx.arc(bx, 68, 12, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // Left: Classic Turkish Glass Vitrin / Buffet Cabinet (filled with sparkling guest porcelain!)
    ctx.fillStyle = '#7A4928';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    ctx.beginPath();
    ctx.roundRect(54, 710, 224, 770, 10);
    ctx.fill();
    ctx.stroke();

    // Glass upper display window
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(72, 738, 188, 430);
    ctx.strokeRect(72, 738, 188, 430);

    // Shelves + porcelain guest plates & crystal bowl inside vitrin
    [880, 1025].forEach((sy) => {
      ctx.fillStyle = '#925B38';
      ctx.fillRect(72, sy, 188, 12);
      ctx.strokeRect(72, sy, 188, 12);
    });
    // Plates on top shelf
    [115, 168, 220].forEach((px) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(px, 840, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(px, 840, 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3;
    });
    // Teacups / porcelain on middle shelf
    [112, 166, 218].forEach((px) => {
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.roundRect(px - 14, 985, 28, 34, [4, 4, 12, 12]);
      ctx.fill();
      ctx.stroke();
    });
    // Lower cabinet drawers
    ctx.fillStyle = '#633A1E';
    ctx.fillRect(72, 1192, 188, 268);
    ctx.strokeRect(72, 1192, 188, 268);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(148, 1300, 6, 0, Math.PI * 2);
    ctx.arc(184, 1300, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Framed wall landscape picture center-left
    ctx.fillStyle = '#7A4928';
    ctx.beginPath();
    ctx.roundRect(350, 740, 195, 150, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#BAE6FD';
    ctx.fillRect(365, 755, 165, 120);
    ctx.strokeRect(365, 755, 165, 120);
    ctx.fillStyle = '#22C55E';
    ctx.beginPath();
    ctx.arc(447, 875, 62, Math.PI, 0);
    ctx.fill();

    // Right: Curtained Salon Window
    ctx.fillStyle = '#E0F2FE';
    ctx.fillRect(695, 705, 275, 310);
    ctx.strokeRect(695, 705, 275, 310);
    ctx.beginPath();
    ctx.moveTo(832, 705);
    ctx.lineTo(832, 1015);
    ctx.moveTo(695, 860);
    ctx.lineTo(970, 860);
    ctx.stroke();
    // Sheer lace + warm drapes
    ctx.fillStyle = '#B45309';
    ctx.fillRect(674, 696, 48, 330);
    ctx.strokeRect(674, 696, 48, 330);
    ctx.fillRect(942, 696, 48, 330);
    ctx.strokeRect(942, 696, 48, 330);

    // Cozy Turkish Sofa with colorful pillows
    ctx.fillStyle = '#335C7D';
    ctx.beginPath();
    ctx.roundRect(310, 1140, 635, 200, 22);
    ctx.fill();
    ctx.stroke();
    // Cushions
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.roundRect(338, 1185, 72, 72, 12);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.beginPath();
    ctx.roundRect(845, 1185, 72, 72, 12);
    ctx.fill();
    ctx.stroke();
    // Seat base
    ctx.fillStyle = '#4B779B';
    ctx.beginPath();
    ctx.roundRect(290, 1255, 675, 115, 14);
    ctx.fill();
    ctx.stroke();

    // Potted ficus plant right corner
    ctx.fillStyle = '#B45309';
    ctx.beginPath();
    ctx.moveTo(960, 1375);
    ctx.lineTo(1030, 1375);
    ctx.lineTo(1018, 1478);
    ctx.lineTo(972, 1478);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#16A34A';
    ctx.beginPath();
    ctx.ellipse(980, 1328, 16, 48, -0.35, 0, Math.PI * 2);
    ctx.ellipse(1010, 1328, 16, 48, 0.35, 0, Math.PI * 2);
    ctx.ellipse(995, 1312, 15, 52, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    return;
  }

  // Framed wall picture + potted plant on left (default cozy)
  ctx.fillStyle = '#7A4928';
  ctx.beginPath();
  ctx.roundRect(120, 320, 210, 165, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(136, 336, 178, 133);
  ctx.strokeRect(136, 336, 178, 133);
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.arc(225, 469, 68, Math.PI, 0);
  ctx.fill();

  // Window with flat curtains on right
  ctx.fillStyle = '#E0F2FE';
  ctx.fillRect(675, 290, 265, 270);
  ctx.strokeRect(675, 290, 265, 270);
  ctx.beginPath();
  ctx.moveTo(807, 290);
  ctx.lineTo(807, 560);
  ctx.moveTo(675, 425);
  ctx.lineTo(940, 425);
  ctx.stroke();
  ctx.fillStyle = '#D97706';
  ctx.fillRect(652, 282, 44, 290);
  ctx.strokeRect(652, 282, 44, 290);
  ctx.fillRect(918, 282, 44, 290);
  ctx.strokeRect(918, 282, 44, 290);

  // Cozy sofa
  ctx.fillStyle = '#42607D';
  ctx.beginPath();
  ctx.roundRect(215, 1140, 650, 195, 20);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#5A7D9E';
  ctx.beginPath();
  ctx.roundRect(195, 1255, 690, 110, 14);
  ctx.fill();
  ctx.stroke();

  // Potted plant on left edge
  ctx.fillStyle = '#B45309';
  ctx.beginPath();
  ctx.moveTo(75, 1380);
  ctx.lineTo(145, 1380);
  ctx.lineTo(132, 1478);
  ctx.lineTo(88, 1478);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#16A34A';
  ctx.beginPath();
  ctx.ellipse(95, 1335, 16, 48, -0.35, 0, Math.PI * 2);
  ctx.ellipse(125, 1335, 16, 48, 0.35, 0, Math.PI * 2);
  ctx.ellipse(110, 1320, 15, 52, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function drawToonDesk(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  width = 370
) {
  const hw = width / 2;
  ctx.save();
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(cx - hw + 22, topY + 144, 15, 166);
  ctx.fillRect(cx + hw - 37, topY + 144, 15, 166);

  ctx.fillStyle = '#42607D';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(cx - hw + 10, topY + 20, width - 20, 134, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#5A7D9E';
  ctx.beginPath();
  ctx.roundRect(cx - hw, topY, width, 24, 7);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawToonPillBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  bgColor = '#B91C1C',
  textColor = '#FFFFFF'
) {
  ctx.save();
  ctx.font = '900 30px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = Math.max(190, tw + 60);
  ctx.fillStyle = bgColor;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(cx - bw / 2, cy - 26, bw, 52, 26);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = textColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}

export function drawToonSpeechBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  text: string,
  tailX: number,
  tailDir: 'left' | 'right' | 'center' = 'center'
) {
  ctx.save();
  ctx.font = '800 33px "Trebuchet MS", sans-serif';
  const tw = ctx.measureText(text).width;
  const bw = clamp(tw + 74, 270, 860);
  const bh = 90;
  const x0 = cx - bw / 2;
  const y0 = cy - bh / 2;

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.roundRect(x0, y0, bw, bh, 18);
  ctx.fill();
  ctx.stroke();

  const tx = tailDir === 'left' ? cx - 60 : tailDir === 'right' ? cx + 60 : cx;
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(tx - 15, y0 + bh - 2);
  ctx.lineTo(tailX, y0 + bh + 30);
  ctx.lineTo(tx + 17, y0 + bh - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(tx - 17, y0 + bh - 6, 36, 8);

  ctx.fillStyle = INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, cy + 2);
  ctx.restore();
}
