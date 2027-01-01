// Placeholder until conversation 3 hands over the real one.
export type Meant = 'ask' | 'room' | 'murmur' | 'hold' | 'end' | 'noise';
export function meantBy(
  _text: string,
  _now: { isAsked: boolean; isWaiting: boolean; sinceLast: number },
): Meant {
  return 'ask';
}
