import { useEffect, useState } from 'react';
import type {
  CloudChangeV1,
  CloudItemV1,
  CloudOutcomeV1,
  CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { change, CloudError, WHY, whyOf } from './cloud-server';
import { copiesIn } from './copies';
import { keepPast, undoPast, type Made } from './past';
import { bringFolder, trailOf, type FolderState } from './use-cloud';

/** What was just done, and the way back from it. */
export type Done = { readonly line: string; readonly undo?: () => Promise<void> };
const DONE_MS = 8_000;
/** A copy is made by Microsoft after it answers. */
const COPY_MS = [1_200, 4_000];

export const many = (items: readonly CloudItemV1[]) =>
  items.length === 1 ? items[0]!.name : `${items.length} itens`;
/** What came of a change that is of one thing alone, or why it did not. */
export function must(outcomes: readonly CloudOutcomeV1[]): readonly CloudOutcomeV1[] {
  const failed = outcomes.find((one) => !one.done);
  if (failed && !failed.done) throw new CloudError(failed.reason);
  return outcomes;
}

/** Changes what is in a folder: it shows at once, and what the school does not take comes back, with why. */
export function useDoing({
  trail,
  folder: { read, patch },
  onTell,
}: Readonly<{
  trail: CloudTrailV1 | null;
  folder: Pick<FolderState, 'read' | 'patch'>;
  onTell: (line: string) => void;
}>) {
  const [done, setDone] = useState<Done | null>(null);
  useEffect(() => {
    if (!done) return;
    const timer = setTimeout(() => setDone(null), DONE_MS);
    return () => clearTimeout(timer);
  }, [done]);
  /** Tells it, with the way back from something that is written down to be undone. */
  const tell = (line: string, past?: string) =>
    setDone({
      line,
      ...(past !== undefined && {
        undo: async () => {
          const undone = await undoPast(past);
          if (undone.isBack) setDone({ line: undone.line });
          else onTell(undone.line);
          void read();
        },
      }),
    });
  const did = (made: Made) => tell(made.line, keepPast(made, 'o que você fez nos arquivos'));
  const act = async (
    request: CloudChangeV1,
    about: readonly CloudItemV1[],
    made: Made,
    before: Promise<readonly CloudItemV1[]> = Promise.resolve([]),
  ) => {
    const isCopy = request.operation === 'copy';
    if (!isCopy) {
      const gone = new Set(about.map(({ id }) => id));
      patch((was) => was.filter(({ id }) => !gone.has(id)));
    }
    try {
      const old = await before;
      must(await change(request));
      did(isCopy ? { ...made, ways: copiesIn(request.into, old, about) } : made);
      if (isCopy) for (const wait of COPY_MS) setTimeout(() => void read(), wait);
    } catch (cause) {
      onTell(`${many(about)}: ${whyOf(cause)}`);
    }
    void read();
  };
  const trails = (some: readonly CloudItemV1[], from: CloudTrailV1) =>
    some.map((item) => trailOf(from, item));
  return {
    done,
    setDone,
    tell,
    did,
    drop: (some: readonly CloudItemV1[], from = trail!) =>
      act({ operation: 'drop', items: trails(some, from) }, some, {
        line: `${many(some)} ${some.length > 1 ? 'foram' : 'foi'} para a lixeira.`,
        undone: `${many(some)} voltou da lixeira`,
        ways: [{ change: { operation: 'restore', ids: some.map(({ id }) => id) } }],
      }),
    place: (
      way: 'move' | 'copy',
      from: CloudTrailV1,
      some: readonly CloudItemV1[],
      into: CloudTrailV1,
    ) => {
      const isMove = way === 'move';
      const before = isMove ? undefined : bringFolder(into, true).then(({ items }) => items);
      const made = {
        line: `${many(some)}: ${isMove ? 'movido' : 'copiado'}${some.length > 1 ? 's' : ''}.`,
        undone: isMove
          ? `${many(some)} voltou para o lugar de antes`
          : 'a cópia foi para a lixeira',
        ways: isMove
          ? [{ change: { operation: way, items: trails(some, into), into: from } } as const]
          : [],
      };
      return act({ operation: way, items: trails(some, from), into }, some, made, before);
    },
    /** Why something else could not be done. */
    tellWhy: (cause: unknown) =>
      onTell(cause instanceof CloudError ? WHY[cause.reason] : whyOf(cause)),
  };
}
export type Doing = ReturnType<typeof useDoing>;
