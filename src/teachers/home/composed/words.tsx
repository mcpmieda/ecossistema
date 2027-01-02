import type { Said } from './truth';
import { useStage } from './stage';

/** What is between two asterisks is strong, as Claude writes it. */
function Piece({ said, isStrong }: Readonly<{ said: Said; isStrong: boolean }>) {
  const { onOpen } = useStage();
  const { text, is, who } = said;
  if (who)
    return (
      <button type="button" className="cp-name" onClick={() => onOpen(who)}>
        {text}
      </button>
    );
  return isStrong || is !== 'words' ? <b data-is={is}>{text}</b> : text;
}
/** A sentence of the page, with its names and its numbers. */
export function Words({ said }: Readonly<{ said: readonly Said[] }>) {
  let isStrong = false;
  return said.flatMap((one, at) =>
    one.text.split('**').map((text, part) => {
      if (part) isStrong = !isStrong;
      // Nothing of it moves: where each one is, is which one it is.
      return text ? (
        <Piece key={`${at} ${part}`} said={{ ...one, text }} isStrong={isStrong} />
      ) : null;
    }),
  );
}
