import type { PhraseCue, SfxCue } from './types';

export const TIPIK_GUEST_TR_AUDIO_URL = '/assets/aistudio/turkish_family_comedy_3voices_dad29509.wav';
export const TIPIK_GUEST_TR_AUDIO_DURATION = 25.46;
export const TIPIK_GUEST_TR_CLOSING_HOLD = 0.4;

export const TIPIK_GUEST_TR_PHRASES: PhraseCue[] = [
  {
    id: 'tgt_01',
    shotId: 1,
    shotTitle: 'Salon · Misafir Modu (Melek Anne)',
    phrase: 'Evde misafir varken annem melektir.',
    keyCue: 'melektir',
    start: 0.0,
    end: 3.48,
    defaultStart: 0.0,
    defaultEnd: 3.48,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tgt_02',
    shotId: 2,
    shotTitle: 'Kaza · Sehpaya Çay Dökülür',
    phrase: 'Koltuğa çay dökülür.',
    keyCue: 'çay dökülür',
    start: 3.48,
    end: 5.79,
    defaultStart: 3.48,
    defaultEnd: 5.79,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tgt_03',
    shotId: 3,
    shotTitle: 'Anne (Pamuk Modu) · Hiç Önemli Değil!',
    phrase: 'Ay hiç önemli değil canım, olur öyle.',
    keyCue: 'hiç önemli değil',
    start: 5.79,
    end: 9.13,
    defaultStart: 5.79,
    defaultEnd: 9.13,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tgt_04',
    shotId: 4,
    shotTitle: 'Antre · Misafir Uğurlama',
    phrase: 'Sağ ol canım, ellerine sağlık.',
    keyCue: 'ellerine sağlık',
    start: 9.13,
    end: 12.5,
    defaultStart: 9.13,
    defaultEnd: 12.5,
    location: 'turkish_hallway',
    lighting: 'day',
  },
  {
    id: 'tgt_05',
    shotId: 5,
    shotTitle: 'Kırılma · Kapı Kapanır',
    phrase: 'Kapı kapandığı an...',
    keyCue: 'kapandığı an',
    start: 12.5,
    end: 15.01,
    defaultStart: 12.5,
    defaultEnd: 15.01,
    location: 'turkish_hallway',
    lighting: 'dusk',
  },
  {
    id: 'tgt_06',
    shotId: 6,
    shotTitle: 'Dönüşüm · Terlik Çıkar',
    phrase: 'Sen benim önümde ne yaptın az önce?',
    keyCue: 'ne yaptın',
    start: 15.01,
    end: 18.51,
    defaultStart: 15.01,
    defaultEnd: 18.51,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tgt_07',
    shotId: 7,
    shotTitle: 'Panik · Oğul Savunması',
    phrase: 'Anne, valla bilerek olmadı!',
    keyCue: 'bilerek olmadı',
    start: 18.51,
    end: 21.32,
    defaultStart: 18.51,
    defaultEnd: 21.32,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tgt_08',
    shotId: 8,
    shotTitle: 'Final · Terlik Operasyonu',
    phrase: 'Gel buraya! O terliği yedin!',
    keyCue: 'terliği yedin',
    start: 21.32,
    end: 25.86,
    defaultStart: 21.32,
    defaultEnd: 25.86,
    location: 'turkish_living_room',
    lighting: 'night',
  },
];

export function buildTipikGuestTrSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'tg_01', at: mapRel(1, 0.22, 0.8), kind: 'clink', gain: 0.45 },
    { id: 'tg_02', at: mapRel(2, 0.35, 4.3), kind: 'pour', gain: 0.58 },
    { id: 'tg_03', at: mapRel(3, 0.12, 6.2), kind: 'chime', gain: 0.52 },
    { id: 'tg_04', at: mapRel(4, 0.14, 9.6), kind: 'door_creak', gain: 0.4 },
    { id: 'tg_05a', at: mapRel(5, 0.32, 13.3), kind: 'thud', gain: 0.78 },
    { id: 'tg_05b', at: mapRel(5, 0.55, 13.9), kind: 'sting_low', gain: 0.68 },
    { id: 'tg_06', at: mapRel(6, 0.12, 15.4), kind: 'whoosh', gain: 0.55 },
    { id: 'tg_07', at: mapRel(7, 0.18, 19.0), kind: 'jump_boing', gain: 0.56 },
    { id: 'tg_08a', at: mapRel(8, 0.25, 22.45), kind: 'whoosh', gain: 0.62 },
    { id: 'tg_08b', at: mapRel(8, 0.85, 25.18), kind: 'rimshot', gain: 0.64 },
  ];
}
