import type { PhraseCue, SfxCue } from './types';

export const LEVEL_TWO_AUDIO_URL = '/assets/aistudio/level_two_quiz_puck_016b1ed0.wav';
export const LEVEL_TWO_AUDIO_DURATION = 22.6;
export const LEVEL_TWO_CLOSING_HOLD = 0.35;

export const LEVEL_TWO_PHRASES: PhraseCue[] = [
  {
    id: 'l2_01',
    shotId: 1,
    shotTitle: 'Hook · Level Two',
    phrase: 'Level two.',
    keyCue: 'Level two',
    start: 0.0,
    end: 1.01,
    defaultStart: 0.0,
    defaultEnd: 1.01,
    location: 'brain_lab',
    lighting: 'dusk',
  },
  {
    id: 'l2_02',
    shotId: 2,
    shotTitle: 'Challenge · Nobody Passes',
    phrase: 'Nobody passes this.',
    keyCue: 'Nobody passes',
    start: 1.01,
    end: 2.75,
    defaultStart: 1.01,
    defaultEnd: 2.75,
    location: 'brain_lab',
    lighting: 'dusk',
  },
  {
    id: 'l2_03',
    shotId: 3,
    shotTitle: 'Task · Track Bouncing Blue Ball (Bounce 1–2)',
    phrase: 'Track the bouncing blue ball and count how many times it hits the floor.',
    keyCue: 'hits the floor',
    start: 2.75,
    end: 6.45,
    defaultStart: 2.75,
    defaultEnd: 6.45,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'l2_04',
    shotId: 4,
    shotTitle: "Trap · Don't Blink (Bounce 3–4)",
    phrase: "Don't blink...",
    keyCue: "Don't blink",
    start: 6.45,
    end: 7.56,
    defaultStart: 6.45,
    defaultEnd: 7.56,
    location: 'brain_lab',
    lighting: 'dusk',
  },
  {
    id: 'l2_05',
    shotId: 5,
    shotTitle: 'Trap · Keep Counting (Bounce 5)',
    phrase: 'Keep counting...',
    keyCue: 'Keep counting',
    start: 7.56,
    end: 8.81,
    defaultStart: 7.56,
    defaultEnd: 8.81,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'l2_06',
    shotId: 6,
    shotTitle: 'Finish · And Stop (Bounce 6)',
    phrase: 'And stop.',
    keyCue: 'stop',
    start: 8.81,
    end: 9.92,
    defaultStart: 8.81,
    defaultEnd: 9.92,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'l2_07',
    shotId: 7,
    shotTitle: 'Check · Got Six?',
    phrase: 'Got six?',
    keyCue: 'Got six',
    start: 9.92,
    end: 11.15,
    defaultStart: 9.92,
    defaultEnd: 11.15,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'l2_08',
    shotId: 8,
    shotTitle: 'Fakeout · Easy Part',
    phrase: 'That was the easy part.',
    keyCue: 'easy part',
    start: 11.15,
    end: 12.66,
    defaultStart: 11.15,
    defaultEnd: 12.66,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'l2_09',
    shotId: 9,
    shotTitle: 'Twist · Now Tell Me',
    phrase: 'Now tell me...',
    keyCue: 'tell me',
    start: 12.66,
    end: 13.73,
    defaultStart: 12.66,
    defaultEnd: 13.73,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'l2_10',
    shotId: 10,
    shotTitle: 'Reveal 1/4 · Guard Vanished',
    phrase: 'Did you see the guard vanish?',
    keyCue: 'guard vanish',
    start: 13.73,
    end: 15.32,
    defaultStart: 13.73,
    defaultEnd: 15.32,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'l2_11',
    shotId: 11,
    shotTitle: 'Reveal 2/4 · Thief Stole Diamond',
    phrase: 'The thief steal the diamond?',
    keyCue: 'steal the diamond',
    start: 15.32,
    end: 16.92,
    defaultStart: 15.32,
    defaultEnd: 16.92,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'l2_12',
    shotId: 12,
    shotTitle: 'Reveal 3/4 · Sign Changed to BLIND',
    phrase: 'The sign change to BLIND?',
    keyCue: 'BLIND',
    start: 16.92,
    end: 18.65,
    defaultStart: 16.92,
    defaultEnd: 18.65,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'l2_13',
    shotId: 13,
    shotTitle: 'Reveal 4/4 · Ball Turned Red',
    phrase: 'Or the ball turn red?',
    keyCue: 'turn red',
    start: 18.65,
    end: 20.09,
    defaultStart: 18.65,
    defaultEnd: 20.09,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'l2_14',
    shotId: 14,
    shotTitle: 'Loop CTA · Rewind & Comment',
    phrase: 'Rewind right now and comment what you missed!',
    keyCue: 'Rewind right now',
    start: 20.09,
    end: 22.95,
    defaultStart: 20.09,
    defaultEnd: 22.95,
    location: 'brain_lab',
    lighting: 'noir',
  },
];

export interface BallBounceEvent {
  tHit: number;
  x: number;
}

export function getLevelTwoBounceSchedule(phrases: PhraseCue[]): BallBounceEvent[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { tHit: mapRel('l2_03', 0.34, 4.01), x: 325 },
    { tHit: mapRel('l2_03', 0.72, 5.41), x: 715 },
    { tHit: mapRel('l2_04', 0.12, 6.58), x: 410 },
    { tHit: mapRel('l2_05', 0.08, 7.66), x: 665 },
    { tHit: mapRel('l2_05', 0.86, 8.63), x: 375 },
    { tHit: mapRel('l2_06', 0.56, 9.43), x: 540 },
  ];
}

export function buildLevelTwoSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };
  const bounces = getLevelTwoBounceSchedule(phrases);

  return [
    { id: 'l2s01', at: mapRel('l2_01', 0.08, 0.08), kind: 'sting_low', gain: 0.68 },
    { id: 'l2s02', at: mapRel('l2_02', 0.16, 1.2), kind: 'scan_ping', gain: 0.7 },
    // 6 crisp floor-bounce hits
    ...bounces.map((b, idx) => ({
      id: `l2b_${idx + 1}`,
      at: b.tHit,
      kind: 'thud' as const,
      gain: idx === 5 ? 0.74 : 0.62,
    })),
    // Subtle fakeout chime + twist drop
    { id: 'l2s_ok', at: mapRel('l2_07', 0.15, 10.1), kind: 'chime', gain: 0.76 },
    { id: 'l2s_tw', at: mapRel('l2_09', 0.14, 12.82), kind: 'sting_low', gain: 0.68 },
    // 4 rapid-fire reveal hits
    { id: 'l2s_r1', at: mapRel('l2_10', 0.25, 14.12), kind: 'whisper_wind', gain: 0.76 },
    { id: 'l2s_r2', at: mapRel('l2_11', 0.28, 15.77), kind: 'magic_pop', gain: 0.84 },
    { id: 'l2s_r3', at: mapRel('l2_12', 0.35, 17.52), kind: 'zap', gain: 0.84 },
    { id: 'l2s_r4', at: mapRel('l2_13', 0.36, 19.16), kind: 'elevator_ding', gain: 0.72 },
    // Rewind loop CTA
    { id: 'l2s_rw', at: mapRel('l2_14', 0.14, 20.5), kind: 'rewind_whoosh', gain: 0.82 },
    { id: 'l2s_end', at: mapRel('l2_14', 0.86, 22.55), kind: 'shutter_sting', gain: 0.74 },
  ];
}
