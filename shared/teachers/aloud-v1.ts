import type { PaceV1 } from './robot-voice-v1';

/*
 * What the robot of the teachers' portal says out loud, when a teacher asks it to (BN-DEC-198). Whoever gives it a
 * voice is outside the school, and a classroom hears it: so a phrase is one of these, with numbers, a class and an
 * hour in it, and nothing else can be asked for. No name of a student and no grade fits in one.
 *
 * It hears itself through the microphone: no piece of a phrase is an order it would obey (`aloud.test.ts`).
 */
export const ALOUD_LINES_V1 = {
  on: 'Agora eu falo com você.',
  done: 'Pronto.',
  shown: 'Está na tela.',
  choose: 'Escolha na tela.',
  /** What is asked before something is done. Whoever answers says none of these words: "quero", "pode", "grava". */
  change: 'Quer que eu mude essa nota?',
  confirm: 'Olhe na tela. Quer que eu faça?',
  card: 'O cartão está na tela. Quer que eu faça?',
  lacks: 'Falta completar o cartão.',
  off: 'É dia sem aula. Quer que eu faça?',
  weekend: 'É fim de semana. Quer que eu faça?',
  saved: 'Tudo guardado.',
  booked: 'Reserva feita.',
  undone: 'Desfeito.',
  none: 'Ninguém.',
  unknown: 'Repita, por favor.',
  welcome: 'De nada!',
} as const;
/** What is left of some of them when the school wants it brief (BN-DEC-207). */
const BRIEF: Partial<Record<keyof typeof ALOUD_LINES_V1, string>> = {
  confirm: 'Quer que eu faça?',
  card: 'Quer que eu faça?',
};
/** What is counted: how it is called, alone and with others, whether it is a feminine word, and what is asked of it, when
 * it waits for a yes. */
const COUNTED = {
  students: { one: 'aluno', many: 'alunos', isShe: false, asks: '' },
  grades: { one: 'nota', many: 'notas', isShe: true, asks: 'Quer que eu lance?' },
  lessons: { one: 'aula', many: 'aulas', isShe: true, asks: '' },
} as const;
/** More than the school has of any of them. */
export const ALOUD_MOST_V1 = 999;
export const ALOUD_DAYS_V1 = [
  'hoje',
  'amanhã',
  'na segunda',
  'na terça',
  'na quarta',
  'na quinta',
  'na sexta',
  'no sábado',
  'no domingo',
] as const;
/** What is asked for: a phrase and, for who told the robot to slow down or to hurry, how fast. */
export type AloudAskedV1 = AloudV1 & { pace?: PaceV1 };
export type AloudV1 =
  | { say: keyof typeof ALOUD_LINES_V1 }
  | { say: keyof typeof COUNTED; many: number }
  /** A class as "7B", and the minute of the day it begins at. */
  | { say: 'lesson'; class: string; day: (typeof ALOUD_DAYS_V1)[number]; at: number };
export const ALOUD_COUNTED_V1 = Object.keys(COUNTED) as (keyof typeof COUNTED)[];

const UNITS = 'zero um dois três quatro cinco seis sete oito nove dez onze doze treze'.split(' ');
UNITS.push('catorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove');
const TENS = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta'];
TENS.push('oitenta', 'noventa');
const HUNDREDS = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos'];
HUNDREDS.push('seiscentos', 'setecentos', 'oitocentos', 'novecentos');
/** "Vinte e duas": a voice would say "vinte e dois notas". */
export function numberAloudV1(many: number, isShe = false): string {
  if (many === 100) return 'cem';
  const hundred = HUNDREDS[Math.floor(many / 100)]!;
  const rest = many % 100;
  const unit = rest < 20 ? rest : rest % 10;
  const name = isShe ? ({ 1: 'uma', 2: 'duas' }[unit] ?? UNITS[unit]!) : UNITS[unit]!;
  return [
    isShe ? hundred.replace(/os$/u, 'as') : hundred,
    rest < 20 ? '' : TENS[Math.floor(rest / 10)]!,
    unit || !many ? name : '',
  ]
    .filter(Boolean)
    .join(' e ');
}
const YEARS: Readonly<Record<string, string>> = {
  6: 'sexto',
  7: 'sétimo',
  8: 'oitavo',
  9: 'nono',
};
const LETTERS: Readonly<Record<string, string>> = {
  A: 'á',
  B: 'bê',
  C: 'cê',
  D: 'dê',
  E: 'é',
  F: 'éfe',
  G: 'gê',
  H: 'agá',
};
export const ALOUD_CLASS_V1 = /^[6-9][A-H]$/u;
const classAloud = (code: string) => `${YEARS[code[0]!]} ${LETTERS[code[1]!]}`;
/** "Às nove e quinze", "à uma", "ao meio-dia e dez". */
function hourAloud(at: number): string {
  const [hour, minute] = [Math.floor(at / 60), at % 60];
  const past = minute ? ` e ${numberAloudV1(minute)}` : '';
  if (hour === 12) return `ao meio-dia${past}`;
  return `${hour === 1 ? 'à' : 'às'} ${numberAloudV1(hour, true)}${past}`;
}
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** What is said, in the words a voice says well. */
export function aloudTextV1(phrase: AloudV1, isBrief = false): string {
  if ('at' in phrase)
    return capital(`${classAloud(phrase.class)}, ${phrase.day}, ${hourAloud(phrase.at)}.`);
  if (!('many' in phrase)) return (isBrief && BRIEF[phrase.say]) || ALOUD_LINES_V1[phrase.say];
  const { one, many: some, isShe, asks } = COUNTED[phrase.say];
  const isOne = phrase.many === 1;
  const counted = `${numberAloudV1(phrase.many, isShe)} ${isOne ? one : some}.`;
  if (isBrief) return [capital(counted), asks].filter(Boolean).join(' ');
  return isOne
    ? `É ${counted} ${asks || 'Está na tela.'}`
    : `São ${counted} ${asks || 'Estão na tela.'}`;
}

/** What is heard to choose a voice by: a number, a pause and a question. */
export const aloudSampleV1 = (isBrief: boolean): string =>
  `${aloudTextV1({ say: 'students', many: 8 }, isBrief)} ${ALOUD_LINES_V1.change}`;
/** What is said the most: made as soon as a voice is chosen, so that nobody waits for it. */
export const ALOUD_COMMON_V1: readonly AloudV1[] = [
  ...(Object.keys(ALOUD_LINES_V1) as (keyof typeof ALOUD_LINES_V1)[]).map((say) => ({ say })),
  ...ALOUD_COUNTED_V1.filter((say) => say !== 'lessons').flatMap((say) =>
    Array.from({ length: 20 }, (_, before) => ({ say, many: before + 1 })),
  ),
];

/** How many of them are still to be made, and whether the last ones could not be. */
export type AloudReadyV1 = { left: number; isAway: boolean; letters: number };

export const ALOUD_PATH_V1 = '/api/gradebook/teachers-aloud';
export type AloudAnswerV1 =
  /** The sound, an MP3 in base64. */
  | { state: 'said'; audio: string }
  /** Without the key, with the month's letters spent or nobody there to say it: the browser's own voice does. */
  | { state: 'away' };
/** A voice to be chosen, with the letters the month has had until it. */
export type AloudSampleV1 = AloudAnswerV1 & { letters: number };
