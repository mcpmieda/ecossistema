import { cleanup, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type {
  ReconciliationListItemV1,
  ReconciliationRequestV1,
  ReconciliationResponseV1,
} from '../../shared/student-identity/reconciliation-v1';
import { StudentReconciliationV1 } from '../../src/features/student-portal-admin/accounts/student-reconciliation-v1';
import { ReconciliationSurfaceV1 } from '../../src/features/student-portal-admin/reconciliation-surface-v1';
import {
  GradebookYearContext,
  type GradebookYearContextValue,
} from '../../src/platform/gradebook-year-context';
import { publishBancoYearV1 } from '../../src/platform/banco-year-v1';
import { useReconciliationPendingReaderV1 } from '../../src/platform/reconciliation-pending-v1';
import { opJsonV1 } from '../student-portal/ui/overview/fixtures-v1';

type DetailV1 = Extract<ReconciliationResponseV1, { operation: 'detail' }>;
type SourceV1 = DetailV1['sources'][number];
const YEAR = 2027;
const id = (value: number) => '20270000-0000-4000-8000-' + String(value).padStart(12, '0');
const [sourceId, uid, candidateUid] = [id(1), id(2), id(3)] as [string, string, string];
const context = {
  generation: id(4),
  revision: 5,
  nameSource: 'report' as const,
  relationAvailable: true,
};
const ready = { contractVersion: 1 as const, state: 'ready' as const, context };
const row: ReconciliationListItemV1 = {
  kind: 'external',
  id: sourceId,
  sourceId,
  batchId: id(6),
  name: 'SYNTHETIC ROW',
  classLabel: '8A 2027 - MATUTINO',
  reason: 'birth_conflict',
  expiresAt: null,
  warning: false,
  sourceRow: null,
};
const student: ReconciliationListItemV1 = {
  kind: 'person',
  studentUid: uid,
  academicStudentId: 1,
  academicYear: YEAR,
  name: 'SYNTHETIC STUDENT',
  relationName: 'SYNTHETIC STUDENT BEFORE',
  classId: 1,
  classLabel: '8A',
  version: 1,
  reconciliation: 'reconciled',
  possibleSamePerson: false,
};
const source = (change: Partial<SourceV1> = {}): SourceV1 => ({
  id: sourceId,
  observationId: id(7),
  name: 'SYNTHETIC ROW',
  classLabel: '8A 2027 - MATUTINO',
  birthDate: '2013-03-02',
  filiation1: 'SYNTHETIC GUARDIAN',
  inep: '111',
  studentUid: null,
  version: 0,
  decisionId: null,
  reviewRequired: false,
  smecelOnly: false,
  ...change,
});

function serverV1(
  items: (search: string) => ReconciliationListItemV1[],
  detail: Partial<Pick<DetailV1, 'sources' | 'candidates' | 'history'>> = {},
) {
  return vi.fn(async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
    switch (input.operation) {
      case 'automatic-report':
        return { ...ready, operation: 'automatic-report', report: null };
      case 'list':
        return { ...ready, operation: 'list', items: items(input.search), nextCursor: null };
      case 'detail':
        return {
          ...ready,
          operation: 'detail',
          selectedObservationId: id(7),
          sources: [source()],
          candidates: [],
          history: [],
          ...detail,
        };
      case 'new-student':
      case 'resolve':
        return {
          ...ready,
          operation: 'prepare',
          batchId: id(8),
          batchState: 'preparing',
          expiresAt: '2099-01-01T00:00:00Z',
          differences: [],
          counts: { rows: 1, linked: 0, newStudents: 1, pending: 0 },
        };
      case 'smecel-only':
      case 'apply':
        return { contractVersion: 1, state: 'committed', context, operationId: id(9) };
      default:
        throw new Error(`Unexpected ${input.operation}`);
    }
  });
}
const mount = (request: ReturnType<typeof serverV1>) =>
  render(<StudentReconciliationV1 client={{ request }} year={YEAR} classId={null} canWrite />);
const sent = (request: ReturnType<typeof serverV1>, operation: string) =>
  request.mock.calls.map(([input]) => input).filter((input) => input.operation === operation);

afterEach(cleanup);

describe('Conciliação de 2027: o relatório é a lista de alunos', () => {
  it('mostra o que ainda é preciso conferir, sem Relação nem prazo', async () => {
    const request = serverV1(() => [row]);
    mount(request);
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC ROW' }));
    await screen.findByRole('button', { name: 'É aluno novo' });
    await userEvent.click(screen.getByRole('button', { name: 'Voltar aos alunos' }));
    expect(await screen.findByText('Nascimento divergente')).toBeTruthy();
    expect(screen.queryByRole('columnheader', { name: 'Prazo' })).toBeNull();
    expect(screen.queryByText('Nome exibido')).toBeNull();
    // Every read is of 2027 (the server above refuses the catalog: there are no classes to link).
    expect(request.mock.calls.every(([input]) => input.academicYear === YEAR)).toBe(true);
  });

  it('mostra quem pode ser, com os dados, e vincula à pessoa escolhida', async () => {
    const request = serverV1(() => [row], {
      candidates: [
        {
          studentUid: candidateUid,
          name: 'SYNTHETIC BEFORE',
          classLabel: '7A 2026 - MATUTINO',
          birthDate: '2013-04-05',
          filiation1: null,
          inep: '222',
        },
      ],
    });
    mount(request);
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC ROW' }));
    const candidate = within((await screen.findAllByRole('listitem'))[0]!);
    expect(candidate.getByText('SYNTHETIC BEFORE — 7A 2026 - MATUTINO')).toBeTruthy();
    expect(candidate.getByText('05/04/2013')).toBeTruthy();
    expect(candidate.getByText('222')).toBeTruthy();
    await userEvent.click(candidate.getByRole('button', { name: 'Vincular a SYNTHETIC BEFORE' }));
    // The confirmation says who was chosen: twins and homonyms are side by side in the list.
    expect(
      within(screen.getByRole('alertdialog')).getByText(
        'com SYNTHETIC BEFORE — 7A 2026 - MATUTINO',
      ),
    ).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect(await screen.findByText(/Decisão preparada/u)).toBeTruthy();
    expect(sent(request, 'resolve')).toEqual([
      expect.objectContaining({
        academicYear: YEAR,
        action: 'associate',
        sourceId,
        studentUid: candidateUid,
        expectedLinkVersion: 0,
      }),
    ]);
  });

  it('é aluno novo: uma só confirmação, sem credenciais do Portal', async () => {
    const request = serverV1(() => [row]);
    mount(request);
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC ROW' }));
    await userEvent.click(await screen.findByRole('button', { name: 'É aluno novo' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Confirmar decisão' }));
    await waitFor(() => expect(sent(request, 'apply')).toHaveLength(1));
    expect(sent(request, 'new-student')).toEqual([
      expect.objectContaining({ academicYear: YEAR, sourceId }),
    ]);
    expect(sent(request, 'apply')[0]).toMatchObject({ academicYear: YEAR, batchId: id(8) });
    expect(sent(request, 'stage')).toHaveLength(0);
  });

  it('não estuda aqui: quem está na turma só sai depois de confirmar', async () => {
    const request = serverV1(() => [student], {
      sources: [source({ studentUid: uid, version: 1, decisionId: id(10) })],
    });
    mount(request);
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC STUDENT' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Não estuda aqui' }));
    expect(screen.queryByText(/^Relação:/u)).toBeNull();
    expect(screen.getByText('Sai da turma e perde o número da chamada.')).toBeTruthy();
    expect(sent(request, 'smecel-only')).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    await waitFor(() =>
      expect(sent(request, 'smecel-only')).toEqual([
        expect.objectContaining({ academicYear: YEAR, sourceId, smecelOnly: true }),
      ]),
    );
  });

  it('separar avisa que o aluno pode sair da turma', async () => {
    const linked = { studentUid: uid, version: 1, decisionId: id(10) };
    mount(serverV1(() => [student], { sources: [source(linked)] }));
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC STUDENT' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Separar' }));
    expect(
      screen.getByText('Pode sair da turma e perder o número da chamada e a conta do Portal.'),
    ).toBeTruthy();
  });

  it('uma decisão recusada volta à lista dizendo o motivo', async () => {
    const reason = 'O aluno já tem notas neste ano e não pode sair da turma.';
    const refusing = (refused: string, items: ReconciliationListItemV1, sources: SourceV1[]) => {
      const server = serverV1(() => [items], { sources });
      return vi.fn(async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> =>
        input.operation === refused
          ? { contractVersion: 1, state: 'conflict', reason }
          : server(input),
      );
    };
    mount(
      refusing('resolve', student, [source({ studentUid: uid, version: 1, decisionId: id(10) })]),
    );
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC STUDENT' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Separar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Confirmar' }));
    expect((await screen.findByRole('alert')).textContent).toBe(reason);
    expect(await screen.findByRole('button', { name: 'SYNTHETIC STUDENT' })).toBeTruthy();
    cleanup();
    // The same when it was already prepared and only its confirmation is refused.
    mount(refusing('apply', row, [source()]));
    await userEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC ROW' }));
    await userEvent.click(await screen.findByRole('button', { name: 'É aluno novo' }));
    await userEvent.click(await screen.findByRole('button', { name: 'Confirmar decisão' }));
    expect((await screen.findByRole('alert')).textContent).toBe(reason);
    expect(await screen.findByRole('button', { name: 'SYNTHETIC ROW' })).toBeTruthy();
  });

  it('a busca traz também quem já foi resolvido, e "Estuda aqui" desfaz', async () => {
    const request = serverV1(
      (search) => (search ? [{ ...student, reconciliation: 'smecel-only' }] : []),
      {
        sources: [source({ studentUid: uid, version: 1, smecelOnly: true })],
        history: ['operator', 'undone', 'operator'].map((reason, index) => ({
          id: id(20 + index),
          action: 'smecel-only',
          at: '2027-02-01T12:00:00.000Z',
          reason,
          version: 3 - index,
        })),
      },
    );
    mount(request);
    expect(await screen.findByText('Nenhuma pendência encontrada.')).toBeTruthy();
    await userEvent.type(screen.getByRole('searchbox'), 'student');
    expect(await screen.findByText('1 aluno encontrado')).toBeTruthy();
    expect(await screen.findByText('Não estuda aqui')).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'SYNTHETIC STUDENT' }));
    expect(await screen.findAllByText(/Não estuda aqui pelo operador$/u)).toHaveLength(2);
    expect(screen.getAllByText(/Não estuda aqui desfeito pelo operador$/u)).toHaveLength(1);
    await userEvent.click(await screen.findByRole('button', { name: 'Estuda aqui' }));
    await waitFor(() =>
      expect(sent(request, 'smecel-only')).toEqual([
        expect.objectContaining({ sourceId, smecelOnly: false }),
      ]),
    );
  });
});

describe('o ano da aba Conciliação', () => {
  const scope = (year: number | null, state: Partial<GradebookYearContextValue> = {}) =>
    ({
      year,
      loading: false,
      years: [],
      epoch: 0,
      failure: null,
      ...state,
    }) as unknown as GradebookYearContextValue;
  const years = async (value: GradebookYearContextValue) => {
    const read = new Set<number>();
    const fetcher = vi.fn(async (path: string, init: RequestInit) => {
      if (path === '/api/me')
        return opJsonV1({
          authenticated: true,
          identityKey: `synthetic-${crypto.randomUUID()}`,
          expiresAt: new Date(Date.now() + 3600_000).toISOString(),
          capabilities: ['platform.settings.read', 'area.painel-do-aluno'],
        });
      const input = JSON.parse(String(init.body));
      read.add(input.academicYear ?? input.year);
      return new Response(null, { status: 503 });
    });
    render(
      <GradebookYearContext.Provider value={value}>
        <ReconciliationSurfaceV1 fetcher={fetcher} />
      </GradebookYearContext.Provider>,
    );
    return { fetcher, read };
  };

  it('é o ano aberto no Banco; antes de 2026 não há o que mostrar, e a aba diz isso', async () => {
    const report = await years(scope(YEAR));
    await waitFor(() => expect(report.fetcher.mock.calls.length).toBeGreaterThan(2));
    expect([...report.read]).toEqual([YEAR]);
    cleanup();
    const before = await years(scope(2025));
    expect(
      screen.getByText('A Conciliação começa em 2026. Escolha outro ano no topo.'),
    ).toBeTruthy();
    expect(before.fetcher).not.toHaveBeenCalled();
  });

  it('diz quem falta conferir num ano seguinte, e abre esse ano', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async () =>
        opJsonV1({
          contractVersion: 1,
          state: 'ready',
          operation: 'pending-count',
          pending: 0,
          later: [{ academicYear: YEAR, pending: 3 }],
        }),
      ),
    );
    // The side column, which reads the count.
    const SideColumn = () => {
      useReconciliationPendingReaderV1(true, 'banco-de-notas:reconciliation');
      return null;
    };
    publishBancoYearV1(2026);
    render(<SideColumn />);
    const selectYear = vi.fn();
    await years(scope(2026, { selectYear }));
    expect(
      await screen.findByText('3 para conferir em 2027', undefined, { timeout: 5_000 }),
    ).toBeTruthy();
    await userEvent.click(screen.getByRole('button', { name: 'Abrir 2027' }));
    expect(selectYear).toHaveBeenCalledExactlyOnceWith(YEAR);
    publishBancoYearV1(null);
  });

  it.each([
    ['enquanto o ano não chega', { loading: true }],
    ['quando os anos não puderam ser lidos', { failure: 'SYNTHETIC FAILURE' }],
  ])('nada é lido %s', async (_, state) => {
    const { fetcher } = await years(scope(null, state));
    expect(document.body.textContent).toBe('');
    expect(fetcher).not.toHaveBeenCalled();
  });
});
