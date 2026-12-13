import { mixTracksToStereoPCM, type RenderedBeds } from './audioEngine';
import { renderBrainLieFrame } from './brainRenderer';
import { renderBrainTricksFrame } from './brainTricksRenderer';
import { renderFrame } from './canvasRenderer';
import { renderCinemaSlapFrame } from './cinemaRenderer';
import { renderCupTrickFrame } from './cupRenderer';
import { renderElevatorRuleFrame } from './elevatorRenderer';
import { renderEmptyBoatFrame } from './emptyBoatRenderer';
import { renderForeheadTrickFrame } from './foreheadTrickRenderer';
import { renderJobInterviewFrame } from './interviewRenderer';
import { renderKidProtocolFrame } from './kidRenderer';
import { renderKintsugiFrame } from './kintsugiRenderer';
import { renderLastPeriodFrame } from './lastPeriodRenderer';
import { renderLevelTwoFrame } from './levelTwoRenderer';
import { preloadMovieQuizAssets, renderMovieQuizFrame } from './movieQuizRenderer';
import { renderParrotBossFrame } from './parrotRenderer';
import { preloadTipikCastAssets } from './tipikCastAssets';
import { renderTipikCoughFrame } from './tipikCoughRenderer';
import { renderTipikGuestFrame } from './tipikGuestRenderer';
import { renderTipikIceCreamFrame } from './tipikIceCreamRenderer';
import { renderBrightTelefonSabahFrame } from './brightTelefonSabahRenderer';
import { renderBrightAnahtarKayipFrame } from './brightAnahtarKayipRenderer';
import { renderBrightSinifSifirYuzFrame } from './brightSinifSifirYuzRenderer';
import { renderBrightAnneEsyaFrame } from './brightAnneEsyaRenderer';
import { renderBrightLongYalanFrame } from './brightLongYalanRenderer';
import { renderBrightToonPreviewFrame } from './brightToonPreviewRenderer';
import { renderTipikSpiderFrame } from './tipikSpiderRenderer';
import { renderTwoMonksFrame } from './twoMonksRenderer';
import { VIDEO_FPS } from './timelineData';
import type { ExportProgress, MixSettings, PhraseCue, ProjectId } from './types';

interface Mp4MuxerModule {
  Muxer: new (opts: {
    target: unknown;
    video: { codec: string; width: number; height: number; frameRate?: number };
    audio?: { codec: string; numberOfChannels: number; sampleRate: number };
    fastStart: string;
    firstTimestampBehavior?: 'strict' | 'offset' | 'cross-track-offset';
  }) => {
    addVideoChunk: (chunk: EncodedVideoChunk, meta?: EncodedVideoChunkMetadata) => void;
    addAudioChunk: (chunk: EncodedAudioChunk, meta?: EncodedAudioChunkMetadata) => void;
    finalize: () => void;
  };
  ArrayBufferTarget: new () => { buffer: ArrayBuffer };
}

const H264_CODECS = [
  'avc1.42e028',
  'avc1.4d4028',
  'avc1.640028',
  'avc1.4d402a',
  'avc1.64002a',
];

async function findSupportedVideoConfig(width: number, height: number, bitrate: number) {
  for (const codec of H264_CODECS) {
    try {
      const candidate: VideoEncoderConfig = {
        codec,
        width,
        height,
        bitrate,
        framerate: VIDEO_FPS,
        latencyMode: 'realtime',
      };
      const res = await VideoEncoder.isConfigSupported(candidate);
      if (res.supported && res.config) return res.config;
    } catch {
      // try next profile
    }
  }
  return null;
}

export async function exportVideoMP4(opts: {
  projectId: ProjectId;
  width: number;
  height: number;
  duration: number;
  phrases: PhraseCue[];
  narrationBuffer: AudioBuffer;
  beds: RenderedBeds;
  mix: MixSettings;
  signal: AbortSignal;
  onProgress: (p: ExportProgress) => void;
}): Promise<Blob> {
  const { projectId, width, height, duration, phrases, narrationBuffer, beds, mix, signal, onProgress } = opts;
  const resLabel = `${width}×${height}`;
  const totalFrames = Math.max(1, Math.ceil(duration * VIDEO_FPS));

  if (typeof VideoEncoder === 'undefined' || typeof AudioEncoder === 'undefined') {
    throw new Error('Tarayıcınız WebCodecs MP4 dışa aktarımını desteklemiyor. Güncel Chrome veya Edge deneyin.');
  }

  onProgress({
    active: true,
    phase: 'audio',
    currentFrame: 0,
    totalFrames,
    percent: 2,
    message: 'Ses kanalları karıştırılıyor ve MP4 kodlayıcı yükleniyor...',
    resolutionLabel: resLabel,
  });

  // Lazy-load mp4-muxer only at export time
  const muxerUrl: string =
    'https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.mjs';
  const muxerMod = (await import(/* @vite-ignore */ muxerUrl)) as Mp4MuxerModule;

  if (!muxerMod?.Muxer || !muxerMod?.ArrayBufferTarget) {
    throw new Error('MP4 paketleyici modülü yüklenemedi.');
  }

  const bitrate = width >= 1920 ? 10_000_000 : width >= 1080 ? 8_000_000 : 4_200_000;
  const videoConfig = await findSupportedVideoConfig(width, height, bitrate);
  if (!videoConfig) {
    throw new Error('Bu cihazda H.264 video kodlama profili desteklenmiyor.');
  }

  const sampleRate = 48000;
  let audioConfig: AudioEncoderConfig = {
    codec: 'mp4a.40.2',
    numberOfChannels: 2,
    sampleRate,
    bitrate: 192_000,
    aac: { format: 'aac' },
  };
  let audioSupport = await AudioEncoder.isConfigSupported(audioConfig).catch(() => ({
    supported: false,
    config: undefined,
  }));
  if (!audioSupport.supported) {
    audioConfig = {
      codec: 'mp4a.40.2',
      numberOfChannels: 2,
      sampleRate,
      bitrate: 192_000,
    };
    audioSupport = await AudioEncoder.isConfigSupported(audioConfig);
  }
  if (!audioSupport.supported) {
    throw new Error('Bu tarayıcıda AAC ses kodlayıcısı desteklenmiyor.');
  }

  const mixed = mixTracksToStereoPCM(narrationBuffer, beds, duration, mix, sampleRate);

  const target = new muxerMod.ArrayBufferTarget();
  const muxer = new muxerMod.Muxer({
    target,
    video: { codec: 'avc', width, height, frameRate: VIDEO_FPS },
    audio: { codec: 'aac', numberOfChannels: 2, sampleRate },
    fastStart: 'in-memory',
    firstTimestampBehavior: 'offset',
  });

  let encodeError: Error | null = null;
  const videoEncoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      encodeError = err instanceof Error ? err : new Error(String(err));
    },
  });
  videoEncoder.configure(videoConfig);

  const audioEncoder = new AudioEncoder({
    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
    error: (err) => {
      encodeError = err instanceof Error ? err : new Error(String(err));
    },
  });
  audioEncoder.configure(audioSupport.config ?? audioConfig);

  if (projectId === 'movie_quiz') {
    await preloadMovieQuizAssets();
  } else if (projectId === 'tipik_cough_tr') {
    await preloadTipikCastAssets();
  }

  // Render & encode video frames deterministically at i / 30
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = width;
  exportCanvas.height = height;
  const ectx = exportCanvas.getContext('2d')!;

  const frameDurUs = Math.round(1_000_000 / VIDEO_FPS);

  try {
    for (let i = 0; i < totalFrames; i++) {
      if (signal.aborted) {
        throw new Error('Dışa aktarma kullanıcı tarafından iptal edildi.');
      }
      if (encodeError) throw encodeError;

      while (videoEncoder.encodeQueueSize > 6) {
        await new Promise((r) => setTimeout(r, 4));
      }

      const t = i / VIDEO_FPS;
      if (projectId === 'long_yalan_gercek_tr') {
        renderBrightLongYalanFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'bright_telefon_sabah_tr') {
        renderBrightTelefonSabahFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'bright_anahtar_kayip_tr') {
        renderBrightAnahtarKayipFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'bright_sinif_sifir_yuz_tr') {
        renderBrightSinifSifirYuzFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'bright_anne_esya_tr') {
        renderBrightAnneEsyaFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'bright_toon_preview') {
        renderBrightToonPreviewFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'tipik_spider_tr') {
        renderTipikSpiderFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'tipik_icecream_tr') {
        renderTipikIceCreamFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'forehead_trick_en') {
        renderForeheadTrickFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'tipik_cough_tr') {
        renderTipikCoughFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'tipik_guest_tr') {
        renderTipikGuestFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'two_monks_en') {
        renderTwoMonksFrame(ectx, width, height, t, phrases, duration, 'en');
      } else if (projectId === 'two_monks_tr') {
        renderTwoMonksFrame(ectx, width, height, t, phrases, duration, 'tr');
      } else if (projectId === 'empty_boat_tr') {
        renderEmptyBoatFrame(ectx, width, height, t, phrases, duration, 'tr');
      } else if (projectId === 'empty_boat_en') {
        renderEmptyBoatFrame(ectx, width, height, t, phrases, duration, 'en');
      } else if (projectId === 'kintsugi_en') {
        renderKintsugiFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'level_two') {
        renderLevelTwoFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'last_period_tr') {
        renderLastPeriodFrame(ectx, width, height, t, phrases, duration, 'tr');
      } else if (projectId === 'last_period') {
        renderLastPeriodFrame(ectx, width, height, t, phrases, duration, 'en');
      } else if (projectId === 'brain_tricks') {
        renderBrainTricksFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'movie_quiz') {
        renderMovieQuizFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'cinema_slap') {
        renderCinemaSlapFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'cup_trick') {
        renderCupTrickFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'job_interview') {
        renderJobInterviewFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'parrot_boss') {
        renderParrotBossFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'elevator_rule') {
        renderElevatorRuleFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'brain_lie') {
        renderBrainLieFrame(ectx, width, height, t, phrases, duration);
      } else if (projectId === 'kid_protocol') {
        renderKidProtocolFrame(ectx, width, height, t, phrases, duration);
      } else {
        renderFrame(ectx, width, height, t, phrases, duration);
      }

      const timestamp = Math.round((i * 1_000_000) / VIDEO_FPS);
      const vf = new VideoFrame(exportCanvas, {
        timestamp,
        duration: frameDurUs,
      });
      videoEncoder.encode(vf, { keyFrame: i % 60 === 0 });
      vf.close();

      if (i % 6 === 0 || i === totalFrames - 1) {
        const pct = Math.round(5 + (i / totalFrames) * 82);
        onProgress({
          active: true,
          phase: 'encoding',
          currentFrame: i + 1,
          totalFrames,
          percent: pct,
          message: `Kare işleniyor: ${i + 1} / ${totalFrames}`,
          resolutionLabel: resLabel,
        });
        await new Promise((r) => setTimeout(r, 0));
      }
    }

    onProgress({
      active: true,
      phase: 'muxing',
      currentFrame: totalFrames,
      totalFrames,
      percent: 90,
      message: 'Ses kanalı kodlanıyor ve MP4 birleştiriliyor...',
      resolutionLabel: resLabel,
    });

    // Encode stereo PCM in 4096-sample planar chunks
    const chunkSize = 4096;
    for (let offset = 0; offset < mixed.totalSamples; offset += chunkSize) {
      if (signal.aborted) throw new Error('Dışa aktarma iptal edildi.');
      if (encodeError) throw encodeError;

      while (audioEncoder.encodeQueueSize > 12) {
        await new Promise((r) => setTimeout(r, 4));
      }

      const n = Math.min(chunkSize, mixed.totalSamples - offset);
      const planar = new Float32Array(n * 2);
      planar.set(mixed.left.subarray(offset, offset + n), 0);
      planar.set(mixed.right.subarray(offset, offset + n), n);

      const ad = new AudioData({
        format: 'f32-planar',
        sampleRate,
        numberOfFrames: n,
        numberOfChannels: 2,
        timestamp: Math.round((offset / sampleRate) * 1_000_000),
        data: planar,
      });
      audioEncoder.encode(ad);
      ad.close();
    }

    await videoEncoder.flush();
    await audioEncoder.flush();
    muxer.finalize();

    const buf = target.buffer;
    const header = new Uint8Array(buf, 0, Math.min(12, buf.byteLength));
    const ftyp = String.fromCharCode(header[4] || 0, header[5] || 0, header[6] || 0, header[7] || 0);
    if (buf.byteLength < 1024 || ftyp !== 'ftyp') {
      throw new Error('Oluşturulan MP4 başlığı doğrulanamadı.');
    }

    const blob = new Blob([buf], { type: 'video/mp4' });

    onProgress({
      active: false,
      phase: 'done',
      currentFrame: totalFrames,
      totalFrames,
      percent: 100,
      message: 'MP4 hazır ve indirildi!',
      resolutionLabel: resLabel,
    });

    return blob;
  } finally {
    try {
      if (videoEncoder.state !== 'closed') videoEncoder.close();
    } catch {
      // ignore
    }
    try {
      if (audioEncoder.state !== 'closed') audioEncoder.close();
    } catch {
      // ignore
    }
  }
}

export function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
