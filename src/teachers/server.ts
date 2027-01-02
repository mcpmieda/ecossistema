import type { AloudAnswerV1, AloudAskedV1 } from '../../shared/teachers/aloud-v1';
import {
  SPOKEN_PATH_V1,
  type AskedV1,
  type AssistantAnswerV1,
  type AssistantRequestV1,
  type AssistantStepV1,
  type SpokenV1,
  type WrittenV1,
} from '../../shared/teachers/assistant-v1';
import type { LessonAskV1, LessonEventV1 } from '../../shared/teachers/lesson-sheet-v1';
import { SCHOOL_LETTERHEAD_PATH_V1 } from '../../shared/school-letterhead-v1';
import type { GrowingV1 } from '../../shared/teachers/grows-v1';
import type { AfterV1 } from '../../shared/teachers/moment-v1';
import type { DrawAskV1, DrawnV1 } from '../../shared/teachers/drawing-v1';
import { FIGURES_PATH_V1, type FiguresFoundV1 } from '../../shared/teachers/figures-v1';
import { PAPER_PATH_V1, type PaperPhotoV1, type PaperReadV1 } from '../../shared/teachers/paper-v1';
import { ALOUD_PATH_V1 } from '../../shared/teachers/robot-voice-v1';
import {
  TEACHERS_PORTAL_PATH_V1,
  type ClassAbsencesV1,
  type ClassHistoryV1,
  type ClassRecoveriesV1,
  type PortalRefusalV1,
  type TeachersAbsencesV1,
  type TeachersFinalsV1,
  type TeachersPortalAnswerV1,
  type TeachersPortalChangeV1,
  type TeachersPortalV1,
} from '../../shared/teachers/portal-v1';

/** The school did not take the request: no session, the portal closed to this person, or away. */
export class PortalAwayError extends Error {
  constructor(
    readonly status: number,
    /** Closed to this person in the school and open in its test year: how far behind the day is there. */
    readonly testWeeks: number | null = null,
  ) {
    super(`teachers-portal ${status}`);
  }
}

/** The administration types in the place of the teacher the address names (`?professor=`). */
export const inPlaceOf = () => new URLSearchParams(location.search).get('professor');
/** With what the page's own address asks for: that teacher, and a year that is not the one the portal opens
 * on by itself (`?ano=`). */
function address(what: Record<string, string> = {}, path = TEACHERS_PORTAL_PATH_V1): string {
  const page = new URLSearchParams(location.search);
  const query = new URLSearchParams(what);
  for (const name of ['professor', 'ano']) {
    const asked = page.get(name);
    if (asked) query.set(name, asked);
  }
  return `${path}?${query}`;
}
async function read<What>(from: string, signal?: AbortSignal): Promise<What> {
  const response = await fetch(from, { credentials: 'same-origin', cache: 'no-store', signal });
  if (!response.ok) {
    const told = (await response.json().catch(() => null)) as { testWeeks?: number | null } | null;
    throw new PortalAwayError(response.status, told?.testWeeks);
  }
  return (await response.json()) as What;
}

export const readPortal = () => read<TeachersPortalV1>(address());
/** Whether the school closed the account of whoever is in, or they left it in another tab. A school that
 * does not answer takes nobody out. */
export const isOut = () =>
  read(address({ presente: '1' })).then(
    () => false,
    (cause: unknown) => cause instanceof PortalAwayError && cause.status === 401,
  );
/** The absences of the month; none when they could not be read, and the page goes on without them. */
export const readAbsences = () =>
  read<TeachersAbsencesV1>(address({ faltas: '1' })).catch((): TeachersAbsencesV1 => ({}));

/** Those of the whole year in a class, by student; null when they could not be read. */
export const readYearAbsences = (id: string) =>
  read<ClassAbsencesV1>(address({ 'faltas-do-ano': id })).catch(() => null);

/** Goes up as something is sent to the school and as it answers. */
let moves = 0;
/** The final recoveries of a class, as they are after whatever was sent meanwhile; null when they could
 * not be read. */
export async function readRecoveries(id: string): Promise<ClassRecoveriesV1 | null> {
  const before = moves;
  const found = await read<ClassRecoveriesV1>(address({ recuperacao: id })).catch(() => null);
  return moves === before || !found ? found : readRecoveries(id);
}
/** Longer than the school takes to read how the year ended. */
const ENDING_MS = 10_000;
let ending: { at: number; read: Promise<TeachersFinalsV1 | null> } | null = null;
/** How the year ended in every class: read when somebody asks, and once while nothing is sent; null when it
 * could not be. */
export async function readFinals(): Promise<TeachersFinalsV1 | null> {
  const asked =
    ending?.at === moves
      ? ending
      : {
          at: moves,
          read: read<TeachersFinalsV1>(
            address({ finais: '1' }),
            AbortSignal.timeout(ENDING_MS),
          ).catch(() => null),
        };
  ending = asked;
  const found = await asked.read;
  // What failed is asked for again by whoever comes next, and what is from before something was sent, now.
  if (!found && ending === asked) ending = null;
  return found && asked.at !== moves ? readFinals() : found;
}
/** What was changed in a class, by whom and when; null when it could not be read. */
export const readHistory = (id: string) =>
  read<ClassHistoryV1>(address({ historico: id })).catch(() => null);
/** The school as it is now, read again; nothing when it could not be, or when something was sent
 * meanwhile: what came may be from before it. */
export async function readAgain(): Promise<TeachersPortalV1 | null> {
  const before = moves;
  ending = null;
  const portal = await readPortal().catch(() => null);
  return moves === before ? portal : null;
}

export type SaveChange = (
  change: TeachersPortalChangeV1,
  /** The page is closing: the request goes on without it. */
  options?: { leaving?: boolean },
) => Promise<TeachersPortalAnswerV1>;
/** Longer than the school ever takes: without an answer by then, the request is lost. */
const TOO_LONG_MS = 25_000;
/** What the school answered, saved or refused. When it cannot be reached nothing is known: it fails. */
export const saveChange: SaveChange = async (change, { leaving = false } = {}) => {
  moves += 1;
  const control = new AbortController();
  const timer = setTimeout(() => control.abort(), TOO_LONG_MS);
  try {
    const response = await fetch(address(), {
      method: 'POST',
      credentials: 'same-origin',
      keepalive: leaving,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(change),
      signal: control.signal,
    });
    if (!response.ok && response.status !== 409 && response.status !== 400)
      throw new PortalAwayError(response.status);
    return (await response.json()) as TeachersPortalAnswerV1;
  } finally {
    clearTimeout(timer);
    moves += 1;
  }
};

/** Claude reads a request, or a photo, in some seconds; twice this is more than anybody waits for. */
const READING_MS = 45_000;
/** Each line of an answer that comes little by little, as soon as it is whole. */
async function eachLine(
  body: ReadableStream<Uint8Array>,
  take: (line: unknown) => void,
): Promise<void> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    const lines = (rest + decoder.decode(value, { stream: !done })).split('\n');
    rest = lines.pop()!;
    for (const line of lines) if (line) take(JSON.parse(line));
    if (done) return;
  }
}
/** Asks for what Claude reads. When the school was not reached it is `offline`, and `away` when it was not in time. What it
 * writes of a page is told as it comes (`onGrows`). */
async function reading<Answer>(
  to: string,
  what: object,
  signal: AbortSignal,
  onGrows?: (more: string) => void,
): Promise<Answer | { state: 'away' | 'offline' }> {
  const control = new AbortController();
  const stop = () => control.abort();
  signal.addEventListener('abort', stop);
  let isLate = false;
  const timer = setTimeout(() => {
    isLate = true;
    stop();
  }, READING_MS);
  try {
    const response = await fetch(to, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(what),
      signal: control.signal,
    });
    if (!response.ok || !response.body) return { state: 'away' };
    if (!response.headers.get('Content-Type')?.includes('ndjson'))
      return (await response.json()) as Answer;
    let whole: Answer | null = null;
    await eachLine(response.body, (line) => {
      const { grows, answer } = line as GrowingV1<Answer>;
      if (answer) whole = answer;
      else if (grows && !control.signal.aborted) onGrows?.(grows);
    });
    return whole ?? { state: 'away' };
  } catch {
    return { state: isLate ? 'away' : 'offline' };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}
/** What Claude reads in a request the robot did not understand. */
type Grows = (more: string) => void;
export const askClaude = (request: AssistantRequestV1, signal: AbortSignal, onGrows?: Grows) =>
  reading<AssistantAnswerV1>(address({ pedido: '1', partes: '1' }), request, signal, onGrows);
/** What it does next, once it knows what came of the steps before. */
export const stepClaude = (step: AssistantStepV1, signal: AbortSignal, onGrows?: Grows) =>
  reading<AssistantAnswerV1>(address({ passo: '1', partes: '1' }), step, signal, onGrows);
/** What is written in the photo of a paper. */
export const readPhoto = (photo: PaperPhotoV1, signal: AbortSignal) =>
  reading<PaperReadV1>(address({}, PAPER_PATH_V1), photo, signal);

/** Figures of the internet about something. */
export const findFigures = (text: string, signal: AbortSignal) =>
  reading<FiguresFoundV1>(address({}, FIGURES_PATH_V1), { text }, signal);
/** Where the page has one of them from, smaller, for it to be chosen. */
export const smallFigure = (pass: string) =>
  address({ passe: pass, como: 'pequena' }, FIGURES_PATH_V1);
/** One of them as it is there; null when it does not come. */
export const bringFigure = (pass: string): Promise<Blob | null> =>
  fetch(address({ passe: pass }, FIGURES_PATH_V1), {
    credentials: 'same-origin',
    signal: AbortSignal.timeout(READING_MS),
  })
    .then((response) => (response.ok ? response.blob() : null))
    .catch(() => null);

/** A drawing of Claude's, for the sheet of a lesson. */
export const askDrawing = (asked: DrawAskV1, signal: AbortSignal) =>
  reading<DrawnV1>(address({ desenho: '1' }), asked, signal);

/** The school's letterhead, for what is printed; null when there is none, or it could not be read. */
export const readLetterhead = () =>
  fetch(SCHOOL_LETTERHEAD_PATH_V1, { credentials: 'same-origin' })
    .then(async (response) => (response.ok ? new Uint8Array(await response.arrayBuffer()) : null))
    .catch(() => null);
export type LessonEnd =
  Extract<LessonEventV1, { do: 'end' }> | { do: 'end'; state: 'offline' | 'stopped' };
/** Longer than the school takes to write the longest there is. */
const LESSON_MS = 100_000;
/** What the robot writes for a lesson: each piece as it comes, and how it ended. */
export async function writeLesson(
  asked: LessonAskV1,
  onEvent: (event: Exclude<LessonEventV1, { do: 'end' }>) => void,
  signal: AbortSignal,
): Promise<LessonEnd> {
  const control = new AbortController();
  const stop = () => control.abort();
  signal.addEventListener('abort', stop);
  const timer = setTimeout(stop, LESSON_MS);
  let end: LessonEnd | null = null;
  const take = (line: unknown) => {
    const event = line as LessonEventV1;
    if (event.do === 'end') end = event;
    else onEvent(event);
  };
  try {
    const response = await fetch(address({ folha: '1' }), {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(asked),
      signal: control.signal,
    });
    if (!response.ok || !response.body) return { do: 'end', state: 'offline' };
    await eachLine(response.body, take);
    return end ?? { do: 'end', state: 'offline' };
  } catch {
    return { do: 'end', state: signal.aborted ? 'stopped' : 'offline' };
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', stop);
  }
}

/** An answer said later than this is not of the question any more. */
const SAYING_MS = 3500;
/** Two minutes of speech take some seconds to be written down; this is more than anybody waits for. */
const WRITING_MS = 20_000;
/** What was said, in words. It is asked once more when it did not get there: a phone walks out of the wifi. */
export async function writeDown(spoken: SpokenV1): Promise<WrittenV1 | { state: 'offline' }> {
  const ask = () =>
    fetch(address({}, SPOKEN_PATH_V1), {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(spoken),
      signal: AbortSignal.timeout(WRITING_MS),
    });
  try {
    const response = await ask().catch((cause: Error) => {
      if (cause.name === 'TimeoutError') throw cause;
      return ask();
    });
    return response.ok ? ((await response.json()) as WrittenV1) : { state: 'away' };
  } catch (cause) {
    return { state: (cause as Error).name === 'TimeoutError' ? 'away' : 'offline' };
  }
}

/** A phrase of the robot as sound, by the school's own voice. Whoever is without it has the browser's. */
export async function sayAloud(phrase: AloudAskedV1): Promise<AloudAnswerV1> {
  try {
    const response = await fetch(address({}, ALOUD_PATH_V1), {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(phrase),
      signal: AbortSignal.timeout(SAYING_MS),
    });
    return response.ok ? ((await response.json()) as AloudAnswerV1) : { state: 'away' };
  } catch {
    return { state: 'away' };
  }
}

/** Tells the school of a request and what came of it, to train the robot with, and shows it the paper it was about.
 * Nobody waits for it: without a paper, which is too large for that, it goes on also when the page closes, and one
 * that does not get there is not missed. */
export function tellAsked(asked: AskedV1, paper?: File): Promise<string | null> {
  const told = JSON.stringify(asked);
  let sent: RequestInit = {
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: told,
  };
  if (paper) {
    const body = new FormData();
    body.append('pedido', told);
    body.append('arquivo', paper);
    sent = { body };
  }
  return fetch(address({ registro: '1' }, paper && PAPER_PATH_V1), {
    method: 'POST',
    credentials: 'same-origin',
    ...sent,
  })
    .then(async (kept) => ((await kept.json()) as { id?: string | null }).id ?? null)
    .catch(() => null);
}
/** And what the teacher did after it, by the number it was kept by: once, and never again when it does not get there. */
export function tellAfter(id: string, after: AfterV1): void {
  void fetch(address({ registro: '1', depois: '1' }), {
    method: 'POST',
    credentials: 'same-origin',
    keepalive: true,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, after }),
  }).catch(() => undefined);
}

/** Why the school did not take something, in plain words. */
export const REFUSALS: Readonly<Record<PortalRefusalV1, string>> = {
  closed: 'O prazo já fechou. Para corrigir, fale com a secretaria.',
  'not-started': 'O prazo ainda não começou.',
  'not-yours': 'Esta turma mudou. Atualize a página.',
  'not-godparent': 'Só o padrinho da turma muda os alunos de lugar.',
  'over-maximum': 'Já há nota maior que esse valor.',
  'over-balance': 'Passa dos pontos que ainda dá para distribuir.',
  full: 'Já são dez atividades neste trimestre.',
  'has-grades': 'A atividade já tem nota. Apague as notas antes de excluir.',
  'by-school': 'O valor das avaliações é a escola que define.',
  'no-recovery': 'O aluno não tem mais essa recuperação. Atualize a página.',
  taken: 'Outro professor foi mais rápido.',
  invalid: 'Confira o nome, o valor e as datas.',
};
