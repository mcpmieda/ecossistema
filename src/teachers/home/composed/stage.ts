import { createContext, use } from 'react';
import type { Light } from '../../school-picture';
import type { SchoolClass } from '../../school';
import type { Row, Series, SetOf, Who } from './series';
import { isRow, type Said, type Truth } from './truth';

/** What every box of a page has at hand. */
export type Stage = {
  data: ReadonlyMap<string, Series>;
  says: Truth['says'];
  light: Light;
  /** Opens somebody, or a class, where the portal has them. */
  onOpen: (at: Who | { group: SchoolClass; student?: undefined }) => void;
  /** What the teacher chose in each question of the page, and whether it went already. */
  answers: ReadonlyMap<string, readonly string[]>;
  isSent: boolean;
  onChoose: (question: string, way: string, many: boolean) => void;
  /** Another number of it than the rows say: "a.n", "a.mean", "a.1.v". */
  counts: (name: string) => Said | null;
};
export const StageContext = createContext<Stage | null>(null);
export const useStage = () => use(StageContext)!;

export type Drawn = { series: Series; set: SetOf };
/** The sets that are drawn, each with what it is of. "a.1" and "a" are of the same. */
export const setsOf = (of: readonly string[], { data }: Pick<Stage, 'data'>): Drawn[] =>
  of.flatMap((name) => {
    const series = data.get(name.split('.')[0]!);
    return series ? series.sets.map((set) => ({ series, set })) : [];
  });
export const isLit = (lit: readonly string[], row: Row, place: number) =>
  lit.some((at) => isRow(row, at, place));
