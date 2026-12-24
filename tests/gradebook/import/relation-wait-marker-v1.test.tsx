import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { NotesImportPanel } from '../../../src/features/gradebook/import/import-panel';

/** MAN-049: the wait on the Relação follows the refusal's marker, not the words of its reason. */
const { answer, results } = vi.hoisted(() => ({
  answer: { persistence: {} as Record<string, unknown> },
  results: [
    {
      id: 'w',
      manifest: { fileName: 'notas-sinteticas.xlsb', sha256: 'a'.repeat(64) },
      summary: { fileName: 'notas-sinteticas.xlsb', teacherName: null, gradeSheets: [] },
    },
  ],
}));

vi.mock('../../../src/features/gradebook/import/use-import-batch', () => ({
  isMasterRelationResult: () => false,
  useImportBatch: () => {
    const [sent, setSent] = useState(false);
    return {
      authorizationRequired: false,
      cancelMovementReview: vi.fn(),
      confirmMovementReview: vi.fn(),
      diagnosticAuditFailures: {},
      error: null,
      failures: NONE,
      handleFiles: () => {
        setSent(true);
        return Promise.resolve();
      },
      loading: false,
      pendingPersistenceCount: 0,
      progress: null,
      persistence: sent ? answer.persistence : EMPTY,
      results: sent ? results : NONE,
      resumePendingPersistence: vi.fn(),
      sourceDiagnostics: {},
    };
  },
}));
const NONE: never[] = [];
const EMPTY = {};

afterEach(cleanup);

function refuse(response: object) {
  answer.persistence = {
    w: { state: 'completed', response: { transportVersion: 9, state: 'blocked', ...response } },
  };
  const { container } = render(
    <NotesImportPanel frequencyClient={{ status: vi.fn(), mutate: vi.fn() } as never} />,
  );
  const input = container.querySelector<HTMLInputElement>('input[type="file"][multiple]')!;
  fireEvent.change(input, {
    target: { files: [new File(['x'], 'notas-sinteticas.xlsb')] },
  });
}

it('keeps the workbook waiting when the refusal carries the marker, whatever its text', async () => {
  refuse({ reason: 'Recusa sintética.', waitsFor: 'relation' });
  expect(await screen.findByText('1 planilha aguardando a Relação')).toBeTruthy();
});

it('does not hold a workbook for a refusal that only mentions the Relação', async () => {
  refuse({ reason: 'Relação citada no texto, sem marcador.' });
  expect(await screen.findByText(/Relação citada no texto/u)).toBeTruthy();
  expect(screen.queryByText(/aguardando a Relação/u)).toBeNull();
});
