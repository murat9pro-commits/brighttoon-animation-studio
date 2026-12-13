import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clapperboard,
  Download,
  Film,
  FolderOpen,
  Layers,
  Music,
  Pause,
  Play,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  hydrateAllProjectAssets,
  loadAllProjectsFromDb,
  saveProjectToDb,
} from './assetDb';
import { renderStudioProjectAudioRange } from './audioMixer';
import { exportLongFormWithFfmpeg, type ServerExportProgress } from './ffmpegExporter';
import { buildPresetNineMinProject, createBlankNineMinProject } from './presetConverter';
import {
  findSceneAtTime,
  getSceneStartTime,
  getTotalProjectDuration,
  renderStudioProjectFrame,
  syncSceneVideosForTime,
} from './stageRenderer';
import { AssetLibrary } from './AssetLibrary';
import { StoryboardView } from './StoryboardView';
import { TimelineEditor } from './TimelineEditor';
import type { StudioFps, StudioProject } from './types';

interface ProductionStudioProps {
  onSwitchToLegacy: () => void;
}

type StudioTab = 'storyboard' | 'timeline' | 'assets' | 'export';

interface ServerCapabilities {
  ffmpegAvailable: boolean;
  ffmpegVersion: string;
  geminiConfigured: boolean;
}

function formatClock(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function computeAudioSignature(project: StudioProject): string {
  return JSON.stringify({
    scenes: project.scenes.map((s) => ({
      d: s.duration,
      na: s.narration.audioAssetId,
      ns: s.narration.startOffset,
      nd: s.narration.duration,
      nv: s.narration.volume,
      dlg: s.dialogueLines.map((l) => [l.audioAssetId, l.startOffset, l.duration, l.trimStart, l.volume]),
      sfx: s.sfxCues.map((fx) => [fx.kind, fx.audioAssetId, fx.atOffset, fx.duration, fx.volume]),
    })),
    nMaster: project.narrationMasterClips,
    music: project.musicClips,
    duck: project.musicDucking,
    style: project.proceduralMusicStyle,
    muted: {
      nar: project.trackStates.muted.narration,
      dlg: project.trackStates.muted.dialogue,
      mus: project.trackStates.muted.music,
      sfx: project.trackStates.muted.sfx,
    },
  });
}

export function ProductionStudio({ onSwitchToLegacy }: ProductionStudioProps) {
  const [projects, setProjects] = useState<StudioProject[]>([]);
  const [activeProject, setActiveProject] = useState<StudioProject | null>(null);
  const [activeTab, setActiveTab] = useState<StudioTab>('storyboard');
  const [selectedSceneIndex, setSelectedSceneIndex] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPreparingAudio, setIsPreparingAudio] = useState(false);
  const [previewMuted, setPreviewMuted] = useState(false);
  const [capabilities, setCapabilities] = useState<ServerCapabilities>({
    ffmpegAvailable: true,
    ffmpegVersion: '',
    geminiConfigured: false,
  });
  const [showNewModal, setShowNewModal] = useState(false);
  const [newProjTitle, setNewProjTitle] = useState('');
  const [newProjConcept, setNewProjConcept] = useState('');
  const [exportProgress, setExportProgress] = useState<ServerExportProgress>({
    active: false,
    phase: 'idle',
    currentFrame: 0,
    totalFrames: 0,
    percent: 0,
    message: '',
  });
  const [exportError, setExportError] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);
  const audioCacheRef = useRef<{ sig: string; buffer: AudioBuffer } | null>(null);
  const playbackRef = useRef<{
    ctx: AudioContext | null;
    src: AudioBufferSourceNode | null;
    gain: GainNode | null;
    rafId: number;
    playing: boolean;
    startedWall: number;
    startedProjTime: number;
    stopAt: number | null;
  }>({
    ctx: null,
    src: null,
    gain: null,
    rafId: 0,
    playing: false,
    startedWall: 0,
    startedProjTime: 0,
    stopAt: null,
  });

  // Load saved IndexedDB projects + check backend capabilities
  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const capResp = await fetch('/api/capabilities');
        if (capResp.ok && alive) {
          setCapabilities((await capResp.json()) as ServerCapabilities);
        }
      } catch {
        // ignore if offline
      }

      try {
        const stored = await loadAllProjectsFromDb();
        if (!alive) return;
        if (stored.length > 0) {
          stored.sort((a, b) => b.updatedAt - a.updatedAt);
          setProjects(stored);
          setActiveProject(stored[0]);
          await hydrateAllProjectAssets(stored[0].assets);
        } else {
          const initial = buildPresetNineMinProject(24);
          await saveProjectToDb(initial);
          if (!alive) return;
          setProjects([initial]);
          setActiveProject(initial);
        }
      } catch {
        if (!alive) return;
        const fallback = buildPresetNineMinProject(24);
        setProjects([fallback]);
        setActiveProject(fallback);
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const stopPlayback = useCallback(() => {
    const p = playbackRef.current;
    p.playing = false;
    p.stopAt = null;
    cancelAnimationFrame(p.rafId);
    if (p.src) {
      try {
        p.src.stop();
        p.src.disconnect();
      } catch {
        // ignore
      }
      p.src = null;
    }
    setIsPlaying(false);
  }, []);

  // Stop playback cleanly on unmount
  useEffect(() => {
    return () => {
      stopPlayback();
      if (playbackRef.current.ctx) {
        void playbackRef.current.ctx.close();
      }
    };
  }, [stopPlayback]);

  // Persist active project to IndexedDB (debounced)
  useEffect(() => {
    if (!activeProject) return;
    const timer = setTimeout(() => {
      void saveProjectToDb(activeProject);
    }, 450);
    return () => clearTimeout(timer);
  }, [activeProject]);

  // Keep mute gain updated live
  useEffect(() => {
    const p = playbackRef.current;
    if (p.gain && p.ctx) {
      p.gain.gain.setTargetAtTime(previewMuted ? 0 : 1, p.ctx.currentTime, 0.02);
    }
  }, [previewMuted]);

  const totalDuration = useMemo(
    () => (activeProject ? getTotalProjectDuration(activeProject) : 540),
    [activeProject]
  );

  // Render preview stage whenever project or currentTime updates
  useEffect(() => {
    if (!activeProject || !canvasRef.current) return;
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;
    renderStudioProjectFrame(ctx, activeProject.width, activeProject.height, activeProject, currentTime);
  }, [activeProject, currentTime]);

  const updateActiveProject = useCallback((updater: (prev: StudioProject) => StudioProject) => {
    setActiveProject((prev) => {
      if (!prev) return prev;
      const next = updater(prev);
      setProjects((list) => {
        const exists = list.some((item) => item.id === next.id);
        return exists ? list.map((item) => (item.id === next.id ? next : item)) : [next, ...list];
      });
      return next;
    });
  }, []);

  const replaceActiveProject = useCallback(
    (next: StudioProject) => {
      stopPlayback();
      audioCacheRef.current = null;
      setActiveProject(next);
      setProjects((list) => {
        const exists = list.some((item) => item.id === next.id);
        return exists ? list.map((item) => (item.id === next.id ? next : item)) : [next, ...list];
      });
      setSelectedSceneIndex(0);
      setCurrentTime(0);
      void hydrateAllProjectAssets(next.assets);
      void saveProjectToDb(next);
    },
    [stopPlayback]
  );

  const handleSeek = useCallback(
    (t: number) => {
      if (!activeProject) return;
      const clamped = Math.max(0, Math.min(totalDuration, t));
      if (playbackRef.current.playing) {
        stopPlayback();
      }
      setCurrentTime(clamped);
      const hit = findSceneAtTime(activeProject, clamped);
      if (hit) setSelectedSceneIndex(hit.sceneIndex);
      void syncSceneVideosForTime(activeProject, clamped).then(() => {
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
            renderStudioProjectFrame(ctx, activeProject.width, activeProject.height, activeProject, clamped);
          }
        }
      });
    },
    [activeProject, totalDuration, stopPlayback]
  );

  const startPlaybackFrom = useCallback(
    async (startAt: number, stopAt: number | null = null) => {
      if (!activeProject) return;
      stopPlayback();

      const sig = computeAudioSignature(activeProject);
      let buf = audioCacheRef.current?.sig === sig ? audioCacheRef.current.buffer : null;

      if (!buf) {
        setIsPreparingAudio(true);
        try {
          const rendered = await renderStudioProjectAudioRange(activeProject, 0, totalDuration);
          buf = rendered.audioBuffer;
          audioCacheRef.current = { sig, buffer: buf };
        } finally {
          setIsPreparingAudio(false);
        }
      }

      const p = playbackRef.current;
      if (!p.ctx || p.ctx.state === 'closed') {
        p.ctx = new AudioContext({ sampleRate: 48000 });
      }
      if (p.ctx.state === 'suspended') {
        await p.ctx.resume();
      }

      const src = p.ctx.createBufferSource();
      src.buffer = buf;
      const gain = p.ctx.createGain();
      gain.gain.value = previewMuted ? 0 : 1;
      src.connect(gain);
      gain.connect(p.ctx.destination);

      const safeStart = Math.max(0, Math.min(totalDuration - 0.1, startAt));
      const playDur = stopAt !== null ? Math.max(0.2, stopAt - safeStart) : undefined;
      src.start(0, safeStart, playDur);

      p.src = src;
      p.gain = gain;
      p.playing = true;
      p.startedWall = performance.now();
      p.startedProjTime = safeStart;
      p.stopAt = stopAt;
      setIsPlaying(true);

      const tick = () => {
        if (!playbackRef.current.playing) return;
        const elapsed = (performance.now() - playbackRef.current.startedWall) / 1000;
        const nextT = playbackRef.current.startedProjTime + elapsed;
        const limit = playbackRef.current.stopAt ?? totalDuration;
        if (nextT >= limit) {
          setCurrentTime(limit);
          stopPlayback();
          return;
        }
        setCurrentTime(nextT);
        const hit = findSceneAtTime(activeProject, nextT);
        if (hit) setSelectedSceneIndex(hit.sceneIndex);
        playbackRef.current.rafId = requestAnimationFrame(tick);
      };

      playbackRef.current.rafId = requestAnimationFrame(tick);
    },
    [activeProject, totalDuration, previewMuted, stopPlayback]
  );

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }
    const startAt = currentTime >= totalDuration - 0.15 ? 0 : currentTime;
    void startPlaybackFrom(startAt, null);
  };

  const handlePreviewScene = (idx: number) => {
    if (!activeProject || !activeProject.scenes[idx]) return;
    const scStart = getSceneStartTime(activeProject, idx);
    const scEnd = scStart + activeProject.scenes[idx].duration;
    setSelectedSceneIndex(idx);
    void startPlaybackFrom(scStart, scEnd);
  };

  const handleRunFfmpegExport = async (sceneIndexOnly?: number) => {
    if (!activeProject || exportProgress.active) return;
    stopPlayback();
    setExportError(null);
    const ctrl = new AbortController();
    exportAbortRef.current = ctrl;

    try {
      await exportLongFormWithFfmpeg({
        project: activeProject,
        sceneIndexOnly,
        signal: ctrl.signal,
        onProgress: (p) => setExportProgress(p),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'MP4 dışa aktarma hatası.';
      setExportError(msg);
      setExportProgress((prev) => ({
        ...prev,
        active: false,
        phase: ctrl.signal.aborted ? 'cancelled' : 'error',
        message: msg,
      }));
    } finally {
      exportAbortRef.current = null;
    }
  };

  const handleCreateProject = () => {
    const proj = createBlankNineMinProject(
      newProjTitle.trim() || 'Yeni 9 Dakikalık Bölüm',
      newProjConcept.trim() || 'Okul ve arkadaşlık hikayesi.',
      activeProject?.fps ?? 24
    );
    replaceActiveProject(proj);
    setShowNewModal(false);
    setNewProjTitle('');
    setNewProjConcept('');
  };

  const handleExportProjectJson = () => {
    if (!activeProject) return;
    const blob = new Blob([JSON.stringify(activeProject, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.title.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  if (!activeProject) {
    return (
      <div className="min-h-screen bg-[#0b0d12] text-neutral-200 flex items-center justify-center text-sm">
        Prodüksiyon stüdyosu yükleniyor...
      </div>
    );
  }

  const activeScene = activeProject.scenes[selectedSceneIndex] ?? activeProject.scenes[0];

  return (
    <div className="min-h-screen bg-[#0b0d12] text-[#f3f1eb] flex flex-col">
      {/* Top Studio Header */}
      <header className="border-b border-neutral-800 bg-[#13161e] px-5 py-3">
        <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Clapperboard className="w-5 h-5 text-[#e1b842] shrink-0" />
            <span className="text-sm font-bold tracking-tight whitespace-nowrap shrink-0">
              Uzun Metraj 2D Animasyon Üretim Stüdyosu
            </span>
            <select
              value={activeProject.id}
              onChange={(e) => {
                const chosen = projects.find((p) => p.id === e.target.value);
                if (chosen) replaceActiveProject(chosen);
              }}
              className="bg-[#0b0d12] border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs text-neutral-100 max-w-[260px]"
            >
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.title}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setShowNewModal((v) => !v)}
              className="px-2.5 py-1.5 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 rounded-lg text-xs font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5 text-[#e1b842]" />
              Yeni Proje
            </button>
          </div>

          <nav className="flex items-center gap-1 bg-[#0b0d12] p-1 rounded-lg border border-neutral-800">
            <button
              type="button"
              onClick={() => setActiveTab('storyboard')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'storyboard' ? 'bg-[#e1b842] text-[#18161b]' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              Storyboard & Senaryo
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'timeline' ? 'bg-[#e1b842] text-[#18161b]' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              10-Kanallı Zaman Çizelgesi
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('assets')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'assets' ? 'bg-[#e1b842] text-[#18161b]' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Medya & Karakter Kasası ({activeProject.assets.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('export')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer ${
                activeTab === 'export' ? 'bg-[#e1b842] text-[#18161b]' : 'text-neutral-300 hover:text-white'
              }`}
            >
              <Download className="w-3.5 h-3.5" />
              MP4 Dışa Aktar
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                stopPlayback();
                onSwitchToLegacy();
              }}
              className="px-3 py-1.5 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 rounded-lg text-xs font-medium text-neutral-300 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Hazır Shorts Arşivi
            </button>
            <button
              type="button"
              disabled={exportProgress.active || !capabilities.ffmpegAvailable}
              onClick={() => void handleRunFfmpegExport()}
              className="px-3.5 py-1.5 bg-[#e1b842] hover:bg-[#ecc75b] text-[#18161b] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 disabled:opacity-45 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              1920×1080 MP4
            </button>
          </div>
        </div>
      </header>

      {/* New Project Quick Bar */}
      {showNewModal && (
        <div className="border-b border-neutral-800 bg-[#11141d] px-5 py-3">
          <div className="max-w-[1600px] mx-auto flex flex-wrap items-end gap-3">
            <label className="flex flex-col gap-1 text-xs text-neutral-400">
              <span>Bölüm Başlığı</span>
              <input
                type="text"
                value={newProjTitle}
                onChange={(e) => setNewProjTitle(e.target.value)}
                placeholder="Örn: Okulda Zaman Durursa"
                className="bg-[#0b0d12] border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white w-64"
              />
            </label>
            <label className="flex flex-col gap-1 text-xs text-neutral-400 flex-1 min-w-[260px]">
              <span>Hikaye Konsepti</span>
              <input
                type="text"
                value={newProjConcept}
                onChange={(e) => setNewProjConcept(e.target.value)}
                placeholder="9 dakikalık bölümün temel çatışması ve kahramanı..."
                className="bg-[#0b0d12] border border-neutral-700 rounded-lg px-3 py-1.5 text-xs text-white"
              />
            </label>
            <button
              type="button"
              onClick={handleCreateProject}
              className="px-3.5 py-1.5 bg-[#e1b842] text-[#18161b] text-xs font-semibold rounded-lg cursor-pointer"
            >
              Oluştur
            </button>
            <button
              type="button"
              onClick={() => setShowNewModal(false)}
              className="px-2.5 py-1.5 bg-[#1c212e] border border-neutral-700 text-xs rounded-lg cursor-pointer"
            >
              İptal
            </button>
          </div>
        </div>
      )}

      {/* FFmpeg Render Progress Banner */}
      {(exportProgress.active || exportError || exportProgress.phase === 'done') && (
        <div className="border-b border-neutral-800 bg-[#151923] px-5 py-2.5">
          <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[260px] flex flex-col gap-1">
              <div className="flex items-center justify-between text-xs tabular-nums">
                <span className={exportError ? 'text-red-300' : 'text-neutral-200'}>
                  {exportError || exportProgress.message}
                </span>
                <span className="text-[#e1b842] font-semibold">{exportProgress.percent}%</span>
              </div>
              <div className="h-1.5 bg-[#0b0d12] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all ${exportError ? 'bg-red-500' : 'bg-[#e1b842]'}`}
                  style={{ width: `${exportProgress.percent}%` }}
                />
              </div>
            </div>
            {exportProgress.active ? (
              <button
                type="button"
                onClick={() => exportAbortRef.current?.abort()}
                className="px-3 py-1 bg-red-950/60 border border-red-700 text-red-200 rounded text-xs cursor-pointer"
              >
                İptal Et
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setExportError(null);
                  setExportProgress((p) => ({ ...p, phase: 'idle', message: '' }));
                }}
                className="p-1 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Studio Body */}
      <div className="flex-1 max-w-[1600px] w-full mx-auto px-5 py-5 flex flex-col gap-5">
        {/* Top Stage Monitor + Transport Bar */}
        <section className="grid grid-cols-1 lg:grid-cols-[minmax(460px,680px)_1fr] gap-5 items-start">
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-xs text-neutral-400 tabular-nums">
              <span>16:9 Master Çıkış · 1920×1080 · {activeProject.fps} FPS</span>
              <span>
                Sahne {activeScene?.sceneNumber ?? 1}/{activeProject.scenes.length} ·{' '}
                {formatClock(currentTime)} / {formatClock(totalDuration)}
              </span>
            </div>
            <div className="bg-[#090b0f] border border-neutral-800 rounded-lg overflow-hidden">
              <canvas
                ref={canvasRef}
                width={activeProject.width}
                height={activeProject.height}
                className="w-full aspect-video block"
              />
            </div>
          </div>

          {/* Transport, Specs & Scene Info */}
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-800 pb-3">
              <div>
                <h2 className="text-sm font-bold text-white">{activeProject.title}</h2>
                <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">{activeProject.concept}</p>
              </div>
              <div className="flex items-center gap-1 bg-[#0b0d12] p-1 rounded-lg border border-neutral-800">
                {([24, 30] as StudioFps[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    disabled={exportProgress.active}
                    onClick={() => updateActiveProject((p) => ({ ...p, fps: f, updatedAt: Date.now() }))}
                    className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                      activeProject.fps === f ? 'bg-[#e1b842] text-[#18161b]' : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    {f} FPS
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={isPreparingAudio || exportProgress.active}
                onClick={handleTogglePlay}
                className="px-4 py-2 bg-[#e1b842] hover:bg-[#ecc75b] text-[#18161b] text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {isPreparingAudio ? 'Ses Miksleniyor...' : isPlaying ? 'Duraklat' : 'Oynat'}
              </button>

              <button
                type="button"
                disabled={isPreparingAudio || exportProgress.active}
                onClick={() => handlePreviewScene(selectedSceneIndex)}
                className="px-3 py-2 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-[#e1b842]" />
                Sadece Sahne {activeScene?.sceneNumber ?? 1}
              </button>

              <button
                type="button"
                onClick={() => handleSeek(0)}
                className="px-3 py-2 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Başa Sar
              </button>

              <button
                type="button"
                onClick={() => setPreviewMuted((m) => !m)}
                className="px-3 py-2 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 text-xs font-medium rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                {previewMuted ? <VolumeX className="w-3.5 h-3.5 text-red-300" /> : <Volume2 className="w-3.5 h-3.5" />}
                {previewMuted ? 'Sesi Aç' : 'Sessiz'}
              </button>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={totalDuration}
                step={0.04}
                value={currentTime}
                onChange={(e) => handleSeek(Number.parseFloat(e.target.value))}
                className="flex-1 accent-[#e1b842] cursor-pointer"
              />
              <span className="text-xs text-neutral-300 tabular-nums whitespace-nowrap">
                {formatClock(currentTime)} / {formatClock(totalDuration)}
              </span>
            </div>

            {activeScene && (
              <div className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-3 text-xs flex flex-col gap-1">
                <div className="flex items-center justify-between text-neutral-400">
                  <span className="text-[#e1b842] font-semibold">
                    Sahne {activeScene.sceneNumber}: {activeScene.title}
                  </span>
                  <span className="tabular-nums">
                    {activeScene.duration.toFixed(1)} sn · {activeScene.actors.length} aktör ·{' '}
                    {activeScene.camera.framing}
                  </span>
                </div>
                <p className="text-neutral-200 line-clamp-2">
                  {activeScene.dialogueLines[0]
                    ? `${activeScene.dialogueLines[0].speakerName}: "${activeScene.dialogueLines[0].text}"`
                    : activeScene.narration.text || 'Görsel aksiyon sahnesi'}
                </p>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-neutral-400 pt-1 border-t border-neutral-800/80">
              <span>
                FFmpeg 1080p Motoru: {capabilities.ffmpegAvailable ? 'Hazır' : 'Bulunamadı'} · Yapay Zeka Senarist:{' '}
                {capabilities.geminiConfigured ? 'Aktif' : 'GEMINI_API_KEY bekleniyor'}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => replaceActiveProject(buildPresetNineMinProject(activeProject.fps))}
                  className="text-neutral-300 hover:text-white underline cursor-pointer"
                >
                  Hazır 9 Dk Bölümü Yükle
                </button>
                <button
                  type="button"
                  onClick={handleExportProjectJson}
                  className="text-neutral-300 hover:text-white underline cursor-pointer"
                >
                  Proje Yedeği (JSON)
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Active Production Module */}
        {activeTab === 'storyboard' && (
          <StoryboardView
            project={activeProject}
            selectedSceneIndex={selectedSceneIndex}
            geminiConfigured={capabilities.geminiConfigured}
            onSelectScene={(idx, seekTime) => {
              setSelectedSceneIndex(idx);
              if (typeof seekTime === 'number') handleSeek(seekTime);
              else handleSeek(getSceneStartTime(activeProject, idx));
            }}
            onPreviewScene={handlePreviewScene}
            onExportSingleScene={(idx) => void handleRunFfmpegExport(idx)}
            onUpdateProject={updateActiveProject}
            onReplaceProject={replaceActiveProject}
          />
        )}

        {activeTab === 'timeline' && (
          <TimelineEditor
            project={activeProject}
            currentTime={currentTime}
            selectedSceneIndex={selectedSceneIndex}
            onSeek={handleSeek}
            onSelectScene={(idx, seekTime) => {
              setSelectedSceneIndex(idx);
              if (typeof seekTime === 'number') handleSeek(seekTime);
            }}
            onUpdateProject={updateActiveProject}
          />
        )}

        {activeTab === 'assets' && (
          <AssetLibrary
            project={activeProject}
            selectedSceneIndex={selectedSceneIndex}
            onUpdateProject={updateActiveProject}
          />
        )}

        {activeTab === 'export' && (
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="flex flex-col gap-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Music className="w-4 h-4 text-[#e1b842]" />
                Ses Miksajı ve Arka Plan Müziği
              </h3>

              <label className="flex flex-col gap-1.5 text-xs text-neutral-300">
                <span>Otomatik Arka Plan Müziği Tarzı (Harici müzik yoksa)</span>
                <select
                  value={activeProject.proceduralMusicStyle}
                  onChange={(e) =>
                    updateActiveProject((p) => ({
                      ...p,
                      proceduralMusicStyle: e.target.value as StudioProject['proceduralMusicStyle'],
                      updatedAt: Date.now(),
                    }))
                  }
                  className="bg-[#0b0d12] border border-neutral-700 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="long_school_lies">Okul Komedisi & Gerilim (9 Dk Dinamik)</option>
                  <option value="comedy_upbeat">Neşeli Komedi Ritmi</option>
                  <option value="mystery_tension">Gizem & Ters Köşe Gerilimi</option>
                  <option value="none">Sadece İçe Aktarılan Müzik / Kapalı</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5 text-xs text-neutral-300">
                <div className="flex justify-between">
                  <span>Konuşma Sırasında Müzik Kısma (Ducking)</span>
                  <span className="tabular-nums text-[#e1b842]">
                    {Math.round(activeProject.musicDucking * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={activeProject.musicDucking}
                  onChange={(e) =>
                    updateActiveProject((p) => ({
                      ...p,
                      musicDucking: Number(e.target.value),
                      updatedAt: Date.now(),
                    }))
                  }
                  className="accent-[#e1b842]"
                />
              </label>

              <p className="text-xs text-neutral-400 leading-relaxed">
                Diyalog, dış ses, ses efektleri ve müzik kanalları FFmpeg çıktısı öncesinde 48 kHz stereo PCM
                olarak birleştirilir. Karakter ağız senkronu yalnızca aktif konuşmacının ses zarfına göre
                otomatik çalışır.
              </p>
            </div>

            <div className="flex flex-col gap-4 border-t lg:border-t-0 lg:border-l border-neutral-800 pt-4 lg:pt-0 lg:pl-6">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#e1b842]" />
                YouTube 16:9 (1920×1080) MP4 Çıktısı
              </h3>

              <div className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-3.5 text-xs text-neutral-300 flex flex-col gap-1.5 tabular-nums">
                <div>Çözünürlük: 1920×1080 (16:9 Yatay)</div>
                <div>Kare Hızı: {activeProject.fps} FPS · H.264 (yuv420p) + AAC 192kbps</div>
                <div>
                  Toplam Süre: {formatClock(totalDuration)} ({Math.ceil(totalDuration * activeProject.fps)} kare)
                </div>
                <div>
                  Sunucu Motoru: {capabilities.ffmpegAvailable ? capabilities.ffmpegVersion || 'FFmpeg Hazır' : 'FFmpeg Eksik'}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={exportProgress.active || !capabilities.ffmpegAvailable}
                  onClick={() => void handleRunFfmpegExport()}
                  className="px-4 py-2.5 bg-[#e1b842] hover:bg-[#ecc75b] text-[#18161b] text-xs font-bold rounded-lg inline-flex items-center gap-2 cursor-pointer disabled:opacity-45"
                >
                  <Download className="w-4 h-4" />
                  Tüm Bölümü İndir ({formatClock(totalDuration)} · 1080p MP4)
                </button>

                <button
                  type="button"
                  disabled={exportProgress.active || !capabilities.ffmpegAvailable || !activeScene}
                  onClick={() => void handleRunFfmpegExport(selectedSceneIndex)}
                  className="px-3.5 py-2.5 bg-[#1c212e] hover:bg-[#252c3d] border border-neutral-700 text-xs font-semibold rounded-lg inline-flex items-center gap-2 cursor-pointer disabled:opacity-45"
                >
                  <Film className="w-4 h-4 text-[#e1b842]" />
                  Sadece Sahne {activeScene?.sceneNumber ?? 1} MP4 İndir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
