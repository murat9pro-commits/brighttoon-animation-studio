import type { PhraseCue, SfxCue } from './types';

export const BRIGHT_SINIF_SIFIR_YUZ_AUDIO_URL =
  '/assets/aistudio/sinif_sifir_yuz_komedi_a138ad4b.wav';
export const BRIGHT_SINIF_SIFIR_YUZ_AUDIO_DURATION = 33.75;
export const BRIGHT_SINIF_SIFIR_YUZ_CLOSING_HOLD = 0.35;

export const BRIGHT_SINIF_SIFIR_YUZ_PHRASES: PhraseCue[] = [
  {
    id: 'bssy_01',
    shotId: 1,
    shotTitle: 'Kanca · Birinciye Sıfır, Uyuyan Berkecan’a Yüz!',
    phrase:
      'Sınıfın birincisi SIFIR aldı! Bütün yıl sırada uyuyan Berkecan ise YÜZ! Peki hoca nasıl tek ona yüz verdi?!',
    keyCue: 'tek ona yüz verdi',
    start: 0.0,
    end: 5.66,
    defaultStart: 0.0,
    defaultEnd: 5.66,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bssy_02',
    shotId: 2,
    shotTitle: 'Dedektif · Kopya Mı Çekti? Sırası Bomboş!',
    phrase: 'Hemen arkaya dönüp baktım. Kopya mı çekti? Yok! Sırası bomboştu!',
    keyCue: 'Sırası bomboştu',
    start: 5.66,
    end: 10.71,
    defaultStart: 5.66,
    defaultEnd: 10.71,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bssy_03',
    shotId: 3,
    shotTitle: 'İtiraz · Tüm Soruları Çözdüm, Nasıl Sıfır?!',
    phrase: 'Hocam itiraz ediyorum! Bütün soruları tek tek çözdüm, nasıl sıfır alırım?!',
    keyCue: 'nasıl sıfır alırım',
    start: 10.71,
    end: 16.04,
    defaultStart: 10.71,
    defaultEnd: 16.04,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bssy_04',
    shotId: 4,
    shotTitle: 'Berkecan · Boşuna Kalem Harcamışsın (5 Sn)',
    phrase: 'Kanka... boşuna kalem harcamışsın. Ben sadece beş saniye sürdüm.',
    keyCue: 'beş saniye',
    start: 16.04,
    end: 21.18,
    defaultStart: 16.04,
    defaultEnd: 21.18,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bssy_05',
    shotId: 5,
    shotTitle: 'Hoca · En Tepedeki İlk Maddeyi Okusaydınız',
    phrase: 'Evladım! Keşke kağıdın en tepesindeki ilk maddeyi okusaydınız.',
    keyCue: 'ilk maddeyi',
    start: 21.18,
    end: 25.91,
    defaultStart: 21.18,
    defaultEnd: 25.91,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'bssy_06',
    shotId: 6,
    shotTitle: 'Panik · Ne Yazıyordu Ki Orda?!',
    phrase: 'Ne yazıyordu ki orda?!',
    keyCue: 'Ne yazıyordu',
    start: 25.91,
    end: 27.41,
    defaultStart: 25.91,
    defaultEnd: 27.41,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'bssy_07',
    shotId: 7,
    shotTitle: 'Final · Sadece Adınızı Yazın! (00:00’da Yazıyordu)',
    phrase:
      'Madde bir: Hiçbir soruyu çözmeyin, sadece adınızı yazıp verin! Bu bir okuma testiydi... ilk saniyede bile ekranda yazıyordu!',
    keyCue: 'ilk saniyede bile',
    start: 27.41,
    end: 34.1,
    defaultStart: 27.41,
    defaultEnd: 34.1,
    location: 'turkish_living_room',
    lighting: 'night',
  },
];

export function buildBrightSinifSifirYuzSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'bs_01a', at: mapRel(1, 0.02, 0.12), kind: 'scan_ping', gain: 0.6 },
    { id: 'bs_01b', at: mapRel(1, 0.42, 2.38), kind: 'whoosh', gain: 0.5 },
    { id: 'bs_01c', at: mapRel(1, 0.72, 4.08), kind: 'magic_pop', gain: 0.56 },
    { id: 'bs_02a', at: mapRel(2, 0.06, 5.96), kind: 'whoosh', gain: 0.55 },
    { id: 'bs_02b', at: mapRel(2, 0.45, 7.93), kind: 'scan_ping', gain: 0.52 },
    { id: 'bs_02c', at: mapRel(2, 0.78, 9.6), kind: 'magic_pop', gain: 0.5 },
    { id: 'bs_03a', at: mapRel(3, 0.05, 10.98), kind: 'thud', gain: 0.64 },
    { id: 'bs_03b', at: mapRel(3, 0.55, 13.64), kind: 'stamp', gain: 0.54 },
    { id: 'bs_04a', at: mapRel(4, 0.08, 16.45), kind: 'chime', gain: 0.52 },
    { id: 'bs_04b', at: mapRel(4, 0.52, 18.71), kind: 'magic_pop', gain: 0.54 },
    { id: 'bs_05a', at: mapRel(5, 0.06, 21.46), kind: 'paper', gain: 0.6 },
    { id: 'bs_05b', at: mapRel(5, 0.52, 23.64), kind: 'scan_ping', gain: 0.56 },
    { id: 'bs_06', at: mapRel(6, 0.1, 26.06), kind: 'jump_boing', gain: 0.58 },
    { id: 'bs_07a', at: mapRel(7, 0.04, 27.68), kind: 'shutter_sting', gain: 0.68 },
    { id: 'bs_07b', at: mapRel(7, 0.42, 30.22), kind: 'whoosh', gain: 0.52 },
    { id: 'bs_07c', at: mapRel(7, 0.68, 31.96), kind: 'stamp', gain: 0.66 },
    { id: 'bs_07d', at: mapRel(7, 0.93, 33.65), kind: 'rimshot', gain: 0.7 },
  ];
}
