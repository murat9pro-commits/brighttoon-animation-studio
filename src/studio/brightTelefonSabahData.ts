import type { PhraseCue, SfxCue } from './types';

export const BRIGHT_TELEFON_SABAH_AUDIO_URL =
  '/assets/aistudio/keys_short_anne_mert_can_ce3d0d47.wav';
export const BRIGHT_TELEFON_SABAH_AUDIO_DURATION = 24.85;
export const BRIGHT_TELEFON_SABAH_CLOSING_HOLD = 0.5;

export const BRIGHT_TELEFON_SABAH_PHRASES: PhraseCue[] = [
  {
    id: 'bts_01',
    shotId: 1,
    shotTitle: '23:30 Kanca · Yatın Artık! (00:00 Yastık Altı İpucu)',
    phrase: 'Yatın artık! Bir çıt daha çıkarsa o telefonu kırarım!',
    keyCue: 'telefonu kırarım',
    start: 0.0,
    end: 4.0,
    defaultStart: 0.0,
    defaultEnd: 4.0,
    location: 'bedroom',
    lighting: 'night',
  },
  {
    id: 'bts_02',
    shotId: 2,
    shotTitle: '01:15 – 03:40 · Sadece Bir El Daha!',
    phrase: 'Uyudu... Sadece bir el daha atıp hemen yatıyorum.',
    keyCue: 'bir el daha',
    start: 4.0,
    end: 8.26,
    defaultStart: 4.0,
    defaultEnd: 8.26,
    location: 'bedroom',
    lighting: 'night',
  },
  {
    id: 'bts_03',
    shotId: 3,
    shotTitle: '05:50 · Ayak Sesi & Ölü Taklidi!',
    phrase: 'Şşt! Koridorda ayak sesi var! Çabuk ölü taklidi yap!',
    keyCue: 'ölü taklidi',
    start: 8.26,
    end: 12.06,
    defaultStart: 8.26,
    defaultEnd: 12.06,
    location: 'bedroom',
    lighting: 'night',
  },
  {
    id: 'bts_04',
    shotId: 4,
    shotTitle: '07:00 Sabah Baskını · Günaydın...',
    phrase: 'Günaydın... Demek ikiniz de bütün gece mışıl mışıl uyudunuz?',
    keyCue: 'mışıl mışıl uyudunuz',
    start: 12.06,
    end: 16.44,
    defaultStart: 12.06,
    defaultEnd: 16.44,
    location: 'bedroom',
    lighting: 'day',
  },
  {
    id: 'bts_05',
    shotId: 5,
    shotTitle: 'Mert Savunma · Gözümü Bile Açmadım!',
    phrase: 'Valla anne... gözümü bile açmadım, direkt uyudum.',
    keyCue: 'direkt uyudum',
    start: 16.44,
    end: 19.64,
    defaultStart: 16.44,
    defaultEnd: 19.64,
    location: 'bedroom',
    lighting: 'day',
  },
  {
    id: 'bts_06',
    shotId: 6,
    shotTitle: 'Ters Köşe Final · 99°C Fırın Gibi Telefon + Gönder!',
    phrase:
      'Öyle mi? Peki ilk saniyeden beri yastığın altında parlayan o telefon niye hâlâ fırın gibi sıcak?!',
    keyCue: 'fırın gibi sıcak',
    start: 19.64,
    end: 25.35,
    defaultStart: 19.64,
    defaultEnd: 25.35,
    location: 'bedroom',
    lighting: 'day',
  },
];

export function buildBrightTelefonSabahSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byShot = new Map(phrases.map((p) => [p.shotId, p]));
  const mapRel = (shotId: number, frac: number, fallback: number): number => {
    const p = byShot.get(shotId);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'bts_sfx_1a', at: mapRel(1, 0.02, 0.08), kind: 'door_rattle', gain: 0.62 },
    { id: 'bts_sfx_1b', at: mapRel(1, 0.72, 2.88), kind: 'thud', gain: 0.56 },
    { id: 'bts_sfx_2a', at: mapRel(2, 0.08, 4.35), kind: 'click', gain: 0.58 },
    { id: 'bts_sfx_2b', at: mapRel(2, 0.36, 5.55), kind: 'phone_tap', gain: 0.6 },
    { id: 'bts_sfx_2c', at: mapRel(2, 0.74, 7.15), kind: 'magic_pop', gain: 0.52 },
    { id: 'bts_sfx_3a', at: mapRel(3, 0.06, 8.5), kind: 'footstep', gain: 0.68 },
    { id: 'bts_sfx_3b', at: mapRel(3, 0.28, 9.32), kind: 'heartbeat', gain: 0.64 },
    { id: 'bts_sfx_3c', at: mapRel(3, 0.62, 10.6), kind: 'whoosh', gain: 0.58 },
    { id: 'bts_sfx_4a', at: mapRel(4, 0.02, 12.14), kind: 'door_creak', gain: 0.6 },
    { id: 'bts_sfx_4b', at: mapRel(4, 0.52, 14.32), kind: 'clock_tick', gain: 0.54 },
    { id: 'bts_sfx_5a', at: mapRel(5, 0.14, 16.9), kind: 'jump_boing', gain: 0.5 },
    { id: 'bts_sfx_6a', at: mapRel(6, 0.06, 19.98), kind: 'shutter_sting', gain: 0.66 },
    { id: 'bts_sfx_6b', at: mapRel(6, 0.34, 21.58), kind: 'scan_ping', gain: 0.68 },
    { id: 'bts_sfx_6c', at: mapRel(6, 0.68, 23.5), kind: 'slap', gain: 0.72 },
    { id: 'bts_sfx_6d', at: mapRel(6, 0.86, 24.55), kind: 'rimshot', gain: 0.66 },
  ];
}
