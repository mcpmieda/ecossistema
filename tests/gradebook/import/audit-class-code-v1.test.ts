// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { classCodeV1 } from '../../../src/features/gradebook/import/class-code-v1';

describe('class code read from K3 and from the sheet name', () => {
  it('reads every way a class is written in the workbooks', () => {
    const cases: Array<[string, string | null]> = [
      ['6A', '6A'],
      ['6º ANO A', '6A'],
      ['6 A', '6A'],
      ['9ANO A', '9A'],
      ['9ºANO B', '9B'],
      ['7º ano C - Matutino', '7C'],
      ['6° ANO A', '6A'],
      ['6ª SÉRIE A', '6A'],
      ['TURMA 6A', '6A'],
      ['8A TARDE', '8A'],
      ['8º A (VESPERTINO)', '8A'],
      ['6º ANO - A', '6A'],
      ['6A1º', '6A'],
      ['9ANO', null],
      ['6º ANO', null],
      ['', null],
    ];
    for (const [text, code] of cases) expect(classCodeV1(text), text).toBe(code);
  });
});
