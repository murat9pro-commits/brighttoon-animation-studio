import type { PhraseCue, SfxCue } from './types';

export const BRIGHT_ANAHTAR_KAYIP_AUDIO_URL =
  '/assets/aistudio/mert_anahtar_kayip_komedi_83a28d6f.wav';
export const BRIGHT_ANAHTAR_KAYIP_AUDIO_DURATION = 32.9;
export const BRIGHT_ANAHTAR_KAYIP_CLOSING_HOLD = 0.35;

export const BRIGHT_ANAHTAR_KAYIP_PHRASES: PhraseCue[] = [
  {
    id: 'bak_01',
    shotId: 1,
    shotTitle: 'Kanca · 47 Yer Aradım, Anahtar Yok! (00:00 İpucu)',
    phrase:
      'Tam kırk yedi yere aradım, anahtar yok! Annem "Ben gelip bulursam..." dedi ve fizik kuralları bozuldu!',
    keyCue: 'fizik kuralları bozuldu',
    start: 0.0,
    end: 5.61,
    defaultStart: 0.0,
    defaultEnd: 5.61,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bak_02',
    shotId: 2,
    shotTitle: 'Oda & Çamaşır Makinesi · Koltuğu Söktüm, Yok!',
    phrase:
      'Önce koltuğu söktüm, yastıkları attım, çamaşır makinesine bile kafamı soktum... yok!',
    keyCue: 'çamaşır makinesine',
    start: 5.61,
    end: 10.67,
    defaultStart: 5.61,
    defaultEnd: 10.67,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'bak_03',
    shotId: 3,
    shotTitle: 'Sokak & Uydu Haritası · Mahalleye Baktım, Yok!',
    phrase:
      'Yetmedi sokağa çıktım, uydu haritasından mahalleye bile baktım... yine yok!',
    keyCue: 'uydu haritasından',
    start: 10.67,
    end: 14.88,
    defaultStart: 10.67,
    defaultEnd: 14.88,
    location: 'turkish_hallway',
    lighting: 'day',
  },
  {
    id: 'bak_04',
    shotId: 4,
    shotTitle: 'Mars & Roket · Koca Gezegende Bile Yok!',
    phrase: 'Kafayı yedim, Mars’a bile roket attım... koca gezegende bile yok!',
    keyCue: 'Mars’a bile roket',
    start: 14.88,
    end: 19.05,
    defaultStart: 14.88,
    defaultEnd: 19.05,
    location: 'void',
    lighting: 'dusk',
  },
  {
    id: 'bak_05',
    shotId: 5,
    shotTitle: 'Anne Girişi · Ben Gelip Bulursam?!',
    phrase: 'Çekil şurdan! Ben gelip bulursam ne olacağını biliyorsun değil mi?',
    keyCue: 'Ben gelip bulursam',
    start: 19.05,
    end: 22.84,
    defaultStart: 19.05,
    defaultEnd: 22.84,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'bak_06',
    shotId: 6,
    shotTitle: 'Mert Savunma · Vallahi Hiçbir Şey Yok!',
    phrase: 'Anne vallahi baktım, orada hiçbir şey yok!',
    keyCue: 'hiçbir şey yok',
    start: 22.84,
    end: 25.53,
    defaultStart: 22.84,
    defaultEnd: 25.53,
    location: 'turkish_living_room',
    lighting: 'dusk',
  },
  {
    id: 'bak_07',
    shotId: 7,
    shotTitle: 'Ters Köşe Final · İlk Saniyeden Beri Yakanda + Terlik!',
    phrase:
      'Oğlum, gözünü aç! İlk saniyeden beri kendi yakanda sallanıyor! Bi’ de oraya baktım diyorsun. Al sana terlik!',
    keyCue: 'kendi yakanda sallanıyor',
    start: 25.53,
    end: 33.25,
    defaultStart: 25.53,
    defaultEnd: 33.25,
    location: 'turkish_living_room',
    lighting: 'night',
  },
];

export function buildBrightAnahtarKayipSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'bak_sfx_1a', at: mapRel(1, 0.02, 0.1), kind: 'scan_ping', gain: 0.62 },
    { id: 'bak_sfx_1b', at: mapRel(1, 0.42, 2.35), kind: 'whoosh', gain: 0.52 },
    { id: 'bak_sfx_1c', at: mapRel(1, 0.72, 4.05), kind: 'jump_boing', gain: 0.56 },
    { id: 'bak_sfx_2a', at: mapRel(2, 0.05, 5.9), kind: 'whoosh', gain: 0.56 },
    { id: 'bak_sfx_2b', at: mapRel(2, 0.42, 7.75), kind: 'thud', gain: 0.54 },
    { id: 'bak_sfx_2c', at: mapRel(2, 0.78, 9.55), kind: 'magic_pop', gain: 0.52 },
    { id: 'bak_sfx_3a', at: mapRel(3, 0.06, 10.92), kind: 'whoosh', gain: 0.56 },
    { id: 'bak_sfx_3b', at: mapRel(3, 0.48, 12.68), kind: 'scan_ping', gain: 0.6 },
    { id: 'bak_sfx_4a', at: mapRel(4, 0.06, 15.14), kind: 'ufo_wobble', gain: 0.62 },
    { id: 'bak_sfx_4b', at: mapRel(4, 0.55, 17.18), kind: 'magic_pop', gain: 0.52 },
    { id: 'bak_sfx_5a', at: mapRel(5, 0.05, 19.24), kind: 'shutter_sting', gain: 0.64 },
    { id: 'bak_sfx_5b', at: mapRel(5, 0.45, 20.75), kind: 'heartbeat', gain: 0.56 },
    { id: 'bak_sfx_6', at: mapRel(6, 0.12, 23.16), kind: 'jump_boing', gain: 0.5 },
    { id: 'bak_sfx_7a', at: mapRel(7, 0.04, 25.84), kind: 'scan_ping', gain: 0.64 },
    { id: 'bak_sfx_7b', at: mapRel(7, 0.34, 28.15), kind: 'magic_pop', gain: 0.66 },
    { id: 'bak_sfx_7c', at: mapRel(7, 0.8, 31.72), kind: 'slap', gain: 0.74 },
    { id: 'bak_sfx_7d', at: mapRel(7, 0.93, 32.7), kind: 'rimshot', gain: 0.68 },
  ];
}
