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
/** As tall as the lines are apart, whatever is written in each. */
function tallIn(places: readonly Place[]): number {
  const steps = places.slice(1).map((place, index) => {
    const before = places[index]!;
    return besideOf({ ...before.from, turn: turnOf(before) }, place.from).across;
  });
  steps.sort((a, b) => a - b);
  return steps[Math.floor(steps.length / 2)] ?? TALL;
}
export function linesOf(places: ReadonlyMap<string, Place>, asked: Place | undefined): Line[] {
  const all = [...places, ...(asked ? [[null, asked] as const] : [])];
  return [...new Set(all.map(([, { page }]) => page))].flatMap((page) => {
    const here = all.filter(([, place]) => place.page === page);
    const tall = tallIn(here.map(([, place]) => place));
    return here.map(([id, place]) => {
      const { from, to } = place;
      const turn = turnOf(place);
      return {
        id,
        page,
        turn,
        tall,
        x: from.x - MORE * cos(turn),
        y: from.y - MORE * sin(turn),
        long: hypot(to.x - from.x, to.y - from.y) + 2 * MORE,
      };
    });
  });
}
/** The line that is there, if one is. */
export function lineAt(lines: readonly Line[], page: number, at: Point): Line | undefined {
  let [found, least]: [Line | undefined, number] = [undefined, Infinity];
  for (const line of lines) {
    const { along, across } = besideOf(line, at);
    const isThere = along > 0 && along < line.long && across < line.tall * 0.6;
    if (line.page === page && isThere && across < least) [found, least] = [line, across];
  }
  return found;
}

const studentAt = ({ target }: Event) =>
  (target as Element).closest<HTMLElement>('[data-student]')?.dataset.student;
/** Until the signal, and with nobody pointed at on the line the robot asks about. Of a mouse or a touch on the paper it
 * gives the line, to be lit when the paper has gone where that takes it, and its student found in the list. */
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
      const isIn = room < 0 ? from < box![size] && from > -light![size] : from >= 0 && from <= room;
      if (!isIn) paper[scroll] += from - room / 2;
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
    const before = now;
    point(lines.find((line) => line.id === id));
    const lit = now ?? asked;
    // Pointed at once more, it comes back from where the paper was taken to.
    if (lit && (id !== undefined || now !== before)) bringIn(lit);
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
      if (line === now && event.type !== 'click') return;
      point(line);
      const student = pointed();
      const list = student?.closest('.desk-panel');
      // The mouse alone moves the list, where it goes by itself, and never the page from under it.
      if (list && (event.type === 'click' || list.scrollHeight > list.clientHeight))
        student!.scrollIntoView({ block: 'nearest' });
    };
  };
}
