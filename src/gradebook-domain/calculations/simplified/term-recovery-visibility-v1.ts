import type { SimplifiedTermOutcomeV1 } from './resolve-simplified-academic-engine-v1';

/** A display restriction only: whether the trimester shows its parallel recovery. It does not
 * change Z replacement or annual REC. */
export function termRecoveryVisibilityV1(term: SimplifiedTermOutcomeV1 | null): {
  readonly showParallel: boolean;
} {
  return { showParallel: term?.parallelApplicable === true };
}
