import type { ReactNode } from 'react';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../../../src/platform/gradebook-year-context';

/** The school year chosen at the top of the Centro, around a screen under test. */
export function SchoolYearV1({
  year = 2026,
  currentYear = year,
  children,
}: Readonly<{ year?: number; currentYear?: number; children: ReactNode }>) {
  const value = { year, years: [], currentYear, loading: false, epoch: 1, failure: null };
  return (
    <GradebookYearContext.Provider value={value as unknown as GradebookYearContextValue}>
      {children}
    </GradebookYearContext.Provider>
  );
}
