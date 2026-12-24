import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import type {
  ReconciliationListItemV1,
  ReconciliationResponseV1,
} from '../../shared/student-identity/reconciliation-v1';
import { StudentReconciliationV1 } from '../../src/features/student-portal-admin/accounts/student-reconciliation-v1';
import type { ReconciliationClientV1 } from '../../src/features/student-portal-admin/shared/reconciliation-client-v1';
import { publishBancoYearV1 } from '../../src/platform/banco-year-v1';
import {
  recountReconciliationPendingV1,
  useReconciliationPendingCountV1,
} from '../../src/platform/reconciliation-pending-v1';

afterEach(() => {
  cleanup();
  publishBancoYearV1(null);
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const context = {
  generation: '11111111-1111-4111-8111-111111111111',
  revision: 1,
  nameSource: 'report' as const,
  relationAvailable: true,
};
const base = { contractVersion: 1 as const, state: 'ready' as const, context };
type Person = Extract<ReconciliationListItemV1, { kind: 'person' }>;
const person = (
  index: number,
  reconciliation: Person['reconciliation'],
  name = 'SYNTHETIC PERSON ' + index,
): Person => ({
  kind: 'person',
  studentUid: '22222222-2222-4222-8222-' + String(index).padStart(12, '0'),
  academicStudentId: index,
  academicYear: 2026,
  name,
  relationName: name,
  classId: 7,
  classLabel: 'SYNTHETIC CLASS',
  version: 1,
  reconciliation,
  possibleSamePerson: false,
});
const page = (items: Person[], nextCursor: string | null): ReconciliationResponseV1 => ({
  ...base,
  operation: 'list',
  items,
  nextCursor,
});
const catalog = (): ReconciliationResponseV1 => ({
  ...base,
  operation: 'catalog',
  classes: [],
  reportClasses: [],
});
const mount = (request: ReconciliationClientV1['request']) =>
  render(
    <StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite={false} />,
  );

/** So many students waiting. As on the server, a cursor holds only for the same request, the number of
 * rows included, and only until the next decision. */
function schoolV1(total: number) {
  let revision = 1;
  let waiting = Array.from({ length: total }, (_, index) => person(index + 1, 'without-report'));
  const asked: (readonly [limit: number, first: boolean])[] = [];
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    const ready = { ...base, context: { ...context, revision } };
    if (input.operation === 'catalog') return catalog();
    if (input.operation === 'pending-count')
      return { ...base, context: undefined, operation: 'pending-count', pending: waiting.length };
    if (input.operation === 'detail')
      return {
        ...ready,
        operation: 'detail',
        selectedObservationId: null,
        sources: [],
        candidates: [],
        history: [],
        removable: true,
      };
    if (input.operation === 'remove-student') {
      waiting = waiting.filter((row) => row.studentUid !== input.studentUid);
      revision += 1;
      return {
        contractVersion: 1,
        state: 'committed',
        context: { ...context, revision },
        operationId: '33333333-3333-4333-8333-333333333333',
      };
    }
    if (input.operation !== 'list') throw new Error('Synthetic operations only');
    const { cursor, ...filter } = input;
    asked.push([input.limit, cursor === null]);
    const query = JSON.stringify([filter, revision]);
    const from = cursor ? JSON.parse(cursor) : { query, row: 0 };
    if (from.query !== query) return { contractVersion: 1, state: 'conflict' };
    const row = from.row + input.limit;
    return {
      ...ready,
      operation: 'list',
      items: waiting.slice(from.row, row),
      nextCursor: row < waiting.length ? JSON.stringify({ query, row }) : null,
    };
  });
  return {
    client: { request },
    asked,
    /** Somebody else settles something meanwhile. */
    decideElsewhere: () => {
      revision += 1;
    },
  };
}
async function removeV1(name: string) {
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  await user.click(screen.getByText(name));
  await user.click(await screen.findByText('Excluir aluno lançado por engano'));
  const dialog = await screen.findByRole('alertdialog');
  await user.click(within(dialog).getByRole('button', { name: 'Excluir' }));
  await screen.findByText('Aluno excluído.');
}

const listCursors = (request: ReturnType<typeof vi.fn<ReconciliationClientV1['request']>>) =>
  request.mock.calls
    .map(([input]) => input)
    .flatMap((input) => (input.operation === 'list' ? [input.cursor] : []));

it('lists the pending rows of one request, and the next page only on "Carregar mais"', async () => {
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog') return catalog();
    if (input.operation !== 'list') throw new Error('Synthetic reads only');
    return input.cursor
      ? page([person(2, 'review-required')], null)
      : page([person(1, 'pending')], 'a');
  });
  mount(request);
  // The server lists only what the side column counts (the pending-count rule): one request.
  expect(await screen.findByText('1 pendência carregada')).toBeTruthy();
  expect(screen.getByText('SYNTHETIC PERSON 1')).toBeTruthy();
  expect(listCursors(request)).toEqual([null]);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Carregar mais' }));
  expect(await screen.findByText('SYNTHETIC PERSON 2')).toBeTruthy();
  expect(screen.getByText('2 pendências carregadas')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Carregar mais' })).toBeNull();
  expect(listCursors(request)).toEqual([null, 'a']);
});

it('the first list comes with its rows, and what stands under it only after it', async () => {
  let answer!: (response: ReconciliationResponseV1) => void;
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog')
      return {
        ...base,
        operation: 'catalog',
        classes: [{ id: 7, label: '7A', stage: 7 }],
        reportClasses: [
          {
            id: 'synthetic-report-class',
            label: '7A 2026 - MATUTINO',
            shift: 'MATUTINO',
            stageLabel: 'SYNTHETIC STAGE',
            classId: 7,
            reviewRequired: false,
          },
        ],
      };
    if (input.operation === 'automatic-report')
      return {
        ...base,
        context: undefined,
        operation: 'automatic-report',
        report: {
          observedAt: '2026-10-29T12:07:00Z',
          changedAt: '2026-10-29T12:07:00Z',
          outcome: 'applied',
          rows: 1,
          counts: null,
          differences: ['Turma sem vínculo.'],
          invalid: [],
        },
      };
    return new Promise((resolve) => {
      answer = resolve;
    });
  });
  render(<StudentReconciliationV1 client={{ request }} year={2026} classId={null} canWrite />);
  await waitFor(() => expect(request).toHaveBeenCalledTimes(3));
  await act(async () => undefined);
  const under = () => [
    screen.queryByRole('button', { name: /^Ligações de turmas/u }),
    screen.queryByRole('region', { name: 'Relatório automático do Coletor' }),
  ];
  expect(under()).toEqual([null, null]);
  // What could be painted: the page after each change to it.
  const empty: string[] = [];
  const watch = new MutationObserver(() => {
    if (screen.queryByRole('grid') && !screen.queryByText('SYNTHETIC PERSON 1'))
      empty.push(document.body.textContent);
  });
  watch.observe(document.body, { childList: true, subtree: true });
  answer(page([person(1, 'pending')], null));
  await screen.findByText('SYNTHETIC PERSON 1');
  watch.disconnect();
  expect(empty).toEqual([]);
  expect(under()).not.toContain(null);
});

it('a next page that fails keeps the rows on screen, and is asked for again', async () => {
  let failing = true;
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog') return catalog();
    if (input.operation !== 'list') throw new Error('Synthetic reads only');
    if (!input.cursor) return page([person(1, 'pending')], 'a');
    if (failing) throw new Error('SYNTHETIC PAGE FAILED');
    return page([person(2, 'pending')], null);
  });
  mount(request);
  const user = userEvent.setup();
  await user.click(await screen.findByRole('button', { name: 'Carregar mais' }));
  expect((await screen.findByRole('alert')).textContent).toBe('SYNTHETIC PAGE FAILED');
  expect(screen.getByText('SYNTHETIC PERSON 1')).toBeTruthy();
  failing = false;
  await user.click(screen.getByRole('button', { name: 'Carregar mais' }));
  expect(await screen.findByText('SYNTHETIC PERSON 2')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(listCursors(request)).toEqual([null, 'a', 'a']);
});

it('a next page that no longer holds is read again from the start, with what was on screen', async () => {
  const { client, asked, decideElsewhere } = schoolV1(60);
  render(<StudentReconciliationV1 client={client} year={2026} classId={null} canWrite={false} />);
  await screen.findByText('SYNTHETIC PERSON 50');
  decideElsewhere();
  await userEvent.setup().click(screen.getByText('Carregar mais'));
  expect(await screen.findByText('SYNTHETIC PERSON 60')).toBeTruthy();
  expect(screen.getByText('SYNTHETIC PERSON 1')).toBeTruthy();
  expect(screen.queryByRole('alert')).toBeNull();
  expect(asked).toEqual([
    [50, true],
    [50, false],
    [100, true],
  ]);
});

it('after a decision the list goes on from where it was, and starts over on another search', async () => {
  const { client, asked } = schoolV1(104);
  render(<StudentReconciliationV1 client={client} year={2026} classId={null} canWrite />);
  for (const last of [50, 100]) {
    await screen.findByText(`SYNTHETIC PERSON ${last}`);
    fireEvent.click(screen.getByText('Carregar mais'));
  }
  await screen.findByText('SYNTHETIC PERSON 104');
  asked.length = 0;
  await removeV1('SYNTHETIC PERSON 90');
  expect(await screen.findByText('103 pendências carregadas')).toBeTruthy();
  expect(screen.queryByText('SYNTHETIC PERSON 90')).toBeNull();
  expect(screen.getByText('SYNTHETIC PERSON 1')).toBeTruthy();
  expect(screen.getByText('SYNTHETIC PERSON 104')).toBeTruthy();
  expect(asked).toEqual([
    [52, true],
    [52, false],
  ]);
  fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'x' } });
  await waitFor(() => expect(asked.at(-1)).toEqual([50, true]));
});

it('the count of the tab follows a decision at once, and the focus goes to the next student', async () => {
  const { client } = schoolV1(3);
  publishBancoYearV1(2026);
  await recountReconciliationPendingV1(client);
  const count = renderHook(() => useReconciliationPendingCountV1());
  expect(count.result.current).toBe(3);
  render(<StudentReconciliationV1 client={client} year={2026} classId={null} canWrite />);
  await screen.findByText('SYNTHETIC PERSON 2');
  const focused: (string | null)[] = [];
  const note = ({ target }: FocusEvent) => focused.push((target as HTMLElement).textContent);
  document.addEventListener('focusin', note, true);
  await removeV1('SYNTHETIC PERSON 2');
  await waitFor(() => expect(count.result.current).toBe(2));
  // Whoever decided goes on from the next student: the notice does not call them back to the top.
  await waitFor(() => expect(focused.at(-1)).toContain('SYNTHETIC PERSON 3'));
  expect(focused).not.toContain('Aluno excluído.');
  document.removeEventListener('focusin', note, true);
});

it('keeps the rows while another class or search is read, never saying meanwhile that none was found', async () => {
  let answer!: (response: ReconciliationResponseV1) => void;
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog') return catalog();
    if (input.operation !== 'list') throw new Error('Synthetic reads only');
    if (!input.search && input.classId === null) return page([person(1, 'pending')], null);
    return new Promise((resolve) => {
      answer = resolve;
    });
  });
  const client = { request };
  const view = (classId: number | null) => (
    <StudentReconciliationV1 client={client} year={2026} classId={classId} canWrite={false} />
  );
  const { rerender } = render(view(null));
  await screen.findByText('SYNTHETIC PERSON 1');
  rerender(view(7));
  await waitFor(() => expect(listCursors(request)).toHaveLength(2));
  expect(screen.getByText('SYNTHETIC PERSON 1')).toBeTruthy();
  await act(async () => answer(page([], null)));
  expect(screen.getByText('Nenhuma pendência encontrada.')).toBeTruthy();
  await userEvent.setup().type(screen.getByRole('searchbox'), 'x');
  await waitFor(() => expect(listCursors(request)).toHaveLength(3));
  expect(screen.getByText('Carregando…')).toBeTruthy();
  await act(async () => answer(page([person(2, 'pending')], null)));
  expect(await screen.findByText('SYNTHETIC PERSON 2')).toBeTruthy();
});

it('does not declare an empty list or zero count while the list is unresolved, or after a failure', async () => {
  let fail!: (error: Error) => void;
  const waiting = new Promise<ReconciliationResponseV1>((_, reject) => {
    fail = reject;
  });
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog') return catalog();
    if (input.operation !== 'list') throw new Error('Synthetic reads only');
    return waiting;
  });
  mount(request);
  await waitFor(() => expect(listCursors(request)).toEqual([null]));
  expect(screen.getByText('Carregando…')).toBeTruthy();
  expect(screen.queryByText('Nenhuma pendência encontrada.')).toBeNull();
  expect(screen.queryByText('0 pendências carregadas')).toBeNull();
  await act(async () => {
    fail(new Error('SYNTHETIC READ FAILED'));
  });
  expect(await screen.findByRole('alert')).toBeTruthy();
  expect(screen.queryByText('Nenhuma pendência encontrada.')).toBeNull();
  expect(screen.queryByText('0 pendências carregadas')).toBeNull();
  // The way out is beside the message.
  const list = within(screen.getByRole('region', { name: 'Pendências' }));
  fireEvent.click(list.getByRole('button', { name: 'Tentar novamente' }));
  await waitFor(() => expect(listCursors(request)).toEqual([null, null]));
});

it('shows a verified empty pending result', async () => {
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog') return catalog();
    if (input.operation !== 'list') throw new Error('Synthetic reads only');
    return page([], null);
  });
  mount(request);
  expect(await screen.findByText('Nenhuma pendência encontrada.')).toBeTruthy();
  expect(screen.getByText('0 pendências carregadas')).toBeTruthy();
  expect(screen.queryByRole('grid', { name: 'Pendências de conciliação' })).toBeNull();
  expect(listCursors(request)).toEqual([null]);
});

it('resets pending rows and opaque cursor for search and class changes, keeping both filters', async () => {
  const request = vi.fn<ReconciliationClientV1['request']>(async (input) => {
    if (input.operation === 'catalog') return catalog();
    if (input.operation !== 'list') throw new Error('Synthetic reads only');
    if (input.classId === 7)
      return page([person(4, 'missing-current-report', 'SYNTHETIC CLASS PENDING')], null);
    if (input.search === 'match')
      return input.cursor
        ? page([person(3, 'pending', 'SYNTHETIC MATCH NEXT')], null)
        : page([person(2, 'pending', 'SYNTHETIC MATCH')], 'search-page');
    return page([person(1, 'pending')], 'old-page');
  });
  const client = { request };
  const view = render(
    <StudentReconciliationV1 client={client} year={2026} classId={null} canWrite={false} />,
  );
  await screen.findByText('SYNTHETIC PERSON 1');
  const user = userEvent.setup();
  await user.type(screen.getByRole('searchbox', { name: 'Buscar aluno ou pendência' }), 'match');
  expect(await screen.findByText('SYNTHETIC MATCH')).toBeTruthy();
  expect(screen.queryByText('SYNTHETIC PERSON 1')).toBeNull();
  expect(screen.getByText('1 pendência carregada')).toBeTruthy();
  await user.click(screen.getByRole('button', { name: 'Carregar mais' }));
  expect(await screen.findByText('SYNTHETIC MATCH NEXT')).toBeTruthy();
  const filtered = request.mock.calls
    .map(([input]) => input)
    .filter((input) => input.operation === 'list' && input.search === 'match');
  expect(filtered.map((input) => (input.operation === 'list' ? input.cursor : undefined))).toEqual([
    null,
    'search-page',
  ]);
  view.rerender(
    <StudentReconciliationV1 client={client} year={2026} classId={7} canWrite={false} />,
  );
  expect(await screen.findByText('SYNTHETIC CLASS PENDING')).toBeTruthy();
  expect(screen.queryByText('SYNTHETIC MATCH')).toBeNull();
  expect(request.mock.calls.map(([input]) => input).at(-1)).toMatchObject({
    operation: 'list',
    cursor: null,
    classId: 7,
    search: 'match',
  });
  expect(
    request.mock.calls.every(([input]) =>
      ['catalog', 'list', 'automatic-report'].includes(input.operation),
    ),
  ).toBe(true);
});
