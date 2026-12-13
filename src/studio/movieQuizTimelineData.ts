import type { PhraseCue, SfxCue } from './types';

export const MOVIE_QUIZ_AUDIO_URL =
  '/assets/aistudio/movie_quiz_english_host_puck_c0dcba61.wav';
export const MOVIE_QUIZ_AUDIO_DURATION = 54.72;
export const MOVIE_QUIZ_CLOSING_HOLD = 0.35;

export interface QuizQuestionMeta {
  index: 1 | 2 | 3 | 4 | 5;
  title: string;
  metaTag: string;
  difficulty: string;
  accentColor: string;
  imageUrl: string;
  clueStart: number;
  countdownStart: number;
  revealStart: number;
  endTime: number;
}

export const MOVIE_QUIZ_QUESTIONS: QuizQuestionMeta[] = [
  {
    index: 1,
    title: 'TITANIC',
    metaTag: '1997 · MOVIE',
    difficulty: 'EASY',
    accentColor: '#38BDF8',
    imageUrl: '/assets/aistudio/Two_figures_on_ocean_liner_b5a0b107_2K_12aaa960.jpg',
    clueStart: 5.05,
    countdownStart: 10.35,
    revealStart: 13.55,
    endTime: 15.25,
  },
  {
    index: 2,
    title: 'THE MATRIX',
    metaTag: '1999 · MOVIE',
    difficulty: 'MEDIUM',
    accentColor: '#22C55E',
    imageUrl: '/assets/aistudio/Figure_dodging_bullets_on_rooftop_1377e151_2K_fd7dd731.jpg',
    clueStart: 15.25,
    countdownStart: 18.85,
    revealStart: 22.3,
    endTime: 23.75,
  },
  {
    index: 3,
    title: 'SQUID GAME',
    metaTag: '2021 · SERIES',
    difficulty: 'MEDIUM',
    accentColor: '#F43F5E',
    imageUrl: '/assets/aistudio/Guard_beside_glass_piggy_bank_5ad9fd0a_2K_f8b0caf5.jpg',
    clueStart: 23.75,
    countdownStart: 29.55,
    revealStart: 32.1,
    endTime: 33.45,
  },
  {
    index: 4,
    title: 'BREAKING BAD',
    metaTag: '2008 · SERIES',
    difficulty: 'HARD',
    accentColor: '#06B6D4',
    imageUrl: '/assets/aistudio/Figures_extracting_glowing_blue___a4b5f8f3_2K_4039f07c.jpg',
    clueStart: 33.45,
    countdownStart: 38.4,
    revealStart: 40.75,
    endTime: 42.35,
  },
  {
    index: 5,
    title: 'INCEPTION',
    metaTag: '2010 · 1% LEGEND',
    difficulty: '1% ONLY',
    accentColor: '#A855F7',
    imageUrl: '/assets/aistudio/Spinning_top_on_wooden_table_807a0ac0_2K_92182f26.jpg',
    clueStart: 42.35,
    countdownStart: 48.15,
    revealStart: 50.85,
    endTime: 52.05,
  },
];

export const MOVIE_QUIZ_PHRASES: PhraseCue[] = [
  {
    id: 'mq01',
    shotId: 1,
    shotTitle: 'Hook · Only 1% Guess All 5!',
    phrase: "Only 1% of people can guess all 5 movies and shows! Let's test your brain!",
    keyCue: 'Only 1% of people',
    start: 0.0,
    end: 5.05,
    defaultStart: 0.0,
    defaultEnd: 5.05,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq02',
    shotId: 2,
    shotTitle: 'Q1 Clue · Ship & Ocean',
    phrase: 'Number one. Starting super easy. Look at the ship and the ocean...',
    keyCue: 'ship and the ocean',
    start: 5.05,
    end: 10.35,
    defaultStart: 5.05,
    defaultEnd: 10.35,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq03',
    shotId: 3,
    shotTitle: 'Q1 Countdown · 3, 2, 1',
    phrase: 'Three... two... one...',
    keyCue: 'Three',
    start: 10.35,
    end: 13.45,
    defaultStart: 10.35,
    defaultEnd: 13.45,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq04',
    shotId: 4,
    shotTitle: 'Q1 Reveal · TITANIC',
    phrase: "It's TITANIC!",
    keyCue: 'TITANIC',
    start: 13.45,
    end: 15.25,
    defaultStart: 13.45,
    defaultEnd: 15.25,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq05',
    shotId: 5,
    shotTitle: 'Q2 Clue · Bullet Dodge',
    phrase: 'Number two. Slow-motion bullet dodge... Do you recognize this iconic scene?',
    keyCue: 'bullet dodge',
    start: 15.25,
    end: 20.65,
    defaultStart: 15.25,
    defaultEnd: 20.65,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq06',
    shotId: 6,
    shotTitle: 'Q2 Reveal · THE MATRIX',
    phrase: "Time's up! THE MATRIX!",
    keyCue: 'THE MATRIX',
    start: 20.65,
    end: 23.75,
    defaultStart: 20.65,
    defaultEnd: 23.75,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq07',
    shotId: 7,
    shotTitle: 'Q3 Clue · Pink Suit & Piggy Bank',
    phrase: 'Number three. Pink jumpsuit, triangle mask, and a giant piggy bank. Think fast!',
    keyCue: 'triangle mask',
    start: 23.75,
    end: 29.55,
    defaultStart: 23.75,
    defaultEnd: 29.55,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq08',
    shotId: 8,
    shotTitle: 'Q3 Countdown · 3, 2, 1',
    phrase: 'Three... two... one...',
    keyCue: 'Three',
    start: 29.55,
    end: 32.05,
    defaultStart: 29.55,
    defaultEnd: 32.05,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq09',
    shotId: 9,
    shotTitle: 'Q3 Reveal · SQUID GAME',
    phrase: 'SQUID GAME!',
    keyCue: 'SQUID GAME',
    start: 32.05,
    end: 33.45,
    defaultStart: 32.05,
    defaultEnd: 33.45,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq10',
    shotId: 10,
    shotTitle: 'Q4 Clue · Desert RV & Blue Crystals',
    phrase: 'Number four, getting harder! A vintage camper van in the desert, with glowing blue crystals. Got it?',
    keyCue: 'blue crystals',
    start: 33.45,
    end: 40.45,
    defaultStart: 33.45,
    defaultEnd: 40.45,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq11',
    shotId: 11,
    shotTitle: 'Q4 Reveal · BREAKING BAD',
    phrase: "It's BREAKING BAD!",
    keyCue: 'BREAKING BAD',
    start: 40.45,
    end: 42.35,
    defaultStart: 40.45,
    defaultEnd: 42.35,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq12',
    shotId: 12,
    shotTitle: 'Q5 Clue · Folding City & Top',
    phrase: 'And number five. Only true movie legends get this one! A folding city and a spinning top...',
    keyCue: 'spinning top',
    start: 42.35,
    end: 48.15,
    defaultStart: 42.35,
    defaultEnd: 48.15,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq13',
    shotId: 13,
    shotTitle: 'Q5 Countdown · 3, 2, 1',
    phrase: 'Three... two... one...',
    keyCue: 'Three',
    start: 48.15,
    end: 50.75,
    defaultStart: 48.15,
    defaultEnd: 50.75,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq14',
    shotId: 14,
    shotTitle: 'Q5 Reveal · INCEPTION',
    phrase: 'INCEPTION!',
    keyCue: 'INCEPTION',
    start: 50.75,
    end: 52.05,
    defaultStart: 50.75,
    defaultEnd: 52.05,
    location: 'quiz_stage',
    lighting: 'night',
  },
  {
    id: 'mq15',
    shotId: 15,
    shotTitle: 'Outro · Score 0-5 CTA',
    phrase: 'How many did you get? Drop your score in the comments!',
    keyCue: 'Drop your score',
    start: 52.05,
    end: 55.07,
    defaultStart: 52.05,
    defaultEnd: 55.07,
    location: 'quiz_stage',
    lighting: 'night',
  },
];

export function buildMovieQuizSfxCues(phrases: PhraseCue[]): SfxCue[] {
  const byId = new Map(phrases.map((p) => [p.id, p]));
  const mapRel = (id: string, frac: number, fallback: number): number => {
    const p = byId.get(id);
    if (!p) return fallback;
    return p.start + (p.end - p.start) * frac;
  };

  return [
    { id: 'mqs01', at: mapRel('mq01', 0.03, 0.15), kind: 'whoosh', gain: 0.58 },
    { id: 'mqs02', at: mapRel('mq02', 0.02, 5.1), kind: 'whoosh', gain: 0.52 },
    // Q1 3-2-1 ticks
    { id: 'mqs03', at: mapRel('mq03', 0.1, 10.65), kind: 'clock_tick', gain: 0.78 },
    { id: 'mqs04', at: mapRel('mq03', 0.43, 11.7), kind: 'clock_tick', gain: 0.82 },
    { id: 'mqs05', at: mapRel('mq03', 0.76, 12.7), kind: 'clock_tick', gain: 0.88 },
    // Q1 Reveal
    { id: 'mqs06', at: mapRel('mq04', 0.1, 13.63), kind: 'magic_pop', gain: 0.72 },
    { id: 'mqs07', at: mapRel('mq04', 0.14, 13.7), kind: 'elevator_ding', gain: 0.56 },

    // Q2
    { id: 'mqs08', at: mapRel('mq05', 0.02, 15.32), kind: 'whoosh', gain: 0.52 },
    { id: 'mqs09', at: mapRel('mq05', 0.72, 19.15), kind: 'clock_tick', gain: 0.72 },
    { id: 'mqs10', at: mapRel('mq05', 0.88, 20.0), kind: 'clock_tick', gain: 0.78 },
    { id: 'mqs11', at: mapRel('mq06', 0.14, 21.08), kind: 'clock_tick', gain: 0.84 },
    { id: 'mqs12', at: mapRel('mq06', 0.56, 22.38), kind: 'magic_pop', gain: 0.74 },
    { id: 'mqs13', at: mapRel('mq06', 0.6, 22.5), kind: 'elevator_ding', gain: 0.58 },

    // Q3
    { id: 'mqs14', at: mapRel('mq07', 0.02, 23.82), kind: 'whoosh', gain: 0.52 },
    { id: 'mqs15', at: mapRel('mq08', 0.12, 29.85), kind: 'clock_tick', gain: 0.78 },
    { id: 'mqs16', at: mapRel('mq08', 0.44, 30.65), kind: 'clock_tick', gain: 0.82 },
    { id: 'mqs17', at: mapRel('mq08', 0.76, 31.45), kind: 'clock_tick', gain: 0.88 },
    { id: 'mqs18', at: mapRel('mq09', 0.12, 32.22), kind: 'magic_pop', gain: 0.76 },
    { id: 'mqs19', at: mapRel('mq09', 0.16, 32.28), kind: 'elevator_ding', gain: 0.58 },

    // Q4
    { id: 'mqs20', at: mapRel('mq10', 0.02, 33.52), kind: 'whoosh', gain: 0.55 },
    { id: 'mqs21', at: mapRel('mq10', 0.74, 38.65), kind: 'clock_tick', gain: 0.72 },
    { id: 'mqs22', at: mapRel('mq10', 0.86, 39.45), kind: 'clock_tick', gain: 0.78 },
    { id: 'mqs23', at: mapRel('mq10', 0.96, 40.18), kind: 'clock_tick', gain: 0.84 },
    { id: 'mqs24', at: mapRel('mq11', 0.18, 40.8), kind: 'magic_pop', gain: 0.78 },
    { id: 'mqs25', at: mapRel('mq11', 0.22, 40.88), kind: 'elevator_ding', gain: 0.6 },

    // Q5 Legend
    { id: 'mqs26', at: mapRel('mq12', 0.02, 42.42), kind: 'whoosh', gain: 0.58 },
    { id: 'mqs27', at: mapRel('mq13', 0.12, 48.45), kind: 'clock_tick', gain: 0.82 },
    { id: 'mqs28', at: mapRel('mq13', 0.44, 49.3), kind: 'clock_tick', gain: 0.86 },
    { id: 'mqs29', at: mapRel('mq13', 0.78, 50.2), kind: 'clock_tick', gain: 0.92 },
    { id: 'mqs30', at: mapRel('mq14', 0.14, 50.92), kind: 'chime', gain: 0.84 },
    { id: 'mqs31', at: mapRel('mq14', 0.24, 51.06), kind: 'rimshot', gain: 0.78 },

    // Outro score card
    { id: 'mqs32', at: mapRel('mq15', 0.06, 52.22), kind: 'cash_cha_ching', gain: 0.75 },
  ];
}
