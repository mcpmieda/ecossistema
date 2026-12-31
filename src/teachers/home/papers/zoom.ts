/*
 * How near a paper is seen: as two fingers leave it, down to a whole photo in its frame, or as a touch does at once.
 * What is under them stays there.
 */
const NEAR = 2.2;
const NEAREST = 6;
type Point = Readonly<{ x: number; y: number }>;
/** A point of the paper, in shares of the photo it is in. */
type Grip = { page: Element; across: number; down: number };

/** Until the signal. It gives what a touch does. */
export function zoomOver(paper: HTMLElement, signal: AbortSignal) {
  const zoom = () => Number(paper.style.getPropertyValue('--nearer') || 1);
  const gripAt = ({ x, y }: Point): Grip => {
    const pages = [...paper.querySelectorAll('.tp-page')];
    const page = pages.find((one) => one.getBoundingClientRect().bottom > y) ?? pages.at(-1)!;
    const { left, top, width, height } = page.getBoundingClientRect();
    return { page, across: (x - left) / width, down: (y - top) / height };
  };
  const see = (near: number, { page, across, down }: Grip, { x, y }: Point) => {
    paper.style.setProperty('--nearer', String(near));
    paper.dataset.near = String(near > 1);
    const { left, top, width, height } = page.getBoundingClientRect();
    paper.scrollLeft += left + width * across - x;
    paper.scrollTop += top + height * down - y;
  };

  let from: { zoom: number; apart: number; grip: Grip; least: number } | undefined;
  const pinch = (event: TouchEvent) => {
    const [one, other] = event.touches;
    if (!one || !other) {
      from = undefined;
      return;
    }
    // Not the browser's own, which takes the bars and the list along.
    event.preventDefault();
    const at = { x: (one.clientX + other.clientX) / 2, y: (one.clientY + other.clientY) / 2 };
    const apart = Math.hypot(one.clientX - other.clientX, one.clientY - other.clientY);
    if (!from) {
      const grip = gripAt(at);
      const whole = grip.page.getBoundingClientRect().height / zoom();
      from = { zoom: zoom(), apart, grip, least: Math.min(1, paper.clientHeight / whole) };
    }
    const near = (from.zoom * apart) / from.apart;
    see(Math.min(NEAREST, Math.max(from.least, near)), from.grip, at);
  };
  for (const name of ['touchstart', 'touchmove', 'touchend', 'touchcancel'] as const)
    paper.addEventListener(name, pinch, { signal, passive: false });

  return ({ clientX, clientY }: MouseEvent) => {
    const { left, top, width, height } = paper.getBoundingClientRect();
    const middle = { x: left + width / 2, y: top + height / 2 };
    see(zoom() > 1 ? 1 : NEAR, gripAt({ x: clientX, y: clientY }), middle);
  };
}
