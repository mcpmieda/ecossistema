// Placeholder until conversation 3 hands over the real one.
export const waitFor = (_text: string, { isClear }: { isClear: boolean; pace: number }): number =>
  isClear ? 1000 : 1800;
export const ownPace = () => ({ paused: (_ms: number) => undefined as void, factor: () => 1 });
