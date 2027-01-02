/*
 * A page while Claude still writes it (BN-DEC-228): of the JSON that came until now, what is whole. What is half written is
 * not shown, so that nothing on the page changes once it is there.
 */
/** A line of an answer that comes little by little: what was written of a page since the one before it, in JSON, and, in the
 * last one, the whole answer. */
export type GrowingV1<Answer> = { grows?: string; answer?: Answer };

/** A list or an object that was not closed yet; nobody writes a field with this name. */
const HALF = '…';
type HeldV1 = Record<string, unknown> | unknown[];
type OpenV1 = {
  held: HeldV1;
  /** The field whose value is next. */
  name: string | null;
};
/** Some words, also the ones that were not closed yet, a sign, or a number. */
const WRITTEN = /"(?:[^"\\]|\\.)*"?|[[\]{}:,]|[^\s"[\]{}:,]+/gsu;
const SIGNS = new Set(['{', '[', '}', ']', ':', ',']);

/** Puts a value where it goes: after the ones of a list, or as what a field has. A word with no field is its name. */
function put(open: OpenV1, value: unknown): void {
  const { held, name } = open;
  if (Array.isArray(held)) held.push(value);
  else if (name === null) open.name = String(value);
  else {
    held[name] = value;
    open.name = null;
  }
}
/** Whether a word is all there: the last of them may still go on, as a number does. */
function wordOf(word: string, isLast: boolean): { value: unknown } | null {
  if (isLast && !word.startsWith('"')) return null;
  try {
    return { value: JSON.parse(word) };
  } catch {
    return null;
  }
}
/** What was written, with what is still open marked as half of it. */
function readSoFar(json: string): unknown {
  const first: unknown[] = [];
  const open: OpenV1[] = [{ held: first, name: null }];
  const words = json.match(WRITTEN) ?? [];
  for (const [at, word] of words.entries()) {
    const last = open.at(-1)!;
    if (word === '{' || word === '[') {
      const held: HeldV1 = word === '{' ? { [HALF]: true } : [];
      put(last, held);
      open.push({ held, name: null });
    } else if (word === '}' || word === ']') {
      if (!Array.isArray(last.held)) delete last.held[HALF];
      open.pop();
    } else if (!SIGNS.has(word)) {
      const found = wordOf(word, at === words.length - 1);
      if (!found) break;
      put(last, found.value);
    }
  }
  return first[0];
}

type BoxesV1 = readonly Readonly<Record<string, unknown>>[];
/** With the other parts of it still to come, these would change their place under the finger. */
const WAIT = new Set<unknown>(['steps', 'choose', 'versus']);
/** The boxes that may be shown: the whole ones, and one that only holds others with the ones that it has. */
const ready = (boxes: unknown): BoxesV1 =>
  Array.isArray(boxes)
    ? (boxes as BoxesV1).flatMap((box) => {
        if (!box[HALF]) return [box];
        const has = WAIT.has(box.flow) ? [] : ready(box.has);
        return has.length ? [{ ...box, has }] : [];
      })
    : [];
/** What there is to show of a page, from what was written of it until now; nothing before its first box. */
export function growsV1(json: string): Record<string, unknown> | null {
  const value = readSoFar(json);
  if (typeof value !== 'object' || value === null) return null;
  const page = ready((value as Record<string, unknown>).page);
  return page.length ? { ...value, page } : null;
}
