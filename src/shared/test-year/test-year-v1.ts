import {
  TEST_YEAR_HEADER_V1,
  TEST_YEAR_PARAMETER_V1,
  TEST_YEAR_PATH_V1,
  type TestYearAnswerV1,
  type TestYearOperationV1,
} from '../../../shared/test-year-v1';
import { keepYearChoiceV1, readYearChoiceV1 } from '../ui/year-choice-v1';

/*
 * The school year of test (BN-DEC-187) on this side: a page is in it from the moment it opens until it leaves, and
 * every request of that page says so. An address with `?teste=` and how far behind the day is opens in it, and goes
 * on saying so. In the Centro, where it is one of the years to choose, it is kept as they are.
 */
const KEY = 'ano-teste';
/** The Centro is the page at the root; the portals of who teaches are at addresses of their own. */
const isCentroV1 = () => location.pathname === '/';
const WEEK_MS = 7 * 86_400_000;

/** Of an address or of the tab: anything but a number of weeks is no test year. */
const weeksOfV1 = (text: string | null) =>
  text !== null && /^\d{1,3}$/u.test(text) ? Number(text) : null;
function openedInV1(): number | null {
  try {
    const address = new URL(location.href);
    if (!address.searchParams.has(TEST_YEAR_PARAMETER_V1))
      return weeksOfV1(isCentroV1() ? readYearChoiceV1(KEY) : sessionStorage.getItem(KEY));
    const asked = weeksOfV1(address.searchParams.get(TEST_YEAR_PARAMETER_V1));
    if (asked === null) sessionStorage.removeItem(KEY);
    else sessionStorage.setItem(KEY, String(asked));
    if (isCentroV1()) {
      address.searchParams.delete(TEST_YEAR_PARAMETER_V1);
      history.replaceState(history.state, '', address);
    }
    return asked;
  } catch {
    // A browser that keeps nothing of a tab has no test year.
    return null;
  }
}
/** How many weeks behind the school's day is in the test year this page is in; null in the school. */
export const TEST_WEEKS_V1 = openedInV1();
export const isInTestYearV1 = TEST_WEEKS_V1 !== null;

if (isInTestYearV1) {
  const ask = window.fetch.bind(window);
  window.fetch = (input, init) => {
    const from = input instanceof Request ? input : null;
    if (new URL(from?.url ?? (input as string | URL), location.href).origin !== location.origin)
      return ask(input, init);
    const headers = new Headers(init?.headers ?? from?.headers);
    headers.set(TEST_YEAR_HEADER_V1, '1');
    return ask(input, { ...init, headers });
  };
}

/** An address of the school that opens in a tab of its own, which is where this one is. */
export function inThisYearV1(address: string): string {
  if (!isInTestYearV1) return address;
  const joint = address.includes('?') ? '&' : '?';
  return `${address}${joint}${TEST_YEAR_PARAMETER_V1}=${TEST_WEEKS_V1}`;
}

/** The day and the time at the school. */
export const schoolNowV1 = () => new Date(Date.now() - (TEST_WEEKS_V1 ?? 0) * WEEK_MS);

/** Opens this page again in the test year or, with null, in the school. */
export function openTestYearV1(weeks: number | null): void {
  const kept = weeks === null ? null : String(weeks);
  if (isCentroV1()) keepYearChoiceV1(KEY, kept);
  else {
    const address = new URL(location.href);
    if (kept === null) {
      sessionStorage.removeItem(KEY);
      address.searchParams.delete(TEST_YEAR_PARAMETER_V1);
    } else address.searchParams.set(TEST_YEAR_PARAMETER_V1, kept);
    history.replaceState(history.state, '', address);
  }
  location.reload();
}

/** The copy there is, or what became of it; undefined when the school did not answer. */
export async function requestTestYearV1(
  operation?: TestYearOperationV1,
): Promise<TestYearAnswerV1['testYear'] | undefined> {
  try {
    const response = await fetch(TEST_YEAR_PATH_V1, {
      cache: 'no-store',
      ...(operation && {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operation }),
      }),
    });
    return response.ok ? ((await response.json()) as TestYearAnswerV1).testYear : undefined;
  } catch {
    return undefined;
  }
}
