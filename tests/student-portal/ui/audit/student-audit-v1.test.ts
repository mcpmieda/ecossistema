import { AccountOpenContextV1 } from '../../../../src/features/student-portal-admin/shared/account-open-v1';
import { enterDateV1 } from '../settings/date-input-v1';
import { createElement } from 'react';
import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { StudentAuditV1 } from '../../../../src/features/student-portal-admin/audit/student-audit-v1';
import {
  operationsMockV1,
  opIdV1,
  opJsonV1,
  OP_META_V1,
  OP_ACCOUNT_V1,
  OP_CLASS_V1,
} from '../overview/fixtures-v1';
import { controlledContinuousObserverV1 } from '../continuous-observer-v1';
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const SCHOOL = { kind: 'school', academicYear: 2026 } as const;
const details = () => screen.getAllByRole('button', { name: /^Detalhes: / });
const listed = () => screen.findAllByRole('button', { name: /^Detalhes: / });
const choosePeriod = (name: string) => fireEvent.click(screen.getByRole('tab', { name }));
const audits = (mock: ReturnType<typeof operationsMockV1>) =>
  mock.queries.filter((query) => query.operation === 'audit');
describe('audit filters and restricted detail interface', () => {
  it('keeps raw IP out of list; detail needs write capability and disappears when it changes', async () => {
    const mock = operationsMockV1();
    const view = render(createElement(StudentAuditV1, mock.props));
    const [first] = await listed();
    expect(document.body.textContent).not.toContain('192.0.2.*');
    expect(document.body.textContent).not.toContain('192.0.2.42');
    fireEvent.click(first!);
    await screen.findByText('192.0.2.42');
    view.rerender(createElement(StudentAuditV1, { ...mock.props, canWrite: false }));
    expect(await screen.findAllByRole('listitem')).toHaveLength(4);
    expect(document.body.textContent).not.toContain('192.0.2.42');
    expect(screen.queryByRole('button', { name: /^Detalhes/ })).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });
  it('applies São Paulo interval only after validation and preserves event/result filters in cursor pages', async () => {
    const observer = controlledContinuousObserverV1();
    const user = userEvent.setup();
    // Keep keyboard/date validation independent of table volume. Small responses are valid
    // under the unchanged 100-row request limit; the full 105-row boundary is tested below.
    const source = operationsMockV1({ count: 3 });
    const mock = operationsMockV1({
      query: (query) =>
        query.contractVersion === 1 && query.operation === 'audit'
          ? source.client.query({ ...query, page: { ...query.page, limit: 2 } }).then(opJsonV1)
          : undefined,
    });
    render(createElement(StudentAuditV1, { ...mock.props, scope: OP_CLASS_V1 }));
    await listed();
    choosePeriod('Datas');
    await enterDateV1(user, 'Desde', '2026-09-14');
    await enterDateV1(user, 'Até', '2026-09-13');
    const before = audits(mock).length;
    expect(await screen.findByText(/Confira a ordem das datas/)).toBeTruthy();
    expect(audits(mock)).toHaveLength(before);
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(screen.queryByText(/Confira a ordem das datas/)).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Todos os eventos Evento' }));
    await user.click(await screen.findByRole('option', { name: 'Sessão encerrada' }));
    await user.click(screen.getByRole('row', { name: 'Concluído' }));
    choosePeriod('Datas');
    await enterDateV1(user, 'Desde', '2026-01-01');
    await waitFor(() =>
      expect(mock.queries.at(-1)).toMatchObject({
        operation: 'audit',
        scope: OP_CLASS_V1,
        from: '2026-01-01T03:00:00Z',
        event: 'session-revoked',
        result: 'success',
      }),
    );
    await waitFor(() => expect(observer.isObserving()).toBe(true));
    expect(details()).toHaveLength(2);
    await act(async () => observer.intersect());
    await waitFor(() => expect(details()).toHaveLength(3));
    expect(mock.queries.at(-1)).toMatchObject({
      from: '2026-01-01T03:00:00Z',
      event: 'session-revoked',
      result: 'success',
      page: { limit: 100 },
    });
    expect(mock.queries.at(-1)!.page.cursor).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
  }, 20_000);
  it('"Até" includes the whole chosen day, and no time is asked', async () => {
    const user = userEvent.setup();
    const mock = operationsMockV1({ count: 3 });
    render(createElement(StudentAuditV1, { ...mock.props, scope: OP_CLASS_V1 }));
    await listed();
    choosePeriod('Datas');
    expect(screen.queryByRole('spinbutton', { name: /^hora/ })).toBeNull();
    await enterDateV1(user, 'Até', '2026-11-03');
    await waitFor(() =>
      expect(mock.queries.at(-1)).toMatchObject({
        operation: 'audit',
        until: '2026-11-04T02:59:59.999Z',
      }),
    );
    expect(mock.writes).toHaveLength(0);
  }, 20_000);
  it('renders 100 audit events first and appends the final five only on demand', async () => {
    const observer = controlledContinuousObserverV1();
    const mock = operationsMockV1({ count: 105 });
    render(createElement(StudentAuditV1, { ...mock.props, scope: OP_CLASS_V1 }));
    const events = () => screen.getAllByText('Sessão encerrada', { selector: 'li > *' });
    expect(await screen.findByText('100+')).toBeTruthy();
    const first = events()[0]!;
    expect(events()).toHaveLength(100);
    await waitFor(() => expect(observer.isObserving()).toBe(true));
    expect(audits(mock)).toHaveLength(1);
    await act(async () => observer.intersect());
    await waitFor(() => expect(events()).toHaveLength(105));
    expect(screen.getByText('105')).toBeTruthy();
    expect(events()[0]).toBe(first);
    const queries = audits(mock);
    expect(queries).toHaveLength(2);
    expect(queries[1]).toMatchObject({ scope: OP_CLASS_V1, page: { limit: 100 } });
    expect(queries[1]!.page.cursor).toBeTruthy();
    expect(mock.writes).toHaveLength(0);
  });
  it('shows empty results without fake events and reports an authorization loss to the panel', async () => {
    let denied = false;
    const mock = operationsMockV1({
      query: (q) =>
        denied && q.operation === 'audit-detail'
          ? Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'forbidden' }, 403))
          : undefined,
    });
    const lost = vi.fn();
    render(createElement(StudentAuditV1, { ...mock.props, onAuthorizationLost: lost }));
    const [first] = await listed();
    denied = true;
    fireEvent.click(first!);
    await screen.findByText('Sem permissão para esta consulta.');
    // The panel removes every protected view on a lost authorization (authorizationAwareFetchV1).
    expect(lost).toHaveBeenCalledWith(expect.objectContaining({ state: 'forbidden' }));
    expect(document.body.textContent).not.toContain('192.0.2.');
  });
});

it('shows historical entities and opens the authorized account by its id, never by matching its name', async () => {
  const source = operationsMockV1({ count: 1 });
  const open = vi.fn();
  const mock = operationsMockV1({
    query: (query) =>
      query.contractVersion === 1 && query.operation === 'audit'
        ? source.client.query(query).then((response) => {
            if (response.state !== 'audit') throw new Error('synthetic-audit-response');
            return opJsonV1({
              ...response,
              items: response.items.map((item) => ({
                ...item,
                entities: {
                  actorName: 'SYNTHETIC OPERATOR',
                  subjectName: 'SYNTHETIC HISTORICAL NAME',
                  classId: 756001,
                  classLabel: 'SYNTHETIC HISTORICAL CLASS',
                },
              })),
            });
          })
        : undefined,
  });
  render(
    createElement(
      AccountOpenContextV1.Provider,
      { value: open },
      createElement(StudentAuditV1, { ...mock.props, scope: OP_CLASS_V1 }),
    ),
  );
  fireEvent.click((await listed())[0]!);
  const dialog = await screen.findByRole('dialog', { name: 'Sessão encerrada' });
  for (const text of ['SYNTHETIC HISTORICAL NAME', 'SYNTHETIC HISTORICAL CLASS'])
    expect(within(dialog).getByText(text)).toBeTruthy();
  expect(dialog.textContent).not.toMatch(/75600000-/);
  fireEvent.click(within(dialog).getByRole('button', { name: 'Fechar detalhe' }));
  fireEvent.click(
    await screen.findByRole('button', { name: 'Abrir ficha de SYNTHETIC HISTORICAL NAME' }),
  );
  // By the student, not by the list's class: an event may predate a class change (29/09/2026).
  expect(open).toHaveBeenCalledWith('75600000-0000-4000-8000-000000000001', {
    kind: 'school',
    academicYear: 2026,
  });
  expect(screen.getByText('SYNTHETIC OPERATOR')).toBeTruthy();
  expect(screen.getByText('SYNTHETIC HISTORICAL CLASS')).toBeTruthy();
  expect(mock.queries.find((query) => query.operation === 'audit')).toMatchObject({
    includeEntities: true,
  });
});

describe('the page and the record', () => {
  it('keeps the filters when another class is chosen, and no event of the one before', async () => {
    let waiting = false;
    const mock = operationsMockV1({
      query: () => (waiting ? new Promise<Response>(() => {}) : undefined),
    });
    const view = render(createElement(StudentAuditV1, { ...mock.props, scope: OP_CLASS_V1 }));
    await listed();
    fireEvent.click(screen.getByRole('row', { name: 'Concluído' }));
    await waitFor(() => expect(audits(mock)).toHaveLength(2));
    await waitFor(() => expect(screen.queryByText('Consultando auditoria…')).toBeNull());
    expect(details()).toHaveLength(4);
    waiting = true;
    const scope = { ...OP_CLASS_V1, classId: 756002 };
    view.rerender(createElement(StudentAuditV1, { ...mock.props, scope }));
    await waitFor(() =>
      expect(mock.queries.at(-1)).toMatchObject({ operation: 'audit', scope, result: 'success' }),
    );
    expect(screen.getByText('Consultando auditoria…')).toBeTruthy();
    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
  });
  it('reads the events once more after an action of the record, and the filters stay', async () => {
    const mock = operationsMockV1();
    const view = render(createElement(StudentAuditV1, { ...mock.props, refreshKey: 0 }));
    await listed();
    fireEvent.click(screen.getByRole('row', { name: 'Concluído' }));
    await waitFor(() => expect(audits(mock)).toHaveLength(2));
    await waitFor(() => expect(screen.queryByText('Consultando auditoria…')).toBeNull());
    view.rerender(createElement(StudentAuditV1, { ...mock.props, refreshKey: 1 }));
    // What was read stays in sight until the new answer.
    expect(screen.getAllByRole('listitem')).toHaveLength(4);
    await waitFor(() => expect(screen.queryByText('Consultando auditoria…')).toBeNull());
    expect(audits(mock)).toHaveLength(3);
    expect(audits(mock)[2]).toMatchObject({ scope: mock.props.scope, result: 'success' });
  });
  it('keeps the events in sight, out of reach, while others are read', async () => {
    let waiting = false;
    const mock = operationsMockV1({
      query: () => (waiting ? new Promise<Response>(() => {}) : undefined),
    });
    render(createElement(StudentAuditV1, { ...mock.props, scope: SCHOOL }));
    await listed();
    const region = screen.getByRole('region', { name: 'Eventos de auditoria' });
    expect(region.hasAttribute('inert')).toBe(false);
    waiting = true;
    choosePeriod('Hoje');
    expect(await screen.findByText('Consultando auditoria…')).toBeTruthy();
    expect(region.hasAttribute('inert')).toBe(true);
    expect(region.querySelectorAll('li')).toHaveLength(4);
  });
  it('says there is nothing only after reading, never while the next answer is on its way', async () => {
    let waiting = false;
    const mock = operationsMockV1({
      query: () => (waiting ? new Promise<Response>(() => {}) : undefined),
    });
    render(createElement(StudentAuditV1, { ...mock.props, scope: SCHOOL }));
    await listed();
    fireEvent.click(screen.getByRole('row', { name: 'Falhou' }));
    await screen.findByText('Nenhum evento com esses filtros.');
    waiting = true;
    fireEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    expect(await screen.findByText('Consultando auditoria…')).toBeTruthy();
    expect(screen.queryByText(/^Nenhum evento/)).toBeNull();
  });
  it('says whom an event with no account is about, and who did it', async () => {
    const event = (n: number, own: object, names: object = {}) => ({
      eventId: opIdV1(300 + n),
      at: new Date(Date.now() - n * 60_000).toISOString(),
      actorId: opIdV1(900),
      accountId: null,
      scope: SCHOOL,
      kind: 'settings-changed',
      result: 'success',
      requestId: opIdV1(1000 + n),
      version: 11,
      maskedIp: null,
      ...own,
      entities: {
        actorName: 'SYNTHETIC OPERATOR',
        subjectName: null,
        classId: null,
        classLabel: null,
        ...names,
      },
    });
    const items = [
      event(0, {}),
      event(1, { scope: { kind: 'shift', academicYear: 2026, shift: 'MATUTINO' } }),
      event(2, { kind: 'published', scope: OP_CLASS_V1 }, { classLabel: 'SYNTHETIC 6A' }),
      // A block in bulk whose account was gone: one student, never the school.
      event(3, { kind: 'blocked', result: 'failed' }),
      // An account removed since: its own sign-in keeps its name.
      event(
        4,
        { kind: 'login', scope: OP_ACCOUNT_V1, actorId: OP_ACCOUNT_V1.accountId },
        { actorName: null, subjectName: 'SYNTHETIC REMOVED' },
      ),
    ];
    const mock = operationsMockV1({
      query: () =>
        Promise.resolve(opJsonV1({ ...OP_META_V1, state: 'audit', items, nextCursor: null })),
    });
    render(createElement(StudentAuditV1, { ...mock.props, scope: SCHOOL }));
    const lines = (await screen.findAllByRole('listitem')).map((line) =>
      ['.pa-audit-line__subject', '.pa-audit-line__actor'].map(
        (part) => line.querySelector(part)?.textContent,
      ),
    );
    expect(lines).toEqual([
      ['Toda a escola', 'SYNTHETIC OPERATOR'],
      ['Turno Matutino', 'SYNTHETIC OPERATOR'],
      ['Toda a turmaSYNTHETIC 6A', 'SYNTHETIC OPERATOR'],
      ['Não registrado', 'SYNTHETIC OPERATOR'],
      ['SYNTHETIC REMOVED', 'Próprio aluno'],
    ]);
  });
  it('is one list inside the record, with no panel and no student in its lines', async () => {
    const mock = operationsMockV1();
    const view = render(createElement(StudentAuditV1, { ...mock.props, scope: SCHOOL }));
    await listed();
    expect(screen.getByRole('heading', { name: 'Auditoria' })).toBeTruthy();
    expect(screen.getAllByText('Não registrado')).toHaveLength(8);
    view.rerender(createElement(StudentAuditV1, mock.props));
    await waitFor(() => expect(mock.queries.at(-1)).toMatchObject({ scope: mock.props.scope }));
    await listed();
    expect(screen.queryByRole('heading', { name: 'Auditoria' })).toBeNull();
    // Only who did it: the record already says of whom these events are.
    expect(screen.getAllByText('Não registrado')).toHaveLength(4);
  });
});

describe('Auditoria read again by itself before the unavailable message (owner request 11/12/2026)', () => {
  const MESSAGE = 'Consulta indisponível. Tente novamente.';
  /** Answers the first reads of `operation` with `state`, then reads normally. */
  function failingFirst(operation: 'audit' | 'audit-detail', failures: number, state: string) {
    let asked = 0;
    const mock = operationsMockV1({
      count: 3,
      query: (query) =>
        query.operation === operation && asked++ < failures
          ? Promise.resolve(opJsonV1({ ...OP_META_V1, state }, state === 'forbidden' ? 403 : 503))
          : undefined,
    });
    return { mock, asked: () => asked };
  }
  const advance = (milliseconds: number) =>
    act(async () => {
      await vi.advanceTimersByTimeAsync(milliseconds);
    });
  afterEach(() => vi.useRealTimers());

  it('shows the list after one unavailable answer, without the message', async () => {
    vi.useFakeTimers();
    const { mock, asked } = failingFirst('audit', 1, 'unavailable');
    render(createElement(StudentAuditV1, mock.props));
    await advance(1999);
    expect(asked()).toBe(1);
    expect(screen.getByText('Consultando auditoria…')).toBeTruthy();
    expect(screen.queryByText(MESSAGE)).toBeNull();
    await advance(1);
    expect(asked()).toBe(2);
    expect(details()).toHaveLength(3);
    expect(screen.queryByText(MESSAGE)).toBeNull();
  });

  it('shows the message and the button after three unavailable answers, 2 s and 4 s apart', async () => {
    vi.useFakeTimers();
    const { mock, asked } = failingFirst('audit', 3, 'unavailable');
    render(createElement(StudentAuditV1, mock.props));
    await advance(2000);
    expect(asked()).toBe(2);
    await advance(3999);
    expect(asked()).toBe(2);
    expect(screen.queryByText(MESSAGE)).toBeNull();
    await advance(1);
    expect(asked()).toBe(3);
    expect(screen.getByText(MESSAGE)).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Tentar novamente' })).toBeTruthy();
  });

  it('shows a refusal at once, without asking again', async () => {
    vi.useFakeTimers();
    const { mock, asked } = failingFirst('audit', 1, 'forbidden');
    render(createElement(StudentAuditV1, mock.props));
    await advance(0);
    expect(screen.getByText('Sem permissão para esta consulta.')).toBeTruthy();
    await advance(60_000);
    expect(asked()).toBe(1);
  });

  it('opens the detail after one unavailable answer, without the message', async () => {
    vi.useFakeTimers();
    const { mock, asked } = failingFirst('audit-detail', 1, 'unavailable');
    render(createElement(StudentAuditV1, mock.props));
    await advance(0);
    fireEvent.click(details()[0]!);
    await advance(1999);
    expect(asked()).toBe(1);
    // What the list already said is there meanwhile.
    const dialog = screen.getByRole('dialog', { name: 'Sessão encerrada' });
    expect(within(dialog).getByText('Concluído')).toBeTruthy();
    expect(within(dialog).getByText('Consultando detalhe autorizado…')).toBeTruthy();
    await advance(1);
    expect(asked()).toBe(2);
    expect(screen.getByText('192.0.2.42')).toBeTruthy();
    expect(screen.queryByText(MESSAGE)).toBeNull();
  });
});
