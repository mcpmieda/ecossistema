/*
 * A year chosen in the Centro. It is of the tab, so two of them may be in different years, and this device keeps
 * the last one for when the Centro opens again: Chrome on Android empties what is of the tabs every time it
 * starts (asked by the responsável on 01/01/2027). Nothing chosen is '' in the tab: what another one chooses
 * later does not change it.
 */
const KEYS = ['ano-escolhido', 'ano-teste'] as const;
type YearChoiceV1 = (typeof KEYS)[number];
export function readYearChoiceV1(key: YearChoiceV1): string | null {
  try {
    const own = sessionStorage.getItem(key);
    if (own !== null) return own || null;
    const last = localStorage.getItem(key);
    sessionStorage.setItem(key, last ?? '');
    return last;
  } catch {
    // A browser that keeps nothing opens on the year in course.
    return null;
  }
}
export function keepYearChoiceV1(key: YearChoiceV1, choice: string | null): void {
  try {
    sessionStorage.setItem(key, choice ?? '');
    if (choice === null) localStorage.removeItem(key);
    else localStorage.setItem(key, choice);
  } catch {
    // The choice is only of this load.
  }
}
/** The person signs out: whoever comes next starts on the year in course. */
export const forgetYearChoicesV1 = () => KEYS.forEach((key) => keepYearChoiceV1(key, null));
