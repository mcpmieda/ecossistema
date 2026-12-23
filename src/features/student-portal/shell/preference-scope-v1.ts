import { createContext, useContext } from 'react';
import { FIRST_PORTAL_YEAR_V1 } from '../../../../shared/student-portal-contracts/core-v1';

/** Presentation preferences only. The public demo has its own origin and key prefix. */
export const PortalPreferenceScopeV1 = createContext('');
export function usePortalPreferenceKeyV1(key: string): string {
  return useContext(PortalPreferenceScopeV1) + key;
}
/** Each school year remembers its own. 2026 has no prefix: it was the only one when its keys began. */
export const yearPreferenceV1 = (year: number) => (year === FIRST_PORTAL_YEAR_V1 ? '' : `${year}:`);
