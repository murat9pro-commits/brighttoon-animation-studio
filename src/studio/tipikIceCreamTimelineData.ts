import type { PhraseCue, SfxCue } from './types';

export const TIPIK_ICECREAM_TR_AUDIO_URL = '/assets/aistudio/freezer_yaprak_sarma_shorts_f5031fc7.wav';
export const TIPIK_ICECREAM_TR_AUDIO_DURATION = 23.86;
export const TIPIK_ICECREAM_TR_CLOSING_HOLD = 0.35;

export const TIPIK_ICECREAM_TR_PHRASES: PhraseCue[] = [
  {
    id: 'tic_01',
    shotId: 1,
    shotTitle: 'Mutfak · Sessizce Buzluğa Sızma',
    phrase: 'Heh heh, herkes uyudu... Dur şu buzluğa bakayım.',
    keyCue: 'buzluğa bakayım',
    start: 0.0,
    end: 3.8,
    defaultStart: 0.0,
    defaultEnd: 3.8,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tic_02',
    shotId: 2,
    shotTitle: 'Keşif · Ah! Dondurma Kutusu!',
    phrase: 'Ah! Dondurma kutusu kalmış! Yaşasın!',
    keyCue: 'Dondurma kutusu',
    start: 3.8,
    end: 7.22,
    defaultStart: 3.8,
    defaultEnd: 7.22,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tic_03',
    shotId: 3,
    shotTitle: 'Heyecan · Şölen Var Bu Gece',
    phrase: 'Oh be, şölen var bu gece!',
    keyCue: 'şölen var',
    start: 7.22,
    end: 9.65,
    defaultStart: 7.22,
    defaultEnd: 9.65,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'tic_04',
    shotId: 4,
    shotTitle: 'Yakın Çekim · Kapak Açılır...',
    phrase: 'Hemen açayım da kaşık—',
    keyCue: 'Hemen açayım',
    start: 9.65,
    end: 11.88,
    defaultStart: 9.65,
    defaultEnd: 11.88,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'tic_05',
    shotId: 5,
    shotTitle: 'Şok · Yine Yaprak Sarma Mı?!',
    phrase: 'Öff ya... Yine yaprak sarma mı dondurdun, anne?',
    keyCue: 'yaprak sarma',
    start: 11.88,
    end: 15.85,
    defaultStart: 11.88,
    defaultEnd: 15.85,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'tic_06',
    shotId: 6,
    shotTitle: 'Baskın · Anne Terlikle Girer',
    phrase: 'Sen benim buzluğumu mu karıştırıyorsun? Çabuk yerine koy.',
    keyCue: 'yerine koy',
    start: 15.85,
    end: 18.62,
    defaultStart: 15.85,
    defaultEnd: 18.62,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tic_07',
    shotId: 7,
    shotTitle: 'Panik · Dondurma Sandım Anne!',
    phrase: 'Anne vallahi dondurma sandım, nereden bileyim!',
    keyCue: 'dondurma sandım',
    start: 18.62,
    end: 20.68,
    defaultStart: 18.62,
    defaultEnd: 20.68,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tic_08',
    shotId: 8,
    shotTitle: 'Final · Saklama Kabı Kaybolursa!',
    phrase: 'Sus! O saklama kabı kaybolursa eve gelme!',
    keyCue: 'eve gelme',
    start: 20.68,
    end: 24.21,
    defaultStart: 20.68,
    defaultEnd: 24.21,
    location: 'turkish_living_room',
    lighting: 'night',
  },
];

export function buildTipikIceCreamTrSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'ti_01a', at: mapRel(1, 0.14, 0.53), kind: 'footstep', gain: 0.42 },
    { id: 'ti_01b', at: mapRel(1, 0.54, 2.05), kind: 'footstep', gain: 0.38 },
    { id: 'ti_01c', at: mapRel(1, 0.72, 2.74), kind: 'door_creak', gain: 0.46 },
    { id: 'ti_02', at: mapRel(2, 0.06, 4.0), kind: 'magic_pop', gain: 0.62 },
    { id: 'ti_03', at: mapRel(3, 0.08, 7.42), kind: 'chime', gain: 0.52 },
    { id: 'ti_04a', at: mapRel(4, 0.32, 10.36), kind: 'latch', gain: 0.5 },
    { id: 'ti_04b', at: mapRel(4, 0.54, 10.85), kind: 'sting_low', gain: 0.76 },
    { id: 'ti_05', at: mapRel(5, 0.03, 12.0), kind: 'jump_boing', gain: 0.54 },
    { id: 'ti_06a', at: mapRel(6, 0.02, 15.9), kind: 'thud', gain: 0.82 },
    { id: 'ti_06b', at: mapRel(6, 0.16, 16.3), kind: 'whoosh', gain: 0.62 },
    { id: 'ti_07', at: mapRel(7, 0.42, 19.48), kind: 'clink', gain: 0.48 },
    { id: 'ti_08a', at: mapRel(8, 0.28, 21.67), kind: 'whoosh', gain: 0.68 },
    { id: 'ti_08b', at: mapRel(8, 0.9, 23.86), kind: 'rimshot', gain: 0.64 },
  ];
}
