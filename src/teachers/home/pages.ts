import { Armchair, CalendarDays, House, LayoutGrid, Table2 } from 'lucide-react';
import { goToHashV1 } from '../../platform/back-closes-overlay-v1';
import { isOnAnswer } from './living/steps';

/** The pages of the portal, each at an address of its own (`#sala`), as the bar has them. */
export const TABS = [
  ['hoje', 'Hoje', House],
  ['sala', 'Sala', Armchair],
  ['mapa', 'Mapa de Sala', LayoutGrid],
  ['notas', 'Notas', Table2],
  ['semana', 'Semana', CalendarDays],
] as const;
/** The school seen from above and the answers that are drawn (`living/`) are pages too, so the phone's own back
 * leaves them, but none of the bar's. */
export type Tab = (typeof TABS)[number][0] | 'escola' | 'resposta';
/** The page in the address; an unknown one, or none, is the first. */
export const tabNow = (): Tab => {
  const hash = location.hash.slice(1);
  if (hash === 'escola') return hash;
  if (isOnAnswer()) return 'resposta';
  return TABS.find(([id]) => id === hash)?.[0] ?? 'hoje';
};
export const go = (tab: Tab) => {
  if (tab !== tabNow()) goToHashV1(`#${tab}`);
};
