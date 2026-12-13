import type { PhraseCue, SfxCue } from './types';

export const BRIGHT_ANNE_ESYA_AUDIO_URL =
  '/assets/aistudio/mert_anne_konsol_tabak_komedi_bde5877f.wav';
export const BRIGHT_ANNE_ESYA_AUDIO_DURATION = 23.99;
export const BRIGHT_ANNE_ESYA_CLOSING_HOLD = 0.35;

export const BRIGHT_ANNE_ESYA_PHRASES: PhraseCue[] = [
  {
    id: 'bae_01',
    shotId: 1,
    shotTitle: 'Kanca · Misafir Tabağına Dokunma!',
    phrase: 'Sakın o tabağa dokunma! O misafire özel!',
    keyCue: 'misafire özel',
    start: 0.0,
    end: 2.18,
    defaultStart: 0.0,
    defaultEnd: 2.18,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bae_02',
    shotId: 2,
    shotTitle: 'Salon Kuralı · Dünyayı Başına Yıkarım!',
    phrase: 'Kırılırsa dünyayı başına yıkarım, duydun mu?!',
    keyCue: 'başına yıkarım',
    start: 2.18,
    end: 4.88,
    defaultStart: 2.18,
    defaultEnd: 4.88,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bae_03',
    shotId: 3,
    shotTitle: 'Kapı Zili · Misafir Çocuğu Geldi!',
    phrase: 'Tam o sırada misafir çocuğu geldi.',
    keyCue: 'misafir çocuğu',
    start: 4.88,
    end: 6.86,
    defaultStart: 4.88,
    defaultEnd: 6.86,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bae_04',
    shotId: 4,
    shotTitle: 'Kriz · En Sevdiğim Konsolu Kıracak!',
    phrase: 'Anne! Bu benim en sevdiğim konsol, kıracak!',
    keyCue: 'konsol kıracak',
    start: 6.86,
    end: 10.26,
    defaultStart: 6.86,
    defaultEnd: 10.26,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bae_05',
    shotId: 5,
    shotTitle: 'Melek Anne · Ay Çocuk O, Ver Oynasın!',
    phrase: 'Ay ne olacak oğlum, çocuk o! Ver oynasın!',
    keyCue: 'ver oynasın',
    start: 10.26,
    end: 14.15,
    defaultStart: 10.26,
    defaultEnd: 14.15,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bae_06',
    shotId: 6,
    shotTitle: 'Çat! · Konsol Yerde Paramparça!',
    phrase: 'Çat! Saniyesinde konsol yerle bir oldu!',
    keyCue: 'yerle bir',
    start: 14.15,
    end: 16.9,
    defaultStart: 14.15,
    defaultEnd: 16.9,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'bae_07',
    shotId: 7,
    shotTitle: 'İntikam · Ben De Tabakla Oynayayım!',
    phrase: 'Madem öyle... Ben de şu tabakla oynayayım bari!',
    keyCue: 'tabakla oynayayım',
    start: 16.9,
    end: 21.15,
    defaultStart: 16.9,
    defaultEnd: 21.15,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'bae_08',
    shotId: 8,
    shotTitle: 'Final · Terlik Füze Modu (Adalet %0!)',
    phrase: 'Gel buraya! O tabağa dokunan elini...',
    keyCue: 'dokunan elini',
    start: 21.15,
    end: 24.34,
    defaultStart: 21.15,
    defaultEnd: 24.34,
    location: 'turkish_living_room',
    lighting: 'night',
  },
];

export function buildBrightAnneEsyaSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'bae_s1', at: mapRel(1, 0.04, 0.08), kind: 'scan_ping', gain: 0.56 },
    { id: 'bae_s2', at: mapRel(2, 0.08, 2.4), kind: 'sting_low', gain: 0.54 },
    { id: 'bae_s3a', at: mapRel(3, 0.03, 4.94), kind: 'doorbell', gain: 0.68 },
    { id: 'bae_s3b', at: mapRel(3, 0.48, 5.83), kind: 'footstep', gain: 0.45 },
    { id: 'bae_s4', at: mapRel(4, 0.1, 7.2), kind: 'jump_boing', gain: 0.5 },
    { id: 'bae_s5', at: mapRel(5, 0.06, 10.5), kind: 'chime', gain: 0.58 },
    { id: 'bae_s6a', at: mapRel(6, 0.08, 14.37), kind: 'thud', gain: 0.88 },
    { id: 'bae_s6b', at: mapRel(6, 0.22, 14.75), kind: 'shutter_sting', gain: 0.68 },
    { id: 'bae_s7', at: mapRel(7, 0.14, 17.5), kind: 'magic_pop', gain: 0.56 },
    { id: 'bae_s8a', at: mapRel(8, 0.05, 21.31), kind: 'siren', gain: 0.46 },
    { id: 'bae_s8b', at: mapRel(8, 0.34, 22.24), kind: 'whoosh', gain: 0.72 },
    { id: 'bae_s8c', at: mapRel(8, 0.86, 23.9), kind: 'rimshot', gain: 0.68 },
  ];
}
