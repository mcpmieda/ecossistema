import { useEffect, useState } from 'react';
import type {
  CloudChangeV1,
  CloudItemV1,
  CloudOutcomeV1,
  CloudTrailV1,
} from '../../../shared/teachers/cloud-v1';
import { change, CloudError, WHY, whyOf } from './cloud-server';
import { trailOf, type FolderState } from './use-cloud';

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
  const undoing = (request: CloudChangeV1) => async () => {
    try {
      must(await change(request));
      setDone({ line: 'Desfeito.' });
    } catch (cause) {
      onTell(whyOf(cause));
    }
    void read();
  };
  const act = async (
    request: CloudChangeV1,
    about: readonly CloudItemV1[],
    line: string,
    back?: CloudChangeV1,
  ) => {
    if (request.operation !== 'copy') {
      const gone = new Set(about.map(({ id }) => id));
      patch((was) => was.filter(({ id }) => !gone.has(id)));
    }
    try {
      must(await change(request));
      setDone({ line, ...(back && { undo: undoing(back) }) });
      if (request.operation === 'copy')
        for (const wait of COPY_MS) setTimeout(() => void read(), wait);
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
    undoing,
    drop: (some: readonly CloudItemV1[], from = trail!) =>
      act(
        { operation: 'drop', items: trails(some, from) },
        some,
        `${many(some)} ${some.length > 1 ? 'foram' : 'foi'} para a lixeira.`,
        { operation: 'restore', ids: some.map(({ id }) => id) },
      ),
    place: (
      way: 'move' | 'copy',
      from: CloudTrailV1,
      some: readonly CloudItemV1[],
      into: CloudTrailV1,
    ) =>
      act(
        { operation: way, items: trails(some, from), into },
        some,
        `${many(some)}: ${way === 'move' ? 'movido' : 'copiado'}${some.length > 1 ? 's' : ''}.`,
        way === 'move' ? { operation: 'move', items: trails(some, into), into: from } : undefined,
      ),
    /** Why something else could not be done. */
    tellWhy: (cause: unknown) =>
      onTell(cause instanceof CloudError ? WHY[cause.reason] : whyOf(cause)),
  };
}
export type Doing = ReturnType<typeof useDoing>;
