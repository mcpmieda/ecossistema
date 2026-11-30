// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { recognizeWorkbook } from '../../../src/features/gradebook/import/spreadsheet-recognizer';
import {
  SYNTHETIC_FILES,
  SYNTHETIC_TEACHER_WORKBOOK,
  createSyntheticFile,
  createSyntheticSheetJs,
} from '../fixtures/synthetic-teacher-workbooks';

describe('integração final da onda 21 — fidelidade das avaliações trimestrais', () => {
  it('reconhece cabeçalhos V2 separados dos alunos', () => {
    const fileSha256 = '9'.repeat(64);
    const gradeSheet = recognizeWorkbook(
      createSyntheticFile(SYNTHETIC_FILES.xlsx),
      SYNTHETIC_TEACHER_WORKBOOK,
      createSyntheticSheetJs(),
      { fileSha256 },
    ).gradeSheets.find(({ name }) => name === '6A1º');
    if (!gradeSheet) throw new Error('Guia sintética regular ausente.');

    expect(gradeSheet.students[0]?.row).toBe(5);
    expect(gradeSheet.assessmentDefinitions.map(({ sourceSlot }) => sourceSlot)).toEqual([
      'R',
      'S',
      'AA',
      'AB',
      'AC',
      'AD',
      'AE',
      'AF',
      'AG',
      'AH',
      'AI',
      'AJ',
    ]);
    expect(gradeSheet.students.some(({ name }) => name.includes('Pesquisa sobre frações'))).toBe(
      false,
    );
  });

  it('lê os agregados T, AK, AM e AN sem simulação', () => {
    const student = recognizeWorkbook(
      createSyntheticFile(SYNTHETIC_FILES.xlsx),
      SYNTHETIC_TEACHER_WORKBOOK,
      createSyntheticSheetJs(),
      { fileSha256: '9'.repeat(64) },
    ).gradeSheets.find(({ name }) => name === '6A1º')?.students[0];
    expect(student?.termResultObservations).toMatchObject({
      quantitativeTotal: { classification: 'formula-nonzero', cachedValue: 7.5 },
      qualitativeTotal: { classification: 'manual-positive-number', rawValue: 8 },
      officialTermGrade: { classification: 'manual-positive-number', rawValue: 9.5 },
      annualAccumulatedTotal: { classification: 'manual-positive-number', rawValue: 20 },
    });
    expect(student).not.toHaveProperty('simulation');
  });
});
