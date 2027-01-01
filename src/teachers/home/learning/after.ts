import { useEffect, useRef } from 'react';
import { AFTER_SECONDS_V1, type AfterV1 } from '../../../../shared/teachers/moment-v1';
import { tellAfter } from '../../server';

/*
 * What the teacher does by hand right after an answer (BN-DEC-210): undoes it, closes it or goes somewhere else, perhaps
 * to do there what the robot did not. It is told once, when the next request begins, the time is over or the page is left,
 * and only of a request that the school kept.
 */
type Watch = {
  kept: Promise<string | null>;
  from: number;
  after: AfterV1 | null;
  stop: () => void;
};
/** A page opens this soon after the touch that asked for it, in ms. */
const OPENS_MS = 1500;
const nameOf = (button: Element | null) =>
  (button?.getAttribute('aria-label') ?? button?.textContent ?? '').trim();

/** What is in sight: the page, the class and who is open. */
type Where = { page: string; class: string | null; student: string | null };
export function useAfter({ page, class: label, student }: Where) {
  const now = useRef<Watch | null>(null);
  /** By what number the same request was kept before, when it went on after it was done. */
  const same = useRef<Promise<string | null> | null>(null);
  /** When something out of the robot was last touched. */
  const touched = useRef(-Infinity);
  const note = (did: AfterV1['did'], to: AfterV1['to'] = null) => {
    const { current: watch } = now;
    // What was undone was wrong, whatever comes after it.
    if (!watch || watch.after?.did === 'undid') return;
    const seconds = Math.round((performance.now() - watch.from) / 1000);
    watch.after = { did, to, in: Math.min(seconds, AFTER_SECONDS_V1) };
  };
  /** Nothing more is of the request before, but what was said just now. */
  const end = (did?: AfterV1['did']) => {
    if (did) note(did);
    const { current: watch } = now;
    [now.current, same.current] = [null, null];
    if (!watch) return;
    watch.stop();
    const { after, kept } = watch;
    if (after) void kept.then((id) => id && tellAfter(id, after));
  };
  const before = useRef({ page, label });
  useEffect(() => {
    const isHere = before.current.page === page && before.current.label === label;
    before.current = { page, label };
    // Who closes a student goes nowhere.
    if (performance.now() - touched.current > OPENS_MS || (isHere && !student)) return;
    note('went', { page, class: label, student: student !== null });
  }, [page, label, student]);
  useEffect(() => () => end(), []);
  /** What comes is the same request, whole: what was told of it is no more. */
  const goesOn = () => {
    const { current: watch } = now;
    now.current = null;
    watch?.stop();
  };
  /** `tell` tells the school of the request, in the place of what it was `before`, and is asked to hurry when the next one
   * begins. */
  const begin = (
    tell: (signal: AbortSignal, before: typeof same.current) => Promise<string | null>,
  ) => {
    goesOn();
    const control = new AbortController();
    touched.current = -Infinity;
    const touch = ({ target }: Event) => {
      const at = target as Element;
      const name = nameOf(at.closest('button'));
      const isOfRobot = at.closest('.ta') !== null;
      if (name.startsWith('Desfazer')) note('undid');
      else if (isOfRobot && name === 'Fechar') note('closed');
      else if (!isOfRobot) touched.current = performance.now();
    };
    const left = () => document.hidden && end();
    // A button may be gone before its click: what it does, it does as the finger leaves it.
    const ways = ['pointerup', 'click'] as const;
    for (const way of ways) document.addEventListener(way, touch, true);
    document.addEventListener('visibilitychange', left);
    const timer = setTimeout(end, AFTER_SECONDS_V1 * 1000);
    const stop = () => {
      control.abort();
      for (const way of ways) document.removeEventListener(way, touch, true);
      document.removeEventListener('visibilitychange', left);
      clearTimeout(timer);
    };
    same.current = tell(control.signal, same.current);
    now.current = { kept: same.current, from: performance.now(), after: null, stop };
  };
  return { begin, end, goesOn };
}
