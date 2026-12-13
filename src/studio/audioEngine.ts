import { CLOSING_HOLD_SEC, DEFAULT_AUDIO_DURATION } from './timelineData';
import type {
  AudioAnalysisResult,
  MixSettings,
  PhraseCue,
  SfxCue,
  SfxKind,
  SpeechInterval,
} from './types';

function seededRand(seed: number): () => number {
  let s = seed | 0 || 1234567;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function analyzeAudioBuffer(buffer: AudioBuffer): AudioAnalysisResult {
  const sr = buffer.sampleRate;
  const len = buffer.length;
  const nCh = buffer.numberOfChannels;
  const win = Math.max(1, Math.floor(sr * 0.01)); // 10ms
  const channels: Float32Array[] = [];
  for (let c = 0; c < nCh; c++) channels.push(buffer.getChannelData(c));

  const rmsDb: number[] = [];
  const rmsLin: number[] = [];
  let maxAbs = 0;

  for (let i = 0; i + win <= len; i += win) {
    let sumSq = 0;
    for (let j = 0; j < win; j++) {
      let s = 0;
      for (let c = 0; c < nCh; c++) s += channels[c][i + j];
      s /= nCh;
      const a = Math.abs(s);
      if (a > maxAbs) maxAbs = a;
      sumSq += s * s;
    }
    const r = Math.sqrt(sumSq / win);
    rmsLin.push(r);
    rmsDb.push(20 * Math.log10(r + 1e-7));
  }

  if (rmsDb.length === 0) {
    return {
      duration: buffer.duration,
      rmsPeak: 0.5,
      speechRms: 0.1,
      noiseFloorDb: -60,
      thresholdDb: -40,
      intervals: [{ start: 0, end: buffer.duration }],
    };
  }

  const sorted = [...rmsDb].sort((a, b) => a - b);
  const p10 = sorted[Math.floor(sorted.length * 0.1)];
  const p95 = sorted[Math.floor(sorted.length * 0.95)];
  const thresholdDb = Math.max(p95 - 32, p10 + 6);

  const active = rmsDb.map((d) => d > thresholdDb);
  // bridge gaps < 120ms (12 windows)
  let gap = 0;
  for (let i = 0; i < active.length; i++) {
    if (!active[i]) {
      gap++;
    } else {
      if (gap > 0 && gap < 12) {
        for (let j = i - gap; j < i; j++) active[j] = true;
      }
      gap = 0;
    }
  }

  const intervals: SpeechInterval[] = [];
  let inSeg = false;
  let segStart = 0;
  let speechSqSum = 0;
  let speechCount = 0;

  for (let i = 0; i < active.length; i++) {
    if (active[i]) {
      speechSqSum += rmsLin[i] * rmsLin[i];
      speechCount++;
    }
    if (active[i] && !inSeg) {
      inSeg = true;
      segStart = i * 0.01;
    } else if (!active[i] && inSeg) {
      inSeg = false;
      const segEnd = i * 0.01;
      if (segEnd - segStart >= 0.14) {
        intervals.push({ start: Number(segStart.toFixed(2)), end: Number(segEnd.toFixed(2)) });
      }
    }
  }
  if (inSeg) {
    const segEnd = active.length * 0.01;
    if (segEnd - segStart >= 0.14) {
      intervals.push({ start: Number(segStart.toFixed(2)), end: Number(segEnd.toFixed(2)) });
    }
  }

  const speechRms = speechCount > 0 ? Math.sqrt(speechSqSum / speechCount) : 0.12;

  return {
    duration: buffer.duration,
    rmsPeak: Math.max(0.05, maxAbs),
    speechRms: Math.max(0.02, speechRms),
    noiseFloorDb: p10,
    thresholdDb,
    intervals: intervals.length > 0 ? intervals : [{ start: 0, end: buffer.duration }],
  };
}

function turkishWordWeight(text: string): number {
  const words = text
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  let w = 0;
  for (const word of words) {
    const clean = word.replace(/[.,!?;:'"()\-]/g, '');
    w += Math.max(1, clean.length * 0.35 + 0.65);
  }
  return Math.max(1, w);
}

export function realignPhrasesToAudio(
  phrases: PhraseCue[],
  analysis: AudioAnalysisResult,
  preserveDefaultProportion = true,
  expectedDefaultDuration = DEFAULT_AUDIO_DURATION
): PhraseCue[] {
  const totalDur = analysis.duration + CLOSING_HOLD_SEC;
  const intervals = analysis.intervals;
  const totalActiveDur = intervals.reduce((acc, s) => acc + (s.end - s.start), 0);

  if (preserveDefaultProportion && Math.abs(analysis.duration - expectedDefaultDuration) < 1.2) {
    const scale = analysis.duration / expectedDefaultDuration;
    return phrases.map((p, idx) => ({
      ...p,
      start: idx === 0 ? 0 : Number((p.defaultStart * scale).toFixed(2)),
      end:
        idx === phrases.length - 1
          ? Number(totalDur.toFixed(2))
          : Number((p.defaultEnd * scale).toFixed(2)),
      estimated: false,
    }));
  }

  // Spread weighted phrases across active speech intervals
  const weights = phrases.map((p) => turkishWordWeight(p.phrase));
  const totalWeight = weights.reduce((a, b) => a + b, 0);

  // Build cumulative active time mapper
  const mapActiveToWall = (activePos: number): number => {
    let rem = Math.max(0, Math.min(totalActiveDur, activePos));
    for (const seg of intervals) {
      const len = seg.end - seg.start;
      if (rem <= len + 1e-6) return seg.start + rem;
      rem -= len;
    }
    return intervals[intervals.length - 1].end;
  };

  let accW = 0;
  const rawStarts: number[] = [];
  const rawEnds: number[] = [];
  for (let i = 0; i < phrases.length; i++) {
    const sWall = mapActiveToWall((accW / totalWeight) * totalActiveDur);
    accW += weights[i];
    const eWall = mapActiveToWall((accW / totalWeight) * totalActiveDur);
    rawStarts.push(sWall);
    rawEnds.push(eWall);
  }

  return phrases.map((p, idx) => {
    const start = idx === 0 ? 0 : Number(((rawEnds[idx - 1] + rawStarts[idx]) * 0.5).toFixed(2));
    const end =
      idx === phrases.length - 1
        ? Number(totalDur.toFixed(2))
        : Number(((rawEnds[idx] + rawStarts[idx + 1]) * 0.5).toFixed(2));
    return {
      ...p,
      start,
      end: Math.max(start + 0.35, end),
      estimated: true,
    };
  });
}

function buildSpeechEnvelope(
  analysis: AudioAnalysisResult,
  sampleRate: number,
  totalSamples: number
): Float32Array {
  const env = new Float32Array(totalSamples);
  env.fill(0);
  for (const seg of analysis.intervals) {
    const sIdx = Math.max(0, Math.floor((seg.start - 0.08) * sampleRate));
    const eIdx = Math.min(totalSamples - 1, Math.floor((seg.end + 0.14) * sampleRate));
    for (let i = sIdx; i <= eIdx; i++) env[i] = 1;
  }
  // Smooth envelope (~90ms)
  const alpha = 1 / (sampleRate * 0.09);
  let y = 0;
  for (let i = 0; i < totalSamples; i++) {
    y += (env[i] - y) * alpha;
    env[i] = y;
  }
  return env;
}

function addStereoSample(
  L: Float32Array,
  R: Float32Array,
  idx: number,
  valL: number,
  valR: number
) {
  if (idx >= 0 && idx < L.length) {
    L[idx] += valL;
    R[idx] += valR;
  }
}

function synthSfxIntoBuffers(
  L: Float32Array,
  R: Float32Array,
  sr: number,
  cue: SfxCue,
  baseAmp: number,
  rng: () => number
) {
  const startIdx = Math.floor(cue.at * sr);
  const g = (cue.gain ?? 0.7) * baseAmp;
  const kind: SfxKind = cue.kind;

  const writeTone = (
    dur: number,
    fn: (t: number, u: number) => [number, number]
  ) => {
    const n = Math.floor(dur * sr);
    for (let i = 0; i < n; i++) {
      const t = i / sr;
      const u = i / n;
      const fade = Math.min(1, t / 0.008) * Math.min(1, (dur - t) / 0.025);
      const [sl, srVal] = fn(t, u);
      addStereoSample(L, R, startIdx + i, sl * fade * g, srVal * fade * g);
    }
  };

  switch (kind) {
    case 'paper':
      writeTone(0.28, (t, u) => {
        const env = Math.sin(u * Math.PI) * Math.exp(-t * 6);
        const n = (rng() * 2 - 1) * 0.7;
        return [n * env * 0.42, (rng() * 2 - 1) * env * 0.42];
      });
      break;
    case 'click':
    case 'phone_tap':
      writeTone(0.08, (t) => {
        const env = Math.exp(-t * 58);
        const f = kind === 'phone_tap' ? 1420 : 980;
        const v = Math.sin(2 * Math.PI * f * t) * env * 0.65;
        return [v, v];
      });
      break;
    case 'door_creak':
    case 'gate_creak':
      writeTone(0.62, (t, u) => {
        const f = (kind === 'gate_creak' ? 115 : 195) + Math.sin(u * 14) * 35;
        const env = Math.sin(u * Math.PI) * 0.55;
        const v = (Math.sin(2 * Math.PI * f * t) + 0.4 * Math.sin(2 * Math.PI * f * 2.02 * t)) * env * 0.32;
        return [v * 0.9, v * 1.1];
      });
      break;
    case 'scan_ping':
    case 'zap':
      writeTone(0.32, (t, u) => {
        const f = kind === 'zap' ? 880 - u * 440 : 740 + u * 520;
        const env = Math.exp(-t * 9);
        const v = Math.sin(2 * Math.PI * f * t) * env * 0.45;
        return [v, v * 0.92];
      });
      break;
    case 'chime':
    case 'harp_dream':
      writeTone(0.85, (t) => {
        const notes = kind === 'harp_dream' ? [523.25, 659.25, 783.99, 1046.5] : [659.25, 987.77];
        let v = 0;
        notes.forEach((f, idx) => {
          const dt = t - idx * 0.08;
          if (dt > 0) v += Math.sin(2 * Math.PI * f * dt) * Math.exp(-dt * 4.5) * 0.25;
        });
        return [v, v];
      });
      break;
    case 'whoosh':
      writeTone(0.24, (_t, u) => {
        const env = Math.sin(u * Math.PI);
        const v = (rng() * 2 - 1) * env * 0.34;
        return [v * (1 - u * 0.3), v * (0.7 + u * 0.3)];
      });
      break;
    case 'footstep':
    case 'hug_pat':
    case 'pocket_pat':
      writeTone(0.14, (t) => {
        const env = Math.exp(-t * 28);
        const thump = Math.sin(2 * Math.PI * (kind === 'footstep' ? 105 : 140) * t);
        const brush = (rng() * 2 - 1) * 0.35;
        const v = (thump * 0.7 + brush * 0.3) * env * 0.55;
        return [v, v];
      });
      break;
    case 'clink':
      writeTone(0.45, (t) => {
        const env = Math.exp(-t * 10);
        const v = (Math.sin(2 * Math.PI * 2180 * t) + 0.6 * Math.sin(2 * Math.PI * 3310 * t)) * env * 0.28;
        return [v, v];
      });
      break;
    case 'pour':
      writeTone(0.75, (t, u) => {
        const env = Math.sin(u * Math.PI) * 0.45;
        const bubble = Math.sin(2 * Math.PI * (340 + u * 260 + Math.sin(t * 26) * 65) * t);
        const v = ((rng() * 2 - 1) * 0.5 + bubble * 0.22) * env;
        return [v, v * 0.95];
      });
      break;
    case 'sting_low':
      writeTone(1.15, (t) => {
        const env = Math.min(1, t / 0.04) * Math.exp(-t * 2.1);
        const v = (Math.sin(2 * Math.PI * 65.4 * t) + 0.6 * Math.sin(2 * Math.PI * 98 * t)) * env * 0.5;
        return [v, v];
      });
      break;
    case 'heartbeat':
      writeTone(0.55, (t) => {
        const b1 = Math.exp(-Math.pow((t - 0.06) / 0.03, 2)) * Math.sin(2 * Math.PI * 58 * t);
        const b2 = Math.exp(-Math.pow((t - 0.26) / 0.035, 2)) * Math.sin(2 * Math.PI * 52 * t);
        const v = (b1 + b2 * 0.8) * 0.65;
        return [v, v];
      });
      break;
    case 'thud':
    case 'stamp':
      writeTone(0.28, (t) => {
        const env = Math.exp(-t * 18);
        const f = 130 * Math.exp(-t * 7) + 48;
        const v = (Math.sin(2 * Math.PI * f * t) + (rng() * 2 - 1) * 0.25 * Math.exp(-t * 35)) * env * 0.72;
        return [v, v];
      });
      break;
    case 'ice_shimmer':
      writeTone(0.9, (t) => {
        const env = Math.min(1, t / 0.05) * Math.exp(-t * 2.8);
        const v =
          (Math.sin(2 * Math.PI * 1318.5 * t) * 0.4 +
            Math.sin(2 * Math.PI * 1760 * t) * 0.35 +
            Math.sin(2 * Math.PI * 2637 * t) * 0.25) *
          env *
          0.32;
        return [v * 0.9, v * 1.1];
      });
      break;
    case 'door_rattle':
      writeTone(0.45, (t) => {
        let v = 0;
        [0.02, 0.14, 0.27].forEach((off) => {
          const dt = t - off;
          if (dt > 0) {
            v += (Math.sin(2 * Math.PI * 210 * dt) + (rng() * 2 - 1) * 0.5) * Math.exp(-dt * 32) * 0.45;
          }
        });
        return [v, v];
      });
      break;
    case 'siren':
      writeTone(2.3, (t, u) => {
        const env = Math.sin(u * Math.PI) * 0.42;
        const f = 680 + 210 * Math.sin(2 * Math.PI * 1.6 * t);
        const v = Math.sin(2 * Math.PI * f * t) * env * 0.35;
        return [v * (0.6 + 0.4 * Math.sin(t * 5)), v * (0.6 - 0.4 * Math.sin(t * 5))];
      });
      break;
    case 'shutter_sting':
      writeTone(1.05, (t) => {
        const click = t < 0.06 ? (rng() * 2 - 1) * Math.exp(-t * 65) * 0.85 : 0;
        const dt = Math.max(0, t - 0.03);
        const chord =
          (Math.sin(2 * Math.PI * 110 * dt) * 0.5 +
            Math.sin(2 * Math.PI * 220 * dt) * 0.35 +
            Math.sin(2 * Math.PI * 261.63 * dt) * 0.3 +
            Math.sin(2 * Math.PI * 329.63 * dt) * 0.25) *
          Math.exp(-dt * 2.4) *
          0.45;
        return [click + chord, click + chord];
      });
      break;
    case 'doorbell':
      writeTone(0.75, (t) => {
        const ding = Math.sin(2 * Math.PI * 783.99 * t) * Math.exp(-t * 6.5);
        const dt = t - 0.24;
        const dong = dt > 0 ? Math.sin(2 * Math.PI * 622.25 * dt) * Math.exp(-dt * 5.2) : 0;
        const v = (ding * 0.55 + dong * 0.65) * 0.55;
        return [v, v];
      });
      break;
    case 'power_down':
      writeTone(0.65, (t, u) => {
        const f = 520 * Math.pow(0.22, u);
        const env = Math.sin(u * Math.PI) * 0.5;
        const v = Math.sin(2 * Math.PI * f * t) * env * 0.45;
        return [v, v];
      });
      break;
    case 'bite':
      writeTone(0.22, (t, u) => {
        const env = Math.sin(u * Math.PI) * Math.exp(-t * 10);
        const crunch = (rng() * 2 - 1) * 0.65 + Math.sin(2 * Math.PI * 260 * t) * 0.25;
        const v = crunch * env * 0.5;
        return [v, v * 0.92];
      });
      break;
    case 'latch':
      writeTone(0.18, (t) => {
        const c1 = Math.sin(2 * Math.PI * 1120 * t) * Math.exp(-t * 48) * 0.45;
        const dt = t - 0.08;
        const c2 = dt > 0 ? Math.sin(2 * Math.PI * 840 * dt) * Math.exp(-dt * 42) * 0.5 : 0;
        return [c1 + c2, c1 + c2];
      });
      break;
    case 'jump_boing':
      writeTone(0.32, (t, u) => {
        const f = 190 + u * 380 + Math.sin(t * 45) * 28;
        const env = Math.sin(u * Math.PI) * Math.exp(-t * 5.2);
        const v = (Math.sin(2 * Math.PI * f * t) + 0.25 * Math.sin(2 * Math.PI * f * 2 * t)) * env * 0.55;
        return [v, v];
      });
      break;
    case 'ufo_wobble':
      writeTone(0.75, (t, u) => {
        const lfo = Math.sin(2 * Math.PI * 7.5 * t);
        const f = 460 + lfo * 140 + Math.sin(u * Math.PI) * 90;
        const env = Math.sin(u * Math.PI) * 0.55;
        const v = Math.sin(2 * Math.PI * f * t) * env * 0.42;
        return [v * (0.85 + 0.15 * lfo), v * (0.85 - 0.15 * lfo)];
      });
      break;
    case 'magic_pop':
      writeTone(0.38, (t, u) => {
        const p1 = Math.sin(2 * Math.PI * (420 + u * 640) * t) * Math.exp(-t * 14) * 0.45;
        const p2 = t > 0.08 ? Math.sin(2 * Math.PI * 1046.5 * (t - 0.08)) * Math.exp(-(t - 0.08) * 9) * 0.35 : 0;
        return [p1 + p2, p1 + p2];
      });
      break;
    case 'rewind_whoosh':
      writeTone(0.55, (t, u) => {
        const f = 260 + u * u * 980;
        const env = Math.sin(u * Math.PI) * 0.52;
        const v = ((rng() * 2 - 1) * 0.35 + Math.sin(2 * Math.PI * f * t) * 0.55) * env;
        return [v * (1 - u * 0.25), v * (0.75 + u * 0.25)];
      });
      break;
    case 'clock_tick':
      writeTone(0.06, (t) => {
        const env = Math.exp(-t * 72);
        const v =
          (Math.sin(2 * Math.PI * 1680 * t) * 0.55 + (rng() * 2 - 1) * 0.35) * env * 0.55;
        return [v, v * 0.94];
      });
      break;
    case 'elevator_ding':
      writeTone(1.45, (t) => {
        const env = Math.min(1, t / 0.008) * Math.exp(-t * 2.4);
        const v =
          (Math.sin(2 * Math.PI * 1046.5 * t) * 0.6 +
            Math.sin(2 * Math.PI * 2093.0 * t) * 0.25 +
            Math.sin(2 * Math.PI * 3136.0 * t) * 0.12) *
          env *
          0.46;
        return [v * 0.96, v * 1.04];
      });
      break;
    case 'rain_ambient':
      writeTone(2.4, (t, u) => {
        const env = Math.sin(u * Math.PI) * 0.32;
        const drop = Math.sin(2 * Math.PI * 95 * t) * 0.05;
        const n = (rng() * 2 - 1) * 0.45 + drop;
        return [n * env * 0.55, (rng() * 2 - 1) * 0.45 * env * 0.55];
      });
      break;
    case 'static_hum':
      writeTone(1.3, (t, u) => {
        const env = Math.sin(u * Math.PI) * 0.45;
        const hum = Math.sin(2 * Math.PI * 60 * t) * 0.25 + Math.sin(2 * Math.PI * 120 * t) * 0.15;
        const hiss = (rng() * 2 - 1) * 0.28;
        const v = (hum + hiss) * env;
        return [v, v * 0.92];
      });
      break;
    case 'whisper_wind':
      writeTone(1.65, (t, u) => {
        const env = Math.sin(u * Math.PI) * Math.exp(-Math.abs(u - 0.5) * 1.6);
        const airy = (rng() * 2 - 1) * 0.48;
        const eerie = Math.sin(2 * Math.PI * (240 + 45 * Math.sin(t * 3.1)) * t) * 0.18;
        return [(airy + eerie) * env * 0.52, ((rng() * 2 - 1) * 0.48 + eerie) * env * 0.52];
      });
      break;
    case 'chair_creak':
      writeTone(0.42, (t, u) => {
        const f = 148 + Math.sin(u * 19) * 28;
        const env = Math.sin(u * Math.PI) * 0.5;
        const v = (Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * f * 1.5 * t)) * env * 0.38;
        return [v, v * 0.9];
      });
      break;
    case 'cash_cha_ching':
      writeTone(0.75, (t) => {
        const d1 = Math.sin(2 * Math.PI * 1567.98 * t) * Math.exp(-t * 14) * 0.45;
        const dt = t - 0.11;
        const d2 =
          dt > 0
            ? (Math.sin(2 * Math.PI * 2093.0 * dt) * 0.55 +
                Math.sin(2 * Math.PI * 3135.96 * dt) * 0.25) *
              Math.exp(-dt * 4.2)
            : 0;
        const v = (d1 + d2) * 0.65;
        return [v, v * 0.96];
      });
      break;
    case 'parrot_squawk':
      writeTone(0.36, (t, u) => {
        const seg1 = t < 0.14 ? Math.exp(-t * 12) * Math.sin(2 * Math.PI * (780 + u * 520) * t) : 0;
        const dt = t - 0.17;
        const seg2 =
          dt > 0 ? Math.exp(-dt * 11) * Math.sin(2 * Math.PI * (940 - dt * 1100) * dt) : 0;
        const v = (seg1 + seg2) * 0.48;
        return [v, v * 0.92];
      });
      break;
    case 'rimshot':
      writeTone(0.72, (t) => {
        const s1 = t < 0.08 ? ((rng() * 2 - 1) * 0.7 + Math.sin(2 * Math.PI * 210 * t) * 0.4) * Math.exp(-t * 34) : 0;
        const dt2 = t - 0.13;
        const s2 =
          dt2 > 0 && dt2 < 0.1 ? ((rng() * 2 - 1) * 0.65 + Math.sin(2 * Math.PI * 240 * dt2) * 0.4) * Math.exp(-dt2 * 30) : 0;
        const dt3 = t - 0.28;
        const crash =
          dt3 > 0
            ? ((rng() * 2 - 1) * 0.55 + Math.sin(2 * Math.PI * 1046.5 * dt3) * 0.22) * Math.exp(-dt3 * 5.2)
            : 0;
        const v = (s1 + s2 + crash) * 0.65;
        return [v, v * 0.95];
      });
      break;
    case 'slap':
      writeTone(0.28, (t) => {
        // Sharp palm-on-skin crack + meaty low-mid neck smack + brief cinema room tail
        const crackEnv = Math.exp(-t * 68);
        const midEnv = Math.exp(-t * 28);
        const thumpEnv = Math.exp(-t * 20);
        const tailEnv = t > 0.045 ? Math.exp(-(t - 0.045) * 18) * 0.18 : 0;
        const noiseA = rng() * 2 - 1;
        const noiseB = rng() * 2 - 1;
        const fDrop = 620 * Math.exp(-t * 48) + 135;
        const thump = Math.sin(2 * Math.PI * (185 * Math.exp(-t * 24) + 75) * t) * thumpEnv * 0.55;
        const snap = (noiseA * crackEnv * 0.95 + Math.sin(2 * Math.PI * fDrop * t) * midEnv * 0.5) * 0.85;
        const tail = noiseB * tailEnv;
        const vL = snap + thump + tail * 0.9;
        const vR = snap * 0.96 + thump + tail * 1.1;
        return [vL, vR];
      });
      break;
  }
}

export interface RenderedBeds {
  musicBuffer: AudioBuffer;
  sfxBuffer: AudioBuffer;
}

export function renderProceduralBeds(
  ctx: BaseAudioContext,
  duration: number,
  analysis: AudioAnalysisResult,
  sfxCues: SfxCue[],
  scoreStyle:
    | 'thriller'
    | 'documentary_comedy'
    | 'brain_mystery'
    | 'cup_mystery'
    | 'rule_horror'
    | 'pet_comedy'
    | 'satire_comedy'
    | 'cinema_comedy'
    | 'quiz_show'
    | 'brain_tricks_mystery'
    | 'whatif_shift'
    | 'whatif_shift_tr'
    | 'level_two_trap'
    | 'parchment_zen'
    | 'tipik_comedy'
    | 'tipik_cough_comedy'
    | 'tipik_icecream_comedy'
    | 'tipik_spider_comedy'
    | 'dark_psych_forehead'
    | 'long_school_lies' = 'thriller'
): RenderedBeds {
  const sr = ctx.sampleRate;
  const totalSamples = Math.max(1, Math.ceil(duration * sr));
  const musicBuffer = ctx.createBuffer(2, totalSamples, sr);
  const sfxBuffer = ctx.createBuffer(2, totalSamples, sr);

  const mL = musicBuffer.getChannelData(0);
  const mR = musicBuffer.getChannelData(1);
  const sL = sfxBuffer.getChannelData(0);
  const sR = sfxBuffer.getChannelData(1);

  const speechEnv = buildSpeechEnvelope(analysis, sr, totalSamples);
  // Target music RMS ~ -18 dB below speech RMS during speech (~0.125x speech RMS)
  const musicTargetAmp =
    scoreStyle === 'rule_horror'
      ? Math.min(0.085, Math.max(0.012, analysis.speechRms * 0.13))
      : scoreStyle === 'parchment_zen'
        ? Math.min(0.075, Math.max(0.018, analysis.speechRms * 0.11))
        : scoreStyle === 'quiz_show'
          ? Math.min(0.115, Math.max(0.016, analysis.speechRms * 0.15))
          : Math.min(0.11, Math.max(0.015, analysis.speechRms * 0.14));

  // Score motif
  const chordRoots =
    scoreStyle === 'long_school_lies'
      ? [130.81, 146.83, 164.81, 110.0]
      : scoreStyle === 'parchment_zen'
      ? [146.83, 164.81, 196.0, 220.0]
      : scoreStyle === 'tipik_comedy' ||
          scoreStyle === 'tipik_cough_comedy' ||
          scoreStyle === 'tipik_icecream_comedy' ||
          scoreStyle === 'tipik_spider_comedy' ||
          scoreStyle === 'documentary_comedy' ||
          scoreStyle === 'pet_comedy' ||
          scoreStyle === 'satire_comedy' ||
          scoreStyle === 'cinema_comedy'
        ? [130.81, 146.83, 123.47, 130.81]
        : scoreStyle === 'quiz_show'
          ? [130.81, 164.81, 146.83, 110.0]
          : scoreStyle === 'whatif_shift' || scoreStyle === 'whatif_shift_tr'
            ? [130.81, 164.81, 110.0, 98.0]
            : scoreStyle === 'brain_mystery' ||
                scoreStyle === 'cup_mystery' ||
                scoreStyle === 'brain_tricks_mystery' ||
                scoreStyle === 'level_two_trap' ||
                scoreStyle === 'dark_psych_forehead'
              ? [110.0, 123.47, 130.81, 98.0]
              : scoreStyle === 'rule_horror'
                ? [73.42, 65.41, 69.3, 61.74]
                : [110.0, 98.0, 87.31, 82.41];
  const pluckScale =
    scoreStyle === 'long_school_lies'
      ? [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 659.25, 523.25]
      : scoreStyle === 'parchment_zen'
      ? [587.33, 659.25, 783.99, 880.0, 1046.5, 880.0, 783.99, 659.25]
      : scoreStyle === 'tipik_comedy' ||
          scoreStyle === 'tipik_cough_comedy' ||
          scoreStyle === 'tipik_icecream_comedy' ||
          scoreStyle === 'tipik_spider_comedy'
        ? [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 523.25, 392.0]
        : scoreStyle === 'documentary_comedy' ||
            scoreStyle === 'pet_comedy' ||
            scoreStyle === 'satire_comedy' ||
            scoreStyle === 'cinema_comedy'
          ? [523.25, 622.25, 587.33, 523.25, 493.88, 523.25, 659.25, 587.33]
        : scoreStyle === 'quiz_show'
          ? [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 880.0, 783.99]
          : scoreStyle === 'whatif_shift' || scoreStyle === 'whatif_shift_tr'
            ? [523.25, 659.25, 783.99, 523.25, 440.0, 523.25, 659.25, 493.88]
            : scoreStyle === 'brain_mystery' ||
                scoreStyle === 'cup_mystery' ||
                scoreStyle === 'brain_tricks_mystery' ||
                scoreStyle === 'level_two_trap' ||
                scoreStyle === 'dark_psych_forehead'
              ? [440, 523.25, 659.25, 523.25, 493.88, 587.33, 440, 392.0]
              : scoreStyle === 'rule_horror'
                ? [293.66, 349.23, 311.13, 293.66, 277.18, 293.66, 261.63, 220.0]
                : [440, 523.25, 587.33, 659.25, 523.25, 493.88, 392.0, 440];
  const beatDur =
    scoreStyle === 'long_school_lies'
      ? 0.34
      : scoreStyle === 'parchment_zen'
      ? 0.58
      : scoreStyle === 'tipik_comedy' ||
          scoreStyle === 'tipik_cough_comedy' ||
          scoreStyle === 'tipik_icecream_comedy' ||
          scoreStyle === 'tipik_spider_comedy'
        ? 0.28
        : scoreStyle === 'documentary_comedy'
          ? 0.38
        : scoreStyle === 'quiz_show'
          ? 0.31
          : scoreStyle === 'whatif_shift' || scoreStyle === 'whatif_shift_tr'
            ? 0.42
            : scoreStyle === 'level_two_trap' || scoreStyle === 'dark_psych_forehead'
              ? 0.3
              : scoreStyle === 'pet_comedy' || scoreStyle === 'cinema_comedy'
                ? 0.34
                : scoreStyle === 'satire_comedy'
                  ? 0.36
                  : scoreStyle === 'brain_mystery' || scoreStyle === 'cup_mystery' || scoreStyle === 'brain_tricks_mystery'
                    ? 0.34
                    : scoreStyle === 'rule_horror'
                      ? 0.72
                      : 0.5;

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sr;
    const bar = Math.floor(t / 2.8) % chordRoots.length;
    const root = chordRoots[bar];
    const isDark =
      scoreStyle === 'long_school_lies'
        ? (t > 292.0 && t < 448.0) || (t > 168.0 && t < 175.0)
        : scoreStyle === 'parchment_zen'
        ? false
        : scoreStyle === 'documentary_comedy'
          ? t > 13.4
          : scoreStyle === 'whatif_shift'
            ? t > 15.8
            : scoreStyle === 'whatif_shift_tr'
              ? t > 15.4
              : scoreStyle === 'level_two_trap'
                ? t > 12.7
                : scoreStyle === 'tipik_comedy'
                  ? t > 13.2
                  : scoreStyle === 'tipik_icecream_comedy'
                    ? t > 10.75
                    : scoreStyle === 'tipik_spider_comedy'
                      ? t > 16.75
                  : scoreStyle === 'tipik_cough_comedy' ||
                      scoreStyle === 'pet_comedy' ||
                      scoreStyle === 'satire_comedy' ||
                      scoreStyle === 'cinema_comedy' ||
                      scoreStyle === 'quiz_show'
                    ? false
                  : scoreStyle === 'brain_mystery' || scoreStyle === 'cup_mystery'
                    ? t > 16.8
                    : scoreStyle === 'dark_psych_forehead'
                      ? t > 8.6
                    : scoreStyle === 'brain_tricks_mystery'
                      ? t > 18.2
                      : scoreStyle === 'rule_horror'
                        ? t > 22.0
                        : t > 29.8;
    const isClimax =
      scoreStyle === 'long_school_lies'
        ? (t > 92.0 && t < 122.0) || (t > 296.0 && t < 444.0) || t > 505.0
        : scoreStyle === 'parchment_zen'
        ? t > 24.4 && t < 33.5
        : scoreStyle === 'documentary_comedy'
          ? t > 22.5
          : scoreStyle === 'whatif_shift'
            ? t > 26.8 && t < 40.5
            : scoreStyle === 'whatif_shift_tr'
              ? t > 26.4 && t < 38.5
              : scoreStyle === 'level_two_trap'
                ? (t > 2.8 && t < 9.9) || t > 13.7
                : scoreStyle === 'quiz_show'
                  ? t > 33.4
                  : scoreStyle === 'pet_comedy'
                    ? t > 41.0
                    : scoreStyle === 'satire_comedy'
                      ? t > 46.0
                      : scoreStyle === 'tipik_comedy'
                        ? t > 14.9
                        : scoreStyle === 'tipik_cough_comedy'
                          ? t > 8.85
                          : scoreStyle === 'tipik_icecream_comedy'
                            ? t > 15.85
                            : scoreStyle === 'tipik_spider_comedy'
                              ? (t > 4.98 && t < 9.5) || t > 19.46
                          : scoreStyle === 'cinema_comedy'
                          ? t > 35.5
                        : scoreStyle === 'brain_mystery' || scoreStyle === 'cup_mystery'
                          ? t > 17.0
                          : scoreStyle === 'dark_psych_forehead'
                            ? t > 14.8
                          : scoreStyle === 'brain_tricks_mystery'
                            ? t > 18.4
                            : scoreStyle === 'rule_horror'
                              ? t > 42.0
                              : t > 54.5;

    // Drop music cleanly before big reveals / punchlines / slaps
    let revealDuck = 1.0;
    if (scoreStyle === 'long_school_lies') {
      if (t > 11.0 && t < 17.5) revealDuck = 0.25; // Digital counter first reveal
      if (t > 169.0 && t < 175.5) revealDuck = 0.16; // Part 1 cliffhanger -> Part 2 transition
      if (t > 343.0 && t < 355.0) revealDuck = 0.15; // RED 06:00 -> Part 3 transition
      if (t > 426.0 && t < 448.0) revealDuck = 0.14; // 10-second silence before confession
      if (t > 513.0 && t < 524.0) revealDuck = 0.18; // Father early flight twist reveal
    } else if (scoreStyle === 'parchment_zen') {
      if (t > 24.0 && t < 25.0) revealDuck = 0.25;
      if (t > 37.0 && t < 39.5) revealDuck = 0.28;
    } else if (scoreStyle === 'tipik_comedy') {
      if (t > 12.45 && t < 14.85) revealDuck = 0.1; // Door slam & whisper beat
      if (t > 21.1 && t < 21.85) revealDuck = 0.25;
    } else if (scoreStyle === 'tipik_icecream_comedy') {
      if (t > 10.65 && t < 12.15) revealDuck = 0.12; // Dramatic silence & sarma reveal beat
      if (t > 15.65 && t < 16.45) revealDuck = 0.12; // Mom bursts into kitchen
      if (t > 20.55 && t < 21.45) revealDuck = 0.16; // "Sus!" punchline clarity
    } else if (scoreStyle === 'tipik_spider_comedy') {
      if (t > 4.65 && t < 5.45) revealDuck = 0.14; // Anne camdan atlarken yakalar
      if (t > 12.2 && t < 13.0) revealDuck = 0.14; // Baba "Annen bilir / SSK" esprisi
      if (t > 20.95 && t < 21.75) revealDuck = 0.14; // Anne "iki sıcak ekmek al!" finali
    } else if (scoreStyle === 'tipik_cough_comedy') {
      if (t > 8.65 && t < 9.25) revealDuck = 0.14; // Freeze pop #1 ("Sus! -> Kesin terliksiz gezdin!")
      if (t > 15.2 && t < 15.85) revealDuck = 0.14; // Freeze pop #2 ("İki saniye sonra...")
      if (t > 19.3 && t < 20.0) revealDuck = 0.24; // Final CTA beat
    } else if (scoreStyle === 'documentary_comedy') {
      if (t > 26.6 && t < 28.85) revealDuck = 0.08;
    } else if (scoreStyle === 'whatif_shift') {
      if (t > 15.55 && t < 16.5) revealDuck = 0.14; // Month two tonal snap
      if (t > 26.55 && t < 27.6) revealDuck = 0.22; // Birth rate zero drop
      if (t > 51.3 && t < 53.05) revealDuck = 0.14; // "Alone." -> "So tell me..." breath
      if (t > 58.9 && t < 59.95) revealDuck = 0.28; // End sting clarity
    } else if (scoreStyle === 'whatif_shift_tr') {
      if (t > 15.1 && t < 16.05) revealDuck = 0.14; // 2. Ay karanlık kırılma
      if (t > 26.05 && t < 27.0) revealDuck = 0.22; // Doğum oranı sıfıra çakılma
      if (t > 49.0 && t < 50.85) revealDuck = 0.14; // "Tek başına." -> "Peki söyle." nefesi
      if (t > 55.6 && t < 56.65) revealDuck = 0.28; // Final vurgusu netliği
    } else if (scoreStyle === 'dark_psych_forehead') {
      if (t > 8.3 && t < 9.2) revealDuck = 0.14; // Pause before "Here is why this breaks them"
      if (t > 18.05 && t < 18.7) revealDuck = 0.22; // Pause before "Inside three seconds"
      if (t > 24.2 && t < 24.8) revealDuck = 0.14; // "Try this once..." breath beat
    } else if (scoreStyle === 'level_two_trap') {
      if (t > 9.1 && t < 10.1) revealDuck = 0.2; // "And stop." beat
      if (t > 12.6 && t < 13.9) revealDuck = 0.16; // "Now tell me..." twist drop
      if (t > 21.8 && t < 22.95) revealDuck = 0.28; // Final sting
    } else if (scoreStyle === 'quiz_show') {
      if (t > 13.45 && t < 15.05) revealDuck = 0.25; // Titanic reveal
      if (t > 22.15 && t < 23.6) revealDuck = 0.25; // Matrix reveal
      if (t > 31.95 && t < 33.3) revealDuck = 0.25; // Squid Game reveal
      if (t > 40.6 && t < 42.15) revealDuck = 0.25; // Breaking Bad reveal
      if (t > 50.7 && t < 52.05) revealDuck = 0.2; // Inception reveal
    } else if (scoreStyle === 'pet_comedy') {
      if (t > 40.4 && t < 43.2) revealDuck = 0.14; // "$100.000 efendim"
      if (t > 52.0 && t < 56.1) revealDuck = 0.06; // "Ama o diğer üç papağan buna 'Hocam' diyor"
    } else if (scoreStyle === 'satire_comedy') {
      if (t > 45.2 && t < 47.4) revealDuck = 0.15; // "Pekâlâ o zaman..."
      if (t > 61.8 && t < 64.6) revealDuck = 0.04; // Final pause + "...taşşak muhabbeti yapıyoruz"
    } else if (scoreStyle === 'cinema_comedy') {
      if (t > 15.88 && t < 16.66) revealDuck = 0.12; // Slap #1 clean room
      if (t > 28.34 && t < 28.98) revealDuck = 0.12; // Slap #2 clean room
      if (t > 41.2 && t < 42.12) revealDuck = 0.08; // Slap #3 clean room
      if (t > 44.25 && t < 47.9) revealDuck = 0.18; // Final punchline clarity
    } else if (scoreStyle === 'brain_mystery') {
      if (t > 13.8 && t < 15.2) revealDuck = 0.28;
    } else if (scoreStyle === 'brain_tricks_mystery') {
      if (t > 13.85 && t < 15.1) revealDuck = 0.24; // "and stop." -> "Did you get five?"
      if (t > 17.55 && t < 18.68) revealDuck = 0.18; // "Now tell me..." twist beat
      if (t > 29.6 && t < 30.3) revealDuck = 0.22; // "Missed one?"
    } else if (scoreStyle === 'cup_mystery') {
      if (t > 12.1 && t < 13.6) revealDuck = 0.24; // "Tamam!"
      if (t > 22.7 && t < 23.6) revealDuck = 0.18; // Right before "Görmediysen hemen başa sarıp kontrol et!"
    } else if (scoreStyle === 'rule_horror') {
      if (t > 66.8 && t < 69.2) revealDuck = 0.12;
      if (t > 82.4 && t < 84.5) revealDuck = 0.08;
    } else {
      if (t > 29.6 && t < 30.3) revealDuck = 0.2;
      if (t > 69.5 && t < 70.0) revealDuck = 0.15;
    }

    // Speech ducking: during speech -> 0.52x, during pauses -> 1.15x
    const duck = (1.15 - 0.63 * speechEnv[i]) * revealDuck;

    // 1) Warm restrained bass
    const beatFrac = (t % beatDur) / beatDur;
    const bassEnv = Math.exp(-beatFrac * (isClimax ? 3.2 : 2.0));
    const bass = Math.sin(2 * Math.PI * root * t) * bassEnv * (scoreStyle === 'rule_horror' ? 0.62 : 0.55);

    // 2) Soft suspense pad
    const padFreq = isDark
      ? root * (scoreStyle === 'rule_horror' ? 2.118 : 2.378)
      : root * 2.0;
    const pad =
      (Math.sin(2 * Math.PI * root * 1.5 * t) * 0.25 +
        Math.sin(2 * Math.PI * padFreq * t) * 0.22) *
      (0.75 + 0.25 * Math.sin(t * 0.9));

    // 3) Plucked motif
    const step = Math.floor(t / beatDur);
    const pFreq = pluckScale[step % pluckScale.length] * (isDark ? 0.5 : 1.0);
    const pEnv = Math.exp(-beatFrac * (scoreStyle === 'rule_horror' ? 6.0 : 7.5));
    const pluck =
      Math.sin(2 * Math.PI * pFreq * t) *
      pEnv *
      (scoreStyle === 'rule_horror' ? (isClimax ? 0.28 : 0.18) : isClimax ? 0.42 : 0.28);

    // Master music fade in/out
    const fade = Math.min(1, t / 0.6) * Math.min(1, Math.max(0, (duration - t) / 0.45));
    const valL = (bass + pad * 0.8 + pluck * 0.85) * musicTargetAmp * duck * fade;
    const valR = (bass + pad * 1.1 + pluck * 1.15) * musicTargetAmp * duck * fade;
    mL[i] = valL;
    mR[i] = valR;
  }

  // SFX peak ceiling <= 0.65 * narration peak
  const sfxBaseAmp = Math.min(0.45, analysis.rmsPeak * 0.62);
  const rng = seededRand(90421);
  for (const cue of sfxCues) {
    synthSfxIntoBuffers(sL, sR, sr, cue, sfxBaseAmp, rng);
  }

  // Soft ceiling limiter on beds
  const limit = 0.85;
  for (let i = 0; i < totalSamples; i++) {
    if (Math.abs(sL[i]) > limit) sL[i] = Math.sign(sL[i]) * limit;
    if (Math.abs(sR[i]) > limit) sR[i] = Math.sign(sR[i]) * limit;
  }

  return { musicBuffer, sfxBuffer };
}

export function mixTracksToStereoPCM(
  narration: AudioBuffer,
  beds: RenderedBeds,
  duration: number,
  mix: MixSettings,
  sampleRate = 48000
): { left: Float32Array; right: Float32Array; sampleRate: number; totalSamples: number } {
  const totalSamples = Math.max(1, Math.ceil(duration * sampleRate));
  const outL = new Float32Array(totalSamples);
  const outR = new Float32Array(totalSamples);

  const resampleInto = (src: AudioBuffer, gain: number) => {
    if (gain <= 0) return;
    const srcSr = src.sampleRate;
    const srcLen = src.length;
    const ch0 = src.getChannelData(0);
    const ch1 = src.numberOfChannels > 1 ? src.getChannelData(1) : ch0;

    if (srcSr === sampleRate) {
      const n = Math.min(totalSamples, srcLen);
      for (let i = 0; i < n; i++) {
        outL[i] += ch0[i] * gain;
        outR[i] += ch1[i] * gain;
      }
      return;
    }

    const ratio = srcSr / sampleRate;
    for (let i = 0; i < totalSamples; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      if (idx >= srcLen) break;
      const frac = pos - idx;
      const idx2 = Math.min(srcLen - 1, idx + 1);
      outL[i] += (ch0[idx] * (1 - frac) + ch0[idx2] * frac) * gain;
      outR[i] += (ch1[idx] * (1 - frac) + ch1[idx2] * frac) * gain;
    }
  };

  if (!mix.muted) {
    resampleInto(narration, 1.0);
    if (mix.musicEnabled) resampleInto(beds.musicBuffer, mix.musicVolume);
    if (mix.sfxEnabled) resampleInto(beds.sfxBuffer, mix.sfxVolume);
  }

  // Headroom protection: keep peaks safely below -1 dBFS (0.891)
  let peak = 0;
  for (let i = 0; i < totalSamples; i++) {
    const al = Math.abs(outL[i]);
    const ar = Math.abs(outR[i]);
    if (al > peak) peak = al;
    if (ar > peak) peak = ar;
  }
  if (peak > 0.89) {
    const scale = 0.89 / peak;
    for (let i = 0; i < totalSamples; i++) {
      outL[i] *= scale;
      outR[i] *= scale;
    }
  }

  return { left: outL, right: outR, sampleRate, totalSamples };
}
