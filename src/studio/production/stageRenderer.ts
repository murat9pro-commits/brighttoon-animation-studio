import { clamp, easeOutBack, easeOutCubic, lerp } from '../charAndProps';
import {
  drawBrightToonChar,
  type BrightToonArmPose,
  type BrightToonEmotion,
} from '../brightToonCharRenderer';
import {
  LONG_H,
  LONG_W,
  drawBuiltinStudioEnvironment,
  drawClassroomWoodenDesk,
  drawWideSpeechBubble,
} from '../brightLongYalanRenderer';
import { getCachedMedia } from './assetDb';
import type {
  ActorAction,
  ActorExpression,
  DialogueCue,
  SceneActor,
  SceneProp,
  StudioCharacter,
  StudioProject,
  StudioScene,
} from './types';

const INK = '#231A16';

export interface SceneLookupResult {
  scene: StudioScene;
  sceneIndex: number;
  sceneStart: number;
  localTime: number;
  prevScene?: StudioScene;
}

export function getTotalProjectDuration(project: StudioProject): number {
  const sum = project.scenes.reduce((acc, s) => acc + Math.max(0.5, s.duration), 0);
  return Math.max(1, Number(sum.toFixed(2)));
}

export function findSceneAtTime(project: StudioProject, t: number): SceneLookupResult | null {
  if (project.scenes.length === 0) return null;
  const ct = Math.max(0, t);
  let cursor = 0;
  for (let i = 0; i < project.scenes.length; i++) {
    const s = project.scenes[i];
    const dur = Math.max(0.5, s.duration);
    if (ct < cursor + dur || i === project.scenes.length - 1) {
      return {
        scene: s,
        sceneIndex: i,
        sceneStart: cursor,
        localTime: clamp(ct - cursor, 0, dur),
        prevScene: i > 0 ? project.scenes[i - 1] : undefined,
      };
    }
    cursor += dur;
  }
  return null;
}

export function getSceneStartTime(project: StudioProject, sceneIndex: number): number {
  let cursor = 0;
  for (let i = 0; i < Math.min(sceneIndex, project.scenes.length); i++) {
    cursor += Math.max(0.5, project.scenes[i].duration);
  }
  return Number(cursor.toFixed(2));
}

function mapActionToPose(action: ActorAction): BrightToonArmPose {
  switch (action) {
    case 'gesture_point':
      return 'point';
    case 'gesture_wave':
      return 'wave';
    case 'shove':
      return 'shove';
    case 'shield':
      return 'shield';
    case 'head_hold':
      return 'head_hold';
    case 'clap':
      return 'clap';
    case 'whisper':
      return 'whisper';
    case 'reach_shoulder':
      return 'reach_shoulder';
    case 'hands_cheeks':
      return 'hands_cheeks';
    case 'sit':
      return 'desk_rest';
    default:
      return 'idle';
  }
}

function mapExprToToonEmo(expr: ActorExpression): BrightToonEmotion {
  switch (expr) {
    case 'happy':
      return 'happy';
    case 'angry':
      return 'angry';
    case 'sad':
      return 'sad';
    case 'shocked':
      return 'shocked';
    case 'scheming':
      return 'scheming';
    case 'thinking':
      return 'thinking';
    default:
      return 'happy';
  }
}

function computeSpeechMouthLevel(
  cue: DialogueCue | undefined,
  localTime: number,
  globalTime: number
): number {
  if (!cue) return 0;
  const rel = localTime - cue.startOffset;
  if (rel < 0 || rel > cue.duration) return 0;

  if (cue.audioAssetId) {
    const media = getCachedMedia(cue.audioAssetId);
    if (media?.envelope10ms && media.envelope10ms.length > 0) {
      const idx = Math.floor((rel + (cue.trimStart ?? 0)) * 100);
      if (idx >= 0 && idx < media.envelope10ms.length) {
        return clamp(media.envelope10ms[idx], 0, 1);
      }
    }
  }

  // Organic multi-harmonic cadence (avoids mechanical constant flapping)
  const syllable = Math.abs(Math.sin(globalTime * 11.4 + cue.startOffset * 3.1));
  const breath = 0.55 + 0.45 * Math.sin(globalTime * 4.3);
  return clamp(syllable * breath * 0.95, 0.12, 1);
}

function resolveActorTransform(
  actor: SceneActor,
  scene: StudioScene,
  localTime: number,
  globalTime: number,
  allActors: SceneActor[]
) {
  const dur = Math.max(0.5, scene.duration);
  const u = clamp(localTime / dur);
  let x = lerp(actor.startX, actor.endX, easeOutCubic(u));
  let y = lerp(actor.startY, actor.endY, easeOutCubic(u));
  let alpha = 1;
  let walking = actor.action === 'walk' || actor.action === 'run';
  const isRun = actor.action === 'run' || actor.entrance.startsWith('run_') || actor.exit.startsWith('run_');
  let scaleMod = 1;
  let bodyLean = 0;
  let jumpY = 0;
  let headTilt = 0;

  // Entrance window (first 1.05s)
  const entDur = Math.min(1.05, dur * 0.38);
  if (actor.entrance !== 'none' && localTime < entDur) {
    const eu = easeOutCubic(clamp(localTime / entDur));
    if (actor.entrance === 'walk_in_left' || actor.entrance === 'run_in_left') {
      x = lerp(-180, x, eu);
      walking = true;
    } else if (actor.entrance === 'walk_in_right' || actor.entrance === 'run_in_right') {
      x = lerp(LONG_W + 180, x, eu);
      walking = true;
    } else if (actor.entrance === 'pop_in') {
      scaleMod = easeOutBack(clamp(localTime / Math.min(0.45, entDur)));
    } else if (actor.entrance === 'fade_in') {
      alpha = eu;
    }
  }

  // Exit window (last 1.05s)
  const exDur = Math.min(1.05, dur * 0.35);
  if (actor.exit !== 'none' && localTime > dur - exDur) {
    const xu = easeOutCubic(clamp((localTime - (dur - exDur)) / exDur));
    if (actor.exit === 'walk_out_left' || actor.exit === 'run_out_left') {
      x = lerp(x, -220, xu);
      walking = true;
    } else if (actor.exit === 'walk_out_right' || actor.exit === 'run_out_right') {
      x = lerp(x, LONG_W + 220, xu);
      walking = true;
    } else if (actor.exit === 'fade_out') {
      alpha = 1 - xu;
    }
  }

  // Expressive action dynamics & character-to-character reactions
  if (actor.action === 'shove') {
    bodyLean = 0.22;
  } else if (actor.action === 'shield') {
    bodyLean = 0.16;
  } else if (actor.action === 'head_hold') {
    bodyLean = -0.14;
    headTilt = Math.sin(globalTime * 4) * 0.08;
  } else if (actor.action === 'whisper') {
    bodyLean = 0.18;
  } else if (actor.action === 'clap') {
    jumpY = Math.abs(Math.sin(globalTime * 8)) * 16;
  } else if (actor.action === 'reach_shoulder') {
    bodyLean = 0.12;
  }

  // Check if another actor is shoving this actor!
  const shover = allActors.find(
    (other) => other.id !== actor.id && other.action === 'shove' && other.interactWithActorId === actor.id
  );
  if (shover && u > 0.35 && u < 0.78) {
    const recoil = Math.sin(((u - 0.35) / 0.43) * Math.PI);
    const pushDir = shover.startX <= actor.startX ? 1 : -1;
    x += pushDir * recoil * 115;
    jumpY = Math.max(jumpY, recoil * 28);
    bodyLean = -0.24 * pushDir * actor.facing;
  }

  // Organic walk / run bounce & breathing
  const strideHz = isRun ? 14 : 8.5;
  if (walking) {
    jumpY += Math.abs(Math.sin(globalTime * strideHz)) * (isRun ? 22 : 11);
    bodyLean += isRun ? 0.18 : 0.08;
  } else {
    // Subtle alive breathing shift so characters never freeze like cardboard
    bodyLean += Math.sin(globalTime * 1.7 + actor.startX * 0.01) * 0.025;
  }

  // Eye look offset
  let eyeDir = 0;
  if (actor.eyeLook === 'left') eyeDir = -1;
  else if (actor.eyeLook === 'right') eyeDir = 1;
  else if (actor.eyeLook === 'target' && actor.interactWithActorId) {
    const target = allActors.find((a) => a.id === actor.interactWithActorId);
    if (target) eyeDir = target.startX >= x ? 1 : -1;
  }

  return { x, y, alpha, walking, scaleMod, bodyLean, jumpY, headTilt, eyeDir };
}

function drawImportedCharacterSprite(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  scale: number,
  facing: 1 | -1,
  walking: boolean,
  jumpY: number,
  bodyLean: number,
  mouthLevel: number,
  useOverlay: boolean,
  globalTime: number,
  alpha: number
) {
  const targetH = 380 * scale;
  const aspect = img.naturalWidth > 0 && img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 0.7;
  const targetW = targetH * aspect;

  // Ground shadow stays anchored on floor
  ctx.save();
  ctx.globalAlpha = 0.25 * alpha;
  ctx.fillStyle = '#090D16';
  ctx.beginPath();
  ctx.ellipse(x, y + 6, Math.max(46, targetW * 0.34 - jumpY * 0.3), 14, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const squashY = walking ? 1 - Math.abs(Math.sin(globalTime * 8.5)) * 0.04 : 1 + Math.sin(globalTime * 2.4) * 0.014;
  const squashX = 2 - squashY;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y - jumpY);
  ctx.rotate(bodyLean * facing * 0.65);
  ctx.scale(facing * squashX, squashY);
  ctx.drawImage(img, -targetW / 2, -targetH, targetW, targetH);

  // Optional procedural animated lip-sync mouth & blinking overlay for imported PNGs
  if (useOverlay) {
    const headY = -targetH * 0.78;
    // Subtle blink band if enabled, and clean talking mouth cue
    if (mouthLevel > 0.05) {
      const mw = 18;
      const mh = 5 + mouthLevel * 18;
      ctx.fillStyle = '#7F1D1D';
      ctx.strokeStyle = INK;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(0, headY + targetH * 0.09, mw, mh, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawBuiltinOrImportedActor(
  ctx: CanvasRenderingContext2D,
  actor: SceneActor,
  charDef: StudioCharacter,
  scene: StudioScene,
  localTime: number,
  globalTime: number,
  mouthLevel: number,
  isActiveSpeaker: boolean,
  allActors: SceneActor[]
) {
  const tr = resolveActorTransform(actor, scene, localTime, globalTime, allActors);
  if (tr.alpha <= 0.01) return;

  // Check if an expression variant PNG or default PNG is assigned
  const exprAssetId = charDef.expressionAssetMap[actor.expression] || charDef.defaultAssetId;
  const cachedSprite = getCachedMedia(exprAssetId);

  if (cachedSprite?.image && cachedSprite.image.complete && cachedSprite.image.naturalWidth > 0) {
    drawImportedCharacterSprite(
      ctx,
      cachedSprite.image,
      tr.x,
      tr.y,
      actor.scale * tr.scaleMod,
      actor.facing,
      tr.walking,
      tr.jumpY,
      tr.bodyLean,
      isActiveSpeaker ? mouthLevel : 0,
      charDef.useProceduralFaceOverlay,
      globalTime,
      tr.alpha
    );
    return;
  }

  // Fallback / Built-in vector 2D expressive toon rig
  ctx.save();
  ctx.globalAlpha = tr.alpha;
  const pose = mapActionToPose(actor.action);
  const emo = isActiveSpeaker && actor.expression === 'neutral' ? 'happy' : mapExprToToonEmo(actor.expression);

  drawBrightToonChar(
    ctx,
    tr.x,
    tr.y,
    charDef.builtInRole ?? 'mert',
    {
      scale: actor.scale * tr.scaleMod,
      facing: actor.facing,
      emo,
      armPose: pose,
      talking: isActiveSpeaker && mouthLevel > 0.08,
      walking: tr.walking,
      seated: actor.action === 'sit',
      bodyLean: tr.bodyLean,
      headTilt: tr.headTilt + tr.eyeDir * 0.06,
      jumpY: tr.jumpY,
      blinkSeed: actor.layerOrder * 1.43 + actor.startX * 0.01,
    },
    globalTime
  );

  if (actor.action === 'sit') {
    drawClassroomWoodenDesk(ctx, tr.x, tr.y - 36, 220, 100, true);
  }
  ctx.restore();
}

function drawScenePropItem(
  ctx: CanvasRenderingContext2D,
  prop: SceneProp,
  scene: StudioScene,
  localTime: number,
  globalTime: number
) {
  const u = clamp(localTime / Math.max(0.5, scene.duration));
  let px = lerp(prop.x, prop.endX, easeOutCubic(u));
  let py = lerp(prop.y, prop.endY, easeOutCubic(u));
  let rot = (prop.rotationDeg * Math.PI) / 180;

  if (prop.motionPreset === 'bob') {
    py += Math.sin(globalTime * 4 + prop.layerOrder) * 10;
  } else if (prop.motionPreset === 'fly_arc') {
    py -= Math.sin(u * Math.PI) * 160;
    rot += u * 0.8;
  } else if (prop.motionPreset === 'bounce_slam') {
    if (u < 0.35) {
      py -= Math.abs(Math.sin((u / 0.35) * Math.PI * 2)) * 45;
    }
  } else if (prop.motionPreset === 'orbit') {
    px += Math.cos(globalTime * 3) * 26;
    py += Math.sin(globalTime * 3) * 18;
  }

  const cached = getCachedMedia(prop.assetId);
  if (cached?.image && cached.image.complete && cached.image.naturalWidth > 0) {
    const h = 140 * prop.scale;
    const w = h * (cached.image.naturalWidth / Math.max(1, cached.image.naturalHeight));
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(rot);
    ctx.drawImage(cached.image, -w / 2, -h / 2, w, h);
    ctx.restore();
    return;
  }

  // Built-in clean vector prop
  ctx.save();
  ctx.translate(px, py);
  ctx.rotate(rot);
  ctx.scale(prop.scale, prop.scale);
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;

  if (prop.builtinProp === 'backpack') {
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.roundRect(-48, -46, 96, 92, 18);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#15803D';
    ctx.beginPath();
    ctx.roundRect(-34, 4, 68, 34, 10);
    ctx.fill();
    ctx.stroke();
  } else if (prop.builtinProp === 'hdmi_cable') {
    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-60, 0);
    ctx.bezierCurveTo(-20, 45, 20, -35, 60, 10);
    ctx.stroke();
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(54, 0, 22, 18);
    ctx.strokeRect(54, 0, 22, 18);
  } else if (prop.builtinProp === 'phone') {
    ctx.fillStyle = '#1E293B';
    ctx.beginPath();
    ctx.roundRect(-24, -44, 48, 88, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#38BDF8';
    ctx.fillRect(-18, -32, 36, 60);
  } else {
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.roundRect(-42, -30, 84, 60, 8);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

function drawStudioSubtitleBar(ctx: CanvasRenderingContext2D, speaker: string | null, text: string) {
  if (!text.trim()) return;
  ctx.save();
  ctx.font = '800 32px "Plus Jakarta Sans", "Trebuchet MS", sans-serif';
  const prefix = speaker ? `${speaker}: ` : '';
  const full = `${prefix}${text.trim()}`;
  const metrics = ctx.measureText(full);
  const bw = clamp(metrics.width + 72, 360, 1680);
  const bh = 74;
  const x = (LONG_W - bw) / 2;
  const y = LONG_H - 108;

  ctx.fillStyle = 'rgba(11, 13, 18, 0.82)';
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, bw, bh, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = speaker ? '#FACC15' : '#F8FAFC';
  ctx.fillText(full, LONG_W / 2, y + bh / 2 + 1, bw - 36);
  ctx.restore();
}

// Render a single isolated scene (without transitions) into target ctx
function renderSingleSceneLayer(
  ctx: CanvasRenderingContext2D,
  project: StudioProject,
  scene: StudioScene,
  localTime: number,
  globalTime: number
) {
  const dur = Math.max(0.5, scene.duration);
  const u = clamp(localTime / dur);
  const cam = scene.camera;

  let camZoom = lerp(cam.startZoom, cam.endZoom, easeOutCubic(u));
  let camPanX = lerp(cam.startPanX, cam.endPanX, easeOutCubic(u));
  let camPanY = lerp(cam.startPanY, cam.endPanY, easeOutCubic(u));

  // Optional smooth camera tracking toward a specific actor!
  if (cam.trackActorId && !project.trackStates.muted.camera) {
    const tracked = scene.actors.find((a) => a.id === cam.trackActorId);
    if (tracked) {
      const tr = resolveActorTransform(tracked, scene, localTime, globalTime, scene.actors);
      camPanX += (LONG_W / 2 - tr.x) * 0.28;
    }
  }

  if (project.trackStates.muted.camera) {
    camZoom = 1;
    camPanX = 0;
    camPanY = 0;
  }

  const shakeX = cam.shake > 0 ? Math.sin(globalTime * 46) * cam.shake : 0;
  const shakeY = cam.shake > 0 ? Math.cos(globalTime * 39) * cam.shake * 0.6 : 0;

  // 1) Background layer with parallax scaling
  ctx.save();
  const bgZoom = 1 + (camZoom - 1) * (0.45 + scene.parallaxDepth * 0.55);
  const bgPanX = (camPanX + shakeX) * (1 - scene.parallaxDepth * 0.4);
  const bgPanY = (camPanY + shakeY) * (1 - scene.parallaxDepth * 0.4);
  ctx.translate(LONG_W / 2 + bgPanX, LONG_H * 0.56 + bgPanY);
  ctx.scale(bgZoom, bgZoom);
  ctx.translate(-LONG_W / 2, -LONG_H * 0.56);

  if (!project.trackStates.muted.backgrounds) {
    const bgMedia = getCachedMedia(scene.backgroundAssetId);
    if (bgMedia?.image && bgMedia.image.complete && bgMedia.image.naturalWidth > 0) {
      // Cover-fit 16:9 image with subtle overscan for parallax
      const overscan = 1.08;
      const scale = Math.max((LONG_W * overscan) / bgMedia.image.naturalWidth, (LONG_H * overscan) / bgMedia.image.naturalHeight);
      const dw = bgMedia.image.naturalWidth * scale;
      const dh = bgMedia.image.naturalHeight * scale;
      ctx.drawImage(bgMedia.image, (LONG_W - dw) / 2, (LONG_H - dh) / 2, dw, dh);
    } else {
      drawBuiltinStudioEnvironment(ctx, scene.builtinBgPreset, globalTime, u);
    }
  } else {
    ctx.fillStyle = '#0E1015';
    ctx.fillRect(0, 0, LONG_W, LONG_H);
  }
  ctx.restore();

  // 2) Imported Video Clips (background/fullscreen/cutaway plates)
  if (!project.trackStates.muted.video_clips) {
    const sortedClips = [...scene.videoClips].sort((a, b) => a.layerOrder - b.layerOrder);
    for (const clip of sortedClips) {
      if (localTime < clip.startOffset || localTime > clip.startOffset + clip.duration) continue;
      const vMedia = getCachedMedia(clip.assetId);
      const vid = vMedia?.video;
      if (!vid || vid.readyState < 2) continue;

      ctx.save();
      ctx.globalAlpha = clamp(clip.opacity, 0, 1);
      if (clip.mode === 'pip') {
        const pw = 560;
        const ph = 315;
        const px = LONG_W - pw - 60;
        const py = 70;
        ctx.fillStyle = INK;
        ctx.beginPath();
        ctx.roundRect(px - 6, py - 6, pw + 12, ph + 12, 16);
        ctx.fill();
        ctx.beginPath();
        ctx.roundRect(px, py, pw, ph, 12);
        ctx.clip();
        ctx.drawImage(vid, px, py, pw, ph);
      } else {
        const sc = Math.max(LONG_W / Math.max(1, vid.videoWidth), LONG_H / Math.max(1, vid.videoHeight));
        const dw = vid.videoWidth * sc;
        const dh = vid.videoHeight * sc;
        ctx.drawImage(vid, (LONG_W - dw) / 2, (LONG_H - dh) / 2, dw, dh);
      }
      ctx.restore();
    }
  }

  // 3) Foreground Camera Plane (Characters + Props + Bubbles)
  ctx.save();
  ctx.translate(LONG_W / 2 + camPanX + shakeX, LONG_H * 0.56 + camPanY + shakeY);
  ctx.scale(camZoom, camZoom);
  ctx.translate(-LONG_W / 2, -LONG_H * 0.56);

  // Active dialogue cue at localTime (strict single active speaker!)
  const activeDialogue = scene.dialogueLines.find(
    (d) => localTime >= d.startOffset && localTime <= d.startOffset + d.duration
  );
  const mouthLevel = computeSpeechMouthLevel(activeDialogue, localTime, globalTime);

  // Draw Props behind or layered with actors
  const sortedProps = [...scene.props].sort((a, b) => a.layerOrder - b.layerOrder);
  for (const p of sortedProps.filter((pr) => pr.layerOrder < 2)) {
    drawScenePropItem(ctx, p, scene, localTime, globalTime);
  }

  // Draw Characters sorted by layerOrder
  if (!project.trackStates.muted.characters) {
    const sortedActors = [...scene.actors].sort((a, b) => a.layerOrder - b.layerOrder);
    for (const actor of sortedActors) {
      const charDef =
        project.characters.find((c) => c.id === actor.characterId) ?? project.characters[0];
      if (!charDef) continue;
      const isSpeaker = Boolean(activeDialogue && activeDialogue.speakerCharacterId === charDef.id);
      const effectiveActor = project.trackStates.muted.animations
        ? { ...actor, entrance: 'none' as const, exit: 'none' as const, action: 'idle' as const }
        : actor;
      drawBuiltinOrImportedActor(
        ctx,
        effectiveActor,
        charDef,
        scene,
        localTime,
        globalTime,
        mouthLevel,
        isSpeaker,
        scene.actors
      );
    }
  }

  for (const p of sortedProps.filter((pr) => pr.layerOrder >= 2)) {
    drawScenePropItem(ctx, p, scene, localTime, globalTime);
  }

  // Speech Bubble for active speaker
  if (activeDialogue && activeDialogue.showBubble && !project.trackStates.muted.dialogue) {
    const speakerActor = scene.actors.find((a) => a.characterId === activeDialogue.speakerCharacterId);
    const spX = speakerActor ? lerp(speakerActor.startX, speakerActor.endX, u) : LONG_W / 2;
    drawWideSpeechBubble(ctx, clamp(spX, 340, LONG_W - 340), 235, activeDialogue.text, spX, 355);
  }

  ctx.restore();

  // 4) Subtitles Track (either active dialogue or narration)
  if (!project.trackStates.muted.subtitles) {
    if (activeDialogue && activeDialogue.text) {
      drawStudioSubtitleBar(ctx, activeDialogue.speakerName, activeDialogue.text);
    } else if (
      scene.narration.showSubtitle &&
      scene.narration.text &&
      localTime >= scene.narration.startOffset &&
      localTime <= scene.narration.startOffset + scene.narration.duration
    ) {
      drawStudioSubtitleBar(ctx, null, scene.narration.text);
    }
  }
}

let offscreenTransCanvas: HTMLCanvasElement | null = null;
function getTransitionScratchCanvas(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (!offscreenTransCanvas) {
    offscreenTransCanvas = document.createElement('canvas');
    offscreenTransCanvas.width = LONG_W;
    offscreenTransCanvas.height = LONG_H;
  }
  return offscreenTransCanvas;
}

export function renderStudioProjectFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  project: StudioProject,
  globalTime: number
) {
  ctx.save();
  ctx.clearRect(0, 0, w, h);
  ctx.scale(w / LONG_W, h / LONG_H);

  const hit = findSceneAtTime(project, globalTime);
  if (!hit) {
    ctx.fillStyle = '#0B0D12';
    ctx.fillRect(0, 0, LONG_W, LONG_H);
    ctx.restore();
    return;
  }

  const { scene, localTime, prevScene } = hit;
  const transDur = Math.min(scene.transition.duration, Math.max(0, scene.duration * 0.4));

  if (prevScene && scene.transition.type !== 'cut' && transDur > 0.05 && localTime < transDur) {
    const tu = clamp(localTime / transDur);
    const scratch = getTransitionScratchCanvas();
    const sctx = scratch?.getContext('2d');

    if (scene.transition.type === 'dip_black') {
      if (tu < 0.5) {
        renderSingleSceneLayer(ctx, project, prevScene, prevScene.duration - (transDur * 0.5 - localTime), globalTime);
        ctx.fillStyle = `rgba(0,0,0,${(tu * 2).toFixed(3)})`;
        ctx.fillRect(0, 0, LONG_W, LONG_H);
      } else {
        renderSingleSceneLayer(ctx, project, scene, localTime, globalTime);
        ctx.fillStyle = `rgba(0,0,0,${((1 - tu) * 2).toFixed(3)})`;
        ctx.fillRect(0, 0, LONG_W, LONG_H);
      }
    } else if (scratch && sctx) {
      sctx.clearRect(0, 0, LONG_W, LONG_H);
      renderSingleSceneLayer(sctx, project, prevScene, prevScene.duration, globalTime);

      if (scene.transition.type === 'crossfade') {
        ctx.drawImage(scratch, 0, 0);
        ctx.save();
        ctx.globalAlpha = tu;
        renderSingleSceneLayer(ctx, project, scene, localTime, globalTime);
        ctx.restore();
      } else if (scene.transition.type === 'slide_left') {
        const shift = easeOutCubic(tu) * LONG_W;
        ctx.drawImage(scratch, -shift, 0);
        ctx.save();
        ctx.translate(LONG_W - shift, 0);
        renderSingleSceneLayer(ctx, project, scene, localTime, globalTime);
        ctx.restore();
      } else {
        // Horizontal wipe
        ctx.drawImage(scratch, 0, 0);
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, LONG_W * easeOutCubic(tu), LONG_H);
        ctx.clip();
        renderSingleSceneLayer(ctx, project, scene, localTime, globalTime);
        ctx.restore();
      }
    } else {
      renderSingleSceneLayer(ctx, project, scene, localTime, globalTime);
    }
  } else {
    renderSingleSceneLayer(ctx, project, scene, localTime, globalTime);
  }

  ctx.restore();
}

// Deterministic video clip seek sync for both scrubbing & FFmpeg frame capture
export async function syncSceneVideosForTime(
  project: StudioProject,
  globalTime: number
): Promise<void> {
  const hit = findSceneAtTime(project, globalTime);
  if (!hit) return;
  const { scene, localTime } = hit;
  const tasks: Promise<void>[] = [];

  for (const clip of scene.videoClips) {
    if (localTime < clip.startOffset || localTime > clip.startOffset + clip.duration) continue;
    const vid = getCachedMedia(clip.assetId)?.video;
    if (!vid) continue;
    const targetTime = Math.max(0, (localTime - clip.startOffset) + clip.trimStart);
    if (Math.abs(vid.currentTime - targetTime) < 0.025) continue;

    tasks.push(
      new Promise<void>((resolve) => {
        const onSeeked = () => {
          vid.removeEventListener('seeked', onSeeked);
          resolve();
        };
        vid.addEventListener('seeked', onSeeked, { once: true });
        try {
          vid.currentTime = targetTime;
        } catch {
          resolve();
        }
        setTimeout(() => {
          vid.removeEventListener('seeked', onSeeked);
          resolve();
        }, 350);
      })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
}
