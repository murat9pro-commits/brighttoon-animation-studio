import { useEffect, useRef, useState } from 'react';
import {
  Copy,
  Film,
  Play,
  Plus,
  RefreshCw,
  Trash2,
  UserPlus,
  Wand2,
} from 'lucide-react';
import { getSceneStartTime, renderStudioProjectFrame } from './stageRenderer';
import { aiScriptToStudioProject, type GeneratedAiScriptResponse } from './presetConverter';
import type {
  ActorAction,
  ActorEntrance,
  ActorExit,
  ActorExpression,
  BuiltinBgPreset,
  CameraFraming,
  EyeLookTarget,
  SceneActor,
  StudioProject,
  StudioScene,
  TransitionType,
} from './types';

interface StoryboardViewProps {
  project: StudioProject;
  selectedSceneIndex: number;
  geminiConfigured: boolean;
  onSelectScene: (index: number, seekTime?: number) => void;
  onPreviewScene: (index: number) => void;
  onExportSingleScene: (index: number) => void;
  onUpdateProject: (updater: (prev: StudioProject) => StudioProject) => void;
  onReplaceProject: (next: StudioProject) => void;
}

const BG_PRESETS: Array<{ value: BuiltinBgPreset; label: string }> = [
  { value: 'classroom_front', label: 'Sınıf Önü (Tahta & Pencereler)' },
  { value: 'classroom_door_reverse', label: 'Sınıf Kapısı Ters Açı' },
  { value: 'classroom_desk_pov', label: 'Sıra Hizası Yakın Açı' },
  { value: 'classroom_blackout_sparks', label: 'Karanlık Elektrik Kesintisi' },
  { value: 'hallway_corridor', label: 'Okul Koridoru (Derin Perspektif)' },
  { value: 'hallway_intercom_upshot', label: 'Koridor Hoparlör Alt Açı' },
  { value: 'hallway_night_bench', label: 'Loş Koridor Bank & Gölge' },
  { value: 'cafeteria_line', label: 'Kantin Sırası & Tezgah' },
  { value: 'cafeteria_tables', label: 'Kantin Masaları' },
  { value: 'principal_desk_ots', label: 'Müdür Masası Arkası' },
  { value: 'cctv_console', label: '4 Ekranlı Güvenlik Odası' },
  { value: 'highway_300km', label: '300 KM Otoyol Dış Çekim' },
  { value: 'airport_dawn', label: 'Şafak Vakti Havalimanı' },
];

const ACTIONS: ActorAction[] = [
  'idle',
  'walk',
  'run',
  'sit',
  'gesture_point',
  'gesture_wave',
  'shove',
  'shield',
  'head_hold',
  'clap',
  'whisper',
  'reach_shoulder',
  'hands_cheeks',
];

const EXPRESSIONS: ActorExpression[] = [
  'neutral',
  'happy',
  'angry',
  'sad',
  'shocked',
  'thinking',
  'scheming',
];

const ENTRANCES: ActorEntrance[] = [
  'none',
  'walk_in_left',
  'walk_in_right',
  'run_in_left',
  'run_in_right',
  'pop_in',
  'fade_in',
];

const EXITS: ActorExit[] = [
  'none',
  'walk_out_left',
  'walk_out_right',
  'run_out_left',
  'run_out_right',
  'fade_out',
];

const FRAMINGS: CameraFraming[] = [
  'wide_establish',
  'medium_two_shot',
  'closeup_speaker',
  'dramatic_push',
  'tracking_pan',
  'low_angle',
];

const TRANSITIONS: TransitionType[] = ['cut', 'crossfade', 'dip_black', 'slide_left', 'wipe'];

function SceneThumbCanvas({
  project,
  sceneIndex,
}: {
  project: StudioProject;
  sceneIndex: number;
}) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  const scene = project.scenes[sceneIndex];

  useEffect(() => {
    const c = ref.current;
    if (!c || !scene) return;
    const ctx = c.getContext('2d');
    if (!ctx) return;
    const mid = getSceneStartTime(project, sceneIndex) + scene.duration * 0.45;
    renderStudioProjectFrame(ctx, c.width, c.height, project, mid);
  }, [project, sceneIndex, scene]);

  return (
    <canvas
      ref={ref}
      width={320}
      height={180}
      className="w-full aspect-video rounded bg-[#090b0f] block"
    />
  );
}

export function StoryboardView({
  project,
  selectedSceneIndex,
  geminiConfigured,
  onSelectScene,
  onPreviewScene,
  onExportSingleScene,
  onUpdateProject,
  onReplaceProject,
}: StoryboardViewProps) {
  const [conceptInput, setConceptInput] = useState(project.concept);
  const [targetMins, setTargetMins] = useState(9);
  const [scriptLang, setScriptLang] = useState<'tr' | 'en'>(project.language);
  const [genBusy, setGenBusy] = useState(false);
  const [regenBusy, setRegenBusy] = useState(false);
  const [regenNote, setRegenNote] = useState('');
  const [apiErr, setApiErr] = useState<string | null>(null);

  const scene = project.scenes[selectedSceneIndex] ?? project.scenes[0];
  const bgAssets = project.assets.filter((a) => a.category === 'background');
  const dlgAudioAssets = project.assets.filter(
    (a) => a.category === 'audio_dialogue' || a.category === 'audio_narration'
  );

  const handleGenerateFullScript = async () => {
    if (!conceptInput.trim()) return;
    setApiErr(null);
    setGenBusy(true);
    try {
      const resp = await fetch('/api/script/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          concept: conceptInput.trim(),
          targetDurationSec: targetMins * 60,
          language: scriptLang,
          characters: project.characters.map((c) => c.name),
        }),
      });
      const data = (await resp.json()) as GeneratedAiScriptResponse & { error?: string };
      if (!resp.ok) throw new Error(data.error || 'Senaryo üretilemedi.');

      const nextProj = aiScriptToStudioProject(
        data,
        conceptInput.trim(),
        scriptLang,
        project.fps,
        project.characters,
        project.assets
      );
      onReplaceProject(nextProj);
    } catch (err) {
      setApiErr(err instanceof Error ? err.message : 'Senaryo üretimi başarısız.');
    } finally {
      setGenBusy(false);
    }
  };

  const handleRegenerateSingleScene = async () => {
    if (!scene) return;
    setApiErr(null);
    setRegenBusy(true);
    try {
      const resp = await fetch('/api/scene/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          episodeTitle: project.title,
          sceneNumber: scene.sceneNumber,
          currentSummary: `${scene.title} | Anlatım: ${scene.narration.text} | Diyaloglar: ${scene.dialogueLines
            .map((d) => `${d.speakerName}: ${d.text}`)
            .join(' / ')}`,
          instruction: regenNote.trim() || 'Diyalogları güçlendir, daha sinematik kamera açısı ve aksiyon ekle.',
          language: project.language,
          characters: project.characters.map((c) => c.name),
        }),
      });
      const data = (await resp.json()) as {
        error?: string;
        title?: string;
        durationSec?: number;
        locationKey?: BuiltinBgPreset;
        cameraFraming?: CameraFraming;
        transitionType?: TransitionType;
        narration?: string;
        dialogue?: Array<{ speaker?: string; line?: string; emotion?: ActorExpression; action?: ActorAction }>;
      };
      if (!resp.ok) throw new Error(data.error || 'Sahne yenilenemedi.');

      onUpdateProject((prev) => ({
        ...prev,
        scenes: prev.scenes.map((sc, idx) => {
          if (idx !== selectedSceneIndex) return sc;
          const dur = Math.max(3, Number(data.durationSec) || sc.duration);
          const dlg = (data.dialogue ?? []).map((d, dIdx) => {
            const matched =
              prev.characters.find((c) => c.name.toLowerCase() === (d.speaker ?? '').toLowerCase()) ??
              prev.characters[0];
            const slice = Math.max(1, (dur - 0.5) / Math.max(1, (data.dialogue ?? []).length));
            return {
              id: `dlg_${sc.id}_${dIdx}`,
              speakerCharacterId: matched?.id ?? 'char_mert',
              speakerName: matched?.name ?? d.speaker ?? 'Mert',
              text: d.line ?? '',
              startOffset: Number((0.25 + dIdx * slice).toFixed(2)),
              duration: Number(Math.max(0.9, slice - 0.1).toFixed(2)),
              volume: 1,
              showBubble: true,
            };
          });
          return {
            ...sc,
            title: data.title || sc.title,
            duration: dur,
            builtinBgPreset: data.locationKey || sc.builtinBgPreset,
            camera: { ...sc.camera, framing: data.cameraFraming || sc.camera.framing },
            transition: { ...sc.transition, type: data.transitionType || sc.transition.type },
            narration: { ...sc.narration, text: data.narration ?? sc.narration.text, duration: dur },
            dialogueLines: dlg.length > 0 ? dlg : sc.dialogueLines,
          };
        }),
        updatedAt: Date.now(),
      }));
      setRegenNote('');
    } catch (err) {
      setApiErr(err instanceof Error ? err.message : 'Sahne yenilenemedi.');
    } finally {
      setRegenBusy(false);
    }
  };

  const patchScene = (fn: (sc: StudioScene) => StudioScene) => {
    onUpdateProject((prev) => ({
      ...prev,
      scenes: prev.scenes.map((sc, idx) => (idx === selectedSceneIndex ? fn(sc) : sc)),
      updatedAt: Date.now(),
    }));
  };

  const handleAddScene = () => {
    const newScene: StudioScene = {
      id: `scene_${crypto.randomUUID().slice(0, 8)}`,
      sceneNumber: project.scenes.length + 1,
      title: `Yeni Sahne ${project.scenes.length + 1}`,
      duration: 14,
      builtinBgPreset: 'hallway_corridor',
      parallaxDepth: 0.35,
      camera: {
        framing: 'medium_two_shot',
        startZoom: 1,
        endZoom: 1.08,
        startPanX: 0,
        endPanX: 0,
        startPanY: 0,
        endPanY: 0,
        shake: 0,
      },
      transition: { type: 'crossfade', duration: 0.45 },
      actors: [
        {
          id: `act_${crypto.randomUUID().slice(0, 6)}`,
          characterId: project.characters[0]?.id ?? 'char_mert',
          layerOrder: 1,
          startX: 720,
          endX: 820,
          startY: 890,
          endY: 890,
          scale: 1.3,
          facing: 1,
          entrance: 'walk_in_left',
          exit: 'none',
          action: 'gesture_point',
          expression: 'thinking',
          eyeLook: 'right',
        },
      ],
      props: [],
      videoClips: [],
      dialogueLines: [],
      narration: {
        text: 'Yeni sahne anlatımı buraya gelir.',
        startOffset: 0,
        duration: 14,
        volume: 1,
        showSubtitle: true,
      },
      sfxCues: [],
    };
    onUpdateProject((prev) => ({
      ...prev,
      scenes: [...prev.scenes, newScene].map((s, i) => ({ ...s, sceneNumber: i + 1 })),
      updatedAt: Date.now(),
    }));
    onSelectScene(project.scenes.length, getSceneStartTime(project, project.scenes.length));
  };

  const handleDuplicateScene = (idx: number) => {
    const src = project.scenes[idx];
    if (!src) return;
    const copy: StudioScene = {
      ...structuredClone(src),
      id: `scene_${crypto.randomUUID().slice(0, 8)}`,
      title: `${src.title} (Kopya)`,
    };
    onUpdateProject((prev) => {
      const next = [...prev.scenes];
      next.splice(idx + 1, 0, copy);
      return {
        ...prev,
        scenes: next.map((s, i) => ({ ...s, sceneNumber: i + 1 })),
        updatedAt: Date.now(),
      };
    });
  };

  const handleDeleteScene = (idx: number) => {
    if (project.scenes.length <= 1) return;
    onUpdateProject((prev) => ({
      ...prev,
      scenes: prev.scenes
        .filter((_, i) => i !== idx)
        .map((s, i) => ({ ...s, sceneNumber: i + 1 })),
      updatedAt: Date.now(),
    }));
    onSelectScene(Math.max(0, idx - 1));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Concept -> Full 9-Minute AI Script & Storyboard Generator */}
      <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-[#f3f1eb]">
              Hikaye Konsepti ve 9 Dakikalık Senaryo Üretici
            </h2>
            <p className="text-xs text-neutral-400">
              {geminiConfigured
                ? 'Tek konseptten 30+ sahnelik diyaloglu, kamera açılı ve ses efektli uzun bölüm planı üretin.'
                : 'Gemini senaryo üretimi için Settings > Secrets panelinden GEMINI_API_KEY tanımlayın; mevcut sahneleri alttan doğrudan düzenleyebilirsiniz.'}
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <select
              value={targetMins}
              onChange={(e) => setTargetMins(Number(e.target.value))}
              className="bg-[#0b0d12] border border-neutral-800 rounded-lg px-2.5 py-1.5 text-neutral-200 tabular-nums"
            >
              <option value={5}>5 Dakika (~17 Sahne)</option>
              <option value={9}>9 Dakika (~30 Sahne)</option>
              <option value={12}>12 Dakika (~40 Sahne)</option>
            </select>
            <select
              value={scriptLang}
              onChange={(e) => setScriptLang(e.target.value as 'tr' | 'en')}
              className="bg-[#0b0d12] border border-neutral-800 rounded-lg px-2.5 py-1.5 text-neutral-200"
            >
              <option value="tr">Türkçe</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-2.5">
          <input
            type="text"
            value={conceptInput}
            onChange={(e) => setConceptInput(e.target.value)}
            placeholder="Örn: Okulda söylediği her yalan 24 saat boyunca gerçeğe dönüşen çocuğun başından geçenler..."
            className="flex-1 bg-[#0b0d12] border border-neutral-800 rounded-lg px-3 py-2 text-xs text-neutral-100"
          />
          <button
            type="button"
            disabled={genBusy || !conceptInput.trim()}
            onClick={() => void handleGenerateFullScript()}
            className="px-4 py-2 bg-[#e1b842] text-[#18161b] text-xs font-semibold rounded-lg hover:bg-[#ecc75b] disabled:opacity-45 inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Wand2 className="w-3.5 h-3.5" />
            {genBusy ? '9 Dk Senaryo Yazılıyor...' : `${targetMins} Dk Senaryo & Storyboard Üret`}
          </button>
        </div>

        {apiErr && <p className="text-xs text-red-400">{apiErr}</p>}
      </div>

      {/* 2. Storyboard Cards Grid + Selected Scene Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_440px] gap-5 items-start">
        {/* Left: Storyboard Card Strip */}
        <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-neutral-200 tabular-nums">
              Storyboard ({project.scenes.length} Sahne)
            </span>
            <button
              type="button"
              onClick={handleAddScene}
              className="px-3 py-1.5 bg-[#1c212e] border border-neutral-700 text-xs font-medium rounded-lg hover:bg-[#252d3f] inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Yeni Sahne Ekle
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-h-[680px] overflow-y-auto pr-1">
            {project.scenes.map((sc, idx) => {
              const active = idx === selectedSceneIndex;
              return (
                <div
                  key={sc.id}
                  onClick={() => onSelectScene(idx, getSceneStartTime(project, idx))}
                  className={`rounded-lg border p-2.5 flex flex-col gap-2 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1a1f2b] border-[#e1b842]'
                      : 'bg-[#0b0d12] border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <SceneThumbCanvas project={project} sceneIndex={idx} />
                  <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums text-neutral-400">
                    <span className="font-semibold text-[#e1b842]">Sahne #{sc.sceneNumber}</span>
                    <span>
                      {sc.duration.toFixed(1)}s · {sc.camera.framing.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-neutral-100 truncate">{sc.title}</div>
                  <div className="text-[11px] text-neutral-400 line-clamp-2 min-h-[2rem]">
                    {sc.dialogueLines[0]?.text || sc.narration.text || 'Görsel sahne'}
                  </div>
                  <div
                    className="flex items-center justify-between pt-1 border-t border-neutral-800/70"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      type="button"
                      onClick={() => onPreviewScene(idx)}
                      className="text-[11px] text-[#e1b842] hover:underline inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Play className="w-3 h-3" />
                      Sahneyi Oynat
                    </button>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onExportSingleScene(idx)}
                        title="Sadece bu sahneyi MP4 çıkar"
                        className="p-1 text-neutral-400 hover:text-neutral-100 cursor-pointer"
                      >
                        <Film className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateScene(idx)}
                        title="Sahneyi kopyala"
                        className="p-1 text-neutral-400 hover:text-neutral-100 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteScene(idx)}
                        title="Sahneyi sil"
                        className="p-1 text-neutral-400 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Single Scene Editor */}
        {scene && (
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3.5 text-xs">
            <div className="flex items-center justify-between border-b border-neutral-800 pb-2.5">
              <h3 className="text-sm font-semibold text-[#f3f1eb]">
                Sahne #{scene.sceneNumber} Düzenleyici
              </h3>
              <button
                type="button"
                onClick={() => onPreviewScene(selectedSceneIndex)}
                className="px-2.5 py-1 bg-[#e1b842] text-[#18161b] font-semibold rounded text-[11px] inline-flex items-center gap-1 cursor-pointer"
              >
                <Play className="w-3 h-3" />
                Önizle
              </button>
            </div>

            {/* Title & Duration */}
            <div className="grid grid-cols-[1fr_92px] gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-neutral-400">Sahne Başlığı</span>
                <input
                  type="text"
                  value={scene.title}
                  onChange={(e) => patchScene((sc) => ({ ...sc, title: e.target.value }))}
                  className="bg-[#0b0d12] border border-neutral-800 rounded px-2.5 py-1.5 text-neutral-100"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-neutral-400">Süre (sn)</span>
                <input
                  type="number"
                  min={1}
                  max={120}
                  step={0.5}
                  value={scene.duration}
                  onChange={(e) =>
                    patchScene((sc) => ({
                      ...sc,
                      duration: Math.max(1, Number.parseFloat(e.target.value) || 4),
                    }))
                  }
                  className="bg-[#0b0d12] border border-neutral-800 rounded px-2.5 py-1.5 text-neutral-100 tabular-nums"
                />
              </label>
            </div>

            {/* Background & Imported BG Override */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <label className="flex flex-col gap-1">
                <span className="text-neutral-400">Mekân / Arka Plan</span>
                <select
                  value={scene.backgroundAssetId ? `asset:${scene.backgroundAssetId}` : scene.builtinBgPreset}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v.startsWith('asset:')) {
                      patchScene((sc) => ({ ...sc, backgroundAssetId: v.slice(6) }));
                    } else {
                      patchScene((sc) => ({
                        ...sc,
                        backgroundAssetId: undefined,
                        builtinBgPreset: v as BuiltinBgPreset,
                      }));
                    }
                  }}
                  className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1.5 text-neutral-100"
                >
                  <optgroup label="Yerleşik 16:9 Mekanlar">
                    {BG_PRESETS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </optgroup>
                  {bgAssets.length > 0 && (
                    <optgroup label="İçe Aktarılan Arka Planlar">
                      {bgAssets.map((a) => (
                        <option key={a.id} value={`asset:${a.id}`}>
                          {a.name}
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </label>

              <label className="flex flex-col gap-1">
                <span className="text-neutral-400">Geçiş Efekti</span>
                <select
                  value={scene.transition.type}
                  onChange={(e) =>
                    patchScene((sc) => ({
                      ...sc,
                      transition: {
                        type: e.target.value as TransitionType,
                        duration: e.target.value === 'cut' ? 0 : 0.45,
                      },
                    }))
                  }
                  className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1.5 text-neutral-100"
                >
                  {TRANSITIONS.map((tr) => (
                    <option key={tr} value={tr}>
                      {tr}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {/* Camera Controls */}
            <div className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-neutral-200">Kamera & Paralaks</span>
                <select
                  value={scene.camera.framing}
                  onChange={(e) =>
                    patchScene((sc) => ({
                      ...sc,
                      camera: { ...sc.camera, framing: e.target.value as CameraFraming },
                    }))
                  }
                  className="bg-[#13161e] border border-neutral-800 rounded px-2 py-1 text-[11px] text-neutral-200"
                >
                  {FRAMINGS.map((fr) => (
                    <option key={fr} value={fr}>
                      {fr}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2 tabular-nums">
                <label className="flex flex-col gap-0.5 text-[11px] text-neutral-400">
                  Baş. Zoom
                  <input
                    type="number"
                    step={0.05}
                    min={0.8}
                    max={2}
                    value={scene.camera.startZoom}
                    onChange={(e) =>
                      patchScene((sc) => ({
                        ...sc,
                        camera: { ...sc.camera, startZoom: Number.parseFloat(e.target.value) || 1 },
                      }))
                    }
                    className="bg-[#13161e] border border-neutral-800 rounded px-2 py-1 text-neutral-100"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[11px] text-neutral-400">
                  Bit. Zoom
                  <input
                    type="number"
                    step={0.05}
                    min={0.8}
                    max={2}
                    value={scene.camera.endZoom}
                    onChange={(e) =>
                      patchScene((sc) => ({
                        ...sc,
                        camera: { ...sc.camera, endZoom: Number.parseFloat(e.target.value) || 1 },
                      }))
                    }
                    className="bg-[#13161e] border border-neutral-800 rounded px-2 py-1 text-neutral-100"
                  />
                </label>
                <label className="flex flex-col gap-0.5 text-[11px] text-neutral-400">
                  Pan X (Bit)
                  <input
                    type="number"
                    step={10}
                    value={scene.camera.endPanX}
                    onChange={(e) =>
                      patchScene((sc) => ({
                        ...sc,
                        camera: { ...sc.camera, endPanX: Number.parseFloat(e.target.value) || 0 },
                      }))
                    }
                    className="bg-[#13161e] border border-neutral-800 rounded px-2 py-1 text-neutral-100"
                  />
                </label>
              </div>
            </div>

            {/* Actors in Scene */}
            <div className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-neutral-200">
                  Sahnedeki Karakterler ({scene.actors.length})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const newActor: SceneActor = {
                      id: `act_${crypto.randomUUID().slice(0, 6)}`,
                      characterId: project.characters[0]?.id ?? 'char_mert',
                      layerOrder: scene.actors.length + 1,
                      startX: 960,
                      endX: 960,
                      startY: 890,
                      endY: 890,
                      scale: 1.3,
                      facing: 1,
                      entrance: 'walk_in_left',
                      exit: 'none',
                      action: 'idle',
                      expression: 'neutral',
                      eyeLook: 'center',
                    };
                    patchScene((sc) => ({ ...sc, actors: [...sc.actors, newActor] }));
                  }}
                  className="text-[11px] text-[#e1b842] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <UserPlus className="w-3 h-3" />
                  Oyuncu Ekle
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                {scene.actors.map((act, aIdx) => (
                  <div
                    key={act.id}
                    className="border border-neutral-800 rounded p-2 flex flex-col gap-1.5 bg-[#13161e]"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={act.characterId}
                        onChange={(e) =>
                          patchScene((sc) => ({
                            ...sc,
                            actors: sc.actors.map((a, i) =>
                              i === aIdx ? { ...a, characterId: e.target.value } : a
                            ),
                          }))
                        }
                        className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1 text-[11px] text-neutral-100"
                      >
                        {project.characters.map((ch) => (
                          <option key={ch.id} value={ch.id}>
                            {ch.name}
                          </option>
                        ))}
                      </select>

                      <select
                        value={act.expression}
                        onChange={(e) =>
                          patchScene((sc) => ({
                            ...sc,
                            actors: sc.actors.map((a, i) =>
                              i === aIdx ? { ...a, expression: e.target.value as ActorExpression } : a
                            ),
                          }))
                        }
                        className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1 text-[11px] text-neutral-200"
                      >
                        {EXPRESSIONS.map((ex) => (
                          <option key={ex} value={ex}>
                            İfade: {ex}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() =>
                          patchScene((sc) => ({
                            ...sc,
                            actors: sc.actors.filter((_, i) => i !== aIdx),
                          }))
                        }
                        className="text-neutral-500 hover:text-red-400 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                      <select
                        value={act.action}
                        onChange={(e) =>
                          patchScene((sc) => ({
                            ...sc,
                            actors: sc.actors.map((a, i) =>
                              i === aIdx ? { ...a, action: e.target.value as ActorAction } : a
                            ),
                          }))
                        }
                        className="bg-[#0b0d12] border border-neutral-800 rounded px-1.5 py-1 text-neutral-200"
                      >
                        {ACTIONS.map((ac) => (
                          <option key={ac} value={ac}>
                            {ac}
                          </option>
                        ))}
                      </select>
                      <select
                        value={act.entrance}
                        onChange={(e) =>
                          patchScene((sc) => ({
                            ...sc,
                            actors: sc.actors.map((a, i) =>
                              i === aIdx ? { ...a, entrance: e.target.value as ActorEntrance } : a
                            ),
                          }))
                        }
                        className="bg-[#0b0d12] border border-neutral-800 rounded px-1.5 py-1 text-neutral-200"
                      >
                        {ENTRANCES.map((en) => (
                          <option key={en} value={en}>
                            Giriş: {en}
                          </option>
                        ))}
                      </select>
                      <select
                        value={act.eyeLook}
                        onChange={(e) =>
                          patchScene((sc) => ({
                            ...sc,
                            actors: sc.actors.map((a, i) =>
                              i === aIdx ? { ...a, eyeLook: e.target.value as EyeLookTarget } : a
                            ),
                          }))
                        }
                        className="bg-[#0b0d12] border border-neutral-800 rounded px-1.5 py-1 text-neutral-200"
                      >
                        {(['center', 'left', 'right', 'target'] as const).map((el) => (
                          <option key={el} value={el}>
                            Bakış: {el}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dialogue & Lip-Sync Speakers */}
            <div className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-2.5 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="font-medium text-neutral-200">
                  Diyalog & Dudak Senkronu (Aktif Konuşmacı)
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const ch = project.characters[0];
                    patchScene((sc) => ({
                      ...sc,
                      dialogueLines: [
                        ...sc.dialogueLines,
                        {
                          id: `dlg_${crypto.randomUUID().slice(0, 6)}`,
                          speakerCharacterId: ch?.id ?? 'char_mert',
                          speakerName: ch?.name ?? 'Mert',
                          text: 'Yeni replik...',
                          startOffset: 0.2,
                          duration: Math.max(1, sc.duration - 0.5),
                          volume: 1,
                          showBubble: true,
                        },
                      ],
                    }));
                  }}
                  className="text-[11px] text-[#e1b842] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Replik Ekle
                </button>
              </div>

              {scene.dialogueLines.map((dlg, dIdx) => (
                <div key={dlg.id} className="border border-neutral-800 rounded p-2 bg-[#13161e] flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <select
                      value={dlg.speakerCharacterId}
                      onChange={(e) => {
                        const found = project.characters.find((c) => c.id === e.target.value);
                        patchScene((sc) => ({
                          ...sc,
                          dialogueLines: sc.dialogueLines.map((d, i) =>
                            i === dIdx
                              ? {
                                  ...d,
                                  speakerCharacterId: e.target.value,
                                  speakerName: found?.name ?? d.speakerName,
                                }
                              : d
                          ),
                        }));
                      }}
                      className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1 text-[11px] text-neutral-100"
                    >
                      {project.characters.map((ch) => (
                        <option key={ch.id} value={ch.id}>
                          {ch.name}
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step={0.1}
                      value={dlg.startOffset}
                      onChange={(e) =>
                        patchScene((sc) => ({
                          ...sc,
                          dialogueLines: sc.dialogueLines.map((d, i) =>
                            i === dIdx ? { ...d, startOffset: Number.parseFloat(e.target.value) || 0 } : d
                          ),
                        }))
                      }
                      title="Başlangıç (sn)"
                      className="w-16 bg-[#0b0d12] border border-neutral-800 rounded px-1.5 py-1 text-[11px] tabular-nums"
                    />
                    <input
                      type="number"
                      step={0.1}
                      value={dlg.duration}
                      onChange={(e) =>
                        patchScene((sc) => ({
                          ...sc,
                          dialogueLines: sc.dialogueLines.map((d, i) =>
                            i === dIdx ? { ...d, duration: Math.max(0.4, Number.parseFloat(e.target.value) || 1) } : d
                          ),
                        }))
                      }
                      title="Süre (sn)"
                      className="w-16 bg-[#0b0d12] border border-neutral-800 rounded px-1.5 py-1 text-[11px] tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        patchScene((sc) => ({
                          ...sc,
                          dialogueLines: sc.dialogueLines.filter((_, i) => i !== dIdx),
                        }))
                      }
                      className="text-neutral-500 hover:text-red-400 ml-auto cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <input
                    type="text"
                    value={dlg.text}
                    onChange={(e) =>
                      patchScene((sc) => ({
                        ...sc,
                        dialogueLines: sc.dialogueLines.map((d, i) =>
                          i === dIdx ? { ...d, text: e.target.value } : d
                        ),
                      }))
                    }
                    className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1 text-[11px] text-neutral-100"
                  />
                  {dlgAudioAssets.length > 0 && (
                    <select
                      value={dlg.audioAssetId ?? ''}
                      onChange={(e) =>
                        patchScene((sc) => ({
                          ...sc,
                          dialogueLines: sc.dialogueLines.map((d, i) =>
                            i === dIdx ? { ...d, audioAssetId: e.target.value || undefined } : d
                          ),
                        }))
                      }
                      className="bg-[#0b0d12] border border-neutral-800 rounded px-2 py-1 text-[11px] text-neutral-300"
                    >
                      <option value="">Ses kaydı bağla (Dudak senkronu için)</option>
                      {dlgAudioAssets.map((a) => (
                        <option key={a.id} value={a.id}>
                          {a.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              ))}

              <label className="flex flex-col gap-1 mt-1">
                <span className="text-neutral-400">Dış Ses / Anlatım (Narration)</span>
                <textarea
                  rows={2}
                  value={scene.narration.text}
                  onChange={(e) =>
                    patchScene((sc) => ({
                      ...sc,
                      narration: { ...sc.narration, text: e.target.value },
                    }))
                  }
                  className="bg-[#13161e] border border-neutral-800 rounded px-2 py-1.5 text-[11px] text-neutral-100 resize-none"
                />
              </label>
            </div>

            {/* Regenerate Single Scene without rebuilding entire episode */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                value={regenNote}
                onChange={(e) => setRegenNote(e.target.value)}
                placeholder="Tek sahne için yönlendirme notu..."
                className="flex-1 bg-[#0b0d12] border border-neutral-800 rounded-lg px-2.5 py-1.5 text-[11px] text-neutral-100"
              />
              <button
                type="button"
                disabled={regenBusy}
                onClick={() => void handleRegenerateSingleScene()}
                className="px-3 py-1.5 bg-[#1c212e] border border-neutral-700 text-[11px] font-semibold rounded-lg hover:bg-[#252d3f] disabled:opacity-45 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" />
                {regenBusy ? 'Yenileniyor...' : 'Bu Sahneyi AI Yenile'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
