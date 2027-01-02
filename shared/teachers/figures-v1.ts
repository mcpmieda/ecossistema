/** The figures of the internet, for the sheet of a lesson (BN-DEC-234): looked for with a POST, and each brought with a
 * GET. The page never speaks with an address out of the school. */
export const FIGURES_PATH_V1 = '/api/gradebook/teachers-figures';
/** As many as are shown at once, and as many as come of one search. */
export const FIGURES_SHOWN_V1 = 6;
export const FIGURES_FOUND_V1 = 24;
/** What is looked for, in letters. */
export const FIGURE_WORDS_V1 = 200;
/** Searches: of a teacher in a day, and of the school in a month, which is what the service gives for nothing. */
export const FIGURES_A_DAY_V1 = 40;
export const FIGURES_A_MONTH_V1 = 900;
/** How long an address of the internet may be. */
export const FIGURE_ADDRESS_V1 = 1200;

/** One that was found: the `pass` is what the school brings it with, and nobody else knows what is in it. */
export type FigureFoundV1 = { pass: string; title: string; page: string };
export type FiguresFoundV1 =
  | { state: 'found'; figures: readonly FigureFoundV1[] }
  | { state: 'over'; until: 'day' | 'month' }
  /** `off`: the school has no service for it. */
  | { state: 'off' | 'away' };

/** As much of an address as a student types. */
const TYPED = 42;
/** "todamateria.com.br/ciclo-da-agua": the page a figure came from, short enough to be typed, or only whose it is. */
export function typedAddressV1(address: string): string {
  const { hostname, pathname, search } = new URL(address);
  const site = hostname.replace(/^www\./u, '');
  const whole = site + pathname.replace(/\/$/u, '');
  return !search && whole.length <= TYPED && /^[\w./-]+$/u.test(whole) ? whole : site;
}
