// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type { AssessmentNamesReadyV1 } from '../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { requestAssessmentNamesV1 } from '../../../src/features/gradebook/settings/assessment-names-client-v1';
import { YearPointsCardV1 } from '../../../src/features/gradebook/settings/year-points-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

vi.mock('../../../src/features/gradebook/settings/assessment-names-client-v1', () => ({
  requestAssessmentNamesV1: vi.fn(),
}));
vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2027, epoch: 1, clearAuthorization: vi.fn() }),
}));

let saved: AssessmentNamesReadyV1;
beforeEach(() => {
  saved = {
    contractVersion: 1,
    state: 'ready',
    year: 2027,
    version: 0,
    names: { '1:2': 'SIMULADO' },
    regimentLimit: 18,
    councilLimit: 2,
    previousCouncilRule: false,
    points: POINTS_V1,
    assessmentsBySchool: true,
    activities: [],
    gradesOnSite: true,
    graded: false,
  };
  vi.mocked(requestAssessmentNamesV1).mockImplementation(async (request) => {
    if (request.operation === 'save-points') {
      const { points, assessmentsBySchool, activities } = request;
      saved = { ...saved, points, assessmentsBySchool, activities };
    }
    return saved;
  });
});
afterEach(() => {
  cleanup();
  vi.mocked(requestAssessmentNamesV1).mockReset();
});
const sent = () =>
  vi
    .mocked(requestAssessmentNamesV1)
    .mock.calls.flatMap(([request]) => (request.operation === 'save-points' ? [request] : []));
const field = (name: string) => screen.findByRole<HTMLInputElement>('textbox', { name });
async function type(user: UserEvent, name: string, value: string) {
  const input = await field(name);
  await user.clear(input);
  await user.type(input, value);
}
const button = (name: string) => screen.getByRole<HTMLButtonElement>('button', { name });

it('says what does not add up while it is typed, and saves once it does', async () => {
  const user = userEvent.setup();
  render(<YearPointsCardV1 />);
  expect((await field('Vale do 1º trimestre')).value).toBe('30');
  expect((await field('Qualitativo do 1º trimestre')).value).toBe('16,5');
  // The 2nd assessment under the school's name for it.
  expect((await field('SIMULADO do 1º trimestre')).value).toBe('5');
  expect(screen.getByText('Os trimestres somam 100. Nota azul a partir de 60.')).toBeTruthy();
  expect(button('Salvar').disabled).toBe(true);

  await type(user, 'Qualitativo do 1º trimestre', '18');
  expect(screen.getByText('As avaliações somam 13,5, mas o quantitativo vale 12.')).toBeTruthy();
  expect(button('Salvar').disabled).toBe(true);
  await type(user, 'Avaliação 1 do 1º trimestre', '7');
  await type(user, 'Aprovação (%)', '70');
  // 21 of the 30 of the 1º and of the 2º trimestre.
  expect(screen.getAllByText('Nota azul a partir de 21.')).toHaveLength(2);
  await user.click(button('Salvar'));
  await screen.findByText('Salvo');
  const [first, ...others] = POINTS_V1.terms;
  expect(sent()).toEqual([
    {
      contractVersion: 1,
      operation: 'save-points',
      year: 2027,
      points: {
        annualMaximumMilli: 100_000,
        minimumApprovalMilli: 70_000,
        terms: [{ ...first, qualitativeMilli: 18_000, firstAssessmentMilli: 7_000 }, ...others],
      },
      assessmentsBySchool: true,
      activities: [],
    },
  ]);

  // A trimester worth the whole year, and what is not a number.
  await type(user, 'Vale do 3º trimestre', '100');
  expect(screen.getByText('As avaliações somam 18, mas o quantitativo vale 78.')).toBeTruthy();
  expect(screen.getByText('Os trimestres somam 160, mas o ano vale 100.')).toBeTruthy();
  await type(user, 'Vale do 3º trimestre', 'dez');
  expect(
    screen.getByText('Preencha com números maiores que zero, com até duas casas decimais.'),
  ).toBeTruthy();
  await user.click(button('Descartar'));
  expect((await field('Vale do 3º trimestre')).value).toBe('40');
});

it('asks before calculating a year with grades again, and keeps what was typed when it cannot', async () => {
  const user = userEvent.setup();
  saved = { ...saved, graded: true };
  render(<YearPointsCardV1 />);
  await type(user, 'Aprovação (%)', '70');
  await user.click(button('Salvar'));
  const dialog = await screen.findByRole('alertdialog');
  expect(within(dialog).getByText('Mudar os valores das notas de 2027?')).toBeTruthy();
  await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  expect(sent()).toEqual([]);

  vi.mocked(requestAssessmentNamesV1).mockResolvedValueOnce({
    contractVersion: 1,
    state: 'conflict',
    term: 2,
  });
  await user.click(button('Salvar'));
  await user.click(await screen.findByRole('button', { name: 'Salvar e recalcular' }));
  expect(
    await screen.findByText('Já há nota ou atividade acima desse valor no 2º trimestre.'),
  ).toBeTruthy();
  expect(screen.getByText('Não salvo')).toBeTruthy();
  expect((await field('Aprovação (%)')).value).toBe('70');
});

it('leaves the assessments to each teacher, and asks before it takes them back', async () => {
  const user = userEvent.setup();
  render(<YearPointsCardV1 />);
  const bySchool = await screen.findByRole<HTMLInputElement>('switch', {
    name: 'A escola define o valor das duas avaliações',
  });
  expect(bySchool.checked).toBe(true);
  await user.click(bySchool);
  expect(screen.queryByRole('textbox', { name: 'SIMULADO do 1º trimestre' })).toBeNull();
  // The teachers begin from as much of the two together as the school gave the 1st: 8,5 of 13,5.
  await type(user, 'Qualitativo do 1º trimestre', '3');
  await user.click(button('Salvar'));
  await screen.findByText('Salvo');
  const [first, ...others] = POINTS_V1.terms;
  expect(sent()).toMatchObject([
    {
      assessmentsBySchool: false,
      points: {
        terms: [{ ...first, qualitativeMilli: 3_000, firstAssessmentMilli: 17_000 }, ...others],
      },
    },
  ]);

  // Where the two are worth something else together, what each teacher chose begins again.
  await type(user, 'Qualitativo do 1º trimestre', '4');
  await user.click(button('Salvar'));
  const again = await screen.findByRole('alertdialog');
  expect(within(again).getByText(/cada uma volta ao da escola/u)).toBeTruthy();
  await user.click(within(again).getByRole('button', { name: 'Cancelar' }));
  await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
  await user.click(button('Descartar'));

  await user.click(bySchool);
  expect((await field('SIMULADO do 1º trimestre')).value).toBe('10');
  await user.click(button('Salvar'));
  const dialog = await screen.findByRole('alertdialog');
  expect(within(dialog).getByText(/no lugar do que cada professor escolheu/u)).toBeTruthy();
  await user.click(within(dialog).getByRole('button', { name: 'Salvar' }));
  await waitFor(() => expect(sent()).toHaveLength(2));
  expect(sent()[1]!.assessmentsBySchool).toBe(true);
});

it('leaves activities ready, with a name or a value, in the order the school puts them', async () => {
  const user = userEvent.setup();
  // What does not change the points is not asked about, with grades or not.
  saved = { ...saved, graded: true };
  render(<YearPointsCardV1 />);
  await user.click(
    await screen.findByRole('button', { name: 'Adicionar atividade do 2º trimestre' }),
  );
  expect(screen.getByText('Dê um nome ou um valor a cada atividade.')).toBeTruthy();
  await type(user, 'Nome da atividade 1 do 2º trimestre', 'CADERNO');
  await user.click(button('Adicionar atividade do 2º trimestre'));
  await type(user, 'Valor da atividade 2 do 2º trimestre', '20');
  expect(screen.getByText('As atividades somam 20, mas o qualitativo vale 16,5.')).toBeTruthy();
  await type(user, 'Valor da atividade 2 do 2º trimestre', '4,5');
  await user.click(button('Subir a atividade 2 do 2º trimestre'));
  await user.click(button('Salvar'));
  await screen.findByText('Salvo');
  expect(sent().map(({ activities }) => activities)).toEqual([
    [
      { term: 2, position: 1, name: null, maximumMilli: 4_500 },
      { term: 2, position: 2, name: 'CADERNO', maximumMilli: null },
    ],
  ]);
  await user.click(button('Tirar a atividade 1 do 2º trimestre'));
  await user.click(button('Salvar'));
  await waitFor(() => expect(sent()).toHaveLength(2));
  expect(sent()[1]!.activities).toEqual([
    { term: 2, position: 1, name: 'CADERNO', maximumMilli: null },
  ]);
});

it('only shows the points of a year of workbooks', async () => {
  saved = { ...saved, gradesOnSite: false };
  render(<YearPointsCardV1 />);
  expect((await field('Vale do 1º trimestre')).readOnly).toBe(true);
  expect(screen.getByText('Os valores de 2027 são os das planilhas.')).toBeTruthy();
  expect(screen.queryByText('Atividades prontas')).toBeNull();
  expect(screen.queryByText('Salvo')).toBeNull();
});
