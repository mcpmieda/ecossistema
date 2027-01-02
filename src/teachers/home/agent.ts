import {
  TOLD_MOST_V1,
  type AssistantActionV1,
  type AssistantCallV1,
  type AssistantRequestV1,
  type AssistantStepV1,
} from '../../../shared/teachers/assistant-v1';
import type { AloudOwnV1 } from '../../../shared/teachers/aloud-v1';
import type { CloudReadV1 } from '../../../shared/teachers/cloud-v1';
import { askClaude, stepClaude } from '../server';
import { isSent, putsIn } from './touch/hand';
import { inPieces, readNow, toldTouch, touchablesNow, type Touchable } from './touch/screen';

/*
 * A request done with Claude (BN-DEC-213): it says what to do, the page does it and tells it what came of it, until the
 * request is done. What ends it is a last thing that the page saw done, or the last words of Claude.
 */
/** What came of one thing: as Claude is told, and whether the teacher is asked something there, so that the rest waits. */
export type DoneOne = {
  isDone: boolean;
  told: string;
  asks?: boolean;
  /** It was not done because there is a right way to do it, which is told: the request goes on, whatever it was. */
  isAgain?: boolean;
  /** What is written in the files that were read. */
  files?: readonly CloudReadV1[];
};
export type Hands = {
  /** Does it. With nothing after it (`isLast`) what it shows is the answer, told with this `line` when there is one;
   * without, it is only for Claude to know. */
  does: (
    action: AssistantActionV1,
    how: { screen: readonly Touchable[]; isLast: boolean; line: string; aloud?: AloudOwnV1 },
  ) => Promise<DoneOne>;
  /** What is in sight, as it is told with every request. */
  sight: () => readonly string[];
  /** The sheet of a lesson, piece by piece, and the files to choose from, when there are any. */
  seen: () => readonly string[];
  /** What is being done now, while the teacher waits. */
  onStep: (line: string) => void;
  /** A page that Claude is writing, as far as it goes. */
  onGrows: (json: string) => void;
};
type Asked = Awaited<ReturnType<typeof askClaude>>;
type Step = Omit<AssistantStepV1, 'thread'>;
/** How it ended: the last words, when what was done is not the answer by itself. */
export type Ended = { last: Asked; line: string | null; cost: number };

/** What waits for the teacher's yes once it is done: nothing of it is saved before he sees it. */
const PREPARES: ReadonlySet<AssistantActionV1['do']> = new Set([
  'grade',
  'activity',
  'seat',
  'book',
  'choose',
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
  show: 'Desenhando a página',
  lesson: 'Escrevendo',
  sheet: 'Mexendo na folha',
  choose: 'Abrindo a opção',
  files: 'Vendo seus arquivos',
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
/** What a grade, a sum or a share is told by. */
const OF_POINTS = /\bpontos?\b|\bnotas?\b|m[ée]dia|\bsoma|\bfalta|%/iu;
/** The numbers in some words: not of a student, a class or a place in an order. */
const numbersIn = (text: string): string[] =>
  (text.replace(/\{[^{}]*\}|\b\d+ ?[ºª°]|\b\d[A-Z]\b/gu, ' ').match(/\d+(?:[.,]\d+)?/gu) ?? []).map(
    (one) => String(Number(one.replace(',', '.'))),
  );
/** With nothing to save there is no other way to do it, and what is written for a lesson only stops when the teacher stops
 * it, or for what the page tells by itself. */
const NO_OTHER_WAY: ReadonlySet<AssistantActionV1['do']> = new Set(['save', 'lesson']);

/** One request being done: what Claude knows of the page, and what was done of it already. */
class Run {
  private screen = touchablesNow();
  private seen: string;
  private isPrepared = false;
  private isSentBack = false;
  private isCounted = false;
  /** Every number that Claude was told, or the teacher said. */
  private readonly told = new Set<string>();
  /** How many of them answered something by themselves. */
  private answers = 0;

  constructor(
    private readonly request: Omit<AssistantRequestV1, 'touch' | 'seen'>,
    private readonly hands: Hands,
    private readonly signal: AbortSignal,
  ) {
    this.seen = JSON.stringify(this.whole());
    const { text, now, school, before } = request;
    this.hears([text, ...now, ...school, JSON.stringify(before), this.seen]);
  }
  private hears(words: readonly string[]): void {
    for (const number of words.flatMap(numbersIn)) this.told.add(number);
  }
  /** The numbers of an answer about grades that come from nowhere: it was counted by heart. */
  private unreadIn(line: string): string[] {
    return OF_POINTS.test(line) ? numbersIn(line).filter((one) => !this.told.has(one)) : [];
  }

  async goes(): Promise<Ended | null> {
    const { request, signal, hands } = this;
    const touch = toldTouch(this.screen);
    // All that is written on the page goes at once: what "isso aqui" is, is there.
    const written = readNow();
    const seen = [...inPieces(written && `Escrito na tela:\n${written}`), ...hands.seen()];
    this.hears(seen);
    let last: Asked = await askClaude({ ...request, touch, seen }, signal, this.grows());
    let cost = 0;
    for (;;) {
      if (signal.aborted) return null;
      if (last.state !== 'read') return { last, line: null, cost };
      cost += last.cost;
      const step = last.calls.length ? await this.does(last) : this.says(last.line);
      if (signal.aborted) return null;
      if (!step) return { last, line: last.calls.length ? null : last.line, cost };
      this.hands.onStep(THINKS);
      last = await stepClaude({ thread: last.thread, ...step }, signal, this.grows());
    }
  }
  /** What is written of a page, from its beginning, in each answer of Claude. */
  private grows(): (more: string) => void {
    let json = '';
    return (more) => {
      json += more;
      this.hands.onGrows(json);
    };
  }
  /** Sent to do it by hand, the teacher would do what Claude can: it is asked once to do it. Null when it is the answer. */
  private says(line: string): Step | null {
    const unread = this.isCounted ? [] : this.unreadIn(line);
    if (unread.length) {
      this.isCounted = true;
      return { came: [], touch: [], seen: [], unread };
    }
    if (this.isSentBack || !isSent(line, this.request.text)) return null;
    this.isSentBack = true;
    return { came: [], touch: [], seen: [] };
  }
  /** What came of the calls, for Claude to go on; null when the request ends there. */
  private async does({
    calls,
    aloud,
  }: {
    calls: readonly AssistantCallV1[];
    aloud?: AloudOwnV1;
  }): Promise<Step | null> {
    this.answers += calls.filter(({ action }) => ANSWERS.has(action.do)).length;
    const came: Step['came'][number][] = [];
    for (const [at, call] of calls.entries()) {
      const isLast = call.ends && at === calls.length - 1 && this.answers < 2;
      const { isDone, told, asks, isAgain, files } = await this.doesOne(call, isLast, aloud);
      const isFinal = NO_OTHER_WAY.has(call.action.do) && !isAgain;
      const isOver = isLast && (isDone || isFinal);
      if (this.signal.aborted || asks || isOver) return null;
      came.push({ id: call.id, told: told.slice(0, TOLD_MOST_V1), isDone, files });
      if (!isDone) break;
    }
    return { came, ...this.now() };
  }
  private async doesOne(
    { action, line }: AssistantCallV1,
    isLast: boolean,
    aloud: AloudOwnV1 | undefined,
  ): Promise<DoneOne> {
    const { hands, screen } = this;
    const touched = action.do === 'touch' ? screen[action.n - 1] : undefined;
    if (this.isPrepared && (action.do === 'save' || (touched && putsIn(touched))))
      return { isDone: false, told: NOT_YET, isAgain: true };
    hands.onStep(DOING[action.do] ?? THINKS);
    // With a number of its own, what the page says is told in its place.
    const own = this.unreadIn(line).length ? '' : line;
    const done = await hands.does(action, { screen, isLast, line: own, ...(isLast && { aloud }) });
    const read = (done.files ?? []).flatMap(({ lines }) => lines.map(([, text]) => text));
    this.hears([done.told, ...read]);
    this.isPrepared ||= done.isDone && PREPARES.has(action.do);
    return done;
  }
  private whole(): Pick<Step, 'touch' | 'seen'> {
    const { hands, screen } = this;
    return { touch: [...hands.sight(), ...toldTouch(screen)], seen: hands.seen() };
  }
  /** What the page is now; nothing when it is as Claude was told already. */
  private now(): Pick<Step, 'touch' | 'seen'> {
    this.screen = touchablesNow();
    const told = this.whole();
    const isSame = JSON.stringify(told) === this.seen;
    this.seen = JSON.stringify(told);
    this.hears([this.seen]);
    return isSame ? { touch: [], seen: [] } : told;
  }
}
/** Does a whole request; null when the teacher gave it up. */
export const doWithClaude = (
  request: Omit<AssistantRequestV1, 'touch' | 'seen'>,
  hands: Hands,
  signal: AbortSignal,
): Promise<Ended | null> => new Run(request, hands, signal).goes();
