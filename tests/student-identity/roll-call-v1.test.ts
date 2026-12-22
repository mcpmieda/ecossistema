// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  rollCallV1,
  type RollLineV1,
  type StudentPlaceV1,
} from '../../server/student-identity/reconciliation/roll-call-v1';

const NAMES = ['Ana', 'Bruno', 'Érica', 'Zeca'];
const place = (studentId: number, change: Partial<StudentPlaceV1> = {}): StudentPlaceV1 => ({
  studentId,
  name: NAMES[studentId - 1]!,
  classId: 7,
  left: null,
  ...change,
});
const line = (studentId: number, number: number, change: Partial<RollLineV1> = {}): RollLineV1 => ({
  classId: 7,
  number,
  studentId,
  situation: null,
  relatedClassId: null,
  ...change,
});
const byNumber = (lines: readonly RollLineV1[]) =>
  [...lines].sort((one, other) => one.classId - other.classId || one.number - other.number);

describe('número da chamada', () => {
  it('até as aulas começarem a lista é alfabética, com quem já saiu no fim', () => {
    const before = [line(2, 1), line(4, 2)];
    const places = [place(4), place(2, { left: 4 }), place(3), place(1)];
    expect(byNumber(rollCallV1(before, places, false))).toEqual([
      line(1, 1),
      line(3, 2),
      line(4, 3),
      line(2, 4, { situation: 4 }),
    ]);
  });
  it('até as aulas começarem quem troca de turma só muda de lista', () => {
    expect(
      rollCallV1([line(1, 1), line(2, 2)], [place(1, { classId: 8 }), place(2)], false),
    ).toEqual([line(1, 1, { classId: 8 }), line(2, 1)]);
  });
  it('homônimos têm sempre a mesma ordem', () => {
    const homonyms = [place(2, { name: 'Ana' }), place(1)];
    expect(rollCallV1([], homonyms, false)).toEqual([line(1, 1), line(2, 2)]);
  });

  describe('depois que as aulas começam', () => {
    const roll = [line(2, 1), line(4, 2)];

    it('o número é do aluno: quem chega vai para o fim e quem sai conserva o seu', () => {
      const places = [place(1), place(2, { left: 4 }), place(4)];
      expect(byNumber(rollCallV1(roll, places, true))).toEqual([
        line(2, 1, { situation: 4 }),
        line(4, 2),
        line(1, 3),
      ]);
    });
    it('o número de quem saiu da lista só vale de novo quando era o último', () => {
      const without = (studentId: number) => {
        const left = rollCallV1(roll, [place(studentId === 2 ? 4 : 2)], true);
        return byNumber(rollCallV1(left, [place(1), place(studentId === 2 ? 4 : 2)], true));
      };
      expect(without(2)).toEqual([line(4, 2), line(1, 3)]);
      expect(without(4)).toEqual([line(2, 1), line(1, 2)]);
    });
    it('quem troca de turma fica marcado na antiga e volta com o mesmo número', () => {
      const other = [line(3, 5, { classId: 8 })];
      const moved = rollCallV1(
        [...roll, ...other],
        [place(2, { classId: 8 }), place(3, { classId: 8 }), place(4)],
        true,
      );
      expect(byNumber(moved)).toEqual([
        line(2, 1, { situation: 6, relatedClassId: 8 }),
        line(4, 2),
        line(3, 5, { classId: 8 }),
        line(2, 6, { classId: 8, situation: 7, relatedClassId: 7 }),
      ]);
      const back = rollCallV1(moved, [place(2), place(3, { classId: 8 }), place(4)], true);
      expect(byNumber(back)).toEqual([
        line(2, 1, { situation: 7, relatedClassId: 8 }),
        line(4, 2),
        line(3, 5, { classId: 8 }),
        line(2, 6, { classId: 8, situation: 6, relatedClassId: 7 }),
      ]);
    });
    it('quem volta a uma turma depois de passar por outra veio da última, e continua assim', () => {
      const move = (lines: readonly RollLineV1[], classId: number) =>
        rollCallV1(lines, [place(2, { classId })], true);
      const back = move(move(move([line(2, 1)], 8), 9), 8);
      expect(byNumber(back)).toEqual([
        line(2, 1, { situation: 6, relatedClassId: 8 }),
        line(2, 1, { classId: 8, situation: 7, relatedClassId: 9 }),
        line(2, 1, { classId: 9, situation: 6, relatedClassId: 8 }),
      ]);
      expect(byNumber(move(back, 8))).toEqual(byNumber(back));
    });
    it('a mesma lista não muda nada', () => {
      const places = [place(4), place(2, { left: 3 })];
      const lines = [line(2, 1, { situation: 3 }), line(4, 2)];
      expect(byNumber(rollCallV1(lines, places, true))).toEqual(lines);
    });
  });
});
