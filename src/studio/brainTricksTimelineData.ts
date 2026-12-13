import type { PhraseCue, SfxCue } from './types';

export const BRAIN_TRICKS_AUDIO_URL =
  '/assets/aistudio/brain_illusion_quiz_puck_7a5d6e93.wav';
export const BRAIN_TRICKS_AUDIO_DURATION = 34.36;
export const BRAIN_TRICKS_CLOSING_HOLD = 0.35;

export const BRAIN_TRICKS_PHRASES: PhraseCue[] = [
  {
    id: 'bt01',
    shotId: 1,
    shotTitle: 'Hook · Brain Is Lying',
    phrase: 'Your brain is lying to you right now.',
    keyCue: 'lying to you',
    start: 0.0,
    end: 2.95,
    defaultStart: 0.0,
    defaultEnd: 2.95,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'bt02',
    shotId: 2,
    shotTitle: 'Proof · In 10 Seconds',
    phrase: "I'll prove it in 10 seconds.",
    keyCue: '10 seconds',
    start: 2.95,
    end: 4.92,
    defaultStart: 2.95,
    defaultEnd: 4.92,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'bt03',
    shotId: 3,
    shotTitle: 'Target · Stare at Red Dot',
    phrase: 'Stare straight at the red dot in the center,',
    keyCue: 'red dot',
    start: 4.92,
    end: 7.52,
    defaultStart: 4.92,
    defaultEnd: 7.52,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'bt04',
    shotId: 4,
    shotTitle: 'Task · Count Jumps (Jump 1)',
    phrase: 'and count how many times the guy jumps.',
    keyCue: 'guy jumps',
    start: 7.52,
    end: 10.05,
    defaultStart: 7.52,
    defaultEnd: 10.05,
    location: 'brain_lab',
    lighting: 'day',
  },
  {
    id: 'bt05',
    shotId: 5,
    shotTitle: 'Trap · Don’t Look Away (Jump 2)',
    phrase: "Don't look away...",
    keyCue: "Don't look away",
    start: 10.05,
    end: 11.52,
    defaultStart: 10.05,
    defaultEnd: 11.52,
    location: 'brain_lab',
    lighting: 'dusk',
  },
  {
    id: 'bt06',
    shotId: 6,
    shotTitle: 'Trap · Keep Counting (Jumps 3–4)',
    phrase: 'Keep counting...',
    keyCue: 'Keep counting',
    start: 11.52,
    end: 12.9,
    defaultStart: 11.52,
    defaultEnd: 12.9,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'bt07',
    shotId: 7,
    shotTitle: 'Finish · And Stop (Jump 5)',
    phrase: 'and stop.',
    keyCue: 'stop',
    start: 12.9,
    end: 14.4,
    defaultStart: 12.9,
    defaultEnd: 14.4,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'bt08',
    shotId: 8,
    shotTitle: 'Check · Did You Get Five?',
    phrase: 'Did you get five?',
    keyCue: 'five',
    start: 14.4,
    end: 15.82,
    defaultStart: 14.4,
    defaultEnd: 15.82,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'bt09',
    shotId: 9,
    shotTitle: 'Fakeout · Congrats!',
    phrase: 'Congrats, you got it right.',
    keyCue: 'got it right',
    start: 15.82,
    end: 17.55,
    defaultStart: 15.82,
    defaultEnd: 17.55,
    location: 'brain_lab',
    lighting: 'night',
  },
  {
    id: 'bt10',
    shotId: 10,
    shotTitle: 'Twist Setup · Now Tell Me...',
    phrase: 'Now tell me...',
    keyCue: 'tell me',
    start: 17.55,
    end: 18.68,
    defaultStart: 17.55,
    defaultEnd: 18.68,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'bt11',
    shotId: 11,
    shotTitle: 'Reveal 1/4 · Pink T-Rex',
    phrase: 'Did you see the pink T-Rex dancing behind him?',
    keyCue: 'pink T-Rex',
    start: 18.68,
    end: 21.8,
    defaultStart: 18.68,
    defaultEnd: 21.8,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'bt12',
    shotId: 12,
    shotTitle: 'Reveal 2/4 · Shark Tank Window',
    phrase: 'Or the window turning into a shark tank?',
    keyCue: 'shark tank',
    start: 21.8,
    end: 24.35,
    defaultStart: 21.8,
    defaultEnd: 24.35,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'bt13',
    shotId: 13,
    shotTitle: 'Reveal 3/4 · Left Astronaut',
    phrase: 'What about the guy on the left turning into an astronaut?',
    keyCue: 'astronaut',
    start: 24.35,
    end: 27.35,
    defaultStart: 24.35,
    defaultEnd: 27.35,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'bt14',
    shotId: 14,
    shotTitle: 'Reveal 4/4 · Blue to Gold Hoodie',
    phrase: 'And his hoodie changing from blue to gold?',
    keyCue: 'blue to gold',
    start: 27.35,
    end: 29.9,
    defaultStart: 27.35,
    defaultEnd: 29.9,
    location: 'brain_lab',
    lighting: 'noir',
  },
  {
    id: 'bt15',
    shotId: 15,
    shotTitle: 'Loop CTA · Rewind & Comment Score',
    phrase: 'Missed one? Rewind right now to check, and comment how many you caught!',
    keyCue: 'Rewind right now',
    start: 29.9,
    end: 34.71,
    defaultStart: 29.9,
    defaultEnd: 34.71,
    location: 'brain_lab',
    lighting: 'noir',
  },
];

export function getBrainTricksJumpTimes(phrases: PhraseCue[]): number[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };
  return [
    mapRel('bt04', 0.52, 8.85),
    mapRel('bt05', 0.05, 10.12),
    mapRel('bt05', 0.88, 11.35),
    mapRel('bt06', 0.6, 12.35),
    mapRel('bt07', 0.25, 13.28),
  ];
}

export function buildBrainTricksSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };
  const jumps = getBrainTricksJumpTimes(phrases);

  return [
    { id: 'bts01', at: mapRel('bt01', 0.06, 0.18), kind: 'sting_low', gain: 0.66 },
    { id: 'bts02', at: mapRel('bt02', 0.16, 3.15), kind: 'click', gain: 0.72 },
    { id: 'bts03', at: mapRel('bt03', 0.18, 5.38), kind: 'scan_ping', gain: 0.72 },
    // 5 crisp jump boings synced to the 5 leaps
    { id: 'bts_j1', at: jumps[0], kind: 'jump_boing', gain: 0.78 },
    { id: 'bts_j2', at: jumps[1], kind: 'jump_boing', gain: 0.78 },
    { id: 'bts_j3', at: jumps[2], kind: 'jump_boing', gain: 0.78 },
    { id: 'bts_j4', at: jumps[3], kind: 'jump_boing', gain: 0.78 },
    { id: 'bts_j5', at: jumps[4], kind: 'jump_boing', gain: 0.82 },
    // Quiet subtle background hint during the test
    { id: 'bts_sub', at: mapRel('bt05', 0.55, 10.85), kind: 'ufo_wobble', gain: 0.28 },
    // Congrats chime + twist drop
    { id: 'bts_ok', at: mapRel('bt09', 0.12, 16.05), kind: 'chime', gain: 0.76 },
    { id: 'bts_tw', at: mapRel('bt10', 0.12, 17.72), kind: 'sting_low', gain: 0.62 },
    // 4 rapid-fire reveal hits
    { id: 'bts_r1', at: mapRel('bt11', 0.28, 19.55), kind: 'ufo_wobble', gain: 0.84 },
    { id: 'bts_r2', at: mapRel('bt12', 0.34, 22.65), kind: 'magic_pop', gain: 0.84 },
    { id: 'bts_r3', at: mapRel('bt13', 0.36, 25.42), kind: 'zap', gain: 0.84 },
    { id: 'bts_r4', at: mapRel('bt14', 0.36, 28.25), kind: 'elevator_ding', gain: 0.68 },
    // Loop rewind + final sting
    { id: 'bts_rw', at: mapRel('bt15', 0.28, 31.25), kind: 'rewind_whoosh', gain: 0.82 },
    { id: 'bts_end', at: mapRel('bt15', 0.84, 33.85), kind: 'shutter_sting', gain: 0.75 },
  ];
}
