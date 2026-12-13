import type { PhraseCue, SfxCue } from './types';

export const FOREHEAD_TRICK_AUDIO_URL = '/assets/aistudio/dark_psychology_puck_45a686b1.wav';
export const FOREHEAD_TRICK_AUDIO_DURATION = 26.48;
export const FOREHEAD_TRICK_CLOSING_HOLD = 0.35;

export const FOREHEAD_TRICK_PHRASES: PhraseCue[] = [
  {
    id: 'ft_01',
    shotId: 1,
    shotTitle: 'Hook · Never Look Down',
    phrase: 'If someone tries to intimidate you — never look down.',
    keyCue: 'never look down',
    start: 0.0,
    end: 3.45,
    defaultStart: 0.0,
    defaultEnd: 3.45,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'ft_02',
    shotId: 2,
    shotTitle: 'Shift · One Inch Above Eyes',
    phrase: 'Instead, stare one inch above their eyes.',
    keyCue: 'one inch above',
    start: 3.45,
    end: 6.58,
    defaultStart: 3.45,
    defaultEnd: 6.58,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'ft_03',
    shotId: 3,
    shotTitle: 'Target · Center Of Forehead',
    phrase: 'Right at the center of their forehead.',
    keyCue: 'center of their forehead',
    start: 6.58,
    end: 8.75,
    defaultStart: 6.58,
    defaultEnd: 8.75,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'ft_04',
    shotId: 4,
    shotTitle: 'Mechanism · Breaks In Seconds',
    phrase: 'Here is why this breaks them in seconds.',
    keyCue: 'breaks them',
    start: 8.75,
    end: 11.6,
    defaultStart: 8.75,
    defaultEnd: 11.6,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'ft_05',
    shotId: 5,
    shotTitle: 'Psychology · Zero Threat Signal',
    phrase: "You aren't fighting for dominance, so they feel no threat.",
    keyCue: 'no threat',
    start: 11.6,
    end: 14.8,
    defaultStart: 11.6,
    defaultEnd: 14.8,
    location: 'brain_lab',
    lighting: 'dusk',
  },
  {
    id: 'ft_06',
    shotId: 6,
    shotTitle: 'Subconscious · Closely Judged',
    phrase: 'Yet their subconscious thinks they are being closely judged.',
    keyCue: 'closely judged',
    start: 14.8,
    end: 18.38,
    defaultStart: 14.8,
    defaultEnd: 18.38,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'ft_07',
    shotId: 7,
    shotTitle: 'Effect · Posture Drops & Rushed Words',
    phrase: 'Inside three seconds, their posture drops, and they start rushing their words.',
    keyCue: 'posture drops',
    start: 18.38,
    end: 23.18,
    defaultStart: 18.38,
    defaultEnd: 23.18,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'ft_08',
    shotId: 8,
    shotTitle: 'Payoff · Watch Who Owns The Room',
    phrase: 'Try this once... and watch who owns the room.',
    keyCue: 'owns the room',
    start: 23.18,
    end: 26.83,
    defaultStart: 23.18,
    defaultEnd: 26.83,
    location: 'brain_lab',
    lighting: 'night',
  },
];

export function buildForeheadTrickSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'ft_s01', at: mapRel('ft_01', 0.04, 0.14), kind: 'sting_low', gain: 0.72 },
    { id: 'ft_s02', at: mapRel('ft_01', 0.62, 2.15), kind: 'thud', gain: 0.76 },
    { id: 'ft_s03', at: mapRel('ft_02', 0.05, 3.62), kind: 'whoosh', gain: 0.65 },
    { id: 'ft_s04', at: mapRel('ft_02', 0.52, 5.08), kind: 'scan_ping', gain: 0.78 },
    { id: 'ft_s05', at: mapRel('ft_03', 0.1, 6.8), kind: 'clock_tick', gain: 0.65 },
    { id: 'ft_s06', at: mapRel('ft_03', 0.35, 7.34), kind: 'scan_ping', gain: 0.85 },
    { id: 'ft_s07', at: mapRel('ft_04', 0.08, 8.98), kind: 'sting_low', gain: 0.74 },
    { id: 'ft_s08', at: mapRel('ft_04', 0.45, 10.03), kind: 'zap', gain: 0.74 },
    { id: 'ft_s09', at: mapRel('ft_05', 0.14, 12.05), kind: 'chime', gain: 0.66 },
    { id: 'ft_s10', at: mapRel('ft_06', 0.08, 15.08), kind: 'heartbeat', gain: 0.82 },
    { id: 'ft_s11', at: mapRel('ft_06', 0.48, 16.52), kind: 'heartbeat', gain: 0.88 },
    { id: 'ft_s12', at: mapRel('ft_07', 0.05, 18.62), kind: 'clock_tick', gain: 0.74 },
    { id: 'ft_s13', at: mapRel('ft_07', 0.19, 19.28), kind: 'clock_tick', gain: 0.78 },
    { id: 'ft_s14', at: mapRel('ft_07', 0.33, 19.95), kind: 'clock_tick', gain: 0.84 },
    { id: 'ft_s15', at: mapRel('ft_07', 0.42, 20.38), kind: 'power_down', gain: 0.78 },
    { id: 'ft_s16', at: mapRel('ft_07', 0.68, 21.64), kind: 'whisper_wind', gain: 0.62 },
    { id: 'ft_s17', at: mapRel('ft_08', 0.06, 23.4), kind: 'whoosh', gain: 0.62 },
    { id: 'ft_s18', at: mapRel('ft_08', 0.42, 24.7), kind: 'chime', gain: 0.86 },
  ];
}
