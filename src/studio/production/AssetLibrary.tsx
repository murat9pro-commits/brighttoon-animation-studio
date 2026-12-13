import { useMemo, useRef, useState } from 'react';
import {
  Film,
  Image as ImageIcon,
  Layers,
  Music,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserPlus,
} from 'lucide-react';
import { deleteAssetBlobFromDb, getCachedMedia, importFileAsStudioAsset } from './assetDb';
import type {
  ActorExpression,
  AssetCategory,
  StudioAsset,
  StudioCharacter,
  StudioProject,
} from './types';

interface AssetLibraryProps {
  project: StudioProject;
  selectedSceneIndex: number;
  onUpdateProject: (updater: (prev: StudioProject) => StudioProject) => void;
}

const CATEGORY_OPTIONS: Array<{ value: AssetCategory; label: string }> = [
  { value: 'character', label: 'Karakter PNG (Ana Poz)' },
  { value: 'expression', label: 'Karakter İfade / Mimik PNG' },
  { value: 'background', label: 'Arka Plan (16:9)' },
  { value: 'prop', label: 'Obje / Prop (Şeffaf PNG)' },
  { value: 'video_clip', label: 'Video Klip (MP4 / WebM)' },
  { value: 'audio_dialogue', label: 'Diyalog Ses Kaydı' },
  { value: 'audio_narration', label: 'Anlatım / Dış Ses' },
  { value: 'audio_music', label: 'Arka Plan Müziği' },
  { value: 'audio_sfx', label: 'Ses Efekti (SFX)' },
];

const EXPRESSION_OPTIONS: Array<{ key: ActorExpression; label: string }> = [
  { key: 'neutral', label: 'Normal' },
  { key: 'happy', label: 'Mutlu' },
  { key: 'angry', label: 'Öfkeli' },
  { key: 'sad', label: 'Üzgün' },
  { key: 'shocked', label: 'Şaşkın' },
  { key: 'thinking', label: 'Düşünceli' },
  { key: 'scheming', label: 'Sinsi / Planlı' },
];

export function AssetLibrary({
  project,
  selectedSceneIndex,
  onUpdateProject,
}: AssetLibraryProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [importCategory, setImportCategory] = useState<AssetCategory>('character');
  const [importCharId, setImportCharId] = useState<string>(project.characters[0]?.id ?? '');
  const [importExprKey, setImportExprKey] = useState<ActorExpression>('happy');
  const [filterCat, setFilterCat] = useState<'all' | AssetCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [newCharName, setNewCharName] = useState('');
  const [busyMsg, setBusyMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedScene = project.scenes[selectedSceneIndex];

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return project.assets.filter((a) => {
      if (filterCat !== 'all' && a.category !== filterCat) return false;
      if (q && !a.name.toLowerCase().includes(q) && !(a.sceneTag ?? '').toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [project.assets, filterCat, searchQuery]);

  const handleFilesSelected = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setErrorMsg(null);
    setBusyMsg(`${files.length} dosya içe aktarılıyor...`);

    try {
      const created: StudioAsset[] = [];
      for (const f of Array.from(files)) {
        const asset = await importFileAsStudioAsset(f, importCategory, {
          characterId:
            importCategory === 'character' || importCategory === 'expression'
              ? importCharId || undefined
              : undefined,
          expressionKey: importCategory === 'expression' ? importExprKey : undefined,
          sceneTag: selectedScene ? `Sahne ${selectedScene.sceneNumber}` : undefined,
        });
        created.push(asset);
      }

      onUpdateProject((prev) => {
        const nextChars = prev.characters.map((ch) => {
          if (ch.id !== importCharId) return ch;
          const nextMap = { ...ch.expressionAssetMap };
          let nextDefault = ch.defaultAssetId;
          for (const a of created) {
            if (a.category === 'character' && !nextDefault) {
              nextDefault = a.id;
            } else if (a.category === 'expression' && a.expressionKey) {
              nextMap[a.expressionKey] = a.id;
            }
          }
          return { ...ch, defaultAssetId: nextDefault, expressionAssetMap: nextMap };
        });

        return {
          ...prev,
          assets: [...created, ...prev.assets],
          characters: nextChars,
          updatedAt: Date.now(),
        };
      });
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Dosya içe aktarılamadı.');
    } finally {
      setBusyMsg(null);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleCreateCharacter = () => {
    const clean = newCharName.trim();
    if (!clean) return;
    const palette = ['#2563EB', '#16A34A', '#EA580C', '#7C3AED', '#DC2626', '#0EA5E9'];
    const created: StudioCharacter = {
      id: `char_${crypto.randomUUID().slice(0, 8)}`,
      name: clean,
      color: palette[project.characters.length % palette.length],
      builtInRole: 'mert',
      expressionAssetMap: {},
      useProceduralFaceOverlay: true,
    };
    onUpdateProject((prev) => ({
      ...prev,
      characters: [...prev.characters, created],
      updatedAt: Date.now(),
    }));
    setImportCharId(created.id);
    setNewCharName('');
  };

  const handleAssignAssetToScene = (asset: StudioAsset) => {
    if (!selectedScene) return;
    onUpdateProject((prev) => {
      const scenes = prev.scenes.map((sc, idx) => {
        if (idx !== selectedSceneIndex) return sc;
        if (asset.category === 'background') {
          return { ...sc, backgroundAssetId: asset.id };
        }
        if (asset.category === 'prop') {
          return {
            ...sc,
            props: [
              ...sc.props,
              {
                id: `prop_${crypto.randomUUID().slice(0, 6)}`,
                name: asset.name.replace(/\.[^.]+$/, ''),
                assetId: asset.id,
                x: 960,
                y: 780,
                endX: 960,
                endY: 780,
                scale: 1,
                rotationDeg: 0,
                motionPreset: 'bob' as const,
                layerOrder: sc.props.length + 2,
              },
            ],
          };
        }
        if (asset.category === 'video_clip') {
          return {
            ...sc,
            videoClips: [
              ...sc.videoClips,
              {
                id: `vid_${crypto.randomUUID().slice(0, 6)}`,
                assetId: asset.id,
                name: asset.name.replace(/\.[^.]+$/, ''),
                startOffset: 0,
                duration: Math.min(sc.duration, asset.durationSec ?? sc.duration),
                trimStart: 0,
                layerOrder: sc.videoClips.length + 1,
                mode: 'fullscreen' as const,
                opacity: 1,
              },
            ],
          };
        }
        if (asset.category === 'audio_narration') {
          return {
            ...sc,
            narration: {
              ...sc.narration,
              audioAssetId: asset.id,
              duration: asset.durationSec ?? sc.narration.duration,
            },
          };
        }
        if (asset.category === 'audio_sfx') {
          return {
            ...sc,
            sfxCues: [
              ...sc.sfxCues,
              {
                id: `sfx_${crypto.randomUUID().slice(0, 6)}`,
                label: asset.name.replace(/\.[^.]+$/, ''),
                kind: 'whoosh' as const,
                audioAssetId: asset.id,
                atOffset: 0.2,
                duration: asset.durationSec ?? 1.2,
                volume: 0.85,
              },
            ],
          };
        }
        return sc;
      });

      const nextMusic =
        asset.category === 'audio_music'
          ? [
              ...prev.musicClips,
              {
                id: `bgm_${crypto.randomUUID().slice(0, 6)}`,
                label: asset.name,
                audioAssetId: asset.id,
                startTime: 0,
                duration: asset.durationSec ?? 60,
                trimStart: 0,
                volume: 0.75,
              },
            ]
          : prev.musicClips;

      return { ...prev, scenes, musicClips: nextMusic, updatedAt: Date.now() };
    });
  };

  const handleDeleteAsset = async (assetId: string) => {
    await deleteAssetBlobFromDb(assetId).catch(() => undefined);
    onUpdateProject((prev) => ({
      ...prev,
      assets: prev.assets.filter((a) => a.id !== assetId),
      updatedAt: Date.now(),
    }));
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Import Controls */}
      <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-[#f3f1eb]">
              Google Flow & Harici Medya İçe Aktarma
            </h2>
            <p className="text-xs text-neutral-400 mt-0.5">
              Şeffaf PNG karakterler, ifade varyantları, 16:9 arka planlar, objeler, MP4 klipler ve ses dosyaları tarayıcıda kalıcı saklanır.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              multiple
              accept="image/*,video/*,audio/*,.png,.jpg,.jpeg,.webp,.mp4,.webm,.wav,.mp3,.m4a"
              onChange={(e) => void handleFilesSelected(e.target.files)}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="px-4 py-2 bg-[#e1b842] text-[#18161b] text-xs font-semibold rounded-lg hover:bg-[#ecc75b] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              Dosya Seç ve İçe Aktar
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <label className="flex flex-col gap-1.5">
            <span className="text-neutral-400">Medya Türü</span>
            <select
              value={importCategory}
              onChange={(e) => setImportCategory(e.target.value as AssetCategory)}
              className="bg-[#0b0d12] border border-neutral-800 rounded-lg px-3 py-2 text-neutral-100"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          {(importCategory === 'character' || importCategory === 'expression') && (
            <label className="flex flex-col gap-1.5">
              <span className="text-neutral-400">Hedef Karakter</span>
              <select
                value={importCharId}
                onChange={(e) => setImportCharId(e.target.value)}
                className="bg-[#0b0d12] border border-neutral-800 rounded-lg px-3 py-2 text-neutral-100"
              >
                {project.characters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            </label>
          )}

          {importCategory === 'expression' && (
            <label className="flex flex-col gap-1.5">
              <span className="text-neutral-400">İfade Slotuna Bağla</span>
              <select
                value={importExprKey}
                onChange={(e) => setImportExprKey(e.target.value as ActorExpression)}
                className="bg-[#0b0d12] border border-neutral-800 rounded-lg px-3 py-2 text-neutral-100"
              >
                {EXPRESSION_OPTIONS.map((ex) => (
                  <option key={ex.key} value={ex.key}>
                    {ex.label}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>

        {busyMsg && <p className="text-xs text-[#e1b842]">{busyMsg}</p>}
        {errorMsg && <p className="text-xs text-red-400">{errorMsg}</p>}
      </div>

      {/* Reusable Character Cast & Expression Mapping */}
      <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-[#f3f1eb]">Karakter Kadrosu & İfade Setleri</h3>
            <p className="text-xs text-neutral-400">
              Karakterlere özel şeffaf PNG pozları veya ifadeler bağlayıp tüm 9 dakikalık bölümde yeniden kullanabilirsiniz.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={newCharName}
              onChange={(e) => setNewCharName(e.target.value)}
              placeholder="Yeni karakter adı..."
              className="bg-[#0b0d12] border border-neutral-800 rounded-lg px-3 py-1.5 text-xs text-neutral-100 w-44"
            />
            <button
              type="button"
              onClick={handleCreateCharacter}
              className="px-3 py-1.5 bg-[#1c212e] border border-neutral-700 text-xs font-medium rounded-lg hover:bg-[#242b3b] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Karakter Ekle
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {project.characters.map((ch) => {
            const defaultHandle = getCachedMedia(ch.defaultAssetId);
            const charPngs = project.assets.filter(
              (a) => a.category === 'character' || a.category === 'expression'
            );
            return (
              <div
                key={ch.id}
                className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-3 flex flex-col gap-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: ch.color }}
                    />
                    <span className="text-xs font-semibold text-neutral-100">{ch.name}</span>
                  </div>
                  <span className="text-[11px] text-neutral-400 tabular-nums">
                    {ch.defaultAssetId ? 'Özel PNG' : '2D Vektör Rig'} · {Object.keys(ch.expressionAssetMap).length} ifade
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded border border-neutral-800 bg-[#13161e] flex items-center justify-center overflow-hidden shrink-0">
                    {defaultHandle?.objectUrl ? (
                      <img
                        src={defaultHandle.objectUrl}
                        alt={ch.name}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <Sparkles className="w-4 h-4 text-neutral-500" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-col gap-1.5 text-[11px]">
                    <select
                      value={ch.defaultAssetId ?? ''}
                      onChange={(e) => {
                        const val = e.target.value || undefined;
                        onUpdateProject((prev) => ({
                          ...prev,
                          characters: prev.characters.map((c) =>
                            c.id === ch.id ? { ...c, defaultAssetId: val } : c
                          ),
                          updatedAt: Date.now(),
                        }));
                      }}
                      className="bg-[#13161e] border border-neutral-800 rounded px-2 py-1 text-neutral-200"
                    >
                      <option value="">Varsayılan: Dahili 2D Rig ({ch.builtInRole ?? 'mert'})</option>
                      {charPngs.map((a) => (
                        <option key={a.id} value={a.id}>
                          PNG: {a.name}
                        </option>
                      ))}
                    </select>
                    <label className="inline-flex items-center gap-1.5 text-neutral-400 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={ch.useProceduralFaceOverlay}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          onUpdateProject((prev) => ({
                            ...prev,
                            characters: prev.characters.map((c) =>
                              c.id === ch.id ? { ...c, useProceduralFaceOverlay: checked } : c
                            ),
                          }));
                        }}
                      />
                      PNG üstünde dudak senkronu uygula
                    </label>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Asset Browser Grid */}
      <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 bg-[#0b0d12] p-1 rounded-lg border border-neutral-800">
            {(
              [
                ['all', 'Tümü'],
                ['character', 'Karakterler'],
                ['expression', 'İfadeler'],
                ['background', 'Arka Planlar'],
                ['prop', 'Objeler'],
                ['video_clip', 'Video Klipler'],
                ['audio_dialogue', 'Diyalog'],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilterCat(k)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  filterCat === k ? 'bg-[#1f2533] text-[#f3f1eb]' : 'text-neutral-400 hover:text-neutral-200'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="relative">
            <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Dosya veya sahne ara..."
              className="bg-[#0b0d12] border border-neutral-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-neutral-100 w-52"
            />
          </div>
        </div>

        {filteredAssets.length === 0 ? (
          <div className="border border-dashed border-neutral-800 rounded-xl p-8 text-center flex flex-col items-center gap-2">
            <Layers className="w-6 h-6 text-neutral-500" />
            <p className="text-xs font-medium text-neutral-300">
              Henüz içe aktarılmış dosya yok.
            </p>
            <p className="text-xs text-neutral-500 max-w-md">
              Google Flow veya görsel araçlarla ürettiğiniz şeffaf PNG karakterleri, arka planları, objeleri ve MP4 klipleri yukarıdan ekleyip doğrudan sahnelere atayabilirsiniz.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
            {filteredAssets.map((asset) => {
              const media = getCachedMedia(asset.id);
              const isImg = asset.mimeType.startsWith('image/');
              const isVid = asset.mimeType.startsWith('video/');
              return (
                <div
                  key={asset.id}
                  className="bg-[#0b0d12] border border-neutral-800 rounded-lg p-3 flex flex-col gap-2"
                >
                  <div className="h-28 rounded bg-[#13161e] border border-neutral-800/80 overflow-hidden flex items-center justify-center">
                    {isImg && media?.objectUrl ? (
                      <img
                        src={media.objectUrl}
                        alt={asset.name}
                        className="w-full h-full object-contain"
                      />
                    ) : isVid && media?.objectUrl ? (
                      <video
                        src={media.objectUrl}
                        muted
                        className="w-full h-full object-cover"
                      />
                    ) : isVid ? (
                      <Film className="w-6 h-6 text-neutral-400" />
                    ) : asset.mimeType.startsWith('audio/') ? (
                      <Music className="w-6 h-6 text-[#e1b842]" />
                    ) : (
                      <ImageIcon className="w-6 h-6 text-neutral-400" />
                    )}
                  </div>

                  <div className="flex flex-col gap-0.5">
                    <div className="text-xs font-medium text-neutral-100 truncate" title={asset.name}>
                      {asset.name}
                    </div>
                    <div className="text-[11px] text-neutral-400 tabular-nums">
                      {asset.category}
                      {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ''}
                      {asset.hasAlpha ? ' · Şeffaf PNG' : ''}
                      {asset.durationSec ? ` · ${asset.durationSec}s` : ''}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-neutral-800/70">
                    {selectedScene && (
                      <button
                        type="button"
                        onClick={() => handleAssignAssetToScene(asset)}
                        className="px-2.5 py-1 bg-[#1c212e] hover:bg-[#252d3f] text-[11px] font-medium text-neutral-200 rounded inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                        Sahne #{selectedScene.sceneNumber}’e Ekle
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => void handleDeleteAsset(asset.id)}
                      aria-label="Varlığı sil"
                      className="p-1 text-neutral-500 hover:text-red-400 cursor-pointer ml-auto"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
