import { useCallback, useRef, useState } from 'react';
import { Button, SearchField, Table } from '@heroui/react';
import { Tooltip } from '../../../shared/ui/tap-tooltip-v1';
import { Clock, SearchX, Undo2, UserCog, UsersRound } from 'lucide-react';
import type { ScopeV1 } from '../../../../shared/student-portal-contracts/core-v1';
import type { CustomizationRowV1 } from '../../../../shared/student-portal-contracts/customizations-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { ContinuousEndV1, useContinuousReadV1 } from '../shared/continuous-read-v1';
import { InfoV1 } from '../shared/info-v1';
import { StudentAvatarV1 } from '../shared/student-avatar-v1';
import { LiveReadNoticeV1 } from '../../../shared/live-data/live-read-notice-v1';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import { settingsScopeKeyV1 } from './settings-values-v1';
import { allowDraftNavigationV1 } from '../../../shared/forms/draft-navigation-v1';
import { CustomizationResetV1 } from './customization-reset-v1';
import { useDebouncedSearchV1 } from '../shared/debounced-search-v1';
import { customizationResetChoicesV1, type OpenCustomizationV1 } from './customization-values-v1';

/** Who has a rule of their own, and each difference beside the default it leaves. */
export function CustomizedSettingsV1({
  reader,
  client,
  canWrite,
  scope,
  onOpen,
  onCommitted,
}: Readonly<{
  reader: PortalAdminReadClientV2;
  client: PortalAdminClientV1;
  canWrite: boolean;
  scope: ScopeV1;
  onOpen: OpenCustomizationV1;
  /** A customization was undone here. */
  onCommitted: () => void;
}>) {
  const key = settingsScopeKeyV1(scope);
  const [search, setSearch] = useState('');
  const nameSearch = useDebouncedSearchV1(search);
  const load = useCallback(
    async (cursor: string | undefined, signal: AbortSignal) => {
      const result = await reader.query(
        {
          contractVersion: 2,
          operation: 'customizations-read',
          scope,
          ...(nameSearch ? { nameSearch } : {}),
          page: { limit: 100, ...(cursor ? { cursor } : {}) },
        },
        signal,
      );
      if (result.state !== 'customizations-read' || settingsScopeKeyV1(result.scope) !== key)
        throw new PortalClientErrorV1('invalid-response');
      return result;
    },
    [reader, key, nameSearch],
  );
  const read = useContinuousReadV1(load, 'id');
  const [reset, setReset] = useState<CustomizationRowV1 | null>(null);
  const failed = read.state.state === 'error';
  const data = read.state.state === 'ready' ? read.state.data : null;
  // The list on screen stays, faded, while the one searched for is read.
  const last = useRef(data);
  if (data || failed) last.current = data;
  const shown = last.current;
  const reading = !data && !failed;
  const open = (row: CustomizationRowV1) => {
    if (allowDraftNavigationV1()) onOpen(row);
  };
  const askReset = canWrite
    ? (row: CustomizationRowV1) => {
        if (allowDraftNavigationV1()) setReset(row);
      }
    : null;
  const endReset = () => {
    setReset(null);
    read.reload();
  };
  const more = shown?.nextCursor ? '+' : '';
  return (
    <DeskCardV1
      icon={UserCog}
      title="Políticas personalizadas"
      count={shown ? `${shown.items.length}${more}` : null}
      note={
        <InfoV1 title="Sobre as políticas personalizadas">
          <p>
            Somente diferenças atuais definidas para alunos ou turmas. Quem apenas segue o padrão
            não aparece.
          </p>
          <p>Voltar ao padrão desfaz a opção escolhida; não apaga pessoas, notas ou auditoria.</p>
        </InfoV1>
      }
      actions={
        <>
          <LiveReadNoticeV1 failed={Boolean(read.refreshError)} />
          <SearchField
            className="pa-search"
            variant="secondary"
            aria-label="Buscar personalizações por aluno ou turma"
            value={search}
            onChange={(value) => {
              if (allowDraftNavigationV1()) setSearch(value);
            }}
          >
            <SearchField.Group>
              <SearchField.SearchIcon />
              <SearchField.Input maxLength={200} placeholder="Buscar aluno ou turma" />
              <SearchField.ClearButton aria-label="Limpar busca" />
            </SearchField.Group>
          </SearchField>
        </>
      }
      reading={reading}
    >
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      {reading ? <output className="sr-only">Consultando personalizações…</output> : null}
      {reading && !shown ? <DeskLinesSkeletonV1 lines={6} /> : null}
      {shown?.items.length === 0 && !shown.nextCursor ? (
        <NoneV1 searched={nameSearch !== ''} />
      ) : null}
      {shown?.items.length ? (
        <CustomizationsTableV1
          items={shown.items}
          stale={reading}
          read={read}
          onOpen={open}
          onReset={askReset}
        />
      ) : null}
      {reset && data && canWrite ? (
        <CustomizationResetV1
          client={client}
          label={reset.label}
          choices={customizationResetChoicesV1(reset, Date.now())}
          canWrite={canWrite}
          onClose={endReset}
          onCommitted={() => {
            endReset();
            onCommitted();
          }}
        />
      ) : null}
    </DeskCardV1>
  );
}

const NoneV1 = ({ searched }: Readonly<{ searched: boolean }>) =>
  searched ? (
    <DeskEmptyV1 icon={SearchX}>Nenhuma personalização corresponde à busca.</DeskEmptyV1>
  ) : (
    <DeskEmptyV1 icon={UserCog}>
      Nenhuma personalização atual. Alunos e turmas seguem o padrão.
    </DeskEmptyV1>
  );

function CustomizationsTableV1({
  items,
  stale,
  read,
  onOpen,
  onReset,
}: Readonly<{
  items: CustomizationRowV1[];
  /** Another search is being read: these fade. */
  stale: boolean;
  read: Pick<
    ReturnType<typeof useContinuousReadV1>,
    'more' | 'refreshing' | 'refreshError' | 'loadMore' | 'reload'
  >;
  onOpen: (row: CustomizationRowV1) => void;
  /** None for who only reads. */
  onReset: ((row: CustomizationRowV1) => void) | null;
}>) {
  return (
    <Table className="pa-customized" data-stale={stale || undefined}>
      <Table.ScrollContainer
        className="desk-scroll"
        tabIndex={0}
        role="region"
        aria-label="Tabela de personalizações"
      >
        <Table.Content aria-label="Políticas personalizadas">
          <Table.Header>
            <Table.Column isRowHeader>Aluno ou turma</Table.Column>
            <Table.Column>Política</Table.Column>
            <Table.Column>Aqui</Table.Column>
            <Table.Column className="desk-extra">Padrão</Table.Column>
            {onReset ? (
              <Table.Column>
                <span className="sr-only">Voltar ao padrão</span>
              </Table.Column>
            ) : null}
          </Table.Header>
          <Table.Body items={items} dependencies={[read.refreshing]}>
            {(row) =>
              customizationRowV1(row, { open: onOpen, reset: onReset, disabled: read.refreshing })
            }
          </Table.Body>
        </Table.Content>
        <ContinuousEndV1
          more={read.more}
          busy={read.refreshing}
          failed={Boolean(read.refreshError)}
          loadMore={read.loadMore}
          retry={read.reload}
        />
      </Table.ScrollContainer>
    </Table>
  );
}

/** One owner; each difference is a line across the columns that tell it. */
function customizationRowV1(
  row: CustomizationRowV1,
  {
    open,
    reset,
    disabled,
  }: {
    open: (row: CustomizationRowV1) => void;
    /** None for who only reads. */
    reset: ((row: CustomizationRowV1) => void) | null;
    disabled: boolean;
  },
) {
  const lines = customizationResetChoicesV1(row, Date.now()).flatMap((choice) => choice.changes);
  const { tone, state } = ownerV1(row);
  return (
    <Table.Row id={row.id} key={row.id} className="desk-line" data-tone={tone}>
      <Table.Cell className="desk-line__lead">
        <Button
          variant="ghost"
          size="sm"
          className="desk-open"
          aria-label={`Abrir personalizações de ${row.label}`}
          onPress={() => open(row)}
        >
          <DeskPersonV1
            photo={
              row.scope.kind === 'account' ? (
                <StudentAvatarV1 academicYear={row.scope.academicYear} id={row.scope.accountId} />
              ) : (
                <span className="desk-icon">
                  {row.scope.kind === 'class' ? <UsersRound size={15} /> : <Clock size={15} />}
                </span>
              )
            }
            name={row.label}
            note={row.scope.kind === 'account' ? `${row.classLabel} · ${state}` : state}
          />
        </Button>
      </Table.Cell>
      <Table.Cell>
        <span className="pa-lines">
          {lines.map((line) => (
            <span key={line.policy}>{line.policy}</span>
          ))}
        </span>
      </Table.Cell>
      <Table.Cell className="pa-own">
        <span className="pa-lines">
          {lines.map((line) => (
            <strong key={line.policy}>{line.own}</strong>
          ))}
        </span>
      </Table.Cell>
      <Table.Cell className="desk-extra">
        <span className="pa-lines text-muted">
          {lines.map((line) => (
            <span key={line.policy}>{line.inherited}</span>
          ))}
        </span>
      </Table.Cell>
      {reset ? (
        <Table.Cell className="pa-undo">
          <Tooltip>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label={`Voltar ao padrão de ${row.label}`}
              isDisabled={disabled}
              onPress={() => reset(row)}
            >
              <Undo2 size={16} />
            </Button>
            <Tooltip.Content>Voltar ao padrão</Tooltip.Content>
          </Tooltip>
        </Table.Cell>
      ) : null}
    </Table.Row>
  );
}

/** What the owner of the rule is now: blocked, a class or shift, or the student's account. */
function ownerV1(row: CustomizationRowV1): { tone: DeskToneV1; state: string } {
  if (row.blocked) return { tone: 'danger', state: 'Bloqueado' };
  if (row.scope.kind === 'class') return { tone: 'accent', state: 'Turma' };
  if (row.scope.kind === 'shift') return { tone: 'accent', state: 'Turno' };
  if (row.accountState === 'active') return { tone: 'success', state: 'Ativa' };
  return {
    tone: 'warning',
    state: row.accountState === 'reset-required' ? 'Redefinição pendente' : 'Primeiro acesso',
  };
}
