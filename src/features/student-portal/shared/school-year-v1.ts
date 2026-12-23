/** The school year to name when asking the server for `year`: none for the one it opens by itself, the
 * first of `years` (absent for who has a single one). */
export const askedYearV1 = (years: readonly number[] | undefined, year: number) =>
  years && years[0] !== year ? year : undefined;

/** That year in the address of a read. */
export const yearQueryV1 = (year?: number) => (year === undefined ? '' : `?year=${year}`);
