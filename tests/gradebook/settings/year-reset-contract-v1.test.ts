// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  confirmationPhraseForYearResetV1,
  yearResetRequestSchemaV1,
} from '../../../shared/gradebook-contracts/settings/year-reset-contract-v1';

describe('year reset V1 contract and ACL', () => {
  it('requires an exact, explicit and revision-bound command', () => {
    const preview = { contractVersion: 1, operation: 'preview', year: 2025 } as const;
    const execute = {
      contractVersion: 1,
      operation: 'execute',
      year: 2025,
      previewRevision: 'a'.repeat(64),
      confirmationPhrase: confirmationPhraseForYearResetV1(2025),
      understandsIrreversible: true,
    } as const;
    expect(yearResetRequestSchemaV1.safeParse(preview).success).toBe(true);
    expect(yearResetRequestSchemaV1.safeParse(execute).success).toBe(true);
    expect(
      yearResetRequestSchemaV1.safeParse({ ...execute, understandsIrreversible: false }).success,
    ).toBe(false);
    expect(yearResetRequestSchemaV1.safeParse({ ...execute, extra: true }).success).toBe(false);
    expect(yearResetRequestSchemaV1.safeParse({ ...preview, year: 1999 }).success).toBe(false);
  });
});
