import type { AssistantActionV1 } from '../../../../shared/teachers/assistant-v1';
import { MOMENT_MOST_V1, type ActV1, type MomentV1 } from '../../../../shared/teachers/moment-v1';
import { isCommonV1, plainV1 } from '../../../../shared/teachers/names-v1';
import { SCHOOL } from '../../school';
import { subjectName } from '../../subjects';
import { studentsInDay, Unread, type Known } from '../answers';
import { isOfCalendar } from '../calendar-said';
import { hear, listener, NAMED } from '../hearing';
import { lessonIn } from '../lesson/said';
import { isMoving, moveIn } from '../moves';
import { workIn } from '../new-work/reading';
import { toldOnScreen } from '../on-screen';
import { pressIn } from '../press';
import { isAsking } from '../questions';
import { seatsIn } from '../seats/said';
import { fluent } from '../speech';
import { isGiving, isOnTheWay } from '../understand';
import { plainly, setOf } from '../wordings';

/*
 * Why the page did not understand a request by itself (BN-DEC-210): the words it does not know, and the ones that were
 * too many. For these the request is read again without some of its words, the fewest first, until the page knows what
 * to do. Nothing of it is done, and nobody waits for it: it begins after the answer, and stops when the next request does.
 */
type Talk = { last: AssistantActionV1 | null; isGoingOn: boolean; isNobody: boolean };
/** How the page was when the request was made. */
export type Then = {
  known: Known;
  page: string;
  talk: Talk;
  /** What the things of the folder that was open are called: a word of theirs is no word to be learnt. */
  names?: readonly string[];
};
export type Why = NonNullable<MomentV1['read']>;

const bare = (text: string) =>
  plainV1(text)
    .replace(/[^a-z\d]+/gu, ' ')
    .trim();
/** What is known by its words alone. */
function atOnce(text: string, known: Known): ActV1 | null {
  const wanted = bare(fluent(text));
  const isOfSomebody = () => listener(known, false).listen(text).said.masked.includes('{');
  if (moveIn(wanted, isOfSomebody)) return 'move';
  if (pressIn(wanted)) return 'press';
  return lessonIn(text) && 'lesson';
}
/** What the page does with a request by itself; null when it does not know. */
export function actIn(text: string, { known, page, talk }: Then): ActV1 | null {
  const first = atOnce(text, known);
  if (first) return first;
  const said = fluent(text);
  if (studentsInDay(said, known) ?? (known.seen && toldOnScreen(said, known.seen))) return 'say';
  const work = workIn([text], known, known.work ?? null);
  if (work) return work.do;
  try {
    const hearing = hear([text], 'typed', known, talk);
    const { heard, alone } = hearing;
    const { isRead, did, reading } = alone;
    if (seatsIn(hearing, { isOnMap: page === 'mapa' })) return 'seat';
    if (!isRead || heard.isLost || typeof reading === 'string') return null;
    if (did) return did.do;
    if (reading?.booking) return 'book';
    if (reading && reading.marks.length + reading.doubts.length > 0) return 'grade';
    return reading || heard.said.named ? 'open' : null;
  } catch (cause) {
    // It is of how the year ended, which the page knows how to read.
    if (cause instanceof Unread) return 'students';
    throw cause;
  }
}

/** What is said of the classes, the seats, an activity, a booking, the files and to the robot itself, which no other
 * list has: the ways to ask for them are read whole. */
const OF_THE_REST = setOf(
  `sexto sexta sextos setimo setima setimos oitavo oitava oitavos nono nona nonos ce de mundo juntos meio virgula errei
  carteira carteiras cadeira cadeiras mesa fila fileira coluna fundo frente porta quadro atras juntar sentar senta sentam
  ordem alfabetica cria criar crie criasse adiciona adicionar adicione nova novo atividades trabalhos tarefa tarefas
  avaliacao avaliacoes entrega entregar chama chamada chamado titulo valor vale valendo valer data periodo duas
  perdeu compareceu aprovou reprovei reprovar esqueci acabei corrigir corrige num regua rola rolar pouquinho fim comeco
  projeto projetor video horario horarios reservou reservado reservei livre livres usar consegui cancelei
  grava gravar salva salvar desfaz desfazer apaga apagar exclui excluir arquivo arquivos pasta pastas foto fotos
  voz zero site portal aprende ensina ensinar ensino porao andar desco subo alem dinamica pedir perguntar
  toda inteira compara comparar comparacao diferenca lado certo beleza joia criou ouvindo escutando tabela planilha desenha desenhar`,
);
/** Every word of the names of the assessments and the subjects. */
const ofTheSchool = ({ termOf, group }: Known) =>
  new Set(
    [
      ...termOf(group.id).parts.map(({ name }) => name),
      ...SCHOOL.classes.map(({ subject }) => subjectName(subject)),
      ...SCHOOL.resources.map(({ name }) => name),
    ].flatMap((name) => bare(name).split(' ')),
  );
/** The words of a request that the page does not know, as they were said: of none of its lists, and no name. */
export function unknownIn(text: string, known: Known): string[] {
  const { said } = listener(known, false).listen(text);
  const own = ofTheSchool(known);
  const isKnown = (word: string) =>
    /^\d/u.test(word) ||
    // A letter is of a class.
    word.length < 2 ||
    [isAsking, isCommonV1, isOnTheWay, isGiving, isMoving, isOfCalendar].some((has) => has(word)) ||
    OF_THE_REST.has(word) ||
    own.has(word);
  const left = bare(plainly(plainV1(said.masked.replace(NAMED, ' '))));
  const words = new Set(left.split(' ').filter((word) => word && !isKnown(word)));
  const asSaid = text.normalize('NFC').match(/[\p{L}\d]+/gu) ?? [];
  const found = new Map(
    asSaid.filter((word) => words.has(plainV1(word))).map((word) => [plainV1(word), word]),
  );
  return [...found.values()]
    .slice(0, MOMENT_MOST_V1.words)
    .map((word) => word.slice(0, MOMENT_MOST_V1.word));
}

/** A longer one is a story, and Claude reads it on purpose. */
const LONGEST = 18;
/** What is kept of it has to be as much, for it to still be the same request. */
const KEPT = 1 / 2;
type Cut = ReadonlySet<number>;
const run = (from: number, to: number) =>
  Array.from({ length: Math.max(0, to - from) }, (_, at) => from + at);
/** The ways to leave some words out, the fewest first: the ones that are not known and, with them, some in a row or what
 * goes before and after. */
function cutsOf(many: number, unknown: readonly number[]): Cut[] {
  const most = Math.floor(many * (1 - KEPT));
  const cuts = new Map<string, Cut>();
  const add = (way: readonly number[]) => {
    const cut = new Set([...unknown, ...way]);
    if (cut.size && cut.size <= most) cuts.set([...cut].sort((a, b) => a - b).join(), cut);
  };
  add([]);
  for (const out of run(1, most + 1)) {
    for (const from of run(0, many - out + 1)) add(run(from, from + out));
    for (const before of run(1, out)) add([...run(0, before), ...run(many - out + before, many)]);
  }
  return [...cuts.values()].sort((one, other) => one.size - other.size);
}
/** Each piece that was left out, as it was said. */
function leftOut(words: readonly string[], cut: Cut): string {
  const text = words
    .map((word, at) => (cut.has(at) ? word : '\0'))
    .join(' ')
    .replace(/\0(?: \0)*/gu, '…');
  return text
    .replace(/^… | …$/gu, '')
    .trim()
    .slice(0, MOMENT_MOST_V1.extra);
}
/** The page goes on being used while it is looked into. */
const idle = () =>
  new Promise<void>((next) => {
    if ('requestIdleCallback' in window) requestIdleCallback(() => next(), { timeout: 200 });
    else setTimeout(next, 16);
  });
/** Why a request was not understood, in the time that nobody uses: what is known of it by the time it has to stop. */
export async function whyNot(text: string, then: Then, signal: AbortSignal): Promise<Why> {
  // A page that is left does not wait for its next moment: a phone may never give it another.
  const stopped = new Promise<void>((stop) =>
    signal.addEventListener('abort', () => stop(), { once: true }),
  );
  const rest = () => Promise.race([idle(), stopped]);
  await rest();
  const ofFiles = new Set(bare((then.names ?? []).join(' ')).split(' '));
  const unknown = unknownIn(text, then.known).filter((word) => !ofFiles.has(bare(word)));
  const { said } = listener(then.known, false).listen(text);
  const why: Why = { as: null, extra: null, unknown, several: said.isOfSeveral };
  const words = text.trim().split(/\s+/u);
  if (words.length > LONGEST) return why;
  // It knows it whole, and something else kept it from it: grades that waited, or the other class.
  const whole = actIn(text, then);
  if (whole) return { ...why, as: whole };
  const isUnknown = (word: string) =>
    (word.match(/[\p{L}\d]+/gu) ?? []).some((one) => unknown.includes(one));
  const lost = run(0, words.length).filter((at) => isUnknown(words[at]!));
  for (const cut of cutsOf(words.length, lost)) {
    await rest();
    if (signal.aborted) return why;
    const act = actIn(words.filter((_, at) => !cut.has(at)).join(' '), then);
    if (act) return { ...why, as: act, extra: leftOut(words, cut) };
  }
  return why;
}
