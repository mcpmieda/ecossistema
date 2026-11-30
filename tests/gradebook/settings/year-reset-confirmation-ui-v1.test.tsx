// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import {
  confirmationPhraseForYearResetV1,
  yearResetCountsSchemaV1,
} from '../../../shared/gradebook-contracts/settings/year-reset-contract-v1';
import { GradebookSettingsPageV1 } from '../../../src/features/gradebook/settings/gradebook-settings-page-v1';
import { requestYearResetV1 } from '../../../src/features/gradebook/settings/year-reset-client-v1';

vi.mock('../../../src/features/gradebook/settings/year-reset-client-v1', () => ({
  requestYearResetV1: vi.fn(),
}));
vi.mock('../../../src/features/gradebook/settings/assessment-names-v1', () => ({
  AssessmentNamesV1: () => null,
}));
vi.mock('../../../src/platform/gradebook-year-context', () => ({
  useGradebookYear: () => ({ year: 2025, loading: false, failure: null, refreshYears: vi.fn() }),
}));
afterEach(() => {
  cleanup();
  vi.mocked(requestYearResetV1).mockReset();
});

it('resets the year only after the exact phrase and the irreversibility check', async () => {
  const phrase = confirmationPhraseForYearResetV1(2025);
  const previewRevision = 'a'.repeat(64);
  vi.mocked(requestYearResetV1)
    .mockResolvedValueOnce({
      contractVersion: 1,
      state: 'ready',
      operation: 'preview',
      year: 2025,
      counts: Object.fromEntries(
        Object.keys(yearResetCountsSchemaV1.shape).map((key) => [key, 1]),
      ) as never,
      previewRevision,
      confirmationPhrase: phrase,
    })
    .mockResolvedValueOnce({
      contractVersion: 1,
      state: 'ready',
      operation: 'execute',
      year: 2025,
      deletedRows: 1,
    });
  const user = userEvent.setup();
  render(<GradebookSettingsPageV1 />);
  await user.click(screen.getByRole('button', { name: 'Conferir dados de 2025' }));
  const reset = await screen.findByRole('button', { name: 'Resetar 2025' });
  expect(reset.hasAttribute('disabled')).toBe(true);
  await user.type(screen.getByRole('textbox'), phrase);
  expect(reset.hasAttribute('disabled')).toBe(true);
  await user.click(screen.getByRole('checkbox'));
  await waitFor(() => expect(reset.hasAttribute('disabled')).toBe(false));
  await user.click(reset);
  await waitFor(() => expect(requestYearResetV1).toHaveBeenCalledTimes(2));
  expect(vi.mocked(requestYearResetV1).mock.calls[1]?.[0]).toEqual({
    contractVersion: 1,
    operation: 'execute',
    year: 2025,
    previewRevision,
    confirmationPhrase: phrase,
    understandsIrreversible: true,
  });
});
