import { useRef, useState } from 'react';
import type { ActionV1 } from '../../../../shared/teachers/assistant-v1';
import type { PartV1, TeachersPortalAnswerV1 } from '../../../../shared/teachers/portal-v1';
import { classOf } from '../../school';
import { saveChange } from '../../server';
import { whyNot } from '../activity';
import { Unanswered, type Known } from '../answers';
import { together } from '../measures';
import type { Done } from '../notebook';
import { changeOf, drafted, isReady, lineOf, toldOf, type Draft } from './draft';

type Parts = Readonly<Record<string, readonly PartV1[]>>;
/** What came of saving it and, when it was made, the new one in each class and how to go back on it. */
export type Made = { line: string; parts: Parts; done?: Done };

const answerTo = (
  change: Parameters<typeof saveChange>[0],
): Promise<TeachersPortalAnswerV1 | null> => saveChange(change).catch(() => null);

/** The new activity the robot has on the page, from what is said of it to what the school made of it. It is open while
 * there is a `draft`: then what is asked next is first of it. */
export function useNewWork(onSaved: (parts: Parts) => void) {
  const [draft, setDraft] = useState<Draft | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  /** As it is now, for what was asked a moment before. */
  const latest = useRef(draft);
  const put = (next: Draft | null) => {
    latest.current = next;
    setDraft(next);
    setProblem('');
  };
  /** What was just made, to be taken back of each class: where the school does not take it, it is told and stays to be
   * tried again. */
  const doneOf = (made: Parts): Done => {
    const [[first] = []] = Object.values(made);
    let left = Object.keys(made);
    const isThere = (id: string) => classOf(id).parts.some((part) => part.id === made[id]![0]!.id);
    const classes = (ids: readonly string[]) => together.format(ids.map((id) => classOf(id).label));
    return {
      what: `a atividade ${first!.name}, do ${classes(left)}`,
      isThere: () => left.some(isThere),
      back: async () => {
        let why = '';
        for (const id of left) {
          const answer = await answerTo({ operation: 'drop-activity', id, part: made[id]![0]!.id });
          if (answer?.state === 'saved') {
            left = left.filter((one) => one !== id);
            onSaved(answer.parts!);
          } else why = whyNot(answer);
        }
        if (!left.length) return { line: 'Desfiz: a atividade saiu.' };
        return { line: `A atividade continua no ${classes(left)}. ${why}`, isKept: true };
      },
    };
  };
  return {
    draft,
    problem,
    busy,
    /** Also for what was asked before the page was drawn with it. */
    isOpen: () => latest.current !== null,
    /** What was said, in a new one or in the one that is open: what the robot says of it, or why it cannot be. */
    write: (action: ActionV1<'activity'>, known: Known): { said: string } | { why: string } => {
      try {
        const next = drafted(action, known, latest.current);
        put(next);
        return { said: lineOf(next) };
      } catch (cause) {
        if (cause instanceof Unanswered) return { why: cause.message };
        throw cause;
      }
    },
    /** By hand. */
    change: (change: Partial<Draft>) =>
      latest.current && put({ ...latest.current, ...change, isTyped: true }),
    drop: () => put(null),
    /** Sends it to the school, as the window of "Nova atividade" does; null while it is not finished, or when it was not
     * taken and the card says why. */
    save: async (): Promise<Made | null> => {
      const { current } = latest;
      if (!current || busy || !isReady(current)) return null;
      const before = new Set(
        current.classes.flatMap((id) => classOf(id).parts.map((part) => part.id)),
      );
      const change = changeOf(current);
      setBusy(true);
      const answer = await answerTo(change);
      setBusy(false);
      if (answer?.state !== 'saved') {
        setProblem(whyNot(answer));
        return null;
      }
      onSaved(answer.parts!);
      put(null);
      // Somebody else who teaches there may have made another one meanwhile: it is not to be taken back.
      const isIt = ({ id, name, max }: PartV1) =>
        !before.has(id) && name === change.name && max === change.max;
      const made = Object.fromEntries(
        Object.entries(answer.parts!).flatMap(([id, parts]) => {
          const own = parts.filter(isIt);
          return own.length ? [[id, own]] : [];
        }),
      );
      const told = toldOf(current).join(', ');
      // The very same was there, and the school did not make it twice.
      return Object.keys(made).length
        ? { line: `Atividade criada: ${told}.`, parts: made, done: doneOf(made) }
        : { line: `Essa atividade já existia: ${told}.`, parts: made };
    },
  };
}
export type NewWork = ReturnType<typeof useNewWork>;
