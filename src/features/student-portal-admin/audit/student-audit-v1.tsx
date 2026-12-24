import './student-audit-v1.css';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { ScrollText, ShieldCheck } from 'lucide-react';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskMoreV1,
  DeskV1,
} from '../../../shared/ui/desk-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { authorizationLostV1, type OperationsPropsV1 } from '../overview/operations-values-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import { ContinuousEndV1, useContinuousReadV1, useReadAgainV1 } from '../shared/continuous-read-v1';
import { PortalPanelV1 } from '../shared/panel-scope-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import { useSchoolDayV1 } from './audit-days-v1';
import { createAuditDetailV1, type AuditDetailStateV1 } from './audit-detail-v1';
import { AuditEventDetailV1 } from './audit-event-detail-v1';
import type { AuditEventV1 } from './audit-events-v1';
import {
  AuditFilterFieldsV1,
  auditQueryV1,
  countAuditFiltersV1,
  NO_AUDIT_FILTERS_V1,
} from './audit-filters-v1';
import { AuditListV1 } from './audit-list-v1';

/** The waits before the two silent repeats of an Auditoria read (owner request 11/12/2026). */
const AUDIT_RETRY_WAITS_MS_V1 = [2000, 4000];

/** Reads again by itself while the answer is only unavailable or a network failure, as the
 * publication does. Any other failure, and the third of these, goes to the screen. */
async function retryingReadV1<T>(read: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await read();
    } catch (error) {
      const wait = AUDIT_RETRY_WAITS_MS_V1[attempt];
      if (
        wait === undefined ||
        signal?.aborted ||
        !(error instanceof PortalClientErrorV1) ||
        !['network-error', 'unavailable'].includes(error.state)
      )
        throw error;
      await new Promise<void>((resolve) => {
        const timer = setTimeout(done, wait);
        function done() {
          clearTimeout(timer);
          signal?.removeEventListener('abort', done);
          resolve();
        }
        signal?.addEventListener('abort', done);
      });
      // A read given up while it waited ends with the failure it had, never with another request.
      if (signal?.aborted) throw error;
    }
  }
}

export function StudentAuditV1(props: Readonly<OperationsPropsV1>) {
  const { scope, identityKey, canWrite } = props;
  // A class keeps the filters already chosen; another student is another record.
  const student = scope.kind === 'account' ? scope.accountId : '';
  return <AuditBodyV1 key={identityKey + student + canWrite} {...props} />;
}

/** What was chosen, and what of it already counts: a date typed digit by digit waits a moment. */
function useAuditFiltersV1(today: string) {
  const [filters, setFilters] = useState(NO_AUDIT_FILTERS_V1);
  const [settled, setSettled] = useState(filters);
  useEffect(() => {
    const timer = setTimeout(() => setSettled(filters), 250);
    return () => clearTimeout(timer);
  }, [filters]);
  const wanted = useMemo(() => auditQueryV1(settled, today), [settled, today]);
  // Dates out of order ask for nothing: the last question stands.
  const [asked, setAsked] = useState('{}');
  if (wanted && JSON.stringify(wanted) !== asked) setAsked(JSON.stringify(wanted));
  return {
    filters,
    asked,
    invalid: !wanted,
    change: (next: typeof filters, typing = false) => {
      setFilters(next);
      if (!typing) setSettled(next);
    },
  };
}

/** The events asked for, page after page. The ones on screen stay until the next ones arrive, but
 * never under the name of another class. */
function useAuditEventsV1(
  { client, scope, refreshKey, onAuthorizationLost }: Readonly<OperationsPropsV1>,
  asked: string,
) {
  const scopeKey = settingsScopeKeyV1(scope);
  const load = useCallback(
    async (cursor: string | undefined, signal: AbortSignal) => {
      const response = await retryingReadV1(
        () =>
          client.query(
            {
              contractVersion: 1,
              operation: 'audit',
              includeEntities: true,
              includeChanges: true,
              scope,
              page: { limit: 100, ...(cursor ? { cursor } : {}) },
              ...(JSON.parse(asked) as ReturnType<typeof auditQueryV1>),
            },
            signal,
          ),
        signal,
      );
      if (
        response.state !== 'audit' ||
        new Set(response.items.map((e) => e.eventId)).size !== response.items.length ||
        (scope.kind === 'account' &&
          response.items.some((e) => e.accountId !== scope.accountId.toLowerCase()))
      )
        throw new PortalClientErrorV1('invalid-response');
      return response;
    },
    [client, scopeKey, asked],
  );
  const read = useContinuousReadV1(load, 'eventId', onAuthorizationLost);
  useReadAgainV1(refreshKey, read.reloadNow);
  const { state } = read.state;
  const ready = read.state.state === 'ready' ? read.state.data : null;
  const [last, setLast] = useState({ scopeKey, page: ready });
  if (state !== 'loading' && last.page !== ready) setLast({ scopeKey, page: ready });
  const held = state === 'loading' && last.scopeKey === scopeKey ? last.page : null;
  return {
    read,
    reading: state === 'loading' || state === 'idle',
    data: ready ?? (held?.items.length ? held : null),
  };
}

/** The event opened over the page, with what only its own reading brings. */
function useAuditDetailV1({
  client,
  scope,
  canWrite,
  onAuthorizationLost,
}: Readonly<OperationsPropsV1>) {
  const [opened, setOpened] = useState<AuditEventV1 | null>(null);
  const [detail, setDetail] = useState<AuditDetailStateV1>({ state: 'idle' });
  const reader = useMemo(
    () =>
      createAuditDetailV1(
        {
          canWrite,
          client: {
            ...client,
            query: (input, signal) => retryingReadV1(() => client.query(input, signal), signal),
          },
        },
        setDetail,
      ),
    [client, canWrite],
  );
  useEffect(() => () => reader.clear(), [reader]);
  useEffect(() => {
    if (detail.state === 'error' && authorizationLostV1(detail.error))
      onAuthorizationLost?.(detail.error);
  }, [detail, onAuthorizationLost]);
  const canReload = useRetryReadyV1(detail.state === 'error' ? detail.retryAt : 0);
  const open = useCallback(
    (event: AuditEventV1) => {
      setOpened(event);
      void reader.open(scope, event.eventId);
    },
    [reader, settingsScopeKeyV1(scope)],
  );
  const dialog = opened ? (
    <AuditEventDetailV1
      event={opened}
      detail={detail}
      canReload={canReload}
      onReload={() => open(opened)}
      onClose={() => {
        setOpened(null);
        reader.clear();
      }}
    />
  ) : null;
  return { open, dialog };
}

/** The list or, in its place, why there is nothing to show. */
function AuditEventsV1({
  events: { read, data, reading },
  filtered,
  ...list
}: Readonly<
  { events: ReturnType<typeof useAuditEventsV1>; filtered: boolean } & Pick<
    ComponentProps<typeof AuditListV1>,
    'today' | 'view' | 'record' | 'onOpen'
  >
>) {
  // Stable callbacks and a memoized end keep the list's memo effective.
  const latestRead = useRef(read);
  latestRead.current = read;
  const loadMore = useCallback(() => latestRead.current.loadMore(), []);
  const retry = useCallback(() => latestRead.current.reload(), []);
  const endFailed = Boolean(read.refreshError);
  const end = useMemo(
    () => (
      <ContinuousEndV1
        more={read.more}
        busy={read.refreshing}
        failed={endFailed}
        loadMore={loadMore}
        retry={retry}
      />
    ),
    [read.more, read.refreshing, endFailed, loadMore, retry],
  );
  return (
    <>
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      {reading ? <output className="sr-only">Consultando auditoria…</output> : null}
      {reading && !data ? <DeskLinesSkeletonV1 lines={list.record ? 6 : 12} /> : null}
      {data && !data.items.length ? (
        <DeskEmptyV1 icon={ScrollText}>
          {filtered ? 'Nenhum evento com esses filtros.' : 'Nenhum evento registrado.'}
        </DeskEmptyV1>
      ) : null}
      {data?.items.length ? (
        <AuditListV1 {...list} events={data.items} held={reading} end={end} />
      ) : null}
    </>
  );
}

/** The events of the school or of a class, on a page of their own, or those of one student inside
 * the record: there with no panel, no card and no name. */
function AuditBodyV1(props: Readonly<OperationsPropsV1>) {
  const { scope, canWrite } = props;
  const record = scope.kind === 'account';
  const today = useSchoolDayV1();
  const { filters, asked, invalid, change } = useAuditFiltersV1(today);
  const events = useAuditEventsV1(props, asked);
  const { open, dialog } = useAuditDetailV1(props);
  const { data, reading } = events;
  const more = data?.nextCursor ? '+' : '';
  const fields = (
    <AuditFilterFieldsV1
      filters={filters}
      today={today}
      invalid={invalid}
      record={record}
      onChange={change}
    />
  );
  const list = (
    <AuditEventsV1
      events={events}
      filtered={asked !== '{}'}
      today={today}
      view={settingsScopeKeyV1(scope) + asked}
      record={record}
      onOpen={canWrite ? open : null}
    />
  );
  const notice = <LiveReadNoticeV1 failed={Boolean(events.read.refreshError)} />;

  if (record)
    return (
      <div className="desk">
        <section className="pa-audit-record" aria-label="Eventos">
          {fields}
          {notice}
          {list}
        </section>
        {dialog}
      </div>
    );
  return (
    <DeskV1
      panel={
        <PortalPanelV1
          icon={ShieldCheck}
          title="Auditoria"
          academicYear={scope.academicYear}
          classes
        >
          <DeskMoreV1 label="Filtros" active={countAuditFiltersV1(filters)}>
            {fields}
          </DeskMoreV1>
        </PortalPanelV1>
      }
    >
      <DeskCardV1
        icon={ScrollText}
        title="Eventos"
        count={data ? `${data.items.length}${more}` : null}
        note={filters.period === 'all' ? 'Últimos 12 meses' : null}
        actions={notice}
        reading={reading}
      >
        {list}
      </DeskCardV1>
      {dialog}
    </DeskV1>
  );
}
