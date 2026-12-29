import { deviceStore, keepIn, tabStore } from './home/device';
import { SCHOOL } from './school';
import { inPlaceOf } from './server';

/** Where the sign-in and the sign-out come back to is fixed on the server, by this name. */
const SIGN_IN = '/auth/login?para=professores';
const SIGN_OUT = '/auth/logout?para=professores';
/** On this device: somebody left, and the school does not know it yet. */
const LEFT = 'portal-do-professor saiu';
/** In this tab, through the sign-in: the teacher whose place the administration takes. */
const PLACE = 'portal-do-professor no lugar de';
/** In this tab, from the page of one year to the one of another: which it is. */
const YEAR = 'portal-do-professor ano';

/** Closes the account; whether the school closed it. Without internet it stays open in this browser, so
 * that is written down and it is closed before the portal opens again to anybody (`closeLeft`). */
export async function signOut(): Promise<boolean> {
  keepIn(deviceStore(), LEFT, '1');
  const answer = await fetch(SIGN_OUT, { method: 'POST', redirect: 'manual' }).catch(() => null);
  const isClosed = answer !== null && (answer.ok || answer.type === 'opaqueredirect');
  if (isClosed) deviceStore()?.removeItem(LEFT);
  return isClosed;
}
/** Whether nobody's account is still open here after they left it. */
export const closeLeft = async (): Promise<boolean> =>
  !deviceStore()?.getItem(LEFT) || (await signOut());

export async function signIn(): Promise<void> {
  await closeLeft();
  const place = inPlaceOf();
  if (place) keepIn(tabStore(), PLACE, place);
  location.assign(SIGN_IN);
}
/** Back from the sign-in, which only knows the page: in the place of the same teacher again. */
export function backInPlace(): void {
  const place = tabStore()?.getItem(PLACE);
  tabStore()?.removeItem(PLACE);
  if (!place || inPlaceOf()) return;
  const asked = new URLSearchParams(location.search);
  asked.set('professor', place);
  history.replaceState(history.state, '', `?${asked}${location.hash}`);
}
/** The same page in another year. The one the portal opens on by itself is not written in the address, so
 * the page turns with it. */
export function openYear(year: number): void {
  const asked = new URLSearchParams(location.search);
  if (year === SCHOOL.current) asked.delete('ano');
  else asked.set('ano', String(year));
  keepIn(tabStore(), YEAR, String(year));
  const query = asked.toString();
  location.assign(`${location.pathname}${query && `?${query}`}${location.hash}`);
}
/** The year this page was opened for, when it was by the teacher's choice in another one. */
export function yearChosen(): string | null {
  const year = tabStore()?.getItem(YEAR) ?? null;
  tabStore()?.removeItem(YEAR);
  return year;
}
