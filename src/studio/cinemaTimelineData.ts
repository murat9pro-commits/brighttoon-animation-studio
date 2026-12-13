import type { PhraseCue, SfxCue } from './types';

export const CINEMA_AUDIO_URL =
  '/assets/aistudio/cinema_komedi_3karakter_dogal_b72b0064.wav';
export const CINEMA_AUDIO_DURATION = 47.88;
export const CINEMA_CLOSING_HOLD = 0.35;

export const CINEMA_PHRASES: PhraseCue[] = [
  {
    id: 'cs01',
    shotId: 1,
    shotTitle: 'Sinema · Önüne İri Yarı Kel Oturur',
    phrase:
      'Tam film başlayacak önüme kel oturdu! Salonun ışığı kafasından gözümü alıyor!',
    keyCue: 'kafasından gözümü alıyor',
    start: 0.0,
    end: 4.68,
    defaultStart: 0.0,
    defaultEnd: 4.68,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs02',
    shotId: 2,
    shotTitle: 'Adam Dolap Gibi · Cesaret Edemez',
    phrase:
      "Şunun ensesine bi' tane yapıştırsam diyorum da... Adam dolap gibi, ellese beni parçalar!",
    keyCue: 'Adam dolap gibi',
    start: 4.68,
    end: 10.05,
    defaultStart: 4.68,
    defaultEnd: 10.05,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs03',
    shotId: 3,
    shotTitle: 'Temel Yanına Oturur · 5.000 TL Teklif',
    phrase:
      "Kardeş... Şu öndeki kelin ensesine bi' tane geçir, sana 5.000 lira!",
    keyCue: 'sana 5.000 lira',
    start: 10.05,
    end: 14.22,
    defaultStart: 10.05,
    defaultEnd: 14.22,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs04',
    shotId: 4,
    shotTitle: '1. ŞAPLAK! · "Ula Hasan?"',
    phrase: "'5.000 mi? Hemen!' — [ŞAP!] — 'Ula Hasan, sen burada mıydın?'",
    keyCue: 'Ula Hasan',
    start: 14.22,
    end: 18.35,
    defaultStart: 14.22,
    defaultEnd: 18.35,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs05',
    shotId: 5,
    shotTitle: 'Kel Adam Ters Ters Döner',
    phrase: "'Ne Hasan'ı kardeşim? Benzetmişsin!'",
    keyCue: "Ne Hasan'ı kardeşim",
    start: 18.35,
    end: 21.64,
    defaultStart: 18.35,
    defaultEnd: 21.64,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs06',
    shotId: 6,
    shotTitle: 'Temel Masumca Özür Diler',
    phrase: "'Pardon kardeşim, karanlıkta karıştırdım.'",
    keyCue: 'karanlıkta karıştırdım',
    start: 21.64,
    end: 24.22,
    defaultStart: 21.64,
    defaultEnd: 24.22,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs07',
    shotId: 7,
    shotTitle: '10.000 TL Teklif · 2. ŞAPLAK!',
    phrase:
      "'Al 5.000'ini... Hadi bi' tane daha yapıştır, 10.000 veriyorum!' — [ŞAAAP!]",
    keyCue: '10.000 veriyorum',
    start: 24.22,
    end: 28.76,
    defaultStart: 24.22,
    defaultEnd: 28.76,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs08',
    shotId: 8,
    shotTitle: '"Ula Hasan Sensin İşte!"',
    phrase: "'Ula Hasan, sensin işte, yeme beni!'",
    keyCue: 'yeme beni',
    start: 28.76,
    end: 31.72,
    defaultStart: 28.76,
    defaultEnd: 31.72,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs09',
    shotId: 9,
    shotTitle: 'Kel Adam Kızıp En Öne Kaçar',
    phrase: "'Yahu Hasan değilim kardeşim, bi' film izletmediniz!'",
    keyCue: 'film izletmediniz',
    start: 31.72,
    end: 35.5,
    defaultStart: 31.72,
    defaultEnd: 35.5,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs10',
    shotId: 10,
    shotTitle: 'Cebindeki Tüm Para! · Temel Öne Geçer',
    phrase:
      "'Bak bak en öne oturdu! Git arkasına bi' tane daha yapıştır, cebimdeki tüm parayı vereceğim!'",
    keyCue: 'cebimdeki tüm parayı',
    start: 35.5,
    end: 41.44,
    defaultStart: 35.5,
    defaultEnd: 41.44,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs11',
    shotId: 11,
    shotTitle: '3. MEGA ŞAPLAK! · Ön Sırada Şok',
    phrase: "[GÜMM ŞAAAP!] — 'Ula Hasan! Burada mıydın be?!'",
    keyCue: 'Burada mıydın be',
    start: 41.44,
    end: 44.16,
    defaultStart: 41.44,
    defaultEnd: 44.16,
    location: 'cinema_hall',
    lighting: 'night',
  },
  {
    id: 'cs12',
    shotId: 12,
    shotTitle: 'Final · "Arkadaki Adamı Sen Sanıp..."',
    phrase:
      "'Ben de yarım saattir arkadaki adamı sen sanıp ensesine vuruyordum!'",
    keyCue: 'arkadaki adamı sen sanıp',
    start: 44.16,
    end: 48.23,
    defaultStart: 44.16,
    defaultEnd: 48.23,
    location: 'cinema_hall',
    lighting: 'night',
  },
];

export function buildCinemaSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'css01', at: mapRel('cs01', 0.1, 0.45), kind: 'whoosh', gain: 0.55 },
    { id: 'css02', at: mapRel('cs01', 0.48, 2.2), kind: 'magic_pop', gain: 0.52 },
    { id: 'css03', at: mapRel('cs02', 0.52, 7.4), kind: 'sting_low', gain: 0.55 },
    { id: 'css04', at: mapRel('cs03', 0.08, 10.35), kind: 'chair_creak', gain: 0.65 },
    { id: 'css05', at: mapRel('cs03', 0.85, 13.6), kind: 'cash_cha_ching', gain: 0.78 },
    // Slap #1 right in the silence gap between "Hemen." (15.94s) and "Ula Hasan" (16.66s)
    { id: 'css06', at: mapRel('cs04', 0.475, 16.18), kind: 'slap', gain: 0.98 },
    { id: 'css07', at: mapRel('cs05', 0.08, 18.6), kind: 'chair_creak', gain: 0.58 },
    { id: 'css08', at: mapRel('cs07', 0.14, 24.85), kind: 'cash_cha_ching', gain: 0.72 },
    { id: 'css09', at: mapRel('cs07', 0.86, 28.12), kind: 'cash_cha_ching', gain: 0.82 },
    // Slap #2 right in the silence gap after "10.000 veriyorum." (28.38s -> 28.98s)
    { id: 'css10', at: mapRel('cs07', 0.969, 28.62), kind: 'slap', gain: 1.0 },
    { id: 'css11', at: mapRel('cs09', 0.14, 32.25), kind: 'chair_creak', gain: 0.7 },
    { id: 'css12', at: mapRel('cs09', 0.65, 34.15), kind: 'footstep', gain: 0.65 },
    { id: 'css13', at: mapRel('cs10', 0.72, 39.75), kind: 'cash_cha_ching', gain: 0.85 },
    { id: 'css14', at: mapRel('cs10', 0.94, 41.05), kind: 'footstep', gain: 0.6 },
    // Slap #3 right in the silence gap after "vereceğim." (41.20s -> 42.12s)
    { id: 'css15', at: mapRel('cs11', 0.088, 41.68), kind: 'slap', gain: 1.05 },
    { id: 'css16', at: mapRel('cs11', 0.11, 41.74), kind: 'jump_boing', gain: 0.52 },
    // Punchline rimshot right after "vuruyordum." (47.58s)
    { id: 'css17', at: mapRel('cs12', 0.87, 47.7), kind: 'rimshot', gain: 0.92 },
  ];
}
