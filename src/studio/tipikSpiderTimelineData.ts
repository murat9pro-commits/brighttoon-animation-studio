import type { PhraseCue, SfxCue } from './types';

export const TIPIK_SPIDER_TR_AUDIO_URL =
  '/assets/aistudio/shorts_banka_soygunu_anne_baba_f598e9e3.wav';
export const TIPIK_SPIDER_TR_AUDIO_DURATION = 24.91;
export const TIPIK_SPIDER_TR_CLOSING_HOLD = 0.35;

export const TIPIK_SPIDER_TR_PHRASES: PhraseCue[] = [
  {
    id: 'tsp_01',
    shotId: 1,
    shotTitle: 'TV · Son Dakika Banka Soygunu!',
    phrase: 'Son dakika! Şehir merkezinde banka soygunu!',
    keyCue: 'banka soygunu',
    start: 0.0,
    end: 2.62,
    defaultStart: 0.0,
    defaultEnd: 2.62,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tsp_02',
    shotId: 2,
    shotTitle: 'Örümcek Çocuk · Camdan Atlıyorum!',
    phrase: 'İşte benim anım! Camdan atlıyorum—',
    keyCue: 'Camdan atlıyorum',
    start: 2.62,
    end: 4.98,
    defaultStart: 2.62,
    defaultEnd: 4.98,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tsp_03',
    shotId: 3,
    shotTitle: 'Anne · İçlik Giy & Babana Sor!',
    phrase: 'Nereye?! Altına içlik giymeden ağ atma! Hem git babana sor!',
    keyCue: 'babana sor',
    start: 4.98,
    end: 9.72,
    defaultStart: 4.98,
    defaultEnd: 9.72,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'tsp_04',
    shotId: 4,
    shotTitle: 'Salon · Baba Gideyim Mi?',
    phrase: 'Baba, banka soygunu var! Gideyim mi?',
    keyCue: 'Gideyim mi',
    start: 9.72,
    end: 12.52,
    defaultStart: 9.72,
    defaultEnd: 12.52,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'tsp_05',
    shotId: 5,
    shotTitle: 'Baba · Ağın Litresi Kaç Para, SSK Var Mı?',
    phrase: "Annen bilir! Hem o ağların litresi kaç para, SSK'n mı var?!",
    keyCue: 'litresi kaç para',
    start: 12.52,
    end: 17.06,
    defaultStart: 12.52,
    defaultEnd: 17.06,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tsp_06',
    shotId: 6,
    shotTitle: 'Örümcek Çocuk · Hırsızlar Kaçıyor!',
    phrase: 'Baba ama hırsızlar kaçıyor—',
    keyCue: 'hırsızlar kaçıyor',
    start: 17.06,
    end: 19.46,
    defaultStart: 17.06,
    defaultEnd: 19.46,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tsp_07',
    shotId: 7,
    shotTitle: 'TV · Soyguncular Çoktan Kaçtı!',
    phrase: 'Soyguncular çoktan kaçtı!',
    keyCue: 'çoktan kaçtı',
    start: 19.46,
    end: 21.3,
    defaultStart: 19.46,
    defaultEnd: 21.3,
    location: 'turkish_living_room',
    lighting: 'night',
  },
  {
    id: 'tsp_08',
    shotId: 8,
    shotTitle: 'Final · Hadi Fırına İki Sıcak Ekmek Al!',
    phrase: 'Hadi bakalım, şimdi fırına; iki sıcak ekmek al!',
    keyCue: 'iki sıcak ekmek al',
    start: 21.3,
    end: 25.26,
    defaultStart: 21.3,
    defaultEnd: 25.26,
    location: 'turkish_living_room',
    lighting: 'night',
  },
];

export function buildTipikSpiderTrSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'ts_01', at: mapRel(1, 0.05, 0.13), kind: 'scan_ping', gain: 0.56 },
    { id: 'ts_02a', at: mapRel(2, 0.12, 2.9), kind: 'latch', gain: 0.48 },
    { id: 'ts_02b', at: mapRel(2, 0.55, 3.92), kind: 'whoosh', gain: 0.6 },
    { id: 'ts_03a', at: mapRel(3, 0.03, 5.12), kind: 'thud', gain: 0.78 },
    { id: 'ts_03b', at: mapRel(3, 0.14, 5.64), kind: 'whoosh', gain: 0.62 },
    { id: 'ts_04', at: mapRel(4, 0.12, 10.05), kind: 'footstep', gain: 0.5 },
    { id: 'ts_05', at: mapRel(5, 0.42, 14.43), kind: 'cash_cha_ching', gain: 0.52 },
    { id: 'ts_06', at: mapRel(6, 0.18, 17.49), kind: 'power_down', gain: 0.54 },
    { id: 'ts_07', at: mapRel(7, 0.06, 19.57), kind: 'shutter_sting', gain: 0.66 },
    { id: 'ts_08a', at: mapRel(8, 0.36, 22.72), kind: 'paper', gain: 0.58 },
    { id: 'ts_08b', at: mapRel(8, 0.91, 24.9), kind: 'rimshot', gain: 0.66 },
  ];
}
