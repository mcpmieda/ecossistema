import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentReconciliationV1 } from '../../src/features/student-portal-admin/accounts/student-reconciliation-v1';
import {
  PreparedReportV1,
  ReportValidationErrorsV1,
} from '../../src/features/gradebook/import/student-report-import-v1';
import {
  createReconciliationClientV1,
  type PreparedReconciliationV1,
} from '../../src/features/student-portal-admin/shared/reconciliation-client-v1';
import { PortalClientErrorV1 } from '../../src/features/student-portal/shared/transport-v1';
import type {
  ReconciliationRequestV1,
  ReconciliationResponseV1,
} from '../../shared/student-identity/reconciliation-v1';

const uid = '12690000-0000-4000-8000-000000000001';
const uid2 = '12690000-0000-4000-8000-000000000005';
const candidateUid = '12690000-0000-4000-8000-000000000006';
const sourceId = '12690000-0000-4000-8000-000000000002';
const sourceId2 = '12690000-0000-4000-8000-000000000007';
const batchId = '12690000-0000-4000-8000-000000000003';
const observationId2 = '12690000-0000-4000-8000-000000000008';
const context = {
  generation: '12690000-0000-4000-8000-000000000004',
  revision: 1,
  nameSource: 'report' as const,
  relationAvailable: true,
};
const longName = 'S'.repeat(300);
const longSourceName = 'R'.repeat(300);
function deferredV1<T>() {
  let resolve!: (value: T | PromiseLike<T>) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((nextResolve, nextReject) => {
    resolve = nextResolve;
    reject = nextReject;
  });
  return { promise, resolve, reject };
}
const prepare: PreparedReconciliationV1 = {
  contractVersion: 1,
  state: 'ready',
  operation: 'prepare',
  context,
  batchId,
  batchState: 'preparing',
  expiresAt: '2099-01-01T00:00:00Z',
  differences: [],
  counts: { rows: 1, linked: 1, pending: 0 },
};
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('Relatório e aba Alunos', () => {
  it('mostra pessoa sem conta e pendência sem UID, carregando histórico somente ao abrir', async () => {
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: null,
            sources: [],
            candidates: [],
            history: [],
          };
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [
            {
              kind: 'person',
              studentUid: uid,
              academicStudentId: 1,
              academicYear: 2026,
              name: 'Pessoa Sem Conta',
              relationName: 'Pessoa Sem Conta',
              classId: 7,
              classLabel: '7A',
              version: 1,
              reconciliation: 'without-report',
              possibleSamePerson: false,
            },
            {
              kind: 'external',
              id: 'synthetic-pending',
              sourceId,
              batchId,
              name: 'Pessoa Externa',
              classLabel: '7A',
              reason: 'no_match',
              expiresAt: null,
              warning: false,
              sourceRow: 2,
            },
          ],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    await screen.findByText('Pessoa Sem Conta');
    expect(screen.getByText('Pessoa Externa')).toBeTruthy();
    expect(screen.getAllByRole('columnheader').map((column) => column.textContent)).toEqual([
      'Aluno',
      'Turma',
      'Prazo',
    ]);
    // The state is told with the name: it is read along with the button that opens the row.
    expect(
      screen.getByRole('button', {
        name: 'Pessoa Sem Conta',
        description: 'Sem registro Smecel',
      }),
    ).toBeTruthy();
    expect(request.mock.calls.some(([input]) => input.operation === 'detail')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Pessoa Sem Conta' }));
    await waitFor(() =>
      expect(
        request.mock.calls.some(
          ([input]) => input.operation === 'detail' && input.studentUid === uid,
        ),
      ).toBe(true),
    );
    expect(screen.queryByRole('button', { name: 'Acesso ao Portal' })).toBeNull();
  });
  it('preserva o foco da busca quando a consulta automática falha', async () => {
    const user = userEvent.setup();
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list' && input.search)
          throw new Error('Busca sintética indisponível.');
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    const search = await screen.findByRole('searchbox', { name: 'Buscar aluno ou pendência' });
    await user.type(search, 'teste');
    expect((await screen.findByRole('alert')).textContent).toBe('Busca sintética indisponível.');
    expect(document.activeElement).toBe(search);
  });
  it('lista todos os erros de nascimento como texto, com aluno e turma destacados', () => {
    render(
      <ReportValidationErrorsV1
        errors={[
          {
            sourceRow: 2,
            name: '<img src=x onerror=alert(1)>',
            classLabel: '7A',
            field: 'birthDate',
            reason: 'nascimento ausente.',
          },
          {
            sourceRow: 9,
            name: 'Pessoa Sintética com Nome Longo',
            classLabel: '8B',
            field: 'birthDate',
            reason: 'nascimento inválido.',
          },
        ]}
      />,
    );
    expect(screen.getByText('<img src=x onerror=alert(1)> — 7A').tagName).toBe('STRONG');
    expect(screen.getByText('Pessoa Sintética com Nome Longo — 8B').tagName).toBe('STRONG');
    expect(screen.getByText('Linha 9')).toBeTruthy();
    expect(document.querySelector('img')).toBeNull();
  });
  it('permite escolher dados de uma única matrícula em revisão sem preparar outro relatório', async () => {
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'list',
            context,
            nextCursor: null,
            items: [
              {
                kind: 'person',
                studentUid: uid,
                academicStudentId: 1,
                academicYear: 2026,
                name: 'Nome Sintético do Relatório',
                relationName: 'Nome Sintético da Relação',
                classId: 7,
                classLabel: '7A',
                version: 2,
                reconciliation: 'review-required',
                possibleSamePerson: false,
              },
            ],
          };
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: batchId,
            sources: [
              {
                id: sourceId,
                observationId: batchId,
                name: 'Nome Sintético Corrigido',
                classLabel: '7A',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: '00123',
                studentUid: uid,
                version: 2,
                decisionId: sourceId,
                reviewRequired: false,
              },
            ],
            candidates: [],
            history: [],
          };
        if (input.operation === 'select-observation') return prepare;
        return { contractVersion: 1, state: 'committed', context, operationId: batchId };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.click(await screen.findByRole('button', { name: 'Nome Sintético do Relatório' }));
    expect(await screen.findByText('Relação: Nome Sintético da Relação')).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Usar estes dados' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar decisão' }));
    await waitFor(() =>
      expect(request.mock.calls.some(([input]) => input.operation === 'apply')).toBe(true),
    );
    const mutations = request.mock.calls
      .map(([input]) => input)
      .filter(
        (input) => !['catalog', 'list', 'detail', 'automatic-report'].includes(input.operation),
      );
    expect(mutations.map((input) => input.operation)).toEqual(['select-observation', 'apply']);
    expect(mutations[0]).toMatchObject({ studentUid: uid, observationId: batchId });
  });
  it('descarta a resposta atrasada da lista anterior quando a busca muda', async () => {
    const firstList = deferredV1<ReconciliationResponseV1>();
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list' && !input.search) return firstList.promise;
        if (input.operation === 'list')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'list',
            context,
            nextCursor: null,
            items: [
              {
                kind: 'person',
                studentUid: uid2,
                academicStudentId: 2,
                academicYear: 2026,
                name: 'Pessoa Atual',
                relationName: 'Relação Atual',
                classId: 8,
                classLabel: '8B',
                version: 1,
                reconciliation: 'pending',
                possibleSamePerson: false,
              },
            ],
          };
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.change(await screen.findByRole('searchbox', { name: 'Buscar aluno ou pendência' }), {
      target: { value: 'atual' },
    });
    await waitFor(() =>
      expect(
        request.mock.calls.some(
          ([current]) => current.operation === 'list' && current.search === 'atual',
        ),
      ).toBe(true),
    );
    expect(await screen.findByText('Pessoa Atual')).toBeTruthy();
    await act(async () => {
      firstList.resolve({
        contractVersion: 1,
        state: 'ready',
        operation: 'list',
        context,
        nextCursor: null,
        items: [
          {
            kind: 'person',
            studentUid: uid,
            academicStudentId: 1,
            academicYear: 2026,
            name: 'Pessoa Atrasada',
            relationName: 'Relação Atrasada',
            classId: 7,
            classLabel: '7A',
            version: 1,
            reconciliation: 'pending',
            possibleSamePerson: false,
          },
        ],
      });
      await firstList.promise;
      await Promise.resolve();
    });
    await waitFor(() => {
      expect(screen.getByText('Pessoa Atual')).toBeTruthy();
      expect(screen.queryByText('Pessoa Atrasada')).toBeNull();
    });
  });
  it.each([
    { button: 'Rejeitar', action: 'reject' as const },
    { button: 'Liberar rejeição', action: 'release' as const },
  ])('envia a decisão %s para a pendência selecionada', async ({ button, action }) => {
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'list',
            context,
            nextCursor: null,
            items: [
              {
                kind: 'person',
                studentUid: uid,
                academicStudentId: 1,
                academicYear: 2026,
                name: 'Pessoa para Decisão',
                relationName: 'Pessoa para Decisão',
                classId: 7,
                classLabel: '7A',
                version: 2,
                reconciliation: 'pending',
                possibleSamePerson: false,
              },
            ],
          };
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: null,
            sources: [
              {
                id: sourceId,
                observationId: batchId,
                name: 'Registro Externo',
                classLabel: '7A',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: null,
                studentUid: null,
                version: 4,
                decisionId: null,
                reviewRequired: false,
              },
            ],
            candidates: [{ studentUid: candidateUid, name: longName, classLabel: '7A' }],
            history: [],
          };
        if (input.operation === 'resolve')
          return {
            contractVersion: 1,
            state: 'committed',
            context,
            operationId: '12690000-0000-4000-8000-000000000021',
          };
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.click(await screen.findByRole('button', { name: 'Pessoa para Decisão' }));
    fireEvent.change(
      await screen.findByRole('combobox', { name: 'Aluno da Relação para Registro Externo' }),
      { target: { value: candidateUid } },
    );
    const candidateDescription = screen.getByText(`${longName} - 7A`, { selector: 'p' });
    expect(candidateDescription.className).toContain('break-words');
    const candidateSelect = screen.getByRole('combobox', {
      name: 'Aluno da Relação para Registro Externo',
    });
    expect(candidateSelect.getAttribute('aria-describedby')).toBe(candidateDescription.id);
    fireEvent.change(candidateSelect, { target: { value: '' } });
    expect(screen.queryByText(`${longName} - 7A`, { selector: 'p' })).toBeNull();
    fireEvent.change(candidateSelect, { target: { value: candidateUid } });
    fireEvent.click(screen.getByRole('button', { name: button }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    await waitFor(() =>
      expect(
        request.mock.calls.some(
          ([input]) =>
            input.operation === 'resolve' &&
            input.action === action &&
            input.studentUid === candidateUid,
        ),
      ).toBe(true),
    );
    expect(request.mock.calls.find(([input]) => input.operation === 'resolve')?.[0]).toMatchObject({
      sourceId,
      studentUid: candidateUid,
      action,
      expectedLinkVersion: 4,
      revertsDecisionId: null,
    });
  });
  it('mantém foco na entrada, no cancelamento e no alerta após recarregar um conflito de CAS', async () => {
    const user = userEvent.setup();
    const reloadList = deferredV1<void>();
    let listReads = 0;
    const resolvePayloads: ReconciliationRequestV1[] = [];
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list') {
          if (++listReads === 2) await reloadList.promise;
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'list',
            context,
            nextCursor: null,
            items: [
              {
                kind: 'person',
                studentUid: uid,
                academicStudentId: 1,
                academicYear: 2026,
                name: 'Pessoa em Revisão',
                relationName: 'Pessoa em Revisão',
                classId: 7,
                classLabel: '7A',
                version: 3,
                reconciliation: 'review-required',
                possibleSamePerson: false,
              },
            ],
          };
        }
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: batchId,
            sources: [
              {
                id: sourceId,
                observationId: batchId,
                name: 'Registro Revisado',
                classLabel: '7A',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: null,
                studentUid: uid,
                version: 7,
                decisionId: sourceId,
                reviewRequired: true,
              },
            ],
            candidates: [],
            history: [],
          };
        if (input.operation === 'resolve') {
          resolvePayloads.push(structuredClone(input));
          return { contractVersion: 1, state: 'conflict' };
        }
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    await user.click(await screen.findByRole('button', { name: 'Pessoa em Revisão' }));
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: 'Pessoa em Revisão' }));
    await screen.findByRole('button', { name: 'Confirmar vínculo' });
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Voltar aos alunos' }));
    await user.keyboard('{Enter}');
    const student = await screen.findByRole('button', { name: 'Pessoa em Revisão' });
    await waitFor(() => expect(document.activeElement).toBe(student));
    await user.keyboard('{Enter}');
    const trigger = await screen.findByRole('button', { name: 'Confirmar vínculo' });
    await user.click(trigger);
    expect(document.activeElement).toBe(screen.getByRole('alertdialog'));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Confirmar' }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Cancelar' }));
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard('{Enter}');
    expect(document.activeElement).toBe(screen.getByRole('alertdialog'));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
    expect(document.activeElement).toBe(trigger);
    await user.keyboard('{Enter}');
    await user.tab();
    await user.keyboard('{Enter}');
    await waitFor(() =>
      expect(
        request.mock.calls.some(
          ([input]) => input.operation === 'resolve' && input.action === 'confirm',
        ),
      ).toBe(true),
    );
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Dados alterados. Confira novamente.',
    );
    await act(async () => {
      reloadList.resolve();
      await reloadList.promise;
    });
    await screen.findByRole('button', { name: 'Pessoa em Revisão' });
    await waitFor(() => expect(document.activeElement).toBe(screen.getByRole('alert')));
    await user.tab();
    expect(document.activeElement).toBe(
      screen.getByRole('region', { name: 'Pendências de conciliação' }),
    );
    expect(resolvePayloads).toEqual([
      expect.objectContaining({
        operation: 'resolve',
        action: 'confirm',
        sourceId,
        studentUid: uid,
        expectedLinkVersion: 7,
        revertsDecisionId: null,
      }),
    ]);
    expect(screen.queryByRole('button', { name: 'Voltar aos alunos' })).toBeNull();
  });
  it('repete a mesma resolução depois de uma resposta perdida sem trocar o payload', async () => {
    let resolves = 0;
    const resolvePayloads: ReconciliationRequestV1[] = [];
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'list',
            context,
            nextCursor: null,
            items: [
              {
                kind: 'person',
                studentUid: uid,
                academicStudentId: 1,
                academicYear: 2026,
                name: 'Pessoa com Retry',
                relationName: 'Pessoa com Retry',
                classId: 7,
                classLabel: '7A',
                version: 2,
                reconciliation: 'pending',
                possibleSamePerson: false,
              },
            ],
          };
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: null,
            sources: [
              {
                id: sourceId,
                observationId: batchId,
                name: 'Registro para Retry',
                classLabel: '7A',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: null,
                studentUid: null,
                version: 3,
                decisionId: null,
                reviewRequired: false,
              },
            ],
            candidates: [{ studentUid: candidateUid, name: 'Aluno Retry', classLabel: '7A' }],
            history: [],
          };
        if (input.operation === 'resolve') {
          resolvePayloads.push(structuredClone(input));
          if (++resolves === 1) throw new Error('Resposta perdida');
        }
        if (input.operation === 'resolve')
          return {
            contractVersion: 1,
            state: 'committed',
            context,
            operationId: '12690000-0000-4000-8000-000000000022',
          };
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.click(await screen.findByRole('button', { name: 'Pessoa com Retry' }));
    fireEvent.change(
      await screen.findByRole('combobox', { name: 'Aluno da Relação para Registro para Retry' }),
      { target: { value: candidateUid } },
    );
    fireEvent.click(screen.getByRole('button', { name: 'Vincular' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Confirmar' }));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Resposta não confirmada. Tente novamente.',
    );
    fireEvent.click(screen.getByRole('button', { name: 'Repetir mesma solicitação' }));
    await waitFor(() =>
      expect(request.mock.calls.filter(([input]) => input.operation === 'resolve')).toHaveLength(2),
    );
    expect(resolvePayloads).toHaveLength(2);
    expect(resolvePayloads[0]).toEqual(resolvePayloads[1]);
    expect(resolvePayloads[0]).toMatchObject({
      operation: 'resolve',
      action: 'associate',
      sourceId,
      studentUid: candidateUid,
      expectedLinkVersion: 3,
      revertsDecisionId: null,
    });
  });
  it('mantém nomes longos e permite escolher outra observação inteira já ligada da mesma pessoa', async () => {
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'list')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'list',
            context,
            nextCursor: null,
            items: [
              {
                kind: 'person',
                studentUid: uid,
                academicStudentId: 1,
                academicYear: 2026,
                name: longName,
                relationName: 'Relação ' + longName,
                classId: 7,
                classLabel: '7A',
                version: 2,
                reconciliation: 'review-required',
                possibleSamePerson: true,
              },
            ],
          };
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: batchId,
            sources: [
              {
                id: sourceId,
                observationId: batchId,
                name: longSourceName,
                classLabel: '7A',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: null,
                studentUid: uid,
                version: 2,
                decisionId: sourceId,
                reviewRequired: false,
              },
              {
                id: sourceId2,
                observationId: observationId2,
                name: `${longSourceName} B`,
                classLabel: '7B',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: null,
                studentUid: uid,
                version: 2,
                decisionId: sourceId2,
                reviewRequired: false,
              },
            ],
            candidates: [],
            history: [],
          };
        if (input.operation === 'select-observation') return prepare;
        return { contractVersion: 1, state: 'committed', context, operationId: batchId };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.click(await screen.findByRole('button', { name: longName }));
    expect((await screen.findAllByText(longName)).length).toBeGreaterThan(0);
    expect(await screen.findByText(`${longSourceName} — 7A`)).toBeTruthy();
    expect(screen.getByText(`${longSourceName} B — 7B`)).toBeTruthy();
    // Compared with the Relação, whose name is another, and the second with the data in use.
    expect(screen.getAllByText('Nome diferente')).toHaveLength(2);
    expect(screen.getByText('22/03/2013', { selector: '[data-tone="success"]' })).toBeTruthy();
    fireEvent.click((await screen.findAllByRole('button', { name: 'Usar estes dados' }))[1]!);
    await waitFor(() =>
      expect(
        request.mock.calls.some(
          ([input]) =>
            input.operation === 'select-observation' &&
            input.studentUid === uid &&
            input.observationId === observationId2,
        ),
      ).toBe(true),
    );
  });
  it('aplica numa chamada só e repete o mesmo pedido depois de uma resposta perdida', async () => {
    const request = vi
      .fn(async (_input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => ({
        contractVersion: 1,
        state: 'committed',
        context,
        operationId: 'synthetic-operation',
      }))
      .mockRejectedValueOnce(new Error('Resposta perdida'));
    const onCommitted = vi.fn();
    render(
      <PreparedReportV1
        prepared={prepare}
        year={2026}
        client={{ request }}
        onCommitted={onCommitted}
        onStale={vi.fn()}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar relatório' }));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Resposta não confirmada. Tente novamente.',
    );
    expect(onCommitted).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar relatório' }));
    await waitFor(() => expect(onCommitted).toHaveBeenCalledTimes(1));
    expect(request.mock.calls.map(([input]) => input.operation)).toEqual(['apply', 'apply']);
    expect(request.mock.calls[1]![0]).toEqual(request.mock.calls[0]![0]);
  });
  it('o que venceu ou mudou volta para ser preparado, sem insistir', async () => {
    const request = vi.fn(async (): Promise<ReconciliationResponseV1> => ({
      contractVersion: 1,
      state: 'expired',
    }));
    const [onCommitted, onStale] = [vi.fn(), vi.fn()];
    render(
      <PreparedReportV1
        prepared={prepare}
        year={2026}
        client={{ request }}
        onCommitted={onCommitted}
        onStale={onStale}
      />,
    );
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar relatório' }));
    await waitFor(() =>
      expect(onStale.mock.calls).toEqual([['Prazo encerrado. Prepare novamente.']]),
    );
    expect(onCommitted).not.toHaveBeenCalled();
    expect(request).toHaveBeenCalledTimes(1);
  });
  it('transporte mantém bytes e chave idempotente na repetição técnica e exige no-store', async () => {
    const bodies: string[] = [];
    const fetcher = vi.fn(async (_path: string, init: RequestInit) => {
      bodies.push(String(init.body));
      if (bodies.length === 1) throw new Error('Resposta perdida');
      return new Response(
        JSON.stringify({ contractVersion: 1, state: 'committed', context, operationId: batchId }),
        { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } },
      );
    });
    const client = createReconciliationClientV1({ fetch: fetcher });
    await client.request({
      contractVersion: 1,
      academicYear: 2026,
      operation: 'apply',
      generation: context.generation,
      expectedRevision: 1,
      batchId,
      idempotencyKey: uid,
      confirmDifferences: true,
    });
    expect(bodies[0]).toBe(bodies[1]);
    expect(fetcher.mock.calls[0]![1]).toMatchObject({
      credentials: 'same-origin',
      cache: 'no-store',
    });
  });
  it('Retry-After inválido numa falha ambígua não impede a única repetição técnica', async () => {
    const fetcher = vi.fn(async () =>
      fetcher.mock.calls.length === 1
        ? new Response('<html>erro</html>', {
            status: 502,
            headers: { 'Content-Type': 'text/html', 'Retry-After': 'logo' },
          })
        : new Response(
            JSON.stringify({
              contractVersion: 1,
              state: 'committed',
              context,
              operationId: batchId,
            }),
            { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } },
          ),
    );
    const client = createReconciliationClientV1({ fetch: fetcher });
    await expect(
      client.request({
        contractVersion: 1,
        academicYear: 2026,
        operation: 'apply',
        generation: context.generation,
        expectedRevision: 1,
        batchId,
        idempotencyKey: uid,
        confirmDifferences: true,
      }),
    ).resolves.toMatchObject({ state: 'committed' });
    expect(fetcher).toHaveBeenCalledTimes(2);
  });
});

describe('Somente no Smecel', () => {
  it('marks a report row without a link (source_review)', async () => {
    const reason = 'source_review';
    const button = 'Somente no Smecel';
    const smecelOnly = true;
    const state = 'Revisão necessária';
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'catalog',
            context,
            classes: [],
            reportClasses: [],
          };
        if (input.operation === 'detail')
          return {
            contractVersion: 1,
            state: 'ready',
            operation: 'detail',
            context,
            selectedObservationId: null,
            sources: [
              {
                id: sourceId,
                observationId: batchId,
                name: 'Aluno só do Smecel',
                classLabel: '6D',
                birthDate: '2013-03-22',
                filiation1: null,
                inep: null,
                studentUid: null,
                version: 1,
                decisionId: null,
                reviewRequired: true,
              },
            ],
            candidates: [],
            history: [],
          };
        if (input.operation === 'smecel-only')
          return {
            contractVersion: 1,
            state: 'committed',
            context,
            operationId: '12690000-0000-4000-8000-000000000031',
          };
        return {
          contractVersion: 1,
          state: 'ready',
          operation: 'list',
          context,
          nextCursor: null,
          items: [
            {
              kind: 'external',
              id: sourceId,
              sourceId,
              batchId,
              name: 'Aluno só do Smecel',
              classLabel: '6D',
              reason,
              expiresAt: null,
              warning: false,
              sourceRow: null,
            },
          ],
        };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    expect(await screen.findByText(state)).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Aluno só do Smecel' }));
    fireEvent.click(await screen.findByRole('button', { name: button }));
    await waitFor(() =>
      expect(
        request.mock.calls.find(([input]) => input.operation === 'smecel-only')?.[0],
      ).toMatchObject({
        sourceId,
        smecelOnly,
        generation: context.generation,
        expectedRevision: context.revision,
      }),
    );
  });
});

describe('Conciliação: leituras e gravações', () => {
  const pendingPerson = {
    kind: 'person' as const,
    studentUid: uid,
    academicStudentId: 1,
    academicYear: 2026 as const,
    name: 'SYNTHETIC PENDING PERSON',
    relationName: 'SYNTHETIC PENDING PERSON',
    classId: null,
    classLabel: null,
    version: 1,
    reconciliation: 'pending' as const,
    possibleSamePerson: false,
  };
  const ready = { contractVersion: 1 as const, state: 'ready' as const, context };
  const catalogResponse: ReconciliationResponseV1 = {
    ...ready,
    operation: 'catalog',
    classes: [{ id: 7, label: '7A', stage: 7 }],
    reportClasses: [
      {
        id: 'synthetic-report-class',
        label: 'SYNTHETIC REPORT CLASS',
        shift: 'MATUTINO',
        stageLabel: '7º Ano',
        classId: 7,
        reviewRequired: false,
      },
    ],
  };
  const listResponse: ReconciliationResponseV1 = {
    ...ready,
    operation: 'list',
    nextCursor: null,
    items: [pendingPerson],
  };
  const count = (request: ReturnType<typeof vi.fn>, operation: string) =>
    request.mock.calls.filter(([input]) => input.operation === operation).length;

  it('keeps a decision in flight when the class changes, and reads the catalog once', async () => {
    const decision = deferredV1<ReconciliationResponseV1>();
    let decisionSignal: AbortSignal | undefined;
    const request = vi.fn(async (input: ReconciliationRequestV1, signal?: AbortSignal) => {
      if (input.operation === 'catalog') return catalogResponse;
      if (input.operation === 'list') return listResponse;
      decisionSignal = signal;
      return decision.promise;
    });
    // One client for the screen, as the page keeps it.
    const client = { request };
    const view = (classId: number | null) => (
      <StudentReconciliationV1 client={client} year={2026} classId={classId} canWrite />
    );
    const { rerender } = render(view(null));
    fireEvent.click(await screen.findByRole('tab', { name: 'Relação' }));
    await waitFor(() => expect(decisionSignal).toBeDefined());
    rerender(view(7));
    await waitFor(() => expect(count(request, 'list')).toBe(2));
    await screen.findByRole('button', { name: 'SYNTHETIC PENDING PERSON' });
    expect(decisionSignal!.aborted).toBe(false);
    expect(count(request, 'catalog')).toBe(1);
    // The new list read ended, the decision did not: no second copy of it can be sent.
    expect(screen.queryByRole('button', { name: 'Repetir mesma solicitação' })).toBeNull();
    expect(screen.getByText('Carregando…')).toBeTruthy();
    expect(count(request, 'name-source')).toBe(1);
    await act(async () =>
      decision.resolve({ contractVersion: 1, state: 'committed', context, operationId: batchId }),
    );
    await waitFor(() => expect(count(request, 'list')).toBe(3));
    expect(screen.queryByText('Resposta não confirmada. Tente novamente.')).toBeNull();
    // "Atualizar" and a committed decision read the catalog again.
    expect(count(request, 'catalog')).toBe(2);
  });

  it('an unconfirmed decision can still be repeated after another student is opened', async () => {
    let lost = true;
    const sent: ReconciliationRequestV1[] = [];
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog') return catalogResponse;
        if (input.operation === 'list') return listResponse;
        if (input.operation === 'detail')
          return {
            ...ready,
            operation: 'detail',
            selectedObservationId: null,
            sources: [],
            candidates: [],
            history: [],
          };
        if (!('idempotencyKey' in input)) throw new Error('Leitura fora do teste');
        sent.push(structuredClone(input));
        if (lost) throw new Error('Resposta perdida');
        return { contractVersion: 1, state: 'committed', context, operationId: batchId };
      },
    );
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.click(await screen.findByRole('tab', { name: 'Relação' }));
    await screen.findByRole('button', { name: 'Repetir mesma solicitação' });
    fireEvent.click(screen.getByRole('button', { name: 'SYNTHETIC PENDING PERSON' }));
    await screen.findByRole('button', { name: 'Voltar aos alunos' });
    // The screen waits for that decision: without its button there would be no way out.
    expect(screen.getByRole('alert').textContent).toBe('Resposta não confirmada. Tente novamente.');
    lost = false;
    fireEvent.click(screen.getByRole('button', { name: 'Repetir mesma solicitação' }));
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(sent[1]).toEqual(sent[0]);
    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Repetir mesma solicitação' })).toBeNull(),
    );
  });

  it('says a transport failure in words, and a failed list keeps the class links', async () => {
    let failList = true;
    const request = vi.fn(async (input: ReconciliationRequestV1) => {
      if (input.operation === 'catalog') return catalogResponse;
      if (input.operation === 'list' && failList) throw new PortalClientErrorV1('network-error');
      return listResponse;
    });
    // One client for the screen, as the page keeps it.
    const client = { request };
    const view = (classId: number | null) => (
      <StudentReconciliationV1 client={client} year={2026} classId={classId} canWrite />
    );
    const { rerender } = render(view(null));
    expect((await screen.findByRole('alert')).textContent).toBe(
      'Consulta indisponível. Tente novamente.',
    );
    expect(screen.queryByText('network-error')).toBeNull();
    failList = false;
    rerender(view(7));
    expect(await screen.findByRole('button', { name: 'SYNTHETIC PENDING PERSON' })).toBeTruthy();
    expect(screen.getByText('Ligações de turmas')).toBeTruthy();
    expect(count(request, 'catalog')).toBe(1);
  });

  it('a row that waits for its classes says when they could not be read, and reads them again', async () => {
    const waiting: ReconciliationResponseV1 = {
      ...ready,
      operation: 'list',
      nextCursor: null,
      items: [
        {
          kind: 'external',
          id: `${batchId}:2`,
          sourceId: null,
          batchId,
          name: 'SYNTHETIC WAITING ROW',
          classLabel: '7A',
          reason: 'awaiting_relation',
          expiresAt: '2099-01-01T00:00:00Z',
          warning: false,
          sourceRow: 2,
        },
      ],
    };
    const pendingClass = {
      id: `pending:${batchId}:0`,
      label: 'SYNTHETIC WAITING CLASS',
      shift: 'MATUTINO',
      stageLabel: '7º Ano',
      classId: 7,
      reviewRequired: false,
    };
    let failCatalog = true;
    const request = vi.fn(async (input: ReconciliationRequestV1) => {
      if (input.operation === 'catalog') {
        if (failCatalog) throw new PortalClientErrorV1('network-error');
        return { ...catalogResponse, reportClasses: [pendingClass] } as ReconciliationResponseV1;
      }
      if (input.operation === 'activate-pending')
        return { ...prepare, operation: 'activate-pending' as const };
      if (input.operation === 'automatic-report')
        return { ...ready, operation: 'automatic-report' as const, report: null };
      return waiting;
    });
    render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
    fireEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC WAITING ROW' }));
    const again = await screen.findByRole('button', { name: 'Tentar novamente' });
    expect(screen.getByRole('status').textContent).toBe('Ligações de turmas indisponíveis.');
    failCatalog = false;
    fireEvent.click(again);
    expect(await screen.findByText('Aguardando confirmação das turmas.')).toBeTruthy();
    expect(screen.getByText('SYNTHETIC WAITING CLASS')).toBeTruthy();
    // The row stayed open meanwhile, and the list was not read again for it.
    expect(count(request, 'list')).toBe(1);
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar turmas e preparar' }));
    expect(await screen.findByText('Relatório de 2026 preparado — 1 registros.')).toBeTruthy();
  });

  it('a prepared decision never shows in another row opened meanwhile', async () => {
    const decision = deferredV1<ReconciliationResponseV1>();
    const other = { ...pendingPerson, studentUid: uid2, name: 'SYNTHETIC OTHER PERSON' };
    const request = vi.fn(
      async (input: ReconciliationRequestV1): Promise<ReconciliationResponseV1> => {
        if (input.operation === 'catalog') return catalogResponse;
        if (input.operation === 'list')
          return { ...listResponse, items: [pendingPerson, other] } as ReconciliationResponseV1;
        if (input.operation === 'select-observation') return decision.promise;
        return {
          ...ready,
          operation: 'detail',
          selectedObservationId: null,
          sources: [
            {
              id: sourceId,
              observationId: batchId,
              name: 'SYNTHETIC SOURCE',
              classLabel: '7A',
              birthDate: '2013-03-22',
              filiation1: null,
              inep: null,
              studentUid: uid,
              version: 1,
              decisionId: null,
              reviewRequired: false,
            },
          ],
          candidates: [],
          history: [],
        };
      },
    );
    const client = { request };
    const view = (classId: number | null) => (
      <StudentReconciliationV1 client={client} year={2026} classId={classId} canWrite />
    );
    const { rerender } = render(view(null));
    fireEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC PENDING PERSON' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Usar estes dados' }));
    // Another class closes the row with its decision still on the way; another row is opened.
    rerender(view(7));
    await waitFor(() => expect(count(request, 'list')).toBe(2));
    fireEvent.click(await screen.findByRole('button', { name: 'SYNTHETIC OTHER PERSON' }));
    await screen.findByRole('heading', { name: 'SYNTHETIC OTHER PERSON' });
    await screen.findByText('SYNTHETIC SOURCE — 7A');
    await act(async () => decision.resolve(prepare));
    expect(screen.queryByText(/preparad[ao]/)).toBeNull();
    expect(screen.getByText('SYNTHETIC SOURCE — 7A')).toBeTruthy();
  });
});
