import type { Said } from './truth';

/** A sentence of the page, with its names and its numbers. What is between two asterisks is strong, as Claude writes it. */
export function Words({ said }: Readonly<{ said: readonly Said[] }>) {
  let isStrong = false;
  return said.flatMap((one, at) =>
    one.text.split('**').map((text, part) => {
      if (part) isStrong = !isStrong;
      // Nothing of it moves: where each one is, is which one it is.
      const key = `${at} ${part}`;
      return isStrong || one.is !== 'words' ? (
        <b key={key} data-is={one.is}>
          {text}
        </b>
      ) : (
        text
      );
    }),
  );
}
