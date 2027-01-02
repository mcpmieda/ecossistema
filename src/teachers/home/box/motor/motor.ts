import type { ToBox } from '../talk';
import { startHand } from './hand';
import { openScreen, type Show } from './stage';

/*
 * The only script of /tela (`build/box-page-v1.ts` writes it inside the page). The page runs it to show a screen, and
 * runs it again in a Worker, with what Claude wrote after it: only there is that ever run.
 */
function startStage(motor: string): void {
  const { port1: port, port2: theirs } = new MessageChannel();
  let show: Promise<Show | null> = Promise.resolve(null);
  const open = (asked: Extract<ToBox, { do: 'open' }>) => {
    const before = show;
    show = before
      .then((one) => one?.close())
      .then(() => openScreen(motor, asked, (said) => port.postMessage(said)))
      .catch((error: Error) => {
        port.postMessage({ is: 'broken', why: error.message.slice(0, 600) });
        return null;
      });
  };
  port.onmessage = async ({ data, ports: [answer] }: MessageEvent<ToBox>) => {
    if (data.do === 'open') {
      open(data);
      return;
    }
    const one = await show;
    if (data.do === 'set') one?.set(data);
    else answer?.postMessage(one ? await (data.do === 'check' ? one.check() : one.picture(data)) : null);
  };
  // The box has no origin of its own, but knows the one it was read from: nobody else hears it.
  window.parent.postMessage('tela', new URL(location.href).origin, [theirs]);
}

if (typeof document === 'undefined') startHand();
else startStage(document.currentScript!.textContent);
