import type { LeversV1 } from '../../../../../shared/teachers/board-v1';
import type { Grab, Setting } from './hand';
import type { Held, LeverV1 } from './levers';

type Pull = { grab: Grab; lever: LeverV1; value: number; x: number; y: number };

const angle = (x: number, y: number, [aroundX, aroundY]: readonly [number, number]) =>
  (Math.atan2(y - aroundY, x - aroundX) * 180) / Math.PI;
/** How much the lever changes as the finger goes from where it was to here. */
function pulledBy({ grab, lever, x: fromX, y: fromY }: Pull, x: number, y: number): number {
  if (grab.by === 'turn') {
    const turned = angle(x, y, grab.around) - angle(fromX, fromY, grab.around);
    return (((turned + 540) % 360) - 180) * (grab.turn / 360);
  }
  if (grab.by === 'tap') return 0;
  const [farX, farY] = grab.along;
  const part = ((x - fromX) * farX + (y - fromY) * farY) / (farX ** 2 + farY ** 2);
  return part * (lever.to - lever.from);
}
const KEYS: Readonly<Record<string, number>> = {
  ArrowRight: 1,
  ArrowUp: 1,
  ArrowLeft: -1,
  ArrowDown: -1,
};

/** The finger, the mouse and the keys over a screen: each one only says where a lever goes. */
export function listen(
  svg: SVGSVGElement,
  { levers, grabs, steps }: Setting,
  on: { held: Held; canPull: () => boolean; put: (next: LeversV1) => void },
) {
  const { at } = on.held;
  let pulls: readonly Pull[] = [];
  /** The end of a pull is a click too. */
  let wasPulled = false;
  const grabsAt = ({ target }: Event): readonly Grab[] => {
    const first = grabs.find((grab) => (target as Element).closest(grab.on));
    return grabs.filter((grab) => grab.on === first?.on);
  };
  const leverOf = (grab: Grab) => levers.find(({ id }) => id === grab.lever)!;
  const placeOf = ({ clientX, clientY }: MouseEvent) =>
    new DOMPoint(clientX, clientY).matrixTransform(svg.getScreenCTM()!.inverse());
  const tap = ({ lever, value }: Extract<Grab, { by: 'tap' }>) =>
    on.put({ [lever]: at[lever] === value ? 0 : value });

  const touch = (event: MouseEvent) => {
    if (wasPulled) return;
    const [first] = grabsAt(event);
    if (first?.by === 'tap') tap(first);
    else if (!first && steps && on.canPull()) on.put({ [steps]: at[steps]! + 1 });
  };
  const take = (event: PointerEvent) => {
    wasPulled = false;
    if (!on.canPull()) return;
    const { x, y } = placeOf(event);
    pulls = grabsAt(event)
      .filter(({ by }) => by !== 'tap')
      .map((grab) => ({ grab, lever: leverOf(grab), value: at[grab.lever]!, x, y }));
    wasPulled = pulls.length > 0;
    if (wasPulled) svg.setPointerCapture(event.pointerId);
  };
  const pull = (event: PointerEvent) => {
    if (!pulls.length) return;
    const { x, y } = placeOf(event);
    pulls = pulls.map((one) => {
      const { from, to } = one.lever;
      // Beyond the end it waits there, and comes back as soon as the finger does.
      const value = Math.min(
        Math.max(one.value + pulledBy(one, x, y), Math.min(from, to)),
        Math.max(from, to),
      );
      return { ...one, value, x, y };
    });
    on.put(Object.fromEntries(pulls.map(({ lever, value }) => [lever.id, value])));
  };
  const letGo = () => {
    pulls = [];
  };
  const press = (event: KeyboardEvent) => {
    const [first] = grabsAt(event);
    if (!first) return;
    if (first.by === 'tap') {
      if (event.key === 'Enter' || event.key === ' ') tap(first);
      return;
    }
    const way = KEYS[event.key];
    if (!way || !on.canPull()) return;
    event.preventDefault();
    const { id, step, from, to } = leverOf(first);
    on.put({ [id]: at[id]! + way * (step || Math.abs(to - from) / 50) });
  };
  svg.addEventListener('click', touch);
  svg.addEventListener('pointerdown', take);
  svg.addEventListener('pointermove', pull);
  svg.addEventListener('pointerup', letGo);
  svg.addEventListener('pointercancel', letGo);
  svg.addEventListener('keydown', press);
  // A click never takes the keyboard from the portal, where the teacher goes to the next screen.
  svg.addEventListener('mousedown', (event) => event.preventDefault());

  return { held: (): ReadonlySet<string> => new Set(pulls.map(({ lever }) => lever.id)) };
}
