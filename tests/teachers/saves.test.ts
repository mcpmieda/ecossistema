import { expect, it } from 'vitest';
import { isHeld } from '../../src/teachers/home/saves';

it('holds what Claude would save over a no or a wait', () => {
  expect(['espera, grava', 'não precisa perguntar', 'pode gravar'].map(isHeld)).toEqual([
    true,
    true,
    false,
  ]);
});
