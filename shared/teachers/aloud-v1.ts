import { plainV1 } from './names-v1';
import type { PaceV1 } from './robot-voice-v1';

/*
 * What the robot of the teachers' portal says out loud, when a teacher asks it to (BN-DEC-198), in its own words
 * (BN-DEC-218). Whoever gives it a voice is outside the school: so a phrase is one of these, with numbers, a class and an
 * hour in it, and nothing else can be asked for. Of a student there are only the first name and the grade, in phrases
 * that say no class; the name is put in by the server, and such a phrase is never kept.
 *
 * It hears itself through the microphone: no piece of a phrase is an order it would obey, nor a yes or a no
 * (`aloud.test.ts`).
 */
/** Each in the ways there are to say it, one after the other so that it does not repeat itself. What asks for a yes is
 * always said alike: that is how it is known at once. */
export const ALOUD_LINES_V1 = {
  on: ['Agora eu falo com você.'],
  hello: ['Oi! Em que eu ajudo?', 'Oi! Estou por aqui.'],
  done: ['Pronto.', 'Prontinho.', 'Feito.'],
  /** Of what is only to be read: there is nothing else to say of it. */
  shown: ['Está na tela.', 'Aqui está.', 'Achei. Dê uma olhada.', 'Olhe o que eu achei.'],
  choose: ['Qual você quer?', 'Tem mais de uma opção. Qual delas?'],
  whom: ['De quem você fala?'],
  /** What is asked before something is done. */
  change: ['Quer que eu troque essa nota?'],
  confirm: ['Olhe na tela. Quer que eu faça?'],
  card: ['O cartão está na tela. Quer que eu faça?'],
  free: ['Esse horário está livre. Quer que eu marque?'],
  lacks: ['Falta completar o cartão.'],
  off: ['É dia sem aula. Quer que eu faça?'],
  weekend: ['É fim de semana. Quer que eu faça?'],
  saved: ['Tudo guardado.', 'Guardei tudo.'],
  booked: ['Horário marcado.', 'Marquei o horário.'],
  undone: ['Desfeito.', 'Desfiz.'],
  dropped: ['Descartei.', 'Joguei fora.'],
  none: ['Ninguém.', 'Olhei todos: ninguém.'],
  failed: ['Essa eu fico devendo. O motivo está na tela.'],
  unknown: ['Repita, por favor.', 'Ouvi mal. Como é?', 'Essa me escapou. Como é?'],
  welcome: ['Imagina!', 'Disponha!'],
} as const satisfies Record<string, readonly string[]>;
export type AloudLineV1 = keyof typeof ALOUD_LINES_V1;
/** What is left of some of them when the school wants it brief (BN-DEC-207). */
const BRIEF: Partial<Record<AloudLineV1, string>> = {
  confirm: 'Quer que eu faça?',
  card: 'Quer que eu faça?',
  free: 'Quer que eu marque?',
};
export const ALOUD_COUNTED_V1 = ['students', 'grades', 'saved-grades', 'rooms'] as const;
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
/** How students are, as it is said after "está" or by itself. */
const STANDINGS = {
  below: 'abaixo da média',
  blank: 'sem nota',
  recovery: 'de recuperação',
} as const;
export type AloudStandingV1 = keyof typeof STANDINGS;
export const ALOUD_STANDINGS_V1 = Object.keys(STANDINGS) as AloudStandingV1[];
/** The pages that open, and whether what is there is of one class. */
const PAGES = {
  hoje: { name: 'a página de hoje', isOfClass: false },
  sala: { name: 'a sala', isOfClass: true },
  mapa: { name: 'o mapa', isOfClass: true },
  notas: { name: 'as notas', isOfClass: true },
  semana: { name: 'a semana', isOfClass: false },
  calendario: { name: 'o calendário', isOfClass: false },
  nuvem: { name: 'a nuvem', isOfClass: false },
  folha: { name: 'a folha', isOfClass: false },
  escola: { name: 'a escola', isOfClass: false },
} as const;
export type AloudPageV1 = keyof typeof PAGES;
export const ALOUD_PAGES_V1 = Object.keys(PAGES) as AloudPageV1[];
const PERIODS = {
  term1: 'primeiro trimestre',
  term2: 'segundo trimestre',
  term3: 'terceiro trimestre',
  year: 'ano todo',
} as const;
export type AloudPeriodV1 = keyof typeof PERIODS;
export const ALOUD_PERIODS_V1 = Object.keys(PERIODS) as AloudPeriodV1[];
type DayV1 = (typeof ALOUD_DAYS_V1)[number];
/** "NF" is of who did not do it, and null of who has none. */
export type AloudGradeV1 = number | 'NF' | null;
/** As many students as are named, and ways as are asked about, at once: with more of them they are only counted. */
export const ALOUD_FEW_V1 = 3;

type PlainV1 =
  | { say: AloudLineV1 }
  | { say: (typeof ALOUD_COUNTED_V1)[number]; many: number }
  /** A class as "7B", and the minute of the day it begins at. */
  | { say: 'lesson'; class: string; day: DayV1; at: number }
  /** The lessons of a day, and when the first one begins. */
  | { say: 'day'; day: DayV1; many: number; first?: number }
  /** How many students of a class or, without it, of all of the teacher's are so; `isFew` is of a class that is well. */
  | { say: 'class'; of: AloudStandingV1; many: number; class?: string; isFew?: boolean }
  | { say: 'size'; class: string; many: number }
  | { say: 'opened'; class?: string; page?: AloudPageV1 }
  /** Which class or which period is meant. */
  | { say: 'which'; among: string[] };
/** With who it is of, by their ids. */
type NamedV1 =
  /** What a student has in the year, in a trimester or in an assessment, and how much is left to the least. */
  | {
      say: 'student';
      who: string[];
      of: 'year' | 'term' | 'mark';
      has: AloudGradeV1;
      left?: number;
    }
  /** A grade that waits for a yes: what it is now, and what it will be. */
  | { say: 'mark'; who: string[]; from: AloudGradeV1; to: AloudGradeV1 }
  | { say: 'list'; who: string[]; of: AloudStandingV1 }
  /** Who is meant, of the ones who are called so. */
  | { say: 'who'; who: string[] };
/** What Claude wrote, as the server let it be said: with its `seal`, which is what is asked for. */
export type AloudOwnV1 = { say: 'own'; text: string; seal: string };
/** A phrase, and which of the ways there are to say it. */
export type AloudV1 = (PlainV1 | NamedV1 | AloudOwnV1) & { way?: number };
/** What is asked for: a phrase and, for who told the robot to slow down or to hurry, how fast. Of its own words only the
 * seal is taken: no text comes from a page. */
export type AloudAskedV1 = (PlainV1 | NamedV1 | Omit<AloudOwnV1, 'text'>) & {
  way?: number;
  pace?: PaceV1;
};
/** Whom a phrase names: nobody, in most of them. */
export const aloudWhoV1 = (phrase: AloudAskedV1): readonly string[] =>
  'who' in phrase ? phrase.who : [];

/** Whether there may be somebody in it: then it is never kept, and goes to no voice but the ones that may have it. */
export const isPersonalV1 = (phrase: AloudAskedV1): boolean =>
  phrase.say === 'own' || aloudWhoV1(phrase).length > 0;

/** How a student is called out loud: only the first name or, when another one in the class has it, the number in the
 * call. Without the `sex`, which the register may not say, the name goes with no "o" and no "a". */
export type AloudCalledV1 = { first: string; name: string; sex: 'F' | 'M' | null };
type PersonV1 = { readonly name: string; readonly number: number; readonly sex: 'F' | 'M' | null };
const firstOf = ({ name }: Pick<PersonV1, 'name'>) =>
  capital(/^[\p{L}\p{M}'’-]*/u.exec(name.trim())![0].toLocaleLowerCase('pt-BR'));
/** `others` is the class, with the student or without. */
export function aloudCalledV1(
  student: PersonV1,
  others: readonly Pick<PersonV1, 'name' | 'number'>[],
): AloudCalledV1 {
  const first = firstOf(student);
  const isShared = others.some(
    (one) => one.number !== student.number && plainV1(firstOf(one)) === plainV1(first),
  );
  return first && !isShared
    ? { first, name: first, sex: student.sex }
    : { first, name: `número ${numberAloudV1(student.number)}`, sex: 'M' };
}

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
/** "Sete e meio", "seis vírgula vinte e cinco", "sete vírgula zero cinco". */
function pointsAloud(points: number): string {
  const [whole, part] = [
    Math.floor(Math.round(points * 100) / 100),
    Math.round(points * 100) % 100,
  ];
  if (!part) return numberAloudV1(whole);
  if (part === 50) return whole ? `${numberAloudV1(whole)} e meio` : 'meio ponto';
  const decimals = part % 10 ? part : part / 10;
  const isLate = part < 10 && part % 10 > 0;
  return `${numberAloudV1(whole)} vírgula ${isLate ? 'zero ' : ''}${numberAloudV1(decimals)}`;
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
/** "Sétimo bê". */
export const aloudClassV1 = (code: string) => `${YEARS[code[0]!]} ${LETTERS[code[1]!]}`;
/** "Às nove e quinze", "à uma", "ao meio-dia e dez". */
function hourAloud(at: number): string {
  const [hour, minute] = [Math.floor(at / 60), at % 60];
  const past = minute ? ` e ${numberAloudV1(minute)}` : '';
  if (hour === 12) return `ao meio-dia${past}`;
  return `${hour === 1 ? 'à' : 'às'} ${numberAloudV1(hour, true)}${past}`;
}
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

const AND = new Intl.ListFormat('pt-BR');
const OR = new Intl.ListFormat('pt-BR', { type: 'disjunction' });
/** "O Davi". */
const withWord = ({ name, sex }: AloudCalledV1) => (sex ? { F: 'a ', M: 'o ' }[sex] : '') + name;
/** "Do Davi". */
const ofThem = ({ name, sex }: AloudCalledV1) => (sex ? { F: 'da ', M: 'do ' }[sex] : 'de ') + name;
/** "Uma aula", "três aulas". */
const lessonsAloud = (many: number) =>
  `${numberAloudV1(many, true)} ${many === 1 ? 'aula' : 'aulas'}`;

/** "São oito notas.", "É uma nota." */
function countedWays(
  { say, many }: Extract<PlainV1, { many: number; say: (typeof ALOUD_COUNTED_V1)[number] }>,
  isBrief: boolean,
) {
  const isOne = many === 1;
  if (say === 'rooms') return [`Você tem ${numberAloudV1(many, true)} turma${isOne ? '' : 's'}.`];
  if (say === 'saved-grades')
    return [isOne ? 'Guardei a nota.' : `Guardei as ${numberAloudV1(many, true)} notas.`];
  const isShe = say === 'grades';
  const noun = (isShe ? 'nota' : 'aluno') + (isOne ? '' : 's');
  const counted = `${numberAloudV1(many, isShe)} ${noun}.`;
  const is = isOne ? 'É' : 'São';
  const own = isBrief ? capital(counted) : `${is} ${counted}`;
  if (isShe) return [`${own} Quer que eu lance?`];
  return isBrief ? [own] : [own, `Achei ${counted}`];
}
function dayWays({ day, many, first }: Extract<PlainV1, { say: 'day' }>, isBrief: boolean) {
  if (!many)
    return isBrief ? [`Sem aula ${day}.`] : [`Você está sem aula ${day}.`, `Sem aula ${day}.`];
  const counted = lessonsAloud(many);
  const which = many === 1 ? '' : 'a primeira ';
  const begins = first === undefined ? '' : `, ${which}${hourAloud(first)}`;
  if (isBrief) return [`${capital(counted)}${begins}.`];
  return [`Você tem ${counted} ${day}${begins}.`, `${capital(day)} você tem ${counted}${begins}.`];
}
function classWays(
  { of, many, class: code, isFew }: Extract<PlainV1, { say: 'class' }>,
  isBrief: boolean,
) {
  const how = STANDINGS[of];
  const at = code ? ` no ${aloudClassV1(code)}` : '';
  const counted = many ? numberAloudV1(many) : 'ninguém';
  if (isBrief) return [`${capital(counted)} ${how}.`];
  if (!many) return [`Ninguém ${how}${at}.`, `Boa notícia: ninguém ${how}${at}.`];
  const verb = many === 1 ? 'está' : 'estão';
  if (!code) return [`${capital(counted)} ${verb} ${how}.`, `Ao todo, ${counted} ${how}.`];
  if (isFew)
    return [
      `O ${aloudClassV1(code)} está bem, só ${counted} ${how}.`,
      `${capital(at.trim())}, só ${counted} ${how}.`,
    ];
  return [`${capital(at.trim())}, ${counted} ${verb} ${how}.`, `${capital(counted)} ${how}${at}.`];
}
function openedWays({ class: code, page }: Extract<PlainV1, { say: 'opened' }>) {
  const its = page && PAGES[page];
  const ofClass = code && (!its || its.isOfClass) ? aloudClassV1(code) : '';
  const ofIts = ofClass && ` do ${ofClass}`;
  const what = its ? its.name + ofIts : `o ${ofClass}`;
  return [`Abri ${what}.`, `Pronto, ${what}.`];
}
function studentWays(
  { of, has, left }: Extract<NamedV1, { say: 'student' }>,
  who: AloudCalledV1,
  isBrief: boolean,
) {
  const they = capital(withWord(who));
  if (has === null) return [`${they} ainda está sem nota.`];
  if (has === 'NF') return [`${they} ficou sem fazer.`];
  const points = pointsAloud(has);
  if (isBrief) return [`${capital(who.name)}, ${points}.`];
  if (of === 'mark') return [`${they} tirou ${points}.`];
  const at = of === 'year' ? 'no ano' : 'no trimestre';
  const lacks = left && left < 2 ? 'falta' : 'faltam';
  const far = left ? `, ${lacks} ${pointsAloud(left)}` : '';
  const end = left === 0 && of === 'year' ? ' e já tem o mínimo' : far;
  return [`${they} está com ${points} ${at}${end}.`, `${they} tem ${points} ${at}${end}.`];
}
/** What becomes of a grade, always in the same words. */
function markWay({ from, to }: Extract<NamedV1, { say: 'mark' }>, who: AloudCalledV1): string {
  const they = capital(withWord(who));
  const now = typeof from === 'number' ? `o ${pointsAloud(from)}` : '';
  if (to === null)
    return now ? `Quer que eu tire ${now} ${ofThem(who)}?` : ALOUD_LINES_V1.change[0];
  const undone = now ? `tire ${now}` : 'lance';
  if (to === 'NF') return `${they} ficou sem fazer. Quer que eu ${undone}?`;
  if (now) return `Quer que eu troque ${now} ${ofThem(who)} por ${pointsAloud(to)}?`;
  return from === 'NF'
    ? `${they} estava sem fazer. Quer que eu ponha ${pointsAloud(to)}?`
    : `${they} tirou ${pointsAloud(to)}. Quer que eu lance?`;
}
function listWays(
  { of }: Extract<NamedV1, { say: 'list' }>,
  people: readonly AloudCalledV1[],
  isBrief: boolean,
) {
  const how = STANDINGS[of];
  if (isBrief) return [`${capital(AND.format(people.map(({ name }) => name)))}.`];
  const names = AND.format(people.map((one) => withWord(one)));
  const verb = people.length === 1 ? 'está' : 'estão';
  return [`${capital(names)} ${verb} ${how}.`, `Só ${names} ${verb} ${how}.`];
}
function whoWay(people: readonly AloudCalledV1[]): string {
  const names = [...new Set(people.map(({ first }) => first))];
  return names.length === 1 ? `Qual ${names[0]!}?` : `${OR.format(names)}?`;
}
function whichWays(among: readonly string[]) {
  const each = among.map((one) => PERIODS[one as AloudPeriodV1] ?? aloudClassV1(one));
  const named = each.map((one) => `o ${one}`);
  return [`${capital(OR.format(each))}?`, `É ${OR.format(named)}?`];
}
/** Every way there is to say it, with the students it is of as they are called. */
function waysOf(
  phrase: AloudV1,
  isBrief: boolean,
  called: (id: string) => AloudCalledV1,
): readonly string[] {
  switch (phrase.say) {
    case 'students':
    case 'grades':
    case 'saved-grades':
    case 'rooms':
      return countedWays(phrase, isBrief);
    case 'lesson': {
      const when = `${aloudClassV1(phrase.class)}, ${phrase.day}, ${hourAloud(phrase.at)}.`;
      return isBrief ? [capital(when)] : [capital(when), `A próxima é no ${when}`];
    }
    case 'day':
      return dayWays(phrase, isBrief);
    case 'class':
      return classWays(phrase, isBrief);
    case 'size': {
      const counted = `${numberAloudV1(phrase.many)} ${phrase.many === 1 ? 'aluno' : 'alunos'}.`;
      return isBrief ? [capital(counted)] : [`O ${aloudClassV1(phrase.class)} tem ${counted}`];
    }
    case 'opened':
      return openedWays(phrase);
    case 'which':
      return whichWays(phrase.among);
    case 'student':
      return studentWays(phrase, called(phrase.who[0]!), isBrief);
    case 'mark':
      return [markWay(phrase, called(phrase.who[0]!))];
    case 'list':
      return listWays(phrase, phrase.who.map(called), isBrief);
    case 'who':
      return [whoWay(phrase.who.map(called))];
    case 'own':
      return [phrase.text];
    default: {
      const brief = isBrief && BRIEF[phrase.say];
      return brief ? [brief] : ALOUD_LINES_V1[phrase.say];
    }
  }
}
const NOBODY: AloudCalledV1 = { first: '', name: '', sex: null };
/** In how many ways it is said. */
export const aloudWaysV1 = (phrase: AloudV1, isBrief = false): number =>
  waysOf(phrase, isBrief, () => NOBODY).length;
/** What is said, in the words a voice says well. Whoever it names is as `called` says. */
export function aloudTextV1(
  phrase: AloudV1,
  isBrief = false,
  called: (id: string) => AloudCalledV1 = () => NOBODY,
): string {
  const ways = waysOf(phrase, isBrief, called);
  return ways[(phrase.way ?? 0) % ways.length]!;
}

/** What is heard to choose a voice by: a number, a pause and a question. */
export const aloudSampleV1 = (isBrief: boolean): string =>
  `${aloudTextV1({ say: 'students', many: 8 }, isBrief)} ${ALOUD_LINES_V1.change[0]}`;
/** What is said the most, in every way: made as soon as a voice is chosen, so that nobody waits for it. */
export const ALOUD_COMMON_V1: readonly AloudV1[] = [
  ...(Object.keys(ALOUD_LINES_V1) as AloudLineV1[]).map((say): AloudV1 => ({ say })),
  ...(['students', 'grades'] as const).flatMap((say) =>
    Array.from({ length: 20 }, (_, before): AloudV1 => ({ say, many: before + 1 })),
  ),
].flatMap((phrase) =>
  Array.from({ length: aloudWaysV1(phrase) }, (_, way) => ({ ...phrase, way })),
);

/** How many of them are still to be made, and whether the last ones could not be. */
export type AloudReadyV1 = { left: number; isAway: boolean; letters: number };

export const ALOUD_PATH_V1 = '/api/gradebook/teachers-aloud';
export type AloudAnswerV1 =
  /** The sound, an MP3 in base64, and the words of it when they name somebody: how is for the server to say. */
  | { state: 'said'; audio: string; text?: string }
  /** Without the key, with the month's letters spent or nobody there to say it: the browser's own voice does. */
  | { state: 'away' };
/** A voice to be chosen, with the letters the month has had until it. */
export type AloudSampleV1 = AloudAnswerV1 & { letters: number };
