import { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  AlertDialog,
  Button,
  Card,
  Checkbox,
  Chip,
  Description,
  Input,
  Label,
  Spinner,
  TextField,
} from '@heroui/react';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { schoolIsoDateV1 } from '../../shared/locale-format-v1';
import type {
  SchoolYearFailureV1,
  SchoolYearRequestV1,
  SchoolYearResponseV1,
} from '../../shared/gradebook-contracts/settings/school-year-contract-v1';
import { isReportYearV1 } from '../../shared/student-identity/report-year-v1';
import { FIRST_RECONCILIATION_YEAR_V1 } from '../../shared/student-identity/reconciliation-v1';
import {
  studentListEndFitsV1,
  studentListEndV1,
} from '../../shared/student-portal-contracts/school-calendar-v1';
import { useGradebookYear } from './gradebook-year-context';
import { reconciliationPendingLabelV1 } from './reconciliation-pending-v1';
import { requestSchoolYearV1 } from './school-year-client-v1';

type ReadyV1<Operation extends SchoolYearRequestV1['operation']> = Extract<
  SchoolYearResponseV1,
  { state: 'ready'; operation: Operation }
>;
type YearV1 = ReadyV1<'list'>['years'][number];
type NextYearV1 = NonNullable<ReadyV1<'list'>['next']>;

const dayText = (date: string) => date.split('-').reverse().join('/');
const FAILURE_TEXT_V1: Record<SchoolYearFailureV1, string> = {
  'invalid-request': 'O pedido não foi aceito. Recarregue a página.',
  'not-authorized': 'Sua conta não pode alterar o ano letivo.',
  'not-found': 'Este ano não existe mais.',
  'not-yet': 'Este ano ainda não pode ser criado, ou acabou de ser criado por outra pessoa.',
  'preview-changed': 'Os dados mudaram depois da conferência. Confira de novo.',
  'has-grades': 'Este ano já tem notas e não pode ser excluído.',
  'open-loans':
    'Há livro emprestado a quem só está neste ano. Receba a devolução antes de excluir.',
  unavailable: 'Não foi possível concluir. Nada foi confirmado.',
};
/** What the preview counts, in the order it shows; the zeros stay out. */
const COUNT_LABELS_V1 = [
  ['students', 'Alunos'],
  ['classes', 'Turmas'],
  ['accounts', 'Contas do Portal'],
  ['photos', 'Fotos'],
  ['teachers', 'Professores'],
  ['subjects', 'Disciplinas'],
  ['grades', 'Notas'],
  ['closures', 'Fechamentos'],
  ['council', 'Registros do Conselho'],
  ['attendance', 'Registros do Coletor'],
] as const;

function FailureV1({ state }: Readonly<{ state: SchoolYearFailureV1 | null }>) {
  if (state === null) return null;
  return (
    <Alert status="danger" role="alert">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>{FAILURE_TEXT_V1[state]}</Alert.Title>
      </Alert.Content>
    </Alert>
  );
}

/** Configurações › Ano letivo: the years of the school, the next one to open and what to remove. */
export function SchoolYearsSettingV1() {
  const refreshYears = useGradebookYear()?.refreshYears;
  const [list, setList] = useState<ReadyV1<'list'> | null>(null);
  const [failed, setFailed] = useState(false);
  /** The year asked for: the list read after it already offers the following one. */
  const [opening, setOpening] = useState<NextYearV1 | null>(null);
  const [removing, setRemoving] = useState<number | null>(null);
  const [filesLeft, setFilesLeft] = useState(0);

  const read = useCallback(async (signal?: AbortSignal) => {
    const response = await requestSchoolYearV1({ contractVersion: 1, operation: 'list' }, signal);
    if (signal?.aborted) return null;
    const ready = response.state === 'ready' && response.operation === 'list' ? response : null;
    if (ready) setList(ready);
    setFailed(ready === null);
    return ready;
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    void read(controller.signal);
    return () => controller.abort();
  }, [read]);
  /** After a change here: this list and the year at the top. */
  const changed = async (year?: number) => {
    const [now] = await Promise.all([read(), refreshYears?.(year)]);
    return now;
  };

  const current = list?.years.find((year) => year.started)?.year ?? null;
  return (
    <Card variant="default" className="mb-5 overflow-hidden">
      <Card.Header className="border-b border-border/60">
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <Card.Title>Ano letivo</Card.Title>
          {list?.next ? (
            <Button size="sm" isDisabled={!list.next.open} onPress={() => setOpening(list.next)}>
              <CalendarPlus className="size-4" aria-hidden="true" />
              Criar {list.next.year}
            </Button>
          ) : null}
        </div>
      </Card.Header>
      <Card.Content className="grid gap-4 p-5 sm:p-6">
        {list === null && !failed ? (
          <div className="grid min-h-14 place-items-center">
            <Spinner size="sm" aria-label="Carregando anos letivos" />
          </div>
        ) : null}
        {failed ? (
          <Alert status="danger" role="alert">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>Não foi possível carregar os anos letivos.</Alert.Title>
            </Alert.Content>
            <Button size="sm" variant="secondary" onPress={() => void read()}>
              Tentar novamente
            </Button>
          </Alert>
        ) : null}
        {filesLeft > 0 ? (
          <Alert status="warning">
            <Alert.Indicator />
            <Alert.Content>
              <Alert.Title>
                {filesLeft === 1 ? '1 foto não saiu' : `${filesLeft} fotos não saíram`} do
                armazenamento. Avise quem cuida do sistema.
              </Alert.Title>
            </Alert.Content>
          </Alert>
        ) : null}
        {list ? (
          <ul className="grid gap-2" aria-label="Anos letivos">
            {list.years.map((year) => (
              <li
                key={year.year}
                className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-1 rounded-xl border border-border/60 px-4 py-2"
              >
                <strong className="text-base tabular-nums">{year.year}</strong>
                {year.year === current ? (
                  <Chip size="sm" color="accent" variant="soft">
                    <Chip.Label>Em curso</Chip.Label>
                  </Chip>
                ) : null}
                <span className="order-last basis-full text-sm text-muted sm:order-none sm:flex-1 sm:basis-0">
                  {periodTextV1(year, current)}
                </span>
                <Button
                  size="sm"
                  variant="ghost"
                  className="ml-auto"
                  aria-label={`Excluir ${year.year}`}
                  onPress={() => setRemoving(year.year)}
                >
                  <Trash2 className="size-4" aria-hidden="true" />
                  Excluir
                </Button>
                {readsListV1(year.year) ? (
                  <ListUntilV1 key={year.listUntil} year={year} onSaved={read} />
                ) : null}
              </li>
            ))}
          </ul>
        ) : null}
        {list?.next && !list.next.open ? (
          <p className="text-sm text-muted">{waitingTextV1(list.next)}</p>
        ) : null}
      </Card.Content>
      {opening ? (
        <OpenYearV1
          next={opening}
          onClose={() => setOpening(null)}
          onAsked={async () =>
            (await changed(opening.year))?.years.some(({ year }) => year === opening.year) === true
          }
        />
      ) : null}
      {removing === null ? null : (
        <RemoveYearV1
          year={removing}
          onClose={() => setRemoving(null)}
          onRemoved={async (left) => {
            setFilesLeft(left);
            await changed();
          }}
        />
      )}
    </Card>
  );
}

/** Whether the Coletor may still read the year's student list, today or later. */
const readsListV1 = (year: number) =>
  year >= FIRST_RECONCILIATION_YEAR_V1 && year + 1 >= Number(schoolIsoDateV1().slice(0, 4));

/** Until when the Coletor reads the year's student list: its 31 December until somebody changes it. */
function ListUntilV1({
  year: { year, listUntil },
  onSaved,
}: Readonly<{ year: YearV1; onSaved: () => Promise<unknown> }>) {
  const saved = studentListEndV1(year, listUntil);
  const [day, setDay] = useState(saved);
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<SchoolYearFailureV1 | null>(null);
  const invalid = !studentListEndFitsV1(year, day);
  async function save() {
    setBusy(true);
    setFailure(null);
    const response = await requestSchoolYearV1({
      contractVersion: 1,
      operation: 'save-list-until',
      year,
      listUntil: day,
    });
    if (response.state === 'ready') await onSaved();
    else setFailure(response.state);
    setBusy(false);
  }
  return (
    <div className="order-last grid basis-full gap-2">
      <div className="flex flex-wrap items-end gap-2">
        <TextField type="date" value={day} onChange={setDay} isInvalid={invalid}>
          <Label>Coletor lê a lista de alunos de {year} até</Label>
          <Input min={`${year}-01-01`} max={`${year + 1}-12-31`} />
          {isReportYearV1(year) && listUntil === null ? (
            <Description>Se não mudar a data, para antes: quando as aulas terminam.</Description>
          ) : null}
        </TextField>
        {day === saved ? null : (
          <Button size="sm" isPending={busy} isDisabled={invalid} onPress={() => void save()}>
            Salvar
          </Button>
        )}
      </div>
      <FailureV1 state={failure} />
    </div>
  );
}

function periodTextV1({ year, startsOn, lastDay }: YearV1, current: number | null) {
  if (startsOn && lastDay && current !== null && year <= current)
    return `${dayText(startsOn)} a ${dayText(lastDay)}`;
  if (startsOn)
    return startsOn > schoolIsoDateV1() ? `Começa em ${dayText(startsOn)}` : 'Sem alunos';
  return current !== null && year < current ? '' : 'Calendário incompleto';
}
const waitingTextV1 = ({ year, opensOn }: NextYearV1) =>
  opensOn
    ? `${year} pode ser criado a partir de ${dayText(opensOn)}.`
    : `Para criar ${year}, complete o calendário de ${year - 1}.`;

function OpenYearV1({
  next,
  onClose,
  onAsked,
}: Readonly<{
  next: NextYearV1;
  onClose: () => void;
  /** Reads the years again; whether this one is there. */
  onAsked: () => Promise<boolean>;
}>) {
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState<SchoolYearFailureV1 | null>(null);
  const close = () => {
    if (!busy) onClose();
  };
  async function open() {
    setBusy(true);
    setFailure(null);
    const response = await requestSchoolYearV1({
      contractVersion: 1,
      operation: 'open',
      year: next.year,
    });
    // Without an answer, or refused because somebody else created it first, the list tells.
    if ((await onAsked()) || response.state === 'ready') return onClose();
    setBusy(false);
    setFailure(response.state);
  }
  return (
    <AlertDialog.Backdrop isOpen onOpenChange={(open) => (open ? undefined : close())}>
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>Criar {next.year}?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-4">
            <p>
              O calendário de {next.year} nasce vazio. O Portal continua em {next.year - 1} até o
              primeiro dia de aula marcado nele.
            </p>
            {next.pending > 0 ? (
              <Alert status="warning">
                <Alert.Indicator />
                <Alert.Content>
                  <Alert.Title>
                    {reconciliationPendingLabelV1(next.pending)}{' '}
                    {next.pending === 1 ? 'aluno' : 'alunos'} para conferir na Conciliação de{' '}
                    {next.year - 1}
                  </Alert.Title>
                  <Alert.Description>
                    Quem ficar sem conferência entra em {next.year} como outra pessoa, sem foto, sem
                    histórico e sem conta.
                  </Alert.Description>
                </Alert.Content>
              </Alert>
            ) : null}
            <FailureV1 state={failure} />
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" onPress={close} isDisabled={busy}>
              Cancelar
            </Button>
            <Button isPending={busy} onPress={() => void open()}>
              Criar {next.year}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}

/** Counts what goes with the year, then removes it once the phrase is typed. */
function RemoveYearV1({
  year,
  onClose,
  onRemoved,
}: Readonly<{
  year: number;
  onClose: () => void;
  onRemoved: (photoFilesLeft: number) => Promise<void>;
}>) {
  const [preview, setPreview] = useState<ReadyV1<'preview-removal'> | null>(null);
  const [failure, setFailure] = useState<SchoolYearFailureV1 | null>(null);
  const [typed, setTyped] = useState('');
  const [understood, setUnderstood] = useState(false);
  const [busy, setBusy] = useState(false);

  const count = useCallback(
    async (signal?: AbortSignal) => {
      setPreview(null);
      const response = await requestSchoolYearV1(
        { contractVersion: 1, operation: 'preview-removal', year },
        signal,
      );
      if (signal?.aborted) return;
      if (response.state === 'ready' && response.operation === 'preview-removal')
        setPreview(response);
      else if (response.state !== 'ready') setFailure(response.state);
    },
    [year],
  );
  useEffect(() => {
    const controller = new AbortController();
    void count(controller.signal);
    return () => controller.abort();
  }, [count]);

  async function remove(from: ReadyV1<'preview-removal'>) {
    setBusy(true);
    setFailure(null);
    const response = await requestSchoolYearV1({
      contractVersion: 1,
      operation: 'remove',
      year,
      previewRevision: from.previewRevision,
      confirmationPhrase: from.confirmationPhrase,
      understandsIrreversible: true,
    });
    if (response.state === 'ready' && response.operation === 'remove') {
      await onRemoved(response.photoFilesLeft);
      onClose();
      return;
    }
    // Without an answer it may have been removed: the list shows what there is.
    if (response.state === 'unavailable') await onRemoved(0);
    setBusy(false);
    if (response.state === 'ready') return;
    setFailure(response.state);
    if (response.state === 'preview-changed') await count();
  }
  const close = () => {
    if (!busy) onClose();
  };
  const counts = preview
    ? COUNT_LABELS_V1.filter(([key]) => preview.counts[key] > 0)
    : COUNT_LABELS_V1.slice(0, 0);
  return (
    <AlertDialog.Backdrop isOpen onOpenChange={(open) => (open ? undefined : close())}>
      <AlertDialog.Container size="md" placement="center">
        <AlertDialog.Dialog>
          <AlertDialog.Header>
            <AlertDialog.Heading>Excluir {year}?</AlertDialog.Heading>
          </AlertDialog.Header>
          <AlertDialog.Body className="grid gap-4">
            {preview === null && failure === null ? (
              <Spinner size="sm" aria-label={`Contando os dados de ${year}`} />
            ) : null}
            {preview ? (
              <>
                <p>
                  Tudo de {year} sai do sistema, com o calendário e as políticas, e não há como
                  desfazer. Quem também está em outro ano continua nele, com a conta e a foto.
                </p>
                {counts.length > 0 ? (
                  <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {counts.map(([key, label]) => (
                      <div key={key} className="rounded-xl border border-border/60 p-3">
                        <dt className="text-xs text-muted">{label}</dt>
                        <dd className="mt-1 text-lg font-semibold tabular-nums">
                          {preview.counts[key].toLocaleString('pt-BR')}
                        </dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <TextField fullWidth>
                  <Label>
                    Digite <strong>{preview.confirmationPhrase}</strong>
                  </Label>
                  <Input
                    value={typed}
                    onChange={(event) => setTyped(event.currentTarget.value)}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </TextField>
                <Checkbox isSelected={understood} onChange={setUnderstood}>
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                    <Label>Entendo que não há como desfazer.</Label>
                  </Checkbox.Content>
                </Checkbox>
              </>
            ) : null}
            <FailureV1 state={failure} />
          </AlertDialog.Body>
          <AlertDialog.Footer>
            <Button autoFocus variant="secondary" onPress={close} isDisabled={busy}>
              Cancelar
            </Button>
            <Button
              variant="danger"
              isPending={busy}
              isDisabled={!understood || typed.trim() !== preview?.confirmationPhrase}
              onPress={() => {
                if (preview) void remove(preview);
              }}
            >
              Excluir {year}
            </Button>
          </AlertDialog.Footer>
        </AlertDialog.Dialog>
      </AlertDialog.Container>
    </AlertDialog.Backdrop>
  );
}
