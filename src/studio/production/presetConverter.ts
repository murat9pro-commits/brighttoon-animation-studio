import {
  BRIGHT_LONG_YALAN_META_BY_ID,
  BRIGHT_LONG_YALAN_PHRASES,
  LONG_YALAN_AUDIO_DURATION,
  LONG_YALAN_AUDIO_URLS,
  LONG_YALAN_CHAPTER_GAP,
  LONG_YALAN_CLOSING_HOLD,
  buildBrightLongYalanSfxCues,
} from '../brightLongYalanData';
import type {
  ActorAction,
  ActorExpression,
  BuiltinBgPreset,
  CameraFraming,
  SceneActor,
  StudioCharacter,
  StudioFps,
  StudioProject,
  StudioScene,
  TransitionType,
} from './types';

export const DEFAULT_STUDIO_CHARACTERS: StudioCharacter[] = [
  {
    id: 'char_mert',
    name: 'Mert',
    color: '#2563EB',
    builtInRole: 'mert',
    expressionAssetMap: {},
    useProceduralFaceOverlay: true,
  },
  {
    id: 'char_can',
    name: 'Can',
    color: '#16A34A',
    builtInRole: 'can',
    expressionAssetMap: {},
    useProceduralFaceOverlay: true,
  },
  {
    id: 'char_baba',
    name: 'Baba',
    color: '#EA580C',
    builtInRole: 'baba',
    expressionAssetMap: {},
    useProceduralFaceOverlay: true,
  },
  {
    id: 'char_selin',
    name: 'Selin Hoca',
    color: '#7C3AED',
    builtInRole: 'selin_hoca',
    expressionAssetMap: {},
    useProceduralFaceOverlay: true,
  },
  {
    id: 'char_mudur',
    name: 'Müdür Bey',
    color: '#DC2626',
    builtInRole: 'mudur',
    expressionAssetMap: {},
    useProceduralFaceOverlay: true,
  },
  {
    id: 'char_berkecan',
    name: 'Berkecan',
    color: '#D97706',
    builtInRole: 'berkecan',
    expressionAssetMap: {},
    useProceduralFaceOverlay: true,
  },
];

function mapSpeakerToCharId(speaker: string): string {
  const s = speaker.toLowerCase();
  if (s.includes('mert')) return 'char_mert';
  if (s.includes('can') && !s.includes('berke')) return 'char_can';
  if (s.includes('baba')) return 'char_baba';
  if (s.includes('selin') || s.includes('hoca')) return 'char_selin';
  if (s.includes('mudur') || s.includes('müdür')) return 'char_mudur';
  if (s.includes('berke')) return 'char_berkecan';
  return 'char_mert';
}

function mapKeyCueToBg(keyCue: string, loc: string): BuiltinBgPreset {
  if (keyCue === 'p1_dad_300km' || keyCue === 'p1_limit_warning') return 'highway_300km';
  if (keyCue === 'p3_early_flight_twist') return 'airport_dawn';
  if (keyCue === 'p2_fake_cctv') return 'cctv_console';
  if (keyCue === 'p1_dad_enters') return 'classroom_door_reverse';
  if (keyCue === 'p1_homework_panic' || keyCue === 'p1_cat_lie' || keyCue === 'p1_can_no_cat')
    return 'classroom_desk_pov';
  if (keyCue === 'p2_math_blackout' || keyCue === 'p2_exam_canceled')
    return 'classroom_blackout_sparks';
  if (keyCue === 'p1_pa_announce') return 'hallway_intercom_upshot';
  if (keyCue === 'p3_footsteps_panic' || keyCue === 'p3_dad_voice_closer' || keyCue === 'p1_hidden_bill')
    return 'hallway_night_bench';
  if (keyCue === 'p2_free_toast') return 'cafeteria_tables';
  if (loc === 'cafeteria') return 'cafeteria_line';
  if (loc === 'principal_office') return 'principal_desk_ots';
  if (loc === 'school_hallway') return 'hallway_corridor';
  return 'classroom_front';
}

export function buildPresetNineMinProject(fps: StudioFps = 24): StudioProject {
  const allSfx = buildBrightLongYalanSfxCues(BRIGHT_LONG_YALAN_PHRASES);
  const scenes: StudioScene[] = BRIGHT_LONG_YALAN_PHRASES.map((p, idx) => {
    const meta = BRIGHT_LONG_YALAN_META_BY_ID[p.id];
    const dur = Math.max(1.5, Number((p.end - p.start).toFixed(2)));
    const bg = mapKeyCueToBg(p.keyCue, p.location);

    const partnerCharId =
      meta?.speaker && meta.speaker !== 'narrator' && meta.speaker !== 'mert'
        ? mapSpeakerToCharId(meta.speaker)
        : p.keyCue.includes('dad') || p.keyCue.includes('baba')
          ? 'char_baba'
          : p.keyCue.includes('berkecan')
            ? 'char_berkecan'
            : p.keyCue.includes('mudur') || p.keyCue.includes('office')
              ? 'char_mudur'
              : p.keyCue.includes('teacher')
                ? 'char_selin'
                : 'char_can';

    const mertAction: ActorAction =
      p.keyCue === 'p2_mert_takes_blame'
        ? 'shield'
        : p.keyCue === 'p3_footsteps_panic'
          ? 'head_hold'
          : p.keyCue === 'p1_homework_panic' || p.keyCue === 'p1_cat_lie'
            ? 'whisper'
            : p.keyCue === 'p1_dad_enters' || p.keyCue === 'p3_twist_question'
              ? 'hands_cheeks'
              : 'gesture_point';

    const partnerAction: ActorAction =
      p.keyCue === 'p1_berkecan_cut'
        ? 'shove'
        : p.keyCue === 'p3_dad_shoulder' || p.keyCue === 'p3_dad_proud'
          ? 'reach_shoulder'
          : p.keyCue === 'p1_dad_enters' || p.keyCue === 'p3_early_flight_twist'
            ? 'gesture_wave'
            : 'idle';

    const actors: SceneActor[] = [
      {
        id: `actor_${idx}_1`,
        characterId: 'char_mert',
        layerOrder: 2,
        startX: p.keyCue === 'p2_mert_takes_blame' ? 580 : 720,
        endX: p.keyCue === 'p1_berkecan_cut' ? 600 : p.keyCue === 'p2_mert_takes_blame' ? 930 : 760,
        startY: 890,
        endY: 890,
        scale: 1.3,
        facing: 1,
        entrance: idx % 4 === 1 ? 'walk_in_left' : 'none',
        exit: 'none',
        action: mertAction,
        expression: meta?.clockRed ? 'sad' : meta?.magicBurst ? 'shocked' : 'thinking',
        eyeLook: 'right',
        interactWithActorId: `actor_${idx}_2`,
      },
      {
        id: `actor_${idx}_2`,
        characterId: partnerCharId,
        layerOrder: 1,
        startX: p.keyCue === 'p1_dad_enters' ? 1560 : 1220,
        endX: p.keyCue === 'p1_berkecan_cut' ? 980 : 1200,
        startY: 890,
        endY: 890,
        scale: 1.32,
        facing: -1,
        entrance: p.keyCue === 'p1_dad_enters' || p.keyCue === 'p1_berkecan_cut' ? 'walk_in_right' : 'none',
        exit: 'none',
        action: partnerAction,
        expression:
          partnerCharId === 'char_baba'
            ? 'happy'
            : partnerCharId === 'char_berkecan' || partnerCharId === 'char_mudur'
              ? 'angry'
              : 'shocked',
        eyeLook: 'left',
        interactWithActorId: `actor_${idx}_1`,
      },
    ];

    const sceneSfx = allSfx
      .filter((c) => c.at >= p.start && c.at < p.end)
      .map((c) => ({
        id: c.id,
        label: c.kind.replace('_', ' '),
        kind: c.kind,
        atOffset: Math.max(0, Number((c.at - p.start).toFixed(2))),
        duration: 0.7,
        volume: c.gain ?? 0.75,
      }));

    const isDialogue = Boolean(meta?.speaker && meta.speaker !== 'narrator');
    const framing: CameraFraming =
      meta?.cut === 'dramatic_closeup'
        ? 'dramatic_push'
        : meta?.cut === 'close_mert' || meta?.cut === 'close_speaker'
          ? 'closeup_speaker'
          : meta?.cut === 'crowd_pan'
            ? 'tracking_pan'
            : meta?.cut === 'two_shot'
              ? 'medium_two_shot'
              : 'wide_establish';

    return {
      id: `scene_${p.id}`,
      sceneNumber: idx + 1,
      title: p.shotTitle,
      duration: dur,
      builtinBgPreset: bg,
      parallaxDepth: 0.35,
      camera: {
        framing,
        startZoom: framing === 'dramatic_push' ? 1.04 : 1.0,
        endZoom: framing === 'dramatic_push' ? 1.22 : framing === 'closeup_speaker' ? 1.14 : 1.06,
        startPanX: framing === 'tracking_pan' ? -45 : 0,
        endPanX: framing === 'tracking_pan' ? 45 : 0,
        startPanY: 0,
        endPanY: framing === 'dramatic_push' ? -24 : 0,
        shake: meta?.magicBurst ? 6 : 0,
        trackActorId: isDialogue && meta?.speaker === 'mert' ? `actor_${idx}_1` : undefined,
      },
      transition: {
        type: idx === 0 ? 'cut' : idx % 5 === 0 ? 'crossfade' : idx % 13 === 0 ? 'dip_black' : 'cut',
        duration: idx % 5 === 0 || idx % 13 === 0 ? 0.45 : 0,
      },
      actors,
      props:
        p.keyCue === 'p2_cable_in_can_bag'
          ? [
              {
                id: `prop_${idx}_bag`,
                name: 'Sırt Çantası',
                builtinProp: 'backpack',
                x: 1030,
                y: 840,
                endX: 1030,
                endY: 840,
                scale: 1,
                rotationDeg: 0,
                motionPreset: 'bounce_slam',
                layerOrder: 3,
              },
              {
                id: `prop_${idx}_hdmi`,
                name: 'HDMI Kablosu',
                builtinProp: 'hdmi_cable',
                x: 920,
                y: 890,
                endX: 880,
                endY: 910,
                scale: 1,
                rotationDeg: 0,
                motionPreset: 'bob',
                layerOrder: 4,
              },
            ]
          : [],
      videoClips: [],
      dialogueLines: isDialogue
        ? [
            {
              id: `dlg_${idx}_1`,
              speakerCharacterId: mapSpeakerToCharId(meta?.speaker ?? 'mert'),
              speakerName:
                DEFAULT_STUDIO_CHARACTERS.find((c) => c.id === mapSpeakerToCharId(meta?.speaker ?? 'mert'))
                  ?.name ?? 'Mert',
              text: meta?.bubble || p.phrase,
              startOffset: 0.1,
              duration: Math.max(0.8, dur - 0.25),
              volume: 1,
              showBubble: true,
            },
          ]
        : [],
      narration: {
        text: isDialogue ? '' : p.phrase,
        startOffset: 0,
        duration: dur,
        volume: 1,
        showSubtitle: true,
      },
      sfxCues: sceneSfx,
    };
  });

  const totalDur = Number((LONG_YALAN_AUDIO_DURATION + LONG_YALAN_CLOSING_HOLD).toFixed(2));

  return {
    id: 'proj_24_saat_yalan',
    title: '24 Saat Yalan Kuralı · 9 Dk Bölüm',
    concept:
      'Okulda söylediği her yalan 24 saat boyunca gerçeğe dönüşen Mert, kibrine yenilip işleri kontrolden çıkarır ve sürenin dolmasına saniyeler kala dürüstlüğü seçer.',
    language: 'tr',
    fps,
    width: 1920,
    height: 1080,
    targetDurationSec: 540,
    assets: [],
    characters: DEFAULT_STUDIO_CHARACTERS,
    scenes,
    narrationMasterClips: [
      {
        id: 'vo_master_3parts',
        label: 'Seslendirme (3 Bölüm Birleşik WAV)',
        builtinUrls: LONG_YALAN_AUDIO_URLS,
        builtinGapSec: LONG_YALAN_CHAPTER_GAP,
        startTime: 0,
        duration: LONG_YALAN_AUDIO_DURATION,
        trimStart: 0,
        volume: 1,
      },
    ],
    musicClips: [
      {
        id: 'bgm_master',
        label: 'Dinamik Okul Komedisi & Gerilim Müziği',
        startTime: 0,
        duration: totalDur,
        trimStart: 0,
        volume: 0.78,
      },
    ],
    musicDucking: 0.55,
    proceduralMusicStyle: 'long_school_lies',
    trackStates: {
      muted: {
        backgrounds: false,
        characters: false,
        animations: false,
        video_clips: false,
        dialogue: false,
        narration: false,
        music: false,
        sfx: false,
        subtitles: false,
        camera: false,
      },
      locked: {
        backgrounds: false,
        characters: false,
        animations: false,
        video_clips: false,
        dialogue: false,
        narration: false,
        music: false,
        sfx: false,
        subtitles: false,
        camera: false,
      },
    },
    updatedAt: Date.now(),
  };
}

export function createBlankNineMinProject(title: string, concept: string, fps: StudioFps = 24): StudioProject {
  const scenes: StudioScene[] = [
    {
      id: `scene_${crypto.randomUUID().slice(0, 8)}`,
      sceneNumber: 1,
      title: 'Açılış Sahnesi',
      duration: 18,
      builtinBgPreset: 'classroom_front',
      parallaxDepth: 0.35,
      camera: {
        framing: 'wide_establish',
        startZoom: 1.0,
        endZoom: 1.08,
        startPanX: -20,
        endPanX: 20,
        startPanY: 0,
        endPanY: 0,
        shake: 0,
      },
      transition: { type: 'crossfade', duration: 0.4 },
      actors: [
        {
          id: 'actor_init_1',
          characterId: 'char_mert',
          layerOrder: 2,
          startX: 700,
          endX: 820,
          startY: 890,
          endY: 890,
          scale: 1.3,
          facing: 1,
          entrance: 'walk_in_left',
          exit: 'none',
          action: 'gesture_point',
          expression: 'happy',
          eyeLook: 'right',
        },
        {
          id: 'actor_init_2',
          characterId: 'char_can',
          layerOrder: 1,
          startX: 1220,
          endX: 1180,
          startY: 890,
          endY: 890,
          scale: 1.3,
          facing: -1,
          entrance: 'none',
          exit: 'none',
          action: 'idle',
          expression: 'thinking',
          eyeLook: 'left',
        },
      ],
      props: [],
      videoClips: [],
      dialogueLines: [
        {
          id: 'dlg_init_1',
          speakerCharacterId: 'char_mert',
          speakerName: 'Mert',
          text: 'Bugün okulda hiç kimsenin beklemediği bir şey olacak!',
          startOffset: 1.0,
          duration: 5.5,
          volume: 1,
          showBubble: true,
        },
      ],
      narration: {
        text: concept || 'Yeni 9 dakikalık animasyon hikayesi başlıyor.',
        startOffset: 0,
        duration: 18,
        volume: 1,
        showSubtitle: true,
      },
      sfxCues: [
        { id: 'sfx_init_1', label: 'Açılış Geçişi', kind: 'whoosh', atOffset: 0.1, duration: 0.5, volume: 0.7 },
      ],
    },
  ];

  return {
    id: `proj_${crypto.randomUUID().slice(0, 8)}`,
    title: title || 'Yeni 9 Dakikalık Animasyon Projesi',
    concept,
    language: 'tr',
    fps,
    width: 1920,
    height: 1080,
    targetDurationSec: 540,
    assets: [],
    characters: DEFAULT_STUDIO_CHARACTERS,
    scenes,
    narrationMasterClips: [],
    musicClips: [
      {
        id: 'bgm_default',
        label: 'Arka Plan Müziği',
        startTime: 0,
        duration: 18,
        trimStart: 0,
        volume: 0.7,
      },
    ],
    musicDucking: 0.55,
    proceduralMusicStyle: 'comedy_upbeat',
    trackStates: {
      muted: {
        backgrounds: false,
        characters: false,
        animations: false,
        video_clips: false,
        dialogue: false,
        narration: false,
        music: false,
        sfx: false,
        subtitles: false,
        camera: false,
      },
      locked: {
        backgrounds: false,
        characters: false,
        animations: false,
        video_clips: false,
        dialogue: false,
        narration: false,
        music: false,
        sfx: false,
        subtitles: false,
        camera: false,
      },
    },
    updatedAt: Date.now(),
  };
}

export interface GeneratedAiScriptResponse {
  episodeTitle?: string;
  logline?: string;
  castList?: Array<{ name: string; roleSummary?: string }>;
  scenes?: Array<{
    sceneNumber?: number;
    title?: string;
    durationSec?: number;
    locationKey?: string;
    cameraFraming?: string;
    transitionType?: string;
    narration?: string;
    dialogue?: Array<{
      speaker?: string;
      line?: string;
      emotion?: string;
      action?: string;
    }>;
    sfxLabel?: string;
    sfxKind?: string;
  }>;
}

const VALID_BGS: BuiltinBgPreset[] = [
  'classroom_front',
  'classroom_door_reverse',
  'classroom_desk_pov',
  'classroom_blackout_sparks',
  'highway_300km',
  'hallway_corridor',
  'hallway_intercom_upshot',
  'hallway_night_bench',
  'cafeteria_line',
  'cafeteria_tables',
  'principal_desk_ots',
  'cctv_console',
  'airport_dawn',
];

const VALID_FRAMINGS: CameraFraming[] = [
  'wide_establish',
  'medium_two_shot',
  'closeup_speaker',
  'dramatic_push',
  'tracking_pan',
  'low_angle',
];

const VALID_TRANSITIONS: TransitionType[] = ['cut', 'crossfade', 'dip_black', 'slide_left', 'wipe'];

export function aiScriptToStudioProject(
  aiData: GeneratedAiScriptResponse,
  concept: string,
  language: 'tr' | 'en',
  fps: StudioFps,
  existingCharacters: StudioCharacter[],
  existingAssets: StudioProject['assets']
): StudioProject {
  const palette = ['#2563EB', '#16A34A', '#EA580C', '#7C3AED', '#DC2626', '#0EA5E9'];
  const characters: StudioCharacter[] = [...existingCharacters];

  const ensureChar = (rawName: string): StudioCharacter => {
    const clean = rawName.trim() || 'Karakter';
    const found = characters.find((c) => c.name.toLowerCase() === clean.toLowerCase());
    if (found) return found;
    const builtInMatch =
      clean.toLowerCase().includes('baba') || clean.toLowerCase().includes('dad')
        ? ('baba' as const)
        : clean.toLowerCase().includes('müdür') || clean.toLowerCase().includes('principal')
          ? ('mudur' as const)
          : clean.toLowerCase().includes('hoca') || clean.toLowerCase().includes('teacher')
            ? ('selin_hoca' as const)
            : characters.length % 2 === 0
              ? ('mert' as const)
              : ('can' as const);
    const created: StudioCharacter = {
      id: `char_${crypto.randomUUID().slice(0, 6)}`,
      name: clean,
      color: palette[characters.length % palette.length],
      builtInRole: builtInMatch,
      expressionAssetMap: {},
      useProceduralFaceOverlay: true,
    };
    characters.push(created);
    return created;
  };

  for (const c of aiData.castList ?? []) {
    if (c.name) ensureChar(c.name);
  }

  const rawScenes = aiData.scenes && aiData.scenes.length > 0 ? aiData.scenes : [];
  const scenes: StudioScene[] = rawScenes.map((rs, idx) => {
    const dur = Math.max(4, Math.min(45, Number(rs.durationSec) || 18));
    const bgPreset = VALID_BGS.includes(rs.locationKey as BuiltinBgPreset)
      ? (rs.locationKey as BuiltinBgPreset)
      : VALID_BGS[idx % VALID_BGS.length];
    const framing = VALID_FRAMINGS.includes(rs.cameraFraming as CameraFraming)
      ? (rs.cameraFraming as CameraFraming)
      : 'medium_two_shot';
    const transitionType = VALID_TRANSITIONS.includes(rs.transitionType as TransitionType)
      ? (rs.transitionType as TransitionType)
      : idx % 4 === 0
        ? 'crossfade'
        : 'cut';

    const dlgList = rs.dialogue ?? [];
    const actorsMap = new Map<string, SceneActor>();
    const dialogueLines = dlgList.map((d, dIdx) => {
      const char = ensureChar(d.speaker || characters[dIdx % characters.length]?.name || 'Mert');
      if (!actorsMap.has(char.id)) {
        const isFirst = actorsMap.size === 0;
        actorsMap.set(char.id, {
          id: `actor_${idx}_${actorsMap.size}`,
          characterId: char.id,
          layerOrder: actorsMap.size + 1,
          startX: isFirst ? 660 : 1240,
          endX: isFirst ? 760 : 1180,
          startY: 890,
          endY: 890,
          scale: 1.3,
          facing: isFirst ? 1 : -1,
          entrance: isFirst && idx % 3 === 0 ? 'walk_in_left' : 'none',
          exit: 'none',
          action: (d.action as ActorAction) || (isFirst ? 'gesture_point' : 'idle'),
          expression: (d.emotion as ActorExpression) || 'thinking',
          eyeLook: isFirst ? 'right' : 'left',
        });
      }
      const sliceDur = Math.max(1.2, (dur - 0.6) / Math.max(1, dlgList.length));
      return {
        id: `dlg_${idx}_${dIdx}`,
        speakerCharacterId: char.id,
        speakerName: char.name,
        text: d.line || '',
        startOffset: Number((0.3 + dIdx * sliceDur).toFixed(2)),
        duration: Number(Math.max(1.0, sliceDur - 0.15).toFixed(2)),
        volume: 1,
        showBubble: true,
      };
    });

    if (actorsMap.size === 0 && characters[0]) {
      actorsMap.set(characters[0].id, {
        id: `actor_${idx}_0`,
        characterId: characters[0].id,
        layerOrder: 1,
        startX: 740,
        endX: 840,
        startY: 890,
        endY: 890,
        scale: 1.3,
        facing: 1,
        entrance: 'walk_in_left',
        exit: 'none',
        action: 'walk',
        expression: 'thinking',
        eyeLook: 'center',
      });
    }

    return {
      id: `scene_ai_${idx + 1}_${crypto.randomUUID().slice(0, 4)}`,
      sceneNumber: idx + 1,
      title: rs.title || `Sahne ${idx + 1}`,
      duration: dur,
      builtinBgPreset: bgPreset,
      parallaxDepth: 0.35,
      camera: {
        framing,
        startZoom: framing === 'dramatic_push' ? 1.04 : 1.0,
        endZoom: framing === 'dramatic_push' ? 1.2 : framing === 'closeup_speaker' ? 1.14 : 1.06,
        startPanX: framing === 'tracking_pan' ? -50 : 0,
        endPanX: framing === 'tracking_pan' ? 50 : 0,
        startPanY: framing === 'low_angle' ? 20 : 0,
        endPanY: framing === 'low_angle' ? -15 : 0,
        shake: 0,
      },
      transition: {
        type: transitionType,
        duration: transitionType === 'cut' ? 0 : 0.45,
      },
      actors: Array.from(actorsMap.values()),
      props: [],
      videoClips: [],
      dialogueLines,
      narration: {
        text: rs.narration || '',
        startOffset: 0,
        duration: dur,
        volume: 1,
        showSubtitle: true,
      },
      sfxCues: rs.sfxLabel
        ? [
            {
              id: `sfx_${idx}_1`,
              label: rs.sfxLabel,
              kind: (rs.sfxKind as StudioScene['sfxCues'][0]['kind']) || 'whoosh',
              atOffset: 0.2,
              duration: 0.8,
              volume: 0.72,
            },
          ]
        : [],
    };
  });

  const totalDur = scenes.reduce((s, sc) => s + sc.duration, 0);

  return {
    id: `proj_ai_${crypto.randomUUID().slice(0, 8)}`,
    title: aiData.episodeTitle || 'AI Üretilmiş 9 Dk Bölüm',
    concept,
    language,
    fps,
    width: 1920,
    height: 1080,
    targetDurationSec: Math.round(totalDur) || 540,
    assets: existingAssets,
    characters,
    scenes,
    narrationMasterClips: [],
    musicClips: [
      {
        id: 'bgm_ai',
        label: 'Sahne Uyumlu Arka Plan Müziği',
        startTime: 0,
        duration: Math.max(10, totalDur),
        trimStart: 0,
        volume: 0.75,
      },
    ],
    musicDucking: 0.55,
    proceduralMusicStyle: 'long_school_lies',
    trackStates: {
      muted: {
        backgrounds: false,
        characters: false,
        animations: false,
        video_clips: false,
        dialogue: false,
        narration: false,
        music: false,
        sfx: false,
        subtitles: false,
        camera: false,
      },
      locked: {
        backgrounds: false,
        characters: false,
        animations: false,
        video_clips: false,
        dialogue: false,
        narration: false,
        music: false,
        sfx: false,
        subtitles: false,
        camera: false,
      },
    },
    updatedAt: Date.now(),
  };
}
