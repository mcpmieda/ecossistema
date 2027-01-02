import { Armchair, CalendarDays, Cloud, House, LayoutGrid, Table2 } from 'lucide-react';
import { goToHashV1 } from '../../platform/back-closes-overlay-v1';
import { SCHOOL } from '../school';
import { isOnAnswer } from './living/steps';

/** The pages of the portal, each at an address of its own (`#sala`), as the bar has them. */
export const TABS = [
  ['hoje', 'Hoje', House],
  ['sala', 'Sala', Armchair],
  ['mapa', 'Mapa de Sala', LayoutGrid],
  ['notas', 'Notas', Table2],
  ['semana', 'Semana', CalendarDays],
  ['nuvem', 'Nuvem', Cloud],
] as const;
/** The ones there are: the Nuvem, only once the school turned it on. */
export const tabsHere = () => TABS.filter(([id]) => id !== 'nuvem' || SCHOOL.cloud);
/** The school seen from above, the calendar of the year, the answers that are drawn (`living/`) and the sheet of a
 * lesson (`lesson/`) are pages too, so the phone's own back leaves them, but none of the bar's. */
export type Tab = (typeof TABS)[number][0] | 'escola' | 'calendario' | 'resposta' | 'folha';
/** The address of the robot, from the icon of the portal on a phone (`manifest.webmanifest`): the first page, where it
 * says how to ask. */
export const ROBOT = '#robo';
/** The page in the address; an unknown one, or none, is the first. */
export const tabNow = (): Tab => {
  // The Nuvem goes on with the way down to the folder that is open (`#nuvem/…`).
  const hash = location.hash.slice(1).split('/')[0];
  if (hash === 'escola' || hash === 'calendario' || hash === 'folha') return hash;
  if (isOnAnswer()) return 'resposta';
  return tabsHere().find(([id]) => id === hash)?.[0] ?? 'hoje';
};
export const go = (tab: Tab) => {
  if (tab !== tabNow()) goToHashV1(`#${tab}`);
};
