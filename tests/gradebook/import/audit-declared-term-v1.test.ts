// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { declaredTermV1 } from '../../../src/features/gradebook/import/audit-rules-v1';

describe('the term named in K4', () => {
  it('reads the usual headers', () => {
    expect(declaredTermV1('II TRIMESTRE')).toBe(2);
    expect(declaredTermV1('3º trimestre')).toBe(3);
    expect(declaredTermV1('1° TRIM.')).toBe(1);
    expect(declaredTermV1('III TRIMESTRE 2026')).toBe(3);
    expect(declaredTermV1('IIII TRIMESTRE')).toBeNull();
    expect(declaredTermV1('RECUPERAÇÃO')).toBeNull();
  });
});
