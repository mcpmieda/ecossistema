import type { LeversV1, ScreenMovesV1 } from '../../../../shared/teachers/board-v1';
import { doneOpening, startedOpening, tookPageDown } from './opened';
import { FROM_BOX, PICTURE, WRONG, type FromBox, type Opening, type ToBox } from './talk';

/** A box that says nothing for this long will not say anything. */
const SILENCE = 3000;
/** Until its page comes, with a slow internet. */
const ARRIVES = 12_000;
/** Many places of the levers, or a sharp picture, in a slow phone. */
const WORKS = 20_000;

/** The portal's side of the conversation with one box. Its frame has no origin, and is known by being itself. */
export function talkToBox(
  frame: HTMLIFrameElement,
  hear: (said: FromBox) => void,
  /** It hangs, and has to be taken from the page. */
  silent: () => void,
) {
  let port: MessagePort | null = null;
  let opening: Opening | null = null;
  let late = window.setTimeout(silent, ARRIVES);

  const say = (message: ToBox, answer: Transferable[] = []) => port?.postMessage(message, answer);
  const settle = () => {
    clearTimeout(late);
    if (opening) doneOpening(opening.drawn);
  };
  const begin = () => {
    if (!port || !opening) return;
    clearTimeout(late);
    late = window.setTimeout(() => {
      settle();
      silent();
    }, SILENCE);
    startedOpening(opening.drawn);
    say({ do: 'open', ...opening });
  };
  const listens = ({ data }: MessageEvent) => {
    const { success, data: said } = FROM_BOX.safeParse(data);
    if (!success) return;
    if (said.is === 'ready' || said.is === 'broken') settle();
    hear(said);
  };
  const meets = ({ source, origin, ports: [theirs] }: MessageEvent) => {
    if (source !== frame.contentWindow || origin !== 'null' || !theirs) return;
    port = theirs;
    port.onmessage = listens;
    begin();
  };
  window.addEventListener('message', meets);
  window.addEventListener('pagehide', settle);

  /** Asked for by a port of its own, so that each answer is of its question; null when there was none, or a wrong one. */
  const ask = (message: ToBox) =>
    new Promise<unknown>((done) => {
      const { port1: mine, port2: theirs } = new MessageChannel();
      const give = (answer: unknown) => {
        clearTimeout(tooLate);
        mine.close();
        done(answer);
      };
      const tooLate = window.setTimeout(() => give(null), WORKS);
      mine.onmessage = ({ data }) => give(data);
      say(message, [theirs]);
    });

  return {
    open(next: Opening) {
      settle();
      opening = next;
      if (!tookPageDown(next.drawn)) {
        begin();
        return;
      }
      // It opens again only when the teacher asks once more.
      opening = null;
      doneOpening(next.drawn);
      hear({ is: 'broken', why: 'Esta tela travou o navegador da última vez' });
    },
    set: (next: { moves?: ScreenMovesV1; levers?: LeversV1 }) => say({ do: 'set', ...next }),
    /** What is wrong with it, in words that say what to change; null when it did not answer. */
    check: async () => WRONG.safeParse(await ask({ do: 'check' })).data ?? null,
    /** As it is now: a light one for a list (`limit`, in bytes), or a sharp one for a document. */
    picture: async (as: 'small' | 'sharp', width: number, limit = Infinity) =>
      PICTURE.safeParse(await ask({ do: 'picture', as, width, limit })).data ?? null,
    close() {
      settle();
      window.removeEventListener('message', meets);
      window.removeEventListener('pagehide', settle);
      port?.close();
    },
  };
}
export type Box = ReturnType<typeof talkToBox>;
