import type { Place } from './where';

/*
 * The light over the photo of a list: from a student to check to their line of the paper, and from a line to its
 * student, with the mouse, a touch or the field somebody is typing in. It asks for nothing, and nothing of the page is
 * made again: only the light moves.
 */
const { abs, atan2, cos, hypot, sin } = Math;
type Point = Place['from'];
/** A line of the paper, in widths of its photo: where it begins, how it lies, and how long and how tall it is. The one
 * the robot asks about is of nobody yet. */
export type Line = {
  id: string | null;
  page: number;
  x: number;
  y: number;
  turn: number;
  long: number;
  tall: number;
};
/** How much more than what is written, at each end. */
const MORE = 0.012;
/** Of the only line of a photo. */
const TALL = 0.03;

const turnOf = ({ from, to }: Place) => atan2(to.y - from.y, to.x - from.x);
/** How far something is along a line that begins there, and across it. */
function besideOf({ x, y, turn }: Point & { turn: number }, to: Point) {
  const [right, down] = [to.x - x, to.y - y];
  return {
    along: right * cos(turn) + down * sin(turn),
    across: abs(down * cos(turn) - right * sin(turn)),
  };
}
export function linesOf(places: ReadonlyMap<string, Place>, asked: Place | undefined): Line[] {
  const all = [...places, ...(asked ? [[null, asked] as const] : [])];
  return all.map(([id, place]) => {
    const { page, from, to } = place;
    const turn = turnOf(place);
    // As tall as the lines are apart, whatever is written in each.
    const steps = [...places.values()]
      .filter((one) => one.page === page)
      .flatMap((one, index, own) => {
        const before = own[index - 1];
        return before ? besideOf({ ...before.from, turn: turnOf(before) }, one.from).across : [];
      })
      .sort((a, b) => a - b);
    return {
      id,
      page,
      turn,
      x: from.x - MORE * cos(turn),
      y: from.y - MORE * sin(turn),
      long: hypot(to.x - from.x, to.y - from.y) + 2 * MORE,
      tall: steps[Math.floor(steps.length / 2)] ?? TALL,
    };
  });
}
/** The line that is there, if one is. */
export function lineAt(lines: readonly Line[], page: number, at: Point): Line | undefined {
  const near = lines.flatMap((line) => {
    const { along, across } = besideOf(line, at);
    const isThere = along > 0 && along < line.long && across < line.tall * 0.6;
    return line.page === page && isThere ? [{ line, across }] : [];
  });
  return near.sort((a, b) => a.across - b.across)[0]?.line;
}

const studentAt = ({ target }: Event) =>
  (target as Element).closest<HTMLElement>('[data-student]')?.dataset.student;
/** Until the signal, and with nobody pointed at on the line the robot asks about. It gives the way to point at the paper
 * itself, which finds the student in the list. */
export function lightOver(paper: HTMLElement, lines: readonly Line[], signal: AbortSignal) {
  const stage = paper.closest<HTMLElement>('.tr-hero')!;
  const lights = [...paper.querySelectorAll<HTMLElement>('.tp-light')];
  const asked = lines.find(({ id }) => id === null);
  let now: Line | undefined;

  const shine = (line: Line | undefined) => {
    for (const [page, light] of lights.entries()) {
      light.dataset.on = String(line?.page === page);
      if (line?.page !== page) continue;
      const { x, y, long, tall, turn } = line;
      for (const [name, value] of Object.entries({ x, y, long, tall, turn: `${turn}rad` }))
        light.style.setProperty(`--${name}`, String(value));
    }
  };
  /** In a paper seen from near, or a part at a time. Of a line longer than the frame, a part is enough. */
  const bringIn = ({ page }: Line) => {
    const [box, light] = [paper, lights[page]!].map((one) => one.getBoundingClientRect());
    for (const [start, size, scroll] of [
      ['x', 'width', 'scrollLeft'],
      ['y', 'height', 'scrollTop'],
    ] as const) {
      const from = light![start] - box![start];
      const room = box![size] - light![size];
      if (room < 0 ? from > box![size] || from < -light![size] : from < 0 || from > room)
        paper[scroll] += from - room / 2;
    }
  };
  const pointed = () => stage.querySelector('[data-pointed]');
  const point = (line: Line | undefined) => {
    if (line === now) return;
    now = line;
    pointed()?.removeAttribute('data-pointed');
    if (line?.id)
      stage.querySelector(`.tr-side [data-student="${line.id}"]`)?.setAttribute('data-pointed', '');
    shine(line ?? asked);
  };
  /** From the list. */
  const pointAt = (id: string | undefined) => {
    point(id === undefined ? undefined : lines.find((line) => line.id === id));
    const lit = now ?? asked;
    if (lit) bringIn(lit);
  };

  stage.addEventListener(
    'pointerover',
    (event) => {
      const target = event.target as Element;
      if (paper.contains(target)) return;
      const id = studentAt(event);
      if (id !== undefined) pointAt(id);
      // Between two of a list it stays where it was, and so it does with a finger, which goes away as it touches.
      else if (event.pointerType === 'mouse' && !target.closest('.ta-list, .ta-lost'))
        pointAt(undefined);
    },
    { signal },
  );
  stage.addEventListener(
    'pointerleave',
    ({ pointerType }) => {
      if (pointerType === 'mouse') pointAt(undefined);
    },
    { signal },
  );
  stage.addEventListener(
    'focusin',
    (event) => {
      const id = studentAt(event);
      if (id !== undefined) pointAt(id);
    },
    { signal },
  );
  signal.addEventListener('abort', () => pointed()?.removeAttribute('data-pointed'));
  shine(asked);
  if (asked) bringIn(asked);

  return (event: MouseEvent) => {
    const page = lights.findIndex((light) => light.parentElement!.contains(event.target as Node));
    const { left, top, width } = (lights[page]?.parentElement ?? paper).getBoundingClientRect();
    const at = { x: (event.clientX - left) / width, y: (event.clientY - top) / width };
    const line = lineAt(lines, page, at);
    return () => {
      const isOther = line !== now;
      point(line);
      // The mouse alone moves the list, where it goes by itself, and never the page from under it.
      const { scrollHeight, clientHeight } = stage.querySelector('.tr-side > .desk-panel')!;
      if (event.type === 'click' || (isOther && scrollHeight > clientHeight))
        pointed()?.scrollIntoView({ block: 'nearest' });
    };
  };
}
