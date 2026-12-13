import type { BrightToonRole } from '../brightToonCharRenderer';
import type { SfxKind } from '../types';

export type StudioFps = 24 | 30;

export type AssetCategory =
  | 'character'
  | 'expression'
  | 'background'
  | 'prop'
  | 'video_clip'
  | 'audio_dialogue'
  | 'audio_narration'
  | 'audio_music'
  | 'audio_sfx';

export interface StudioAsset {
  id: string;
  name: string;
  category: AssetCategory;
  mimeType: string;
  sizeBytes: number;
  width?: number;
  height?: number;
  durationSec?: number;
  hasAlpha?: boolean;
  characterId?: string;
  expressionKey?: ActorExpression;
  sceneTag?: string;
  createdAt: number;
}

export type ActorExpression =
  | 'neutral'
  | 'happy'
  | 'angry'
  | 'sad'
  | 'shocked'
  | 'thinking'
  | 'scheming';

export type ActorAction =
  | 'idle'
  | 'walk'
  | 'run'
  | 'sit'
  | 'gesture_point'
  | 'gesture_wave'
  | 'shove'
  | 'shield'
  | 'head_hold'
  | 'clap'
  | 'whisper'
  | 'reach_shoulder'
  | 'hands_cheeks';

export type ActorEntrance =
  | 'none'
  | 'walk_in_left'
  | 'walk_in_right'
  | 'run_in_left'
  | 'run_in_right'
  | 'pop_in'
  | 'fade_in';

export type ActorExit =
  | 'none'
  | 'walk_out_left'
  | 'walk_out_right'
  | 'run_out_left'
  | 'run_out_right'
  | 'fade_out';

export type EyeLookTarget = 'center' | 'left' | 'right' | 'up' | 'down' | 'target';

export type CameraFraming =
  | 'wide_establish'
  | 'medium_two_shot'
  | 'closeup_speaker'
  | 'dramatic_push'
  | 'tracking_pan'
  | 'low_angle';

export type TransitionType = 'cut' | 'crossfade' | 'dip_black' | 'slide_left' | 'wipe';

export type BuiltinBgPreset =
  | 'classroom_front'
  | 'classroom_door_reverse'
  | 'classroom_desk_pov'
  | 'classroom_blackout_sparks'
  | 'highway_300km'
  | 'hallway_corridor'
  | 'hallway_intercom_upshot'
  | 'hallway_night_bench'
  | 'cafeteria_line'
  | 'cafeteria_tables'
  | 'principal_desk_ots'
  | 'cctv_console'
  | 'airport_dawn';

export interface StudioCharacter {
  id: string;
  name: string;
  color: string;
  builtInRole?: BrightToonRole;
  defaultAssetId?: string;
  expressionAssetMap: Partial<Record<ActorExpression, string>>;
  useProceduralFaceOverlay: boolean;
}

export interface SceneActor {
  id: string;
  characterId: string;
  layerOrder: number;
  startX: number; // 0..1920
  endX: number;
  startY: number; // 0..1080
  endY: number;
  scale: number;
  facing: 1 | -1;
  entrance: ActorEntrance;
  exit: ActorExit;
  action: ActorAction;
  expression: ActorExpression;
  eyeLook: EyeLookTarget;
  interactWithActorId?: string;
  interactWithPropId?: string;
}

export type PropMotionPreset = 'static' | 'bob' | 'fly_arc' | 'bounce_slam' | 'orbit';

export interface SceneProp {
  id: string;
  name: string;
  assetId?: string;
  builtinProp?: 'backpack' | 'notebook' | 'folder' | 'toast' | 'phone' | 'hdmi_cable' | 'key';
  x: number;
  y: number;
  endX: number;
  endY: number;
  scale: number;
  rotationDeg: number;
  motionPreset: PropMotionPreset;
  layerOrder: number;
}

export interface SceneVideoClip {
  id: string;
  assetId: string;
  name: string;
  startOffset: number; // relative to scene start (sec)
  duration: number;
  trimStart: number;
  layerOrder: number;
  mode: 'fullscreen' | 'pip' | 'cutaway';
  opacity: number;
}

export interface DialogueCue {
  id: string;
  speakerCharacterId: string;
  speakerName: string;
  text: string;
  startOffset: number; // relative to scene start (sec)
  duration: number;
  audioAssetId?: string;
  trimStart?: number;
  volume: number;
  showBubble: boolean;
}

export interface SceneSfxCue {
  id: string;
  label: string;
  kind: SfxKind;
  audioAssetId?: string;
  atOffset: number; // relative to scene start (sec)
  duration: number;
  volume: number;
}

export interface StudioScene {
  id: string;
  sceneNumber: number;
  title: string;
  duration: number; // seconds
  builtinBgPreset: BuiltinBgPreset;
  backgroundAssetId?: string;
  parallaxDepth: number; // 0..1
  camera: {
    framing: CameraFraming;
    startZoom: number;
    endZoom: number;
    startPanX: number;
    endPanX: number;
    startPanY: number;
    endPanY: number;
    shake: number;
    trackActorId?: string;
  };
  transition: {
    type: TransitionType;
    duration: number;
  };
  actors: SceneActor[];
  props: SceneProp[];
  videoClips: SceneVideoClip[];
  dialogueLines: DialogueCue[];
  narration: {
    text: string;
    audioAssetId?: string;
    startOffset: number;
    duration: number;
    volume: number;
    showSubtitle: boolean;
  };
  sfxCues: SceneSfxCue[];
  notes?: string;
}

export interface AudioTrackClip {
  id: string;
  label: string;
  audioAssetId?: string;
  builtinUrls?: readonly string[];
  builtinGapSec?: number;
  startTime: number; // absolute seconds on project timeline
  duration: number;
  trimStart: number;
  volume: number;
}

export interface TrackStates {
  muted: Record<TimelineTrackKey, boolean>;
  locked: Record<TimelineTrackKey, boolean>;
}

export type TimelineTrackKey =
  | 'backgrounds'
  | 'characters'
  | 'animations'
  | 'video_clips'
  | 'dialogue'
  | 'narration'
  | 'music'
  | 'sfx'
  | 'subtitles'
  | 'camera';

export interface StudioProject {
  id: string;
  title: string;
  concept: string;
  language: 'tr' | 'en';
  fps: StudioFps;
  width: 1920;
  height: 1080;
  targetDurationSec: number;
  assets: StudioAsset[];
  characters: StudioCharacter[];
  scenes: StudioScene[];
  narrationMasterClips: AudioTrackClip[];
  musicClips: AudioTrackClip[];
  musicDucking: number; // 0..1
  proceduralMusicStyle: 'long_school_lies' | 'comedy_upbeat' | 'mystery_tension' | 'none';
  trackStates: TrackStates;
  updatedAt: number;
}
