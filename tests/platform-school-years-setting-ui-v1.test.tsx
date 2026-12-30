// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {
  SchoolYearRequestV1,
  SchoolYearResponseV1,
} from '../shared/gradebook-contracts/settings/school-year-contract-v1';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../src/platform/gradebook-year-context';
import { requestSchoolYearV1 } from '../src/platform/school-year-client-v1';
import { SchoolYearsSettingV1 } from '../src/platform/school-years-setting-v1';
import { subscribeLiveChangesV1 } from '../src/shared/live-data/live-refresh-v1';

const COUNTS = {
  academicYear: 1,
  students: 2,
  classes: 1,
  teachers: 0,
  subjects: 0,
  bindings: 2,
  offers: 0,
  assessments: 0,
  grades: 0,
  closures: 0,
  imports: 0,
  diagnostics: 0,
  council: 0,
  histories: 0,
  reconciliation: 4,
  attendance: 0,
  accounts: 1,
  photos: 1,
  portal: 9,
  totalRows: 21,
};
const REVISION = 'a'.repeat(64);
const y2026 = {
  year: 2026,
  startsOn: '2026-02-23',
  lastDay: '2026-12-15',
  started: true,
  listUntil: null as string | null,
};
const y2027 = { year: 2027, startsOn: null, lastDay: null, started: false, listUntil: null };
const listed = (
  years: Extract<SchoolYearResponseV1, { state: 'ready'; operation: 'list' }>['years'],
  next: Extract<SchoolYearResponseV1, { state: 'ready'; operation: 'list' }>['next'],
): SchoolYearResponseV1 => ({ contractVersion: 1, state: 'ready', operation: 'list', years, next });

let answers: Partial<Record<SchoolYearRequestV1['operation'], () => SchoolYearResponseV1>>;
const requests: SchoolYearRequestV1[] = [];
const refreshYears = vi.fn(async () => undefined);
const asked = (operation: SchoolYearRequestV1['operation']) =>
  requests.filter((request) => request.operation === operation);
function open() {
  const scope = { year: 2026, years: [], refreshYears } as unknown as GradebookYearContextValue;
  return render(
    <GradebookYearContext.Provider value={scope}>
      <SchoolYearsSettingV1 />
    </GradebookYearContext.Provider>,
  );
}
beforeEach(() => {
  requests.length = 0;
  refreshYears.mockClear();
  vi.stubGlobal(
    'fetch',
    vi.fn<typeof fetch>(async (_input, options) => {
      const request = JSON.parse(String(options?.body)) as SchoolYearRequestV1;
      requests.push(request);
      return Response.json(answers[request.operation]!());
    }),
  );
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('Configurações › Ano letivo', () => {
  it('says from when the next year can be created, and what is missing for it', async () => {
    answers = {
      list: () => listed([y2026], { year: 2027, opensOn: '2026-12-17', open: false, pending: 0 }),
    };
    open();
    expect(await screen.findByText('23/02/2026 a 15/12/2026')).toBeTruthy();
    expect(screen.getByText('Em curso')).toBeTruthy();
    expect(screen.getByText('2027 pode ser criado a partir de 17/12/2026.')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Criar 2027' }).hasAttribute('disabled')).toBe(true);
    cleanup();
    answers = {
      list: () => listed([y2027, y2026], { year: 2028, opensOn: null, open: false, pending: 0 }),
    };
    open();
    expect(await screen.findByText('Para criar 2028, complete o calendário de 2027.')).toBeTruthy();
    expect(screen.getByText('Calendário incompleto')).toBeTruthy();
  });

  it('shows 31 December of each year until another day is saved, for that year alone', async () => {
    vi.setSystemTime('2026-12-26T12:00:00Z');
    let until: string | null = null;
    answers = {
      list: () =>
        listed([y2027, { ...y2026, listUntil: until }], {
          year: 2028,
          opensOn: null,
          open: false,
          pending: 0,
        }),
      'save-list-until': () => {
        until = '2027-01-15';
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'save-list-until',
          year: 2026,
          listUntil: until,
        };
      },
    };
    open();
    const field = (year: number) =>
      screen.getByLabelText<HTMLInputElement>(`Coletor lê a lista de alunos de ${year} até`);
    await screen.findByText('Calendário incompleto');
    expect([field(2026).value, field(2027).value]).toEqual(['2026-12-31', '2027-12-31']);
    expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull();
    // Only the list that is the school's roster stops with the classes.
    expect(screen.getAllByText(/quando as aulas terminam/u)).toHaveLength(1);
    fireEvent.change(field(2026), { target: { value: '2062-01-15' } });
    expect(screen.getByRole('button', { name: 'Salvar' }).hasAttribute('disabled')).toBe(true);
    fireEvent.change(field(2026), { target: { value: '2027-01-15' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    await waitFor(() => expect(screen.queryByRole('button', { name: 'Salvar' })).toBeNull());
    expect(asked('save-list-until')).toEqual([
      { contractVersion: 1, operation: 'save-list-until', year: 2026, listUntil: '2027-01-15' },
    ]);
    expect([field(2026).value, field(2027).value]).toEqual(['2027-01-15', '2027-12-31']);
  });

  it('creates the year after telling who is still to be checked, and takes the Centro to it', async () => {
    const user = userEvent.setup();
    let created = false;
    answers = {
      list: () =>
        created
          ? listed([y2027, y2026], { year: 2028, opensOn: null, open: false, pending: 0 })
          : listed([y2026], { year: 2027, opensOn: '2026-12-17', open: true, pending: 3 }),
      open: () => {
        created = true;
        return { contractVersion: 1, state: 'ready', operation: 'open', year: 2027 };
      },
    };
    open();
    await user.click(await screen.findByRole('button', { name: 'Criar 2027' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(within(dialog).getByText('3 alunos para conferir na Conciliação de 2026')).toBeTruthy();
    expect(asked('open')).toEqual([]);
    await user.click(within(dialog).getByRole('button', { name: 'Criar 2027' }));
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(asked('open')).toEqual([{ contractVersion: 1, operation: 'open', year: 2027 }]);
    expect(refreshYears).toHaveBeenCalledWith(2027);
    expect(await screen.findByText('Calendário incompleto')).toBeTruthy();
  });

  it.each([
    ['the answer was lost', 'unavailable'],
    ['somebody else created it first', 'not-yet'],
  ] as const)('ends as created when %s and the list already has the year', async (_, state) => {
    const user = userEvent.setup();
    let created = false;
    answers = {
      list: () =>
        created
          ? listed([y2027, y2026], { year: 2028, opensOn: null, open: false, pending: 0 })
          : listed([y2026], { year: 2027, opensOn: '2026-12-17', open: true, pending: 0 }),
      open: () => {
        created = true;
        return { contractVersion: 1, state };
      },
    };
    open();
    await user.click(await screen.findByRole('button', { name: 'Criar 2027' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Criar 2027' }),
    );
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(await screen.findByText('Calendário incompleto')).toBeTruthy();
    expect(asked('open')).toHaveLength(1);
  });

  it('removes a year only with its phrase typed and the box checked, counting again what changed', async () => {
    const user = userEvent.setup();
    let attempts = 0;
    answers = {
      list: () => listed([y2027, y2026], { year: 2028, opensOn: null, open: false, pending: 0 }),
      'preview-removal': () => ({
        contractVersion: 1,
        state: 'ready',
        operation: 'preview-removal',
        year: 2027,
        counts: COUNTS,
        previewRevision: REVISION,
        confirmationPhrase: 'EXCLUIR 2027',
      }),
      remove: () => {
        attempts += 1;
        return attempts === 1
          ? { contractVersion: 1, state: 'preview-changed' }
          : {
              contractVersion: 1,
              state: 'ready',
              operation: 'remove',
              year: 2027,
              deletedRows: 21,
              photoFilesLeft: 1,
            };
      },
    };
    open();
    await user.click(await screen.findByRole('button', { name: 'Excluir 2027' }));
    const dialog = await screen.findByRole('alertdialog');
    // What goes with the year, without the zeros.
    expect(await within(dialog).findByText('Contas do Portal')).toBeTruthy();
    expect(within(dialog).queryByText('Notas')).toBeNull();
    const remove = within(dialog).getByRole('button', { name: 'Excluir 2027' });
    expect(remove.hasAttribute('disabled')).toBe(true);
    await user.type(within(dialog).getByRole('textbox'), 'EXCLUIR 2027');
    expect(remove.hasAttribute('disabled')).toBe(true);
    await user.click(within(dialog).getByRole('checkbox'));
    await user.click(remove);
    expect(
      await within(dialog).findByText('Os dados mudaram depois da conferência. Confira de novo.'),
    ).toBeTruthy();
    expect(asked('preview-removal')).toHaveLength(2);
    await waitFor(() => expect(remove.hasAttribute('disabled')).toBe(false));
    await user.click(remove);
    await waitFor(() => expect(screen.queryByRole('alertdialog')).toBeNull());
    expect(asked('remove').at(-1)).toMatchObject({
      year: 2027,
      previewRevision: REVISION,
      confirmationPhrase: 'EXCLUIR 2027',
      understandsIrreversible: true,
    });
    expect(refreshYears).toHaveBeenCalled();
    expect(screen.getByText(/1 foto não saiu do\s+armazenamento/u)).toBeTruthy();
  });

  it('tells why a year with grades stays', async () => {
    const user = userEvent.setup();
    answers = {
      list: () => listed([y2026], { year: 2027, opensOn: null, open: false, pending: 0 }),
      'preview-removal': () => ({ contractVersion: 1, state: 'has-grades' }),
    };
    open();
    await user.click(await screen.findByRole('button', { name: 'Excluir 2026' }));
    expect(await screen.findByText('Este ano já tem notas e não pode ser excluído.')).toBeTruthy();
  });
});

describe('the request of the school years', () => {
  it('takes a malformed answer as nothing confirmed', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => Response.json({ contractVersion: 1, state: 'ready' })),
    );
    expect(await requestSchoolYearV1({ contractVersion: 1, operation: 'list' })).toEqual({
      contractVersion: 1,
      state: 'unavailable',
    });
  });

  it('tells the pages that the Banco changed when a year was removed or may have been', async () => {
    const changes: string[] = [];
    const unsubscribe = subscribeLiveChangesV1((domain) => changes.push(domain));
    // No answer from the server: the removal may have happened.
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new Error('offline'))),
    );
    await requestSchoolYearV1({ contractVersion: 1, operation: 'preview-removal', year: 2027 });
    expect(changes).toEqual([]);
    await requestSchoolYearV1({
      contractVersion: 1,
      operation: 'remove',
      year: 2027,
      previewRevision: REVISION,
      confirmationPhrase: 'EXCLUIR 2027',
      understandsIrreversible: true,
    });
    expect(changes).toEqual(['gradebook']);
    unsubscribe();
  });
});
