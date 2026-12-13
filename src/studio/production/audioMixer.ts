import {
  analyzeAudioBuffer,
  mixTracksToStereoPCM,
  renderProceduralBeds,
} from '../audioEngine';
import type { SfxCue } from '../types';
import { getCachedMedia } from './assetDb';
import { getSceneStartTime, getTotalProjectDuration } from './stageRenderer';
import type { AudioTrackClip, StudioProject } from './types';

function mergeAudioBuffers(ctx: AudioContext, buffers: AudioBuffer[], gapSec: number): AudioBuffer {
  if (buffers.length === 1) return buffers[0];
  const sr = buffers[0].sampleRate;
  const gapSamples = Math.round(gapSec * sr);
  const totalLen =
    buffers.reduce((acc, b) => acc + b.length, 0) + gapSamples * Math.max(0, buffers.length - 1);
  const out = ctx.createBuffer(2, Math.max(1, totalLen), sr);
  const oL = out.getChannelData(0);
  const oR = out.getChannelData(1);

  let cursor = 0;
  for (let i = 0; i < buffers.length; i++) {
    const b = buffers[i];
    const c0 = b.getChannelData(0);
    const c1 = b.numberOfChannels > 1 ? b.getChannelData(1) : c0;
    oL.set(c0, cursor);
    oR.set(c1, cursor);
    cursor += b.length + (i < buffers.length - 1 ? gapSamples : 0);
  }
  return out;
}

const builtinBufferCache = new Map<string, AudioBuffer>();

export async function resolveClipAudioBuffer(
  ctx: AudioContext,
  clip: AudioTrackClip
): Promise<AudioBuffer | null> {
  if (clip.audioAssetId) {
    return getCachedMedia(clip.audioAssetId)?.audioBuffer ?? null;
  }
  if (clip.builtinUrls && clip.builtinUrls.length > 0) {
    const cacheKey = clip.builtinUrls.join('|');
    const hit = builtinBufferCache.get(cacheKey);
    if (hit) return hit;

    const decodedList: AudioBuffer[] = [];
    for (const url of clip.builtinUrls) {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`Ses yüklenemedi (${resp.status}): ${url}`);
      const arr = await resp.arrayBuffer();
      const dec = await ctx.decodeAudioData(arr);
      decodedList.push(dec);
    }
    const merged = mergeAudioBuffers(ctx, decodedList, clip.builtinGapSec ?? 0.45);
    builtinBufferCache.set(cacheKey, merged);
    return merged;
  }
  return null;
}

function addResampledRange(
  dstL: Float32Array,
  dstR: Float32Array,
  dstSr: number,
  src: AudioBuffer,
  timelineStartSec: number,
  clipTrimStartSec: number,
  clipDurationSec: number,
  gain: number
) {
  if (gain <= 0 || clipDurationSec <= 0) return;
  const srcSr = src.sampleRate;
  const srcLen = src.length;
  const ch0 = src.getChannelData(0);
  const ch1 = src.numberOfChannels > 1 ? src.getChannelData(1) : ch0;

  const dstStartIdx = Math.max(0, Math.floor(timelineStartSec * dstSr));
  const dstCount = Math.floor(clipDurationSec * dstSr);
  const dstEndIdx = Math.min(dstL.length, dstStartIdx + dstCount);

  for (let i = dstStartIdx; i < dstEndIdx; i++) {
    const tInClip = i / dstSr - timelineStartSec + clipTrimStartSec;
    if (tInClip < 0) continue;
    const pos = tInClip * srcSr;
    const idx = Math.floor(pos);
    if (idx >= srcLen) break;
    const frac = pos - idx;
    const idx2 = Math.min(srcLen - 1, idx + 1);
    dstL[i] += (ch0[idx] * (1 - frac) + ch0[idx2] * frac) * gain;
    dstR[i] += (ch1[idx] * (1 - frac) + ch1[idx2] * frac) * gain;
  }
}

export async function renderStudioProjectAudioRange(
  project: StudioProject,
  startSec = 0,
  endSec?: number
): Promise<{ audioBuffer: AudioBuffer; sampleRate: number }> {
  const totalDur = getTotalProjectDuration(project);
  const clipEnd = Math.min(totalDur, endSec ?? totalDur);
  const rangeDur = Math.max(0.5, clipEnd - startSec);
  const sr = 48000;
  const ctx = new AudioContext({ sampleRate: sr });

  const totalFullSamples = Math.max(1, Math.ceil(totalDur * sr));
  const speechL = new Float32Array(totalFullSamples);
  const speechR = new Float32Array(totalFullSamples);

  // 1) Master Narration Clips
  if (!project.trackStates.muted.narration) {
    for (const clip of project.narrationMasterClips) {
      const buf = await resolveClipAudioBuffer(ctx, clip);
      if (buf) {
        addResampledRange(speechL, speechR, sr, buf, clip.startTime, clip.trimStart, clip.duration, clip.volume);
      }
    }
  }

  // 2) Per-scene Narration + Per-speaker Dialogue Clips
  for (let i = 0; i < project.scenes.length; i++) {
    const sc = project.scenes[i];
    const scStart = getSceneStartTime(project, i);

    if (!project.trackStates.muted.narration && sc.narration.audioAssetId) {
      const buf = getCachedMedia(sc.narration.audioAssetId)?.audioBuffer;
      if (buf) {
        addResampledRange(
          speechL,
          speechR,
          sr,
          buf,
          scStart + sc.narration.startOffset,
          0,
          sc.narration.duration,
          sc.narration.volume
        );
      }
    }

    if (!project.trackStates.muted.dialogue) {
      for (const dlg of sc.dialogueLines) {
        if (!dlg.audioAssetId) continue;
        const buf = getCachedMedia(dlg.audioAssetId)?.audioBuffer;
        if (buf) {
          addResampledRange(
            speechL,
            speechR,
            sr,
            buf,
            scStart + dlg.startOffset,
            dlg.trimStart ?? 0,
            dlg.duration,
            dlg.volume
          );
        }
      }
    }
  }

  const speechBuf = ctx.createBuffer(2, totalFullSamples, sr);
  speechBuf.getChannelData(0).set(speechL);
  speechBuf.getChannelData(1).set(speechR);

  // 3) Procedural Beds (SFX + Music) plus Imported Music & Imported SFX
  const analysis = analyzeAudioBuffer(speechBuf);
  const procSfxCues: SfxCue[] = [];

  if (!project.trackStates.muted.sfx) {
    for (let i = 0; i < project.scenes.length; i++) {
      const sc = project.scenes[i];
      const scStart = getSceneStartTime(project, i);
      for (const sfx of sc.sfxCues) {
        if (!sfx.audioAssetId) {
          procSfxCues.push({
            id: sfx.id,
            at: scStart + sfx.atOffset,
            kind: sfx.kind,
            gain: sfx.volume,
          });
        }
      }
    }
  }

  const styleMap =
    project.proceduralMusicStyle === 'comedy_upbeat'
      ? 'tipik_comedy'
      : project.proceduralMusicStyle === 'mystery_tension'
        ? 'brain_mystery'
        : 'long_school_lies';

  const beds = renderProceduralBeds(ctx, totalDur, analysis, procSfxCues, styleMap);

  const hasImportedMusic = project.musicClips.some((m) => Boolean(m.audioAssetId));
  const useMusic = !project.trackStates.muted.music && project.proceduralMusicStyle !== 'none' && !hasImportedMusic;

  const mixedFull = mixTracksToStereoPCM(
    speechBuf,
    beds,
    totalDur,
    {
      muted: false,
      musicEnabled: useMusic,
      sfxEnabled: !project.trackStates.muted.sfx,
      musicVolume: project.musicClips[0]?.volume ?? 0.78,
      sfxVolume: 1.0,
    },
    sr
  );

  // Overlay imported music & imported SFX clips
  if (!project.trackStates.muted.music) {
    for (const mc of project.musicClips) {
      if (!mc.audioAssetId) continue;
      const buf = getCachedMedia(mc.audioAssetId)?.audioBuffer;
      if (buf) {
        addResampledRange(
          mixedFull.left,
          mixedFull.right,
          sr,
          buf,
          mc.startTime,
          mc.trimStart,
          mc.duration,
          mc.volume * (1 - project.musicDucking * 0.35)
        );
      }
    }
  }

  if (!project.trackStates.muted.sfx) {
    for (let i = 0; i < project.scenes.length; i++) {
      const sc = project.scenes[i];
      const scStart = getSceneStartTime(project, i);
      for (const sfx of sc.sfxCues) {
        if (!sfx.audioAssetId) continue;
        const buf = getCachedMedia(sfx.audioAssetId)?.audioBuffer;
        if (buf) {
          addResampledRange(
            mixedFull.left,
            mixedFull.right,
            sr,
            buf,
            scStart + sfx.atOffset,
            0,
            sfx.duration,
            sfx.volume
          );
        }
      }
    }
  }

  // Slice requested [startSec .. clipEnd]
  const sliceStartSample = Math.max(0, Math.floor(startSec * sr));
  const sliceLen = Math.max(1, Math.ceil(rangeDur * sr));
  const finalBuf = ctx.createBuffer(2, sliceLen, sr);
  const fL = finalBuf.getChannelData(0);
  const fR = finalBuf.getChannelData(1);
  const avail = Math.max(0, Math.min(sliceLen, mixedFull.totalSamples - sliceStartSample));
  if (avail > 0) {
    fL.set(mixedFull.left.subarray(sliceStartSample, sliceStartSample + avail));
    fR.set(mixedFull.right.subarray(sliceStartSample, sliceStartSample + avail));
  }

  await ctx.close();
  return { audioBuffer: finalBuf, sampleRate: sr };
}

export function encodeAudioBufferToWavBytes(buffer: AudioBuffer): Uint8Array {
  const numCh = 2;
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const dataBytes = len * numCh * 2;
  const out = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(out);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numCh, true);
  view.setUint32(24, sr, true);
  view.setUint32(28, sr * numCh * 2, true);
  view.setUint16(32, numCh * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  const ch0 = buffer.getChannelData(0);
  const ch1 = buffer.numberOfChannels > 1 ? buffer.getChannelData(1) : ch0;
  let pos = 44;
  for (let i = 0; i < len; i++) {
    const sL = Math.max(-1, Math.min(1, ch0[i]));
    const sR = Math.max(-1, Math.min(1, ch1[i]));
    view.setInt16(pos, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
    view.setInt16(pos + 2, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
    pos += 4;
  }

  return new Uint8Array(out);
}
