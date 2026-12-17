import { expect, it } from 'vitest';
import { queueNamesV3 } from '../../../src/features/gradebook/council/council-deck-v3';

const called = (...names: string[]) => [
  ...queueNamesV3(names.map((name, id) => ({ id, name }))).values(),
];

it('calls a student by the first name, with what is needed to tell two of the same apart', () => {
  expect(called('DAVI TESTE UM', 'ÉRICA TESTE DOIS')).toEqual(['Davi', 'Érica']);
  expect(called('ANA CLARA TESTE', 'ANA JÚLIA TESTE', 'DAVI TESTE')).toEqual([
    'Ana C.',
    'Ana J.',
    'Davi',
  ]);
  // The initials the same too: the whole second name, only for those.
  expect(called('ANA CLARA TESTE', 'ANA CECÍLIA TESTE', 'ANA JÚLIA TESTE')).toEqual([
    'Ana Clara',
    'Ana Cecília',
    'Ana J.',
  ]);
  expect(called('MARIA DE TESTE', 'MARIA DOS ÁLAMOS')).toEqual(['Maria T.', 'Maria Á.']);
  // Nothing tells them apart, or there is no second name.
  expect(called('ANA CLARA UM', 'ANA CLARA DOIS')).toEqual(['Ana Clara', 'Ana Clara']);
  expect(called('ANA', 'ANA CLARA')).toEqual(['Ana', 'Ana C.']);
});
