import { useCallback, useMemo, useState } from 'react';
import { AlertDialog, Button, Checkbox, Input, Label, Table, TextField } from '@heroui/react';
import { TriangleAlert, Trash2, UserCheck, UserX } from 'lucide-react';
import {
  REMOVABLE_ACCOUNTS_MAX_V1,
  type AdminCommandV1,
} from '../../../../shared/student-portal-contracts/admin-v1';
import type { AdminReadResponseV2 } from '../../../../shared/student-portal-contracts/admin-read-v2';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import type { PortalAdminReadClientV2 } from '../accounts/accounts-client-v2';
import { AccountsErrorV1 } from '../accounts/accounts-presentation-v1';
import { useAccountsReadV1 } from '../accounts/accounts-read-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import type { ReconciliationClientV1 } from '../shared/reconciliation-client-v1';
import { reconciliationPendingLabelV1 } from '../../../platform/reconciliation-pending-v1';
import {
  DeskCardV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskValueV1,
} from '../../../shared/ui/desk-v1';

type RemovableV1 = Extract<AdminReadResponseV2, { state: 'removable-accounts' }>;
type ReasonV1 = RemovableV1['items'][number]['reason'];

const CONFIRMATION_V1 = 'EXCLUIR';
const REASON_TONES_V1 = {
  finished: 'success',
  left: 'danger',
  'without-class': 'warning',
} as const;
const reasonTextV1 = (reason: ReasonV1, year: number) =>
  ({
    finished: 'Concluiu a escola',
    left: 'Saiu da escola',
    'without-class': `Sem turma em ${year}`,
  })[reason];
const accountsText = (count: number) => (count === 1 ? '1 conta' : `${count} contas`);
const removedText = (count: number) =>
  `${accountsText(count)} ${count === 1 ? 'excluída' : 'excluídas'}.`;

/**
 * Políticas › Excluir contas: who still has an account and no class to open it with in the school
 * year in course. Who finished the last grade comes already chosen.
 */
export function RemoveAccountsV1({
  client,
  reader,
  reconciliation,
  academicYear,
  canWrite,
  onCommitted,
}: Readonly<{
  client: PortalAdminClientV1;
  reader: PortalAdminReadClientV2;
  reconciliation: ReconciliationClientV1;
  academicYear: number;
  canWrite: boolean;
  onCommitted?: () => void;
}>) {
  const load = useCallback(
    async (signal: AbortSignal) => {
      const result = await reader.query(
        {
          contractVersion: 2,
          operation: 'removable-accounts',
          scope: { kind: 'school', academicYear },
          page: { limit: 1 },
        },
        signal,
      );
      if (result.state !== 'removable-accounts') throw new PortalClientErrorV1('invalid-response');
      // Whoever the Conciliação did not recognise yet looks like somebody who left the school.
      const pending = await reconciliation.request(
        { contractVersion: 1, operation: 'pending-count', academicYear: result.academicYear },
        signal,
      );
      if (pending.state !== 'ready' || pending.operation !== 'pending-count')
        throw new PortalClientErrorV1('unavailable');
      return { ...result, pending: pending.pending };
    },
    [reader, reconciliation, academicYear],
  );
  const read = useAccountsReadV1(load);
  const data = read.state.state === 'ready' ? read.state.data : null;
  const [removed, setRemoved] = useState<number | null>(null);
  // Null until the person chooses: until then, whoever finished the school. A list read again, by
  // itself or after a failure, does not undo what was chosen.
  const [chosen, setChosen] = useState<ReadonlySet<string> | null>(null);
  const items = data?.items ?? [];
  const selected = useMemo(
    () =>
      new Set(
        (data?.items ?? [])
          .filter((item) => (chosen ? chosen.has(item.accountId) : item.reason === 'finished'))
          .map((item) => item.accountId),
      ),
    [data, chosen],
  );
  /** What was on screen when it was asked. */
  const [review, setReview] = useState<{
    academicYear: number;
    accountIds: string[];
    scopeVersion: number;
  } | null>(null);
  const reading = read.state.state === 'loading' || read.state.state === 'idle';
  return (
    <DeskCardV1
      icon={UserX}
      title="Excluir contas"
      count={data ? items.length : null}
      note={removed === null ? null : <output>{removedText(removed)}</output>}
      actions={
        data && items.length > 0 && canWrite ? (
          <Button
            size="sm"
            variant="danger"
            isDisabled={data.pending > 0 || selected.size === 0}
            onPress={() =>
              setReview({
                academicYear: data.academicYear,
                accountIds: [...selected],
                scopeVersion: data.scopeVersion,
              })
            }
          >
            <Trash2 size={15} aria-hidden />
            Excluir {accountsText(selected.size)}
          </Button>
        ) : null
      }
      reading={reading}
    >
      {reading ? (
        <>
          <output className="sr-only">Carregando contas</output>
          <DeskLinesSkeletonV1 lines={5} />
        </>
      ) : null}
      {read.state.state === 'error' ? (
        <AccountsErrorV1
          error={read.state.error}
          canReload={read.canReload}
          onReload={read.reload}
        />
      ) : null}
      {data ? (
        <RemovableListV1 data={data} selected={canWrite ? selected : null} onChoose={setChosen} />
      ) : null}
      {review ? (
        <RemovalDialogV1
          client={client}
          {...review}
          onClose={(failed) => {
            setReview(null);
            if (failed) read.reloadNow();
          }}
          onRemoved={(count) => {
            setReview(null);
            setRemoved(count);
            read.reloadNow();
            onCommitted?.();
          }}
        />
      ) : null}
    </DeskCardV1>
  );
}

type RemovableListPropsV1 = Readonly<{
  data: RemovableV1 & { pending: number };
  /** Null for who only reads: nobody is chosen. */
  selected: ReadonlySet<string> | null;
  onChoose: (chosen: ReadonlySet<string>) => void;
}>;

/** Who can be removed, under what has to be checked first. */
function RemovableListV1(props: RemovableListPropsV1) {
  const { items, pending, academicYear } = props.data;
  if (items.length === 0)
    return <DeskEmptyV1 icon={UserCheck}>Nenhuma conta para excluir.</DeskEmptyV1>;
  return (
    <>
      {pending > 0 ? (
        <div className="pa-note" data-tone="warning" role="note">
          <TriangleAlert size={15} aria-hidden />
          <p>
            Confira primeiro {reconciliationPendingLabelV1(pending)}{' '}
            {pending === 1 ? 'aluno' : 'alunos'} na Conciliação de {academicYear}.
          </p>
        </div>
      ) : null}
      <RemovableTableV1 {...props} />
    </>
  );
}

function RemovableTableV1({ data, selected, onChoose }: RemovableListPropsV1) {
  const rows = useMemo(
    () => data.items.map((item) => ({ ...item, id: item.accountId })),
    [data.items],
  );
  return (
    <Table>
      <Table.ScrollContainer
        className="desk-scroll"
        tabIndex={0}
        role="region"
        aria-label="Tabela de contas para excluir"
      >
        <Table.Content
          aria-label="Contas para excluir"
          selectionMode={selected ? 'multiple' : 'none'}
          selectedKeys={selected ?? []}
          onSelectionChange={(keys) =>
            onChoose(new Set(keys === 'all' ? rows.map((row) => row.id) : [...keys].map(String)))
          }
        >
          <Table.Header>
            {selected ? (
              <Table.Column id="selection" className="pa-pick" aria-label="Escolher contas">
                <SelectionBoxV1 label="Escolher todas" />
              </Table.Column>
            ) : null}
            <Table.Column id="name" isRowHeader>
              Aluno
            </Table.Column>
            <Table.Column id="reason">Motivo</Table.Column>
          </Table.Header>
          <Table.Body items={rows}>
            {(row) => (
              <Table.Row id={row.id} className="desk-line" data-tone={REASON_TONES_V1[row.reason]}>
                {selected ? (
                  <Table.Cell>
                    <SelectionBoxV1 label="Escolher" />
                  </Table.Cell>
                ) : null}
                <Table.Cell className="desk-line__lead">
                  <DeskPersonV1
                    name={row.name || 'Nome indisponível'}
                    note={row.classLabel ? `${row.classLabel} · ${row.academicYear}` : null}
                  />
                </Table.Cell>
                <Table.Cell>
                  <DeskValueV1 tone={REASON_TONES_V1[row.reason]}>
                    {reasonTextV1(row.reason, data.academicYear)}
                  </DeskValueV1>
                </Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Content>
      </Table.ScrollContainer>
    </Table>
  );
}

/** The table adds the row's name to the label. */
function SelectionBoxV1({ label }: Readonly<{ label: string }>) {
  return (
    <Checkbox slot="selection" aria-label={label}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  );
}

function RemovalDialogV1({
  client,
  academicYear,
  scopeVersion,
  accountIds,
  onClose,
  onRemoved,
}: Readonly<{
  client: PortalAdminClientV1;
  academicYear: number;
  scopeVersion: number;
  accountIds: string[];
  /** `failed`: some may be gone, so the list has to be read again. */
  onClose: (failed: boolean) => void;
  onRemoved: (count: number) => void;
}>) {
  const [typed, setTyped] = useState('');
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<PortalClientErrorV1 | null>(null);
  const [gone, setGone] = useState(0);
  const close = () => onClose(failure !== null);
  useDraftNavigationGuardV1(busy);
  // One command per page of accounts, each over the version the one before left. Built once: trying
  // again after a lost answer repeats the same command, which the server answers from its receipt.
  const [pages] = useState(() =>
    Array.from({ length: Math.ceil(accountIds.length / REMOVABLE_ACCOUNTS_MAX_V1) }, (_, page) => ({
      idempotencyKey: crypto.randomUUID(),
      accountIds: accountIds.slice(
        page * REMOVABLE_ACCOUNTS_MAX_V1,
        (page + 1) * REMOVABLE_ACCOUNTS_MAX_V1,
      ),
    })),
  );
  async function remove() {
    setBusy(true);
    setFailure(null);
    let expectedVersion = scopeVersion;
    let done = 0;
    try {
      for (const page of pages) {
        const result = await client.command({
          contractVersion: 1,
          operation: 'accounts-remove',
          academicYear,
          ...page,
          expectedVersion,
          confirmed: true,
        } satisfies AdminCommandV1);
        if (result.state !== 'committed') throw new PortalClientErrorV1('invalid-response');
        expectedVersion = result.version;
        done += page.accountIds.length;
      }
      onRemoved(accountIds.length);
    } catch (error) {
      setGone(done);
      setFailure(
        error instanceof PortalClientErrorV1 ? error : new PortalClientErrorV1('network-error'),
      );
      setBusy(false);
    }
  }
  const changed = failure?.state === 'conflict';
  return (
    <AlertDialog.Backdrop isOpen onOpenChange={(open) => (open || busy ? undefined : close())}>
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>Excluir {accountsText(accountIds.length)}?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-4">
            <p>O cartão e a senha param de funcionar. As notas, a foto e os livros continuam.</p>
            <TextField fullWidth>
              <Label>
                Digite <strong>{CONFIRMATION_V1}</strong>
              </Label>
              <Input
                value={typed}
                onChange={(event) => setTyped(event.currentTarget.value)}
                autoComplete="off"
                spellCheck={false}
              />
            </TextField>
            {failure ? (
              <p role="alert" className="text-sm text-danger">
                {gone > 0 ? `${removedText(gone)} ` : null}
                {changed
                  ? 'A lista mudou. Confira de novo.'
                  : 'Não foi possível confirmar. Tente novamente.'}
              </p>
            ) : null}
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" isDisabled={busy} onPress={close}>
              Cancelar
            </Button>
            {changed ? (
              <Button onPress={close}>Ver a lista</Button>
            ) : (
              <Button
                variant="danger"
                isPending={busy}
                isDisabled={typed.trim() !== CONFIRMATION_V1}
                onPress={() => void remove()}
              >
                Excluir
              </Button>
            )}
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
