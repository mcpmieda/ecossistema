import { plainV1 } from '../../../shared/teachers/names-v1';
import { dateOf, hasCalendar, isoOf, longDay, SCHOOL, shortDay } from '../school';
import { together } from './measures';
import type { Reading } from './understand';
import { asWords } from './wordings';

/*
 * What is asked of the school's calendar and answered at once: the Saturdays with lessons, and the calendar itself.
 * With a word that is not known here it is left to whoever reads the whole request.
 */
/** "Sábado eletivo" is how the microphone hears it at times. */
const SATURDAYS = asWords('sabados?(?: (?:e|eh|sao|sera|vai ser))? e?letivos?');
const CALENDAR = asWords('calendario');
/** The one that comes: "este sábado é letivo?", "sábado é letivo?". */
const THIS_ONE = asWords('n?es[st]e sabado|sabado (?:e|eh|sera|vai ser) e?letivo');
const NEXT_ONE = asWords('proximos? sabados?');
const THIS_MONTH = asWords('(?:n?es[st]e|des[st]e|[dn]o) mes');
const NEXT_MONTH = asWords('mes que vem|proximo mes');
const nameOf = (month: Date) => month.toLocaleDateString('pt-BR', { month: 'long' });
const MONTHS = Array.from({ length: 12 }, (_, month) => plainV1(nameOf(new Date(2000, month))));
const KNOWN = new Set([
  ...MONTHS,
  ...`sabado sabados letivo letivos eletivo eletivos calendario escolar inteiro completo anual ano mes proximo proximos
  quais qual quantos quanto sao e eh sera serao o os a as um tem tera teremos temos ha havera haver vai ter ser algum
  nenhum do da de dos no na nos em esse este nesse neste desse deste quando que vem dia dias me diz diga fala fale
  mostra mostrar mostre mostrou lista liste ver veja quero queria preciso saber por favor ainda falta faltam restam todo
  todos escola abre abrir abra abri abriu abril pra para mim eu pode poderia voce robo gentileza agora aqui ai la cade`.split(
    /\s+/u,
  ),
]);
const isKnown = (words: string) =>
  (words.match(/[a-z\d]+/gu) ?? []).every(
    (word) => KNOWN.has(word) || word === String(SCHOOL.year),
  );

/** The month it is about: by its name, of the school's year, or by where it is from today. */
function monthIn(words: string): Date | null {
  const { date } = SCHOOL.today;
  const named = MONTHS.findIndex((name) => asWords(name).test(words));
  if (named >= 0) return new Date(SCHOOL.year, named, 1);
  if (NEXT_MONTH.test(words)) return new Date(date.getFullYear(), date.getMonth() + 1, 1);
  return THIS_MONTH.test(words) ? date : null;
}
function saturdaysTold(words: string): string {
  const { date, weekday } = SCHOOL.today;
  const all = [...SCHOOL.saturdays].sort((one, other) => one.localeCompare(other));
  const next = all.find((day) => day >= isoOf(date));
  const soon = next ? ` O próximo é ${longDay(dateOf(next))}.` : '';
  if (THIS_ONE.test(words)) {
    const day = isoOf(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 6 - weekday));
    const told = `Sábado, ${longDay(dateOf(day))},`;
    return day === next ? `${told} é letivo.` : `${told} não é letivo.${soon}`;
  }
  if (NEXT_ONE.test(words)) return soon.trim() || 'Não há mais sábado letivo neste ano.';
  const month = monthIn(words);
  const asked = month ? all.filter((day) => day.startsWith(isoOf(month).slice(0, 7))) : all;
  const where = `Em ${month ? nameOf(month) : SCHOOL.year}`;
  if (!asked.length) return `${where} não há sábado letivo.${soon}`;
  const many = asked.length === 1 ? '1 sábado letivo' : `${asked.length} sábados letivos`;
  return `${where} há ${many}: ${together.format(asked.map(shortDay))}.${month ? '' : soon}`;
}

/** What is asked of the calendar, with the page where it is; null when it is something else. */
export function calendarIn(words: string): Pick<Reading, 'page' | 'line'> | null {
  const isOfSaturdays = SATURDAYS.test(words);
  if (!(isOfSaturdays || CALENDAR.test(words)) || !isKnown(words)) return null;
  const none = `O calendário de ${SCHOOL.year} ainda não foi cadastrado.`;
  const line = isOfSaturdays ? saturdaysTold(words) : '';
  return { page: 'calendario', line: hasCalendar() ? line : none };
}
