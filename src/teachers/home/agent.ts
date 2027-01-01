import {
  TOLD_MOST_V1,
  type AssistantActionV1,
  type AssistantRequestV1,
  type AssistantStepV1,
} from '../../../shared/teachers/assistant-v1';
import { askClaude, stepClaude } from '../server';
import { isSent, putsIn } from './touch/hand';
import { toldTouch, touchablesNow, type Touchable } from './touch/screen';

/*
 * A request done with Claude (BN-DEC-213): it says what to do, the page does it and tells it what came of it, until the
 * request is done. What ends it is a last thing that the page saw done, or the last words of Claude.
 */
/** What came of one thing: as Claude is told, and whether the teacher is asked something there, so that the rest waits. */
export type DoneOne = { isDone: boolean; told: string; asks?: boolean };
export type Hands = {
  /** Does it. With nothing after it (`isLast`) what it shows is the answer, told with this `line` when there is one;
   * without, it is only for Claude to know. */
  does: (
    action: AssistantActionV1,
    how: { screen: readonly Touchable[]; isLast: boolean; line: string },
  ) => Promise<DoneOne>;
  /** What is in sight, as it is told with every request. */
  sight: () => readonly string[];
  /** What is being done now, while the teacher waits. */
  onStep: (line: string) => void;
};
type Asked = Awaited<ReturnType<typeof askClaude>>;
/** How it ended: the last words, when what was done is not the answer by itself. */
export type Ended = { last: Asked; line: string | null; cost: number };

/** What waits for the teacher's yes once it is done: nothing of it is saved before he sees it. */
const PREPARES: ReadonlySet<AssistantActionV1['do']> = new Set([
  'grade',
  'activity',
  'seat',
  'book',
]);
const NOT_YET =
  'Não gravei: isso você preparou agora, e o professor ainda não viu. A página já está perguntando a ele.';
/** What answers something by itself: of two of them, Claude tells both. */
const ANSWERS: ReadonlySet<AssistantActionV1['do']> = new Set([
  'students',
  'student',
  'classes',
  'lessons',
  'rooms',
]);
const DOING: Readonly<Partial<Record<AssistantActionV1['do'], string>>> = {
  students: 'Olhando as notas',
  student: 'Olhando as notas',
  classes: 'Olhando as turmas',
  study: 'Lendo as notas',
  lessons: 'Olhando as suas aulas',
  rooms: 'Olhando as salas',
  look: 'Lendo a tela',
  open: 'Abrindo a página',
  touch: 'Mexendo na tela',
  grade: 'Preparando as notas',
  activity: 'Preparando a atividade',
  seat: 'Olhando os lugares',
  book: 'Olhando as reservas',
  save: 'Gravando',
  note: 'Guardando o recado',
  undo: 'Desfazendo',
};
const THINKS = 'Vendo o que falta';

/** Does a whole request; null when the teacher gave it up. */
export async function doWithClaude(
  request: Omit<AssistantRequestV1, 'touch'>,
  { does, sight, onStep }: Hands,
  signal: AbortSignal,
): Promise<Ended | null> {
  let screen = touchablesNow();
  let seen = [...sight(), ...toldTouch(screen)];
  let last: Asked = await askClaude({ ...request, touch: toldTouch(screen) }, signal);
  let cost = 0;
  let isPrepared = false;
  let isSentBack = false;
  const answered: string[] = [];
  /** What the page is now, when it is not as Claude was told already. */
  const now = (): string[] => {
    screen = touchablesNow();
    const told = [...sight(), ...toldTouch(screen)];
    const isSame = told.join('\n') === seen.join('\n');
    seen = told;
    return isSame ? [] : told;
  };
  const one = async (
    action: AssistantActionV1,
    isLast: boolean,
    line: string,
  ): Promise<DoneOne> => {
    const touched = action.do === 'touch' ? screen[action.n - 1] : undefined;
    if (isPrepared && (action.do === 'save' || (touched && putsIn(touched))))
      return { isDone: false, told: NOT_YET };
    onStep(DOING[action.do] ?? THINKS);
    const done = await does(action, { screen, isLast, line });
    isPrepared ||= done.isDone && PREPARES.has(action.do);
    return done;
  };
  for (;;) {
    if (signal.aborted) return null;
    if (last.state !== 'read') return { last, line: null, cost };
    cost += last.cost;
    const { calls, line, thread } = last;
    if (!calls.length) {
      // Sent to do it by hand, the teacher would do what Claude can: it is asked once to do it.
      if (isSentBack || !isSent(line, request.text)) return { last, line, cost };
      isSentBack = true;
      onStep(THINKS);
      last = await stepClaude({ thread, came: [], touch: [] }, signal);
      continue;
    }
    answered.push(...calls.map(({ action }) => action.do).filter((kind) => ANSWERS.has(kind)));
    const came: AssistantStepV1['came'][number][] = [];
    for (const [at, { id, action, ends, line: says }] of calls.entries()) {
      const isLast = ends && at === calls.length - 1 && answered.length < 2;
      const { isDone, told, asks } = await one(action, isLast, says);
      if (signal.aborted) return null;
      // With nothing to save, there is no other way to do it.
      if (asks || (isLast && (isDone || action.do === 'save'))) return { last, line: null, cost };
      came.push({ id, told: told.slice(0, TOLD_MOST_V1), isDone });
      if (!isDone) break;
    }
    onStep(THINKS);
    last = await stepClaude({ thread, came, touch: now() }, signal);
  }
}
