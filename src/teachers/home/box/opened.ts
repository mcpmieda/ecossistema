import { deviceStore, keepIn } from '../device';

/*
 * Which screens are being opened right now, and since when. One that is still here long after is the one that took the
 * page down with it, and does not open by itself.
 */
const OPENING = 'portal-do-professor-abrindo-tela';
/** The projector opens the same screen in the same seconds: that is not a page that fell. */
const TAKES = 5000;
const sumOf = (drawn: string) =>
  [...drawn].reduce((sum, letter) => Math.imul(sum ^ letter.codePointAt(0)!, 16777619), 1);
const kept = (): Record<string, number> => {
  try {
    return JSON.parse(deviceStore()?.getItem(OPENING) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
};
const keep = (all: Record<string, number>) => keepIn(deviceStore(), OPENING, JSON.stringify(all));

export const startedOpening = (drawn: string): void =>
  keep({ ...kept(), [sumOf(drawn)]: Date.now() });
/** It opened, or was put away in time. */
export function doneOpening(drawn: string): void {
  const { [sumOf(drawn)]: since, ...others } = kept();
  if (since) keep(others);
}
export const tookPageDown = (drawn: string): boolean =>
  Date.now() - (kept()[sumOf(drawn)] ?? Infinity) > TAKES;
