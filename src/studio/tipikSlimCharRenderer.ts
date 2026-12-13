import { clamp } from './charAndProps';

const INK = '#2B1B14';

export type TipikCharacterStyle = 'classic' | 'slim';

export type TipikExtendedRole =
  | 'son'
  | 'mom'
  | 'guest'
  | 'dad'
  | 'spider_son'
  | 'guest_kid';

export type TipikSlimEmotion =
  | 'happy'
  | 'angel'
  | 'shocked'
  | 'polite'
  | 'angry'
  | 'deadpan'
  | 'panic';

export interface TipikCharDrawOpts {
  scale?: number;
  facing?: 1 | -1;
  emo?: TipikSlimEmotion;
  talking?: boolean;
  armPose?: 'idle' | 'tray' | 'hand_mouth' | 'wave' | 'point' | 'slipper' | 'defend' | 'tea_remote';
  walking?: boolean;
  halo?: number;
  sweat?: boolean;
  lean?: number;
}

let activeTipikCharStyle: TipikCharacterStyle = 'classic';

export function getTipikCharacterStyle(): TipikCharacterStyle {
  return activeTipikCharStyle;
}

export function setTipikCharacterStyle(style: TipikCharacterStyle): void {
  activeTipikCharStyle = style;
}

function drawSlimSlipperProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.2;
  ctx.fillStyle = '#D93B3B';
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#F59E9E';
  ctx.beginPath();
  ctx.roundRect(-19, -18, 38, 22, 9);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawSlimTeaTray(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;

  // Silver oval tray
  ctx.fillStyle = '#D6DCE5';
  ctx.beginPath();
  ctx.ellipse(0, 0, 68, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Two Turkish tulip tea glasses
  [-22, 22].forEach((gx, idx) => {
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.moveTo(gx - 11, -35);
    ctx.quadraticCurveTo(gx - 7, -20, gx - 12, -3);
    ctx.lineTo(gx + 12, -3);
    ctx.quadraticCurveTo(gx + 7, -20, gx + 11, -35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#D97706';
    ctx.beginPath();
    ctx.moveTo(gx - 9, -27);
    ctx.quadraticCurveTo(gx - 6, -16, gx - 10, -5);
    ctx.lineTo(gx + 10, -5);
    ctx.quadraticCurveTo(gx + 6, -16, gx + 9, -27);
    ctx.closePath();
    ctx.fill();

    const sy = Math.sin(t * 3.5 + idx * 1.4) * 3.5;
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(gx, -40);
    ctx.quadraticCurveTo(gx - 5, -50 + sy, gx + 3, -59 + sy);
    ctx.stroke();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 4;
  });

  ctx.restore();
}

export function drawTipikSlimChar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  role: TipikExtendedRole,
  opts: TipikCharDrawOpts,
  t: number
) {
  const s = opts.scale ?? 1;
  const facing = opts.facing ?? 1;
  const emo = opts.emo ?? 'happy';
  const talkPhase = opts.talking ? Math.abs(Math.sin(t * 14)) : 0;
  const bob = opts.walking ? Math.abs(Math.sin(t * 12)) * 8 : Math.sin(t * 2.4) * 2;
  const stride = opts.walking ? Math.sin(t * 12) * 22 : 0;

  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing * s, s);
  ctx.rotate(opts.lean ?? 0);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft ground shadow
  ctx.fillStyle = 'rgba(43, 27, 20, 0.16)';
  ctx.beginPath();
  ctx.ellipse(0, 6 + bob * 0.35, 58, 13, 0, 0, Math.PI * 2);
  ctx.fill();

  const skin =
    role === 'son'
      ? '#F1C5A4'
      : role === 'mom'
        ? '#F4CEB0'
        : role === 'dad'
          ? '#EBC09D'
          : '#F2C9AA';

  const torsoColor =
    role === 'son'
      ? '#2563EB'
      : role === 'mom'
        ? '#0F9D76'
        : role === 'guest'
          ? '#DC4C3E'
          : role === 'guest_kid'
            ? '#E8533F'
            : role === 'spider_son'
              ? '#DC2626'
              : '#475569';

  const pantsColor =
    role === 'son'
      ? '#1E293B'
      : role === 'mom'
        ? '#2D3748'
        : role === 'guest'
          ? '#334155'
          : role === 'guest_kid'
            ? '#DC4C3E'
            : role === 'spider_son'
              ? '#1D4ED8'
              : '#1F2937';

  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;

  // 1) Slim Center-Seamed Trousers & Shoes (Signature look from z_f221aea4.PNG!)
  if (opts.walking) {
    const drawWalkLeg = (lx: number, shift: number) => {
      ctx.fillStyle = pantsColor;
      ctx.beginPath();
      ctx.roundRect(lx - 13 + shift * 0.45, -130, 26, 118, 6);
      ctx.fill();
      ctx.stroke();

      // Shoe
      ctx.fillStyle = role === 'mom' ? '#DC2626' : '#1E293B';
      ctx.beginPath();
      ctx.ellipse(lx + 4 + shift * 0.65, -4, 21, 9.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    };
    drawWalkLeg(-16, -stride);
    drawWalkLeg(16, stride);
  } else {
    // Sleek joined slim trousers with center seam line
    ctx.fillStyle = pantsColor;
    ctx.beginPath();
    ctx.roundRect(-27, -130, 54, 118, 6);
    ctx.fill();
    ctx.stroke();

    // Center trouser divider line
    ctx.beginPath();
    ctx.moveTo(0, -110);
    ctx.lineTo(0, -12);
    ctx.stroke();

    // Left & Right neat flat shoes / slippers
    [-15, 15].forEach((sx) => {
      if (role === 'mom') {
        ctx.fillStyle = '#DC2626';
        ctx.beginPath();
        ctx.ellipse(sx, -6, 18, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      } else if (role === 'son' || role === 'guest_kid' || role === 'spider_son') {
        ctx.fillStyle = role === 'spider_son' ? '#DC2626' : '#1E293B';
        ctx.beginPath();
        ctx.ellipse(sx, -8, 17, 9, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Clean white sole trim
        ctx.fillStyle = '#F8FAFC';
        ctx.fillRect(sx - 14, -5, 28, 4.5);
        ctx.strokeRect(sx - 14, -5, 28, 4.5);
      } else {
        ctx.fillStyle = '#1E293B';
        ctx.beginPath();
        ctx.ellipse(sx, -6, 18, 8.5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
  }

  // 2) Slim Torso / Cardigan / Zip Hoodie
  ctx.fillStyle = torsoColor;
  ctx.beginPath();
  ctx.roundRect(-44, -256, 88, 130, 22);
  ctx.fill();
  ctx.stroke();

  if (role === 'son') {
    // Blue zip-up hoodie with white zipper & kangaroo pocket seams
    ctx.strokeStyle = '#E2E8F0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(0, -248);
    ctx.lineTo(0, -128);
    ctx.stroke();

    // Hoodie pocket curves
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.fillStyle = '#1D4ED8';
    ctx.beginPath();
    ctx.roundRect(-28, -170, 56, 36, 8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#E2E8F0';
    ctx.beginPath();
    ctx.moveTo(0, -170);
    ctx.lineTo(0, -134);
    ctx.stroke();
  } else if (role === 'mom' || role === 'guest' || role === 'dad') {
    // Crisp white collared blouse / shirt V-neck + 3 white buttons down front
    ctx.fillStyle = '#FFFFFF';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-20, -256);
    ctx.lineTo(0, -234);
    ctx.lineTo(20, -256);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Center cardigan placket line
    ctx.beginPath();
    ctx.moveTo(0, -234);
    ctx.lineTo(0, -128);
    ctx.stroke();

    // Three neat white buttons
    [-218, -190, -162].forEach((by) => {
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(0, by, 4.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  } else if (role === 'guest_kid') {
    // Coral top with cute white polka dots
    ctx.fillStyle = '#FFFFFF';
    [
      [-18, -225],
      [16, -218],
      [-14, -182],
      [18, -172],
      [0, -200],
      [-6, -150],
      [15, -144],
    ].forEach(([dx, dy]) => {
      ctx.beginPath();
      ctx.arc(dx, dy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (role === 'spider_son') {
    // Cobalt side torso panels + minimalist black spider silhouette on chest
    ctx.fillStyle = '#1D4ED8';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.fillRect(-42, -214, 16, 82);
    ctx.fillRect(26, -214, 16, 82);
    ctx.fillStyle = '#111827';
    ctx.beginPath();
    ctx.ellipse(0, -202, 8, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.8;
    [-1, 1].forEach((d) => {
      ctx.beginPath();
      ctx.moveTo(d * 6, -206);
      ctx.lineTo(d * 18, -218);
      ctx.moveTo(d * 7, -200);
      ctx.lineTo(d * 20, -200);
      ctx.moveTo(d * 6, -194);
      ctx.lineTo(d * 17, -182);
      ctx.stroke();
    });
  }

  // 3) Neck
  ctx.fillStyle = role === 'spider_son' ? '#DC2626' : skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.fillRect(-10, -276, 20, 24);
  ctx.strokeRect(-10, -276, 20, 24);

  // 4) Back Hair Layer (Mom shoulder hair, Guest top bun, Guest Kid curls)
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  if (role === 'mom') {
    ctx.fillStyle = '#6B4226';
    ctx.beginPath();
    ctx.roundRect(-64, -372, 128, 136, 48);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'guest') {
    // Neat dark top bun (topuz!)
    ctx.fillStyle = '#3B2820';
    ctx.beginPath();
    ctx.arc(0, -395, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -330, 61, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  } else if (role === 'guest_kid') {
    ctx.fillStyle = '#36231B';
    [-48, -56, -42, 48, 56, 42].forEach((cx, idx) => {
      const cy = -352 + (idx % 3) * 20;
      ctx.beginPath();
      ctx.arc(cx, cy, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // 5) Head (Clean smooth circle!)
  const headY = -328;
  ctx.fillStyle = role === 'spider_son' ? '#DC2626' : skin;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4.5;
  ctx.beginPath();
  ctx.arc(0, headY, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (role !== 'spider_son') {
    // Cheek blush for happy / angel / polite
    if (emo === 'angel' || emo === 'polite' || emo === 'happy') {
      ctx.fillStyle = 'rgba(235, 110, 100, 0.22)';
      ctx.beginPath();
      ctx.ellipse(-30, headY + 18, 10, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(30, headY + 18, 10, 6, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Front Hair
    if (role === 'son') {
      ctx.fillStyle = '#5B3A26';
      ctx.beginPath();
      ctx.arc(0, headY - 12, 56, Math.PI * 0.96, Math.PI * 2.04);
      ctx.quadraticCurveTo(22, headY - 34, 4, headY - 48);
      ctx.quadraticCurveTo(-8, headY - 32, -55, headY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (role === 'mom') {
      ctx.fillStyle = '#6B4226';
      ctx.beginPath();
      ctx.arc(0, headY - 10, 57, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(18, headY - 30, 0, headY - 46);
      ctx.quadraticCurveTo(-24, headY - 28, -56, headY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (role === 'guest') {
      ctx.fillStyle = '#3B2820';
      ctx.beginPath();
      ctx.arc(0, headY - 12, 56, Math.PI * 1.0, Math.PI * 2.0);
      ctx.quadraticCurveTo(18, headY - 28, 0, headY - 44);
      ctx.quadraticCurveTo(-20, headY - 28, -56, headY - 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (role === 'dad') {
      ctx.fillStyle = '#475569';
      ctx.beginPath();
      ctx.arc(0, headY - 16, 55, Math.PI * 1.02, Math.PI * 1.98);
      ctx.quadraticCurveTo(0, headY - 46, -54, headY - 12);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (role === 'guest_kid') {
      ctx.fillStyle = '#36231B';
      ctx.beginPath();
      ctx.arc(0, headY - 12, 56, Math.PI * 1.0, Math.PI * 2.0);
      ctx.quadraticCurveTo(16, headY - 30, -54, headY - 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // Cute tiny red hairclip
      ctx.fillStyle = '#EF4444';
      ctx.beginPath();
      ctx.roundRect(18, headY - 44, 14, 7, 3);
      ctx.fill();
      ctx.stroke();
    }

    // Signature Eyes from z_f221aea4.PNG (white sclera + ringed iris + pupil + highlight!)
    const eyeY = headY - 4;
    [-19, 19].forEach((ex, idx) => {
      const eyeR = emo === 'shocked' || emo === 'panic' ? 13.5 : 11.5;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.arc(ex, eyeY, eyeR, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Iris ring + black pupil
      const lookX = emo === 'panic' ? -2 : 1.5;
      const irisR = emo === 'shocked' || emo === 'panic' ? 5.2 : 6.4;
      ctx.fillStyle = '#3E2723';
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 0.5, irisR, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(ex + lookX, eyeY + 0.5, irisR * 0.55, 0, Math.PI * 2);
      ctx.fill();

      // Crisp white catchlight
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ex + lookX + 1.8, eyeY - 1.5, 1.8, 0, Math.PI * 2);
      ctx.fill();

      if (emo === 'deadpan') {
        ctx.fillStyle = skin;
        ctx.beginPath();
        ctx.rect(ex - 13, eyeY - 14, 26, 11);
        ctx.fill();
        ctx.strokeStyle = INK;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(ex - 12, eyeY - 3);
        ctx.lineTo(ex + 12, eyeY - 3);
        ctx.stroke();
      }

      // Guest Auntie round glasses
      if (role === 'guest') {
        ctx.strokeStyle = '#3B2820';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.arc(ex, eyeY, 16, 0, Math.PI * 2);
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
    ctx.lineWidth = 3.8;
    if (emo === 'angry') {
      ctx.beginPath();
      ctx.moveTo(-31, headY - 26);
      ctx.lineTo(-9, headY - 18);
      ctx.moveTo(31, headY - 26);
      ctx.lineTo(9, headY - 18);
      ctx.stroke();
    } else if (emo === 'shocked' || emo === 'panic') {
      ctx.beginPath();
      ctx.moveTo(-30, headY - 26);
      ctx.quadraticCurveTo(-19, headY - 33, -9, headY - 25);
      ctx.moveTo(9, headY - 25);
      ctx.quadraticCurveTo(19, headY - 33, 30, headY - 26);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(-29, headY - 22);
      ctx.quadraticCurveTo(-19, headY - 27, -9, headY - 22);
      ctx.moveTo(9, headY - 22);
      ctx.quadraticCurveTo(19, headY - 27, 29, headY - 22);
      ctx.stroke();
    }

    // Subtle tiny nose
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, headY + 10, 4.2, -0.4, Math.PI * 0.72);
    ctx.stroke();

    // Classic Turkish mustache for Dad
    if (role === 'dad') {
      ctx.fillStyle = '#374151';
      ctx.beginPath();
      ctx.moveTo(-20, headY + 21);
      ctx.quadraticCurveTo(0, headY + 12, 20, headY + 21);
      ctx.quadraticCurveTo(0, headY + 25, -20, headY + 21);
      ctx.fill();
      ctx.stroke();
    }

    // Signature Mouth (white teeth + pink tongue look from z_f221aea4.PNG!)
    const my = headY + 28;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.4;
    if (emo === 'angry') {
      ctx.fillStyle = '#7F1D1D';
      ctx.beginPath();
      ctx.roundRect(-18, my - 5, 36, 15 + talkPhase * 9, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-13, my - 3, 26, 5.5);
    } else if (emo === 'shocked' || emo === 'panic') {
      ctx.fillStyle = '#7F1D1D';
      ctx.beginPath();
      ctx.ellipse(0, my + 2, 12, 10 + talkPhase * 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-7, my - 6, 14, 4);
    } else if (opts.talking) {
      const mh = 7 + talkPhase * 9;
      ctx.fillStyle = '#8B2635';
      ctx.beginPath();
      ctx.ellipse(0, my + 1, 15, mh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-10, my - mh + 1, 20, 4);
      ctx.fillStyle = '#F472B6';
      ctx.beginPath();
      ctx.ellipse(0, my + mh - 3, 7, 3, 0, 0, Math.PI);
      ctx.fill();
    } else if (emo === 'angel' || emo === 'polite' || emo === 'happy') {
      ctx.fillStyle = '#8B2635';
      ctx.beginPath();
      ctx.moveTo(-15, my - 3);
      ctx.lineTo(15, my - 3);
      ctx.quadraticCurveTo(0, my + 14, -15, my - 3);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(-11, my - 2.5, 22, 4);
    } else {
      ctx.beginPath();
      ctx.moveTo(-12, my + 2);
      ctx.lineTo(12, my + 2);
      ctx.stroke();
    }
  } else {
    // Spider-Boy big white mask eyes!
    [-19, 19].forEach((ex, idx) => {
      const sign = idx === 0 ? -1 : 1;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#111827';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(ex - sign * 8, headY - 4);
      ctx.quadraticCurveTo(ex + sign * 8, headY - 22, ex + sign * 21, headY - 12);
      ctx.quadraticCurveTo(ex + sign * 12, headY + 10, ex - sign * 8, headY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
  }

  // Sweat drop
  if (opts.sweat) {
    const sy = headY - 18 + Math.sin(t * 5) * 3;
    ctx.fillStyle = '#7DD3FC';
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(46, sy - 12);
    ctx.quadraticCurveTo(54, sy + 2, 46, sy + 9);
    ctx.quadraticCurveTo(38, sy + 2, 46, sy - 12);
    ctx.fill();
    ctx.stroke();
  }

  // Glowing golden halo
  if ((opts.halo ?? 0) > 0.05) {
    ctx.save();
    ctx.globalAlpha = clamp(opts.halo ?? 0);
    const hy = headY - 82 + Math.sin(t * 3) * 3.5;
    ctx.strokeStyle = '#F59E0B';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, hy, 40, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 3.5;
    ctx.stroke();
    ctx.restore();
  }

  // 6) Arms + Signature Hands-on-Hips Idle Pose from z_f221aea4.PNG!
  const armPose = opts.armPose ?? 'idle';
  const handFill = role === 'spider_son' ? '#DC2626' : skin;

  const drawBentArm = (
    sx: number,
    sy: number,
    mx: number,
    my: number,
    ex: number,
    ey: number
  ) => {
    ctx.strokeStyle = INK;
    ctx.lineWidth = 19;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(mx, my);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.strokeStyle = torsoColor;
    ctx.lineWidth = 11;
    ctx.stroke();

    ctx.fillStyle = handFill;
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.8;
    ctx.beginPath();
    ctx.arc(ex, ey, 11.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  };

  if (armPose === 'tray') {
    drawBentArm(-39, -234, -52, -182, -28, -168);
    drawBentArm(39, -234, 52, -182, 28, -168);
    drawSlimTeaTray(ctx, 12, -172, t);
  } else if (armPose === 'hand_mouth') {
    drawBentArm(-40, -234, -64, -188, -36, -142);
    drawBentArm(39, -234, 52, -258, 12, -288);
  } else if (armPose === 'wave') {
    const wy = Math.sin(t * 10) * 12;
    drawBentArm(-40, -234, -64, -188, -38, -142);
    drawBentArm(39, -234, 68, -264, 86, -298 + wy);
  } else if (armPose === 'point') {
    drawBentArm(-40, -234, -64, -188, -38, -142);
    drawBentArm(40, -234, 78, -234, 110, -234);
  } else if (armPose === 'slipper') {
    const swing = Math.sin(t * 11) * 12;
    drawBentArm(-40, -234, -64, -188, -38, -142);
    drawBentArm(39, -234, 68, -268, 86, -304 + swing);
    drawSlimSlipperProp(ctx, 98, -335 + swing, -0.42 + Math.sin(t * 11) * 0.18, 0.88);
  } else if (armPose === 'defend') {
    drawBentArm(-39, -234, -66, -252, -80, -280);
    drawBentArm(39, -234, 66, -252, 80, -280);
  } else if (armPose === 'tea_remote') {
    drawBentArm(-40, -234, -62, -190, -40, -168);
    drawBentArm(40, -234, 62, -196, 82, -206);
  } else {
    // Classic z_f221aea4.PNG hands-on-hips idle!
    drawBentArm(-40, -234, -64, -184, -36, -142);
    drawBentArm(40, -234, 64, -184, 36, -142);
  }

  ctx.restore();
}
