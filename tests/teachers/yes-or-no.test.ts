import { expect, it } from 'vitest';
import { answerIn } from '../../src/teachers/home/yes-or-no';

it.each([
  ['yes', ['Sim.', 'tá bom', 'pode', 'quero', 'pode gravar', 'Salva!', 'confirmo', 'isso mesmo']],
  ['no', ['Não', 'cancela', 'deixa pra lá', 'não grava', 'descarta as notas']],
  ['undo', ['desfaz', 'Desfaça isso', 'volta atrás']],
  // With anything more said, only Claude knows what of.
  [
    null,
    [
      'sim, mas com 8',
      'não, foi a Camila',
      'grava 8 pro Davi',
      'desfaz o grupo',
      'pode ser no 6A?',
    ],
  ],
] as const)('is a %s only when it is all that was said', (answer, said) => {
  expect(said.map((one) => [one, answerIn(one)])).toEqual(said.map((one) => [one, answer]));
});
