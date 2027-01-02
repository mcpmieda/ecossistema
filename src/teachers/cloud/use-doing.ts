import { useEffect, useState } from 'react';
import type { CloudChangeV1, CloudItemV1, CloudTrailV1 } from '../../../shared/teachers/cloud-v1';
import { change, CloudError, WHY, whyOf } from './cloud-server';
import { copyInto } from './copies';
import { keepPast, undoPast, type Made } from './past';
import { trailOf, type FolderState } from './use-cloud';

/** What was just done, and the way back from it. */
export type Done = { readonly line: string; readonly undo?: () => Promise<void> };
const DONE_MS = 8_000;
/** A copy is made by Microsoft after it answers. */
const COPY_MS = [1_200, 4_000];

export const many = (items: readonly CloudItemV1[]) =>
  items.length === 1 ? items[0]!.name : `${items.length} itens`;
const cameBack = ({ length }: readonly CloudItemV1[]) => (length > 1 ? 'voltaram' : 'voltou');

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
    madeOf: (some: readonly CloudItemV1[]) => Made,
  ) => {
    const gone = new Set(about.map(({ id }) => id));
    patch((was) => was.filter(({ id }) => !gone.has(id)));
    try {
      const outcomes = await change(request);
      const went = about.filter((_, at) => outcomes[at]?.done);
      const stayed = about.filter((_, at) => !outcomes[at]?.done);
      if (went.length) did(madeOf(went));
      const failed = outcomes.find((one) => !one.done);
      if (failed && !failed.done) onTell(`${many(stayed)}: ${WHY[failed.reason]}`);
    } catch (cause) {
      onTell(`${many(about)}: ${whyOf(cause)}`);
    }
    void read();
  };
  const copy = async (
    some: readonly CloudItemV1[],
    from: CloudTrailV1,
    into: CloudTrailV1,
  ): Promise<void> => {
    try {
      const all = some.map((item) => ({ item, at: trailOf(from, item) }));
      const { ways, told } = await copyInto(all, into);
      const line = `${many(some)}: copiado${some.length > 1 ? 's' : ''}.${told}`;
      did({ line, undone: 'a cópia foi para a lixeira', ways });
      for (const wait of COPY_MS) setTimeout(() => void read(), wait);
    } catch (cause) {
      onTell(`${many(some)}: ${whyOf(cause)}`);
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
      act({ operation: 'drop', items: trails(some, from) }, some, (went) => ({
        line: `${many(went)} ${went.length > 1 ? 'foram' : 'foi'} para a lixeira.`,
        undone: `${many(went)} ${cameBack(went)} da lixeira`,
        ways: [{ change: { operation: 'restore', ids: went.map(({ id }) => id) } }],
      })),
    place: (
      way: 'move' | 'copy',
      from: CloudTrailV1,
      some: readonly CloudItemV1[],
      into: CloudTrailV1,
    ) => {
      if (way === 'copy') return copy(some, from, into);
      return act({ operation: way, items: trails(some, from), into }, some, (went) => ({
        line: `${many(went)}: movido${went.length > 1 ? 's' : ''}.`,
        undone: `${many(went)} ${cameBack(went)} para o lugar de antes`,
        ways: [{ change: { operation: way, items: trails(went, into), into: from } }],
      }));
    },
    /** Why something else could not be done. */
    tellWhy: (cause: unknown) =>
      onTell(cause instanceof CloudError ? WHY[cause.reason] : whyOf(cause)),
  };
}
export type Doing = ReturnType<typeof useDoing>;
