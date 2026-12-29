// @vitest-environment jsdom
import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  AssessmentNamesRequestV1,
  AssessmentNamesResponseV1,
} from '../../../shared/gradebook-contracts/settings/assessment-names-v1';
import { requestAssessmentNamesV1 } from '../../../src/features/gradebook/settings/assessment-names-client-v1';
import { CouncilLimitV1 } from '../../../src/features/gradebook/settings/council-limit-v1';
import { PreviousCouncilRuleV1 } from '../../../src/features/gradebook/settings/previous-council-rule-v1';
import { RegimentLimitV1 } from '../../../src/features/gradebook/settings/regiment-limit-v1';
import { POINTS_V1 } from '../../support/year-points-v1';

vi.mock('../../../src/features/gradebook/settings/assessment-names-client-v1', () => ({
  requestAssessmentNamesV1: vi.fn(),
}));
vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2026, epoch: 1, clearAuthorization: vi.fn() }),
}));

let settings = { regimentLimit: 18, councilLimit: 2, previousCouncilRule: false };
const ready = (): AssessmentNamesResponseV1 => ({
  contractVersion: 1,
  state: 'ready',
  year: 2026,
  version: 0,
  names: {},
  points: POINTS_V1,
  assessmentsBySchool: true,
  activities: [],
  gradesOnSite: true,
  graded: false,
  ...settings,
});
beforeEach(() => {
  settings = { regimentLimit: 18, councilLimit: 2, previousCouncilRule: false };
  vi.mocked(requestAssessmentNamesV1).mockImplementation(
    async (request: AssessmentNamesRequestV1) => {
      if (request.operation === 'save-council-limit')
        settings = { ...settings, councilLimit: request.councilLimit };
      if (request.operation === 'save-previous-council-rule')
        settings = { ...settings, previousCouncilRule: request.previousCouncilRule };
      return ready();
    },
  );
});
afterEach(() => {
  cleanup();
  vi.mocked(requestAssessmentNamesV1).mockReset();
});
const sent = () => vi.mocked(requestAssessmentNamesV1).mock.calls.map(([request]) => request);

it('saves the number of components below the minimum that still go to the Conselho', async () => {
  const user = userEvent.setup();
  render(<CouncilLimitV1 />);
  const card = await screen.findByLabelText('Conselho de classe');
  const field = await within(card).findByRole('textbox', {
    name: 'Disciplinas abaixo do mínimo após a recuperação que ainda vão ao Conselho',
  });
  expect((field as HTMLInputElement).value).toBe('2');
  expect(within(card).getByText('0 desliga a regra.')).toBeTruthy();
  await user.click(within(card).getByRole('button', { name: /Diminuir|Decrease/u }));
  await waitFor(() =>
    expect(sent()).toContainEqual({
      contractVersion: 1,
      operation: 'save-council-limit',
      year: 2026,
      councilLimit: 1,
    }),
  );
  expect(await within(card).findByText('Salvo')).toBeTruthy();
});

it('turns the previous Conselho rule on and off, and says when it could not save', async () => {
  const user = userEvent.setup();
  render(<PreviousCouncilRuleV1 />);
  const rule = await screen.findByRole('switch', {
    name: 'Aprovado no conselho anterior é reprovado se perder uma disciplina',
  });
  expect((rule as HTMLInputElement).checked).toBe(false);
  await user.click(rule);
  await waitFor(() =>
    expect(sent()).toContainEqual({
      contractVersion: 1,
      operation: 'save-previous-council-rule',
      year: 2026,
      previousCouncilRule: true,
    }),
  );
  await waitFor(() => expect((rule as HTMLInputElement).checked).toBe(true));
  vi.mocked(requestAssessmentNamesV1).mockResolvedValueOnce({
    contractVersion: 1,
    state: 'unavailable',
  });
  await user.click(rule);
  expect(await screen.findByText('Não foi possível salvar.')).toBeTruthy();
  expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
});

it('keeps the regimento card as it was, on the shared settings state', async () => {
  render(<RegimentLimitV1 />);
  const field = await screen.findByRole('textbox', {
    name: 'Recuperações no ano que reprovam o aluno',
  });
  expect((field as HTMLInputElement).value).toBe('18');
  expect(screen.getByText('Reprovação pelo regimento')).toBeTruthy();
  expect(screen.getByText('0 desliga a regra.')).toBeTruthy();
});
