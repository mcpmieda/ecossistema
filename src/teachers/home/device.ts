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
