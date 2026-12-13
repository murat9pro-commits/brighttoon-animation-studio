import type { PhraseCue, SfxCue } from './types';

export const BRAIN_AUDIO_URL =
  '/assets/aistudio/beynin_sana_yalan_soyluyor_seslendirme_a143cd19.wav';
export const BRAIN_AUDIO_DURATION = 25.64;
export const BRAIN_CLOSING_HOLD = 0.35;

export const BRAIN_PHRASES: PhraseCue[] = [
  {
    id: 'b01',
    shotId: 1,
    shotTitle: 'Beynin Sana Yalan Söylüyor',
    phrase: 'Şu an beynin sana büyük bir yalan söylüyor.',
    keyCue: 'yalan söylüyor',
    start: 0.00,
    end: 2.65,
    defaultStart: 0.00,
    defaultEnd: 2.65,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'b02',
    shotId: 2,
    shotTitle: '10 Saniyede Kanıt',
    phrase: 'On saniyede kanıtlayacağım.',
    keyCue: 'On saniyede',
    start: 2.65,
    end: 4.55,
    defaultStart: 2.65,
    defaultEnd: 4.55,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'b03',
    shotId: 3,
    shotTitle: 'Kırmızı Noktaya Odaklan (Zıplama 1)',
    phrase: 'Ortadaki kırmızı noktaya odaklan ve çöp adamın kaç kez zıpladığını say.',
    keyCue: 'kırmızı noktaya odaklan',
    start: 4.55,
    end: 9.35,
    defaultStart: 4.55,
    defaultEnd: 9.35,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'b04',
    shotId: 4,
    shotTitle: 'Gözünü Ayırma (Zıplama 2)',
    phrase: 'Gözünü sakın ayırma,',
    keyCue: 'sakın ayırma',
    start: 9.35,
    end: 11.15,
    defaultStart: 9.35,
    defaultEnd: 11.15,
    location: 'brain_lab',
    lighting: 'dusk',
  },
  {
    id: 'b05',
    shotId: 5,
    shotTitle: 'Saymaya Devam Et (Zıplama 3-4)',
    phrase: 'dikkatlice saymaya devam et,',
    keyCue: 'saymaya devam et',
    start: 11.15,
    end: 13.18,
    defaultStart: 11.15,
    defaultEnd: 13.18,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'b06',
    shotId: 6,
    shotTitle: 'Tamam (Zıplama 5)',
    phrase: 'tamam.',
    keyCue: 'tamam',
    start: 13.18,
    end: 14.30,
    defaultStart: 13.18,
    defaultEnd: 14.30,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'b07',
    shotId: 7,
    shotTitle: 'Beş mi Saydın?',
    phrase: 'Beş mi saydın?',
    keyCue: 'Beş mi saydın',
    start: 14.30,
    end: 15.50,
    defaultStart: 14.30,
    defaultEnd: 15.50,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'b08',
    shotId: 8,
    shotTitle: 'Tebrikler Doğru Bildin',
    phrase: 'Tebrikler, doğru bildin.',
    keyCue: 'doğru bildin',
    start: 15.50,
    end: 17.05,
    defaultStart: 15.50,
    defaultEnd: 17.05,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'b09',
    shotId: 9,
    shotTitle: 'İfşa 1: Arkadaki Uzaylı',
    phrase: 'Peki arkadan yürüyen uzaylıyı,',
    keyCue: 'uzaylıyı',
    start: 17.05,
    end: 19.25,
    defaultStart: 17.05,
    defaultEnd: 19.25,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'b10',
    shotId: 10,
    shotTitle: 'İfşa 2: Havanın Kararması',
    phrase: 'havanın kararmasını',
    keyCue: 'havanın kararmasını',
    start: 19.25,
    end: 20.62,
    defaultStart: 19.25,
    defaultEnd: 20.62,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'b11',
    shotId: 11,
    shotTitle: 'İfşa 3: Soldaki Adam',
    phrase: 've soldaki adamın değiştiğini fark ettin mi?',
    keyCue: 'soldaki adamın',
    start: 20.62,
    end: 23.15,
    defaultStart: 20.62,
    defaultEnd: 23.15,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'b12',
    shotId: 12,
    shotTitle: 'Başa Sarıp Kontrol Et',
    phrase: 'Görmediysen hemen başa sarıp kontrol et!',
    keyCue: 'başa sarıp kontrol et',
    start: 23.15,
    end: 25.99,
    defaultStart: 23.15,
    defaultEnd: 25.99,
    location: 'brain_lab',
    lighting: 'noir',
  },
];

export function getBrainJumpTimes(phrases: PhraseCue[]): number[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };
  return [
    mapRel('b03', 0.60, 7.43),
    mapRel('b04', 0.36, 10.00),
    mapRel('b05', 0.18, 11.52),
    mapRel('b05', 0.72, 12.61),
    mapRel('b06', 0.35, 13.57),
  ];
}

export function buildBrainSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number): number => {
    const p = byId.get(id);
    if (!p) return 0;
    return p.start + (p.end - p.start) * frac;
  };
  const jumps = getBrainJumpTimes(phrases);

  return [
    { id: 'bs1', at: mapRel('b01', 0.08), kind: 'sting_low', gain: 0.65 },
    { id: 'bs2', at: mapRel('b02', 0.20), kind: 'click', gain: 0.72 },
    { id: 'bs3', at: mapRel('b03', 0.14), kind: 'scan_ping', gain: 0.7 },
    // 5 clear jump boings synced with animation jumps
    { id: 'bs_j1', at: jumps[0], kind: 'jump_boing', gain: 0.78 },
    { id: 'bs_j2', at: jumps[1], kind: 'jump_boing', gain: 0.78 },
    { id: 'bs_j3', at: jumps[2], kind: 'jump_boing', gain: 0.78 },
    { id: 'bs_j4', at: jumps[3], kind: 'jump_boing', gain: 0.78 },
    { id: 'bs_j5', at: jumps[4], kind: 'jump_boing', gain: 0.8 },
    // Subtle background cues (quiet enough not to spoil, crisp on rewatch)
    { id: 'bs_ufo', at: mapRel('b05', 0.35), kind: 'ufo_wobble', gain: 0.38 },
    { id: 'bs_ok', at: mapRel('b08', 0.15), kind: 'chime', gain: 0.75 },
    // 3 big reveal hits
    { id: 'bs_r1', at: mapRel('b09', 0.35), kind: 'ufo_wobble', gain: 0.85 },
    { id: 'bs_r2', at: mapRel('b10', 0.25), kind: 'magic_pop', gain: 0.82 },
    { id: 'bs_r3', at: mapRel('b11', 0.30), kind: 'zap', gain: 0.85 },
    { id: 'bs_rw', at: mapRel('b12', 0.45), kind: 'rewind_whoosh', gain: 0.8 },
    { id: 'bs_end', at: mapRel('b12', 0.82), kind: 'shutter_sting', gain: 0.75 },
  ];
}
