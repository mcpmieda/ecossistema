import { createContext, useContext } from 'react';
import type { TestYearV1 } from '../../shared/test-year-v1';
import type { WorkspaceYearV2 } from '../../shared/gradebook-contracts/operational-workspace/operational-workspace-transport-v2';

export interface GradebookYearContextValue {
  readonly year: number | null;
  readonly years: readonly WorkspaceYearV2[];
  /** The school year of test there is to open; null with none. */
  readonly testYear: TestYearV1 | null;
  /** The one whose classes began last; null while none did. */
  readonly currentYear: number | null;
  readonly loading: boolean;
  readonly epoch: number;
  readonly failure: string | null;
  clearAuthorization(): void;
  retryAuthorization(): void;
  selectYear(year: number): void;
  refreshYears(preferredYear?: number): Promise<void>;
}
export const GradebookYearContext = createContext<GradebookYearContextValue | null>(null);
export const useGradebookYear = () => useContext(GradebookYearContext);
