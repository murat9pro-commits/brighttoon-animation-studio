import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  Music,
  Scissors,
  Trash2,
  Unlock,
  Upload,
  Volume2,
  VolumeX,
  ZoomIn,
} from 'lucide-react';
import { importFileAsStudioAsset } from './assetDb';
import { getSceneStartTime, getTotalProjectDuration } from './stageRenderer';
import type {
  AudioTrackClip,
  StudioProject,
  TimelineTrackKey,
  TransitionType,
} from './types';

interface TimelineEditorProps {
  project: StudioProject;
  currentTime: number;
  selectedSceneIndex: number;
  onSeek: (t: number) => void;
  onSelectScene: (index: number, seekTime?: number) => void;
  onUpdateProject: (updater: (prev: StudioProject) => StudioProject) => void;
}

const TRACK_DEFS: Array<{
  key: TimelineTrackKey;
  label: string;
  accent: string;
}> = [
  { key: 'backgrounds', label: '1. Arka Planlar', accent: '#3B82F6' },
  { key: 'characters', label: '2. Karakter Katmanları', accent: '#10B981' },
  { key: 'animations', label: '3. Karakter Animasyonları', accent: '#8B5CF6' },
  { key: 'video_clips', label: '4. Video Klipler', accent: '#EC4899' },
  { key: 'dialogue', label: '5. Diyaloglar', accent: '#F59E0B' },
  { key: 'narration', label: '6. Anlatım / Dış Ses', accent: '#06B6D4' },
  { key: 'music', label: '7. Müzik', accent: '#22C55E' },
  { key: 'sfx', label: '8. Ses Efektleri (SFX)', accent: '#F97316' },
  { key: 'subtitles', label: '9. Altyazılar', accent: '#A855F7' },
  { key: 'camera', label: '10. Kamera Hareketleri', accent: '#EAB308' },
];

const TRANSITION_LABELS: Record<TransitionType, string> = {
  cut: 'Kesme (Cut)',
  crossfade: 'Crossfade',
  dip_black: 'Siyaha Kararma',
  slide_left: 'Sola Kaydırma',
  wipe: 'Yatay Silme (Wipe)',
};

type DragState =
  | {
      kind: 'scene_duration';
      sceneIndex: number;
      startX: number;
      origDuration: number;
    }
  | {
      kind: 'dialogue_move' | 'dialogue_trim';
      sceneIndex: number;
      dialogueId: string;
      startX: number;
      origOffset: number;
      origDuration: number;
      sceneDuration: number;
    }
  | {
      kind: 'scene_narration_move' | 'scene_narration_trim';
      sceneIndex: number;
      startX: number;
      origOffset: number;
      origDuration: number;
      sceneDuration: number;
    }
  | {
      kind: 'master_narration_move' | 'master_narration_trim';
      clipId: string;
      startX: number;
      origStartTime: number;
      origDuration: number;
    }
  | {
      kind: 'music_move' | 'music_trim';
      clipId: string;
      startX: number;
      origStartTime: number;
      origDuration: number;
    }
  | {
      kind: 'video_move' | 'video_trim';
      sceneIndex: number;
      clipId: string;
      startX: number;
      origOffset: number;
      origDuration: number;
      sceneDuration: number;
    }
  | {
      kind: 'sfx_move';
      sceneIndex: number;
      sfxId: string;
      startX: number;
      origOffset: number;
      sceneDuration: number;
    };

function formatTimelineSec(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

export function TimelineEditor({
  project,
  currentTime,
  selectedSceneIndex,
  onSeek,
  onSelectScene,
  onUpdateProject,
}: TimelineEditorProps) {
  const [pxPerSec, setPxPerSec] = useState(14);
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [scrubbingRuler, setScrubbingRuler] = useState(false);
  const rulerRef = useRef<HTMLDivElement | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const audioUploadRef = useRef<{ mode: 'narration' | 'music'; input: HTMLInputElement | null }>({
    mode: 'music',
    input: null,
  });

  const totalDuration = useMemo(() => getTotalProjectDuration(project), [project]);
  const timelineWidth = Math.max(960, Math.ceil((totalDuration + 10) * pxPerSec));

  const sceneOffsets = useMemo(() => {
    let cursor = 0;
    return project.scenes.map((sc) => {
      const start = cursor;
      const dur = Math.max(0.5, sc.duration);
      cursor += dur;
      return { scene: sc, start, dur };
    });
  }, [project.scenes]);

  const charColorMap = useMemo(() => {
    const m = new Map<string, { color: string; name: string }>();
    for (const c of project.characters) {
      m.set(c.id, { color: c.color, name: c.name });
    }
    return m;
  }, [project.characters]);

  const selectedScene = project.scenes[selectedSceneIndex] ?? project.scenes[0];

  // Ruler tick spacing adapts to zoom
  const tickStepSec = pxPerSec >= 32 ? 2 : pxPerSec >= 18 ? 5 : pxPerSec >= 11 ? 10 : 20;
  const ticks = useMemo(() => {
    const out: number[] = [];
    for (let t = 0; t <= Math.ceil(totalDuration + 5); t += tickStepSec) {
      out.push(t);
    }
    return out;
  }, [totalDuration, tickStepSec]);

  // Drag handler for clips & durations
  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dxSec = (e.clientX - dragState.startX) / pxPerSec;

      onUpdateProject((prev) => {
        if (dragState.kind === 'scene_duration') {
          if (prev.trackStates.locked.backgrounds) return prev;
          const nextDur = Math.max(1.5, Math.min(90, Number((dragState.origDuration + dxSec).toFixed(2))));
          const nextScenes = prev.scenes.map((s, idx) =>
            idx === dragState.sceneIndex ? { ...s, duration: nextDur } : s
          );
          return { ...prev, scenes: nextScenes, updatedAt: Date.now() };
        }

        if (dragState.kind === 'dialogue_move' || dragState.kind === 'dialogue_trim') {
          if (prev.trackStates.locked.dialogue) return prev;
          const nextScenes = prev.scenes.map((s, idx) => {
            if (idx !== dragState.sceneIndex) return s;
            return {
              ...s,
              dialogueLines: s.dialogueLines.map((d) => {
                if (d.id !== dragState.dialogueId) return d;
                if (dragState.kind === 'dialogue_move') {
                  const maxStart = Math.max(0, dragState.sceneDuration - 0.6);
                  return {
                    ...d,
                    startOffset: Math.max(0, Math.min(maxStart, Number((dragState.origOffset + dxSec).toFixed(2)))),
                  };
                }
                return {
                  ...d,
                  duration: Math.max(0.5, Math.min(dragState.sceneDuration, Number((dragState.origDuration + dxSec).toFixed(2)))),
                };
              }),
            };
          });
          return { ...prev, scenes: nextScenes, updatedAt: Date.now() };
        }

        if (dragState.kind === 'scene_narration_move' || dragState.kind === 'scene_narration_trim') {
          if (prev.trackStates.locked.narration) return prev;
          const nextScenes = prev.scenes.map((s, idx) => {
            if (idx !== dragState.sceneIndex) return s;
            if (dragState.kind === 'scene_narration_move') {
              return {
                ...s,
                narration: {
                  ...s.narration,
                  startOffset: Math.max(
                    0,
                    Math.min(Math.max(0, dragState.sceneDuration - 0.5), Number((dragState.origOffset + dxSec).toFixed(2)))
                  ),
                },
              };
            }
            return {
              ...s,
              narration: {
                ...s.narration,
                duration: Math.max(0.5, Math.min(dragState.sceneDuration, Number((dragState.origDuration + dxSec).toFixed(2)))),
              },
            };
          });
          return { ...prev, scenes: nextScenes, updatedAt: Date.now() };
        }

        if (dragState.kind === 'master_narration_move' || dragState.kind === 'master_narration_trim') {
          if (prev.trackStates.locked.narration) return prev;
          return {
            ...prev,
            narrationMasterClips: prev.narrationMasterClips.map((c) => {
              if (c.id !== dragState.clipId) return c;
              if (dragState.kind === 'master_narration_move') {
                return { ...c, startTime: Math.max(0, Number((dragState.origStartTime + dxSec).toFixed(2))) };
              }
              return { ...c, duration: Math.max(1, Number((dragState.origDuration + dxSec).toFixed(2))) };
            }),
            updatedAt: Date.now(),
          };
        }

        if (dragState.kind === 'music_move' || dragState.kind === 'music_trim') {
          if (prev.trackStates.locked.music) return prev;
          return {
            ...prev,
            musicClips: prev.musicClips.map((c) => {
              if (c.id !== dragState.clipId) return c;
              if (dragState.kind === 'music_move') {
                return { ...c, startTime: Math.max(0, Number((dragState.origStartTime + dxSec).toFixed(2))) };
              }
              return { ...c, duration: Math.max(1, Number((dragState.origDuration + dxSec).toFixed(2))) };
            }),
            updatedAt: Date.now(),
          };
        }

        if (dragState.kind === 'video_move' || dragState.kind === 'video_trim') {
          if (prev.trackStates.locked.video_clips) return prev;
          const nextScenes = prev.scenes.map((s, idx) => {
            if (idx !== dragState.sceneIndex) return s;
            return {
              ...s,
              videoClips: s.videoClips.map((vc) => {
                if (vc.id !== dragState.clipId) return vc;
                if (dragState.kind === 'video_move') {
                  return {
                    ...vc,
                    startOffset: Math.max(
                      0,
                      Math.min(Math.max(0, dragState.sceneDuration - 0.5), Number((dragState.origOffset + dxSec).toFixed(2)))
                    ),
                  };
                }
                return {
                  ...vc,
                  duration: Math.max(0.5, Math.min(dragState.sceneDuration, Number((dragState.origDuration + dxSec).toFixed(2)))),
                };
              }),
            };
          });
          return { ...prev, scenes: nextScenes, updatedAt: Date.now() };
        }

        if (dragState.kind === 'sfx_move') {
          if (prev.trackStates.locked.sfx) return prev;
          const nextScenes = prev.scenes.map((s, idx) => {
            if (idx !== dragState.sceneIndex) return s;
            return {
              ...s,
              sfxCues: s.sfxCues.map((fx) =>
                fx.id === dragState.sfxId
                  ? {
                      ...fx,
                      atOffset: Math.max(
                        0,
                        Math.min(Math.max(0, dragState.sceneDuration - 0.2), Number((dragState.origOffset + dxSec).toFixed(2)))
                      ),
                    }
                  : fx
              ),
            };
          });
          return { ...prev, scenes: nextScenes, updatedAt: Date.now() };
        }

        return prev;
      });
    };

    const handleUp = () => setDragState(null);
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragState, pxPerSec, onUpdateProject]);

  // Scrub playhead directly on ruler
  useEffect(() => {
    if (!scrubbingRuler) return;
    const scrub = (clientX: number) => {
      const el = rulerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const x = Math.max(0, clientX - rect.left);
      onSeek(Math.min(totalDuration, Number((x / pxPerSec).toFixed(2))));
    };
    const onMove = (e: PointerEvent) => scrub(e.clientX);
    const onUp = () => setScrubbingRuler(false);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [scrubbingRuler, pxPerSec, totalDuration, onSeek]);

  const toggleTrackMute = (key: TimelineTrackKey) => {
    onUpdateProject((prev) => ({
      ...prev,
      trackStates: {
        ...prev.trackStates,
        muted: { ...prev.trackStates.muted, [key]: !prev.trackStates.muted[key] },
      },
      updatedAt: Date.now(),
    }));
  };

  const toggleTrackLock = (key: TimelineTrackKey) => {
    onUpdateProject((prev) => ({
      ...prev,
      trackStates: {
        ...prev.trackStates,
        locked: { ...prev.trackStates.locked, [key]: !prev.trackStates.locked[key] },
      },
      updatedAt: Date.now(),
    }));
  };

  const handleUploadMasterAudio = async (files: FileList | null, target: 'narration' | 'music') => {
    const file = files?.[0];
    if (!file) return;
    const category = target === 'music' ? 'audio_music' : 'audio_narration';
    const asset = await importFileAsStudioAsset(file, category);
    const newClip: AudioTrackClip = {
      id: `${target}_${crypto.randomUUID().slice(0, 6)}`,
      label: asset.name,
      audioAssetId: asset.id,
      startTime: Number(currentTime.toFixed(2)),
      duration: Math.max(1, asset.durationSec ?? 15),
      trimStart: 0,
      volume: target === 'music' ? 0.72 : 1,
    };

    onUpdateProject((prev) => ({
      ...prev,
      assets: [asset, ...prev.assets],
      narrationMasterClips: target === 'narration' ? [...prev.narrationMasterClips, newClip] : prev.narrationMasterClips,
      musicClips: target === 'music' ? [...prev.musicClips, newClip] : prev.musicClips,
      updatedAt: Date.now(),
    }));
  };

  const splitSceneAtPlayhead = () => {
    const scStart = getSceneStartTime(project, selectedSceneIndex);
    const sc = project.scenes[selectedSceneIndex];
    if (!sc) return;
    const rel = currentTime - scStart;
    if (rel < 1 || rel > sc.duration - 1) return;

    const leftDur = Number(rel.toFixed(2));
    const rightDur = Number((sc.duration - leftDur).toFixed(2));
    const clonedRight = {
      ...sc,
      id: `scene_${crypto.randomUUID().slice(0, 8)}`,
      title: `${sc.title} (Bölüm B)`,
      duration: rightDur,
      dialogueLines: sc.dialogueLines
        .filter((d) => d.startOffset >= leftDur)
        .map((d) => ({ ...d, id: `dlg_${crypto.randomUUID().slice(0, 6)}`, startOffset: Number((d.startOffset - leftDur).toFixed(2)) })),
      sfxCues: sc.sfxCues
        .filter((fx) => fx.atOffset >= leftDur)
        .map((fx) => ({ ...fx, id: `sfx_${crypto.randomUUID().slice(0, 6)}`, atOffset: Number((fx.atOffset - leftDur).toFixed(2)) })),
      videoClips: [],
    };

    onUpdateProject((prev) => {
      const nextScenes: typeof prev.scenes = [];
      prev.scenes.forEach((item, idx) => {
        if (idx === selectedSceneIndex) {
          nextScenes.push({
            ...item,
            duration: leftDur,
            dialogueLines: item.dialogueLines.filter((d) => d.startOffset < leftDur),
            sfxCues: item.sfxCues.filter((fx) => fx.atOffset < leftDur),
          });
          nextScenes.push(clonedRight);
        } else {
          nextScenes.push(item);
        }
      });
      return {
        ...prev,
        scenes: nextScenes.map((s, idx) => ({ ...s, sceneNumber: idx + 1 })),
        updatedAt: Date.now(),
      };
    });
  };

  const playheadX = currentTime * pxPerSec;

  return (
    <div className="bg-[#13161e] border border-neutral-800 rounded-xl overflow-hidden flex flex-col">
      {/* Hidden Master Audio Upload Input */}
      <input
        ref={(el) => {
          audioUploadRef.current.input = el;
        }}
        type="file"
        accept="audio/*,.wav,.mp3,.m4a,.ogg"
        className="hidden"
        onChange={(e) => {
          void handleUploadMasterAudio(e.target.files, audioUploadRef.current.mode);
          e.target.value = '';
        }}
      />

      {/* Timeline Top Toolbar */}
      <div className="px-4 py-3 border-b border-neutral-800 bg-[#0e1015] flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-semibold text-neutral-200 tabular-nums">
            10-Kanallı Zaman Çizelgesi · {project.scenes.length} Sahne · {formatTimelineSec(totalDuration)}
          </span>
          {selectedScene && (
            <div className="flex items-center gap-2 border-l border-neutral-800 pl-3">
              <span className="text-xs text-neutral-400">Sahne {selectedScene.sceneNumber} Geçişi:</span>
              <select
                value={selectedScene.transition.type}
                onChange={(e) => {
                  const type = e.target.value as TransitionType;
                  onUpdateProject((prev) => ({
                    ...prev,
                    scenes: prev.scenes.map((s, idx) =>
                      idx === selectedSceneIndex
                        ? {
                            ...s,
                            transition: {
                              type,
                              duration: type === 'cut' ? 0 : s.transition.duration || 0.45,
                            },
                          }
                        : s
                    ),
                    updatedAt: Date.now(),
                  }));
                }}
                className="bg-[#13161e] border border-neutral-700 rounded px-2 py-1 text-xs text-neutral-100"
              >
                {Object.entries(TRANSITION_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
          )}

          <button
            type="button"
            onClick={splitSceneAtPlayhead}
            title="Oynatma çubuğu konumundan aktif sahneyi ikiye böl"
            className="px-2.5 py-1 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 rounded text-xs text-neutral-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5 text-[#e1b842]" />
            Sahneyi Böl
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => {
              audioUploadRef.current.mode = 'narration';
              audioUploadRef.current.input?.click();
            }}
            className="px-2.5 py-1 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 rounded text-xs text-neutral-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5 text-cyan-400" />
            Dış Ses Ekle
          </button>

          <button
            type="button"
            onClick={() => {
              audioUploadRef.current.mode = 'music';
              audioUploadRef.current.input?.click();
            }}
            className="px-2.5 py-1 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 rounded text-xs text-neutral-200 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Music className="w-3.5 h-3.5 text-emerald-400" />
            Müzik Ekle
          </button>

          <label className="flex items-center gap-2 text-xs text-neutral-400">
            <ZoomIn className="w-3.5 h-3.5" />
            <input
              type="range"
              min={8}
              max={60}
              step={2}
              value={pxPerSec}
              onChange={(e) => setPxPerSec(Number(e.target.value))}
              className="w-24 accent-[#e1b842] cursor-pointer"
            />
            <span className="tabular-nums w-12 text-right">{pxPerSec}px/s</span>
          </label>
        </div>
      </div>

      {/* Synchronized Track Matrix */}
      <div className="flex overflow-hidden">
        {/* Left Sticky Track Headers */}
        <div className="w-[224px] shrink-0 border-r border-neutral-800 bg-[#10131a]">
          <div className="h-8 border-b border-neutral-800 px-3 flex items-center justify-between text-[11px] font-semibold text-neutral-400">
            <span>KANAL</span>
            <span className="tabular-nums text-[#e1b842]">{formatTimelineSec(currentTime)}</span>
          </div>
          {TRACK_DEFS.map((t) => {
            const isMuted = project.trackStates.muted[t.key];
            const isLocked = project.trackStates.locked[t.key];
            return (
              <div
                key={t.key}
                className="h-11 border-b border-neutral-800/80 px-3 flex items-center justify-between gap-2"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: t.accent }}
                  />
                  <span className="text-xs font-medium text-neutral-200 truncate">{t.label}</span>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleTrackMute(t.key)}
                    title={isMuted ? 'Kanalı aç' : 'Kanalı sustur / gizle'}
                    className={`p-1 rounded border text-[10px] cursor-pointer ${
                      isMuted
                        ? 'bg-red-950/60 border-red-800 text-red-300'
                        : 'bg-[#171b24] border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {isMuted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleTrackLock(t.key)}
                    title={isLocked ? 'Kilidi aç' : 'Kanalı kilitle'}
                    className={`p-1 rounded border text-[10px] cursor-pointer ${
                      isLocked
                        ? 'bg-amber-950/60 border-amber-700 text-amber-300'
                        : 'bg-[#171b24] border-neutral-800 text-neutral-400 hover:text-white'
                    }`}
                  >
                    {isLocked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Scrollable Multi-Track Canvas */}
        <div
          ref={scrollContainerRef}
          className="flex-1 overflow-x-auto bg-[#0b0d12] relative select-none"
        >
          <div style={{ width: `${timelineWidth}px` }} className="relative">
            {/* Time Ruler */}
            <div
              ref={rulerRef}
              onPointerDown={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                const t = Math.max(0, Math.min(totalDuration, (e.clientX - rect.left) / pxPerSec));
                onSeek(Number(t.toFixed(2)));
                setScrubbingRuler(true);
              }}
              className="h-8 border-b border-neutral-800 bg-[#13161e] relative cursor-ew-resize"
            >
              {ticks.map((sec) => (
                <div
                  key={sec}
                  style={{ left: `${sec * pxPerSec}px` }}
                  className="absolute top-0 bottom-0 border-l border-neutral-800 pl-1 flex items-center text-[10px] text-neutral-400 tabular-nums pointer-events-none"
                >
                  {formatTimelineSec(sec)}
                </div>
              ))}
            </div>

            {/* TRACK 1: BACKGROUNDS */}
            <div className="h-11 border-b border-neutral-800/80 relative bg-[#0e1118]">
              {sceneOffsets.map(({ scene, start, dur }, idx) => {
                const isSel = idx === selectedSceneIndex;
                return (
                  <div
                    key={`bg_${scene.id}`}
                    style={{ left: `${start * pxPerSec}px`, width: `${Math.max(24, dur * pxPerSec)}px` }}
                    onClick={() => onSelectScene(idx, start)}
                    className={`absolute top-1 bottom-1 rounded border px-2 flex items-center justify-between text-[11px] overflow-hidden cursor-pointer ${
                      isSel
                        ? 'bg-blue-600/30 border-blue-400 text-white'
                        : 'bg-blue-950/40 border-blue-900/70 text-blue-200 hover:border-blue-500'
                    }`}
                  >
                    <span className="truncate font-medium">
                      S{scene.sceneNumber}: {scene.builtinBgPreset.replace(/_/g, ' ')}
                    </span>
                    <span className="text-[10px] opacity-75 tabular-nums ml-1 shrink-0">
                      {dur.toFixed(1)}s
                    </span>
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragState({
                          kind: 'scene_duration',
                          sceneIndex: idx,
                          startX: e.clientX,
                          origDuration: dur,
                        });
                      }}
                      title="Sahne süresini sürükleyerek ayarla"
                      className="absolute right-0 top-0 bottom-0 w-2 bg-blue-300/40 hover:bg-blue-300 cursor-ew-resize"
                    />
                  </div>
                );
              })}
            </div>

            {/* TRACK 2: CHARACTER LAYERS */}
            <div className="h-11 border-b border-neutral-800/80 relative">
              {sceneOffsets.map(({ scene, start, dur }, idx) => (
                <div
                  key={`chars_${scene.id}`}
                  style={{ left: `${start * pxPerSec}px`, width: `${Math.max(24, dur * pxPerSec)}px` }}
                  onClick={() => onSelectScene(idx, start)}
                  className="absolute top-1 bottom-1 rounded bg-emerald-950/35 border border-emerald-900/70 px-1.5 flex items-center gap-1 overflow-hidden cursor-pointer hover:border-emerald-500"
                >
                  {scene.actors.map((act) => {
                    const info = charColorMap.get(act.characterId);
                    return (
                      <span
                        key={act.id}
                        style={{ borderColor: info?.color ?? '#10B981' }}
                        className="text-[10px] text-emerald-100 bg-[#0b0d12]/80 border rounded px-1.5 py-0.5 truncate"
                      >
                        {info?.name ?? 'Aktör'}
                      </span>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* TRACK 3: CHARACTER ANIMATIONS */}
            <div className="h-11 border-b border-neutral-800/80 relative bg-[#0e1118]">
              {sceneOffsets.map(({ scene, start, dur }, idx) => (
                <div
                  key={`anim_${scene.id}`}
                  style={{ left: `${start * pxPerSec}px`, width: `${Math.max(24, dur * pxPerSec)}px` }}
                  onClick={() => onSelectScene(idx, start)}
                  className="absolute top-1 bottom-1 rounded bg-violet-950/35 border border-violet-900/70 px-2 flex items-center text-[10px] text-violet-200 truncate cursor-pointer hover:border-violet-400"
                >
                  {scene.actors
                    .map((a) => `${a.entrance !== 'none' ? a.entrance + '→' : ''}${a.action} (${a.expression})`)
                    .join(' · ') || 'Statik poz'}
                </div>
              ))}
            </div>

            {/* TRACK 4: VIDEO CLIPS */}
            <div className="h-11 border-b border-neutral-800/80 relative">
              {sceneOffsets.map(({ scene, start, dur }, idx) =>
                scene.videoClips.map((vc) => (
                  <div
                    key={vc.id}
                    style={{
                      left: `${(start + vc.startOffset) * pxPerSec}px`,
                      width: `${Math.max(22, vc.duration * pxPerSec)}px`,
                    }}
                    onPointerDown={(e) => {
                      onSelectScene(idx);
                      setDragState({
                        kind: 'video_move',
                        sceneIndex: idx,
                        clipId: vc.id,
                        startX: e.clientX,
                        origOffset: vc.startOffset,
                        origDuration: vc.duration,
                        sceneDuration: dur,
                      });
                    }}
                    className="absolute top-1 bottom-1 rounded bg-pink-950/50 border border-pink-600/70 px-2 flex items-center justify-between text-[10px] text-pink-100 cursor-grab active:cursor-grabbing overflow-hidden"
                  >
                    <span className="truncate">{vc.name}</span>
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragState({
                          kind: 'video_trim',
                          sceneIndex: idx,
                          clipId: vc.id,
                          startX: e.clientX,
                          origOffset: vc.startOffset,
                          origDuration: vc.duration,
                          sceneDuration: dur,
                        });
                      }}
                      className="w-2 h-full bg-pink-300/40 hover:bg-pink-300 cursor-ew-resize shrink-0 ml-1"
                    />
                  </div>
                ))
              )}
            </div>

            {/* TRACK 5: DIALOGUE */}
            <div className="h-11 border-b border-neutral-800/80 relative bg-[#0e1118]">
              {sceneOffsets.map(({ scene, start, dur }, idx) =>
                scene.dialogueLines.map((dlg) => {
                  const info = charColorMap.get(dlg.speakerCharacterId);
                  return (
                    <div
                      key={dlg.id}
                      style={{
                        left: `${(start + dlg.startOffset) * pxPerSec}px`,
                        width: `${Math.max(22, dlg.duration * pxPerSec)}px`,
                        borderColor: info?.color ?? '#F59E0B',
                      }}
                      onPointerDown={(e) => {
                        onSelectScene(idx);
                        setDragState({
                          kind: 'dialogue_move',
                          sceneIndex: idx,
                          dialogueId: dlg.id,
                          startX: e.clientX,
                          origOffset: dlg.startOffset,
                          origDuration: dlg.duration,
                          sceneDuration: dur,
                        });
                      }}
                      title={`${dlg.speakerName}: ${dlg.text}`}
                      className="absolute top-1 bottom-1 rounded bg-amber-950/50 border px-2 flex items-center justify-between text-[10px] text-amber-100 cursor-grab active:cursor-grabbing overflow-hidden"
                    >
                      <span className="truncate">
                        <strong>{dlg.speakerName}:</strong> {dlg.text}
                      </span>
                      <div
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          setDragState({
                            kind: 'dialogue_trim',
                            sceneIndex: idx,
                            dialogueId: dlg.id,
                            startX: e.clientX,
                            origOffset: dlg.startOffset,
                            origDuration: dlg.duration,
                            sceneDuration: dur,
                          });
                        }}
                        className="w-2 h-full bg-amber-300/45 hover:bg-amber-300 cursor-ew-resize shrink-0 ml-1"
                      />
                    </div>
                  );
                })
              )}
            </div>

            {/* TRACK 6: NARRATION (Master clips + Per-scene narration) */}
            <div className="h-11 border-b border-neutral-800/80 relative">
              {project.narrationMasterClips.map((mc) => (
                <div
                  key={mc.id}
                  style={{
                    left: `${mc.startTime * pxPerSec}px`,
                    width: `${Math.max(28, mc.duration * pxPerSec)}px`,
                  }}
                  onPointerDown={(e) =>
                    setDragState({
                      kind: 'master_narration_move',
                      clipId: mc.id,
                      startX: e.clientX,
                      origStartTime: mc.startTime,
                      origDuration: mc.duration,
                    })
                  }
                  className="absolute top-1 bottom-1 rounded bg-cyan-950/60 border border-cyan-500/80 px-2 flex items-center justify-between text-[10px] text-cyan-100 cursor-grab active:cursor-grabbing overflow-hidden"
                >
                  <span className="truncate font-medium">{mc.label}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {!mc.builtinUrls && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            narrationMasterClips: prev.narrationMasterClips.filter((x) => x.id !== mc.id),
                            updatedAt: Date.now(),
                          }))
                        }
                        className="text-red-300 hover:text-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragState({
                          kind: 'master_narration_trim',
                          clipId: mc.id,
                          startX: e.clientX,
                          origStartTime: mc.startTime,
                          origDuration: mc.duration,
                        });
                      }}
                      className="w-2 h-6 bg-cyan-300/45 hover:bg-cyan-300 cursor-ew-resize"
                    />
                  </div>
                </div>
              ))}
              {sceneOffsets.map(({ scene, start, dur }, idx) =>
                scene.narration.text || scene.narration.audioAssetId ? (
                  <div
                    key={`nar_${scene.id}`}
                    style={{
                      left: `${(start + scene.narration.startOffset) * pxPerSec}px`,
                      width: `${Math.max(18, scene.narration.duration * pxPerSec)}px`,
                    }}
                    onPointerDown={(e) => {
                      onSelectScene(idx);
                      setDragState({
                        kind: 'scene_narration_move',
                        sceneIndex: idx,
                        startX: e.clientX,
                        origOffset: scene.narration.startOffset,
                        origDuration: scene.narration.duration,
                        sceneDuration: dur,
                      });
                    }}
                    title={scene.narration.text}
                    className="absolute bottom-0.5 h-4 rounded bg-cyan-800/40 border border-cyan-700/70 px-1.5 flex items-center justify-between text-[9px] text-cyan-200 cursor-grab overflow-hidden"
                  >
                    <span className="truncate">{scene.narration.text || 'Sahne Dış Ses'}</span>
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragState({
                          kind: 'scene_narration_trim',
                          sceneIndex: idx,
                          startX: e.clientX,
                          origOffset: scene.narration.startOffset,
                          origDuration: scene.narration.duration,
                          sceneDuration: dur,
                        });
                      }}
                      className="w-1.5 h-full bg-cyan-300/40 cursor-ew-resize shrink-0"
                    />
                  </div>
                ) : null
              )}
            </div>

            {/* TRACK 7: MUSIC */}
            <div className="h-11 border-b border-neutral-800/80 relative bg-[#0e1118]">
              {project.musicClips.map((mc) => (
                <div
                  key={mc.id}
                  style={{
                    left: `${mc.startTime * pxPerSec}px`,
                    width: `${Math.max(28, mc.duration * pxPerSec)}px`,
                  }}
                  onPointerDown={(e) =>
                    setDragState({
                      kind: 'music_move',
                      clipId: mc.id,
                      startX: e.clientX,
                      origStartTime: mc.startTime,
                      origDuration: mc.duration,
                    })
                  }
                  className="absolute top-1 bottom-1 rounded bg-emerald-950/60 border border-emerald-500/75 px-2 flex items-center justify-between text-[10px] text-emerald-100 cursor-grab active:cursor-grabbing overflow-hidden"
                >
                  <span className="truncate">{mc.label}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    {project.musicClips.length > 1 && (
                      <button
                        type="button"
                        onPointerDown={(e) => e.stopPropagation()}
                        onClick={() =>
                          onUpdateProject((prev) => ({
                            ...prev,
                            musicClips: prev.musicClips.filter((x) => x.id !== mc.id),
                            updatedAt: Date.now(),
                          }))
                        }
                        className="text-red-300 hover:text-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragState({
                          kind: 'music_trim',
                          clipId: mc.id,
                          startX: e.clientX,
                          origStartTime: mc.startTime,
                          origDuration: mc.duration,
                        });
                      }}
                      className="w-2 h-6 bg-emerald-300/45 hover:bg-emerald-300 cursor-ew-resize"
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* TRACK 8: SOUND EFFECTS (SFX) */}
            <div className="h-11 border-b border-neutral-800/80 relative">
              {sceneOffsets.map(({ scene, start, dur }, idx) =>
                scene.sfxCues.map((fx) => (
                  <div
                    key={fx.id}
                    style={{
                      left: `${(start + fx.atOffset) * pxPerSec}px`,
                      width: `${Math.max(20, fx.duration * pxPerSec)}px`,
                    }}
                    onPointerDown={(e) => {
                      onSelectScene(idx);
                      setDragState({
                        kind: 'sfx_move',
                        sceneIndex: idx,
                        sfxId: fx.id,
                        startX: e.clientX,
                        origOffset: fx.atOffset,
                        sceneDuration: dur,
                      });
                    }}
                    title={`${fx.label} (${fx.kind})`}
                    className="absolute top-1.5 bottom-1.5 rounded bg-orange-950/60 border border-orange-500/80 px-1.5 flex items-center text-[9px] text-orange-100 cursor-grab active:cursor-grabbing overflow-hidden"
                  >
                    <span className="truncate">{fx.label}</span>
                  </div>
                ))
              )}
            </div>

            {/* TRACK 9: SUBTITLES */}
            <div className="h-11 border-b border-neutral-800/80 relative bg-[#0e1118]">
              {sceneOffsets.map(({ scene, start }, idx) => {
                if (scene.dialogueLines.length > 0) {
                  return scene.dialogueLines.map((d) => (
                    <div
                      key={`sub_${d.id}`}
                      style={{
                        left: `${(start + d.startOffset) * pxPerSec}px`,
                        width: `${Math.max(20, d.duration * pxPerSec)}px`,
                      }}
                      onClick={() => onSelectScene(idx, start + d.startOffset)}
                      className="absolute top-1.5 bottom-1.5 rounded bg-purple-950/45 border border-purple-700/70 px-1.5 flex items-center text-[10px] text-purple-100 truncate cursor-pointer"
                    >
                      {d.text}
                    </div>
                  ));
                }
                if (!scene.narration.text) return null;
                return (
                  <div
                    key={`sub_nar_${scene.id}`}
                    style={{
                      left: `${(start + scene.narration.startOffset) * pxPerSec}px`,
                      width: `${Math.max(20, scene.narration.duration * pxPerSec)}px`,
                    }}
                    onClick={() => onSelectScene(idx, start)}
                    className="absolute top-1.5 bottom-1.5 rounded bg-purple-950/40 border border-purple-800/70 px-1.5 flex items-center text-[10px] text-purple-200 truncate cursor-pointer"
                  >
                    {scene.narration.text}
                  </div>
                );
              })}
            </div>

            {/* TRACK 10: CAMERA MOVEMENTS */}
            <div className="h-11 border-b border-neutral-800/80 relative">
              {sceneOffsets.map(({ scene, start, dur }, idx) => (
                <div
                  key={`cam_${scene.id}`}
                  style={{ left: `${start * pxPerSec}px`, width: `${Math.max(24, dur * pxPerSec)}px` }}
                  onClick={() => onSelectScene(idx, start)}
                  className="absolute top-1 bottom-1 rounded bg-yellow-950/35 border border-yellow-700/70 px-2 flex items-center justify-between text-[10px] text-yellow-200 overflow-hidden cursor-pointer hover:border-yellow-400"
                >
                  <span className="truncate">
                    {scene.camera.framing} · {scene.camera.startZoom.toFixed(2)}x→{scene.camera.endZoom.toFixed(2)}x
                  </span>
                  {scene.transition.type !== 'cut' && (
                    <span className="text-[9px] text-amber-300 ml-1 shrink-0 uppercase">
                      {scene.transition.type}
                    </span>
                  )}
                </div>
              ))}
            </div>

            {/* Global Vertical Playhead Line */}
            <div
              style={{ left: `${playheadX}px` }}
              className="absolute top-0 bottom-0 w-0.5 bg-[#e1b842] pointer-events-none z-20"
            >
              <div className="w-2.5 h-2.5 -ml-[4px] bg-[#e1b842] rotate-45" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
