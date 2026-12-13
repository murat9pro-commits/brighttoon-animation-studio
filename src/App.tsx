import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Clapperboard,
  Download,
  FileCode2,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ProductionStudio } from './studio/production/ProductionStudio';
import {
  analyzeAudioBuffer,
  realignPhrasesToAudio,
  renderProceduralBeds,
  type RenderedBeds,
} from './studio/audioEngine';
import { renderBrainLieFrame } from './studio/brainRenderer';
import { renderForeheadTrickFrame } from './studio/foreheadTrickRenderer';
import {
  FOREHEAD_TRICK_AUDIO_DURATION,
  FOREHEAD_TRICK_AUDIO_URL,
  FOREHEAD_TRICK_CLOSING_HOLD,
  FOREHEAD_TRICK_PHRASES,
  buildForeheadTrickSfxCues,
} from './studio/foreheadTrickTimelineData';
import {
  BRAIN_AUDIO_DURATION,
  BRAIN_AUDIO_URL,
  BRAIN_CLOSING_HOLD,
  BRAIN_PHRASES,
  buildBrainSfxCues,
} from './studio/brainTimelineData';
import { renderBrainTricksFrame } from './studio/brainTricksRenderer';
import {
  BRAIN_TRICKS_AUDIO_DURATION,
  BRAIN_TRICKS_AUDIO_URL,
  BRAIN_TRICKS_CLOSING_HOLD,
  BRAIN_TRICKS_PHRASES,
  buildBrainTricksSfxCues,
} from './studio/brainTricksTimelineData';
import { renderLastPeriodFrame } from './studio/lastPeriodRenderer';
import {
  LAST_PERIOD_AUDIO_DURATION,
  LAST_PERIOD_AUDIO_URL,
  LAST_PERIOD_CLOSING_HOLD,
  LAST_PERIOD_PHRASES,
  buildLastPeriodSfxCues,
} from './studio/lastPeriodTimelineData';
import {
  LAST_PERIOD_TR_AUDIO_DURATION,
  LAST_PERIOD_TR_AUDIO_URL,
  LAST_PERIOD_TR_CLOSING_HOLD,
  LAST_PERIOD_TR_PHRASES,
  buildLastPeriodTrSfxCues,
} from './studio/lastPeriodTrTimelineData';
import { renderLevelTwoFrame } from './studio/levelTwoRenderer';
import {
  LEVEL_TWO_AUDIO_DURATION,
  LEVEL_TWO_AUDIO_URL,
  LEVEL_TWO_CLOSING_HOLD,
  LEVEL_TWO_PHRASES,
  buildLevelTwoSfxCues,
} from './studio/levelTwoTimelineData';
import { REF_H, REF_W, renderFrame } from './studio/canvasRenderer';
import { renderElevatorRuleFrame } from './studio/elevatorRenderer';
import {
  ELEVATOR_AUDIO_DURATION,
  ELEVATOR_AUDIO_URL,
  ELEVATOR_CLOSING_HOLD,
  ELEVATOR_PHRASES,
  buildElevatorSfxCues,
} from './studio/elevatorTimelineData';
import { buildStandaloneHtml } from './studio/htmlExporter';
import { renderKidProtocolFrame } from './studio/kidRenderer';
import {
  KID_AUDIO_DURATION,
  KID_AUDIO_URL,
  KID_CLOSING_HOLD,
  KID_PHRASES,
  buildKidSfxCues,
} from './studio/kidTimelineData';
import { renderKintsugiFrame } from './studio/kintsugiRenderer';
import {
  KINTSUGI_AUDIO_DURATION,
  KINTSUGI_AUDIO_URL,
  KINTSUGI_CLOSING_HOLD,
  KINTSUGI_PHRASES,
  buildKintsugiSfxCues,
} from './studio/kintsugiTimelineData';
import { renderEmptyBoatFrame } from './studio/emptyBoatRenderer';
import {
  EMPTY_BOAT_AUDIO_DURATION,
  EMPTY_BOAT_AUDIO_URL,
  EMPTY_BOAT_CLOSING_HOLD,
  EMPTY_BOAT_PHRASES,
  EMPTY_BOAT_TR_AUDIO_DURATION,
  EMPTY_BOAT_TR_AUDIO_URL,
  EMPTY_BOAT_TR_CLOSING_HOLD,
  EMPTY_BOAT_TR_PHRASES,
  buildEmptyBoatSfxCues,
} from './studio/emptyBoatTimelineData';
import { renderTwoMonksFrame } from './studio/twoMonksRenderer';
import {
  TWO_MONKS_EN_AUDIO_DURATION,
  TWO_MONKS_EN_AUDIO_URL,
  TWO_MONKS_EN_CLOSING_HOLD,
  TWO_MONKS_EN_PHRASES,
  TWO_MONKS_TR_AUDIO_DURATION,
  TWO_MONKS_TR_AUDIO_URL,
  TWO_MONKS_TR_CLOSING_HOLD,
  TWO_MONKS_TR_PHRASES,
  buildTwoMonksSfxCues,
} from './studio/twoMonksTimelineData';
import { preloadTipikCastAssets } from './studio/tipikCastAssets';
import { renderTipikCoughFrame } from './studio/tipikCoughRenderer';
import {
  TIPIK_COUGH_TR_AUDIO_DURATION,
  TIPIK_COUGH_TR_AUDIO_URL,
  TIPIK_COUGH_TR_CLOSING_HOLD,
  TIPIK_COUGH_TR_PHRASES,
  buildTipikCoughTrSfxCues,
} from './studio/tipikCoughTimelineData';
import { renderTipikGuestFrame } from './studio/tipikGuestRenderer';
import {
  getTipikCharacterStyle,
  setTipikCharacterStyle,
  type TipikCharacterStyle,
} from './studio/tipikSlimCharRenderer';
import {
  TIPIK_GUEST_TR_AUDIO_DURATION,
  TIPIK_GUEST_TR_AUDIO_URL,
  TIPIK_GUEST_TR_CLOSING_HOLD,
  TIPIK_GUEST_TR_PHRASES,
  buildTipikGuestTrSfxCues,
} from './studio/tipikGuestTimelineData';
import { renderTipikIceCreamFrame } from './studio/tipikIceCreamRenderer';
import {
  TIPIK_ICECREAM_TR_AUDIO_DURATION,
  TIPIK_ICECREAM_TR_AUDIO_URL,
  TIPIK_ICECREAM_TR_CLOSING_HOLD,
  TIPIK_ICECREAM_TR_PHRASES,
  buildTipikIceCreamTrSfxCues,
} from './studio/tipikIceCreamTimelineData';
import {
  renderTipikSpiderCoverDataUrl,
  renderTipikSpiderFrame,
} from './studio/tipikSpiderRenderer';
import {
  TIPIK_SPIDER_TR_AUDIO_DURATION,
  TIPIK_SPIDER_TR_AUDIO_URL,
  TIPIK_SPIDER_TR_CLOSING_HOLD,
  TIPIK_SPIDER_TR_PHRASES,
  buildTipikSpiderTrSfxCues,
} from './studio/tipikSpiderTimelineData';
import {
  LONG_H,
  LONG_W,
  renderBrightLongYalanCoverDataUrl,
  renderBrightLongYalanFrame,
} from './studio/brightLongYalanRenderer';
import {
  BRIGHT_LONG_YALAN_PHRASES,
  LONG_YALAN_AUDIO_DURATION,
  LONG_YALAN_AUDIO_URLS,
  LONG_YALAN_CHAPTER_GAP,
  LONG_YALAN_CLOSING_HOLD,
  buildBrightLongYalanSfxCues,
} from './studio/brightLongYalanData';
import {
  renderBrightTelefonSabahFrame,
} from './studio/brightTelefonSabahRenderer';
import {
  BRIGHT_TELEFON_SABAH_AUDIO_DURATION,
  BRIGHT_TELEFON_SABAH_AUDIO_URL,
  BRIGHT_TELEFON_SABAH_CLOSING_HOLD,
  BRIGHT_TELEFON_SABAH_PHRASES,
  buildBrightTelefonSabahSfxCues,
} from './studio/brightTelefonSabahData';
import {
  renderBrightAnahtarKayipFrame,
} from './studio/brightAnahtarKayipRenderer';
import {
  BRIGHT_ANAHTAR_KAYIP_AUDIO_DURATION,
  BRIGHT_ANAHTAR_KAYIP_AUDIO_URL,
  BRIGHT_ANAHTAR_KAYIP_CLOSING_HOLD,
  BRIGHT_ANAHTAR_KAYIP_PHRASES,
  buildBrightAnahtarKayipSfxCues,
} from './studio/brightAnahtarKayipData';
import {
  renderBrightSinifSifirYuzFrame,
} from './studio/brightSinifSifirYuzRenderer';
import {
  BRIGHT_SINIF_SIFIR_YUZ_AUDIO_DURATION,
  BRIGHT_SINIF_SIFIR_YUZ_AUDIO_URL,
  BRIGHT_SINIF_SIFIR_YUZ_CLOSING_HOLD,
  BRIGHT_SINIF_SIFIR_YUZ_PHRASES,
  buildBrightSinifSifirYuzSfxCues,
} from './studio/brightSinifSifirYuzData';
import {
  renderBrightAnneEsyaFrame,
} from './studio/brightAnneEsyaRenderer';
import {
  BRIGHT_ANNE_ESYA_AUDIO_DURATION,
  BRIGHT_ANNE_ESYA_AUDIO_URL,
  BRIGHT_ANNE_ESYA_CLOSING_HOLD,
  BRIGHT_ANNE_ESYA_PHRASES,
  buildBrightAnneEsyaSfxCues,
} from './studio/brightAnneEsyaData';
import {
  renderBrightToonPreviewCoverDataUrl,
  renderBrightToonPreviewFrame,
} from './studio/brightToonPreviewRenderer';
import {
  BRIGHT_TOON_PREVIEW_AUDIO_DURATION,
  BRIGHT_TOON_PREVIEW_AUDIO_URL,
  BRIGHT_TOON_PREVIEW_CLOSING_HOLD,
  BRIGHT_TOON_PREVIEW_PHRASES,
  buildBrightToonPreviewSfxCues,
} from './studio/brightToonPreviewData';
import { exportVideoMP4, triggerBlobDownload } from './studio/mp4Exporter';
import { renderCupTrickFrame } from './studio/cupRenderer';
import {
  CUP_AUDIO_DURATION,
  CUP_AUDIO_URL,
  CUP_CLOSING_HOLD,
  CUP_PHRASES,
  buildCupSfxCues,
} from './studio/cupTimelineData';
import { renderCinemaSlapFrame } from './studio/cinemaRenderer';
import {
  CINEMA_AUDIO_DURATION,
  CINEMA_AUDIO_URL,
  CINEMA_CLOSING_HOLD,
  CINEMA_PHRASES,
  buildCinemaSfxCues,
} from './studio/cinemaTimelineData';
import { preloadMovieQuizAssets, renderMovieQuizFrame } from './studio/movieQuizRenderer';
import {
  MOVIE_QUIZ_AUDIO_DURATION,
  MOVIE_QUIZ_AUDIO_URL,
  MOVIE_QUIZ_CLOSING_HOLD,
  MOVIE_QUIZ_PHRASES,
  buildMovieQuizSfxCues,
} from './studio/movieQuizTimelineData';
import { renderJobInterviewFrame } from './studio/interviewRenderer';
import {
  INTERVIEW_AUDIO_DURATION,
  INTERVIEW_AUDIO_URL,
  INTERVIEW_CLOSING_HOLD,
  INTERVIEW_PHRASES,
  buildInterviewSfxCues,
} from './studio/interviewTimelineData';
import { renderParrotBossFrame } from './studio/parrotRenderer';
import {
  PARROT_AUDIO_DURATION,
  PARROT_AUDIO_URL,
  PARROT_CLOSING_HOLD,
  PARROT_PHRASES,
  buildParrotSfxCues,
} from './studio/parrotTimelineData';
import {
  CLOSING_HOLD_SEC,
  DEFAULT_AUDIO_DURATION,
  DEFAULT_AUDIO_URL,
  INITIAL_PHRASES,
  VIDEO_FPS,
  buildSfxCues,
} from './studio/timelineData';
import type {
  AudioAnalysisResult,
  ExportProgress,
  MixSettings,
  PhraseCue,
  ProjectId,
} from './studio/types';
import thumbCleanUrl from './assets/images/milyarder_ikiz_thumbnail_1796742527456.jpg';
import thumbTitledUrl from './assets/images/milyarder_ikiz_thumbnail_yazili_1796743001930.jpg';
import kidThumbTitledUrl from './assets/images/misafir_cocugu_kapak_yazili_1796744197813.jpg';
import brainThumbTitledUrl from './assets/images/beynin_yalan_kapak_yazili_1796746465028.jpg';
import parrotThumbTitledUrl from './assets/images/hocam_papagani_kapak_1796753312997.jpg';
import interviewThumbTitledUrl from './assets/images/kamu_mulakat_kapak_1796754135634.jpg';
import cupThumbTitledUrl from './assets/images/altin_bardak_kapak_1796889465104.jpg';
import cinemaThumbTitledUrl from './assets/images/sinema_saplak_kapak_1796890642088.jpg';
import movieQuizThumbTitledUrl from './assets/images/movie_quiz_kapak_1796914590409.jpg';
import brainTricksThumbTitledUrl from './assets/images/brainsnap_reddot_kapak_1796917791482.jpg';
import lastPeriodThumbTitledUrl from './assets/images/last_period_whatif_kapak_1796921550854.jpg';
import lastPeriodTrThumbTitledUrl from './assets/images/son_adet_kapak_1796923726601.jpg';
import levelTwoThumbTitledUrl from './assets/images/brainsnap_level2_kapak_1796926141370.jpg';
import kintsugiThumbTitledUrl from './assets/images/kintsugi_parchment_kapak_1796993562795.jpg';
import emptyBoatThumbTitledUrl from './assets/images/empty_boat_parchment_kapak_1796994248823.jpg';
import emptyBoatTrThumbTitledUrl from './assets/images/empty_boat_tr_parchment_kapak_1796995036768.jpg';
import twoMonksTrThumbTitledUrl from './assets/images/two_monks_tr_parchment_kapak_1796996112885.jpg';
import twoMonksEnThumbTitledUrl from './assets/images/two_monks_en_parchment_kapak_1796997715543.jpg';
import tipikGuestThumbTitledUrl from './assets/images/tipik_misafir_anne_kapak_1797000156478.jpg';
import tipikCoughThumbTitledUrl from './assets/images/tipik_oksurunce_anne_kapak_1797005020517.jpg';
import foreheadTrickThumbTitledUrl from './assets/images/brainsnap_forehead_trick_kapak_1797007690575.jpg';
import tipikIceCreamThumbTitledUrl from './assets/images/tipik_dondurma_kapak_1797062711197.jpg';
import anneEsyaThumbTitledUrl from './assets/images/anne_esya_kapak_1797145378836.jpg';
import sinifSifirYuzThumbTitledUrl from './assets/images/sinif_sifir_yuz_kapak_1797149375274.jpg';
import anahtarKayipThumbTitledUrl from './assets/images/anahtar_kayip_mars_kapak_1797151872288.jpg';
import telefonSabahThumbTitledUrl from './assets/images/telefon_sabah_kapak_v2_1797154042970.jpg';
import yalanGercekOlduThumbUrl from './assets/images/yalan_gercek_oldu_kapak_1797162948241.jpg';

declare global {
  interface Window {
    DURATION: number;
    renderAt: (t: number) => void;
  }
}

function formatTime(sec: number): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  return `${String(mins).padStart(2, '0')}:${rem < 10 ? '0' : ''}${rem.toFixed(1)}`;
}

export default function App() {
  const [studioMode, setStudioMode] = useState<'production' | 'legacy'>('production');

  if (studioMode === 'production') {
    return <ProductionStudio onSwitchToLegacy={() => setStudioMode('legacy')} />;
  }

  return <LegacyShortsAndPresetsApp onSwitchToProduction={() => setStudioMode('production')} />;
}

function LegacyShortsAndPresetsApp({
  onSwitchToProduction,
}: {
  onSwitchToProduction: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [projectId, setProjectId] = useState<ProjectId>('long_yalan_gercek_tr');
  const isHorizontal = projectId === 'long_yalan_gercek_tr';
  const stageW = isHorizontal ? LONG_W : REF_W;
  const stageH = isHorizontal ? LONG_H : REF_H;
  const draftW = isHorizontal ? 1280 : 720;
  const draftH = isHorizontal ? 720 : 1280;

  const [tipikCharStyle, setTipikCharStyle] = useState<TipikCharacterStyle>(() =>
    getTipikCharacterStyle()
  );
  const [phrases, setPhrases] = useState<PhraseCue[]>(BRIGHT_LONG_YALAN_PHRASES);
  const [duration, setDuration] = useState<number>(
    LONG_YALAN_AUDIO_DURATION + LONG_YALAN_CLOSING_HOLD
  );
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);

  const [audioStatus, setAudioStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [audioName, setAudioName] = useState<string>(
    'mert_yalan_oldu + bolum2 + bolum3 (3 Bölüm Birleşik)'
  );
  const [audioError, setAudioError] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AudioAnalysisResult | null>(null);

  const [mix, setMix] = useState<MixSettings>({
    muted: false,
    musicEnabled: true,
    sfxEnabled: true,
    musicVolume: 1.0,
    sfxVolume: 1.0,
  });

  const [exportState, setExportState] = useState<ExportProgress>({
    active: false,
    phase: 'idle',
    currentFrame: 0,
    totalFrames: Math.ceil(
      (LONG_YALAN_AUDIO_DURATION + LONG_YALAN_CLOSING_HOLD) * VIDEO_FPS
    ),
    percent: 0,
    message: '',
    resolutionLabel: '1920×1080',
  });

  const [activeTab, setActiveTab] = useState<'timeline' | 'mix' | 'thumbnail'>('timeline');

  // Web Audio refs (single authoritative audio engine)
  const audioCtxRef = useRef<AudioContext | null>(null);
  const narrationBufRef = useRef<AudioBuffer | null>(null);
  const bedsRef = useRef<RenderedBeds | null>(null);
  const activeNodesRef = useRef<{
    narration: AudioBufferSourceNode | null;
    music: AudioBufferSourceNode | null;
    sfx: AudioBufferSourceNode | null;
    narrationGain: GainNode | null;
    musicGain: GainNode | null;
    sfxGain: GainNode | null;
  }>({
    narration: null,
    music: null,
    sfx: null,
    narrationGain: null,
    musicGain: null,
    sfxGain: null,
  });

  const playClockRef = useRef<{
    originAudioTime: number;
    originMediaTime: number;
    rafId: number;
    playing: boolean;
  }>({
    originAudioTime: 0,
    originMediaTime: 0,
    rafId: 0,
    playing: false,
  });

  const exportAbortRef = useRef<AbortController | null>(null);

  const longYalanThumbVectorUrl = useMemo(
    () =>
      renderBrightLongYalanCoverDataUrl(
        BRIGHT_LONG_YALAN_PHRASES,
        LONG_YALAN_AUDIO_DURATION + LONG_YALAN_CLOSING_HOLD
      ),
    []
  );

  const brightToonThumbTitledUrl = useMemo(
    () =>
      renderBrightToonPreviewCoverDataUrl(
        BRIGHT_TOON_PREVIEW_PHRASES,
        BRIGHT_TOON_PREVIEW_AUDIO_DURATION + BRIGHT_TOON_PREVIEW_CLOSING_HOLD
      ),
    []
  );

  const tipikSpiderThumbTitledUrl = useMemo(
    () => renderTipikSpiderCoverDataUrl(TIPIK_SPIDER_TR_PHRASES, TIPIK_SPIDER_TR_AUDIO_DURATION + TIPIK_SPIDER_TR_CLOSING_HOLD),
    []
  );

  const sfxCues = useMemo(
    () =>
      projectId === 'long_yalan_gercek_tr'
        ? buildBrightLongYalanSfxCues(phrases)
        : projectId === 'bright_telefon_sabah_tr'
        ? buildBrightTelefonSabahSfxCues(phrases)
        : projectId === 'bright_anahtar_kayip_tr'
        ? buildBrightAnahtarKayipSfxCues(phrases)
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? buildBrightSinifSifirYuzSfxCues(phrases)
        : projectId === 'bright_anne_esya_tr'
        ? buildBrightAnneEsyaSfxCues(phrases)
        : projectId === 'bright_toon_preview'
        ? buildBrightToonPreviewSfxCues(phrases)
        : projectId === 'tipik_spider_tr'
        ? buildTipikSpiderTrSfxCues(phrases)
        : projectId === 'tipik_icecream_tr'
        ? buildTipikIceCreamTrSfxCues(phrases)
        : projectId === 'forehead_trick_en'
        ? buildForeheadTrickSfxCues(phrases)
        : projectId === 'tipik_cough_tr'
        ? buildTipikCoughTrSfxCues(phrases)
        : projectId === 'tipik_guest_tr'
          ? buildTipikGuestTrSfxCues(phrases)
        : projectId === 'two_monks_en' || projectId === 'two_monks_tr'
          ? buildTwoMonksSfxCues(phrases)
        : projectId === 'empty_boat_tr' || projectId === 'empty_boat_en'
        ? buildEmptyBoatSfxCues(phrases)
        : projectId === 'kintsugi_en'
          ? buildKintsugiSfxCues(phrases)
          : projectId === 'level_two'
            ? buildLevelTwoSfxCues(phrases)
            : projectId === 'last_period_tr'
              ? buildLastPeriodTrSfxCues(phrases)
              : projectId === 'last_period'
                ? buildLastPeriodSfxCues(phrases)
                : projectId === 'brain_tricks'
                  ? buildBrainTricksSfxCues(phrases)
                  : projectId === 'movie_quiz'
                    ? buildMovieQuizSfxCues(phrases)
                    : projectId === 'cinema_slap'
                      ? buildCinemaSfxCues(phrases)
                      : projectId === 'cup_trick'
                        ? buildCupSfxCues(phrases)
                        : projectId === 'job_interview'
                          ? buildInterviewSfxCues(phrases)
                          : projectId === 'parrot_boss'
                            ? buildParrotSfxCues(phrases)
                            : projectId === 'elevator_rule'
                              ? buildElevatorSfxCues(phrases)
                              : projectId === 'brain_lie'
                                ? buildBrainSfxCues(phrases)
                                : projectId === 'kid_protocol'
                                  ? buildKidSfxCues(phrases)
                                  : buildSfxCues(phrases),
    [projectId, phrases]
  );

  const drawAt = useCallback(
    (t: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (projectId === 'long_yalan_gercek_tr') {
        renderBrightLongYalanFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'bright_telefon_sabah_tr') {
        renderBrightTelefonSabahFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'bright_anahtar_kayip_tr') {
        renderBrightAnahtarKayipFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'bright_sinif_sifir_yuz_tr') {
        renderBrightSinifSifirYuzFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'bright_anne_esya_tr') {
        renderBrightAnneEsyaFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'bright_toon_preview') {
        renderBrightToonPreviewFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'tipik_spider_tr') {
        renderTipikSpiderFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'tipik_icecream_tr') {
        renderTipikIceCreamFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'forehead_trick_en') {
        renderForeheadTrickFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'tipik_cough_tr') {
        renderTipikCoughFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'tipik_guest_tr') {
        renderTipikGuestFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'two_monks_en') {
        renderTwoMonksFrame(ctx, canvas.width, canvas.height, t, phrases, duration, 'en');
      } else if (projectId === 'two_monks_tr') {
        renderTwoMonksFrame(ctx, canvas.width, canvas.height, t, phrases, duration, 'tr');
      } else if (projectId === 'empty_boat_tr') {
        renderEmptyBoatFrame(ctx, canvas.width, canvas.height, t, phrases, duration, 'tr');
      } else if (projectId === 'empty_boat_en') {
        renderEmptyBoatFrame(ctx, canvas.width, canvas.height, t, phrases, duration, 'en');
      } else if (projectId === 'kintsugi_en') {
        renderKintsugiFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'level_two') {
        renderLevelTwoFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'last_period_tr') {
        renderLastPeriodFrame(ctx, canvas.width, canvas.height, t, phrases, duration, 'tr');
      } else if (projectId === 'last_period') {
        renderLastPeriodFrame(ctx, canvas.width, canvas.height, t, phrases, duration, 'en');
      } else if (projectId === 'brain_tricks') {
        renderBrainTricksFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'movie_quiz') {
        renderMovieQuizFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'cinema_slap') {
        renderCinemaSlapFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'cup_trick') {
        renderCupTrickFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'job_interview') {
        renderJobInterviewFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'parrot_boss') {
        renderParrotBossFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'elevator_rule') {
        renderElevatorRuleFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'brain_lie') {
        renderBrainLieFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else if (projectId === 'kid_protocol') {
        renderKidProtocolFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      } else {
        renderFrame(ctx, canvas.width, canvas.height, t, phrases, duration);
      }
    },
    [projectId, phrases, duration]
  );

  // Preload quiz & Tipik cast artworks and re-render canvas once ready
  useEffect(() => {
    if (projectId === 'movie_quiz') {
      void preloadMovieQuizAssets(() => {
        drawAt(currentTime);
      });
    } else if (projectId === 'tipik_cough_tr') {
      void preloadTipikCastAssets(() => {
        drawAt(currentTime);
      });
    }
  }, [projectId, drawAt, currentTime]);

  // Expose deterministic window.DURATION and window.renderAt(t)
  useEffect(() => {
    setTipikCharacterStyle(tipikCharStyle);
    window.DURATION = duration;
    window.renderAt = (t: number) => {
      drawAt(t);
    };
    drawAt(currentTime);
  }, [duration, drawAt, currentTime, tipikCharStyle]);

  const stopAudioNodes = useCallback(() => {
    const nodes = activeNodesRef.current;
    [nodes.narration, nodes.music, nodes.sfx].forEach((n) => {
      if (n) {
        try {
          n.stop();
        } catch {
          // already stopped
        }
        try {
          n.disconnect();
        } catch {
          // ignore
        }
      }
    });
    nodes.narration = null;
    nodes.music = null;
    nodes.sfx = null;
  }, []);

  const pausePlayback = useCallback(() => {
    playClockRef.current.playing = false;
    cancelAnimationFrame(playClockRef.current.rafId);
    stopAudioNodes();
    setIsPlaying(false);
  }, [stopAudioNodes]);

  // Rebuild procedural music & SFX beds whenever analysis or sfxCues update
  useEffect(() => {
    if (!analysis || !audioCtxRef.current) return;
    const style =
      projectId === 'long_yalan_gercek_tr'
        ? 'long_school_lies'
        : projectId === 'bright_telefon_sabah_tr'
        ? 'tipik_comedy'
        : projectId === 'bright_anahtar_kayip_tr'
        ? 'tipik_comedy'
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? 'tipik_comedy'
        : projectId === 'bright_anne_esya_tr'
        ? 'tipik_comedy'
        : projectId === 'bright_toon_preview'
        ? 'quiz_show'
        : projectId === 'tipik_spider_tr'
        ? 'tipik_spider_comedy'
        : projectId === 'tipik_icecream_tr'
        ? 'tipik_icecream_comedy'
        : projectId === 'forehead_trick_en'
        ? 'dark_psych_forehead'
        : projectId === 'tipik_cough_tr'
        ? 'tipik_cough_comedy'
        : projectId === 'tipik_guest_tr'
          ? 'tipik_comedy'
        : projectId === 'two_monks_en' ||
            projectId === 'two_monks_tr' ||
            projectId === 'empty_boat_tr' ||
            projectId === 'empty_boat_en' ||
            projectId === 'kintsugi_en'
          ? 'parchment_zen'
        : projectId === 'level_two'
          ? 'level_two_trap'
          : projectId === 'last_period_tr'
          ? 'whatif_shift_tr'
          : projectId === 'last_period'
          ? 'whatif_shift'
        : projectId === 'brain_tricks'
          ? 'brain_tricks_mystery'
        : projectId === 'movie_quiz'
          ? 'quiz_show'
          : projectId === 'cinema_slap'
            ? 'cinema_comedy'
            : projectId === 'cup_trick'
              ? 'cup_mystery'
              : projectId === 'job_interview'
                ? 'satire_comedy'
                : projectId === 'parrot_boss'
                  ? 'pet_comedy'
                  : projectId === 'elevator_rule'
                    ? 'rule_horror'
                    : projectId === 'brain_lie'
                      ? 'brain_mystery'
                      : projectId === 'kid_protocol'
                        ? 'documentary_comedy'
                        : 'thriller';
    bedsRef.current = renderProceduralBeds(
      audioCtxRef.current,
      duration,
      analysis,
      sfxCues,
      style
    );
  }, [analysis, duration, sfxCues, projectId]);

  // Update live gains without restarting audio
  useEffect(() => {
    const { narrationGain, musicGain, sfxGain } = activeNodesRef.current;
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const now = ctx.currentTime;
    if (narrationGain) narrationGain.gain.setTargetAtTime(mix.muted ? 0 : 1, now, 0.02);
    if (musicGain)
      musicGain.gain.setTargetAtTime(
        mix.muted || !mix.musicEnabled ? 0 : mix.musicVolume,
        now,
        0.02
      );
    if (sfxGain)
      sfxGain.gain.setTargetAtTime(mix.muted || !mix.sfxEnabled ? 0 : mix.sfxVolume, now, 0.02);
  }, [mix]);

  const mountAudioBuffer = useCallback(
    async (
      ctx: AudioContext,
      decoded: AudioBuffer,
      label: string,
      isDefaultFile: boolean,
      targetProj: ProjectId = projectId
    ) => {
      const res = analyzeAudioBuffer(decoded);
      const basePhrases =
        targetProj === 'long_yalan_gercek_tr'
          ? BRIGHT_LONG_YALAN_PHRASES
          : targetProj === 'bright_telefon_sabah_tr'
            ? BRIGHT_TELEFON_SABAH_PHRASES
            : targetProj === 'bright_anahtar_kayip_tr'
            ? BRIGHT_ANAHTAR_KAYIP_PHRASES
            : targetProj === 'bright_sinif_sifir_yuz_tr'
            ? BRIGHT_SINIF_SIFIR_YUZ_PHRASES
            : targetProj === 'bright_anne_esya_tr'
            ? BRIGHT_ANNE_ESYA_PHRASES
            : targetProj === 'bright_toon_preview'
            ? BRIGHT_TOON_PREVIEW_PHRASES
            : targetProj === 'tipik_spider_tr'
            ? TIPIK_SPIDER_TR_PHRASES
            : targetProj === 'tipik_icecream_tr'
            ? TIPIK_ICECREAM_TR_PHRASES
            : targetProj === 'forehead_trick_en'
            ? FOREHEAD_TRICK_PHRASES
            : targetProj === 'tipik_cough_tr'
            ? TIPIK_COUGH_TR_PHRASES
            : targetProj === 'tipik_guest_tr'
              ? TIPIK_GUEST_TR_PHRASES
            : targetProj === 'two_monks_en'
              ? TWO_MONKS_EN_PHRASES
            : targetProj === 'two_monks_tr'
              ? TWO_MONKS_TR_PHRASES
            : targetProj === 'empty_boat_tr'
            ? EMPTY_BOAT_TR_PHRASES
            : targetProj === 'empty_boat_en'
              ? EMPTY_BOAT_PHRASES
            : targetProj === 'kintsugi_en'
              ? KINTSUGI_PHRASES
              : targetProj === 'level_two'
                ? LEVEL_TWO_PHRASES
                : targetProj === 'last_period_tr'
                  ? LAST_PERIOD_TR_PHRASES
                  : targetProj === 'last_period'
                    ? LAST_PERIOD_PHRASES
                    : targetProj === 'brain_tricks'
                      ? BRAIN_TRICKS_PHRASES
                      : targetProj === 'movie_quiz'
                        ? MOVIE_QUIZ_PHRASES
                        : targetProj === 'cinema_slap'
                          ? CINEMA_PHRASES
                          : targetProj === 'cup_trick'
                            ? CUP_PHRASES
                            : targetProj === 'job_interview'
                              ? INTERVIEW_PHRASES
                              : targetProj === 'parrot_boss'
                                ? PARROT_PHRASES
                                : targetProj === 'elevator_rule'
                                  ? ELEVATOR_PHRASES
                                  : targetProj === 'brain_lie'
                                    ? BRAIN_PHRASES
                                    : targetProj === 'kid_protocol'
                                      ? KID_PHRASES
                                      : INITIAL_PHRASES;
        const expectedDur =
          targetProj === 'long_yalan_gercek_tr'
            ? LONG_YALAN_AUDIO_DURATION
            : targetProj === 'bright_telefon_sabah_tr'
            ? BRIGHT_TELEFON_SABAH_AUDIO_DURATION
            : targetProj === 'bright_anahtar_kayip_tr'
            ? BRIGHT_ANAHTAR_KAYIP_AUDIO_DURATION
            : targetProj === 'bright_sinif_sifir_yuz_tr'
            ? BRIGHT_SINIF_SIFIR_YUZ_AUDIO_DURATION
            : targetProj === 'bright_anne_esya_tr'
            ? BRIGHT_ANNE_ESYA_AUDIO_DURATION
            : targetProj === 'bright_toon_preview'
            ? BRIGHT_TOON_PREVIEW_AUDIO_DURATION
            : targetProj === 'tipik_spider_tr'
            ? TIPIK_SPIDER_TR_AUDIO_DURATION
            : targetProj === 'tipik_icecream_tr'
            ? TIPIK_ICECREAM_TR_AUDIO_DURATION
            : targetProj === 'forehead_trick_en'
            ? FOREHEAD_TRICK_AUDIO_DURATION
            : targetProj === 'tipik_cough_tr'
            ? TIPIK_COUGH_TR_AUDIO_DURATION
            : targetProj === 'tipik_guest_tr'
              ? TIPIK_GUEST_TR_AUDIO_DURATION
            : targetProj === 'two_monks_en'
              ? TWO_MONKS_EN_AUDIO_DURATION
            : targetProj === 'two_monks_tr'
              ? TWO_MONKS_TR_AUDIO_DURATION
            : targetProj === 'empty_boat_tr'
            ? EMPTY_BOAT_TR_AUDIO_DURATION
            : targetProj === 'empty_boat_en'
              ? EMPTY_BOAT_AUDIO_DURATION
            : targetProj === 'kintsugi_en'
              ? KINTSUGI_AUDIO_DURATION
              : targetProj === 'level_two'
                ? LEVEL_TWO_AUDIO_DURATION
                : targetProj === 'last_period_tr'
                  ? LAST_PERIOD_TR_AUDIO_DURATION
                  : targetProj === 'last_period'
                    ? LAST_PERIOD_AUDIO_DURATION
                    : targetProj === 'brain_tricks'
                      ? BRAIN_TRICKS_AUDIO_DURATION
                      : targetProj === 'movie_quiz'
                        ? MOVIE_QUIZ_AUDIO_DURATION
                        : targetProj === 'cinema_slap'
                          ? CINEMA_AUDIO_DURATION
                          : targetProj === 'cup_trick'
                            ? CUP_AUDIO_DURATION
                            : targetProj === 'job_interview'
                              ? INTERVIEW_AUDIO_DURATION
                              : targetProj === 'parrot_boss'
                                ? PARROT_AUDIO_DURATION
                                : targetProj === 'elevator_rule'
                                  ? ELEVATOR_AUDIO_DURATION
                                  : targetProj === 'brain_lie'
                                    ? BRAIN_AUDIO_DURATION
                                    : targetProj === 'kid_protocol'
                                      ? KID_AUDIO_DURATION
                                      : DEFAULT_AUDIO_DURATION;
        const holdSec =
          targetProj === 'long_yalan_gercek_tr' ? LONG_YALAN_CLOSING_HOLD : CLOSING_HOLD_SEC;
        const newDur = Number((decoded.duration + holdSec).toFixed(2));
        const rawAligned = realignPhrasesToAudio(basePhrases, res, isDefaultFile, expectedDur);
        const aligned =
          rawAligned.length > 0 && targetProj === 'long_yalan_gercek_tr'
            ? rawAligned.map((p, idx) =>
                idx === rawAligned.length - 1 ? { ...p, end: newDur } : p
              )
            : rawAligned;
        const cues =
          targetProj === 'long_yalan_gercek_tr'
            ? buildBrightLongYalanSfxCues(aligned)
            : targetProj === 'bright_telefon_sabah_tr'
            ? buildBrightTelefonSabahSfxCues(aligned)
            : targetProj === 'bright_anahtar_kayip_tr'
            ? buildBrightAnahtarKayipSfxCues(aligned)
            : targetProj === 'bright_sinif_sifir_yuz_tr'
            ? buildBrightSinifSifirYuzSfxCues(aligned)
            : targetProj === 'bright_anne_esya_tr'
            ? buildBrightAnneEsyaSfxCues(aligned)
            : targetProj === 'bright_toon_preview'
            ? buildBrightToonPreviewSfxCues(aligned)
            : targetProj === 'tipik_spider_tr'
            ? buildTipikSpiderTrSfxCues(aligned)
            : targetProj === 'tipik_icecream_tr'
            ? buildTipikIceCreamTrSfxCues(aligned)
            : targetProj === 'forehead_trick_en'
            ? buildForeheadTrickSfxCues(aligned)
            : targetProj === 'tipik_cough_tr'
            ? buildTipikCoughTrSfxCues(aligned)
            : targetProj === 'tipik_guest_tr'
              ? buildTipikGuestTrSfxCues(aligned)
            : targetProj === 'two_monks_en' || targetProj === 'two_monks_tr'
              ? buildTwoMonksSfxCues(aligned)
            : targetProj === 'empty_boat_tr' || targetProj === 'empty_boat_en'
            ? buildEmptyBoatSfxCues(aligned)
            : targetProj === 'kintsugi_en'
              ? buildKintsugiSfxCues(aligned)
              : targetProj === 'level_two'
                ? buildLevelTwoSfxCues(aligned)
                : targetProj === 'last_period_tr'
                  ? buildLastPeriodTrSfxCues(aligned)
                  : targetProj === 'last_period'
                    ? buildLastPeriodSfxCues(aligned)
                    : targetProj === 'brain_tricks'
                      ? buildBrainTricksSfxCues(aligned)
                      : targetProj === 'movie_quiz'
                        ? buildMovieQuizSfxCues(aligned)
                        : targetProj === 'cinema_slap'
                          ? buildCinemaSfxCues(aligned)
                          : targetProj === 'cup_trick'
                            ? buildCupSfxCues(aligned)
                            : targetProj === 'job_interview'
                              ? buildInterviewSfxCues(aligned)
                              : targetProj === 'parrot_boss'
                                ? buildParrotSfxCues(aligned)
                                : targetProj === 'elevator_rule'
                                  ? buildElevatorSfxCues(aligned)
                                  : targetProj === 'brain_lie'
                                    ? buildBrainSfxCues(aligned)
                                    : targetProj === 'kid_protocol'
                                      ? buildKidSfxCues(aligned)
                                      : buildSfxCues(aligned);
        const style =
          targetProj === 'long_yalan_gercek_tr'
            ? 'long_school_lies'
            : targetProj === 'bright_telefon_sabah_tr'
            ? 'tipik_comedy'
            : targetProj === 'bright_anahtar_kayip_tr'
            ? 'tipik_comedy'
            : targetProj === 'bright_sinif_sifir_yuz_tr'
            ? 'tipik_comedy'
            : targetProj === 'bright_anne_esya_tr'
            ? 'tipik_comedy'
            : targetProj === 'bright_toon_preview'
            ? 'quiz_show'
            : targetProj === 'tipik_spider_tr'
            ? 'tipik_spider_comedy'
            : targetProj === 'tipik_icecream_tr'
            ? 'tipik_icecream_comedy'
            : targetProj === 'forehead_trick_en'
            ? 'dark_psych_forehead'
            : targetProj === 'tipik_cough_tr'
            ? 'tipik_cough_comedy'
            : targetProj === 'tipik_guest_tr'
              ? 'tipik_comedy'
            : targetProj === 'two_monks_en' ||
                targetProj === 'two_monks_tr' ||
                targetProj === 'empty_boat_tr' ||
                targetProj === 'empty_boat_en' ||
                targetProj === 'kintsugi_en'
              ? 'parchment_zen'
            : targetProj === 'level_two'
              ? 'level_two_trap'
              : targetProj === 'last_period_tr'
                ? 'whatif_shift_tr'
                : targetProj === 'last_period'
                  ? 'whatif_shift'
                  : targetProj === 'brain_tricks'
                    ? 'brain_tricks_mystery'
                    : targetProj === 'movie_quiz'
                      ? 'quiz_show'
                      : targetProj === 'cinema_slap'
                        ? 'cinema_comedy'
                        : targetProj === 'cup_trick'
                          ? 'cup_mystery'
                          : targetProj === 'job_interview'
                            ? 'satire_comedy'
                            : targetProj === 'parrot_boss'
                              ? 'pet_comedy'
                              : targetProj === 'elevator_rule'
                                ? 'rule_horror'
                                : targetProj === 'brain_lie'
                                  ? 'brain_mystery'
                                  : targetProj === 'kid_protocol'
                                    ? 'documentary_comedy'
                                    : 'thriller';

        narrationBufRef.current = decoded;
        setAnalysis(res);
        setDuration(newDur);
        setPhrases(aligned);
        bedsRef.current = renderProceduralBeds(ctx, newDur, res, cues, style);
        setAudioName(label);
        setAudioStatus('ready');
        setCurrentTime(0);
    },
    [projectId]
  );

  const decodeAndMountAudio = useCallback(
    async (
      arrayBuffer: ArrayBuffer,
      label: string,
      isDefaultFile: boolean,
      targetProj: ProjectId = projectId
    ) => {
      pausePlayback();
      setAudioStatus('loading');
      setAudioError(null);
      try {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContext();
        }
        const ctx = audioCtxRef.current;
        const decoded = await ctx.decodeAudioData(arrayBuffer);
        await mountAudioBuffer(ctx, decoded, label, isDefaultFile, targetProj);
      } catch (err) {
        setAudioStatus('error');
        setAudioError(
          err instanceof Error
            ? `Ses dosyası çözümlenemedi: ${err.message}`
            : 'Geçersiz veya bozuk ses dosyası.'
        );
      }
    },
    [mountAudioBuffer, pausePlayback, projectId]
  );

  // Load default project audio whenever projectId changes
  useEffect(() => {
    let cancelled = false;
    const url =
      projectId === 'long_yalan_gercek_tr'
        ? LONG_YALAN_AUDIO_URLS[0]
        : projectId === 'bright_telefon_sabah_tr'
        ? BRIGHT_TELEFON_SABAH_AUDIO_URL
        : projectId === 'bright_anahtar_kayip_tr'
        ? BRIGHT_ANAHTAR_KAYIP_AUDIO_URL
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? BRIGHT_SINIF_SIFIR_YUZ_AUDIO_URL
        : projectId === 'bright_anne_esya_tr'
        ? BRIGHT_ANNE_ESYA_AUDIO_URL
        : projectId === 'bright_toon_preview'
        ? BRIGHT_TOON_PREVIEW_AUDIO_URL
        : projectId === 'tipik_spider_tr'
        ? TIPIK_SPIDER_TR_AUDIO_URL
        : projectId === 'tipik_icecream_tr'
        ? TIPIK_ICECREAM_TR_AUDIO_URL
        : projectId === 'forehead_trick_en'
        ? FOREHEAD_TRICK_AUDIO_URL
        : projectId === 'tipik_cough_tr'
        ? TIPIK_COUGH_TR_AUDIO_URL
        : projectId === 'tipik_guest_tr'
          ? TIPIK_GUEST_TR_AUDIO_URL
        : projectId === 'two_monks_en'
          ? TWO_MONKS_EN_AUDIO_URL
        : projectId === 'two_monks_tr'
          ? TWO_MONKS_TR_AUDIO_URL
        : projectId === 'empty_boat_tr'
          ? EMPTY_BOAT_TR_AUDIO_URL
        : projectId === 'empty_boat_en'
          ? EMPTY_BOAT_AUDIO_URL
          : projectId === 'kintsugi_en'
            ? KINTSUGI_AUDIO_URL
            : projectId === 'level_two'
              ? LEVEL_TWO_AUDIO_URL
              : projectId === 'last_period_tr'
                ? LAST_PERIOD_TR_AUDIO_URL
                : projectId === 'last_period'
                  ? LAST_PERIOD_AUDIO_URL
                  : projectId === 'brain_tricks'
                    ? BRAIN_TRICKS_AUDIO_URL
                    : projectId === 'movie_quiz'
                      ? MOVIE_QUIZ_AUDIO_URL
                      : projectId === 'cinema_slap'
                        ? CINEMA_AUDIO_URL
                        : projectId === 'cup_trick'
                          ? CUP_AUDIO_URL
                          : projectId === 'job_interview'
                            ? INTERVIEW_AUDIO_URL
                            : projectId === 'parrot_boss'
                              ? PARROT_AUDIO_URL
                              : projectId === 'elevator_rule'
                                ? ELEVATOR_AUDIO_URL
                                : projectId === 'brain_lie'
                                  ? BRAIN_AUDIO_URL
                                  : projectId === 'kid_protocol'
                                    ? KID_AUDIO_URL
                                    : DEFAULT_AUDIO_URL;
    const name =
      projectId === 'long_yalan_gercek_tr'
        ? 'mert_yalan_oldu + bolum2 + bolum3 (3 Bölüm Birleşik)'
        : projectId === 'bright_telefon_sabah_tr'
        ? 'keys_short_anne_mert_can_ce3d0d47.wav'
        : projectId === 'bright_anahtar_kayip_tr'
        ? 'mert_anahtar_kayip_komedi_83a28d6f.wav'
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? 'sinif_sifir_yuz_komedi_a138ad4b.wav'
        : projectId === 'bright_anne_esya_tr'
        ? 'mert_anne_konsol_tabak_komedi_bde5877f.wav'
        : projectId === 'bright_toon_preview'
        ? 'Işıl Işıl Stil Önizleme (6 Sahne · Ses Dosyası Eklenebilir)'
        : projectId === 'tipik_spider_tr'
        ? 'shorts_banka_soygunu_anne_baba_f598e9e3.wav'
        : projectId === 'tipik_icecream_tr'
        ? 'freezer_yaprak_sarma_shorts_f5031fc7.wav'
        : projectId === 'forehead_trick_en'
        ? 'dark_psychology_puck_45a686b1.wav'
        : projectId === 'tipik_cough_tr'
        ? 'cough_comedy_3voices_b2093cfb.wav'
        : projectId === 'tipik_guest_tr'
          ? 'turkish_family_comedy_3voices_dad29509.wav'
        : projectId === 'kintsugi_en'
          ? 'Parşömen Önizleme (Ses Dosyası Eklenebilir)'
          : projectId === 'two_monks_en'
          ? 'two_monks_puck_en_1d0d1287.wav'
          : projectId === 'two_monks_tr'
            ? 'two_monks_sadaltager_tr_1ef5e2bb.wav'
          : projectId === 'empty_boat_tr'
          ? 'empty_boat_sadaltager_tr_d7abfb5a.wav'
          : projectId === 'empty_boat_en'
            ? 'empty_boat_puck_370c19dc.wav'
        : projectId === 'level_two'
          ? 'level_two_quiz_puck_016b1ed0.wav'
          : projectId === 'last_period_tr'
            ? 'what_if_last_period_turkish_sadaltager_62c53f1c.wav'
            : projectId === 'last_period'
              ? 'what_if_last_period_full_with_question.wav'
              : projectId === 'brain_tricks'
                ? 'brain_illusion_quiz_puck_7a5d6e93.wav'
                : projectId === 'movie_quiz'
                  ? 'movie_quiz_english_host_puck.wav'
                  : projectId === 'cinema_slap'
                    ? 'cinema_komedi_3karakter_dogal.wav'
                    : projectId === 'cup_trick'
                      ? 'dikkat_testi_hangi_bardakta_altin_var.wav'
                      : projectId === 'job_interview'
                        ? 'kurum_is_gorusmesi_tassak_fikra_seslendirme.wav'
                        : projectId === 'parrot_boss'
                          ? 'papagan_hocam_fikra_seslendirme.wav'
                          : projectId === 'elevator_rule'
                            ? 'gece_vardiyasi_asansor_gerilim_seslendirme.wav'
                            : projectId === 'brain_lie'
                              ? 'beynin_sana_yalan_soyluyor_seslendirme.wav'
                              : projectId === 'kid_protocol'
                                ? 'kapida_oyun_var_mi_anlatim_ve_cocuk_repligi.wav'
                                : 'dna_ikiz_milyarder_varis_seslendirme.wav';

    (async () => {
      if (!url) {
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioContext();
        }
        const ctx = audioCtxRef.current;
        const vDur =
          projectId === 'bright_telefon_sabah_tr'
            ? BRIGHT_TELEFON_SABAH_AUDIO_DURATION
            : projectId === 'bright_anahtar_kayip_tr'
            ? BRIGHT_ANAHTAR_KAYIP_AUDIO_DURATION
            : projectId === 'bright_sinif_sifir_yuz_tr'
            ? BRIGHT_SINIF_SIFIR_YUZ_AUDIO_DURATION
            : projectId === 'bright_anne_esya_tr'
            ? BRIGHT_ANNE_ESYA_AUDIO_DURATION
            : projectId === 'bright_toon_preview'
            ? BRIGHT_TOON_PREVIEW_AUDIO_DURATION
            : projectId === 'tipik_spider_tr'
            ? TIPIK_SPIDER_TR_AUDIO_DURATION
            : projectId === 'tipik_icecream_tr'
            ? TIPIK_ICECREAM_TR_AUDIO_DURATION
            : projectId === 'tipik_cough_tr'
            ? TIPIK_COUGH_TR_AUDIO_DURATION
            : projectId === 'tipik_guest_tr'
              ? TIPIK_GUEST_TR_AUDIO_DURATION
              : projectId === 'two_monks_en'
                ? TWO_MONKS_EN_AUDIO_DURATION
                : projectId === 'two_monks_tr'
                  ? TWO_MONKS_TR_AUDIO_DURATION
                  : projectId === 'empty_boat_tr'
                    ? EMPTY_BOAT_TR_AUDIO_DURATION
                    : projectId === 'empty_boat_en'
                      ? EMPTY_BOAT_AUDIO_DURATION
                      : KINTSUGI_AUDIO_DURATION;
        const vHold =
          projectId === 'bright_telefon_sabah_tr'
            ? BRIGHT_TELEFON_SABAH_CLOSING_HOLD
            : projectId === 'bright_anahtar_kayip_tr'
            ? BRIGHT_ANAHTAR_KAYIP_CLOSING_HOLD
            : projectId === 'bright_sinif_sifir_yuz_tr'
            ? BRIGHT_SINIF_SIFIR_YUZ_CLOSING_HOLD
            : projectId === 'bright_anne_esya_tr'
            ? BRIGHT_ANNE_ESYA_CLOSING_HOLD
            : projectId === 'bright_toon_preview'
            ? BRIGHT_TOON_PREVIEW_CLOSING_HOLD
            : projectId === 'tipik_spider_tr'
            ? TIPIK_SPIDER_TR_CLOSING_HOLD
            : projectId === 'tipik_icecream_tr'
            ? TIPIK_ICECREAM_TR_CLOSING_HOLD
            : projectId === 'tipik_cough_tr'
            ? TIPIK_COUGH_TR_CLOSING_HOLD
            : projectId === 'tipik_guest_tr'
              ? TIPIK_GUEST_TR_CLOSING_HOLD
              : projectId === 'two_monks_en'
                ? TWO_MONKS_EN_CLOSING_HOLD
                : projectId === 'two_monks_tr'
                  ? TWO_MONKS_TR_CLOSING_HOLD
                  : projectId === 'empty_boat_tr'
                    ? EMPTY_BOAT_TR_CLOSING_HOLD
                    : projectId === 'empty_boat_en'
                      ? EMPTY_BOAT_CLOSING_HOLD
                      : KINTSUGI_CLOSING_HOLD;
        const vPhrases =
          projectId === 'bright_telefon_sabah_tr'
            ? BRIGHT_TELEFON_SABAH_PHRASES
            : projectId === 'bright_anahtar_kayip_tr'
            ? BRIGHT_ANAHTAR_KAYIP_PHRASES
            : projectId === 'bright_sinif_sifir_yuz_tr'
            ? BRIGHT_SINIF_SIFIR_YUZ_PHRASES
            : projectId === 'bright_anne_esya_tr'
            ? BRIGHT_ANNE_ESYA_PHRASES
            : projectId === 'bright_toon_preview'
            ? BRIGHT_TOON_PREVIEW_PHRASES
            : projectId === 'tipik_spider_tr'
            ? TIPIK_SPIDER_TR_PHRASES
            : projectId === 'tipik_icecream_tr'
            ? TIPIK_ICECREAM_TR_PHRASES
            : projectId === 'tipik_cough_tr'
            ? TIPIK_COUGH_TR_PHRASES
            : projectId === 'tipik_guest_tr'
              ? TIPIK_GUEST_TR_PHRASES
              : projectId === 'two_monks_en'
                ? TWO_MONKS_EN_PHRASES
                : projectId === 'two_monks_tr'
                  ? TWO_MONKS_TR_PHRASES
                  : projectId === 'empty_boat_tr'
                    ? EMPTY_BOAT_TR_PHRASES
                    : projectId === 'empty_boat_en'
                      ? EMPTY_BOAT_PHRASES
                      : KINTSUGI_PHRASES;
        const vCues =
          projectId === 'bright_telefon_sabah_tr'
            ? buildBrightTelefonSabahSfxCues(vPhrases)
            : projectId === 'bright_anahtar_kayip_tr'
            ? buildBrightAnahtarKayipSfxCues(vPhrases)
            : projectId === 'bright_sinif_sifir_yuz_tr'
            ? buildBrightSinifSifirYuzSfxCues(vPhrases)
            : projectId === 'bright_anne_esya_tr'
            ? buildBrightAnneEsyaSfxCues(vPhrases)
            : projectId === 'bright_toon_preview'
            ? buildBrightToonPreviewSfxCues(vPhrases)
            : projectId === 'tipik_spider_tr'
            ? buildTipikSpiderTrSfxCues(vPhrases)
            : projectId === 'tipik_icecream_tr'
            ? buildTipikIceCreamTrSfxCues(vPhrases)
            : projectId === 'tipik_cough_tr'
            ? buildTipikCoughTrSfxCues(vPhrases)
            : projectId === 'tipik_guest_tr'
              ? buildTipikGuestTrSfxCues(vPhrases)
              : projectId === 'two_monks_en' || projectId === 'two_monks_tr'
                ? buildTwoMonksSfxCues(vPhrases)
                : projectId === 'empty_boat_tr' || projectId === 'empty_boat_en'
                  ? buildEmptyBoatSfxCues(vPhrases)
                  : buildKintsugiSfxCues(KINTSUGI_PHRASES);
        const totalDur = vDur + vHold;
        const blankBuf = ctx.createBuffer(
          1,
          Math.max(1, Math.ceil(vDur * ctx.sampleRate)),
          ctx.sampleRate
        );
        const virtualAnalysis: AudioAnalysisResult = {
          duration: vDur,
          rmsPeak: 0.45,
          speechRms: 0.14,
          noiseFloorDb: -58,
          thresholdDb: -34,
          intervals: vPhrases.map((p) => ({ start: p.start, end: Math.min(vDur, p.end) })),
        };
        if (!cancelled) {
          pausePlayback();
          narrationBufRef.current = blankBuf;
          setAnalysis(virtualAnalysis);
          setDuration(totalDur);
          setPhrases(vPhrases);
          bedsRef.current = renderProceduralBeds(
            ctx,
            totalDur,
            virtualAnalysis,
            vCues,
            projectId === 'bright_telefon_sabah_tr'
              ? 'tipik_comedy'
              : projectId === 'bright_anahtar_kayip_tr'
              ? 'tipik_comedy'
              : projectId === 'bright_sinif_sifir_yuz_tr'
              ? 'tipik_comedy'
              : projectId === 'bright_anne_esya_tr'
              ? 'tipik_comedy'
              : projectId === 'bright_toon_preview'
              ? 'quiz_show'
              : projectId === 'tipik_spider_tr'
              ? 'tipik_spider_comedy'
              : projectId === 'tipik_icecream_tr'
              ? 'tipik_icecream_comedy'
              : projectId === 'tipik_cough_tr'
              ? 'tipik_cough_comedy'
              : projectId === 'tipik_guest_tr'
                ? 'tipik_comedy'
                : 'parchment_zen'
          );
          setAudioName(name);
          setAudioError(null);
          setAudioStatus('ready');
          setCurrentTime(0);
        }
        return;
      }
      if (projectId === 'long_yalan_gercek_tr') {
        pausePlayback();
        setAudioStatus('loading');
        setAudioError(null);
        try {
          if (!audioCtxRef.current) {
            audioCtxRef.current = new AudioContext();
          }
          const ctx = audioCtxRef.current;
          const buffers: AudioBuffer[] = [];
          for (const partUrl of LONG_YALAN_AUDIO_URLS) {
            const resp = await fetch(partUrl);
            if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
            const arr = await resp.arrayBuffer();
            if (cancelled) return;
            buffers.push(await ctx.decodeAudioData(arr));
          }
          if (cancelled || buffers.length === 0) return;
          const sr = buffers[0].sampleRate;
          const numCh = Math.max(...buffers.map((b) => b.numberOfChannels));
          const gapSamples = Math.round(LONG_YALAN_CHAPTER_GAP * sr);
          const totalLen =
            buffers.reduce((acc, b) => acc + b.length, 0) +
            Math.max(0, buffers.length - 1) * gapSamples;
          const combined = ctx.createBuffer(numCh, totalLen, sr);
          let offset = 0;
          for (const b of buffers) {
            for (let ch = 0; ch < numCh; ch++) {
              const srcData = b.getChannelData(Math.min(ch, b.numberOfChannels - 1));
              combined.getChannelData(ch).set(srcData, offset);
            }
            offset += b.length + gapSamples;
          }
          if (!cancelled) {
            await mountAudioBuffer(ctx, combined, name, true, 'long_yalan_gercek_tr');
          }
        } catch {
          if (!cancelled) {
            setAudioStatus('error');
            setAudioError(
              '3 bölümlük seslendirme dosyaları birleştirilemedi. Lütfen tek bir MP3/WAV/M4A seçin.'
            );
          }
        }
        return;
      }
      try {
        const resp = await fetch(url);
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const buf = await resp.arrayBuffer();
        if (!cancelled) {
          await decodeAndMountAudio(buf, name, true, projectId);
        }
      } catch {
        if (!cancelled) {
          setAudioStatus('error');
          setAudioError('Varsayılan seslendirme dosyası yüklenemedi. Lütfen MP3/WAV/M4A dosyanızı seçin.');
        }
      }
    })();
    return () => {
      cancelled = true;
      pausePlayback();
    };
  }, [projectId, decodeAndMountAudio, mountAudioBuffer, pausePlayback]);

  const startPlayback = useCallback(
    async (fromT: number) => {
      stopAudioNodes();
      cancelAnimationFrame(playClockRef.current.rafId);

      const startAt = Math.max(0, Math.min(duration - 0.02, fromT));
      const ctx = audioCtxRef.current;
      const narBuf = narrationBufRef.current;
      const beds = bedsRef.current;

      if (ctx && narBuf && beds) {
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        const nGain = ctx.createGain();
        const mGain = ctx.createGain();
        const sGain = ctx.createGain();
        nGain.gain.value = mix.muted ? 0 : 1;
        mGain.gain.value = mix.muted || !mix.musicEnabled ? 0 : mix.musicVolume;
        sGain.gain.value = mix.muted || !mix.sfxEnabled ? 0 : mix.sfxVolume;

        nGain.connect(ctx.destination);
        mGain.connect(ctx.destination);
        sGain.connect(ctx.destination);

        const nSrc = ctx.createBufferSource();
        nSrc.buffer = narBuf;
        nSrc.connect(nGain);

        const mSrc = ctx.createBufferSource();
        mSrc.buffer = beds.musicBuffer;
        mSrc.connect(mGain);

        const sSrc = ctx.createBufferSource();
        sSrc.buffer = beds.sfxBuffer;
        sSrc.connect(sGain);

        const when = ctx.currentTime + 0.02;
        if (startAt < narBuf.duration) nSrc.start(when, startAt);
        if (startAt < beds.musicBuffer.duration) mSrc.start(when, startAt);
        if (startAt < beds.sfxBuffer.duration) sSrc.start(when, startAt);

        activeNodesRef.current = {
          narration: nSrc,
          music: mSrc,
          sfx: sSrc,
          narrationGain: nGain,
          musicGain: mGain,
          sfxGain: sGain,
        };
        playClockRef.current.originAudioTime = when;
      } else {
        playClockRef.current.originAudioTime = performance.now() / 1000;
      }

      playClockRef.current.originMediaTime = startAt;
      playClockRef.current.playing = true;
      setIsPlaying(true);

      const step = () => {
        if (!playClockRef.current.playing) return;
        const clockNow =
          ctx && narBuf ? ctx.currentTime : performance.now() / 1000;
        const elapsed = Math.max(0, clockNow - playClockRef.current.originAudioTime);
        const t = Math.min(duration, playClockRef.current.originMediaTime + elapsed);
        setCurrentTime(t);
        drawAt(t);

        if (t >= duration) {
          pausePlayback();
          return;
        }
        playClockRef.current.rafId = requestAnimationFrame(step);
      };
      playClockRef.current.rafId = requestAnimationFrame(step);
    },
    [duration, mix, drawAt, pausePlayback, stopAudioNodes]
  );

  const handleTogglePlay = () => {
    if (exportState.active) return;
    if (isPlaying) {
      pausePlayback();
    } else {
      const startFrom = currentTime >= duration - 0.05 ? 0 : currentTime;
      void startPlayback(startFrom);
    }
  };

  const handleRestart = () => {
    if (exportState.active) return;
    setCurrentTime(0);
    drawAt(0);
    void startPlayback(0);
  };

  const handleSeek = (t: number) => {
    const clamped = Math.max(0, Math.min(duration, t));
    const wasPlaying = isPlaying;
    pausePlayback();
    setCurrentTime(clamped);
    drawAt(clamped);
    if (wasPlaying) {
      void startPlayback(clamped);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const arr = await file.arrayBuffer();
      await decodeAndMountAudio(arr, file.name, false);
    } catch {
      setAudioStatus('error');
      setAudioError('Seçilen ses dosyası okunamadı. MP3, WAV veya M4A deneyin.');
    }
  };

  const handleRealignFromSpeech = () => {
    if (!analysis) return;
    pausePlayback();
    const expectedDur =
      projectId === 'long_yalan_gercek_tr'
        ? LONG_YALAN_AUDIO_DURATION
        : projectId === 'bright_telefon_sabah_tr'
        ? BRIGHT_TELEFON_SABAH_AUDIO_DURATION
        : projectId === 'bright_anahtar_kayip_tr'
        ? BRIGHT_ANAHTAR_KAYIP_AUDIO_DURATION
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? BRIGHT_SINIF_SIFIR_YUZ_AUDIO_DURATION
        : projectId === 'bright_anne_esya_tr'
        ? BRIGHT_ANNE_ESYA_AUDIO_DURATION
        : projectId === 'bright_toon_preview'
        ? BRIGHT_TOON_PREVIEW_AUDIO_DURATION
        : projectId === 'tipik_spider_tr'
        ? TIPIK_SPIDER_TR_AUDIO_DURATION
        : projectId === 'tipik_icecream_tr'
        ? TIPIK_ICECREAM_TR_AUDIO_DURATION
        : projectId === 'forehead_trick_en'
        ? FOREHEAD_TRICK_AUDIO_DURATION
        : projectId === 'tipik_cough_tr'
        ? TIPIK_COUGH_TR_AUDIO_DURATION
        : projectId === 'tipik_guest_tr'
          ? TIPIK_GUEST_TR_AUDIO_DURATION
        : projectId === 'two_monks_en'
          ? TWO_MONKS_EN_AUDIO_DURATION
        : projectId === 'two_monks_tr'
          ? TWO_MONKS_TR_AUDIO_DURATION
        : projectId === 'empty_boat_tr'
          ? EMPTY_BOAT_TR_AUDIO_DURATION
        : projectId === 'empty_boat_en'
          ? EMPTY_BOAT_AUDIO_DURATION
        : projectId === 'kintsugi_en'
          ? KINTSUGI_AUDIO_DURATION
          : projectId === 'level_two'
            ? LEVEL_TWO_AUDIO_DURATION
            : projectId === 'last_period_tr'
              ? LAST_PERIOD_TR_AUDIO_DURATION
              : projectId === 'last_period'
                ? LAST_PERIOD_AUDIO_DURATION
                : projectId === 'brain_tricks'
                  ? BRAIN_TRICKS_AUDIO_DURATION
                  : projectId === 'movie_quiz'
                    ? MOVIE_QUIZ_AUDIO_DURATION
                    : projectId === 'cinema_slap'
                      ? CINEMA_AUDIO_DURATION
                      : projectId === 'cup_trick'
                        ? CUP_AUDIO_DURATION
                        : projectId === 'job_interview'
                          ? INTERVIEW_AUDIO_DURATION
                          : projectId === 'parrot_boss'
                            ? PARROT_AUDIO_DURATION
                            : projectId === 'elevator_rule'
                              ? ELEVATOR_AUDIO_DURATION
                              : projectId === 'brain_lie'
                                ? BRAIN_AUDIO_DURATION
                                : projectId === 'kid_protocol'
                                  ? KID_AUDIO_DURATION
                                  : DEFAULT_AUDIO_DURATION;
    setPhrases((prev) => realignPhrasesToAudio(prev, analysis, false, expectedDur));
  };

  const handleResetTimings = () => {
    pausePlayback();
    const base =
      projectId === 'long_yalan_gercek_tr'
        ? BRIGHT_LONG_YALAN_PHRASES
        : projectId === 'bright_telefon_sabah_tr'
        ? BRIGHT_TELEFON_SABAH_PHRASES
        : projectId === 'bright_anahtar_kayip_tr'
        ? BRIGHT_ANAHTAR_KAYIP_PHRASES
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? BRIGHT_SINIF_SIFIR_YUZ_PHRASES
        : projectId === 'bright_anne_esya_tr'
        ? BRIGHT_ANNE_ESYA_PHRASES
        : projectId === 'bright_toon_preview'
        ? BRIGHT_TOON_PREVIEW_PHRASES
        : projectId === 'tipik_spider_tr'
        ? TIPIK_SPIDER_TR_PHRASES
        : projectId === 'tipik_icecream_tr'
        ? TIPIK_ICECREAM_TR_PHRASES
        : projectId === 'forehead_trick_en'
        ? FOREHEAD_TRICK_PHRASES
        : projectId === 'tipik_cough_tr'
        ? TIPIK_COUGH_TR_PHRASES
        : projectId === 'tipik_guest_tr'
          ? TIPIK_GUEST_TR_PHRASES
        : projectId === 'two_monks_en'
          ? TWO_MONKS_EN_PHRASES
        : projectId === 'two_monks_tr'
          ? TWO_MONKS_TR_PHRASES
        : projectId === 'empty_boat_tr'
        ? EMPTY_BOAT_TR_PHRASES
        : projectId === 'empty_boat_en'
          ? EMPTY_BOAT_PHRASES
        : projectId === 'kintsugi_en'
          ? KINTSUGI_PHRASES
          : projectId === 'level_two'
            ? LEVEL_TWO_PHRASES
            : projectId === 'last_period_tr'
              ? LAST_PERIOD_TR_PHRASES
              : projectId === 'last_period'
                ? LAST_PERIOD_PHRASES
                : projectId === 'brain_tricks'
                  ? BRAIN_TRICKS_PHRASES
                  : projectId === 'movie_quiz'
                    ? MOVIE_QUIZ_PHRASES
                    : projectId === 'cinema_slap'
                      ? CINEMA_PHRASES
                      : projectId === 'cup_trick'
                        ? CUP_PHRASES
                        : projectId === 'job_interview'
                          ? INTERVIEW_PHRASES
                          : projectId === 'parrot_boss'
                            ? PARROT_PHRASES
                            : projectId === 'elevator_rule'
                              ? ELEVATOR_PHRASES
                              : projectId === 'brain_lie'
                                ? BRAIN_PHRASES
                                : projectId === 'kid_protocol'
                                  ? KID_PHRASES
                                  : INITIAL_PHRASES;
    const expectedDur =
      projectId === 'long_yalan_gercek_tr'
        ? LONG_YALAN_AUDIO_DURATION
        : projectId === 'bright_telefon_sabah_tr'
        ? BRIGHT_TELEFON_SABAH_AUDIO_DURATION
        : projectId === 'bright_anahtar_kayip_tr'
        ? BRIGHT_ANAHTAR_KAYIP_AUDIO_DURATION
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? BRIGHT_SINIF_SIFIR_YUZ_AUDIO_DURATION
        : projectId === 'bright_anne_esya_tr'
        ? BRIGHT_ANNE_ESYA_AUDIO_DURATION
        : projectId === 'bright_toon_preview'
        ? BRIGHT_TOON_PREVIEW_AUDIO_DURATION
        : projectId === 'tipik_spider_tr'
        ? TIPIK_SPIDER_TR_AUDIO_DURATION
        : projectId === 'tipik_icecream_tr'
        ? TIPIK_ICECREAM_TR_AUDIO_DURATION
        : projectId === 'forehead_trick_en'
        ? FOREHEAD_TRICK_AUDIO_DURATION
        : projectId === 'tipik_cough_tr'
        ? TIPIK_COUGH_TR_AUDIO_DURATION
        : projectId === 'tipik_guest_tr'
          ? TIPIK_GUEST_TR_AUDIO_DURATION
        : projectId === 'two_monks_en'
          ? TWO_MONKS_EN_AUDIO_DURATION
        : projectId === 'two_monks_tr'
          ? TWO_MONKS_TR_AUDIO_DURATION
        : projectId === 'empty_boat_tr'
          ? EMPTY_BOAT_TR_AUDIO_DURATION
        : projectId === 'empty_boat_en'
          ? EMPTY_BOAT_AUDIO_DURATION
        : projectId === 'kintsugi_en'
          ? KINTSUGI_AUDIO_DURATION
          : projectId === 'level_two'
            ? LEVEL_TWO_AUDIO_DURATION
            : projectId === 'last_period_tr'
              ? LAST_PERIOD_TR_AUDIO_DURATION
              : projectId === 'last_period'
                ? LAST_PERIOD_AUDIO_DURATION
                : projectId === 'brain_tricks'
                  ? BRAIN_TRICKS_AUDIO_DURATION
                  : projectId === 'movie_quiz'
                    ? MOVIE_QUIZ_AUDIO_DURATION
                    : projectId === 'cinema_slap'
                      ? CINEMA_AUDIO_DURATION
                      : projectId === 'cup_trick'
                        ? CUP_AUDIO_DURATION
                        : projectId === 'job_interview'
                          ? INTERVIEW_AUDIO_DURATION
                          : projectId === 'parrot_boss'
                            ? PARROT_AUDIO_DURATION
                            : projectId === 'elevator_rule'
                              ? ELEVATOR_AUDIO_DURATION
                              : projectId === 'brain_lie'
                                ? BRAIN_AUDIO_DURATION
                                : projectId === 'kid_protocol'
                                  ? KID_AUDIO_DURATION
                                  : DEFAULT_AUDIO_DURATION;
    if (analysis) {
      setPhrases(realignPhrasesToAudio(base, analysis, true, expectedDur));
    } else {
      setPhrases(base);
    }
  };

  const handlePhraseTimeEdit = (id: string, field: 'start' | 'end', valStr: string) => {
    const num = Number.parseFloat(valStr);
    if (Number.isNaN(num)) return;
    setPhrases((prev) =>
      prev.map((p) => {
        if (p.id !== id) return p;
        const clamped = Math.max(0, Math.min(duration, num));
        return {
          ...p,
          [field]: clamped,
          estimated: true,
        };
      })
    );
  };

  const handleExportMp4 = async (w: number, h: number) => {
    if (!narrationBufRef.current || !bedsRef.current) {
      setExportState({
        active: false,
        phase: 'error',
        currentFrame: 0,
        totalFrames: 0,
        percent: 0,
        message: 'MP4 oluşturmak için önce geçerli bir seslendirme dosyası yüklenmelidir.',
        resolutionLabel: `${w}×${h}`,
      });
      return;
    }

    pausePlayback();
    const ac = new AbortController();
    exportAbortRef.current = ac;
    const prefix =
      projectId === 'long_yalan_gercek_tr'
        ? 'yalanlarim-gercek-oldu-24-saat-16x9'
        : projectId === 'bright_telefon_sabah_tr'
        ? 'telefonla-sabahlayinca-turk-annesi-tr'
        : projectId === 'bright_anahtar_kayip_tr'
        ? 'annem-ben-gelip-bulursam-anahtar-tr'
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? 'sinif-birincisi-sifir-berkecan-yuz-tr'
        : projectId === 'bright_anne_esya_tr'
        ? 'annemin-esyasi-vs-benim-esyam-salon'
        : projectId === 'bright_toon_preview'
        ? 'yeni-kanal-isil-isil-stil-onizleme'
        : projectId === 'tipik_spider_tr'
        ? 'tipikbiz-orumcek-adam-turk-olsaydi-tr'
        : projectId === 'tipik_icecream_tr'
        ? 'tipikbiz-dondurma-kutusu-tuzagi-tr'
        : projectId === 'forehead_trick_en'
        ? 'brainsnap-forehead-trick-en'
        : projectId === 'tipik_cough_tr'
        ? 'tipikbiz-oksurunce-anne-tr'
        : projectId === 'tipik_guest_tr'
          ? 'tipikbiz-misafir-anne-tr'
        : projectId === 'two_monks_en'
          ? 'two-monks-zen-en'
        : projectId === 'two_monks_tr'
          ? 'iki-kesis-zen-tr'
        : projectId === 'empty_boat_tr'
          ? 'bos-tekne-taoizm-tr'
        : projectId === 'empty_boat_en'
          ? 'empty-boat-taoism-en'
        : projectId === 'kintsugi_en'
          ? 'kintsugi-golden-cracks-en'
          : projectId === 'level_two'
            ? 'brainsnap-level-2-attention-trap'
            : projectId === 'last_period_tr'
              ? 'son-adet-senaryosu-tr'
              : projectId === 'last_period'
                ? 'brainsnap-what-if-last-period-today'
                : projectId === 'brain_tricks'
                  ? 'brainsnap-only-1-percent-red-dot'
                  : projectId === 'movie_quiz'
                    ? 'only-1-percent-movie-quiz'
                    : projectId === 'cinema_slap'
                      ? 'sinema-kel-saplak-fikrasi'
                      : projectId === 'cup_trick'
                        ? 'hangi-bardakta-altin-var'
                        : projectId === 'job_interview'
                          ? 'kamu-kurumu-fikra'
                          : projectId === 'parrot_boss'
                            ? 'hocam-papagani-fikra'
                            : projectId === 'elevator_rule'
                              ? 'saat-03-14-asansor'
                              : projectId === 'brain_lie'
                                ? 'beynin-sana-yalan-soyluyor'
                                : projectId === 'kid_protocol'
                                  ? 'misafir-cocugu'
                                  : 'milyarder-ikiz-tuzagi';

    try {
      const blob = await exportVideoMP4({
        projectId,
        width: w,
        height: h,
        duration,
        phrases,
        narrationBuffer: narrationBufRef.current,
        beds: bedsRef.current,
        mix,
        signal: ac.signal,
        onProgress: setExportState,
      });
      triggerBlobDownload(blob, `${prefix}-${w}x${h}.mp4`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'MP4 dışa aktarma başarısız.';
      setExportState((prev) => ({
        ...prev,
        active: false,
        phase: ac.signal.aborted ? 'cancelled' : 'error',
        message: msg,
      }));
    } finally {
      exportAbortRef.current = null;
    }
  };

  const handleDownloadHtml = () => {
    const html = buildStandaloneHtml(phrases, duration, projectId);
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const prefix =
      projectId === 'long_yalan_gercek_tr'
        ? 'yalanlarim-gercek-oldu-24-saat-16x9'
        : projectId === 'bright_telefon_sabah_tr'
        ? 'telefonla-sabahlayinca-turk-annesi-tr'
        : projectId === 'bright_anahtar_kayip_tr'
        ? 'annem-ben-gelip-bulursam-anahtar-tr'
        : projectId === 'bright_sinif_sifir_yuz_tr'
        ? 'sinif-birincisi-sifir-berkecan-yuz-tr'
        : projectId === 'bright_anne_esya_tr'
        ? 'annemin-esyasi-vs-benim-esyam-salon'
        : projectId === 'bright_toon_preview'
        ? 'yeni-kanal-isil-isil-stil-onizleme'
        : projectId === 'tipik_spider_tr'
        ? 'tipikbiz-orumcek-adam-turk-olsaydi-tr'
        : projectId === 'tipik_icecream_tr'
        ? 'tipikbiz-dondurma-kutusu-tuzagi-tr'
        : projectId === 'forehead_trick_en'
        ? 'brainsnap-forehead-trick-en'
        : projectId === 'tipik_cough_tr'
        ? 'tipikbiz-oksurunce-anne-tr'
        : projectId === 'tipik_guest_tr'
          ? 'tipikbiz-misafir-anne-tr'
        : projectId === 'two_monks_en'
          ? 'two-monks-zen-en'
        : projectId === 'two_monks_tr'
          ? 'iki-kesis-zen-tr'
        : projectId === 'empty_boat_tr'
          ? 'bos-tekne-taoizm-tr'
        : projectId === 'empty_boat_en'
          ? 'empty-boat-taoism-en'
        : projectId === 'kintsugi_en'
          ? 'kintsugi-golden-cracks-en'
          : projectId === 'level_two'
            ? 'brainsnap-level-2-attention-trap'
            : projectId === 'last_period_tr'
              ? 'son-adet-senaryosu-tr'
              : projectId === 'last_period'
                ? 'brainsnap-what-if-last-period-today'
                : projectId === 'brain_tricks'
                  ? 'brainsnap-only-1-percent-red-dot'
                  : projectId === 'movie_quiz'
                    ? 'only-1-percent-movie-quiz'
                    : projectId === 'cinema_slap'
                      ? 'sinema-kel-saplak-fikrasi'
                      : projectId === 'cup_trick'
                        ? 'hangi-bardakta-altin-var'
                        : projectId === 'job_interview'
                          ? 'kamu-kurumu-fikra'
                          : projectId === 'parrot_boss'
                            ? 'hocam-papagani-fikra'
                            : projectId === 'elevator_rule'
                              ? 'saat-03-14-asansor'
                              : projectId === 'brain_lie'
                                ? 'beynin-sana-yalan-soyluyor'
                                : projectId === 'kid_protocol'
                                  ? 'misafir-cocugu'
                                  : 'milyarder-ikiz-tuzagi';
    triggerBlobDownload(blob, `${prefix}-studyo.html`);
  };

  const handleDownloadImage = async (imgUrl: string, filename: string) => {
    try {
      const resp = await fetch(imgUrl);
      if (resp.ok) {
        const blob = await resp.blob();
        if (blob.type.startsWith('image/') && blob.size > 1024) {
          triggerBlobDownload(blob, filename);
          return;
        }
      }
      // Fallback: re-encode via Image + Canvas as PNG/JPEG
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Görsel yüklenemedi.'));
        img.src = imgUrl;
      });
      const c = document.createElement('canvas');
      c.width = img.naturalWidth || stageW;
      c.height = img.naturalHeight || stageH;
      c.getContext('2d')!.drawImage(img, 0, 0);
      const outBlob = await new Promise<Blob | null>((res) =>
        c.toBlob((b) => res(b), 'image/jpeg', 0.95)
      );
      if (!outBlob) throw new Error('Görsel dosyası oluşturulamadı.');
      triggerBlobDownload(outBlob, filename);
    } catch (err) {
      setAudioError(
        err instanceof Error ? `Görsel indirilemedi: ${err.message}` : 'Görsel indirilemedi.'
      );
    }
  };

  const activePhraseIdx = useMemo(() => {
    for (let i = 0; i < phrases.length; i++) {
      if (currentTime < phrases[i].end) return i;
    }
    return phrases.length - 1;
  }, [phrases, currentTime]);

  const activePhrase = phrases[activePhraseIdx];

  return (
    <div className="min-h-screen bg-[#0e1015] text-[#f3f1eb] flex flex-col">
      {/* Top Bar Contract: 3 clean zones */}
      <header className="border-b border-neutral-800 bg-[#13161e] px-6 py-3.5">
        <div className="max-w-[1360px] mx-auto flex items-center justify-between gap-8">
          <span className="text-base font-bold tracking-tight whitespace-nowrap shrink-0">
            {projectId === 'long_yalan_gercek_tr'
              ? '24 Saat Yalan Kuralı · Okul Komedisi (3 Bölüm · 9 Dk · 16:9)'
              : projectId === 'bright_telefon_sabah_tr'
              ? 'Telefonla Gizlice Sabahlayınca Türk Annesi (6 Sahne · 25 sn)'
              : projectId === 'bright_anahtar_kayip_tr'
              ? '47 Yer Aradım Yok! Annem "Ben Gelip Bulursam" Dedi (7 Sahne · 33 sn)'
              : projectId === 'bright_sinif_sifir_yuz_tr'
              ? 'Sınıfın Birincisi 0, Uyuyan Berkecan 100 Aldı! (Sınıf · 7 Sahne)'
              : projectId === 'bright_anne_esya_tr'
              ? 'Annemin Eşyası vs Benim Eşyam (Salon · 8 Sahne)'
              : projectId === 'bright_toon_preview'
              ? 'Yeni Kanal · Işıl Işıl Çizim Motoru Önizleme (6 Sahne)'
              : projectId === 'tipik_spider_tr'
              ? 'TipikBiz · Örümcek Adam Türk Olsaydı! (Salon · TR)'
              : projectId === 'tipik_icecream_tr'
              ? 'TipikBiz · Dondurma Kutusu Tuzağı (Mutfak · TR)'
              : projectId === 'forehead_trick_en'
              ? 'BrainSnap · The Forehead Trick (Dark Psychology · EN)'
              : projectId === 'tipik_cough_tr'
              ? 'TipikBiz · Öksürünce Türk Annesi (TR)'
              : projectId === 'tipik_guest_tr'
                ? 'TipikBiz · Misafir Varken vs Gidince Anne (TR)'
              : projectId === 'two_monks_en'
                ? 'Life · Two Monks (Zen · EN)'
              : projectId === 'two_monks_tr'
                ? 'Hayat · İki Keşiş (Zen · TR)'
              : projectId === 'empty_boat_tr'
              ? 'Hayat · Boş Tekne (Taoizm · TR)'
              : projectId === 'empty_boat_en'
                ? 'Life · The Empty Boat (Taoism · EN)'
              : projectId === 'kintsugi_en'
                ? 'Life · Kintsugi: The Golden Cracks (EN)'
                : projectId === 'level_two'
                ? 'BrainSnap · Level 2 Attention Trap (EN)'
                : projectId === 'last_period_tr'
                ? 'Ya Bugün Dursaydı? · Son Adet Senaryosu (TR)'
                : projectId === 'last_period'
                  ? 'BrainSnap · What If It Stopped Today? (EN)'
                  : projectId === 'brain_tricks'
                    ? 'BrainSnap · Only 1% Catch All 4 Tricks (EN)'
                    : projectId === 'movie_quiz'
                      ? 'Only 1% Guess All 5 Movies (Global Quiz)'
                      : projectId === 'cinema_slap'
                        ? 'Sinema Kel Şaplak Fıkrası (Temel & Hasan)'
                        : projectId === 'cup_trick'
                          ? 'Hangi Bardakta Altın Var? (Dikkat Testi)'
                          : projectId === 'job_interview'
                            ? 'Kamu Kurumu Fıkrası (09:00 - 10:00)'
                            : projectId === 'parrot_boss'
                              ? 'Hocam Papağanı (100.000$ Fıkrası)'
                              : projectId === 'elevator_rule'
                                ? 'Saat 03:14 Asansör (Tek Kural)'
                                : projectId === 'brain_lie'
                                  ? 'Beynin Sana Yalan Söylüyor'
                                  : projectId === 'kid_protocol'
                                    ? 'Misafir Çocuğu Odaya Girince'
                                    : 'Milyarder İkiz Tuzağı'}
          </span>

          <nav className="hidden md:flex items-center gap-6 text-sm text-neutral-400">
            <button
              type="button"
              onClick={() => setActiveTab('timeline')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'timeline' ? 'text-[#f3f1eb] font-semibold' : 'hover:text-[#f3f1eb]'
              }`}
            >
              Sahne Zamanlaması
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('mix')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'mix' ? 'text-[#f3f1eb] font-semibold' : 'hover:text-[#f3f1eb]'
              }`}
            >
              Ses ve Miks
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('thumbnail')}
              className={`whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activeTab === 'thumbnail' ? 'text-[#f3f1eb] font-semibold' : 'hover:text-[#f3f1eb]'
              }`}
            >
              Kapak Görseli
            </button>
            <button
              type="button"
              onClick={handleDownloadHtml}
              className="whitespace-nowrap shrink-0 hover:text-[#f3f1eb] transition-colors cursor-pointer"
            >
              HTML İndir
            </button>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              disabled={exportState.active}
              onClick={() => {
                pausePlayback();
                onSwitchToProduction();
              }}
              className="px-3 py-2 text-xs font-semibold bg-[#1c212e] border border-neutral-700 text-neutral-200 rounded-lg hover:bg-[#252c3d] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Clapperboard className="w-3.5 h-3.5 text-[#e1b842]" />
              9 Dk Üretim Stüdyosu
            </button>
            <button
              type="button"
              disabled={exportState.active || audioStatus !== 'ready'}
              onClick={() => void handleExportMp4(stageW, stageH)}
              className="px-4 py-2 text-sm font-semibold bg-[#e1b842] text-[#18161b] rounded-lg hover:bg-[#ecc75b] disabled:opacity-45 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              MP4 İndir
            </button>
          </div>
        </div>
      </header>

      {/* Main Studio Grid */}
      <main
        className={`flex-1 max-w-[1440px] w-full mx-auto px-6 py-6 grid grid-cols-1 ${
          isHorizontal ? 'lg:grid-cols-[620px_1fr]' : 'lg:grid-cols-[390px_1fr]'
        } gap-7 items-start`}
      >
        {/* Left: Canvas Stage */}
        <section className="bg-[#13161e] border border-neutral-800 rounded-xl p-4 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs text-neutral-400 tabular-nums">
            <span>
              {isHorizontal ? 'Yatay Uzun Video (16:9) · 1920×1080' : 'Dikey Shorts · 1080×1920'}
            </span>
            <span>30 fps · {duration.toFixed(1)} sn</span>
          </div>

          <div className="bg-[#090b0f] border border-neutral-800 rounded-lg overflow-hidden flex justify-center">
            <canvas
              ref={canvasRef}
              width={stageW}
              height={stageH}
              className={
                isHorizontal
                  ? 'w-full aspect-video block'
                  : 'w-full max-w-[356px] aspect-[9/16] block'
              }
            />
          </div>

          <div className="text-xs text-neutral-300 leading-relaxed min-h-[2.5rem] border-t border-neutral-800 pt-2.5">
              <span className="text-[#e1b842] font-semibold">
              Sahne {activePhrase.shotId}/
              {projectId === 'long_yalan_gercek_tr'
                ? 36
                : projectId === 'bright_telefon_sabah_tr'
                ? 6
                : projectId === 'bright_anahtar_kayip_tr'
                ? 7
                : projectId === 'bright_sinif_sifir_yuz_tr'
                ? 7
                : projectId === 'bright_anne_esya_tr'
                ? 8
                : projectId === 'bright_toon_preview'
                ? 6
                : projectId === 'tipik_spider_tr'
                ? 8
                : projectId === 'tipik_icecream_tr'
                ? 8
                : projectId === 'forehead_trick_en'
                ? 8
                : projectId === 'tipik_cough_tr'
                ? 7
                : projectId === 'tipik_guest_tr'
                  ? 8
                : projectId === 'two_monks_en' ||
              projectId === 'two_monks_tr' ||
              projectId === 'empty_boat_tr' ||
              projectId === 'empty_boat_en' ||
              projectId === 'kintsugi_en'
                ? 15
                : projectId === 'level_two'
                  ? 14
                  : projectId === 'last_period_tr' || projectId === 'last_period'
                    ? 16
                    : projectId === 'brain_tricks'
                      ? 15
                      : projectId === 'movie_quiz'
                        ? 15
                        : projectId === 'cinema_slap'
                          ? 12
                          : projectId === 'cup_trick'
                            ? 13
                            : projectId === 'job_interview'
                              ? 12
                              : projectId === 'parrot_boss'
                                ? 11
                                : projectId === 'elevator_rule'
                                  ? 14
                                  : projectId === 'brain_lie'
                                    ? 12
                                    : projectId === 'kid_protocol'
                                      ? 9
                                      : 15}
            </span>
            <span aria-hidden="true"> · </span>
            <span>{activePhrase.phrase}</span>
          </div>
        </section>

        {/* Right: Controls, Audio Master, Timing Table & Exports */}
        <section className="flex flex-col gap-5">
          {/* Project Switcher Toolbar */}
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl px-4 py-3 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-neutral-400">Aktif Proje</span>
            <div className="flex flex-wrap items-center gap-1 bg-[#0e1015] p-1 rounded-lg border border-neutral-800">
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('long_yalan_gercek_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'long_yalan_gercek_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                🎬 24 Saat Yalan Kuralı (9:02 · 16:9 Uzun Video)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('bright_telefon_sabah_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'bright_telefon_sabah_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                📱 Telefonla Sabahlayınca · 99°C (25 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('bright_anahtar_kayip_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'bright_anahtar_kayip_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                🔑 Kayıp Anahtar · Mars & Anne (33 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('bright_sinif_sifir_yuz_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'bright_sinif_sifir_yuz_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                📝 Sınıf 0 vs 100 Testi (34 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('bright_anne_esya_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'bright_anne_esya_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                🔥 Annemin Eşyası vs Benim Eşyam (Salon · 24 sn)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('bright_toon_preview')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'bright_toon_preview'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                ✨ Yeni Kanal · Işıl Işıl Stil (18 sn Önizleme)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('tipik_spider_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'tipik_spider_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                TipikBiz · Örümcek Adam Türk (25 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('tipik_icecream_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'tipik_icecream_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                TipikBiz · Dondurma Kutusu (24 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('forehead_trick_en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'forehead_trick_en'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                BrainSnap · Forehead Trick (27 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('tipik_cough_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'tipik_cough_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                TipikBiz · Öksürünce Anne (22 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('tipik_guest_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'tipik_guest_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                TipikBiz · Misafir & Anne (25 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('two_monks_en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'two_monks_en'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Two Monks · Parşömen Stil (36 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('two_monks_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'two_monks_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                İki Keşiş · Parşömen Stil (37 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('empty_boat_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'empty_boat_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Boş Tekne · Parşömen Stil (59 sn · TR)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('empty_boat_en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'empty_boat_en'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Empty Boat · Parşömen Stil (45 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('kintsugi_en')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'kintsugi_en'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Kintsugi · Parşömen Stil (40 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('level_two')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'level_two'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                BrainSnap · Level 2 Trap (23 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('last_period_tr')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'last_period_tr'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                TR · Son Adet Senaryosu (56 sn)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('last_period')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'last_period'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                BrainSnap · What If Last Period? (60 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('brain_tricks')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'brain_tricks'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                BrainSnap · Red Dot 4 Tricks (34 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('movie_quiz')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'movie_quiz'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Only 1% Movie Quiz (55 sn · EN)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('cinema_slap')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'cinema_slap'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Sinema Kel Şaplak (48 sn · Diyalog)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('cup_trick')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'cup_trick'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Altın Bardak Dikkat Testi (26 sn · Loop)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('job_interview')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'job_interview'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Kamu Kurumu Fıkrası (64 sn · Altyazısız)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('parrot_boss')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'parrot_boss'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Hocam Papağanı (56 sn · Altyazısız)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('elevator_rule')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'elevator_rule'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Saat 03:14 Asansör (95 sn)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('brain_lie')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'brain_lie'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Beynin Sana Yalan Söylüyor (26 sn)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('kid_protocol')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'kid_protocol'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Misafir Çocuğu (29 sn)
              </button>
              <button
                type="button"
                disabled={exportState.active}
                onClick={() => setProjectId('twin_trap')}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  projectId === 'twin_trap'
                    ? 'bg-[#e1b842] text-[#18161b]'
                    : 'text-neutral-300 hover:text-white'
                }`}
              >
                Milyarder İkiz Tuzağı (70 sn)
              </button>
            </div>
            {(projectId === 'tipik_icecream_tr' || projectId === 'tipik_guest_tr') && (
              <div className="w-full pt-2 mt-1 border-t border-neutral-800/80 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs text-neutral-400">TipikBiz Karakter Stili</span>
                <div className="flex items-center gap-1 bg-[#0e1015] p-1 rounded-lg border border-neutral-800">
                  <button
                    type="button"
                    disabled={exportState.active}
                    onClick={() => {
                      setTipikCharacterStyle('classic');
                      setTipikCharStyle('classic');
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      tipikCharStyle === 'classic'
                        ? 'bg-[#e1b842] text-[#18161b]'
                        : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    Klasik TipikBiz
                  </button>
                  <button
                    type="button"
                    disabled={exportState.active}
                    onClick={() => {
                      setTipikCharacterStyle('slim');
                      setTipikCharStyle('slim');
                    }}
                    className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                      tipikCharStyle === 'slim'
                        ? 'bg-[#e1b842] text-[#18161b]'
                        : 'text-neutral-300 hover:text-white'
                    }`}
                  >
                    Yeni İnce Stil (Slim 2D)
                  </button>
                </div>
              </div>
            )}
          </div>
          {/* Transport & Audio Master Bar */}
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleTogglePlay}
                  disabled={exportState.active}
                  className="px-4 py-2 bg-[#e1b842] text-[#18161b] font-semibold text-sm rounded-lg hover:bg-[#ecc75b] disabled:opacity-45 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {isPlaying ? 'Duraklat' : 'Oynat'}
                </button>

                <button
                  type="button"
                  onClick={handleRestart}
                  disabled={exportState.active}
                  className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-sm font-medium rounded-lg hover:bg-[#242b3b] disabled:opacity-45 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Baştan Başlat
                </button>

                <button
                  type="button"
                  onClick={() => setMix((m) => ({ ...m, muted: !m.muted }))}
                  className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-sm font-medium rounded-lg hover:bg-[#242b3b] inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  {mix.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  {mix.muted ? 'Sesi Aç' : 'Sesi Kapat'}
                </button>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="audio/*,.mp3,.wav,.m4a"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  disabled={exportState.active}
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-sm font-medium rounded-lg hover:bg-[#242b3b] disabled:opacity-45 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
                >
                  <Upload className="w-4 h-4" />
                  Ses Dosyasını Değiştir
                </button>
              </div>
            </div>

            {/* Seek Slider */}
            <div className="flex items-center gap-3">
              <input
                type="range"
                aria-label="Zaman çizelgesi"
                min={0}
                max={duration}
                step={0.03}
                value={currentTime}
                disabled={exportState.active}
                onChange={(e) => handleSeek(Number.parseFloat(e.target.value))}
                className="flex-1 accent-[#e1b842] cursor-pointer"
              />
              <span className="text-xs text-neutral-300 tabular-nums whitespace-nowrap">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            {/* Audio Status Line */}
            {audioStatus === 'loading' && (
              <div className="text-xs text-neutral-300 bg-[#1a1f2b] border border-neutral-800 rounded-lg px-3 py-2">
                Seslendirme dosyası çözümleniyor ve konuşma aralıkları analiz ediliyor...
              </div>
            )}
            {audioStatus === 'ready' && (
              <div className="text-xs text-neutral-300 bg-[#1a1f2b] border border-neutral-800 rounded-lg px-3 py-2 flex flex-wrap items-center justify-between gap-2 tabular-nums">
                <span>
                  Ses hazır: {audioName} · {analysis?.duration.toFixed(2)} sn ·{' '}
                  {analysis?.intervals.length ?? 0} konuşma bloğu
                </span>
                <span>
                  {projectId === 'long_yalan_gercek_tr'
                    ? '36 sahne · 40 bölüm'
                    : projectId === 'bright_telefon_sabah_tr'
                    ? '6 sahne · 6 cümle'
                    : projectId === 'bright_anahtar_kayip_tr'
                    ? '7 sahne · 7 cümle'
                    : projectId === 'bright_sinif_sifir_yuz_tr'
                    ? '7 sahne · 7 cümle'
                    : projectId === 'bright_anne_esya_tr'
                    ? '8 sahne · 8 cümle'
                    : projectId === 'bright_toon_preview'
                    ? '6 sahne · stil vitrini'
                    : projectId === 'tipik_spider_tr'
                    ? '8 sahne · 8 cümle'
                    : projectId === 'tipik_icecream_tr'
                    ? '8 sahne · 8 cümle'
                    : projectId === 'forehead_trick_en'
                    ? '8 sahne · 8 cümle'
                    : projectId === 'tipik_cough_tr'
                    ? '7 sahne · 7 cümle'
                    : projectId === 'tipik_guest_tr'
                      ? '8 sahne · 8 cümle'
                    : projectId === 'two_monks_en' ||
                  projectId === 'two_monks_tr' ||
                  projectId === 'empty_boat_tr' ||
                  projectId === 'empty_boat_en' ||
                  projectId === 'kintsugi_en'
                    ? '15 sahne · 15 cümle'
                    : projectId === 'level_two'
                      ? '14 sahne · 14 cümle'
                      : projectId === 'last_period_tr' || projectId === 'last_period'
                      ? '16 sahne · 16 cümle'
                    : projectId === 'brain_tricks'
                      ? '15 sahne · 15 cümle'
                    : projectId === 'movie_quiz'
                      ? '15 sahne · 15 cümle'
                      : projectId === 'cinema_slap'
                        ? '12 sahne · 12 cümle'
                        : projectId === 'cup_trick'
                          ? '13 sahne · 13 cümle'
                          : projectId === 'job_interview'
                            ? '12 sahne · 12 cümle'
                            : projectId === 'parrot_boss'
                              ? '11 sahne · 11 cümle'
                              : projectId === 'elevator_rule'
                                ? '14 sahne · 14 cümle'
                                : projectId === 'brain_lie'
                                  ? '12 sahne · 12 cümle'
                                  : projectId === 'kid_protocol'
                                    ? '9 sahne · 11 cümle'
                                    : '15 sahne · 18 cümle'}{' '}
                  senkronize
                </span>
              </div>
            )}
            {audioStatus === 'error' && audioError && (
              <div className="text-xs text-red-200 bg-red-950/50 border border-red-800 rounded-lg px-3 py-2 flex items-center justify-between gap-3">
                <span>{audioError}</span>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1 bg-red-900/70 rounded text-white font-medium whitespace-nowrap cursor-pointer"
                >
                  Yeniden Seç
                </button>
              </div>
            )}
          </div>

          {/* Export Actions Card */}
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-sm font-semibold text-[#f3f1eb]">Video ve HTML Dışa Aktarma</h2>
                <p className="text-xs text-neutral-400 mt-0.5">
                  Orijinal seslendirme korunur; müzik ve ses efektleri mikslenerek MP4 üretilir.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={exportState.active || audioStatus !== 'ready'}
                  onClick={() => void handleExportMp4(stageW, stageH)}
                  className="px-3.5 py-2 bg-[#e1b842] text-[#18161b] text-xs font-semibold rounded-lg hover:bg-[#ecc75b] disabled:opacity-45 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  MP4 İndir ({stageW}×{stageH})
                </button>
                <button
                  type="button"
                  disabled={exportState.active || audioStatus !== 'ready'}
                  onClick={() => void handleExportMp4(draftW, draftH)}
                  className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-xs font-semibold rounded-lg hover:bg-[#242b3b] disabled:opacity-45 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  720p Taslak MP4 ({draftW}×{draftH})
                </button>
                <button
                  type="button"
                  disabled={exportState.active}
                  onClick={handleDownloadHtml}
                  className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-xs font-semibold rounded-lg hover:bg-[#242b3b] disabled:opacity-45 inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  HTML İndir
                </button>
              </div>
            </div>

            {exportState.phase !== 'idle' && (
              <div
                className={`rounded-lg px-3.5 py-2.5 text-xs border flex flex-col gap-2 ${
                  exportState.phase === 'error'
                    ? 'bg-red-950/40 border-red-800 text-red-200'
                    : 'bg-[#1a1f2b] border-neutral-800 text-neutral-200'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="tabular-nums">
                    [{exportState.resolutionLabel}] {exportState.message}
                  </span>
                  {exportState.active && (
                    <button
                      type="button"
                      onClick={() => exportAbortRef.current?.abort()}
                      className="px-2.5 py-1 bg-neutral-800 hover:bg-neutral-700 rounded text-xs inline-flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      İptal Et
                    </button>
                  )}
                </div>
                {exportState.active && (
                  <div className="w-full h-1.5 bg-neutral-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#e1b842] transition-all duration-150"
                      style={{ width: `${exportState.percent}%` }}
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Tabbed Workspace: Phrase Timing Table OR Mix Controls */}
          <div className="bg-[#13161e] border border-neutral-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
              <div className="flex items-center gap-1 bg-[#0e1015] p-1 rounded-lg border border-neutral-800">
                <button
                  type="button"
                  onClick={() => setActiveTab('timeline')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    activeTab === 'timeline'
                      ? 'bg-[#1f2533] text-[#f3f1eb]'
                      : 'text-neutral-400 hover:text-[#f3f1eb]'
                  }`}
                >
                  Cümle Zamanlama Tablosu
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('mix')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    activeTab === 'mix'
                      ? 'bg-[#1f2533] text-[#f3f1eb]'
                      : 'text-neutral-400 hover:text-[#f3f1eb]'
                  }`}
                >
                  Müzik & Efekt Ayarları
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('thumbnail')}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                    activeTab === 'thumbnail'
                      ? 'bg-[#1f2533] text-[#f3f1eb]'
                      : 'text-neutral-400 hover:text-[#f3f1eb]'
                  }`}
                >
                  Kapak Görseli ({isHorizontal ? '16:9' : '9:16'})
                </button>
              </div>

              {activeTab === 'timeline' && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleRealignFromSpeech}
                    disabled={!analysis || exportState.active}
                    className="px-3 py-1.5 bg-[#1c212e] border border-neutral-700 text-xs font-medium rounded-lg hover:bg-[#242b3b] disabled:opacity-45 inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Sesten Yeniden Hizala
                  </button>
                  <button
                    type="button"
                    onClick={handleResetTimings}
                    disabled={exportState.active}
                    className="px-3 py-1.5 bg-[#1c212e] border border-neutral-700 text-xs font-medium rounded-lg hover:bg-[#242b3b] disabled:opacity-45 cursor-pointer"
                  >
                    Varsayılana Dön
                  </button>
                </div>
              )}
            </div>

            {activeTab === 'timeline' ? (
              <div className="max-h-[360px] overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="text-neutral-400 border-b border-neutral-800">
                      <th className="py-2 pr-3 font-medium">Sahne</th>
                      <th className="py-2 pr-3 font-medium">Anlatım Cümlesi</th>
                      <th className="py-2 px-2 font-medium text-right">Başlangıç</th>
                      <th className="py-2 pl-2 font-medium text-right">Bitiş</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-800/70">
                    {phrases.map((p, idx) => {
                      const active = idx === activePhraseIdx;
                      return (
                        <tr
                          key={p.id}
                          onClick={() => handleSeek(p.start + 0.01)}
                          className={`cursor-pointer transition-colors ${
                            active ? 'bg-[#e1b842]/10' : 'hover:bg-neutral-800/40'
                          }`}
                        >
                          <td className="py-2 pr-3 whitespace-nowrap tabular-nums text-neutral-400">
                            {p.shotId}
                          </td>
                          <td className={`py-2 pr-3 ${active ? 'text-[#f2c14e] font-medium' : 'text-neutral-200'}`}>
                            {p.phrase}
                            {p.estimated && (
                              <span className="text-[11px] text-neutral-500 ml-2">(tahmini)</span>
                            )}
                          </td>
                          <td
                            className="py-2 px-2 text-right tabular-nums"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="number"
                              step="0.1"
                              value={p.start}
                              onChange={(e) => handlePhraseTimeEdit(p.id, 'start', e.target.value)}
                              className="w-16 bg-[#0e1015] border border-neutral-700 rounded px-1.5 py-1 text-right text-xs tabular-nums"
                            />
                          </td>
                          <td
                            className="py-2 pl-2 text-right tabular-nums"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="number"
                              step="0.1"
                              value={p.end}
                              onChange={(e) => handlePhraseTimeEdit(p.id, 'end', e.target.value)}
                              className="w-16 bg-[#0e1015] border border-neutral-700 rounded px-1.5 py-1 text-right text-xs tabular-nums"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : activeTab === 'mix' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="bg-[#0e1015] border border-neutral-800 rounded-lg p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">Gerilim Müziği</span>
                    <button
                      type="button"
                      onClick={() => setMix((m) => ({ ...m, musicEnabled: !m.musicEnabled }))}
                      className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                        mix.musicEnabled
                          ? 'bg-[#e1b842] text-[#18161b]'
                          : 'bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      {mix.musicEnabled ? 'Açık' : 'Kapalı'}
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400">Seviye</span>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={mix.musicVolume}
                      onChange={(e) =>
                        setMix((m) => ({ ...m, musicVolume: Number.parseFloat(e.target.value) }))
                      }
                      className="flex-1 accent-[#e1b842]"
                    />
                    <span className="tabular-nums w-10 text-right">
                      {Math.round(mix.musicVolume * 100)}%
                    </span>
                  </div>
                </div>

                <div className="bg-[#0e1015] border border-neutral-800 rounded-lg p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm">Ses Efektleri (Foley)</span>
                    <button
                      type="button"
                      onClick={() => setMix((m) => ({ ...m, sfxEnabled: !m.sfxEnabled }))}
                      className={`px-2.5 py-1 rounded font-medium cursor-pointer ${
                        mix.sfxEnabled
                          ? 'bg-[#e1b842] text-[#18161b]'
                          : 'bg-neutral-800 text-neutral-300'
                      }`}
                    >
                      {mix.sfxEnabled ? 'Açık' : 'Kapalı'}
                    </button>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-neutral-400">Seviye</span>
                    <input
                      type="range"
                      min={0}
                      max={1.5}
                      step={0.05}
                      value={mix.sfxVolume}
                      onChange={(e) =>
                        setMix((m) => ({ ...m, sfxVolume: Number.parseFloat(e.target.value) }))
                      }
                      className="flex-1 accent-[#e1b842]"
                    />
                    <span className="tabular-nums w-10 text-right">
                      {Math.round(mix.sfxVolume * 100)}%
                    </span>
                  </div>
                </div>
              </div>
            ) : projectId === 'elevator_rule' ? (
              <div className="flex flex-col sm:flex-row items-start gap-5 text-xs">
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold text-[#f3f1eb]">
                    Shorts / Reels Kapak Görseli (9:16)
                  </h3>
                  <p className="text-neutral-400 leading-relaxed max-w-md">
                    İsterseniz mevcut sahnedeki herhangi bir 9:16 kareyi anında PNG kapak olarak indirebilir veya isterseniz bu bölüm için özel yazılı 9:16 kapak hazırlayabiliriz.
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        const c = canvasRef.current;
                        if (!c) return;
                        c.toBlob((blob) => {
                          if (blob)
                            triggerBlobDownload(blob, 'saat-03-14-asansor-kare-kapak.png');
                        }, 'image/png');
                      }}
                      className="px-3.5 py-2 bg-[#e1b842] text-[#18161b] text-xs font-semibold rounded-lg hover:bg-[#ecc75b] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Mevcut Sahneyi Kapak İndir (PNG)
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-start gap-5 text-xs">
                <div
                  className={`${
                    isHorizontal ? 'w-72 aspect-video' : 'w-44 aspect-[9/16]'
                  } rounded-lg overflow-hidden border border-neutral-800 bg-[#090b0f] shrink-0`}
                >
                  <img
                    src={
                      projectId === 'long_yalan_gercek_tr'
                        ? yalanGercekOlduThumbUrl
                        : projectId === 'bright_telefon_sabah_tr'
                        ? telefonSabahThumbTitledUrl
                        : projectId === 'bright_anahtar_kayip_tr'
                        ? anahtarKayipThumbTitledUrl
                        : projectId === 'bright_sinif_sifir_yuz_tr'
                        ? sinifSifirYuzThumbTitledUrl
                        : projectId === 'bright_anne_esya_tr'
                        ? anneEsyaThumbTitledUrl
                        : projectId === 'bright_toon_preview'
                        ? brightToonThumbTitledUrl
                        : projectId === 'tipik_spider_tr'
                        ? tipikSpiderThumbTitledUrl
                        : projectId === 'tipik_icecream_tr'
                        ? tipikIceCreamThumbTitledUrl
                        : projectId === 'forehead_trick_en'
                        ? foreheadTrickThumbTitledUrl
                        : projectId === 'tipik_cough_tr'
                        ? tipikCoughThumbTitledUrl
                        : projectId === 'tipik_guest_tr'
                        ? tipikGuestThumbTitledUrl
                        : projectId === 'two_monks_en'
                        ? twoMonksEnThumbTitledUrl
                        : projectId === 'two_monks_tr'
                          ? twoMonksTrThumbTitledUrl
                          : projectId === 'empty_boat_tr'
                            ? emptyBoatTrThumbTitledUrl
                            : projectId === 'empty_boat_en'
                              ? emptyBoatThumbTitledUrl
                              : projectId === 'kintsugi_en'
                                ? kintsugiThumbTitledUrl
                                : projectId === 'level_two'
                                  ? levelTwoThumbTitledUrl
                                  : projectId === 'last_period_tr'
                                    ? lastPeriodTrThumbTitledUrl
                                    : projectId === 'last_period'
                                      ? lastPeriodThumbTitledUrl
                                      : projectId === 'brain_tricks'
                                        ? brainTricksThumbTitledUrl
                                        : projectId === 'movie_quiz'
                                          ? movieQuizThumbTitledUrl
                                          : projectId === 'cinema_slap'
                                            ? cinemaThumbTitledUrl
                                            : projectId === 'cup_trick'
                                              ? cupThumbTitledUrl
                                              : projectId === 'job_interview'
                                                ? interviewThumbTitledUrl
                                                : projectId === 'parrot_boss'
                                                  ? parrotThumbTitledUrl
                                                  : projectId === 'brain_lie'
                                                    ? brainThumbTitledUrl
                                                    : projectId === 'kid_protocol'
                                                      ? kidThumbTitledUrl
                                                      : thumbTitledUrl
                    }
                    alt={
                      projectId === 'long_yalan_gercek_tr'
                        ? 'YALANIM GERÇEK OLDU! · 24 Saat Okul Komedisi 16:9 Kapak'
                        : projectId === 'bright_telefon_sabah_tr'
                        ? 'ÖLÜ TAKLİDİ YAPTI AMA 99 DERECE TELEFON ELE VERDİ 9:16 Kapak Görseli'
                        : projectId === 'bright_anahtar_kayip_tr'
                        ? '47 YER ARADI YOK! 00:00DA YAKASINDAYDI! 9:16 Kapak Görseli'
                        : projectId === 'bright_sinif_sifir_yuz_tr'
                        ? 'BİRİNCİYE 0 ❌ UYUYANA 100 💯?! 9:16 Okuma Testi Kapak Görseli'
                        : projectId === 'bright_anne_esya_tr'
                        ? 'ANNEMİN EŞYASI vs BENİM EŞYAM! 9:16 Salon Komedi Kapak Görseli'
                        : projectId === 'bright_toon_preview'
                        ? 'YENİ KANAL STİLİ · Işıl Işıl Çizim Motoru 9:16 kapak görseli'
                        : projectId === 'tipik_spider_tr'
                        ? 'ÖRÜMCEK ADAM TÜRK OLSAYDI! / BABANA SOR! · TipikBiz 9:16 kapak görseli'
                        : projectId === 'tipik_icecream_tr'
                        ? 'DONDURMA DİYE AÇTIM... İÇİNDEN ÇIKANA BAK! · TipikBiz 9:16 kapak görseli'
                        : projectId === 'forehead_trick_en'
                        ? 'NEVER LOOK DOWN! 1 INCH ABOVE · BrainSnap Dark Psychology 9:16 cover'
                        : projectId === 'tipik_cough_tr'
                        ? 'ANNEMİN YANINDA ÖKSÜRÜNCE... 2 SANİYE SONRA · 9:16 komedi kapak görseli'
                        : projectId === 'tipik_guest_tr'
                        ? 'MİSAFİR VARKEN vs GİDİNCE! · TipikBiz 9:16 komedi kapak görseli'
                        : projectId === 'two_monks_en'
                        ? 'Why are you still carrying it? · Two Monks parchment 9:16 cover'
                        : projectId === 'two_monks_tr'
                          ? 'Onu hâlâ sırtında mı taşıyorsun? · İki Keşiş parşömen 9:16 kapak görseli'
                          : projectId === 'empty_boat_tr'
                            ? 'Kimse aslında sana karşı değil · Boş Tekne parşömen 9:16 kapak görseli'
                            : projectId === 'empty_boat_en'
                              ? 'Why nobody is actually against you · Empty Boat parchment 9:16 cover'
                              : projectId === 'kintsugi_en'
                                ? 'Mending a broken bowl with gold · Kintsugi parchment 9:16 cover'
                                : projectId === 'level_two'
                                  ? 'LEVEL 2: 99% FAIL! BrainSnap attention trap 9:16 cover'
                                  : projectId === 'last_period_tr'
                                    ? 'SON ADET BUGÜN OLSA?! yazılı 9:16 Shorts ve Reels kapak görseli'
                                    : projectId === 'last_period'
                                      ? 'WHAT IF IT STOPPED TODAY?! BrainSnap 9:16 cover'
                                      : projectId === 'brain_tricks'
                                        ? 'Only 1% Catch All 4 Tricks! BrainSnap Red Dot 9:16 cover'
                                        : projectId === 'movie_quiz'
                                          ? 'Only 1% Get 5/5! Guess The Movie 9:16 vertical Shorts cover'
                                          : projectId === 'cinema_slap'
                                            ? "5.000 TL'ye Ensesine Şap! yazılı 9:16 sinema fıkrası kapak görseli"
                                            : projectId === 'cup_trick'
                                              ? 'Sadece %5 Görüyor! Altın Hangi Bardakta? yazılı 9:16 dikkat testi kapak görseli'
                                              : projectId === 'job_interview'
                                                ? "Saat 9 Değil... 10'da Gel! yazılı 9:16 kamu kurumu mülakat kapak görseli"
                                                : projectId === 'parrot_boss'
                                                  ? '100.000$ Papağan Diğerleri Hocam Diyor yazılı 9:16 kapak görseli'
                                                  : projectId === 'brain_lie'
                                                    ? 'Beynin Sana Yalan Söylüyor yazılı 9:16 kapak görseli'
                                                    : projectId === 'kid_protocol'
                                                      ? 'Misafir Çocuğu Oyun Var mı yazılı 9:16 kapak görseli'
                                                      : 'Milyarder İkiz Tuzağı yazılı 9:16 kapak görseli'
                    }
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-3">
                  <h3 className="text-sm font-semibold text-[#f3f1eb]">
                    {isHorizontal
                      ? 'YouTube Uzun Video Kapağı (16:9)'
                      : 'Shorts / Reels Kapak Görseli (9:16)'}
                  </h3>
                  <p className="text-neutral-400 leading-relaxed max-w-md">
                    {projectId === 'long_yalan_gercek_tr'
                      ? 'Kapı eşiğinde şoke olmuş Mert (“BABAM GELİYOR?!”), sınıfa giren baba, 23:59:59 sayacı ve “YALANIM GERÇEK OLDU!” başlığıyla @IfCatch tarzı 16:9 YouTube uzun video kapağı.'
                      : projectId === 'bright_telefon_sabah_tr'
                      ? 'Mert ve Can’ın 23:30’dan sabah 07:00’a kadar yorgan altında gizlice telefon oynayıp ölü taklidi yaptığı ama 00:00’dan beri yastık altında parlayan 99°C fırın gibi telefonla anneye yakalandığı komedinin 9:16 kapağı.'
                      : projectId === 'bright_anahtar_kayip_tr'
                      ? 'Mert’in 47 yer, çamaşır makinesi, uydu haritası ve Mars’ta bile aradığı anahtarın 00:00’dan beri kendi yakasında sallandığı anne ters köşeli komedinin 9:16 kapak görseli.'
                      : projectId === 'bright_sinif_sifir_yuz_tr'
                      ? 'Sınıfın birincisi Mert’in 0, bütün yıl sırada uyuyan Berkecan’ın 100 aldığı okuma testi komedisinin 9:16 kapağı: üstte “BİRİNCİYE 0 ❌ / UYUYANA 100 💯?!” başlığı, altta 0 ve 100 yazılı sınav kağıtlarıyla şoke olan Mert ve mışıl mışıl uyuyan Berkecan.'
                      : projectId === 'bright_anne_esya_tr'
                      ? 'Yeni ışıl ışıl 2D çizim motoruyla Türk salonunda geçen Anne–Çocuk–Misafir Çocuğu komedisinin 9:16 kapağı: üstte “ANNEMİN EŞYASI vs BENİM EŞYAM! 🩴” başlığı ve 100.000 TL vs KIRILDI karşılaştırması, altta kırmızı terlikli öfkeli anne, terleyen Mert ve sinsi misafir çocuğu.'
                      : projectId === 'bright_toon_preview'
                      ? 'Yeni kanal için hazırlanan özgün “Işıl Işıl Çocuksu 2D” çizim motorunun 9:16 kapak örneği: büyük parlak gözler, pembe yanak allıkları ve akıcı mimiklerle Mert ve Defne.'
                      : projectId === 'tipik_spider_tr'
                      ? 'Üstte sarı-beyaz “ÖRÜMCEK ADAM / TÜRK OLSAYDI! / BABANA SOR! 🩴” başlığı, önde terleyen Örümcek Çocuk ile beyaz içlikli ve elinde kırmızı terlik tutan öfkeli anne, arkada banka soygunu veren TV ekranıyla 9:16 kapak görseli.'
                      : projectId === 'tipik_icecream_tr'
                      ? 'Üstte sarı-beyaz “DONDURMA DİYE AÇTIM... / İÇİNDEN ÇIKANA BAK! 😭” başlığı, önde dondurma kabından yeşil yaprak sarma ve salça çıkınca şoke olan mavi kapüşonlu çocuk, arkada mutfak kapısında elinde terlikle öfkeyle bakan turkuaz kazaklı anneyle 9:16 kapak görseli.'
                      : projectId === 'forehead_trick_en'
                      ? 'Üstte sarı-beyaz “NEVER LOOK DOWN! / 1 INCH ABOVE” başlığı, solda elleri cebinde sakin çöp adamın gözünden sağdaki iri yarı zorbanın alnına (gözlerin tam 1 inç üstüne) kilitlenen kırmızı hedef nişangahı ve terleyen zorba çizimiyle BrainSnap 9:16 kapak görseli.'
                      : projectId === 'tipik_cough_tr'
                      ? 'Üst karede salonda öksüren çocuk ve parmak sallayıp bağıran anne, alt karede ise “2 SANİYE SONRA 🧣” şeridi altında bere, atkı, kareli battaniye ve sıcak kupalarıyla bezgin halde oturan iki kardeş ve üstte “ANNEMİN YANINDA ÖKSÜRÜNCE...” başlığı yer alan 9:16 kapak görseli.'
                      : projectId === 'tipik_guest_tr'
                      ? 'Üstte dev “MİSAFİR VARKEN vs GİDİNCE!” başlığı, sol yarıda çay tepsisi ve altın haleyle gülümseyen melek anne, sağ yarıda ise kırmızı komedi efektleri altında elinde terlikle kovalayan öfkeli anne ve panik içindeki çocuk çizimiyle 9:16 kapak görseli.'
                      : projectId === 'two_monks_en'
                      ? 'Sıcak parşömen kağıdı üzerinde “LIFE · ZEN” ve altın vurgulu “Why are you still carrying it?” başlığı, ortada sırtındaki ağır taş yüküyle yürüyen sade mürekkep keşiş çizimiyle 9:16 İngilizce kapak görseli.'
                      : projectId === 'two_monks_tr'
                        ? 'Sıcak parşömen kağıdı üzerinde “HAYAT · ZEN” ve altın vurgulu “Onu hâlâ sırtında mı taşıyorsun?” başlığı, ortada sırtındaki ağır taş yüküyle yürüyen sade mürekkep keşiş çizimiyle 9:16 Türkçe kapak görseli.'
                        : projectId === 'empty_boat_tr'
                          ? 'Sıcak parşömen kağıdı üzerinde “HAYAT · TAOİZM” ve altın vurgulu “Kimse aslında sana karşı değil” başlığı, ortada sislerin arasından beliren altın ışıklı boş ahşap tekne çizimiyle 9:16 Türkçe kapak görseli.'
                          : projectId === 'empty_boat_en'
                            ? 'Sıcak parşömen kağıdı üzerinde “LIFE · TAOISM” ve altın vurgulu “Why nobody is actually against you” başlığı, ortada sisli suda süzülen altın ışıklı boş ahşap sandal çizimiyle 9:16 kapak görseli.'
                            : projectId === 'kintsugi_en'
                              ? 'Sıcak parşömen kağıdı dokusu üzerinde üstte “LIFE · KINTSUGI” ve altın vurgulu “Mending a broken bowl with gold” başlığı, ortada ise altın çatlaklarla onarılmış sade mürekkep çay kâsesi çizimi yer alan 9:16 kapak görseli.'
                              : projectId === 'level_two'
                                ? 'Üstte dev "LEVEL 2: 99% FAIL!" başlığı, ortada maviden kırmızıya dönen zıplayan top ve "BLIND" tabelası, solda kaybolan güvenliğin hayalet silueti, sağda elması çalan hırsız ile 9:16 BrainSnap Level 2 kapak görseli.'
                                : projectId === 'last_period_tr'
                                  ? 'Üstte konfeti ve kutlama yapan kadın karakter, ortada parlayan Dünya, altta ise %0 doğum oranı grafiğini görünce şoke olan doktor ve kilitli okul kapısıyla “SON ADET BUGÜN OLSA?!” başlıklı dikkat çekici 9:16 Türkçe kapak görseli.'
                                  : projectId === 'last_period'
                                    ? 'Üstte konfeti ve kutlama yapan kadın karakter, ortada parlayan Dünya, altta ise %0 doğum oranı grafiğini görünce şoke olan doktor ve kilitli okul kapısıyla “WHAT IF IT STOPPED… TODAY?!” başlıklı 9:16 BrainSnap kapak görseli.'
                                    : projectId === 'brain_tricks'
                                      ? 'Üstte dev "ONLY 1% CATCH / ALL 4 TRICKS!" başlığı, merkezde kırmızı odak noktası ve maviden altına dönen kapüşonlusuyla zıplayan çöp adam, kırmızı halkalı pembe T-Rex, köpekbalığı akvaryumu ve astronotla 9:16 BrainSnap dikkat testi kapağı.'
                                      : projectId === 'movie_quiz'
                                        ? 'Üstte dev "ONLY 1% GET 5/5! / GUESS THE MOVIE" başlığı, merkezde şok olmuş takım elbiseli sunucu çöp adam ve dört köşede okyanus gemisi, kurşun sahnesi, pembe tulumlu muhafız, çöl karavanı ile topacın yer aldığı 9:16 global quiz kapağı.'
                                        : projectId === 'cinema_slap'
                                          ? 'Üstte "5.000 TL\'YE ENSESİNE ŞAP!" başlığı, sinema projektörü ışığı altında boynunda kırmızı el iziyle öfkeyle dönen iri yarı kel adam, arkasında şaplağı yapıştıran kasketli Temel ve elindeki paralarla sırıtan adamın yer aldığı 9:16 kapak görseli.'
                                          : projectId === 'cup_trick'
                                            ? 'Üstte "SADECE %5 GÖRÜYOR! / ALTIN HANGİ BARDAKTA?" başlığı, kırmızı halkalarla işaretlenmiş mavi-kırmızı gömlek, kaybolan bıyık ve el sallayan turuncu kedi tablosuyla yeşil çuha masadaki 3 kırmızı bardak ve parlayan altın paranın yer aldığı 9:16 kapak görseli.'
                                            : projectId === 'job_interview'
                                              ? 'Üstte "SAAT 9 DEĞİL... 10\'DA GEL!" başlığı, duvar saatinde kırmızı çarpılı 09:00 ve altın halkalı 10:00, elinde çay bardağıyla sırıtan müdür ve RED! damgalı dosyalar önünde şoke olmuş CV sahibi çöp adamın yer aldığı 9:16 kapak görseli.'
                                              : projectId === 'parrot_boss'
                                                ? 'Üstte güneş gözlüklü 100.000$ patron papağan, altta 10.000$, 20.000$ ve 30.000$ etiketli üç papağan ile şok olmuş müşteri çöp adamın yer aldığı “100.000$ PAPAĞAN! / DİĞERLERİ HOCAM DİYOR!” başlıklı 9:16 kapak görseli.'
                                                : projectId === 'brain_lie'
                                                  ? 'Ortadaki kırmızı odak noktası yanında zıplayan çöp adam, gündüz-geceye bölünen pencere, taçlı kırmızı karakter ve kırmızı halkalı yeşil uzaylıyla “BEYNİN SANA YALAN SÖYLÜYOR!” başlıklı 9:16 kapak görseli.'
                                                  : projectId === 'kid_protocol'
                                                    ? 'Acil durum sireni altında kumandayı yastık altına gizleyen ev sahibi ve elinde çikolatalı ekmekle kapıdan süzülen misafir çocuğun yer aldığı, “MİSAFİR ÇOCUĞU / OYUN VAR MI?!” başlıklı 9:16 kapak görseli.'
                                                    : 'Kilitli malikane odası, dışarıda yanan polis sirenleri ve elindeki DNA raporuyla uzaklaşan ikizin yer aldığı, “MİLYARDER İKİZ TUZAĞI” başlıklı mürekkep-kağıt kapak görseli.'}
                  </p>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() =>
                        void handleDownloadImage(
                          projectId === 'long_yalan_gercek_tr'
                            ? yalanGercekOlduThumbUrl
                            : projectId === 'bright_telefon_sabah_tr'
                            ? telefonSabahThumbTitledUrl
                            : projectId === 'bright_anahtar_kayip_tr'
                            ? anahtarKayipThumbTitledUrl
                            : projectId === 'bright_sinif_sifir_yuz_tr'
                            ? sinifSifirYuzThumbTitledUrl
                            : projectId === 'bright_anne_esya_tr'
                            ? anneEsyaThumbTitledUrl
                            : projectId === 'bright_toon_preview'
                            ? brightToonThumbTitledUrl
                            : projectId === 'tipik_spider_tr'
                            ? tipikSpiderThumbTitledUrl
                            : projectId === 'tipik_icecream_tr'
                            ? tipikIceCreamThumbTitledUrl
                            : projectId === 'forehead_trick_en'
                            ? foreheadTrickThumbTitledUrl
                            : projectId === 'tipik_cough_tr'
                            ? tipikCoughThumbTitledUrl
                            : projectId === 'tipik_guest_tr'
                            ? tipikGuestThumbTitledUrl
                            : projectId === 'two_monks_en'
                            ? twoMonksEnThumbTitledUrl
                            : projectId === 'two_monks_tr'
                              ? twoMonksTrThumbTitledUrl
                              : projectId === 'empty_boat_tr'
                                ? emptyBoatTrThumbTitledUrl
                                : projectId === 'empty_boat_en'
                                  ? emptyBoatThumbTitledUrl
                                  : projectId === 'kintsugi_en'
                                    ? kintsugiThumbTitledUrl
                                    : projectId === 'level_two'
                                      ? levelTwoThumbTitledUrl
                                      : projectId === 'last_period_tr'
                                        ? lastPeriodTrThumbTitledUrl
                                        : projectId === 'last_period'
                                          ? lastPeriodThumbTitledUrl
                                          : projectId === 'brain_tricks'
                                            ? brainTricksThumbTitledUrl
                                            : projectId === 'movie_quiz'
                                              ? movieQuizThumbTitledUrl
                                              : projectId === 'cinema_slap'
                                                ? cinemaThumbTitledUrl
                                                : projectId === 'cup_trick'
                                                  ? cupThumbTitledUrl
                                                  : projectId === 'job_interview'
                                                    ? interviewThumbTitledUrl
                                                    : projectId === 'parrot_boss'
                                                      ? parrotThumbTitledUrl
                                                      : projectId === 'brain_lie'
                                                        ? brainThumbTitledUrl
                                                        : projectId === 'kid_protocol'
                                                          ? kidThumbTitledUrl
                                                          : thumbTitledUrl,
                          projectId === 'long_yalan_gercek_tr'
                            ? 'yalanlarim-gercek-oldu-16x9-kapak.jpg'
                            : projectId === 'bright_telefon_sabah_tr'
                            ? 'telefonla-sabahlayinca-turk-annesi-kapak-9x16.jpg'
                            : projectId === 'bright_anahtar_kayip_tr'
                            ? 'annem-ben-gelip-bulursam-anahtar-kapak-9x16.jpg'
                            : projectId === 'bright_sinif_sifir_yuz_tr'
                            ? 'sinif-birincisi-sifir-berkecan-yuz-kapak-9x16.jpg'
                            : projectId === 'bright_anne_esya_tr'
                            ? 'annemin-esyasi-vs-benim-esyam-kapak-9x16.jpg'
                            : projectId === 'bright_toon_preview'
                            ? 'yeni-kanal-isil-isil-stil-kapak-9x16.jpg'
                            : projectId === 'tipik_spider_tr'
                            ? 'tipikbiz-orumcek-adam-turk-olsaydi-kapak-9x16.jpg'
                            : projectId === 'tipik_icecream_tr'
                            ? 'tipikbiz-dondurma-kutusu-kapak-9x16.jpg'
                            : projectId === 'forehead_trick_en'
                            ? 'brainsnap-forehead-trick-kapak-9x16.jpg'
                            : projectId === 'tipik_cough_tr'
                            ? 'tipikbiz-annemin-yaninda-oksurunce-kapak-9x16.jpg'
                            : projectId === 'tipik_guest_tr'
                            ? 'tipikbiz-misafir-varken-vs-gidince-kapak-9x16.jpg'
                            : projectId === 'two_monks_en'
                            ? 'two-monks-why-are-you-still-carrying-it-kapak-9x16.jpg'
                            : projectId === 'two_monks_tr'
                            ? 'iki-kesis-onu-hala-sirtinda-mi-tasiyorsun-kapak-9x16.jpg'
                            : projectId === 'empty_boat_tr'
                            ? 'bos-tekne-kimse-sana-karsi-degil-kapak-9x16.jpg'
                            : projectId === 'empty_boat_en'
                              ? 'empty-boat-against-you-kapak-9x16.jpg'
                            : projectId === 'kintsugi_en'
                              ? 'kintsugi-mending-broken-bowl-gold-kapak-9x16.jpg'
                              : projectId === 'level_two'
                                ? 'brainsnap-level-2-attention-trap-kapak-9x16.jpg'
                                : projectId === 'last_period_tr'
                                  ? 'son-adet-bugun-olsa-kapak-9x16.jpg'
                                  : projectId === 'last_period'
                                    ? 'brainsnap-what-if-last-period-kapak-9x16.jpg'
                                    : projectId === 'brain_tricks'
                                      ? 'brainsnap-only-1-percent-red-dot-kapak-9x16.jpg'
                                      : projectId === 'movie_quiz'
                                        ? 'only-1-percent-movie-quiz-kapak-9x16.jpg'
                                        : projectId === 'cinema_slap'
                                          ? 'sinema-kel-saplak-kapak-9x16.jpg'
                                          : projectId === 'cup_trick'
                                            ? 'hangi-bardakta-altin-var-kapak-9x16.jpg'
                                            : projectId === 'job_interview'
                                              ? 'kamu-kurumu-fikra-kapak-9x16.jpg'
                                              : projectId === 'parrot_boss'
                                                ? 'hocam-papagani-kapak-9x16.jpg'
                                                : projectId === 'brain_lie'
                                                  ? 'beynin-sana-yalan-soyluyor-kapak-9x16.jpg'
                                                  : projectId === 'kid_protocol'
                                                    ? 'misafir-cocugu-oyun-var-mi-kapak-9x16.jpg'
                                                    : 'milyarder-ikiz-tuzagi-kapak-yazili-9x16.jpg'
                        )
                      }
                      className="px-3.5 py-2 bg-[#e1b842] text-[#18161b] text-xs font-semibold rounded-lg hover:bg-[#ecc75b] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Yazılı Kapağı İndir
                    </button>
                    {projectId === 'long_yalan_gercek_tr' && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleDownloadImage(
                            longYalanThumbVectorUrl,
                            'yalanlarim-gercek-oldu-alternatif-cizim-16x9.jpg'
                          )
                        }
                        className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-xs font-semibold rounded-lg hover:bg-[#242b3b] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Alternatif Vektör Kapağı İndir
                      </button>
                    )}
                    {projectId === 'level_two' && (
                      <button
                        type="button"
                        onClick={() => {
                          const c = canvasRef.current;
                          if (!c) return;
                          c.toBlob((blob) => {
                            if (blob)
                              triggerBlobDownload(
                                blob,
                                'brainsnap-level-2-sahne-kare-9x16.png'
                              );
                          }, 'image/png');
                        }}
                        className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-xs font-semibold rounded-lg hover:bg-[#242b3b] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Mevcut Sahneyi PNG İndir
                      </button>
                    )}
                    {projectId === 'twin_trap' && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleDownloadImage(
                            thumbCleanUrl,
                            'milyarder-ikiz-tuzagi-kapak-temiz-9x16.jpg'
                          )
                        }
                        className="px-3.5 py-2 bg-[#1c212e] border border-neutral-700 text-xs font-semibold rounded-lg hover:bg-[#242b3b] inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Yazısız Sürümü İndir
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
