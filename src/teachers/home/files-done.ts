import { useEffect } from 'react';
import { hearPasts, pastOf, pasts, undoPast, type Past } from '../cloud/past';
import type { Entry, Notebook } from './notebook';

/* What was done in the Nuvem is in the same list of all that may be undone, and comes back with it after the portal was
 * closed. */
const entryOf = ({ id, at, what }: Past): Entry => ({
  id,
  what,
  at: performance.now() - (Date.now() - at),
  isThere: () => pastOf(id) !== undefined,
  back: async () => {
    const { line, isKept } = await undoPast(id);
    return { line, isKept };
  },
});
export const filesDone = (): readonly Entry[] => pasts().map(entryOf);
export function useFilesDone({ add }: Pick<Notebook, 'add'>): void {
  useEffect(() => {
    hearPasts((past) => add(entryOf(past)));
    return () => hearPasts(null);
  }, []);
}
