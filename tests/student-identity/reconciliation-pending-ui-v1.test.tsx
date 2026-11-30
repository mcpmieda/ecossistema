import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import type {
  ReconciliationListItemV1,
  ReconciliationResponseV1,
} from '../../shared/student-identity/reconciliation-v1';
import { StudentReconciliationV1 } from '../../src/features/student-portal-admin/accounts/student-reconciliation-v1';
import type { ReconciliationClientV1 } from '../../src/features/student-portal-admin/shared/reconciliation-client-v1';
import { setupOperationsDomV1 } from '../student-portal/ui/overview/dom-v1';

beforeEach(setupOperationsDomV1);
afterEach(() => {
  cleanup();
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
const scope = { kind: 'school' as const, academicYear: 2026 as const };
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
  portal: 'without-portal',
  accountId: null,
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
  render(<StudentReconciliationV1 client={{ request }} scope={scope} canWrite={false} />);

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
  // The count can render a tick before the table rows (React Aria collection).
  expect(await screen.findByText('SYNTHETIC PERSON 1')).toBeTruthy();
  expect(listCursors(request)).toEqual([null]);
  await userEvent.setup().click(screen.getByRole('button', { name: 'Carregar mais' }));
  expect(await screen.findByText('SYNTHETIC PERSON 2')).toBeTruthy();
  expect(screen.getByText('2 pendências carregadas')).toBeTruthy();
  expect(screen.queryByRole('button', { name: 'Carregar mais' })).toBeNull();
  expect(listCursors(request)).toEqual([null, 'a']);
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
  const view = render(<StudentReconciliationV1 client={client} scope={scope} canWrite={false} />);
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
    <StudentReconciliationV1
      client={client}
      scope={{ kind: 'class', academicYear: 2026, classId: 7 }}
      canWrite={false}
    />,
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
