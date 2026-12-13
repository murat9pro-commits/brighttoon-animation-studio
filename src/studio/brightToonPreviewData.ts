import type { PhraseCue, SfxCue } from './types';

export const BRIGHT_TOON_PREVIEW_AUDIO_URL = '';
export const BRIGHT_TOON_PREVIEW_AUDIO_DURATION = 18.0;
export const BRIGHT_TOON_PREVIEW_CLOSING_HOLD = 0.0;

export const BRIGHT_TOON_PREVIEW_PHRASES: PhraseCue[] = [
  {
    id: 'btp_01',
    shotId: 1,
    shotTitle: 'Sınıf · Üst Belge & Oturma Düzeni',
    phrase: 'Sahne 1: Geniş beyaz gözler, küçük siyah gözbebekleri ve üstte okunaklı belge.',
    keyCue: 'üstte belge',
    start: 0.0,
    end: 3.0,
    defaultStart: 0.0,
    defaultEnd: 3.0,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'btp_02',
    shotId: 2,
    shotTitle: 'Diyalog · Konuşan & Tepki Veren',
    phrase: 'Sahne 2: Sadece konuşan karakterin ağzı oynar; diğeri göz ve mimikle tepki verir.',
    keyCue: 'diyalog tepkisi',
    start: 3.0,
    end: 6.0,
    defaultStart: 3.0,
    defaultEnd: 6.0,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'btp_03',
    shotId: 3,
    shotTitle: 'Karşılaştırma · Konuşma Balonu & Grafik',
    phrase: 'Sahne 3: Üst yarıda sade grafik, konuşma balonu ve sinsi rakip Aras.',
    keyCue: 'grafik ve balon',
    start: 6.0,
    end: 9.0,
    defaultStart: 6.0,
    defaultEnd: 9.0,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'btp_04',
    shotId: 4,
    shotTitle: 'Hareket · Yürüme ve Sıraya Oturma',
    phrase: 'Sahne 4: Okunaklı yürüme animasyonu ve sıraya oturunca doğal poz geçişi.',
    keyCue: 'yürüme ve oturma',
    start: 9.0,
    end: 12.0,
    defaultStart: 9.0,
    defaultEnd: 12.0,
    location: 'turkish_living_room',
    lighting: 'day',
  },
  {
    id: 'btp_05',
    shotId: 5,
    shotTitle: 'Mekan Değişimi · Ev Salonu (Aynı Stil)',
    phrase: 'Sahne 5: Farklı mekanda bile birebir aynı çizgi kalınlığı ve düz vektör stili.',
    keyCue: 'farklı mekan',
    start: 12.0,
    end: 15.0,
    defaultStart: 12.0,
    defaultEnd: 15.0,
    location: 'home',
    lighting: 'day',
  },
  {
    id: 'btp_06',
    shotId: 6,
    shotTitle: 'Kadro · %43 Kafa Oranı & Tutarlılık',
    phrase: 'Sahne 6: Tüm özgün karakter kadrosunda kilitli oranlar ve temiz stil bütünlüğü.',
    keyCue: 'tüm kadro',
    start: 15.0,
    end: 18.0,
    defaultStart: 15.0,
    defaultEnd: 18.0,
    location: 'turkish_living_room',
    lighting: 'day',
  },
];

export function buildBrightToonPreviewSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'bt_01', at: mapRel(1, 0.35, 1.05), kind: 'magic_pop', gain: 0.52 },
    { id: 'bt_02', at: mapRel(2, 0.15, 3.45), kind: 'chime', gain: 0.5 },
    { id: 'bt_03', at: mapRel(3, 0.25, 6.75), kind: 'click', gain: 0.52 },
    { id: 'bt_04', at: mapRel(4, 0.25, 9.75), kind: 'footstep', gain: 0.5 },
    { id: 'bt_05', at: mapRel(5, 0.2, 12.6), kind: 'whoosh', gain: 0.48 },
    { id: 'bt_06', at: mapRel(6, 0.65, 16.95), kind: 'rimshot', gain: 0.55 },
  ];
}
