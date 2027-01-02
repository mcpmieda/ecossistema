import { isInTestYearV1 } from '../../shared/test-year/test-year-v1';
import { SCHOOL } from '../school';

const orNothing = (store: () => Storage) => () => {
  try {
    return store();
  } catch {
    return null;
  }
};
/** What stays on this device with the page closed; null where the browser keeps nothing. */
export const deviceStore = orNothing(() => localStorage);
/** What stays in this tab, through other pages. */
export const tabStore = orNothing(() => sessionStorage);
/** Whose what is kept on this device is: what a teacher types in the test year never meets what is theirs in the school. */
export const deviceOwner = () => (isInTestYearV1 ? 'teste-' : '') + SCHOOL.teacher.oid;
/** Written down where there is room for it. */
export const keepIn = (store: Storage | null, name: string, value: string): void => {
  try {
    store?.setItem(name, value);
  } catch {
    // No room, or nothing is kept here.
  }
};
/** What was said to the robot today, so that it goes on from there once the page is read again. It goes as the day ends, or
 * with whoever leaves. */
const CHAT = 'portal-do-professor-conversa';
const chatName = () => `${CHAT} ${deviceOwner()} ${SCHOOL.year}`;
const today = () => new Date().toDateString();
export const keepChat = (chat: readonly unknown[]): void =>
  keepIn(deviceStore(), chatName(), JSON.stringify({ day: today(), chat }));
export function chatKept<Said>(): readonly Said[] {
  try {
    const kept = JSON.parse(deviceStore()?.getItem(chatName()) ?? 'null') as {
      day: string;
      chat: readonly Said[];
    } | null;
    return kept?.day === today() ? kept.chat : [];
  } catch {
    return [];
  }
}
export function forgetChats(): void {
  const store = deviceStore();
  for (const name of Object.keys(store ?? {})) if (name.startsWith(CHAT)) store?.removeItem(name);
}
/** Whoever asked the device for less movement. */
export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
/** A finger cannot rest over something to hold it: what the teacher chooses with one stays. */
export const FINGER = matchMedia('(hover: none)');
/** An iPad says that it is a Mac, and no Mac is touched. */
export const isApplePhone = () =>
  /iPhone|iPad|iPod/u.test(navigator.userAgent) ||
  (/Macintosh/u.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
/** The browser was asked to spend little: what nobody asked for does not come. */
export const savesData = () =>
  (navigator as { connection?: { saveData?: boolean } }).connection?.saveData === true;
