import 'dotenv/config';
import express from 'express';
import { spawn, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import type { ChildProcessWithoutNullStreams } from 'node:child_process';
import { GoogleGenAI, Type } from '@google/genai';

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

function detectFfmpeg(): { available: boolean; version: string } {
  try {
    const out = execSync('ffmpeg -version', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    const firstLine = out.split('\n')[0]?.trim() || 'ffmpeg';
    return { available: true, version: firstLine };
  } catch {
    return { available: false, version: '' };
  }
}

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ExportJob {
  id: string;
  dir: string;
  fps: number;
  width: number;
  height: number;
  totalFrames: number;
  framesWritten: number;
  filename: string;
  proc: ChildProcessWithoutNullStreams;
  stderrTail: string[];
  procExitPromise: Promise<number>;
  videoReady: boolean;
  audioReady: boolean;
  finalPath: string;
  aborted: boolean;
  createdAt: number;
}

const activeJobs = new Map<string, ExportJob>();

function cleanupJobDir(job: ExportJob) {
  try {
    if (fs.existsSync(job.dir)) {
      fs.rmSync(job.dir, { recursive: true, force: true });
    }
  } catch {
    // ignore cleanup error
  }
}

// Periodic stale job reaper (30 mins)
setInterval(() => {
  const now = Date.now();
  for (const [id, job] of activeJobs.entries()) {
    if (now - job.createdAt > 30 * 60 * 1000) {
      try {
        job.proc.kill('SIGKILL');
      } catch {
        // ignore
      }
      cleanupJobDir(job);
      activeJobs.delete(id);
    }
  }
}, 60_000).unref();

async function writeBufferToStream(stream: NodeJS.WritableStream, buf: Buffer): Promise<void> {
  if (!stream.write(buf)) {
    await new Promise<void>((resolve, reject) => {
      const onDrain = () => {
        cleanup();
        resolve();
      };
      const onError = (err: Error) => {
        cleanup();
        reject(err);
      };
      const cleanup = () => {
        stream.off('drain', onDrain);
        stream.off('error', onError);
      };
      stream.once('drain', onDrain);
      stream.once('error', onError);
    });
  }
}

async function startServer() {
  const app = express();
  const ffmpegInfo = detectFfmpeg();

  app.use('/api/script', express.json({ limit: '4mb' }));
  app.use('/api/scene', express.json({ limit: '4mb' }));
  app.use('/api/export/start', express.json({ limit: '1mb' }));
  app.use('/api/export/:jobId/finish', express.json({ limit: '1mb' }));
  app.use('/api/export/:jobId/cancel', express.json({ limit: '1mb' }));

  app.get('/api/capabilities', (_req, res) => {
    const hasGeminiKey = Boolean(
      process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY'
    );
    res.json({
      ffmpegAvailable: ffmpegInfo.available,
      ffmpegVersion: ffmpegInfo.version,
      geminiConfigured: hasGeminiKey,
    });
  });

  // =========================================================================
  // GEMINI SCRIPT & STORYBOARD GENERATOR (Full ~9-min multi-act production)
  // =========================================================================
  app.post('/api/script/generate', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY tanımlı değil. Lütfen AI Studio Settings > Secrets panelinden Gemini API anahtarını ekleyin.',
      });
      return;
    }

    const { concept, targetDurationSec = 540, language = 'tr', characters = [] } = req.body as {
      concept?: string;
      targetDurationSec?: number;
      language?: string;
      characters?: string[];
    };

    if (!concept || !concept.trim()) {
      res.status(400).json({ error: 'Lütfen hikaye konseptini girin.' });
      return;
    }

    const sceneCount = Math.max(12, Math.min(42, Math.round(targetDurationSec / 18)));
    const charHint =
      characters.length > 0
        ? `Available cast names: ${characters.join(', ')}. You may introduce additional supporting names if helpful.`
        : 'Create 3-5 memorable main and supporting character names.';

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Create a complete, tightly paced ${Math.round(
          targetDurationSec / 60
        )}-minute (${targetDurationSec}s total) 16:9 animated YouTube episode divided into exactly ${sceneCount} dynamic scenes.
Story concept: ${concept.trim()}
Language for titles, narration, and dialogue: ${language === 'tr' ? 'Turkish' : 'English'}
${charHint}

Make sure every scene feels alive like an animated film (IfCatch / animated storytelling style) with varied locations/camera angles, entrances/exits, physical actions, clear speaker turns, sound effects, and smooth pacing across 3 acts totaling ~${targetDurationSec} seconds.`,
        config: {
          systemInstruction:
            'You are an Emmy-caliber 2D animation showrunner and storyboard director. Output strictly valid JSON matching the schema. Distribute scene durations realistically so their sum equals the target total duration (~540s). Alternate locations and camera framings frequently so no two consecutive scenes look visually static.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              episodeTitle: { type: Type.STRING },
              logline: { type: Type.STRING },
              castList: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    roleSummary: { type: Type.STRING },
                  },
                },
              },
              scenes: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    sceneNumber: { type: Type.INTEGER },
                    title: { type: Type.STRING },
                    durationSec: { type: Type.NUMBER },
                    locationKey: {
                      type: Type.STRING,
                      description:
                        'One of: classroom_front, classroom_door_reverse, classroom_desk_pov, classroom_blackout_sparks, highway_300km, hallway_corridor, hallway_intercom_upshot, hallway_night_bench, cafeteria_line, cafeteria_tables, principal_desk_ots, cctv_console, airport_dawn',
                    },
                    cameraFraming: {
                      type: Type.STRING,
                      description:
                        'One of: wide_establish, medium_two_shot, closeup_speaker, dramatic_push, tracking_pan, low_angle',
                    },
                    transitionType: {
                      type: Type.STRING,
                      description: 'One of: cut, crossfade, dip_black, slide_left, wipe',
                    },
                    narration: { type: Type.STRING },
                    dialogue: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          speaker: { type: Type.STRING },
                          line: { type: Type.STRING },
                          emotion: {
                            type: Type.STRING,
                            description: 'neutral | happy | angry | sad | shocked | thinking | scheming',
                          },
                          action: {
                            type: Type.STRING,
                            description:
                              'idle | walk | run | sit | gesture_point | gesture_wave | shove | shield | head_hold | clap | whisper | reach_shoulder | hands_cheeks',
                          },
                        },
                      },
                    },
                    sfxLabel: { type: Type.STRING },
                    sfxKind: {
                      type: Type.STRING,
                      description:
                        'One of: whoosh, magic_pop, door_creak, footstep, sting_low, chime, siren, clock_tick, thud, paper, zap',
                    },
                  },
                },
              },
            },
          },
        },
      });

      const raw = (response.text ?? '{}').trim();
      const parsed = JSON.parse(raw);
      res.json(parsed);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Senaryo üretilirken hata oluştu.';
      res.status(500).json({ error: msg });
    }
  });

  // Regenerate a single scene without rebuilding the rest of the 9-minute timeline
  app.post('/api/scene/regenerate', async (req, res) => {
    const ai = getAiClient();
    if (!ai) {
      res.status(503).json({
        error:
          'GEMINI_API_KEY tanımlı değil. Lütfen AI Studio Settings > Secrets panelinden Gemini API anahtarını ekleyin.',
      });
      return;
    }

    const { episodeTitle, sceneNumber, currentSummary, instruction, language = 'tr', characters = [] } =
      req.body as {
        episodeTitle?: string;
        sceneNumber?: number;
        currentSummary?: string;
        instruction?: string;
        language?: string;
        characters?: string[];
      };

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: `Rewrite and punch up Scene #${sceneNumber ?? 1} for episode "${
          episodeTitle ?? 'Animated Story'
        }".
Current scene: ${currentSummary ?? ''}
Director note: ${instruction ?? 'Make the acting, conflict, dialogue, and camera work much more dynamic.'}
Cast: ${characters.join(', ') || 'Main Cast'}
Language: ${language === 'tr' ? 'Turkish' : 'English'}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              durationSec: { type: Type.NUMBER },
              locationKey: { type: Type.STRING },
              cameraFraming: { type: Type.STRING },
              transitionType: { type: Type.STRING },
              narration: { type: Type.STRING },
              dialogue: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    speaker: { type: Type.STRING },
                    line: { type: Type.STRING },
                    emotion: { type: Type.STRING },
                    action: { type: Type.STRING },
                  },
                },
              },
              sfxLabel: { type: Type.STRING },
              sfxKind: { type: Type.STRING },
            },
          },
        },
      });
      const raw = (response.text ?? '{}').trim();
      res.json(JSON.parse(raw));
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Sahne yenilenemedi.';
      res.status(500).json({ error: msg });
    }
  });

  // =========================================================================
  // SERVER-SIDE FFMPEG LONG-FORM MP4 EXPORT PIPELINE
  // =========================================================================
  app.post('/api/export/start', (req, res) => {
    if (!ffmpegInfo.available) {
      res.status(500).json({ error: 'FFmpeg sunucuda bulunamadı.' });
      return;
    }

    const { width = 1920, height = 1080, fps = 24, totalFrames = 1, filename = 'episode-1080p.mp4' } =
      req.body as {
        width?: number;
        height?: number;
        fps?: number;
        totalFrames?: number;
        filename?: string;
      };

    const safeFps = fps === 30 ? 30 : 24;
    const jobId = crypto.randomUUID();
    const dir = path.join(os.tmpdir(), `anim-studio-${jobId}`);
    fs.mkdirSync(dir, { recursive: true });
    const videoOnlyPath = path.join(dir, 'video_only.mp4');
    const finalPath = path.join(dir, 'final_out.mp4');

    const proc = spawn('ffmpeg', [
      '-y',
      '-f',
      'image2pipe',
      '-vcodec',
      'mjpeg',
      '-framerate',
      String(safeFps),
      '-i',
      'pipe:0',
      '-vf',
      `scale=${width}:${height}:flags=lanczos`,
      '-c:v',
      'libx264',
      '-preset',
      'fast',
      '-crf',
      '18',
      '-pix_fmt',
      'yuv420p',
      '-r',
      String(safeFps),
      '-g',
      String(safeFps * 2),
      videoOnlyPath,
    ]);

    const stderrTail: string[] = [];
    proc.stderr.on('data', (chunk: Buffer) => {
      const line = chunk.toString('utf8').trim();
      if (line) {
        stderrTail.push(line);
        if (stderrTail.length > 25) stderrTail.shift();
      }
    });

    const procExitPromise = new Promise<number>((resolve) => {
      proc.on('close', (code) => resolve(code ?? -1));
      proc.on('error', () => resolve(-1));
    });

    const job: ExportJob = {
      id: jobId,
      dir,
      fps: safeFps,
      width,
      height,
      totalFrames,
      framesWritten: 0,
      filename: filename.replace(/[^a-zA-Z0-9._-]/g, '_'),
      proc,
      stderrTail,
      procExitPromise,
      videoReady: false,
      audioReady: false,
      finalPath,
      aborted: false,
      createdAt: Date.now(),
    };

    activeJobs.set(jobId, job);
    res.json({ jobId });
  });

  app.post(
    '/api/export/:jobId/frames',
    express.raw({ type: 'application/octet-stream', limit: '180mb' }),
    async (req, res) => {
      const job = activeJobs.get(req.params.jobId);
      if (!job || job.aborted) {
        res.status(404).json({ error: 'Dışa aktarma oturumu bulunamadı veya iptal edildi.' });
        return;
      }

      const payload = req.body as Buffer;
      if (!Buffer.isBuffer(payload) || payload.length < 4) {
        res.status(400).json({ error: 'Geçersiz kare paketi.' });
        return;
      }

      try {
        let offset = 0;
        let countInBatch = 0;
        while (offset + 4 <= payload.length) {
          const len = payload.readUInt32BE(offset);
          offset += 4;
          if (len <= 0 || offset + len > payload.length) {
            throw new Error('Kare uzunluk başlığı bozuk.');
          }
          const frameSlice = payload.subarray(offset, offset + len);
          offset += len;
          await writeBufferToStream(job.proc.stdin, frameSlice);
          job.framesWritten += 1;
          countInBatch += 1;
        }
        res.json({ framesWritten: job.framesWritten, batchCount: countInBatch });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Kare yazma hatası.';
        res.status(500).json({ error: msg, ffmpegLog: job.stderrTail.slice(-5).join(' | ') });
      }
    }
  );

  app.post(
    '/api/export/:jobId/audio',
    express.raw({ type: 'application/octet-stream', limit: '250mb' }),
    async (req, res) => {
      const job = activeJobs.get(req.params.jobId);
      if (!job || job.aborted) {
        res.status(404).json({ error: 'Dışa aktarma oturumu bulunamadı.' });
        return;
      }
      const audioBuf = req.body as Buffer;
      const append = req.query.append === '1';
      const audioPath = path.join(job.dir, 'audio.wav');
      try {
        if (append && fs.existsSync(audioPath)) {
          fs.appendFileSync(audioPath, audioBuf);
        } else {
          fs.writeFileSync(audioPath, audioBuf);
        }
        job.audioReady = true;
        res.json({ ok: true, bytes: fs.statSync(audioPath).size });
      } catch (err) {
        res.status(500).json({ error: err instanceof Error ? err.message : 'Ses dosyası yazılamadı.' });
      }
    }
  );

  app.post('/api/export/:jobId/finish', async (req, res) => {
    const job = activeJobs.get(req.params.jobId);
    if (!job || job.aborted) {
      res.status(404).json({ error: 'Dışa aktarma oturumu bulunamadı.' });
      return;
    }

    try {
      if (!job.proc.stdin.destroyed && !job.proc.stdin.writableEnded) {
        job.proc.stdin.end();
      }
      const videoCode = await job.procExitPromise;
      const videoOnlyPath = path.join(job.dir, 'video_only.mp4');
      if (videoCode !== 0 || !fs.existsSync(videoOnlyPath)) {
        throw new Error(`FFmpeg video kodlaması başarısız (kod ${videoCode}): ${job.stderrTail.slice(-4).join(' ')}`);
      }
      job.videoReady = true;

      const audioPath = path.join(job.dir, 'audio.wav');
      if (fs.existsSync(audioPath)) {
        const muxCode = await new Promise<number>((resolve) => {
          const mux = spawn('ffmpeg', [
            '-y',
            '-i',
            videoOnlyPath,
            '-i',
            audioPath,
            '-c:v',
            'copy',
            '-c:a',
            'aac',
            '-b:a',
            '192k',
            '-ar',
            '48000',
            '-movflags',
            '+faststart',
            '-shortest',
            job.finalPath,
          ]);
          const muxErr: string[] = [];
          mux.stderr.on('data', (d: Buffer) => muxErr.push(d.toString('utf8')));
          mux.on('close', (c) => {
            if (c !== 0) {
              job.stderrTail.push(...muxErr.slice(-8));
            }
            resolve(c ?? -1);
          });
          mux.on('error', () => resolve(-1));
        });
        if (muxCode !== 0 || !fs.existsSync(job.finalPath)) {
          throw new Error(`Ses ve video birleştirilemedi (kod ${muxCode}).`);
        }
      } else {
        fs.copyFileSync(videoOnlyPath, job.finalPath);
      }

      const stat = fs.statSync(job.finalPath);
      res.json({ ready: true, sizeBytes: stat.size, framesWritten: job.framesWritten });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'MP4 birleştirme başarısız.' });
    }
  });

  app.get('/api/export/:jobId/download', (req, res) => {
    const job = activeJobs.get(req.params.jobId);
    if (!job || !fs.existsSync(job.finalPath)) {
      res.status(404).json({ error: 'Hazır MP4 dosyası bulunamadı.' });
      return;
    }

    res.setHeader('Content-Type', 'video/mp4');
    res.setHeader('Content-Disposition', `attachment; filename="${job.filename}"`);
    const stream = fs.createReadStream(job.finalPath);
    stream.pipe(res);
    res.on('finish', () => {
      setTimeout(() => {
        cleanupJobDir(job);
        activeJobs.delete(job.id);
      }, 15_000);
    });
  });

  app.post('/api/export/:jobId/cancel', (req, res) => {
    const job = activeJobs.get(req.params.jobId);
    if (job) {
      job.aborted = true;
      try {
        job.proc.kill('SIGKILL');
      } catch {
        // ignore
      }
      cleanupJobDir(job);
      activeJobs.delete(job.id);
    }
    res.json({ cancelled: true });
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Animation Studio server running at http://localhost:${PORT} (FFmpeg: ${ffmpegInfo.available ? 'ready' : 'missing'})`);
  });
}

void startServer();
