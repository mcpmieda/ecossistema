import './student-sessions-v1.css';
import { useCallback, useState, type ReactNode } from 'react';
import { Button, Table } from '@heroui/react';
import { CircleCheck, History, MonitorSmartphone } from 'lucide-react';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskV1,
} from '../../../shared/ui/desk-v1';
import { Tooltip } from '../../../shared/ui/tap-tooltip-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { instantTextV1, useSchoolDayV1 } from '../audit/audit-days-v1';
import type { OperationsPropsV1 } from '../overview/operations-values-v1';
import { settingsScopeKeyV1 } from '../settings/settings-values-v1';
import { StudentNameV1 } from '../shared/account-open-v1';
import { ContinuousEndV1, useContinuousReadV1, useReadAgainV1 } from '../shared/continuous-read-v1';
import { PortalPanelV1 } from '../shared/panel-scope-v1';
import { StudentAvatarV1 } from '../shared/student-avatar-v1';
import { useRetryReadyV1 } from '../shared/use-retry-ready-v1';
import {
  SessionRevocationV1,
  type RevocationTargetV1,
  type SessionRowV2,
  type SessionsPageV2,
} from './session-revocation-v1';
import { StudentPresenceV1 } from './student-presence-v1';

type SessionsViewV1 = 'active' | 'history';
const VIEWS_V1 = {
  active: {
    label: 'Ativas',
    icon: <MonitorSmartphone />,
    title: 'Sessões ativas',
    end: 'Válida até',
    empty: 'Nenhuma sessão ativa.',
  },
  history: {
    label: 'Histórico',
    icon: <History />,
    title: 'Histórico de sessões',
    end: 'Fim',
    empty: 'Nenhuma sessão no histórico.',
  },
} as const;
/** Why a session of the history is over. */
const ENDED_V1 = {
  valid: null,
  expired: 'Expirou',
  revoked: 'Encerrada',
  unavailable: 'Sem acesso',
};

/** How many are here, "+" while the server still has others; null while nothing says it yet. */
function countV1(page: SessionsPageV2 | null) {
  if (!page || (page.nextCursor && !page.items.length)) return null;
  return page.nextCursor ? `${page.items.length}+` : page.items.length;
}

export function StudentSessionsV1(props: Readonly<OperationsPropsV1>) {
  return <SessionsBodyV1 key={props.identityKey + settingsScopeKeyV1(props.scope)} {...props} />;
}

/** One of the two lists. The one out of sight keeps what it read and is not refreshed. */
function useSessionsV1(
  { reader, scope, onAuthorizationLost }: OperationsPropsV1,
  view: SessionsViewV1,
  shown: boolean,
) {
  const scopeKey = settingsScopeKeyV1(scope);
  const load = useCallback(
    async (cursor: string | undefined, signal: AbortSignal) => {
      const data = await reader.query(
        {
          contractVersion: 2,
          operation: 'sessions-read',
          sessionView: view,
          scope,
          page: { limit: 100, ...(cursor ? { cursor } : {}) },
        },
        signal,
      );
      if (
        data.state !== 'sessions-read' ||
        data.sessionView !== view ||
        settingsScopeKeyV1(data.scope) !== scopeKey ||
        data.items.some((item) => (item.validity === 'valid') !== (view === 'active')) ||
        new Set(data.items.map((item) => item.sessionId)).size !== data.items.length ||
        (scope.kind === 'account' &&
          data.items.some((item) => item.accountId !== scope.accountId.toLowerCase()))
      )
        throw new PortalClientErrorV1('invalid-response');
      return data;
    },
    [reader, scopeKey, view],
  );
  const read = useContinuousReadV1(load, 'sessionId', onAuthorizationLost, shown);
  return { ...read, data: read.state.state === 'ready' ? read.state.data : null };
}

/** The sessions of the school, on a page of their own, or those of one student inside the
 * record: there with no panel, no card and no name. */
function SessionsBodyV1(props: Readonly<OperationsPropsV1>) {
  const { scope, canWrite } = props;
  const [view, setView] = useState<SessionsViewV1>('active');
  const [target, setTarget] = useState<RevocationTargetV1 | null>(null);
  const [ended, setEnded] = useState<string | null>(null);
  const [waitUntil, setWaitUntil] = useState(0);
  const canEnd = useRetryReadyV1(waitUntil) && canWrite;
  const active = useSessionsV1(props, 'active', view === 'active');
  const history = useSessionsV1(props, 'history', view === 'history');
  const read = view === 'active' ? active : history;
  const { title, empty } = VIEWS_V1[view];
  const reading = ['idle', 'loading'].includes(read.state.state);
  const rows = read.data?.items ?? [];
  const ask = (next: RevocationTargetV1) => {
    setEnded(null);
    setTarget(next);
  };
  const refresh = () => {
    active.reloadNow();
    history.reloadNow();
  };
  useReadAgainV1(props.refreshKey, refresh);
  const end = (
    <ContinuousEndV1
      more={read.more}
      busy={read.refreshing}
      failed={Boolean(read.refreshError)}
      loadMore={read.loadMore}
      retry={read.reload}
    />
  );
  const presence = (
    <StudentPresenceV1
      {...props}
      onRefresh={() => {
        active.reload();
        history.reload();
      }}
    />
  );
  const choice = (
    <DeskChoiceV1
      label="Sessões"
      items={(['active', 'history'] as const).map((id) => ({
        id,
        label: VIEWS_V1[id].label,
        icon: VIEWS_V1[id].icon,
        count: countV1((id === 'active' ? active : history).data) ?? '–',
      }))}
      value={view}
      onChange={(next) => {
        setEnded(null);
        setView(next);
      }}
    />
  );
  const notices = (
    <>
      {ended ? (
        <output className="pa-sessions-done">
          <CircleCheck size={14} aria-hidden="true" />
          {ended}
        </output>
      ) : null}
      <LiveReadNoticeV1 failed={Boolean(read.refreshError)} />
    </>
  );
  const list = (
    <>
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      {reading ? (
        <>
          <output className="sr-only">Consultando sessões…</output>
          <DeskLinesSkeletonV1 lines={scope.kind === 'account' ? 3 : 12} />
        </>
      ) : null}
      {read.data && !rows.length ? (
        <>
          <DeskEmptyV1 icon={MonitorSmartphone}>
            <output className="contents">
              {read.data.nextCursor ? 'Carregando registros…' : empty}
            </output>
          </DeskEmptyV1>
          {end}
        </>
      ) : null}
      {rows.length ? (
        <SessionsTableV1
          key={view}
          view={view}
          rows={rows}
          scope={scope}
          canEnd={canEnd}
          onEnd={ask}
          end={end}
        />
      ) : null}
    </>
  );
  const revocation = target ? (
    <SessionRevocationV1
      client={props.client}
      reader={props.reader}
      canWrite={canWrite}
      target={target}
      onAuthorizationLost={props.onAuthorizationLost}
      onWait={setWaitUntil}
      onClose={(failed) => {
        setTarget(null);
        if (failed) refresh();
      }}
      onEnded={() => {
        setTarget(null);
        setEnded(target.session ? 'Sessão encerrada.' : 'Sessões encerradas.');
        (props.onCommitted ?? refresh)();
      }}
    />
  ) : null;

  if (scope.kind === 'account')
    return (
      <div className="desk">
        <section className="pa-sessions-record" aria-label={title}>
          <div className="pa-sessions-bar">
            {choice}
            {presence}
            {notices}
            <Button
              size="sm"
              variant="danger-soft"
              isDisabled={!canEnd || !active.data?.revocableCount}
              onPress={() => ask({ scope, name: props.scopeLabel ?? 'Aluno selecionado' })}
            >
              Encerrar todas
            </Button>
          </div>
          {list}
        </section>
        {revocation}
      </div>
    );
  return (
    <DeskV1
      panel={
        <PortalPanelV1 icon={MonitorSmartphone} title="Sessões" academicYear={scope.academicYear}>
          {presence}
          <DeskGroupV1>{choice}</DeskGroupV1>
        </PortalPanelV1>
      }
    >
      <DeskCardV1
        icon={view === 'active' ? MonitorSmartphone : History}
        title={title}
        count={countV1(read.data)}
        actions={notices}
        reading={reading}
      >
        {list}
      </DeskCardV1>
      {revocation}
    </DeskV1>
  );
}

function SessionsTableV1({
  view,
  rows,
  scope,
  canEnd,
  onEnd,
  end,
}: Readonly<{
  view: SessionsViewV1;
  rows: SessionRowV2[];
  scope: ScopeV1;
  canEnd: boolean;
  onEnd: (target: RevocationTargetV1) => void;
  end: ReactNode;
}>) {
  const today = useSchoolDayV1();
  const record = scope.kind === 'account';
  // Inside the record there is no name to put the dates under on a phone.
  const dates = record ? undefined : 'desk-extra';
  const { title, end: endLabel } = VIEWS_V1[view];
  const region = record
    ? {}
    : { className: 'desk-scroll', tabIndex: 0, role: 'region', 'aria-label': `Rolagem: ${title}` };
  return (
    <Table className="pa-sessions">
      <Table.ScrollContainer {...region}>
        <Table.Content aria-label={title}>
          <Table.Header>
            {record ? null : <Table.Column isRowHeader>Aluno</Table.Column>}
            <Table.Column isRowHeader={record} className={dates}>
              Início
            </Table.Column>
            <Table.Column className={dates}>{endLabel}</Table.Column>
            {view === 'active' ? (
              <Table.Column className="pa-session-end">
                <span className="sr-only">Encerrar</span>
              </Table.Column>
            ) : null}
          </Table.Header>
          <Table.Body items={rows} dependencies={[canEnd, today]}>
            {(row) => {
              const name = row.name || 'Nome indisponível';
              const started = instantTextV1(row.createdAt, today);
              const target: RevocationTargetV1 = {
                scope: {
                  kind: 'account',
                  academicYear: scope.academicYear,
                  accountId: row.accountId,
                },
                name,
                session: row,
              };
              return (
                <Table.Row
                  id={row.sessionId}
                  key={row.sessionId}
                  className="desk-line"
                  data-tone={row.validity === 'unavailable' ? 'warning' : undefined}
                >
                  {record ? null : (
                    <Table.Cell>
                      <StudentNameV1 accountId={row.accountId} name={name} parentScope={scope}>
                        <DeskPersonV1
                          photo={
                            <StudentAvatarV1 academicYear={scope.academicYear} id={row.accountId} />
                          }
                          name={name}
                          note={
                            <>
                              {row.classLabel || 'Turma indisponível'}{' '}
                              <span className="pa-session-brief">· {briefEndV1(row, today)}</span>
                            </>
                          }
                        />
                      </StudentNameV1>
                    </Table.Cell>
                  )}
                  <Table.Cell className={dates}>
                    <span className="pa-session-when">
                      {started}
                      <small>{row.persistent ? 'Manter conectado' : 'Acesso temporário'}</small>
                    </span>
                  </Table.Cell>
                  <Table.Cell className={dates}>
                    <SessionEndV1 row={row} today={today} />
                  </Table.Cell>
                  {view === 'active' ? (
                    <Table.Cell className="pa-session-end">
                      <Button
                        size="sm"
                        variant="tertiary"
                        isDisabled={!canEnd}
                        aria-label={`Encerrar sessão de ${record ? started.toLowerCase() : name}`}
                        onPress={() => onEnd(target)}
                      >
                        Encerrar
                      </Button>
                    </Table.Cell>
                  ) : null}
                </Table.Row>
              );
            }}
          </Table.Body>
        </Table.Content>
        {end}
      </Table.ScrollContainer>
    </Table>
  );
}

const endAtV1 = (row: SessionRowV2) => row.revokedAt ?? row.effectiveExpiresAt;

/** On a phone, beside the class: "até 23/01, 09:16", "encerrada ontem, 18:20". */
function briefEndV1(row: SessionRowV2, today: string) {
  const at = endAtV1(row);
  const when = at && instantTextV1(at, today);
  const ended = ENDED_V1[row.validity];
  return (ended ? [ended, when] : ['até', when?.replace(/\/\d{4}/u, '')])
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
}

/** When a session ends or ended, and why; at a touch, how long it was given at first. */
function SessionEndV1({ row, today }: Readonly<{ row: SessionRowV2; today: string }>) {
  const at = endAtV1(row);
  const reason = ENDED_V1[row.validity];
  const when = (
    <span className="pa-session-when">
      {at && instantTextV1(at, today)}
      {reason ? <small className="pa-session-why">{reason}</small> : null}
    </span>
  );
  if (at === row.expiresAt) return when;
  return (
    <Tooltip>
      <Tooltip.Trigger>{when}</Tooltip.Trigger>
      <Tooltip.Content>
        Validade original: {schoolShortDateTimeTextV1(row.expiresAt)}
      </Tooltip.Content>
    </Tooltip>
  );
}
