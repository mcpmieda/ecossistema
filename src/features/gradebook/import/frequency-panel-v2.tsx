import './frequency-panel-v2.css';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Accordion } from '@heroui/react/accordion';
import { Button } from '@heroui/react/button';
import { Table } from '@heroui/react/table';
import {
  CalendarCheck,
  CalendarClock,
  CalendarX,
  MonitorSmartphone,
  Pause,
  Pencil,
  Play,
  RefreshCw,
  Scale,
  TriangleAlert,
  Unplug,
  UserRoundX,
  UsersRound,
} from 'lucide-react';
import {
  type FrequencyDeviceV2,
  type FrequencyConflictV2,
  type FrequencyFailureEntryV2,
  type FrequencyStatusV2,
  type FrequencyScheduleV2,
  type FrequencyUnresolvedV2,
} from '../../../../shared/attendance-contracts/frequency-v2';
import { schoolShortDateTimeTextV1 } from '../../../../shared/locale-format-v1';
import { SHIFT_LABELS_V1, type ShiftV1 } from '../../../../shared/student-portal-contracts/core-v1';
import { reconciliationHrefV1 } from '../../../platform/notes-module';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskGroupV1,
  DeskLinesSkeletonV1,
  DeskPersonV1,
  DeskStatV1,
  DeskStatsV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import { Tooltip } from '../../../shared/ui/tap-tooltip-v1';
import { ImportNoticeV1 } from './import-notice-v1';
import {
  createFrequencyAdminClientV2,
  type FrequencyAdminClientV2,
  type FrequencyAdminCommandV2,
} from './frequency-client-v2';
import { useFrequencyReadV2 } from '../../student-portal/frequency/use-frequency-read-v2';

type Mutate = (input: FrequencyAdminCommandV2) => Promise<boolean>;

const defaultClient = createFrequencyAdminClientV2();
const weekdays = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];
const deviceStates: Record<
  FrequencyDeviceV2['state'],
  { readonly label: string; readonly tone: DeskToneV1 }
> = {
  ready: { label: 'Pronto', tone: 'success' },
  collecting: { label: 'Coletando', tone: 'accent' },
  reserve: { label: 'Reserva', tone: 'neutral' },
  paused: { label: 'Pausado', tone: 'warning' },
  'login-required': { label: 'Sessão da fonte expirada', tone: 'warning' },
  error: { label: 'Erro', tone: 'danger' },
  offline: { label: 'Offline', tone: 'neutral' },
  revoked: { label: 'Revogado', tone: 'danger' },
};
const errors: Record<string, string> = {
  unauthenticated: 'Sessão expirada. Entre novamente.',
  forbidden: 'Você não tem acesso à frequência.',
  'not-authorized': 'Sessão expirada ou sem autorização. Entre novamente para conferir o acesso.',
  'revision-conflict':
    'Outra pessoa alterou estes dados. Atualize e confira antes de salvar novamente.',
  unavailable: 'Frequência indisponível. Tente atualizar novamente.',
  'invalid-request': 'Confira os campos antes de continuar.',
  'lease-busy': 'Há uma coleta em andamento. Tente novamente depois.',
  'lease-fenced': 'A coleta foi substituída. Atualize os dados.',
  paused: 'A coleta escolar está pausada.',
  'source-invalid': 'A fonte precisa de conferência.',
  'identity-review': 'Há alunos aguardando conciliação.',
};
const failureCodes: Record<string, string> = {
  ...errors,
  unavailable: 'Serviço indisponível',
  'source-invalid': 'Dados recusados',
  'identity-review': 'Turma ou aluno sem conciliação',
  'revision-conflict': 'Dados alterados por outra operação',
  'lease-fenced': 'Coleta substituída',
  'not-authorized': 'Acesso negado',
  'invalid-request': 'Pedido inválido',
  SOURCE_LOGIN_REQUIRED: 'Smecel desconectado',
  SOURCE_CLASS_UNAVAILABLE: 'Turma ausente na lista do Smecel',
  SOURCE_CLASS_AMBIGUOUS: 'Turma sem ligação no Centro',
  CLASS_RECONCILIATION_REQUIRED: 'Turma sem ligação no Centro',
  // Health checks of the nightly evidence pruning (migrations/attendance/0009).
  EVIDENCE_WITHOUT_ORIGIN: 'Falta sem registro de origem',
  EVIDENCE_UNPROVEN: 'Falta só em ficha sem aula',
  CENTER_CLASSES_REQUIRED: 'Lista de alunos não importada',
  NO_SELECTED_CLASSES: 'Nenhuma turma selecionada no computador',
  PROTECTED_STORAGE_UNAVAILABLE: 'Proteção de dados do Windows indisponível',
  PROTECTED_STORAGE_LIMIT: 'Fila de envio cheia',
  LEASE_FENCED: 'Coleta substituída',
  REVISION_CONFLICT: 'Lote pendente desatualizado',
  SOURCE_INVALID: 'Diário recusado',
  IDENTITY_REVIEW: 'Turma ou aluno sem conciliação',
  UNAVAILABLE: 'Sem conexão com o Centro',
};
const failureDetails: Record<string, string> = {
  'class-not-linked': 'A turma do Smecel não está ligada a uma turma do Centro.',
  'class-shift-ambiguous': 'A turma aparece em mais de um turno.',
  'record-class-mismatch': 'Há aluno de outra turma no diário.',
  'observed-in-future': 'O relógio do computador está adiantado.',
  'older-than-last-collection': 'O diário é mais antigo que a última coleta.',
  'mark-outside-enrollment': 'Há falta fora do período de matrícula do aluno.',
  'mark-after-capture': 'Há falta em data posterior à leitura.',
  'coverage-after-capture': 'Há registro em data posterior à leitura.',
  'source-version-reused': 'O mesmo diário chegou com conteúdo diferente.',
  'request-retired': 'Pedido de um ano já reiniciado.',
};
const origins: Record<FrequencyFailureEntryV2['origin'], string> = {
  collector: 'Coletor',
  admin: 'Centro',
  'device-report': 'Computador',
};
const operations: Record<string, string> = {
  collect: 'Envio da frequência',
  heartbeat: 'Estado do computador',
  lease: 'Início da coleta',
  release: 'Fim da coleta',
  receipt: 'Recibo',
  'save-settings': 'Agenda',
  'set-paused': 'Pausa',
  'rename-device': 'Nome do computador',
  'revoke-device': 'Revogação',
  'resolve-conflict': 'Conflito',
  'evidence-pruning': 'Limpeza noturna',
};
/** The day and time of something; its year only when it is not the page's. */
const time = (value: string, year: number) =>
  schoolShortDateTimeTextV1(value).replace(`/${year}`, '');
/** The time of what is said under something else; its day only when it is another. */
function timeUnder(value: string, above: string | null, year: number): string {
  const [day, hour] = time(value, year).split(', ');
  return above !== null && time(above, year).startsWith(`${day}, `) ? hour! : `${day}, ${hour}`;
}
const date = (value: string) => value.split('-').reverse().join('/');
const shiftLabel = (value: string) => SHIFT_LABELS_V1[value.toUpperCase() as ShiftV1] ?? value;
const marks: Record<'X' | 'J' | 'remove', { readonly label: string; readonly tone: DeskToneV1 }> = {
  X: { label: 'Falta (X)', tone: 'danger' },
  J: { label: 'Justificada (J)', tone: 'warning' },
  remove: { label: 'Remoção', tone: 'neutral' },
};

/** A plain table with the library's look, for lines that open a form of their own: the library's
 * takes the keys a field needs. */
function FormTableV2({
  label,
  columns,
  children,
}: Readonly<{ label: string; columns: readonly string[]; children: ReactNode }>) {
  return (
    <div className="table-root table-root--primary import-form">
      <table className="table__content" aria-label={label}>
        <thead className="table__header">
          <tr>
            {columns.map((column) => (
              <th key={column} className="table__column">
                {column === 'Ações' ? <span className="sr-only">{column}</span> : column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="table__body">{children}</tbody>
      </table>
    </div>
  );
}

function DeviceActionV2({
  label,
  danger = false,
  disabled,
  onPress,
  children,
}: Readonly<{
  label: string;
  danger?: boolean;
  disabled: boolean;
  onPress: () => void;
  children: ReactNode;
}>) {
  return (
    <Tooltip>
      <Button
        isIconOnly
        size="sm"
        variant={danger ? 'danger-soft' : 'secondary'}
        aria-label={label}
        isDisabled={disabled}
        onPress={onPress}
      >
        {children}
      </Button>
      <Tooltip.Content>{label}</Tooltip.Content>
    </Tooltip>
  );
}

function DeviceLineV2({
  device,
  year,
  leader,
  classLabel,
  sends,
  busy,
  mutate,
}: Readonly<{
  device: FrequencyDeviceV2;
  year: number;
  leader: boolean;
  /** The class it is reading now. */
  classLabel: string | null;
  /** It is the one chosen to send the frequency. */
  sends: boolean;
  busy: boolean;
  mutate: Mutate;
}>) {
  const [asking, setAsking] = useState<'rename' | 'revoke' | null>(null);
  const [label, setLabel] = useState(device.label);
  const revoked = device.state === 'revoked';
  const { label: state, tone } = deviceStates[device.state];
  const close = (done: boolean) => {
    if (done) setAsking(null);
  };
  return (
    <>
      <tr className="table__row desk-line" data-tone={tone}>
        <td className="table__cell desk-line__lead">
          <DeskPersonV1
            name={device.label}
            note={
              <>
                {leader && device.state === 'ready' ? <span>Líder</span> : <span>{state}</span>}
                {leader && device.state === 'collecting' ? ' · Líder' : ''}
                {classLabel ? ` · ${classLabel}` : ''}
                {sends ? (
                  <>
                    {' · '}
                    <span>Envia a frequência</span>
                  </>
                ) : null}
              </>
            }
          />
        </td>
        <td className="table__cell frequency-when">
          <DeskPersonV1
            name={device.lastSeenAt ? time(device.lastSeenAt, year) : 'Sem comunicação'}
            note={
              device.lastCollectionAt
                ? `Coleta ${timeUnder(device.lastCollectionAt, device.lastSeenAt, year)}`
                : 'Sem coleta'
            }
          />
        </td>
        <td className="table__cell">
          <div className="frequency-actions">
            <DeviceActionV2
              label="Renomear computador"
              disabled={busy || revoked}
              onPress={() => {
                setLabel(device.label);
                setAsking('rename');
              }}
            >
              <Pencil aria-hidden />
            </DeviceActionV2>
            <DeviceActionV2
              label="Revogar computador"
              danger
              disabled={busy || revoked}
              onPress={() => setAsking('revoke')}
            >
              <Unplug aria-hidden />
            </DeviceActionV2>
          </div>
        </td>
      </tr>
      {asking ? (
        <tr className="table__row">
          <td className="table__cell" colSpan={3}>
            {asking === 'rename' ? (
              <form
                className="frequency-form"
                onSubmit={(event) => {
                  event.preventDefault();
                  void mutate({
                    operation: 'rename-device',
                    deviceId: device.deviceId,
                    label,
                  }).then(close);
                }}
              >
                <label>
                  <span>Nome do computador</span>
                  <input
                    autoFocus
                    value={label}
                    maxLength={80}
                    onChange={(event) => setLabel(event.target.value)}
                    required
                  />
                </label>
                <div className="import-form__end">
                  <Button
                    size="sm"
                    variant="secondary"
                    isDisabled={busy}
                    onPress={() => setAsking(null)}
                  >
                    Cancelar
                  </Button>
                  <Button size="sm" type="submit" isDisabled={busy || !label.trim()}>
                    Salvar nome
                  </Button>
                </div>
              </form>
            ) : (
              <fieldset className="frequency-form">
                <legend className="sr-only">Confirmar revogação de {device.label}</legend>
                <p>
                  Revogar {device.label}? Este computador deixará de coletar. Para voltar, será
                  necessário autorizá-lo novamente.
                </p>
                <div className="import-form__end">
                  <Button
                    autoFocus
                    size="sm"
                    variant="secondary"
                    isDisabled={busy}
                    onPress={() => setAsking(null)}
                  >
                    Cancelar revogação
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    isDisabled={busy}
                    onPress={() => {
                      void mutate({
                        operation: 'revoke-device',
                        deviceId: device.deviceId,
                      }).then(close);
                    }}
                  >
                    Confirmar revogação
                  </Button>
                </div>
              </fieldset>
            )}
          </td>
        </tr>
      ) : null}
    </>
  );
}

function isLeader(data: FrequencyStatusV2, device: FrequencyDeviceV2): boolean {
  return (
    data.lease?.deviceId === device.deviceId &&
    Date.parse(data.lease.expiresAt) > Date.parse(data.serverTime)
  );
}

/** The computer chosen to send the frequency, while it is still authorized. */
const preferredV2 = ({ settings, devices }: FrequencyStatusV2) =>
  devices.find(
    (device) => device.deviceId === settings.preferredDeviceId && device.state !== 'revoked',
  );
const authorizedV2 = (data: FrequencyStatusV2) =>
  data.devices.filter((device) => device.state !== 'revoked');

type SectionProps = Readonly<{ data: FrequencyStatusV2; busy: boolean; mutate: Mutate }>;

function DevicesSectionV2({ data, busy, mutate }: SectionProps) {
  const preferred = preferredV2(data);
  const authorized = authorizedV2(data).length;
  return (
    <DeskCardV1
      icon={MonitorSmartphone}
      title="Computadores autorizados"
      count={authorized || undefined}
    >
      {data.devices.length === 0 ? (
        <DeskEmptyV1 icon={MonitorSmartphone}>Nenhum computador registrado.</DeskEmptyV1>
      ) : (
        <FormTableV2
          label="Computadores autorizados"
          columns={['Computador', 'Comunicação', 'Ações']}
        >
          {data.devices.map((device) => (
            <DeviceLineV2
              key={device.deviceId}
              device={device}
              year={data.academicYear}
              leader={isLeader(data, device)}
              classLabel={
                data.classes.find((item) => item.classId === device.classId)?.sourceClassLabel ??
                null
              }
              sends={device.deviceId === preferred?.deviceId}
              busy={busy}
              mutate={mutate}
            />
          ))}
        </FormTableV2>
      )}
      {authorized >= 2 || preferred ? (
        <p className="desk-card__note">
          {preferred
            ? `${preferred.label} envia a frequência. Os outros ficam de reserva e só coletam se ele estiver desligado ou não começar em 3 minutos.`
            : 'Qualquer computador ligado pode enviar a frequência: coleta o primeiro que pedir.'}
        </p>
      ) : null}
    </DeskCardV1>
  );
}

function ConflictLineV2({
  conflict,
  busy,
  resolve,
}: Readonly<{
  conflict: FrequencyConflictV2;
  busy: boolean;
  resolve: (mark: 'X' | 'J' | null, reason: string) => Promise<boolean>;
}>) {
  const [review, setReview] = useState(false);
  const [choice, setChoice] = useState('');
  const [reason, setReason] = useState('');
  function decide() {
    if (!choice || !reason.trim()) return;
    void resolve(choice === 'remove' ? null : (choice as 'X' | 'J'), reason).then((done) => {
      if (!done) return;
      setReview(false);
      setReason('');
      setChoice('');
    });
  }
  return (
    <>
      <tr className="table__row desk-line" data-tone="danger">
        <td className="table__cell desk-line__lead">
          <DeskPersonV1
            name={conflict.studentName}
            note={`${conflict.classLabel} · ${date(conflict.date)} · Posição ${conflict.slot} · ${shiftLabel(conflict.shift)}`}
          />
        </td>
        <td className="table__cell">
          <div className="frequency-actions frequency-actions--wrap">
            {conflict.marks.map((mark) => {
              const { label, tone } = marks[mark ?? 'remove'];
              return (
                <DeskValueV1 key={label} tone={tone}>
                  {label}
                </DeskValueV1>
              );
            })}
            <Button
              variant="secondary"
              size="sm"
              isDisabled={busy || review}
              onPress={() => setReview(true)}
            >
              Conferir conflito
            </Button>
          </div>
        </td>
      </tr>
      {review ? (
        <tr className="table__row">
          <td className="table__cell" colSpan={2}>
            <form
              className="frequency-form"
              onSubmit={(event) => {
                event.preventDefault();
                decide();
              }}
            >
              <label>
                <span>Decisão</span>
                <select
                  autoFocus
                  aria-label="Decisão"
                  className="import-select"
                  value={choice}
                  onChange={(event) => setChoice(event.target.value)}
                  required
                >
                  <option value="">Selecione</option>
                  {conflict.marks.includes('X') ? <option value="X">Falta (X)</option> : null}
                  {conflict.marks.includes('J') ? <option value="J">Justificada (J)</option> : null}
                  {conflict.marks.includes(null) ? (
                    <option value="remove">Remover marcação</option>
                  ) : null}
                </select>
              </label>
              <label>
                <span>Motivo da decisão</span>
                <textarea
                  value={reason}
                  maxLength={500}
                  onChange={(event) => setReason(event.target.value)}
                  required
                  rows={2}
                />
              </label>
              <div className="import-form__end">
                <Button
                  size="sm"
                  variant="secondary"
                  isDisabled={busy}
                  onPress={() => setReview(false)}
                >
                  Cancelar conferência
                </Button>
                <Button size="sm" type="submit" isDisabled={busy || !choice || !reason.trim()}>
                  Confirmar decisão
                </Button>
              </div>
            </form>
          </td>
        </tr>
      ) : null}
    </>
  );
}

function ConflictsSectionV2({ data, busy, mutate }: SectionProps) {
  if (data.conflicts.length === 0) return null;
  return (
    <DeskCardV1
      icon={Scale}
      tone="danger"
      title="Conflitos de frequência"
      count={data.conflicts.length}
    >
      <FormTableV2 label="Conflitos de frequência" columns={['Aluno', 'Marcações']}>
        {data.conflicts.map((conflict) => (
          <ConflictLineV2
            key={`${conflict.id}:${conflict.revision}`}
            conflict={conflict}
            busy={busy}
            resolve={(mark, reason) =>
              mutate({
                operation: 'resolve-conflict',
                conflictId: conflict.id,
                expectedRevision: conflict.revision,
                mark,
                reason,
              })
            }
          />
        ))}
      </FormTableV2>
    </DeskCardV1>
  );
}

const minutes = (moment: string) => Number(moment.slice(0, 2)) * 60 + Number(moment.slice(3));
const momentsOf = (rules: FrequencyScheduleV2['rules']) => {
  const enabled = rules.filter((rule) => rule.enabled);
  return {
    times: enabled.flatMap((rule) => rule.times),
    rechecks: enabled.flatMap((rule) => (rule.recheck ? [rule.recheck] : [])),
  };
};

/** The day as a line, with a stroke at each of its collections. */
function ScheduleTrackV2({
  hours: [first, last],
  rules,
}: Readonly<{ hours: readonly [number, number]; rules: FrequencyScheduleV2['rules'] }>) {
  const { times, rechecks } = momentsOf(rules);
  const strokes = (moments: readonly string[]) =>
    moments.map((moment) => `M${minutes(moment) - first * 60} 0V1`).join('');
  return (
    <svg
      className="frequency-track"
      viewBox={`0 0 ${(last - first) * 60} 1`}
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={strokes(times)} />
      <path data-look="recheck" d={strokes(rechecks)} />
    </svg>
  );
}

function ScheduleDayV2({
  name,
  rules,
  hours,
}: Readonly<{
  name: string;
  rules: FrequencyScheduleV2['rules'];
  hours: readonly [number, number];
}>) {
  const { times, rechecks } = momentsOf(rules);
  const moments = [...times, ...rechecks];
  const distinct = [...new Set(moments)].sort((a, b) => a.localeCompare(b));
  const repeated = distinct.filter(
    (moment) => moments.filter((item) => item === moment).length > 1,
  );
  const howMany = distinct.length === 1 ? '1 horário' : `${distinct.length} horários`;
  return (
    <Accordion.Item id={name}>
      <Accordion.Heading>
        <Accordion.Trigger>
          <span className="frequency-day" data-none={distinct.length === 0 || undefined}>
            <strong>{name}</strong>
            <ScheduleTrackV2 hours={hours} rules={rules} />
            <span>{distinct.length === 0 ? 'Sem coleta' : howMany}</span>
          </span>
          <Accordion.Indicator />
        </Accordion.Trigger>
      </Accordion.Heading>
      <Accordion.Panel>
        <Accordion.Body>
          <div className="frequency-shifts">
            {rules.map((rule) => (
              <div key={rule.shift} role="group" aria-label={`${name} · ${shiftLabel(rule.shift)}`}>
                <p>
                  <strong>{shiftLabel(rule.shift)}</strong>
                  <DeskValueV1 tone={rule.enabled ? 'success' : 'neutral'}>
                    {rule.enabled ? 'Ativo' : 'Desativado'}
                  </DeskValueV1>
                </p>
                <p>
                  Coletas:{' '}
                  {[...rule.times].sort((a, b) => a.localeCompare(b)).join(', ') || 'Nenhuma'}
                </p>
                <p>Rechecagem: {rule.recheck ?? 'Não definida'}</p>
              </div>
            ))}
            {repeated.length > 0 ? <p>Nos dois turnos: {repeated.join(', ')}.</p> : null}
          </div>
        </Accordion.Body>
      </Accordion.Panel>
    </Accordion.Item>
  );
}

function ScheduleWeekV2({ rules }: Readonly<{ rules: FrequencyScheduleV2['rules'] }>) {
  // From the first hour with a collection in the week to the hour after the last.
  const { times, rechecks } = momentsOf(rules);
  const used = [...times, ...rechecks].map((moment) => Math.floor(minutes(moment) / 60));
  const hours = used.length
    ? ([Math.min(...used), Math.max(...used) + 1] as const)
    : ([0, 24] as const);
  return (
    <div className="frequency-week">
      <p className="frequency-day" aria-hidden="true">
        <span>Dia</span>
        <span className="frequency-week__hours">
          <span>{hours[0]}h</span>
          <span>{hours[1]}h</span>
        </span>
        <span>Coletas</span>
      </p>
      <Accordion allowsMultipleExpanded>
        {weekdays.map((name, weekday) => (
          <ScheduleDayV2
            key={name}
            name={name}
            hours={hours}
            rules={rules
              .filter((rule) => rule.weekday === weekday)
              .sort((a, b) => a.shift.localeCompare(b.shift))}
          />
        ))}
      </Accordion>
    </div>
  );
}

/** This screen only reads the shared agenda; API authorization is unchanged. */
function ScheduleSectionV2({
  data,
  readAt,
  busy,
}: Readonly<{ data: FrequencyStatusV2; readAt: string | null; busy: boolean }>) {
  const schedule = data.settings.schedule;
  return (
    <DeskCardV1
      icon={CalendarClock}
      title="Agenda de coleta"
      reading={busy}
      note={
        <>
          Revisão {data.settings.revision}
          {readAt ? (
            <>
              {' · Consultado às '}
              <time dateTime={readAt}>{new Date(readAt).toLocaleTimeString('pt-BR')}</time>
            </>
          ) : null}
        </>
      }
    >
      {busy ? (
        <output className="sr-only">
          Atualizando agenda. A revisão exibida aguarda confirmação.
        </output>
      ) : null}
      {authorizedV2(data).length === 0 ? (
        <ImportNoticeV1 tone="warning">
          Nenhum computador autorizado. Entre no Coletor com uma conta ADMIN para autorizar este
          computador.
        </ImportNoticeV1>
      ) : null}
      {schedule === null ? (
        <DeskEmptyV1 icon={CalendarX}>Agenda ainda não configurada no Coletor.</DeskEmptyV1>
      ) : (
        <>
          {schedule.rules.every((rule) => !rule.enabled) ? (
            <ImportNoticeV1 tone="warning">
              Coletas automáticas desativadas. Somente coleta manual.
            </ImportNoticeV1>
          ) : null}
          <ScheduleWeekV2 rules={schedule.rules} />
        </>
      )}
      <div className="desk-card__note">
        {schedule ? <p>Fuso horário: {schedule.timezone}</p> : null}
        <p>Para alterar, abra Tarefas &gt; Editar agenda em um Coletor autorizado.</p>
      </div>
    </DeskCardV1>
  );
}

/** The last collection of each class. */
function latestCollectionsV2(collections: FrequencyStatusV2['collections']) {
  const latest = new Map<number, FrequencyStatusV2['collections'][number]>();
  for (const collection of collections) {
    const known = latest.get(collection.classId);
    if (!known || known.receivedAt.localeCompare(collection.receivedAt) < 0)
      latest.set(collection.classId, collection);
  }
  return latest;
}
type LatestV2 = ReturnType<typeof latestCollectionsV2>;

function classStateV2(collection: ReturnType<LatestV2['get']>) {
  if (!collection) return { tone: 'neutral', text: 'Sem coleta' } as const;
  const { conflicts, unresolvedRecords } = collection;
  if (conflicts > 0)
    return {
      tone: 'danger',
      text: conflicts === 1 ? '1 conflito' : `${conflicts} conflitos`,
    } as const;
  if (unresolvedRecords > 0)
    return {
      tone: 'warning',
      text: unresolvedRecords === 1 ? '1 não reconhecido' : `${unresolvedRecords} não reconhecidos`,
    } as const;
  return { tone: 'success', text: 'Coletada' } as const;
}

const countOf = (count: number | undefined, tone: DeskToneV1) => (
  <DeskValueV1 tone={count ? tone : undefined}>{count ?? '—'}</DeskValueV1>
);

function ClassCollectionsV2({
  data: { classes, academicYear },
  latest,
}: Readonly<{ data: FrequencyStatusV2; latest: LatestV2 }>) {
  const last = [...latest.values()]
    .map((item) => item.observedAt)
    .sort((a, b) => a.localeCompare(b))
    .at(-1);
  return (
    <DeskCardV1
      icon={CalendarCheck}
      title="Últimas coletas por turma"
      count={classes.length || undefined}
      note={last ? `Última ${time(last, academicYear)}` : undefined}
    >
      {classes.length === 0 ? (
        <DeskEmptyV1 icon={UsersRound}>
          Nenhuma turma disponível. Importe a lista de alunos e confira as turmas.
        </DeskEmptyV1>
      ) : (
        <Table>
          <Table.ScrollContainer
            className="desk-scroll"
            tabIndex={0}
            role="region"
            aria-label="Tabela de coletas"
          >
            <Table.Content aria-label="Últimas coletas por turma">
              <Table.Header>
                <Table.Column isRowHeader>Turma</Table.Column>
                <Table.Column>Coletado em</Table.Column>
                <Table.Column className="desk-extra">Conciliados</Table.Column>
                <Table.Column className="desk-extra">Não reconhecidos</Table.Column>
                <Table.Column className="desk-extra">Conflitos</Table.Column>
              </Table.Header>
              <Table.Body>
                {classes.map((item) => {
                  const collection = latest.get(item.classId);
                  const { tone, text } = classStateV2(collection);
                  const id = `${item.classId}:${item.sourceClassLabel}`;
                  return (
                    <Table.Row key={id} id={id} className="desk-line" data-tone={tone}>
                      <Table.Cell className="desk-line__lead">
                        <DeskPersonV1
                          name={item.sourceClassLabel}
                          note={`${shiftLabel(item.shift)} · ${text}`}
                        />
                      </Table.Cell>
                      <Table.Cell className="frequency-when">
                        {collection ? (
                          <DeskPersonV1
                            name={time(collection.observedAt, academicYear)}
                            note={`Sincronizado ${timeUnder(collection.receivedAt, collection.observedAt, academicYear)}`}
                          />
                        ) : (
                          '—'
                        )}
                      </Table.Cell>
                      <Table.Cell className="desk-extra">
                        {countOf(collection?.resolvedRecords, 'success')}
                      </Table.Cell>
                      <Table.Cell className="desk-extra">
                        {countOf(collection?.unresolvedRecords, 'warning')}
                      </Table.Cell>
                      <Table.Cell className="desk-extra">
                        {countOf(collection?.conflicts, 'danger')}
                      </Table.Cell>
                    </Table.Row>
                  );
                })}
              </Table.Body>
            </Table.Content>
          </Table.ScrollContainer>
        </Table>
      )}
    </DeskCardV1>
  );
}

function UnresolvedStudentsV2({
  unresolved,
  onOpenReport,
}: Readonly<{ unresolved: FrequencyUnresolvedV2[]; onOpenReport?: () => void }>) {
  if (unresolved.length === 0) return null;
  const notFound = unresolved.some((u) => u.reason === 'not_found');
  const ambiguous = unresolved.some((u) => u.reason === 'ambiguous');
  return (
    <DeskCardV1
      icon={UserRoundX}
      tone="warning"
      title="Alunos não reconhecidos"
      count={unresolved.length}
      actions={
        <>
          {notFound && onOpenReport ? (
            <Button size="sm" variant="secondary" onPress={onOpenReport}>
              Atualizar Relatório
            </Button>
          ) : null}
          {ambiguous ? (
            <a className="button button--secondary button--sm" href={reconciliationHrefV1}>
              Abrir Conciliação
            </a>
          ) : null}
        </>
      }
    >
      <Table>
        <Table.ScrollContainer
          className="desk-scroll"
          tabIndex={0}
          role="region"
          aria-label="Tabela de alunos não reconhecidos"
        >
          <Table.Content aria-label="Alunos não reconhecidos">
            <Table.Header>
              <Table.Column isRowHeader>Aluno</Table.Column>
              <Table.Column>Turma</Table.Column>
              <Table.Column>Faltas aguardando</Table.Column>
            </Table.Header>
            <Table.Body>
              {unresolved.map((item) => {
                const id = `${item.classId}:${item.name}:${item.reason}`;
                return (
                  <Table.Row key={id} id={id} className="desk-line" data-tone="warning">
                    <Table.Cell className="desk-line__lead">
                      <DeskPersonV1
                        name={item.name}
                        note={
                          item.reason === 'not_found'
                            ? 'Não está no Relatório'
                            : 'Conferir na Conciliação'
                        }
                      />
                    </Table.Cell>
                    <Table.Cell>{item.classLabel}</Table.Cell>
                    <Table.Cell>
                      <DeskValueV1 tone="warning">{item.marks}</DeskValueV1>
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      <p className="desk-card__note">
        As faltas destes alunos só chegam ao Portal depois da conciliação.
      </p>
    </DeskCardV1>
  );
}

function FailureTrailV2({ data }: Readonly<{ data: FrequencyStatusV2 }>) {
  if (data.failures.length === 0) return null;
  const deviceName = (id: string | null) =>
    data.devices.find((d) => d.deviceId === id)?.label ?? null;
  const className = (id: number | null) =>
    data.classes.find((c) => c.classId === id)?.sourceClassLabel ?? null;
  return (
    <DeskCardV1
      icon={TriangleAlert}
      tone="danger"
      title="Falhas dos últimos 7 dias"
      count={data.failures.length}
    >
      <Table>
        <Table.ScrollContainer
          className="desk-scroll"
          tabIndex={0}
          role="region"
          aria-label="Tabela de falhas"
        >
          <Table.Content aria-label="Falhas dos últimos 7 dias">
            <Table.Header>
              <Table.Column isRowHeader>Falha</Table.Column>
              <Table.Column>Quando</Table.Column>
            </Table.Header>
            <Table.Body>
              {data.failures.map((failure) => {
                const id = `${failure.lastAt}:${failure.code}:${failure.detail}:${failure.deviceId ?? ''}`;
                const last = time(failure.lastAt, data.academicYear);
                const where = [
                  origins[failure.origin],
                  operations[failure.operation] ?? failure.operation,
                  deviceName(failure.deviceId),
                  className(failure.classId),
                ].filter(Boolean);
                return (
                  <Table.Row key={id} id={id} className="desk-line" data-tone="danger">
                    <Table.Cell className="desk-line__lead">
                      <DeskPersonV1
                        name={failureCodes[failure.code] ?? failure.code}
                        note={failureDetails[failure.detail] ?? failure.detail}
                      />
                    </Table.Cell>
                    <Table.Cell>
                      <DeskPersonV1
                        name={
                          failure.occurrences > 1
                            ? `${last} · ${failure.occurrences} vezes desde ${time(failure.firstAt, data.academicYear)}`
                            : last
                        }
                        note={where.join(' · ')}
                      />
                    </Table.Cell>
                  </Table.Row>
                );
              })}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </DeskCardV1>
  );
}

/** What to look at first: how many classes were read and what waits for someone. */
function FrequencyNumbersV2({
  data,
  latest,
}: Readonly<{ data: FrequencyStatusV2; latest: LatestV2 }>) {
  const collected = data.classes.filter((item) => latest.has(item.classId)).length;
  const share = data.classes.length > 0 ? collected / data.classes.length : 0;
  return (
    <DeskStatsV1 label="Resumo da frequência">
      <DeskStatV1
        icon={CalendarCheck}
        tone={share === 1 ? 'success' : 'accent'}
        label="Turmas coletadas"
        value={`${collected}/${data.classes.length}`}
        share={share}
      />
      <DeskStatV1
        icon={UserRoundX}
        tone={data.unresolved.length > 0 ? 'warning' : 'success'}
        label="Não reconhecidos"
        value={data.unresolved.length}
      />
      <DeskStatV1
        icon={Scale}
        tone={data.conflicts.length > 0 ? 'danger' : 'success'}
        label="Conflitos"
        value={data.conflicts.length}
      />
      <DeskStatV1
        icon={TriangleAlert}
        tone={data.failures.length > 0 ? 'danger' : 'success'}
        label="Falhas em 7 dias"
        value={data.failures.length}
      />
    </DeskStatsV1>
  );
}

/** Stops every computer of the school, or lets them collect again. */
function PauseSchoolV2({
  settings: { paused, revision },
  busy,
  mutate,
}: Readonly<{ settings: FrequencyStatusV2['settings']; busy: boolean; mutate: Mutate }>) {
  return (
    <Button
      size="sm"
      isDisabled={busy}
      variant={paused ? 'primary' : 'secondary'}
      aria-label={paused ? 'Retomar coleta escolar' : 'Pausar coleta escolar'}
      onPress={() =>
        void mutate({ operation: 'set-paused', paused: !paused, expectedRevision: revision })
      }
    >
      {paused ? <Play aria-hidden /> : <Pause aria-hidden />}
      {paused ? 'Retomar coleta' : 'Pausar coleta'}
    </Button>
  );
}

const ANY_DEVICE_V2 = 'any';
/** The panel's part of the frequency: whether the school collects, and which computer sends it. */
function FrequencyControlsV2({
  data,
  reading,
  busy,
  message,
  refresh,
  mutate,
}: Readonly<{
  data: FrequencyStatusV2 | null;
  /** The first read is on its way: nothing to ask yet. */
  reading: boolean;
  busy: boolean;
  message: string;
  refresh: () => void;
  mutate: Mutate;
}>) {
  const { text, tone } = schoolStateV2(data);
  const devices = data ? authorizedV2(data) : [];
  const preferred = data ? preferredV2(data) : undefined;
  return (
    <>
      <DeskGroupV1>
        <p className="frequency-state" data-tone={tone}>
          {text}
        </p>
        <div className="desk-buttons frequency-buttons">
          <Button
            size="sm"
            variant="secondary"
            aria-label="Atualizar frequência"
            isDisabled={busy || reading}
            onPress={refresh}
          >
            <RefreshCw aria-hidden />
            Atualizar
          </Button>
          {data ? <PauseSchoolV2 settings={data.settings} busy={busy} mutate={mutate} /> : null}
        </div>
        {message ? <output className="frequency-message">{message}</output> : null}
      </DeskGroupV1>
      {data && (devices.length >= 2 || preferred) ? (
        <DeskGroupV1 label="Quem envia a frequência" look="pills">
          <DeskChoiceV1
            label="Quem envia a frequência"
            items={[
              { id: ANY_DEVICE_V2, label: 'Qualquer computador', wide: 'line' },
              ...devices.map((device) => ({
                id: device.deviceId,
                label: device.label,
                wide: 'line' as const,
              })),
            ]}
            value={preferred?.deviceId ?? ANY_DEVICE_V2}
            disabled={busy}
            onChange={(id) =>
              void mutate({
                operation: 'set-preferred-device',
                deviceId: id === ANY_DEVICE_V2 ? null : id,
                expectedRevision: data.settings.revision,
              })
            }
          />
        </DeskGroupV1>
      ) : null}
    </>
  );
}

export function FrequencyPanelV2({
  year,
  active = true,
  client = defaultClient,
  controls,
  onOpenReport,
}: Readonly<{
  /** The school year on the page; another one is another panel (its `key`). */
  year: number;
  active?: boolean;
  client?: FrequencyAdminClientV2;
  /** Where the page's panel keeps the choices of this area. */
  controls: HTMLElement | null;
  onOpenReport?: () => void;
}>) {
  const read = useCallback((signal: AbortSignal) => client.status(signal, year), [client, year]);
  const { data, readAt, pending, error, refresh, perform } = useFrequencyReadV2(read, active);
  const latest = useMemo(() => latestCollectionsV2(data?.collections ?? []), [data]);
  const [message, setMessage] = useState('');
  // It reads again by itself: only what someone asked for shows, and what is asked meanwhile waits.
  const [busy, setBusy] = useState(false);
  const afterRead = useRef<(() => void) | null>(null);
  useEffect(() => {
    if (pending) return;
    afterRead.current?.();
    afterRead.current = null;
  }, [pending]);
  // A failure stays on screen while the next read, by itself, does not answer.
  const [failure, setFailure] = useState(error);
  if (!pending && failure !== error) setFailure(error);
  useEffect(() => {
    if (!active) setMessage('');
  }, [active]);
  async function ask(action: () => Promise<boolean>): Promise<boolean> {
    setBusy(true);
    setMessage('');
    if (pending)
      await new Promise<void>((resolve) => {
        afterRead.current = resolve;
      });
    const done = await action();
    setBusy(false);
    return done;
  }
  const mutate: Mutate = async (input) => {
    const done = await ask(() =>
      perform((signal) =>
        client.mutate({ ...input, academicYear: year, requestId: crypto.randomUUID() }, signal),
      ),
    );
    if (done) setMessage('Alteração confirmada.');
    return done;
  };
  const reading = data === null && failure === null;
  function content() {
    if (data)
      return (
        <>
          <FrequencyNumbersV2 data={data} latest={latest} />
          <div className="frequency-board">
            <div>
              <ConflictsSectionV2 data={data} busy={busy} mutate={mutate} />
              <UnresolvedStudentsV2 unresolved={data.unresolved} onOpenReport={onOpenReport} />
              <ClassCollectionsV2 data={data} latest={latest} />
              <FailureTrailV2 data={data} />
            </div>
            <div>
              <DevicesSectionV2 data={data} busy={busy} mutate={mutate} />
              <ScheduleSectionV2 data={data} readAt={readAt} busy={busy} />
            </div>
          </div>
        </>
      );
    return (
      <DeskCardV1 icon={CalendarCheck} title="Frequência" reading={busy || reading}>
        {reading ? (
          <>
            <output className="sr-only">Carregando frequência…</output>
            <DeskLinesSkeletonV1 lines={12} />
          </>
        ) : (
          <DeskEmptyV1 icon={CalendarX}>
            <output>Agenda e status indisponíveis. Atualize a frequência para conferir.</output>
          </DeskEmptyV1>
        )}
      </DeskCardV1>
    );
  }
  return (
    <>
      {controls
        ? createPortal(
            <FrequencyControlsV2
              data={data}
              reading={reading}
              busy={busy}
              message={message}
              refresh={() => void ask(refresh)}
              mutate={mutate}
            />,
            controls,
          )
        : null}
      {failure ? (
        <ImportNoticeV1 tone="danger">{errors[failure] ?? errors.unavailable}</ImportNoticeV1>
      ) : null}
      {content()}
    </>
  );
}

function schoolStateV2(data: FrequencyStatusV2 | null): {
  readonly text: string;
  readonly tone: DeskToneV1;
} {
  if (!data) return { text: 'Sem status disponível', tone: 'neutral' };
  if (data.settings.paused) return { text: 'Coleta escolar pausada', tone: 'warning' };
  if (data.reading === 'closed')
    return { text: `Esperando o primeiro dia de aula de ${data.academicYear}`, tone: 'neutral' };
  if (data.reading === 'button')
    return { text: 'Ano encerrado: só pelo botão do Coletor', tone: 'neutral' };
  return { text: 'Coleta escolar liberada', tone: 'success' };
}
