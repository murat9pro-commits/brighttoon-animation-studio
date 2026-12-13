export type ProjectId =
  | 'long_yalan_gercek_tr'
  | 'bright_telefon_sabah_tr'
  | 'bright_anahtar_kayip_tr'
  | 'bright_sinif_sifir_yuz_tr'
  | 'bright_anne_esya_tr'
  | 'bright_toon_preview'
  | 'tipik_spider_tr'
  | 'tipik_icecream_tr'
  | 'forehead_trick_en'
  | 'tipik_cough_tr'
  | 'tipik_guest_tr'
  | 'two_monks_en'
  | 'two_monks_tr'
  | 'empty_boat_tr'
  | 'empty_boat_en'
  | 'kintsugi_en'
  | 'level_two'
  | 'last_period_tr'
  | 'last_period'
  | 'brain_tricks'
  | 'movie_quiz'
  | 'cinema_slap'
  | 'cup_trick'
  | 'job_interview'
  | 'parrot_boss'
  | 'elevator_rule'
  | 'brain_lie'
  | 'kid_protocol'
  | 'twin_trap';

export type ShotLocation =
  | 'home'
  | 'void'
  | 'mansion_gate'
  | 'foyer'
  | 'dining'
  | 'office'
  | 'board'
  | 'table'
  | 'bedroom'
  | 'mirror'
  | 'teen_room'
  | 'brain_lab'
  | 'lobby_desk'
  | 'pet_shop'
  | 'interview_office'
  | 'cup_table'
  | 'cinema_hall'
  | 'quiz_stage'
  | 'parchment_study'
  | 'turkish_living_room'
  | 'turkish_hallway'
  | 'classroom'
  | 'school_hallway'
  | 'cafeteria'
  | 'principal_office'
  | 'cctv_room'
  | 'flashback';

export type LightingMode = 'day' | 'dusk' | 'night' | 'noir';

export type SfxKind =
  | 'paper'
  | 'click'
  | 'door_creak'
  | 'scan_ping'
  | 'chime'
  | 'phone_tap'
  | 'whoosh'
  | 'footstep'
  | 'gate_creak'
  | 'harp_dream'
  | 'hug_pat'
  | 'clink'
  | 'pour'
  | 'sting_low'
  | 'heartbeat'
  | 'thud'
  | 'ice_shimmer'
  | 'stamp'
  | 'zap'
  | 'door_rattle'
  | 'pocket_pat'
  | 'siren'
  | 'shutter_sting'
  | 'doorbell'
  | 'power_down'
  | 'bite'
  | 'latch'
  | 'jump_boing'
  | 'ufo_wobble'
  | 'magic_pop'
  | 'rewind_whoosh'
  | 'clock_tick'
  | 'elevator_ding'
  | 'rain_ambient'
  | 'static_hum'
  | 'whisper_wind'
  | 'chair_creak'
  | 'cash_cha_ching'
  | 'parrot_squawk'
  | 'rimshot'
  | 'slap';

export interface SfxCue {
  id: string;
  at: number; // absolute seconds or relative offset mapped to phrase
  kind: SfxKind;
  gain?: number;
}

export interface PhraseCue {
  id: string;
  shotId: number;
  shotTitle: string;
  phrase: string;
  keyCue: string;
  start: number;
  end: number;
  defaultStart: number;
  defaultEnd: number;
  location: ShotLocation;
  lighting: LightingMode;
  estimated?: boolean;
}

export interface SpeechInterval {
  start: number;
  end: number;
}

export interface AudioAnalysisResult {
  duration: number;
  rmsPeak: number;
  speechRms: number;
  noiseFloorDb: number;
  thresholdDb: number;
  intervals: SpeechInterval[];
}

export interface MixSettings {
  muted: boolean;
  musicEnabled: boolean;
  sfxEnabled: boolean;
  musicVolume: number; // 0..1 relative to recommended bed
  sfxVolume: number;   // 0..1 relative to recommended SFX
}

export interface ExportProgress {
  active: boolean;
  phase: 'idle' | 'audio' | 'encoding' | 'muxing' | 'done' | 'error' | 'cancelled';
  currentFrame: number;
  totalFrames: number;
  percent: number;
  message: string;
  resolutionLabel: string;
}
