/*
 * A text file as it was written: one of Windows, of before UTF-8, or one with the mark that Excel looks for, is saved
 * again in the same way. Read as another, each of its accents would be lost.
 */
const MARK = '\uFEFF';
const LATIN = 'windows-1252';
/** Each letter of a text of Windows, and its byte. */
const bytesOfLatin = () =>
  new Map(
    [...new TextDecoder(LATIN).decode(Uint8Array.from({ length: 256 }, (_, byte) => byte))].map(
      (letter, byte) => [letter, byte] as const,
    ),
  );
export type PlainText = {
  readonly text: string;
  /** The same file with another text in it. */
  readonly written: (text: string) => Blob;
};
/** Null for one that is in none of these ways. */
export function plainTextOf(file: ArrayBuffer): PlainText | null {
  const bytes = new Uint8Array(file);
  // With two bytes for each letter.
  if ((bytes[0] === 0xff && bytes[1] === 0xfe) || (bytes[0] === 0xfe && bytes[1] === 0xff))
    return null;
  try {
    const whole = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes);
    const mark = whole.startsWith(MARK) ? MARK : '';
    return { text: whole.slice(mark.length), written: (text) => new Blob([mark + text]) };
  } catch {
    return {
      text: new TextDecoder(LATIN).decode(bytes),
      written: (text) => {
        const known = bytesOfLatin();
        const made = [...text].map((letter) => known.get(letter));
        // With a letter that Windows did not have, all of it is of now, with the mark that says so.
        return made.includes(undefined)
          ? new Blob([MARK + text])
          : new Blob([Uint8Array.from(made as number[])]);
      },
    };
  }
}
export const linesOfText = (text: string) =>
  text.split(/\r?\n/u).map((line, index) => [String(index + 1), line] as const);
