import type { PhraseCue, SfxCue } from './types';

export const TIPIK_COUGH_TR_AUDIO_URL = '/assets/aistudio/cough_comedy_3voices_b2093cfb.wav';
export const TIPIK_COUGH_TR_AUDIO_DURATION = 22.18;
export const TIPIK_COUGH_TR_CLOSING_HOLD = 0.4;

export const TIPIK_COUGH_TR_PHRASES: PhraseCue[] = [
  {
    id: 'tc_01',
    shotId: 1,
    shotTitle: 'Salon · Masum Bir Öksürük',
    phrase: 'Annemin yanında bir kere öksürdüm.',
    keyCue: 'bir kere öksürdüm',
    start: 0.0,
    end: 3.2,
    defaultStart: 0.0,
    defaultEnd: 3.2,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tc_02',
    shotId: 2,
    shotTitle: 'Anne · Şok Baskını',
    phrase: 'Öksürdün mü sen?!',
    keyCue: 'Öksürdün mü',
    start: 3.2,
    end: 5.1,
    defaultStart: 3.2,
    defaultEnd: 5.1,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tc_03',
    shotId: 3,
    shotTitle: 'Savunma · Boğazım Gıcıklandı',
    phrase: 'Anne, sadece boğazım gıcıklandı!',
    keyCue: 'gıcıklandı',
    start: 5.1,
    end: 7.85,
    defaultStart: 5.1,
    defaultEnd: 7.85,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tc_04',
    shotId: 4,
    shotTitle: 'Teşhis · Terliksiz Gezdin!',
    phrase: 'Sus! Kesin terliksiz gezdin!',
    keyCue: 'terliksiz gezdin',
    start: 7.85,
    end: 11.3,
    defaultStart: 7.85,
    defaultEnd: 11.3,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tc_05',
    shotId: 5,
    shotTitle: 'Kardeş · İkinci Kurban',
    phrase: 'Ay benim de boğazım...',
    keyCue: 'benim de boğazım',
    start: 11.3,
    end: 15.4,
    defaultStart: 11.3,
    defaultEnd: 15.4,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tc_06',
    shotId: 6,
    shotTitle: 'Dönüşüm · İkimiz de Aynıyız',
    phrase: 'İki saniye sonra ikimiz de aynıyız.',
    keyCue: 'ikimiz de aynıyız',
    start: 15.4,
    end: 19.45,
    defaultStart: 15.4,
    defaultEnd: 19.45,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tc_07',
    shotId: 7,
    shotTitle: 'Final · Annene Gönder!',
    phrase: 'Senin annen de böyleyse hemen ona gönder!',
    keyCue: 'hemen ona gönder',
    start: 19.45,
    end: 22.58,
    defaultStart: 19.45,
    defaultEnd: 22.58,
    location: 'turkish_living_room',
    lighting: 'day',
  },
];

export function buildTipikCoughTrSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'tcc_01', at: mapRel(1, 0.88, 2.82), kind: 'thud', gain: 0.3 },
    { id: 'tcc_02', at: mapRel(2, 0.06, 3.31), kind: 'clink', gain: 0.48 },
    { id: 'tcc_03', at: mapRel(3, 0.86, 7.46), kind: 'whoosh', gain: 0.4 },
    { id: 'tcc_04', at: mapRel(4, 0.29, 8.85), kind: 'magic_pop', gain: 0.68 },
    { id: 'tcc_05', at: mapRel(5, 0.68, 14.09), kind: 'whoosh', gain: 0.36 },
    { id: 'tcc_06', at: mapRel(6, 0.03, 15.52), kind: 'magic_pop', gain: 0.68 },
    { id: 'tcc_07', at: mapRel(7, 0.8, 21.95), kind: 'rimshot', gain: 0.58 },
  ];
}
