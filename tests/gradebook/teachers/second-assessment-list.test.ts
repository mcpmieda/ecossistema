import { expect, it } from 'vitest';
import { checkListV1, listRowsV1 } from '../../../src/features/teachers/second-assessment-list';
import type { SecondAssessmentClassV1 } from '../../../shared/teachers/panel-v1';

const CLASSES: SecondAssessmentClassV1[] = [
  {
    code: '6A',
    subjects: [
      { part: '11', name: 'PORTUGUÊS', max: 5 },
      { part: '12', name: 'ARTE', max: 5 },
    ],
    students: [
      { id: '1', number: 1, name: 'ANA INVENTADA', marks: { 11: { mark: 3 } } },
      { id: '2', number: 2, name: 'JOSÉ INVENTADO', marks: { 12: { mark: 'NF' } } },
      { id: '3', number: null, name: 'BIA INVENTADA', marks: { 11: { mark: 4, code: '6B' } } },
    ],
  },
  {
    code: '6B',
    subjects: [{ part: '21', name: 'PORTUGUÊS', max: 5 }],
    students: [{ id: '4', number: 1, name: 'ANA INVENTADA', marks: {} }],
  },
];
const HEAD = ['Turma', 'Nº', 'Aluno', 'ARTE', 'PORTUGUÊS'];

it('goes out with the grades there are, and brings nothing when it comes back as it went', () => {
  const rows = listRowsV1(CLASSES);
  expect(rows).toEqual([
    HEAD,
    ['6A', 1, 'ANA INVENTADA', undefined, 3],
    ['6A', 2, 'JOSÉ INVENTADO', 'Não fez', undefined],
    ['6A', null, 'BIA INVENTADA', undefined, 4],
    ['6B', 1, 'ANA INVENTADA', undefined, undefined],
  ]);
  expect(checkListV1(CLASSES, rows)).toEqual({ marks: [], changed: [], same: 3, problems: [] });
});

it('takes the new grades and the ones that change, however they were typed', () => {
  const checked = checkListV1(CLASSES, [
    ['Simulado do 1º trimestre'],
    [' turma ', 'N°', 'Nome', 'arte', 'Português', null],
    ['6º a', '1', 'Ana  inventada', 4.256, '3,5', null],
    ['6A', 2, 'jose inventado', null, 'nf', null],
    ['6B', 1, 'ANA INVENTADA', '', 5, null],
    [null, null, null, null, null, null],
  ]);
  expect(checked).toEqual({
    marks: [
      { part: '12', student: '1', from: null, to: 4.26 },
      { part: '11', student: '1', from: 3, to: 3.5 },
      { part: '11', student: '2', from: null, to: 'NF' },
      { part: '21', student: '4', from: null, to: 5 },
    ],
    changed: [{ who: '6º a · Ana  inventada', subject: 'PORTUGUÊS', from: 3, to: 3.5 }],
    same: 0,
    problems: [],
  });
});

it('says what does not go in, and why', () => {
  const checked = checkListV1(CLASSES, [
    [...HEAD, 'INGLÊS'],
    ['7C', 1, 'ANA INVENTADA', 5],
    ['6A', 9, 'ANA INVENTADA', 5],
    ['6A', 1, 'OUTRA PESSOA', 5],
    ['6A', 1, 'ANA INVENTADA', 5.5, 'faltou', 2],
    ['6A', 1, 'ANA INVENTADA', 2],
    ['6A', null, 'BIA INVENTADA', null, 2],
    ['6B', 1, 'ANA INVENTADA', 1],
  ])!;
  expect(checked.marks).toEqual([]);
  expect(checked.problems.map(({ line, why }) => `${line}: ${why}`)).toEqual([
    '2: A turma 7C não existe.',
    '3: No 6A o número é 1.',
    '4: Não está no 6A.',
    '5: ARTE: 5,5 passa de 5.',
    '5: PORTUGUÊS: “faltou” não é uma nota.',
    '5: O 6A não tem INGLÊS.',
    '6: Está duas vezes na lista.',
    '7: PORTUGUÊS: já tem 4 no 6B, de onde veio.',
    '8: O 6B não tem ARTE.',
  ]);
  expect(
    checkListV1(CLASSES, [
      ['Nome', 'Nota'],
      ['ANA INVENTADA', 5],
    ]),
  ).toBeNull();
});
