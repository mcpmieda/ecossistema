export type Clock = ReturnType<typeof startClock>;

/**
 * The only clock of a screen. It asks for a frame while something moves and nothing else does: it rests out of sight, for
 * whoever asked the device for less movement, and when the machine cannot keep up.
 */
export function startClock(on: {
  isMoving: () => boolean;
  /** True while the last one is still being drawn. */
  isBusy: () => boolean;
  /** How many seconds passed: 0 when somebody only asked to be drawn. */
  passes: (seconds: number) => void;
  tired: (stopped: boolean) => void;
}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0;
  let isHere = false;
  let isHeld = false;
  let before = 0;
  let slow = 0;
  /** The least time between two frames; Infinity: it has stopped. */
  let gap = 0;

  const isGoing = () => on.isMoving() && !calm.matches && gap !== Infinity;
  const wake = () => {
    if (!frame && isHere && !isHeld) frame = requestAnimationFrame(tick);
  };
  /** Three slow ones in a row, and it goes at 15 a second; three more, and it stops. */
  const mind = (passed: number) => {
    slow = passed > (gap ? 200 : 50) ? slow + 1 : 0;
    if (slow < 3) return;
    slow = 0;
    gap = gap ? Infinity : 1000 / 15;
    on.tired(gap === Infinity);
  };
  const tick = (now: number) => {
    frame = 0;
    const passed = now - before;
    const isOn = isGoing();
    if (isOn) wake();
    if (on.isBusy()) {
      wake();
      return;
    }
    if (isOn && passed < gap - 8) return;
    // After a pause there is nothing to make up for.
    const isNext = isOn && before > 0 && passed < 1000;
    before = isOn ? now : 0;
    if (isNext) mind(passed);
    on.passes(isNext ? passed / 1000 : 0);
  };
  const watcher = new IntersectionObserver(([entry]) => {
    isHere = entry!.isIntersecting;
    before = 0;
    wake();
  });
  watcher.observe(document.body);

  return {
    wake,
    /** While somebody else says where the levers go. */
    hold(isIt: boolean) {
      isHeld = isIt;
      before = 0;
      wake();
    },
    stop() {
      isHeld = true;
      cancelAnimationFrame(frame);
      watcher.disconnect();
    },
  };
}
