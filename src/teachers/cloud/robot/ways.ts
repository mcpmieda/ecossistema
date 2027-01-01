/* A way to say something, put together out of its pieces, for each of them to be read by itself. */
/** One of several. */
export const any = (...ways: readonly string[]) => `(?:${ways.join('|')})`;
/** With nothing else around it. */
export const whole = (...ways: readonly string[]) => new RegExp(`^${any(...ways)}$`, 'u');
/** Anywhere in what was said. */
export const within = (...ways: readonly string[]) => new RegExp(any(...ways), 'u');
/** As whole words of it. */
export const asWords = (...ways: readonly string[]) =>
  new RegExp(String.raw`\b${any(...ways)}\b`, 'u');
/** Without some signs at its end. */
export function withoutEnd(text: string, signs: string): string {
  let end = text.length;
  while (end > 0 && signs.includes(text.charAt(end - 1))) end -= 1;
  return text.slice(0, end);
}
