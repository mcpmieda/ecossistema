import { plainV1 } from '../../../shared/teachers/names-v1';
import {
  DAY_NAMES,
  dateOf,
  daysTo,
  hasCalendar,
  hasSchool,
  isNotKept,
  isoOf,
  lessonsOn,
  longDay,
  markOn,
  NOT_KEPT,
  SCHOOL,
  shortDay,
  type DayMark,
} from '../school';
import { together } from './measures';
import { tabNow } from './pages';
import type { Reading } from './understand';
import { asWords } from './wordings';
import { ALL_DAYS, LEGEND, marksIn, markTold, type Line } from './year-calendar';

/*
 * What is asked of the school's calendar and of the agenda, and answered at once: the holidays, the breaks and the
 * Saturdays with lessons, what there is on a day, and the day or the week to go to. With a word that is not known
 * here it is left to whoever reads the whole request.
 */
type Told = Pick<Reading, 'page' | 'line' | 'lessons'>;
/** What a day is asked to be. "Sem aula" is any of them; "sábado eletivo" is how the microphone hears it at times. */
const KINDS = [
  ['sabado', asWords('sabados?(?: (?:e|eh|sao|sera|vai ser))? e?letivos?')],
  ['feriado', asWords('feriados?')],
  ['recesso', asWords('recessos?|ferias')],
  ['evento', asWords('sem aulas?|folgas?|nao (?:tem|ha|vai ter) aulas?')],
] as const;
type Kind = (typeof KINDS)[number][0];

const nameOf = (month: Date) => month.toLocaleDateString('pt-BR', { month: 'long' });
const MONTHS = Array.from({ length: 12 }, (_, month) => plainV1(nameOf(new Date(2000, month))));
const MONTH = MONTHS.join('|');
const WEEKDAYS = DAY_NAMES.map((name) => plainV1(name.replace('-feira', '')));
/** "Abril o calendário" is how the microphone hears "abre o calendário". */
const OF_MONTH = asWords(`(?:de|em|mostra|mostrar|ver|veja|pra|para|mes) (${MONTH})`);
const THIS_MONTH = asWords('(?:n?es[st]e|des[st]e|[dn]o) mes');
const NEXT_MONTH = asWords('mes que vem|proximo mes');
/** "Quando é o recesso?" is of the one that comes too. */
const NEXT_ONE = asWords(
  'proxim[oa]s? (?:feriados?|sabados?|recessos?|ferias|dias?|folgas?)|quando (?:que )?(?:e|eh|sera|vai ser|sao|comecam?|tem|vai ter)|que dia (?:e|eh|cai|comecam?)',
);
const THIS_SATURDAY = asWords('n?es[st]e sabado|sabado (?:e|eh|sera|vai ser) e?letivo');
const GOES = asWords(
  'agenda|semana|vai|vamos|ir|abre|abrir|abra|mostra|mostrar|mostre|ver|veja|volta|voltar|volte|pula|leva',
);
const ASKS_OF_DAY = asWords(
  'o que (?:tem|ha|e|vai ter)|(?:tem|ha|vai ter|tenho|e|eh|sera|vai ser) (?:aulas?|feriado|e?letivo|recesso|alguma coisa)|feriado|e?letivo|recesso',
);
/** What was taught on a day gone by: of one to come, `answers.ts` tells more. */
const TAUGHT = asWords(
  '(?:tive|tinha|teve|dei|foram|eram) (?:quantas |as |minhas |alguma )?aulas?|aulas? (?:que )?(?:eu )?(?:ja )?(?:tive|tinha|teve|dei|foram|eram)|horario',
);
const SCHEDULE = asWords('horario');
const WAS = asWords('tive|tinha|teve|dei|foi|foram|era|eram|estava');
const CALENDAR = asWords('calendario');
const YEAR_ENDS = asWords(
  'quando (?:que )?(?:e que )?(?:acab|termin|encerr)(?:am?|ou|aram) (?:as aulas|o ano(?: letivo| escolar)?)|(?:qual (?:e )?)?(?:o )?ultimo dia (?:de aulas?|letivo|do ano letivo)|(?:as aulas|o ano(?: letivo)?) (?:acab|termin)(?:am?|ou|aram) (?:quando|que dia)',
);
const YEAR_BEGINS = asWords(
  'quando (?:que )?(?:e que )?(?:comec(?:am?|ou|aram)|inici(?:am?|ou|aram)|volt(?:am?|ou|aram)) (?:as aulas|o ano(?: letivo| escolar)?)|(?:qual (?:e )?)?(?:o )?primeiro dia (?:de aulas?|letivo|do ano letivo)',
);
const KNOWN = new Set([
  ...MONTHS,
  ...WEEKDAYS,
  ...`feira sabados letivo letivos eletivo eletivos feriado feriados recesso recessos ferias folga folgas
  sem aula aulas calendario agenda escolar escola inteiro completo anual ano mes semana semanas proximo proxima proximos
  passada passado anterior seguinte atual junino quais qual quantos quantas quanto sao e eh sera serao o os a as um uma
  tive tinha teve dei foi foram era eram estava ja minhas meu horario anteontem antes
  tem tenho tera teremos temos ha havera haver vai ter ser cai comeca comecam comecou comecaram acaba acabam acabou acabaram
  termina terminam terminou terminaram volta voltam vindo mesmo outra outro ne so primeiro ultimo algum alguma
  coisa nenhum nao do da de dos no na nos em ao esse este essa esta nesse neste nessa nesta desse deste quando que vem dia
  dias data hoje amanha ontem depois me mim diz diga dizer fala fale mostra mostrar mostre mostrou lista liste ver veja
  vejo quero queria preciso saber por favor ainda falta faltam restam todo todos abre abrir abra abri abriu abril pra pro
  para eu pode poderia voce robo gentileza agora aqui ai la cade vamos ir volta voltar volte pula leva como faco faz
  ate entao mas oi olha`.split(/\s+/u),
]);
/** Whether a word is one of those the calendar is asked with. */
export const isOfCalendar = (word: string) => KNOWN.has(word) || word === String(SCHOOL.year);
/** "8A", or "8 a" from the microphone: of a class, and not of the whole day. "12 é" and "1 a 5 de março" are days. */
const OF_CLASS = /\b\d{1,2}(?:[a-np-z]| [a-df-np-z])\b(?! \d)/u;
const isKnown = (words: string) =>
  !OF_CLASS.test(words) && (words.match(/[a-z]+|\d{4}/gu) ?? []).every(isOfCalendar);

/** As many days gone by as a day of this month may be and still be meant. */
const JUST_GONE = -7;
/** "Dia 15": of this month or, when that one is long gone, of the next; of what was done, the last one. */
function nearDay(day: number, said: string): Date | null {
  const { date } = SCHOOL.today;
  const isPast = /\b(?:foi|passad[oa])\b/u.test(said);
  const isIt = (one: Date) => {
    const away = Math.round((one.getTime() - date.getTime()) / 86_400_000);
    return one.getDate() === day && (isPast ? away <= 0 : away >= JUST_GONE);
  };
  const months = (isPast ? [1, 0] : [1, 2]).map((month) => date.getMonth() + month - 1);
  const days = months.map((month) => new Date(date.getFullYear(), month, day));
  return days.find((one) => one.getFullYear() === SCHOOL.year && isIt(one)) ?? null;
}
const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const today = () => isoOf(SCHOOL.today.date);
const after = (days: number, from = SCHOOL.today.date) =>
  new Date(from.getFullYear(), from.getMonth(), from.getDate() + days);
/** "Terça, 7 de setembro". */
const dayNamed = (day: string) => {
  const date = dateOf(day);
  return `${capital(DAY_NAMES[date.getDay()]!.replace('-feira', ''))}, ${longDay(date)}`;
};
/** "Em setembro", or "em 2027", with its days. */
type When = { where: string; has: (line: Line) => boolean };
const ALL_YEAR = (): When => ({ where: `Em ${SCHOOL.year}`, has: () => true });
function monthIn(words: string): When | null {
  const { date } = SCHOOL.today;
  const named = MONTHS.findIndex((name) => asWords(name).test(words));
  let first: Date | null = null;
  if (named >= 0) first = new Date(SCHOOL.year, named, 1);
  else if (NEXT_MONTH.test(words)) first = new Date(date.getFullYear(), date.getMonth() + 1, 1);
  else if (THIS_MONTH.test(words)) first = date;
  if (!first) return null;
  const id = isoOf(first).slice(0, 7);
  return {
    where: `Em ${nameOf(first)}`,
    has: ({ from, to }) => from.slice(0, 7) <= id && to.slice(0, 7) >= id,
  };
}
/** The day that is said; null without one. */
function dayIn(words: string): string | null {
  const near = {
    'depois de amanha': 2,
    amanha: 1,
    hoje: 0,
    'anteontem|antes de ontem': -2,
    ontem: -1,
  };
  const [, away] = Object.entries(near).find(([name]) => asWords(name).test(words)) ?? [];
  if (away !== undefined) return isoOf(after(away));
  const [, day, month] =
    new RegExp(String.raw`\b(\d{1,2})[ºo°]? de (${MONTH})\b`, 'u').exec(words) ??
    /\b(\d{1,2})\/(\d{1,2})\b/u.exec(words) ??
    [];
  if (day) {
    const at = MONTHS.indexOf(month!);
    return isoOf(new Date(SCHOOL.year, at < 0 ? Number(month) - 1 : at, Number(day)));
  }
  const [, alone] = /\bdia (\d{1,2})\b/u.exec(words) ?? [];
  if (alone) {
    const found = nearDay(Number(alone), words);
    return found && isoOf(found);
  }
  const weekday = WEEKDAYS.findIndex((name) => asWords(name).test(words));
  if (weekday < 0) return null;
  const now = SCHOOL.today.date.getDay();
  const inWeek = ((weekday + 6) % 7) - ((now + 6) % 7);
  // "Sexta que vem" is of the next week, which begins on its Monday, and "sexta passada" is the last there was.
  if (asWords('que vem|(?:outra|proxima) semana').test(words)) return isoOf(after(7 + inWeek));
  if (weekIn(words) === -1) return isoOf(after(inWeek - 7));
  const isLast = asWords('passad[ao]').test(words);
  return isoOf(after(isLast ? -(((now - weekday + 6) % 7) + 1) : (weekday - now + 7) % 7));
}
/** What the teacher has on a day. */
function lessonsTold(day: string, mark: DayMark | null): string {
  const weekday = dateOf(day).getDay();
  if (mark?.kind === 'sabado') return 'O horário deste dia não está aqui.';
  if (!hasSchool(day) || weekday % 6 === 0) return 'Não há aula.';
  if (isNotKept(day)) return NOT_KEPT;
  const many = lessonsOn(day).length;
  const has = day < today() ? 'teve' : 'tem';
  if (!many) return `Você não ${has} aula.`;
  return `Você ${has} ${many} ${many === 1 ? 'aula' : 'aulas'}.`;
}
/** "Não é letivo": what a day is asked to be, and is not. */
const AS_ASKED = { sabado: 'letivo', feriado: 'feriado', recesso: 'recesso', evento: null };
/** What a day is, and the lessons the teacher has on it. */
function dayTold(day: string, asked?: Kind): Told {
  const mark = markOn(day);
  const isNot = asked && AS_ASKED[asked] && mark?.kind !== asked;
  const said = [
    dayNamed(day),
    isNot ? `, não é ${AS_ASKED[asked]}` : '',
    mark ? `: ${markTold(mark)}` : '',
    `. ${lessonsTold(day, mark)}`,
  ];
  const line = said.join('');
  // A Sunday is not in the agenda.
  return dateOf(day).getDay() % 6 || mark
    ? { page: 'semana', lessons: { day }, line }
    : { page: null, line };
}
/** "7 de setembro, terça: Independência do Brasil", or from one day to another. */
function rowTold({ from, to, kind, text, detail }: Line): string {
  const why = detail ? `: ${text}` : '';
  const isOfOne = from.slice(0, 7) === to.slice(0, 7);
  const first = isOfOne ? String(dateOf(from).getDate()) : longDay(dateOf(from));
  if (from !== to) return `vai de ${first} a ${longDay(dateOf(to))}${why}`;
  if (kind === 'sabado') return `é ${longDay(dateOf(from))}`;
  const weekday = DAY_NAMES[dateOf(from).getDay()]!.replace('-feira', '');
  return `é ${longDay(dateOf(from))}, ${weekday}${why}`;
}
const FEW = 4;
/** In a list: "07/09 (Independência do Brasil)". */
const inList = ({ from, to, text, detail }: Line) => {
  const days = from === to ? shortDay(from) : `${shortDay(from)} a ${shortDay(to)}`;
  return detail ? `${days} (${text})` : days;
};
const daysIn = ({ from, to, kind }: Line) =>
  ALL_DAYS.filter((day) => day >= from && day <= to && markOn(day)?.kind === kind).length;
const isOf = (kind: Kind) => (line: Line) =>
  line.kind === kind || (kind === 'evento' && line.kind !== 'sabado');

/** What there is of a kind in the year or in a month, and the next of them. */
function kindTold(kind: Kind, words: string): string {
  const rows = marksIn(ALL_DAYS).filter(isOf(kind));
  const next = rows.find(({ to }) => to >= today());
  const [, one, many] = LEGEND.find(([name]) => name === kind)!;
  const soon = next ? `O próximo ${rowTold(next)}.` : 'Não há mais nenhum neste ano.';
  const month = monthIn(words);
  if (!month && NEXT_ONE.test(words)) return soon;
  const { where, has } = month ?? ALL_YEAR();
  const found = rows.filter(has);
  if (!found.length) return `${where} não há ${one}. ${soon}`;
  const count = found.reduce((sum, row) => sum + daysIn(row), 0);
  const isList = found.length <= FEW || kind === 'sabado';
  const which = isList ? `: ${together.format(found.map(inList))}` : '';
  // The only one there is was just told.
  const isTold = isList && (month !== null || (found.length === 1 && found[0] === next));
  const told = `${where} há ${count} ${count === 1 ? one : many}${which}.`;
  return isTold ? told : `${told} ${soon}`;
}
/** "Quando voltam as aulas?", with the year going, is after a break: that is for Claude. */
const isOfBreak = (words: string) =>
  /\bvolt/u.test(words) && SCHOOL.span.from !== null && SCHOOL.span.from <= today();
/** The first or the last day of lessons of the year. */
function spanTold(isEnd: boolean): string {
  const day = SCHOOL.span[isEnd ? 'to' : 'from'];
  if (!day) return `O calendário de ${SCHOOL.year} ainda não foi cadastrado.`;
  const away = daysTo(day);
  const verb = (isEnd ? ['terminam', 'terminaram'] : ['começam', 'começaram'])[Number(away < 0)];
  const when = `As aulas de ${SCHOOL.year} ${verb} em ${longDay(dateOf(day))}`;
  return away > 1 ? `${when}, daqui a ${away} dias.` : `${when}.`;
}
/** The week to go to, by where it is from this one; null when none is said. */
function weekIn(words: string): number | null {
  if (asWords('semana que vem|proxima semana|semana seguinte').test(words)) return 1;
  if (asWords('semana passada|semana anterior|ultima semana').test(words)) return -1;
  return asWords('(?:es[st]a|nes[st]a|des[st]a) semana|semana atual').test(words) ? 0 : null;
}
const toDay = (day: string): Told => ({
  page: 'semana',
  lessons: { day },
  line: isNotKept(day) ? NOT_KEPT : '',
});
/** Where to go in the agenda. "Volta pra hoje" is a day of it only from there: elsewhere it is a page. */
function agendaTold(words: string): Told | null {
  const week = weekIn(words);
  const isHere = ['semana', 'calendario'].includes(tabNow());
  const isOfAgenda = asWords('agenda|semana').test(words);
  const day = dayIn(words);
  const goes = GOES.test(words) || (week === -1 && TAUGHT.test(words));
  if (week !== null && !day && goes) {
    const monday = after(week * 7 - ((SCHOOL.today.date.getDay() + 6) % 7));
    return toDay(week ? isoOf(monday) : today());
  }
  if (!day || !goes || !(isHere || isOfAgenda || /\bdia \d/u.test(words))) return null;
  return toDay(day);
}

/** On the calendar, with this to say when there is one. */
const onCalendar = (line: () => string): Told => ({
  page: 'calendario',
  line: hasCalendar() ? line() : `O calendário de ${SCHOOL.year} ainda não foi cadastrado.`,
});
/** "Este sábado é letivo?" */
function saturdayTold(): Told {
  const day = isoOf(after(6 - SCHOOL.today.date.getDay()));
  if (SCHOOL.saturdays.has(day)) return dayTold(day);
  return onCalendar(() => `${dayNamed(day)}, não é letivo. ${kindTold('sabado', 'quando e')}`);
}
/** The calendar, or a month of it; null when neither is asked for. */
function monthTold(words: string): Told | null {
  const [, month] = OF_MONTH.exec(words) ?? [];
  if (!CALENDAR.test(words) && !(month && GOES.test(words))) return null;
  const told = onCalendar(() => '');
  if (!month) return told;
  return { ...told, lessons: { day: isoOf(new Date(SCHOOL.year, MONTHS.indexOf(month), 1)) } };
}

/** The lessons of now, or the last holiday there was: not told here. */
function isForOthers(words: string, day: string | null, kind?: Kind): boolean {
  const isGone = day ? day < today() : !kind && weekIn(words) === -1;
  return !isGone && (SCHEDULE.test(words) || (WAS.test(words) && !monthIn(words)));
}
/** What is asked of the calendar or of the agenda, with the page where it is; null when it is something else. */
export function calendarIn(words: string): Told | null {
  if (!isKnown(words)) return null;
  const isEnd = YEAR_ENDS.test(words);
  if (isEnd || YEAR_BEGINS.test(words))
    return isOfBreak(words) ? null : { page: 'calendario', line: spanTold(isEnd) };
  const [kind] = KINDS.find(([, said]) => said.test(words)) ?? [];
  const day = dayIn(words);
  if (isForOthers(words, day, kind)) return null;
  if (kind === 'sabado')
    return THIS_SATURDAY.test(words) ? saturdayTold() : onCalendar(() => kindTold(kind, words));
  if (day && (ASKS_OF_DAY.test(words) || (day < today() && TAUGHT.test(words))))
    return dayTold(day, kind);
  if (kind) return onCalendar(() => kindTold(kind, words));
  return (day ? null : monthTold(words)) ?? agendaTold(words);
}
