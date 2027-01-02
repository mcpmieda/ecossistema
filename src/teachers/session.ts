import { deviceStore, forgetChats, keepIn, tabStore } from './home/device';
import { SCHOOL } from './school';
import { inPlaceOf } from './server';

/** Where the sign-in and the sign-out come back to is fixed on the server, by this name. */
const SIGN_IN = '/auth/login?para=professores';
const SIGN_OUT = '/auth/logout?para=professores';
/** On this device: somebody left, and the school does not know it yet. */
const LEFT = 'portal-do-professor saiu';
/** In this tab, through the sign-in: the teacher whose place the administration takes. */
const PLACE = 'portal-do-professor no lugar de';
/** On this device, through the sign-in: when it began and the page that was asked for (`#notas`). Not in the tab, which
 * an Android forgets as it makes room for another app. */
const PAGE = 'portal-do-professor ia para';
/** As long as the school waits for a sign-in that began. */
const SIGN_IN_MS = 10 * 60_000;
/** In this tab, from the page of one year to the one of another: which it is. */
const YEAR = 'portal-do-professor ano';

/** Closes the account; whether the school closed it. Without internet it stays open in this browser, so
 * that is written down and it is closed before the portal opens again to anybody (`closeLeft`). */
export async function signOut(): Promise<boolean> {
  keepIn(deviceStore(), LEFT, '1');
  forgetChats();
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
  keepIn(deviceStore(), PAGE, `${Date.now()} ${location.hash}`);
  location.assign(SIGN_IN);
}
/** This address with other things asked in it, and no "?" where there are none. */
const addressWith = (asked: URLSearchParams, hash = location.hash) => {
  const query = asked.toString();
  return location.pathname + (query && `?${query}`) + hash;
};
/** The page asked for before a sign-in of just now. */
function pageAsked(): string {
  const [began, page = ''] = (deviceStore()?.getItem(PAGE) ?? '').split(' ');
  deviceStore()?.removeItem(PAGE);
  return Date.now() - Number(began) < SIGN_IN_MS ? page : '';
}
/** Back from the sign-in, which only knows the portal: in the place of the same teacher again, on the page that was
 * asked for. */
export function backInPlace(): void {
  const place = tabStore()?.getItem(PLACE);
  tabStore()?.removeItem(PLACE);
  const page = pageAsked();
  const asked = new URLSearchParams(location.search);
  if (place && !inPlaceOf()) asked.set('professor', place);
  history.replaceState(history.state, '', addressWith(asked, location.hash || page));
}
/** The same page in another year. The one the portal opens on by itself is not written in the address, so
 * the page turns with it. */
export function openYear(year: number): void {
  const asked = new URLSearchParams(location.search);
  if (year === SCHOOL.current) asked.delete('ano');
  else asked.set('ano', String(year));
  keepIn(tabStore(), YEAR, String(year));
  location.assign(addressWith(asked));
}
/** The year this page was opened for, when it was by the teacher's choice in another one. */
export function yearChosen(): string | null {
  const year = tabStore()?.getItem(YEAR) ?? null;
  tabStore()?.removeItem(YEAR);
  return year;
}
