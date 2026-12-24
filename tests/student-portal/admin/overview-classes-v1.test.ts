// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  overviewClassesV2,
  overviewCountsV2,
} from '../../../server/student-portal/admin/queries-v2';
import { overviewClassRowsV1 } from '../../../src/features/student-portal-admin/overview/overview-classes-v1';

type Item = Parameters<typeof overviewCountsV2>[0][number];
const item = (classId: number, extra: Partial<Item> = {}) =>
  ({
    classId,
    state: 'active',
    blocked: false,
    eligibility: 'eligible',
    access: { enabled: true, accessPermitted: true },
    validSessionCount: 0,
    ...extra,
  }) as unknown as Item;

describe('Visão geral por turma (10/11/2026)', () => {
  const items = [
    item(2, { state: 'pending-activation' }),
    item(1, { validSessionCount: 2 }),
    item(1, { blocked: true }),
    item(2, { state: null }),
  ];

  it('separa as mesmas contas por turma sem perder nenhuma', () => {
    const classes = overviewClassesV2(items);
    const byId = new Map(classes.map((row) => [row.classId, row.counts]));
    expect(byId.get(1)).toMatchObject({ accounts: 2, active: 2, blocked: 1, validSessions: 2 });
    expect(byId.get(2)).toMatchObject({
      accounts: 2,
      withoutCard: 1,
      active: 0,
      pendingActivation: 1,
    });
    const total = overviewCountsV2(items);
    for (const key of Object.keys(total) as (keyof typeof total)[])
      expect(classes.reduce((sum, row) => sum + row.counts[key], 0)).toBe(total[key]);
  });

  it('ordena por nome da turma', () => {
    const rows = overviewClassRowsV1(overviewClassesV2(items), [
      { id: 1, label: '7º ANO B' },
      { id: 2, label: '7º ANO A' },
    ]);
    expect(rows.map((row) => [row.label, row.counts.accounts])).toEqual([
      ['7º ANO A', 2],
      ['7º ANO B', 2],
    ]);
  });

  it('conta de aluno sem turma aparece no fim, para as linhas somarem o total da escola', () => {
    const labels = [{ id: 1, label: '7º ANO A' }];
    const loose = { ...item(1), classId: null } as unknown as Item;
    const rows = overviewClassRowsV1(overviewClassesV2([loose, item(1)]), labels);
    expect(rows.map((row) => [row.id, row.label, row.counts.accounts])).toEqual([
      [1, '7º ANO A', 1],
      [null, 'Sem turma', 1],
    ]);
    expect(overviewClassRowsV1(overviewClassesV2([item(1)]), labels)).toHaveLength(1);
  });

  it('turma do cadastro sem alunos aparece com zero', () => {
    const rows = overviewClassRowsV1(overviewClassesV2([item(1)]), [
      { id: 1, label: '7º ANO A' },
      { id: 3, label: '7º ANO C' },
    ]);
    expect(rows.map((row) => [row.label, row.counts.accounts])).toEqual([
      ['7º ANO A', 1],
      ['7º ANO C', 0],
    ]);
  });
});
