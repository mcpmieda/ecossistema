import { useSyncExternalStore } from 'react';

/**
 * The year of the Centro for what is kept outside React: the counts of the side column follow it. The
 * provider publishes it (gradebook-year-provider.tsx); null until it is known.
 */
let bancoYear: number | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishBancoYearV1(year: number | null): void {
  if (year === bancoYear) return;
  bancoYear = year;
  for (const listener of listeners) listener();
}

export const bancoYearV1 = () => bancoYear;

export const useBancoYearV1 = () => useSyncExternalStore(subscribe, bancoYearV1, bancoYearV1);
