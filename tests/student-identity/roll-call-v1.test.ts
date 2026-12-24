// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  reorganizedRollV1,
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
  mark: null,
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
    it('a marca da escola segue o aluno: na troca de turma, na saída e na volta', () => {
      const marked = (change: Partial<StudentPlaceV1> = {}) => place(2, { mark: 1, ...change });
      const start = rollCallV1([line(2, 1)], [marked()], true);
      expect(start).toEqual([line(2, 1, { situation: 1 })]);
      const moved = rollCallV1(start, [marked({ classId: 8 })], true);
      expect(byNumber(moved)).toEqual([
        line(2, 1, { situation: 6, relatedClassId: 8 }),
        line(2, 1, { classId: 8, situation: 1 }),
      ]);
      // Who left is a transfer; the mark waits for the return.
      const gone = rollCallV1(moved, [marked({ classId: 8, left: 4 })], true);
      expect(byNumber(gone)[1]).toEqual(line(2, 1, { classId: 8, situation: 4 }));
      expect(byNumber(rollCallV1(gone, [marked({ classId: 8 })], true))).toEqual(byNumber(moved));
      // Without the mark, "estava no" is there again.
      expect(byNumber(rollCallV1(moved, [place(2, { classId: 8 })], true))[1]).toEqual(
        line(2, 1, { classId: 8, situation: 7, relatedClassId: 7 }),
      );
    });
    it('a mesma lista não muda nada', () => {
      const places = [place(4), place(2, { left: 3 })];
      const lines = [line(2, 1, { situation: 3 }), line(4, 2)];
      expect(byNumber(rollCallV1(lines, places, true))).toEqual(lines);
    });
  });
});

describe('reorganizar a chamada', () => {
  const named = (studentId: number, number: number, change: Partial<RollLineV1> = {}) => ({
    ...line(studentId, number, change),
    name: NAMES[studentId - 1]!,
  });
  const reorganized = (lines: Parameters<typeof reorganizedRollV1>[0]) =>
    byNumber(
      reorganizedRollV1(lines).map(({ classId, number, studentId, situation, relatedClassId }) => ({
        classId,
        number,
        studentId,
        situation,
        relatedClassId,
      })),
    );

  it('quem está na sala fica em ordem alfabética, sem buracos; também "Não reprova", Assistido e quem veio de outra turma', () => {
    const lines = [
      named(4, 2),
      named(3, 5, { situation: 1 }),
      named(2, 7, { situation: 7, relatedClassId: 8 }),
      named(1, 9, { situation: 2 }),
    ];
    expect(reorganized(lines)).toEqual([
      line(1, 1, { situation: 2 }),
      line(2, 2, { situation: 7, relatedClassId: 8 }),
      line(3, 3, { situation: 1 }),
      line(4, 4),
    ]);
  });

  it('quem saiu ou foi para outra turma vai para o fim, na ordem em que estava, e não some', () => {
    const lines = [
      named(4, 1, { situation: 6, relatedClassId: 8 }),
      named(3, 2, { situation: 4 }),
      named(2, 3),
      named(1, 4),
    ];
    expect(reorganized(lines)).toEqual([
      line(1, 1),
      line(2, 2),
      line(4, 3, { situation: 6, relatedClassId: 8 }),
      line(3, 4, { situation: 4 }),
    ]);
  });

  it('cada turma tem a sua ordem, e cada linha diz o número que tinha', () => {
    const lines = [named(2, 1), named(1, 2), named(4, 3, { classId: 8 })];
    expect(
      reorganizedRollV1(lines).map(({ classId, name, from, number }) => [
        classId,
        name,
        from,
        number,
      ]),
    ).toEqual([
      [7, 'Ana', 2, 1],
      [7, 'Bruno', 1, 2],
      [8, 'Zeca', 3, 1],
    ]);
  });

  it('é a mesma ordem da chamada antes das aulas', () => {
    const homonyms = [named(4, 1), named(3, 2), { ...named(2, 3), name: 'Ana' }, named(1, 4)];
    const places = homonyms.map(({ studentId, name }) => place(studentId, { name }));
    expect(reorganized(homonyms)).toEqual(byNumber(rollCallV1([], places, false)));
  });

  it('depois de reorganizada, a lista seguinte não muda nada e quem chega vai para o fim', () => {
    const lines = [named(4, 1), named(2, 2), named(1, 3)];
    const after = reorganized(lines);
    const places = [place(1), place(2), place(4)];
    expect(byNumber(rollCallV1(after, places, true))).toEqual(after);
    expect(byNumber(rollCallV1(after, [...places, place(3)], true))).toEqual([
      ...after,
      line(3, 4),
    ]);
  });
});
