/** The school year of test (BN-DEC-187): a page that is in it says so in every request. */
export const TEST_YEAR_HEADER_V1 = 'x-ano-teste';
/** In an address: opens the page in it, or the one connection that takes no header. */
export const TEST_YEAR_PARAMETER_V1 = 'teste';
export const TEST_YEAR_PATH_V1 = '/api/platform/test-year';

/** The copy there is. It is ready once every step is done. */
export type TestYearV1 = {
  readonly year: number;
  /** How far behind the school's day is in it. */
  readonly weeks: number;
  readonly done: number;
  readonly steps: number;
};
export type TestYearOperationV1 = 'create' | 'continue' | 'remove';
export type TestYearAnswerV1 = { readonly testYear: TestYearV1 | null };
