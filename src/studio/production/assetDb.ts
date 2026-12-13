import type { AssetCategory, StudioAsset, StudioProject } from './types';

const DB_NAME = 'animation_production_studio_v1';
const DB_VERSION = 1;
const STORE_PROJECTS = 'projects';
const STORE_BLOBS = 'asset_blobs';

function openStudioDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_PROJECTS)) {
        db.createObjectStore(STORE_PROJECTS, { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains(STORE_BLOBS)) {
        db.createObjectStore(STORE_BLOBS);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error('IndexedDB açılamadı.'));
  });
}

export async function saveProjectToDb(project: StudioProject): Promise<void> {
  const db = await openStudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readwrite');
    tx.objectStore(STORE_PROJECTS).put(project);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadAllProjectsFromDb(): Promise<StudioProject[]> {
  const db = await openStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_PROJECTS, 'readonly');
    const req = tx.objectStore(STORE_PROJECTS).getAll();
    req.onsuccess = () => resolve((req.result as StudioProject[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function saveAssetBlobToDb(assetId: string, blob: Blob): Promise<void> {
  const db = await openStudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    tx.objectStore(STORE_BLOBS).put(blob, assetId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function getAssetBlobFromDb(assetId: string): Promise<Blob | null> {
  const db = await openStudioDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readonly');
    const req = tx.objectStore(STORE_BLOBS).get(assetId);
    req.onsuccess = () => resolve((req.result as Blob | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function deleteAssetBlobFromDb(assetId: string): Promise<void> {
  const db = await openStudioDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_BLOBS, 'readwrite');
    tx.objectStore(STORE_BLOBS).delete(assetId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

// =========================================================================
// RUNTIME SYNCHRONOUS MEDIA CACHE (for flicker-free 30fps canvas rendering)
// =========================================================================

export interface LoadedMediaHandle {
  assetId: string;
  objectUrl: string;
  image?: HTMLImageElement;
  video?: HTMLVideoElement;
  audioBuffer?: AudioBuffer;
  envelope10ms?: Float32Array;
}

const mediaCache = new Map<string, LoadedMediaHandle>();
let sharedDecodeCtx: AudioContext | null = null;

function getDecodeAudioCtx(): AudioContext {
  if (!sharedDecodeCtx) {
    sharedDecodeCtx = new AudioContext();
  }
  return sharedDecodeCtx;
}

export function computeEnvelope10ms(buf: AudioBuffer): Float32Array {
  const sr = buf.sampleRate;
  const win = Math.max(1, Math.floor(sr * 0.01));
  const totalWins = Math.max(1, Math.floor(buf.length / win));
  const out = new Float32Array(totalWins);
  const ch0 = buf.getChannelData(0);
  const ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0;

  let peak = 0.05;
  for (let w = 0; w < totalWins; w++) {
    const start = w * win;
    let sq = 0;
    for (let i = 0; i < win; i++) {
      const s = (ch0[start + i] + ch1[start + i]) * 0.5;
      sq += s * s;
    }
    const rms = Math.sqrt(sq / win);
    out[w] = rms;
    if (rms > peak) peak = rms;
  }

  for (let w = 0; w < totalWins; w++) {
    out[w] = Math.min(1, out[w] / (peak * 0.72));
  }
  return out;
}

export function getCachedMedia(assetId: string | undefined): LoadedMediaHandle | undefined {
  if (!assetId) return undefined;
  return mediaCache.get(assetId);
}

export async function hydrateAssetMedia(asset: StudioAsset): Promise<LoadedMediaHandle | null> {
  const existing = mediaCache.get(asset.id);
  if (existing) return existing;

  const blob = await getAssetBlobFromDb(asset.id);
  if (!blob) return null;

  const objectUrl = URL.createObjectURL(blob);
  const handle: LoadedMediaHandle = { assetId: asset.id, objectUrl };

  if (asset.mimeType.startsWith('image/')) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    await new Promise<void>((resolve) => {
      img.onload = () => resolve();
      img.onerror = () => resolve();
      img.src = objectUrl;
    });
    handle.image = img;
  } else if (asset.mimeType.startsWith('video/')) {
    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.src = objectUrl;
    await new Promise<void>((resolve) => {
      vid.onloadeddata = () => resolve();
      vid.onerror = () => resolve();
      setTimeout(resolve, 2500);
    });
    handle.video = vid;
  } else if (asset.mimeType.startsWith('audio/')) {
    try {
      const arr = await blob.arrayBuffer();
      const decoded = await getDecodeAudioCtx().decodeAudioData(arr);
      handle.audioBuffer = decoded;
      handle.envelope10ms = computeEnvelope10ms(decoded);
    } catch {
      // fallback if decode fails
    }
  }

  mediaCache.set(asset.id, handle);
  return handle;
}

export async function hydrateAllProjectAssets(assets: StudioAsset[]): Promise<void> {
  await Promise.all(assets.map((a) => hydrateAssetMedia(a)));
}

function detectPngTransparency(img: HTMLImageElement): boolean {
  try {
    const c = document.createElement('canvas');
    const sw = Math.min(64, Math.max(1, img.naturalWidth));
    const sh = Math.min(64, Math.max(1, img.naturalHeight));
    c.width = sw;
    c.height = sh;
    const ctx = c.getContext('2d');
    if (!ctx) return false;
    ctx.drawImage(img, 0, 0, sw, sh);
    const data = ctx.getImageData(0, 0, sw, sh).data;
    for (let i = 3; i < data.length; i += 4) {
      if (data[i] < 245) return true;
    }
    return false;
  } catch {
    return false;
  }
}

export async function importFileAsStudioAsset(
  file: File,
  category: AssetCategory,
  extra?: { characterId?: string; expressionKey?: StudioAsset['expressionKey']; sceneTag?: string }
): Promise<StudioAsset> {
  const id = `asset_${crypto.randomUUID().slice(0, 10)}`;
  const mimeType = file.type || 'application/octet-stream';
  const objectUrl = URL.createObjectURL(file);

  let width: number | undefined;
  let height: number | undefined;
  let durationSec: number | undefined;
  let hasAlpha = false;
  const handle: LoadedMediaHandle = { assetId: id, objectUrl };

  if (mimeType.startsWith('image/')) {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error(`${file.name} görseli okunamadı.`));
      img.src = objectUrl;
    });
    width = img.naturalWidth;
    height = img.naturalHeight;
    hasAlpha = mimeType === 'image/png' || mimeType === 'image/webp' ? detectPngTransparency(img) : false;
    handle.image = img;
  } else if (mimeType.startsWith('video/')) {
    const vid = document.createElement('video');
    vid.muted = true;
    vid.playsInline = true;
    vid.preload = 'auto';
    vid.src = objectUrl;
    await new Promise<void>((resolve) => {
      vid.onloadedmetadata = () => resolve();
      vid.onerror = () => resolve();
      setTimeout(resolve, 3000);
    });
    width = vid.videoWidth || 1920;
    height = vid.videoHeight || 1080;
    durationSec = Number.isFinite(vid.duration) ? Number(vid.duration.toFixed(2)) : 5;
    handle.video = vid;
  } else if (mimeType.startsWith('audio/')) {
    try {
      const arr = await file.arrayBuffer();
      const decoded = await getDecodeAudioCtx().decodeAudioData(arr);
      durationSec = Number(decoded.duration.toFixed(2));
      handle.audioBuffer = decoded;
      handle.envelope10ms = computeEnvelope10ms(decoded);
    } catch {
      durationSec = 5;
    }
  }

  await saveAssetBlobToDb(id, file);
  mediaCache.set(id, handle);

  return {
    id,
    name: file.name,
    category,
    mimeType,
    sizeBytes: file.size,
    width,
    height,
    durationSec,
    hasAlpha,
    characterId: extra?.characterId,
    expressionKey: extra?.expressionKey,
    sceneTag: extra?.sceneTag,
    createdAt: Date.now(),
  };
}
