/*
 * A page while Claude still writes it (BN-DEC-227): of the JSON that came until now, what is whole. What is half written is
 * not shown, so that nothing on the page changes once it is there.
 */
type ReadV1 = { value: unknown; isWhole: boolean; at: number };
const HALF = Symbol('half');
const BLANK = /\s*/uy;
const PLAIN = /(?:true|false|null|-?\d+(?:\.\d+)?(?:e[+-]?\d+)?)(?=[\s,\]}])/iuy;
const WRITTEN = /"(?:[^"\\]|\\.)*"/suy;
const after = (json: string, at: number) => {
  BLANK.lastIndex = at;
  BLANK.exec(json);
  return BLANK.lastIndex;
};
const half = (at: number): ReadV1 => ({ value: HALF, isWhole: false, at });
function readIn(json: string, from: number): ReadV1 {
  const at = after(json, from);
  const sign = json[at];
  if (sign === '{' || sign === '[') return manyIn(json, at, sign === '{');
  const form = sign === '"' ? WRITTEN : PLAIN;
  form.lastIndex = at;
  const [found] = form.exec(json) ?? [];
  return found === undefined
    ? half(at)
    : { value: JSON.parse(found), isWhole: true, at: at + found.length };
}
/** A list or an object, with what is whole in it and, of the last one, what is whole in that. */
function manyIn(json: string, from: number, isNamed: boolean): ReadV1 {
  const all: [string, unknown][] = [];
  const made = () => (isNamed ? Object.fromEntries(all) : all.map(([, value]) => value));
  const close = isNamed ? '}' : ']';
  let at = after(json, from + 1);
  while (at < json.length) {
    if (json[at] === close) return { value: made(), isWhole: true, at: at + 1 };
    if (json[at] === ',') at = after(json, at + 1);
    let name = String(all.length);
    if (isNamed) {
      const key = readIn(json, at);
      at = after(json, key.at);
      if (!key.isWhole || json[at] !== ':') break;
      name = String(key.value);
      at += 1;
    }
    const one = readIn(json, at);
    if (one.value !== HALF) all.push([name, one.isWhole ? one.value : halfOf(one.value)]);
    if (!one.isWhole) break;
    at = after(json, one.at);
  }
  return { value: made(), isWhole: false, at: json.length };
}
/** What is marked as half written; nobody writes a field with this name. */
export const HALF_V1 = '…';
const halfOf = (value: unknown) =>
  Array.isArray(value) ? value : { ...(value as object), [HALF_V1]: true };

type BoxesV1 = readonly Readonly<Record<string, unknown>>[];
/** With the other parts of it still to come, these would change their place under the finger. */
const WAIT = new Set<unknown>(['steps', 'choose', 'versus']);
/** The boxes that may be shown: the whole ones, and one that only holds others with the ones that it has. */
const ready = (boxes: unknown): BoxesV1 =>
  Array.isArray(boxes)
    ? (boxes as BoxesV1).flatMap((box) => {
        if (!box[HALF_V1]) return [box];
        const has = WAIT.has(box.flow) ? [] : ready(box.has);
        return has.length ? [{ ...box, has }] : [];
      })
    : [];
/** What there is to show of a page, from what was written of it until now; nothing before its first box. */
export function growsV1(json: string): Record<string, unknown> | null {
  const { value } = readIn(json, 0);
  if (typeof value !== 'object' || value === null) return null;
  const page = ready((value as Record<string, unknown>).page);
  return page.length ? { ...value, page } : null;
}
