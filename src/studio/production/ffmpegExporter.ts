import { triggerBlobDownload } from '../mp4Exporter';
import { encodeAudioBufferToWavBytes, renderStudioProjectAudioRange } from './audioMixer';
import {
  getSceneStartTime,
  getTotalProjectDuration,
  renderStudioProjectFrame,
  syncSceneVideosForTime,
} from './stageRenderer';
import type { StudioProject } from './types';

export interface ServerExportProgress {
  active: boolean;
  phase: 'idle' | 'audio' | 'rendering' | 'muxing' | 'done' | 'error' | 'cancelled';
  currentFrame: number;
  totalFrames: number;
  percent: number;
  message: string;
}

function packFrameBatch(jpegs: Uint8Array[]): Uint8Array {
  let totalBytes = 0;
  for (const j of jpegs) totalBytes += 4 + j.byteLength;
  const out = new Uint8Array(totalBytes);
  const view = new DataView(out.buffer);
  let offset = 0;
  for (const j of jpegs) {
    view.setUint32(offset, j.byteLength, false);
    offset += 4;
    out.set(j, offset);
    offset += j.byteLength;
  }
  return out;
}

export async function exportLongFormWithFfmpeg(opts: {
  project: StudioProject;
  sceneIndexOnly?: number;
  signal: AbortSignal;
  onProgress: (p: ServerExportProgress) => void;
}): Promise<void> {
  const { project, sceneIndexOnly, signal, onProgress } = opts;
  const fps = project.fps;
  const width = project.width;
  const height = project.height;

  let startSec = 0;
  let endSec = getTotalProjectDuration(project);
  let filename = `${project.title.replace(/[^a-zA-Z0-9]+/g, '-').toLowerCase()}-${width}x${height}-${fps}fps.mp4`;

  if (typeof sceneIndexOnly === 'number' && project.scenes[sceneIndexOnly]) {
    const sc = project.scenes[sceneIndexOnly];
    startSec = getSceneStartTime(project, sceneIndexOnly);
    endSec = startSec + Math.max(0.5, sc.duration);
    filename = `sahne-${sc.sceneNumber}-${width}x${height}.mp4`;
  }

  const dur = Math.max(0.5, endSec - startSec);
  const totalFrames = Math.max(1, Math.ceil(dur * fps));

  onProgress({
    active: true,
    phase: 'audio',
    currentFrame: 0,
    totalFrames,
    percent: 2,
    message: 'Çok kanallı ses (diyalog, anlatım, müzik, SFX) hazırlanıyor...',
  });

  const { audioBuffer } = await renderStudioProjectAudioRange(project, startSec, endSec);
  if (signal.aborted) throw new Error('Dışa aktarma iptal edildi.');
  const wavBytes = encodeAudioBufferToWavBytes(audioBuffer);

  // Start FFmpeg job on Express backend
  const startResp = await fetch('/api/export/start', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ width, height, fps, totalFrames, filename }),
    signal,
  });
  if (!startResp.ok) {
    const err = (await startResp.json().catch(() => ({}))) as { error?: string };
    throw new Error(err.error || 'FFmpeg dışa aktarma işi başlatılamadı.');
  }
  const { jobId } = (await startResp.json()) as { jobId: string };

  try {
    // Upload audio WAV in 16MB slices so large 9-min audio never hits single-request timeouts
    const audioSliceBytes = 16 * 1024 * 1024;
    for (let off = 0; off < wavBytes.byteLength; off += audioSliceBytes) {
      if (signal.aborted) throw new Error('İptal edildi.');
      const slice = wavBytes.subarray(off, Math.min(wavBytes.byteLength, off + audioSliceBytes));
      const aResp = await fetch(`/api/export/${jobId}/audio${off > 0 ? '?append=1' : ''}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/octet-stream' },
        body: new Blob([slice as BlobPart]),
        signal,
      });
      if (!aResp.ok) throw new Error('Ses dosyası sunucuya yüklenemedi.');
    }

    // Render deterministic frames in memory-safe 48-frame batches -> FFmpeg image2pipe
    const renderCanvas = document.createElement('canvas');
    renderCanvas.width = width;
    renderCanvas.height = height;
    const rctx = renderCanvas.getContext('2d')!;

    const batchSize = 48;
    let batch: Uint8Array[] = [];

    for (let i = 0; i < totalFrames; i++) {
      if (signal.aborted) throw new Error('Dışa aktarma iptal edildi.');

      const t = startSec + i / fps;
      await syncSceneVideosForTime(project, t);
      renderStudioProjectFrame(rctx, width, height, project, t);

      const jpegBlob = await new Promise<Blob | null>((res) =>
        renderCanvas.toBlob((b) => res(b), 'image/jpeg', 0.94)
      );
      if (!jpegBlob) throw new Error(`Kare #${i + 1} JPEG dönüştürülemedi.`);
      batch.push(new Uint8Array(await jpegBlob.arrayBuffer()));

      if (batch.length >= batchSize || i === totalFrames - 1) {
        const packed = packFrameBatch(batch);
        batch = [];
        const fResp = await fetch(`/api/export/${jobId}/frames`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/octet-stream' },
          body: new Blob([packed as BlobPart]),
          signal,
        });
        if (!fResp.ok) {
          const eData = (await fResp.json().catch(() => ({}))) as { error?: string };
          throw new Error(eData.error || 'Kare paketi FFmpeg borusuna yazılamadı.');
        }

        const pct = Math.round(8 + ((i + 1) / totalFrames) * 82);
        onProgress({
          active: true,
          phase: 'rendering',
          currentFrame: i + 1,
          totalFrames,
          percent: pct,
          message: `FFmpeg H.264 işleniyor: ${i + 1} / ${totalFrames} kare (${((i + 1) / fps).toFixed(1)} sn)`,
        });
      }
    }

    onProgress({
      active: true,
      phase: 'muxing',
      currentFrame: totalFrames,
      totalFrames,
      percent: 93,
      message: 'FFmpeg ses + video birleştiriyor (H.264 + AAC MP4)...',
    });

    const finResp = await fetch(`/api/export/${jobId}/finish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
      signal,
    });
    if (!finResp.ok) {
      const eData = (await finResp.json().catch(() => ({}))) as { error?: string };
      throw new Error(eData.error || 'FFmpeg MP4 birleştirme başarısız.');
    }

    const dlResp = await fetch(`/api/export/${jobId}/download`, { signal });
    if (!dlResp.ok) throw new Error('Oluşturulan MP4 indirilemedi.');
    const mp4Blob = await dlResp.blob();
    triggerBlobDownload(mp4Blob, filename);

    onProgress({
      active: false,
      phase: 'done',
      currentFrame: totalFrames,
      totalFrames,
      percent: 100,
      message: `Hazır! ${filename} (${(mp4Blob.size / (1024 * 1024)).toFixed(1)} MB)`,
    });
  } catch (err) {
    await fetch(`/api/export/${jobId}/cancel`, { method: 'POST' }).catch(() => undefined);
    throw err;
  }
}
