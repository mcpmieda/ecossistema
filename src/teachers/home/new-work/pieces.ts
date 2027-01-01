import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import { plainV1 } from '../../../../shared/teachers/names-v1';
import { dateOf, isoOf, SCHOOL } from '../../school';
import { subjectName } from '../../subjects';
import { ALL, type Known } from '../answers';
import { setOf, TERM, termOf } from '../question-text';
import { classIn, listIn } from '../understand';
import { asWords } from '../wordings';

/*
 * What is said of a new activity besides its name: how much it is worth, its day or days, its classes and its
 * trimester. Each one is taken out of the request, wherever it is, and what is left is read after it.
 */
export const either = (words: string) => words.trim().replaceAll(/\s+/gu, '|');
export const whole = (some: string) =>
  new RegExp(String.raw`(?<![a-z\d])(?:${some})(?![a-z\d])`, 'gu');

/** In the place of what was taken. */
const BAR = '|';
/** A request whose pieces are taken one by one, each with as many signs left in its place: a name is then as it was
 * written. */
export function sentence(said: string) {
  let text = said;
  return {
    get text() {
      return text;
    },
    get plain() {
      return plainV1(text);
    },
    /** Everything that is so, in its place. */
    take(words: RegExp, isIt: (found: RegExpExecArray) => boolean = () => true) {
      const found = [...plainV1(text).matchAll(words)].filter(isIt);
      for (const { index, 0: piece } of found) this.cut(index, index + piece.length);
      return found;
    },
    cut(from: number, to: number) {
      text = text.slice(0, from) + BAR.padEnd(to - from) + text.slice(to);
    },
  };
}
export type Sentence = ReturnType<typeof sentence>;

/** What may come right after a number of points, or a day of the week: "4 pontos cardeais" and "segunda guerra" are
 * part of a name. */
const GOES_ON = String.raw`(?=[\s,.;:!?|]*(?:$|\||(?:${either(
  `e que para pra pro no na nos nas do dia com chamada chamado chama se ela ele o a hoje amanha ontem depois por obrigado
  obrigada ta ok mas ai viu ja ate agora tambem sobre nao robo cada ao valendo vale vai entao so mesmo essa esta nessa
  nesta data prazo turma turmas entrega entregar valor nome daqui proxima segunda terca quarta quinta sexta sabado`,
)})(?![a-z\d])|\d+(?:[.,]\d+)? ?pontos?(?![a-z])))`;
export const NUMBER = String.raw`(\d{1,3}(?:[.,]\d{1,2})?)(?![\d.,/]*\d)(?! ?%| por cento)`;
const POINTS = '(?:pontos?|pts?|pontinhos?)';
const WORTH = [
  whole(
    `(?:valer|vale|valera|valendo|valha|valeria)(?: (?:so|apenas|ate|no maximo|um total de|uns|de 0 a))* ${NUMBER}(?: ${POINTS})?`,
  ),
  whole(
    `(?:valor|peso|pontuacao)(?: (?:maxim[oa]|total|dela|dele|da atividade|e|de|para|pra|por|vai ser|sera|fica|seria|que))* ${NUMBER}(?: ${POINTS})?(?! de [a-z])`,
  ),
  whole(`(?:de 0 a )?${NUMBER} ?${POINTS}${GOES_ON}`),
];
/** "Aumenta 2 pontos" says how many more, and not how many. */
export const MORE = asWords(
  String.raw`(?:aument(?:a|ar|e)|diminu(?:i|ir|a)|tir(?:a|ar|e)|sob(?:e|em)|subir|suba|a?baix(?:a|ar|e)|desc(?:e|er|a)|acrescent(?:a|ar|e)|som(?:a|ar|e))(?! (?:[oa] (?:valor|pontuacao|nota) )?(?:para|pra|por)\b)|mais|menos|metade|dobro`,
);
/** With halves in digits: "2 e meio", "um ponto e meio", "meio ponto". */
export const inHalves = (text: string) =>
  text
    .replace(/(\d) v[ií]rgula (?=\d)/giu, '$1,')
    .replace(/(?<!\p{L})um(?= ponto)/giu, '1')
    .replace(/(\d) e meio(?!\p{L})/giu, '$1,5')
    .replace(/(\d)( pontos?) e meio(?!\p{L})/giu, '$1,5$2')
    .replace(/(?<!\p{L})meio(?= ponto)/giu, '0,5');
/** What it is worth; null when that is said in two ways. */
export function worthIn(text: Sentence): number | null | undefined {
  const said = WORTH.flatMap((words) => text.take(words)).map(([, points]) =>
    Number(points!.replace(',', '.')),
  );
  const [worth, ...others] = new Set(said);
  if (worth === undefined) return undefined;
  return others.length ? null : worth;
}

const MONTHS = setOf(
  'janeiro fevereiro marco abril maio junho julho agosto setembro outubro novembro dezembro',
);
const MONTH = [...MONTHS].join('|');
const WEEKDAYS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const FIRST = String.raw`(\d{1,2}|primeiro)[ºo°]?`;
const dayNumber = (said: string) => (said === 'primeiro' ? 1 : Number(said));
/** So many days from today. */
const after = (days: number) => {
  const { date } = SCHOOL.today;
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
};
/** A day of the year of the school; null when there is none. Before the first month is the last one of the year before. */
function dayIn(day: number, month: number, year = SCHOOL.year): Date | null {
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === SCHOOL.year && date.getDate() === day ? date : null;
}
const IS_PAST = /\b(?:foi|passad[oa])\b/u;
/** As many days gone by as a day of this month may be and still be meant. */
const JUST_GONE = -7;
/** "Dia 15": of this month or, when that one is long gone, of the next; of what was done, the last one. Of an activity
 * that has a day already, it is of the month of that day. */
export function nearDay(day: number, said: string, now: string | null): Date | null {
  const { date } = SCHOOL.today;
  const isPast = IS_PAST.test(said);
  const of = now && !isPast ? dateOf(now) : date;
  const months = (isPast ? [1, 0] : [1, 2]).map((month) => of.getMonth() + month);
  const isIt = (one: Date) => {
    const away = Math.round((one.getTime() - date.getTime()) / 86_400_000);
    return isPast ? away <= 0 : away >= JUST_GONE;
  };
  return months.flatMap((month) => dayIn(day, month, date.getFullYear()) ?? []).find(isIt) ?? null;
}
const NEAR: Readonly<Record<string, number>> = {
  'depois de amanha': 2,
  amanha: 1,
  hoje: 0,
  ontem: -1,
  anteontem: -2,
};
/** The one to come, the one of the next week, "sexta que vem", or the last one. Of an activity that has a day already, it
 * is the one beside that day. */
function weekDay(
  name: string,
  which: string,
  { now, isNext, isPutOff }: { now: string | null; isNext: boolean; isPutOff: boolean },
): Date {
  const { weekday, date } = SCHOOL.today;
  const day = WEEKDAYS.indexOf(name);
  if (now && !which && !isNext) {
    const own = dateOf(now);
    const beside = ((day - own.getDay() + 10) % 7) - 3;
    own.setDate(own.getDate() + beside + (isPutOff && beside <= 0 ? WEEKDAYS.length : 0));
    // Nobody calls today by its name.
    if (own > date) return own;
  }
  const ahead = (day - weekday + 7) % 7 || 7;
  if (which.includes('passada')) return after(ahead - 7 || -7);
  // The next week begins on its Monday.
  return after(which ? ((day + 6) % 7) - ((weekday + 6) % 7) + 7 : ahead);
}
const AS_MANY: Readonly<Record<string, number>> = { um: 1, uma: 1, duas: 2 };
type DayRead = (found: RegExpExecArray, said: string, now: string | null) => Date | null;
/** The ways to say a day, the longest first and the day of the week the last. */
const DAYS: readonly (readonly [RegExp, DayRead])[] = [
  [
    whole(String.raw`(?:dia )?(\d{1,2})/(\d{1,2})(?:/(\d{4}|\d{2}))?`),
    ([, day, month, year]) =>
      dayIn(Number(day), Number(month), year ? Number(year.padStart(4, '20')) : undefined),
  ],
  [
    whole(String.raw`(?:dia )?${FIRST} de (${MONTH})(?: d[eo] (\d{4}))?`),
    ([, day, month, year]) =>
      dayIn(dayNumber(day!), [...MONTHS].indexOf(month!) + 1, year ? Number(year) : undefined),
  ],
  [
    whole(
      `(?:dia ${FIRST} (?:d[eo]|n[eo])(?:ste| proximo)? mes(?: que vem)?|(?:mes que vem|proximo mes) (?:no )?dia ${FIRST})`,
    ),
    ([said, day, other]) =>
      dayIn(
        dayNumber(day ?? other!),
        SCHOOL.today.date.getMonth() + 1 + Number(/que vem|proximo/u.test(said)),
        SCHOOL.today.date.getFullYear(),
      ),
  ],
  [
    whole(String.raw`(?:dia|data) (\d{1,2}) do (?:mes )?(\d{1,2})`),
    ([, day, month]) => dayIn(Number(day), Number(month)),
  ],
  [
    whole(String.raw`daqui(?: a)? (um|uma|duas|\d{1,2}) (dia|semana)s?`),
    ([, many, what]) =>
      after((AS_MANY[many!] ?? Number(many)) * (what === 'semana' ? WEEKDAYS.length : 1)),
  ],
  [
    whole(String.raw`dia ${FIRST}(?! (?:d[oe] )?(?:mes|\d))`),
    ([, day], said, now) => nearDay(dayNumber(day!), said, now),
  ],
  [whole(Object.keys(NEAR).join('|')), ([day]) => after(NEAR[day]!)],
  [
    whole(
      `(?:proxim[ao] )?(${WEEKDAYS.join('|')})(?:[ -]feira)?( (?:que vem|passada|d[ae] (?:outra|proxima) semana|da semana que vem))?${GOES_ON}`,
    ),
    ([said, day, which = ''], all, now) =>
      weekDay(day!, which, {
        now,
        isNext: said.startsWith('proxim'),
        isPutOff: /\badi(?:a|ar|e)\b/u.test(all),
      }),
  ],
];
/** "De 10 a 15 de março", "do dia 10 ao 15": each of them as a day. */
export const inDays = (text: string) =>
  text
    .replace(
      new RegExp(
        String.raw`(?<!\p{L})(?:d[eo]s?|entre(?: os)?)(?: dias?)? (\d{1,2}) (?:a|ao|at[eé]|at[eé] o|e)(?: dia)? (\d{1,2})(?= de (${MONTH.replace('marco', 'mar[cç]o')}))`,
        'giu',
      ),
      'dia $1 de $3 até dia $2',
    )
    .replace(
      /(?<!\p{L})dias? (\d{1,2}) (?:ao?|at[eé](?: o)?) (?=\d{1,2}(?!\d))/giu,
      'dia $1 até dia ',
    );
/** Between the two days of a period. */
const ENDS = '(?:(?:vai|termina|terminando|acaba|fecha) )+(?:em|no|na|ate(?: [oa])?)?';
const UNTIL = new RegExp(String.raw`^[\s,]*(?:e )?(?:ao?|ate(?: [oa])?|${ENDS})?[\s,]*$`, 'u');
/** The day, or the first and the last; null when a day is none, or nobody here knows which of them it is. */
function daysIn(
  text: Sentence,
  now: string | null,
): { from: string; to: string } | null | undefined {
  const { plain } = text;
  const found = DAYS.flatMap(([words, read], order) =>
    text.take(words).map((one) => ({
      at: one.index,
      end: one.index + one[0].length,
      day: read(one, plain, now),
      isWeekDay: order === DAYS.length - 1,
    })),
  )
    .sort((one, other) => one.at - other.at)
    // "Sexta, dia 12" says it twice.
    .filter(
      ({ day, isWeekDay }, _, all) =>
        !isWeekDay || all.every((one) => one.isWeekDay || one.day?.getTime() !== day!.getTime()),
    );
  const [first, last, ...more] = found;
  if (!first) return undefined;
  if (more.length || found.some(({ day }) => !day)) return null;
  const from = isoOf(first.day!);
  if (!last) return { from, to: '' };
  // "Do dia 3 de maio até dia 14": the month is the same.
  const [, sameMonth] = /^dia (\d{1,2})$/u.exec(plain.slice(last.at, last.end)) ?? [];
  if (sameMonth && last.day! < first.day!)
    last.day = new Date(first.day!.getFullYear(), first.day!.getMonth(), Number(sameMonth));
  const between = plain.slice(first.end, last.at);
  const isPeriod = UNTIL.test(between) && /\S/u.test(between.replace(/\be\b|,/gu, ''));
  const to = isoOf(last.day!);
  return isPeriod && from < to ? { from, to } : null;
}

/** Every class of theirs, or of a year of the school. */
const EVERY = whole(
  '(?:para |pra |em |n?as |pras )*(?:todas (?:as )?(?:minhas )?turmas|(?:as )?minhas turmas|todas elas)',
);
const YEARS = ['sextos', 'setimos', 'oitavos', 'nonos'];
const EVERY_OF = whole(`(?:tod[oa]s )?(?:[np]?r?os |todos os )?(${YEARS.join('|')})(?: anos)?`);
/** As many signs in the place of the subjects of theirs: only the class is then found. */
export const withoutSubjects = (text: string) =>
  SCHOOL.classes.reduce((now, { subject }) => {
    const name = plainV1(subjectName(subject));
    const at = plainV1(now).indexOf(name);
    return at < 0 ? now : now.slice(0, at) + '#'.repeat(name.length) + now.slice(at + name.length);
  }, text);
/** The classes it is for, as the page calls them; null when one is not theirs. */
export function classesIn(text: Sentence, { group }: Known): string[] | null | undefined {
  if (text.take(EVERY).length) return [ALL];
  const years = text.take(EVERY_OF).map(([, year]) => String(YEARS.indexOf(year!) + 6));
  const said = withoutSubjects(text.text);
  const list = listIn(said);
  const one = list ? null : classIn(said, group);
  const labels = list?.labels ?? (one?.isSaid ? [one.label] : []);
  if (years.length && labels.length) return null;
  if (years.length) {
    const own = SCHOOL.classes.filter(({ label }) => years.includes(label[0]!));
    return own.length ? [...new Set(own.map(({ label }) => label))] : null;
  }
  if (!labels.length) return undefined;
  // What is no longer there, between what is the same on both sides.
  const rest = list?.rest ?? one!.rest;
  let [from, left] = [0, 0];
  while (said[from] === rest[from]) from += 1;
  while (said.at(-1 - left) === rest.at(-1 - left) && left < said.length - from) left += 1;
  text.cut(from, said.length - left);
  const isTheirs = (label: string) => SCHOOL.classes.some((own) => own.label === label);
  return labels.every(isTheirs) ? labels : null;
}

/** What was said of each thing; null when one of them is not clear. `now` is the day there is already. */
export type Said = Omit<ActionV1<'activity'>, 'do'>;
export function piecesIn(text: Sentence, known: Known, now: string | null = null): Said | null {
  const classes = classesIn(text, known);
  const term = text.take(new RegExp(TERM, 'gu'));
  const days = daysIn(text, now);
  const max = worthIn(text);
  if (classes === null || days === null || max === null || max === 0 || term.length > 1)
    return null;
  const [, number, word] = term[0] ?? [];
  return {
    classes: classes ?? [],
    when: term.length ? (String(termOf(number, word)) as Said['when']) : '',
    name: '',
    ideas: [],
    max: max ?? 0,
    from: days?.from ?? '',
    to: days?.to ?? '',
  };
}
