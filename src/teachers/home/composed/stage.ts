import { createContext, use } from 'react';
import type { BoxV1 } from '../../../../shared/teachers/shown-v1';
import type { Light } from '../../school-picture';
import type { SchoolClass } from '../../school';
import type { Row, Series, SetOf, Who } from './series';
import { isRow, type Said, type Truth } from './truth';

/** What every box of a page has at hand. */
export type Stage = {
  data: ReadonlyMap<string, Series>;
  says: Truth['says'];
  light: Light;
  /** Claude is still writing it. */
  isGrowing: boolean;
  /** Opens somebody, or a class, where the portal has them. */
  onOpen: (at: Who | { group: SchoolClass; student?: undefined }) => void;
  /** What the teacher chose in each box that asks, by its id. */
  answers: ReadonlyMap<string, readonly string[]>;
  /** The questions that went already, and what was touched with nothing asked: what comes after them is asked anew. */
  sent: ReadonlySet<string>;
  onChoose: (box: BoxV1, way: string) => void;
  /** Another number of it than the rows say: "a.n", "a.mean", "a.1.v". */
  counts: (name: string) => Said | null;
};
export const StageContext = createContext<Stage | null>(null);
export const useStage = () => use(StageContext)!;

export type Drawn = { series: Series; set: SetOf };
/** The sets that are drawn, each with what it is of: of "a.1", only the first of its rows. */
export const setsOf = (of: readonly string[], { data }: Pick<Stage, 'data'>): Drawn[] =>
  of.flatMap((name) => {
    const [letter = '', place] = name.split('.');
    const series = data.get(letter);
    const only = Number(place);
    return (series?.sets ?? []).map((set) => ({
      series: series!,
      set: only ? { ...set, rows: set.rows.slice(only - 1, only) } : set,
    }));
  });
export const isLit = (lit: readonly string[], row: Row, place: number) =>
  lit.some((at) => isRow(row, at, place));
