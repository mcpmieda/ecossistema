/* A way to say something, put together out of its pieces, for each of them to be read by itself. */
/** One of several. */
export const any = (...ways: readonly string[]) => `(?:${ways.join('|')})`;
/** Anywhere in what was said. */
export const within = (...ways: readonly string[]) => new RegExp(any(...ways), 'u');
/** Without some signs at its end. */
export function withoutEnd(text: string, signs: string): string {
  let end = text.length;
  while (end > 0 && signs.includes(text.charAt(end - 1))) end -= 1;
  return text.slice(0, end);
}
