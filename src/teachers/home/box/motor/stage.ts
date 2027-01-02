import { SCREEN_SIZES_V1, type LeversV1 } from '../../../../../shared/teachers/board-v1';
import type { FromBox, Opening, ToBox } from '../talk';
import { startClock } from './clock';
import { change, partsOf, placeFigures } from './drawing';
import { listen } from './fingers';
import type { Setting } from './hand';
import { holdLevers } from './levers';
import { layOver } from './over';
import { paint, pictureOf } from './picture';
import { runProgram } from './program';
import { LOOKED_AT, unreadTexts, wrongGrabs, wrongTexts } from './watch';
import { fit } from './words';

export type Show = Awaited<ReturnType<typeof openScreen>>;

const loadLetters = (letters: Opening['letters']) =>
  Promise.all(
    Object.entries(letters).map(async ([family, file]) => {
      const face = new FontFace(family, await file.arrayBuffer(), { weight: '100 900' });
      document.fonts.add(await face.load());
    }),
  );
/** Where the levers are looked at: as it opens, at each end of each one and, at last, all at their ends. */
function placesOf({ levers }: Setting, now: LeversV1): LeversV1[] {
  const ends = levers.flatMap(({ id, from, to }) => [
    { ...now, [id]: from },
    { ...now, [id]: (from + to) / 2 },
    { ...now, [id]: to },
  ]);
  return [now, ...ends.slice(0, 30), Object.fromEntries(levers.map(({ id, to }) => [id, to]))];
}
const whereOf = (at: LeversV1) =>
  Object.entries(at)
    .map(([id, value]) => `${id} = ${value}`)
    .join(', ');

/** Opens one drawing in the box. Whoever asked for it is told when it can be used, or why it cannot. */
export async function openScreen(motor: string, asked: Opening, say: (said: FromBox) => void) {
  const { shape, letters } = asked;
  const { svg, program: written } = partsOf(asked.drawn);
  const { missing, forget } = placeFigures(svg, asked.figures);
  const wrong = new Set(missing);
  let { moves } = asked;
  let isOpen = true;

  svg.classList.add('tela-medindo');
  await loadLetters(letters);
  document.body.replaceChildren(svg);

  const broke = (why: string) => {
    if (!isOpen) return;
    close();
    say({ is: 'broken', why: why.slice(0, 600) });
  };
  const program = runProgram(motor, written, broke);
  const setting = await program.setting;
  const held = holdLevers(setting.levers, moves, asked.levers);
  const layLevers = layOver(svg, setting, moves !== 'still');

  /* One draw at a time, each after the other. */
  let isBusy = false;
  let last: Promise<unknown> = Promise.resolve();
  const drawAt = (at: LeversV1) => {
    isBusy = true;
    last = last.then(async () => {
      const drawn = await program.draw({ ...at });
      if (!isOpen) return;
      try {
        for (const one of [...change(svg, shape, drawn.changes), ...drawn.wrong]) wrong.add(one);
        layLevers(at);
      } catch (error) {
        broke((error as Error).message);
      }
      isBusy = false;
    });
    return last;
  };

  let isNew = false;
  const clock = startClock({
    isMoving: () => moves === 'moving' && setting.levers.some(({ goes }) => goes),
    isBusy: () => isBusy,
    tired: (stopped) => say({ is: 'tired', stopped }),
    passes(seconds) {
      if (seconds) isNew = held.goOn(seconds, fingers.held()) || isNew;
      if (!isNew) return;
      isNew = false;
      void drawAt(held.at);
      say({ is: 'levers', levers: { ...held.at } });
    },
  });
  const put = (next: LeversV1) => {
    isNew = held.put(next) || isNew;
    clock.wake();
  };
  const fingers = listen(svg, setting, { held, canPull: () => moves !== 'still', put });

  for (const text of svg.querySelectorAll('text')) fit(svg, text, shape);
  await drawAt(held.at);
  svg.classList.remove('tela-medindo');
  if (isOpen) say({ is: 'ready', levers: setting.levers.map(({ goes: _, every: __, ...one }) => one) });

  /** Holds everything still, as it has to be seen. */
  async function still<Answer>(work: () => Promise<Answer>): Promise<Answer> {
    clock.hold(true);
    svg.classList.add('tela-medindo');
    await last;
    try {
      return await work();
    } finally {
      svg.classList.remove('tela-medindo');
      clock.hold(false);
    }
  }
  const paints = (width: number) => paint(svg, shape, width, { figures: asked.figures, letters });
  async function unread(): Promise<string[]> {
    const withWords = await paints(LOOKED_AT);
    svg.classList.add('tela-sem-letra');
    const without = await paints(LOOKED_AT);
    svg.classList.remove('tela-sem-letra');
    return unreadTexts(svg, withWords, without, shape);
  }
  function close() {
    isOpen = false;
    program.stop();
    clock.stop();
    forget();
  }
  return {
    close,
    set(next: Extract<ToBox, { do: 'set' }>) {
      moves = next.moves ?? moves;
      put(next.levers ?? {});
    },
    /** The teacher's own eyes, before the teacher: what is out of the screen, one over the other, too small or unread. */
    check: () =>
      still(async () => {
        const places = placesOf(setting, held.at);
        const found = new Set([...wrongGrabs(svg, setting.grabs.map(({ on }) => on))]);
        for (const [index, place] of places.entries()) {
          await drawAt(place);
          const seen = wrongTexts(svg, shape);
          if (index === 0 || index === places.length - 1) seen.push(...(await unread()));
          for (const one of seen)
            if (![...found].some((known) => known.startsWith(one)))
              found.add(index ? `${one}, com ${whereOf(place)}` : one);
        }
        await drawAt(held.at);
        return [...wrong, ...found].slice(0, 40).map((one) => one.slice(0, 600));
      }),
    picture: ({ as, width, limit }: Extract<ToBox, { do: 'picture' }>) =>
      still(async () => {
        const canvas = await paints(Math.min(width, 2 * SCREEN_SIZES_V1[shape].width));
        const file = await pictureOf(canvas, as, limit);
        canvas.width = 0;
        return file;
      }),
  };
}
