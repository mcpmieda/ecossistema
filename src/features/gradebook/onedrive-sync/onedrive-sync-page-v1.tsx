import './onedrive-sync-page-v1.css';
import {
  Fragment,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentProps,
  type RefObject,
} from 'react';
import { Button, Modal, Popover, Skeleton, Spinner, Table } from '@heroui/react';
import {
  CheckCheck,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock,
  CloudCog,
  CloudOff,
  Ellipsis,
  Equal,
  FileSpreadsheet,
  FolderOpen,
  History,
  Info,
  Link2,
  LockKeyhole,
  Pause,
  Play,
  Plus,
  Power,
  RefreshCcw,
  RotateCw,
  ShieldAlert,
  Trash2,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react';
import type {
  OneDriveSyncRequestV1,
  OneDriveSyncResponseV1,
  OneDriveSyncStatusV1,
} from '../../../../shared/gradebook-contracts/onedrive-sync/onedrive-sync-contract-v1';
import {
  localDayMonthTimeTextV1,
  PT_BR_UP_TO_1_DECIMAL_V1,
} from '../../../../shared/locale-format-v1';
import { useGradebookYear } from '../../../platform/gradebook-year-context';
import { GradesOnSiteCardV1, useGradesOnSiteV1 } from '../settings/grades-on-site-v1';
import {
  DeskCardV1,
  DeskChoiceV1,
  DeskEmptyV1,
  DeskLinesSkeletonV1,
  DeskMoreV1,
  DeskPanelV1,
  DeskPersonV1,
  DeskStatV1,
  DeskV1,
  DeskValueV1,
  type DeskToneV1,
} from '../../../shared/ui/desk-v1';
import { requestOneDriveSyncV1 } from './onedrive-sync-client-v1';

type FileV1 = OneDriveSyncStatusV1['files'][number];
type LinkFileV1 = OneDriveSyncStatusV1['links']['files'][number];
type PreviewV1 = Extract<OneDriveSyncResponseV1, { state: 'preview' }>['preview'];
type FolderV1 = Extract<OneDriveSyncResponseV1, { state: 'folders' }>['folders'][number];
type WorkbookEntryV1 = NonNullable<
  Extract<OneDriveSyncResponseV1, { state: 'folders' }>['files']
>[number];
type SourceV1 = OneDriveSyncStatusV1['sources'][number];
type ChosenSourceV1 = {
  readonly kind: 'folder' | 'file';
  readonly itemId: string;
  readonly path: string;
};

/** Reads while a file is being read or waits, after a failed read, and when nothing moves. */
const REFRESH_BUSY_MS = 10_000;
const REFRESH_IDLE_MS = 60_000;
/** No click, key or touch for this long: the page stops reading until the next one. */
const REFRESH_PAUSE_AFTER_MS = 10 * 60_000;
const RESUME_DELAY_MS = 1_000;
const REFRESH_FAILURES_SHOWN = 3;

type ChoiceV1 = 'notes' | 'links';
type TileIdV1 = 'done' | 'same' | 'attention' | 'failed' | 'waiting' | 'other';

/** What a workbook is now: its words and colour, and the tile that counts it. */
interface SituationV1 {
  readonly label: string;
  readonly tone: DeskToneV1;
  readonly tile: TileIdV1;
  /** What asks for someone. */
  readonly warning?: string;
}

const OUTCOMES_V1: Record<NonNullable<FileV1['lastOutcome']>, SituationV1> = {
  applied: { label: 'Lançado', tone: 'success', tile: 'done' },
  'no-changes': { label: 'Sem mudança', tone: 'neutral', tile: 'same' },
  blocked: { label: 'Nada lançado — ver Auditoria', tone: 'warning', tile: 'attention' },
  rejected: { label: 'Recusado pelo banco', tone: 'danger', tile: 'failed' },
  unreadable: { label: 'Planilha não reconhecida', tone: 'warning', tile: 'failed' },
  ignored: { label: 'Ignorado (não é de professor)', tone: 'neutral', tile: 'other' },
  'too-large': { label: 'Arquivo grande demais', tone: 'warning', tile: 'failed' },
  failed: { label: 'Falhou — nova tentativa automática', tone: 'danger', tile: 'failed' },
};

function notesSituationV1(file: FileV1): SituationV1 {
  if (file.removed) return { label: 'Removido da pasta', tone: 'neutral', tile: 'other' };
  if (file.state === 'reading') return { label: 'Lendo', tone: 'accent', tile: 'waiting' };
  // A failed read waits for its next try too: what shows is that it failed.
  if (file.state === 'pending' && file.lastOutcome !== 'failed')
    return { label: 'Aguardando', tone: 'accent', tile: 'waiting' };
  if (!file.lastOutcome) return { label: 'Ainda não lido', tone: 'neutral', tile: 'other' };
  const situation = OUTCOMES_V1[file.lastOutcome];
  const held = [
    // Students waiting for the Relação (different name, not in it): their notes arrive when it is
    // fixed. A save that changes nothing else leaves them held.
    file.heldStudents && (file.lastOutcome === 'applied' || file.lastOutcome === 'no-changes')
      ? `${file.heldStudents} aluno(s) retido(s) — ver Auditoria`
      : null,
    // A class/subject of this workbook already comes from another one of the folder (BN-DEC-072).
    file.heldOffers ? 'Turma/disciplina de outra planilha — ver Histórico' : null,
  ].filter(Boolean);
  if (held.length === 0) return situation;
  const warning = held.join(' · ');
  // A failure is counted as one, whatever else of the workbook waits for someone.
  return situation.tile === 'failed'
    ? { ...situation, warning }
    : { ...situation, tone: 'warning', tile: 'attention', warning };
}

const LINK_OUTCOMES_V1: Record<NonNullable<LinkFileV1['lastOutcome']>, SituationV1> = {
  unchanged: { label: 'Em dia', tone: 'success', tile: 'same' },
  written: { label: 'Atualizado', tone: 'success', tile: 'done' },
  'no-links': { label: 'Sem vínculos', tone: 'neutral', tile: 'other' },
  locked: {
    label: 'Aberto por alguém — nova tentativa automática',
    tone: 'warning',
    tile: 'attention',
  },
  'changed-meanwhile': {
    label: 'Salvo durante a atualização — nova tentativa',
    tone: 'accent',
    tile: 'waiting',
  },
  settling: { label: 'Aguardando o salvamento terminar', tone: 'accent', tile: 'waiting' },
  'too-large': { label: 'Arquivo grande demais', tone: 'warning', tile: 'failed' },
  gone: { label: 'Removido', tone: 'neutral', tile: 'other' },
  failed: { label: 'Falhou', tone: 'danger', tile: 'failed' },
};

function linksSituationV1(file: LinkFileV1): SituationV1 {
  if (file.state === 'working') return { label: 'Atualizando', tone: 'accent', tile: 'waiting' };
  const outcome = file.lastOutcome;
  if (file.state === 'pending') {
    // Waiting for another try, what shows is why the last one did not go through.
    if (outcome === 'failed') return OUTCOMES_V1.failed;
    if (outcome !== 'locked' && outcome !== 'changed-meanwhile' && outcome !== 'settling')
      return { label: 'Aguardando', tone: 'accent', tile: 'waiting' };
  }
  return outcome
    ? LINK_OUTCOMES_V1[outcome]
    : { label: 'Ainda não conferido', tone: 'neutral', tile: 'other' };
}

const ACTION_LABELS: Record<string, string> = {
  enable: 'ligou a leitura',
  disable: 'desligou a leitura',
  pause: 'pausou',
  resume: 'retomou',
  'read-all': 'pediu para ler tudo',
  'set-wait': 'mudou a espera',
  'set-parallel': 'mudou o paralelo',
  'read-now': 'pediu para ler um arquivo',
  'set-folder': 'escolheu a pasta',
  'add-source': 'adicionou uma fonte',
  'remove-source': 'removeu uma fonte',
  'reread-year': 'atualizou os alunos; planilhas do ano lidas de novo',
  'links-on': 'ligou a atualização de vínculos',
  'links-off': 'desligou a atualização de vínculos',
  'links-add-target': 'adicionou uma pasta aos vínculos',
  'links-remove-target': 'removeu uma pasta dos vínculos',
  'links-check-all': 'pediu para conferir todos os vínculos',
  'links-refresh-now': 'pediu para atualizar os vínculos de um arquivo',
  'links-recalc-on': 'ligou o recálculo das células',
  'links-recalc-off': 'desligou o recálculo das células',
};

/** What each control change shows after its label. */
const CONTROL_DETAILS: Readonly<Record<string, (detail: Record<string, unknown>) => string>> = {
  'set-folder': (detail) => ` (${String(detail.year)}: ${String(detail.folderPath)})`,
  'add-source': (detail) => ` (${String(detail.year)}: ${String(detail.path)})`,
  'reread-year': (detail) => ` (${String(detail.year)})`,
  'links-add-target': (detail) => ` (${String(detail.path)})`,
  'set-wait': (detail) => ` (${String(detail.seconds)} s)`,
  'set-parallel': (detail) => ` (${String(detail.count)})`,
};

function time(value: number | null): string {
  if (value === null) return '—';
  return localDayMonthTimeTextV1(value);
}

/** A duration in minutes and seconds only ("1 min 42 s", "8 s"). */
export function minutesSecondsV1(ms: number | null | undefined): string | null {
  if (ms === null || ms === undefined || !Number.isFinite(ms) || ms < 0) return null;
  const total = Math.round(ms / 1000);
  const minutes = Math.floor(total / 60);
  const rest = total % 60;
  return minutes === 0 ? `${rest} s` : `${minutes.toLocaleString('pt-BR')} min ${rest} s`;
}

/** "1 min 42 s após salvar"; nothing when the arrival did not come from a save. */
function afterSaveV1(file: Pick<FileV1, 'lastAppliedAt' | 'lastSavedToWrittenMs'>): string | null {
  const after = file.lastAppliedAt ? minutesSecondsV1(file.lastSavedToWrittenMs) : null;
  return after && `${after} após salvar`;
}

type EventDetailV1 = Record<string, unknown>;
/** A list of names from an event, joined; anything else as it came. */
const namesV1 = (value: unknown) =>
  Array.isArray(value) ? value.map(String).join(', ') : String(value);
/** "e mais N" when an event lists only the first few of its classes/subjects. */
const moreV1 = (detail: EventDetailV1) => {
  const listed = Array.isArray(detail.offers) ? detail.offers.length : 0;
  const count = typeof detail.count === 'number' ? detail.count : listed;
  return count > listed ? ` e mais ${count - listed}` : '';
};
const EVENT_TEXTS_V1 = new Map<string, (detail: EventDetailV1) => string>([
  [
    'control',
    (detail) => {
      const action = typeof detail.action === 'string' ? detail.action : '';
      const extra = CONTROL_DETAILS[action]?.(detail) ?? '';
      return `${ACTION_LABELS[action] ?? action}${extra}`;
    },
  ],
  ['webhook-subscribed', () => 'aviso da Graph ativado'],
  ['webhook-renewed', () => 'aviso da Graph renovado'],
  ['delta-resync', () => 'OneDrive pediu nova listagem das fontes'],
  ['source-listing', (detail) => `fontes listadas (${String(detail.files)} arquivos)`],
  ['webhook-error', () => 'não foi possível ativar o aviso da Graph; conferência a cada minuto'],
  ['breaker-open', () => 'disjuntor: leitura pausada por 15 minutos após falhas seguidas'],
  ['stale-notice', () => 'aviso por e-mail: OneDrive sem leitura há 6 horas'],
  ['stale-notice-back', () => 'aviso por e-mail: leitura do OneDrive voltou'],
  ['graph-error', () => 'falha ao consultar o OneDrive'],
  ['full-check', (detail) => `conferência completa da pasta (${String(detail.files)} arquivos)`],
  [
    'parallel',
    (detail) => `leituras ao mesmo tempo: ${String(detail.from)} → ${String(detail.to)}`,
  ],
  [
    'relation-changed',
    (detail) => `Relação mudou: ${String(detail.reread)} planilha(s) lidas de novo`,
  ],
  // BN-DEC-072: a class/subject of another workbook of the folder, held; taken when that one left.
  [
    'offers-held',
    (detail) =>
      `${String(detail.file)}: ${String(detail.count)} turma(s)/disciplina(s) não lançada(s); já vêm de ${namesV1(detail.owners)}`,
  ],
  [
    'offers-taken',
    (detail) =>
      `${String(detail.file)} passou a lançar ${namesV1(detail.offers)}${moreV1(detail)} (antes de ${namesV1(detail.from)})`,
  ],
  [
    'offer-owners-seeded',
    (detail) => `planilha dona: ${String(detail.files)} planilha(s) relida(s) para registrar`,
  ],
  ['links-failed', (detail) => `não foi possível atualizar os vínculos de ${String(detail.file)}`],
  ['links-listing', (detail) => `vínculos: ${String(detail.files)} planilha(s) conferida(s)`],
  [
    'links-recalc-skipped',
    (detail) => `recálculo de ${String(detail.file)}: ${String(detail.note)}`,
  ],
]);

function eventText(event: OneDriveSyncStatusV1['events'][number]): string {
  let detail: EventDetailV1;
  try {
    detail = JSON.parse(event.detail) as EventDetailV1;
  } catch {
    detail = {};
  }
  return EVENT_TEXTS_V1.get(event.kind)?.(detail) ?? event.kind;
}

/** The item with the latest date (the file whose grades arrived last, the last links update). */
function latestByV1<T>(items: readonly T[], at: (item: T) => number | null | undefined): T | null {
  let last: T | null = null;
  let lastAt = 0;
  for (const item of items) {
    const value = at(item) ?? 0;
    if (value > lastAt) [last, lastAt] = [item, value];
  }
  return last;
}

/** The workbook's name without its extension. */
const workbookTitleV1 = (name: string) => name.replace(/\.(xlsb|xlsx|xlsm|xls)$/iu, '');

type ChosenItemV1 = Pick<SourceV1, 'itemId' | 'kind' | 'path' | 'setBy' | 'setAt'> & {
  readonly year?: number;
};

/** A workbook of the list, the same for the grades read and for the links kept up to date. */
interface LineV1 extends SituationV1 {
  readonly id: string;
  readonly name: string;
  readonly removed: boolean;
  /** Being read or updated right now. */
  readonly moving: boolean;
  readonly checkedAt: number | null;
  readonly arrivedAt: number | null;
  /** Under the arrival: how long after the save, how many cells. */
  readonly arrival: string | null;
  /** What the last arrival changed. */
  readonly change?: string;
  readonly again: Readonly<{ label: string; request: OneDriveSyncRequestV1; disabled: boolean }>;
}

/** What each choice shows now, in one shape for both. */
interface ViewV1 {
  readonly state: Readonly<{ label: string; tone: DeskToneV1; note?: string }>;
  readonly on: boolean;
  /** Whether it can be switched now: with no source the reading has nothing to turn on for. */
  readonly switchable: boolean;
  readonly paused: boolean;
  readonly last: Readonly<{ label: string; name?: string; text: string }> | null;
  readonly chosen: readonly ChosenItemV1[];
  readonly lines: readonly LineV1[];
}

function notesStateV1(status: OneDriveSyncStatusV1): ViewV1['state'] {
  const { enabled, paused } = status.settings;
  if (!enabled) return { label: 'Desligada', tone: 'neutral' };
  if (status.activeYear === null) return { label: 'Ligada, sem pasta', tone: 'warning' };
  if (status.breakerUntil !== null && status.breakerUntil > Date.now())
    return {
      label: 'Disjuntor',
      tone: 'danger',
      note: `Leitura pausada até ${time(status.breakerUntil)}, após falhas seguidas.`,
    };
  const note = status.webhook.active
    ? undefined
    : 'Sem aviso do OneDrive: a pasta é conferida a cada minuto.';
  return paused
    ? { label: 'Pausada', tone: 'warning', note }
    : { label: 'Ligada', tone: 'success', note };
}

function notesViewV1(status: OneDriveSyncStatusV1): ViewV1 {
  const last = latestByV1(status.files, (file) => file.lastAppliedAt);
  const read = Math.max(0, ...status.files.map((file) => file.lastReadAt ?? 0));
  const { enabled, paused } = status.settings;
  let shown: ViewV1['last'] = null;
  if (last?.lastAppliedAt)
    shown = {
      label: 'Última chegada de notas',
      name: workbookTitleV1(last.name),
      text: [time(last.lastAppliedAt), afterSaveV1(last)].filter(Boolean).join(' · '),
    };
  // Before any workbook has an arrival (`lastAppliedAt`): the last reading.
  else if (read > 0) shown = { label: 'Última leitura', text: time(read) };
  return {
    state: notesStateV1(status),
    on: enabled,
    switchable: enabled || status.activeYear !== null,
    paused: enabled && paused,
    last: shown,
    chosen: status.sources,
    lines: status.files.map((file) => ({
      ...notesSituationV1(file),
      id: file.id,
      name: file.name,
      removed: file.removed,
      moving: file.state === 'reading',
      checkedAt: file.lastReadAt,
      arrivedAt: file.lastAppliedAt ?? null,
      arrival: afterSaveV1(file),
      again: {
        label: `Ler de novo ${file.name}`,
        request: { action: 'read-now', fileId: file.id },
        disabled:
          file.removed ||
          file.state === 'reading' ||
          (file.state === 'pending' && file.lastOutcome !== 'failed'),
      },
    })),
  };
}

/**
 * Links between workbooks (#1541): the sync keeps the copy of the source cells that Excel stores
 * for each link up to date, in the folders (or workbooks) chosen here, and the results of the
 * formulas that depend on them (BN-DEC-048).
 */
function linksViewV1(status: OneDriveSyncStatusV1): ViewV1 {
  const { links, settings } = status;
  let state: ViewV1['state'] = { label: 'Desligada', tone: 'neutral' };
  if (links.enabled)
    state =
      settings.enabled && !settings.paused
        ? { label: 'Ligada', tone: 'success' }
        : { label: 'Parada', tone: 'warning', note: 'Leitura automática desligada ou pausada.' };
  const last = latestByV1(links.files, (file) => file.lastWrittenAt);
  const check = Math.max(0, ...links.files.map((file) => file.lastCheckedAt ?? 0));
  let shown: ViewV1['last'] = null;
  if (last?.lastWrittenAt)
    shown = {
      label: 'Última atualização',
      name: workbookTitleV1(last.name),
      text: time(last.lastWrittenAt),
    };
  else if (check > 0) shown = { label: 'Última conferência', text: time(check) };
  return {
    state,
    on: links.enabled,
    switchable: true,
    paused: false,
    last: shown,
    chosen: links.targets,
    lines: links.files.map((file) => ({
      ...linksSituationV1(file),
      change: file.recalcCells ? `${file.recalcCells} célula(s) recalculada(s)` : undefined,
      warning:
        [
          file.unavailableLinks ? `${file.unavailableLinks} vínculo(s) sem origem acessível` : null,
          file.recalcNote ? `Recálculo: ${file.recalcNote}` : null,
        ]
          .filter(Boolean)
          .join(' · ') || undefined,
      id: file.id,
      name: file.name,
      removed: file.removed,
      moving: file.state === 'working',
      checkedAt: file.lastCheckedAt,
      arrivedAt: file.lastWrittenAt,
      arrival: file.changedCells ? `${file.changedCells} célula(s)` : null,
      again: {
        label: `Atualizar os vínculos de ${file.name}`,
        request: { action: 'links-refresh-now', fileId: file.id },
        disabled: file.state === 'working',
      },
    })),
  };
}

interface TileV1 {
  readonly id: TileIdV1;
  readonly label: string;
  readonly tone: DeskToneV1;
  readonly icon: LucideIcon;
}
const SHARED_TILES_V1: readonly TileV1[] = [
  { id: 'failed', label: 'Falhou', tone: 'danger', icon: CircleX },
  { id: 'waiting', label: 'Aguardando', tone: 'accent', icon: Clock },
  { id: 'other', label: 'Outras', tone: 'neutral', icon: Ellipsis },
];

/** The words, tiles and commands of each choice; both are the same screen. */
const CHOICES_V1 = {
  notes: {
    label: 'Notas',
    name: 'Leitura automática',
    icon: FileSpreadsheet,
    view: notesViewV1,
    on: 'enable',
    off: 'disable',
    checkAll: 'read-all',
    pauses: true,
    chosen: 'Fontes',
    noneChosen: 'Nenhuma fonte escolhida.',
    adding: 'Adicionar fonte',
    remove: 'remove-source',
    list: 'Planilhas',
    noneListed: 'Nenhuma planilha lida ainda.',
    columns: ['Lido', 'Notas chegaram', 'Aviso'],
    when: ['lido', 'notas'],
    tiles: [
      { id: 'done', label: 'Lançado', tone: 'success', icon: CircleCheck },
      { id: 'same', label: 'Sem mudança', tone: 'neutral', icon: Equal },
      { id: 'attention', label: 'Com pendência', tone: 'warning', icon: ShieldAlert },
      ...SHARED_TILES_V1,
    ],
  },
  links: {
    label: 'Vínculos',
    name: 'Vínculos entre planilhas',
    icon: Link2,
    view: linksViewV1,
    on: 'links-on',
    off: 'links-off',
    checkAll: 'links-check-all',
    pauses: false,
    chosen: 'Pastas e planilhas',
    noneChosen: 'Nenhuma pasta escolhida.',
    adding: 'Adicionar aos vínculos',
    remove: 'links-remove-target',
    list: 'Planilhas com vínculos',
    noneListed: 'Nenhuma planilha conferida ainda.',
    columns: ['Conferido', 'Atualizado', 'Mudança ou aviso'],
    when: ['conferido', 'atualizado'],
    tiles: [
      { id: 'done', label: 'Atualizado', tone: 'success', icon: CircleCheck },
      { id: 'same', label: 'Em dia', tone: 'success', icon: CheckCheck },
      { id: 'attention', label: 'Aberto', tone: 'warning', icon: LockKeyhole },
      ...SHARED_TILES_V1,
    ],
  },
} as const satisfies Record<ChoiceV1, unknown>;
type ChoiceTextsV1 = (typeof CHOICES_V1)[ChoiceV1];

/** Sends a command; true when the sync answered with its status (the command went through). */
type SendV1 = (request: OneDriveSyncRequestV1) => Promise<boolean>;
/** One command at a time: the one on its way (`sending`) and how to send another. */
type CommandsV1 = Readonly<{ sending: OneDriveSyncRequestV1 | null; send: SendV1 }>;

/** A command's button: while one is on its way the others wait, and that one says so. */
function CommandButtonV1({
  request,
  commands: { sending, send },
  isDisabled = false,
  ...button
}: Omit<ComponentProps<typeof Button>, 'onPress' | 'isPending'> &
  Readonly<{ request: OneDriveSyncRequestV1; commands: CommandsV1 }>) {
  const mine = sending !== null && JSON.stringify(sending) === JSON.stringify(request);
  return (
    <Button
      {...button}
      size="sm"
      isPending={mine}
      isDisabled={isDisabled || (sending !== null && !mine)}
      onPress={() => void send(request)}
    />
  );
}

/** On, paused or off, with its switch, and what arrived last. */
function SyncNowV1({
  choice,
  view: { on, switchable, state, last },
  commands,
}: Readonly<{ choice: ChoiceTextsV1; view: ViewV1; commands: CommandsV1 }>) {
  return (
    <>
      <div className="sync-state__head">
        <strong>
          <span className="sync-pulse" data-live={state.tone === 'success' || undefined} />
          {state.label}
        </strong>
        <CommandButtonV1
          request={{ action: on ? choice.off : choice.on }}
          commands={commands}
          variant={on ? 'danger-soft' : 'primary'}
          isDisabled={!switchable}
        >
          <Power aria-hidden="true" />
          {on ? 'Desligar' : 'Ligar'}
        </CommandButtonV1>
      </div>
      {last ? (
        <p>
          <small>{last.label}</small>
          {last.name ? <strong title={last.name}>{last.name}</strong> : null}
          <span>{last.text}</span>
        </p>
      ) : null}
      {state.note ? (
        <p data-tone={state.tone === 'danger' ? 'danger' : 'warning'}>{state.note}</p>
      ) : null}
    </>
  );
}

/** How the choice stands now and, when a command or a reading fails, the failure. */
function SyncStateV1({
  choice,
  view,
  failure,
  commands,
}: Readonly<{
  choice: ChoiceTextsV1;
  view: ViewV1 | null;
  failure: string | null;
  commands: CommandsV1;
}>) {
  return (
    <div className="desk-stat" data-tone={view?.state.tone ?? 'neutral'}>
      <section
        className="desk-stat__tile sync-state"
        aria-label={`Situação: ${choice.name}`}
        aria-busy={!view}
      >
        {view ? (
          <>
            <SyncNowV1 choice={choice} view={view} commands={commands} />
            {failure ? (
              <p data-tone="danger" role="alert">
                {failure}
              </p>
            ) : null}
          </>
        ) : (
          <>
            <Skeleton className="h-4 w-24 rounded-full" />
            <Skeleton className="h-3 w-40 rounded-full" />
            <Skeleton className="h-3 w-32 rounded-full" />
          </>
        )}
      </section>
    </div>
  );
}

/** A workbook or a folder, where a person's line has the photo. */
const FileIconV1 = ({ icon: Icon }: Readonly<{ icon: LucideIcon }>) => (
  <span className="sync-file" aria-hidden="true">
    <Icon size={15} />
  </span>
);

/** The folders and workbooks chosen (what is read, or whose links are kept), each removable. */
function ChosenItemsV1({
  choice,
  items,
  canAdd,
  onAdd,
  commands,
}: Readonly<{
  choice: ChoiceTextsV1;
  /** Null while the first status is on its way. */
  items: readonly ChosenItemV1[] | null;
  canAdd: boolean;
  onAdd: () => void;
  commands: CommandsV1;
}>) {
  const title = useId();
  return (
    <section className="desk-group sync-chosen" aria-labelledby={title}>
      <div className="sync-chosen__head">
        <h3 id={title} className="desk-group__label">
          {choice.chosen}
        </h3>
        <Button
          size="sm"
          variant="ghost"
          isDisabled={!canAdd || !items || commands.sending !== null}
          onPress={onAdd}
        >
          <Plus aria-hidden="true" />
          Adicionar
        </Button>
      </div>
      {items?.length === 0 ? <p>{choice.noneChosen}</p> : null}
      <ul>
        {items ? null : <Skeleton className="h-[1.85rem] rounded-lg" />}
        {items?.map((item) => {
          const slash = item.path.lastIndexOf('/');
          return (
            <li key={item.itemId} title={`${item.path}\n${item.setBy} em ${time(item.setAt)}`}>
              <DeskPersonV1
                photo={<FileIconV1 icon={item.kind === 'folder' ? FolderOpen : FileSpreadsheet} />}
                name={item.path.slice(slash + 1)}
                note={
                  <>
                    {item.year === undefined ? null : (
                      <DeskValueV1 tone="accent">{item.year}</DeskValueV1>
                    )}
                    {item.path.slice(0, Math.max(slash, 0))}
                  </>
                }
              />
              <CommandButtonV1
                request={{ action: choice.remove, itemId: item.itemId }}
                commands={commands}
                variant="ghost"
                isIconOnly
                aria-label={`Remover ${item.path}`}
              >
                <Trash2 aria-hidden="true" />
              </CommandButtonV1>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** How many workbooks are read at once, of the most it can: the reading itself sets it. */
function ParallelV1({ now, most }: Readonly<{ now: number; most: number }>) {
  return (
    <p className="desk-group sync-parallel">
      <span className="desk-group__label">Leituras ao mesmo tempo</span>
      <span className="sync-parallel__marks" aria-hidden="true">
        {Array.from({ length: most }, (_, index) => (
          <i key={index} data-on={index < now || undefined} />
        ))}
      </span>
      <strong>
        {now} de {most}
      </strong>
    </p>
  );
}

/** How many workbooks are in each situation; a tap keeps only those on the list, another tap
 * brings all back. */
function TilesV1({
  tiles,
  lines,
  chosen,
  onChoose,
}: Readonly<{
  tiles: readonly TileV1[];
  lines: readonly LineV1[] | null;
  chosen: TileIdV1 | null;
  onChoose: (tile: TileIdV1 | null) => void;
}>) {
  return (
    <ul className="desk-stats sync-tiles desk-strip" aria-label="Planilhas por situação">
      {tiles.map(({ id, ...look }) => {
        const count = lines?.filter((line) => line.tile === id).length ?? 0;
        const pressed = chosen === id;
        return (
          <DeskStatV1
            key={id}
            {...look}
            value={lines ? count : '–'}
            share={lines?.length ? count / lines.length : 0}
            pressed={pressed}
            disabled={count === 0 && !pressed}
            onOpen={() => onChoose(pressed ? null : id)}
          />
        );
      })}
    </ul>
  );
}

/** What changed and the warning of a workbook, on one line each; the whole text opens over them. */
function LineNotesV1({ line }: Readonly<{ line: LineV1 }>) {
  if (!line.change && !line.warning) return null;
  const Icon = line.warning ? TriangleAlert : Info;
  const notes = (
    <>
      {line.change ? <span>{line.change}</span> : null}
      {line.warning ? <span data-warning>{line.warning}</span> : null}
    </>
  );
  return (
    <Popover>
      <Button
        size="sm"
        variant="ghost"
        className="sync-notes"
        data-tone={line.warning ? 'warning' : 'neutral'}
      >
        <Icon aria-hidden="true" />
        <span>{notes}</span>
      </Button>
      <Popover.Content className="sync-more" placement="bottom start">
        <Popover.Dialog>
          <Popover.Heading>{workbookTitleV1(line.name)}</Popover.Heading>
          {notes}
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

/** The workbooks of a choice: how many are in each situation and, under them, one line each. */
function WorkbooksV1({
  choice,
  lines,
  commands,
}: Readonly<{
  choice: ChoiceTextsV1;
  /** Null while the first status is on its way. */
  lines: readonly LineV1[] | null;
  commands: CommandsV1;
}>) {
  const [tile, setTile] = useState<TileIdV1 | null>(null);
  const shown = lines?.filter((line) => tile === null || line.tile === tile) ?? [];
  const [checked, arrived, notes] = choice.columns;
  const situation = choice.tiles.find(({ id }) => id === tile)?.label;
  return (
    <div className="sync-view">
      {lines?.length === 0 ? null : (
        <TilesV1 tiles={choice.tiles} lines={lines} chosen={tile} onChoose={setTile} />
      )}
      <DeskCardV1
        icon={choice.icon}
        title={choice.list}
        count={lines ? shown.filter((line) => tile !== null || !line.removed).length : null}
        note={situation}
        reading={lines === null}
      >
        {lines === null ? <DeskLinesSkeletonV1 /> : null}
        {lines?.length === 0 ? (
          <DeskEmptyV1 icon={choice.icon}>{choice.noneListed}</DeskEmptyV1>
        ) : null}
        {lines?.length && shown.length === 0 ? (
          <DeskEmptyV1 icon={CircleCheck}>Nenhuma planilha nesta situação.</DeskEmptyV1>
        ) : null}
        {shown.length > 0 ? (
          <Table>
            <Table.ScrollContainer
              className="desk-scroll sync-table"
              tabIndex={0}
              role="region"
              aria-label={`Rolagem: ${choice.list}`}
            >
              <Table.Content aria-label={choice.list}>
                <Table.Header>
                  <Table.Column isRowHeader>Planilha</Table.Column>
                  <Table.Column className="desk-extra">{checked}</Table.Column>
                  <Table.Column className="desk-extra">{arrived}</Table.Column>
                  <Table.Column>{notes}</Table.Column>
                  <Table.Column>
                    <span className="sr-only">Atualizar</span>
                  </Table.Column>
                </Table.Header>
                <Table.Body>
                  {shown.map((line) => (
                    <Table.Row
                      key={line.id}
                      id={line.id}
                      textValue={line.name}
                      className="desk-line sync-line"
                      data-tone={line.tone}
                      data-moving={line.moving || undefined}
                    >
                      <Table.Cell>
                        <DeskPersonV1
                          photo={<FileIconV1 icon={FileSpreadsheet} />}
                          name={<span title={line.name}>{workbookTitleV1(line.name)}</span>}
                          note={
                            <>
                              {line.label}
                              {line.arrivedAt || line.checkedAt ? (
                                <span className="sync-when">
                                  {' · '}
                                  <span>
                                    {choice.when[line.arrivedAt ? 1 : 0]}{' '}
                                    {time(line.arrivedAt ?? line.checkedAt)}
                                  </span>
                                </span>
                              ) : null}
                            </>
                          }
                        />
                      </Table.Cell>
                      <Table.Cell className="desk-extra">{time(line.checkedAt)}</Table.Cell>
                      <Table.Cell className="desk-extra">
                        <span className="sync-arrival">
                          {time(line.arrivedAt)}
                          {line.arrival ? <small>{line.arrival}</small> : null}
                        </span>
                      </Table.Cell>
                      <Table.Cell>
                        <LineNotesV1 line={line} />
                      </Table.Cell>
                      <Table.Cell>
                        <CommandButtonV1
                          request={line.again.request}
                          commands={commands}
                          variant="ghost"
                          isIconOnly
                          className="sync-again"
                          aria-label={line.again.label}
                          isDisabled={line.again.disabled}
                        >
                          <RotateCw aria-hidden="true" />
                        </CommandButtonV1>
                      </Table.Cell>
                    </Table.Row>
                  ))}
                </Table.Body>
              </Table.Content>
            </Table.ScrollContainer>
          </Table>
        ) : null}
      </DeskCardV1>
    </div>
  );
}

/** Who changed what and when; closed, its line tells the last one. */
function HistoryV1({ events }: Readonly<{ events: OneDriveSyncStatusV1['events'] }>) {
  const last = events[0];
  return (
    <details className="desk-card sync-history">
      <summary className="desk-card__head">
        <span className="desk-icon" data-tone="neutral" aria-hidden="true">
          <History size={16} />
        </span>
        <h3>Histórico</h3>
        <span className="desk-card__note">
          {last ? `${time(last.at)} · ${eventText(last)}` : 'Nenhuma alteração registrada.'}
        </span>
        {last ? <ChevronRight size={16} aria-hidden="true" /> : null}
      </summary>
      {last ? (
        <ol>
          {events.map((event, index) => (
            <li key={`${event.at}-${index}`}>
              <time>{time(event.at)}</time>
              <span>
                <strong>{event.actor ?? 'Sistema'}</strong> {eventText(event)}
              </span>
            </li>
          ))}
        </ol>
      ) : null}
    </details>
  );
}

const SAMPLE_LABELS: Readonly<Record<PreviewV1['sample']['outcome'], string>> = {
  ready: 'reconhecida',
  blocked: 'reconhecida, com pendências que impedem o lançamento',
  unreadable: 'planilha não reconhecida',
  'too-large': 'arquivo grande demais',
  failed: 'falhou',
  none: 'nenhuma planilha',
};

function webhookLabelV1(accepted: boolean | null): string {
  if (accepted === true) return 'aceito';
  if (accepted === false) return 'recusado — a pasta será conferida a cada minuto';
  return 'não testado';
}

function PreviewSummary({ preview }: Readonly<{ preview: PreviewV1 }>) {
  const { sample } = preview;
  return (
    <div className="sync-picker__preview">
      <strong>
        {preview.workbooks} planilha(s) ·{' '}
        {PT_BR_UP_TO_1_DECIMAL_V1.format(preview.workbookBytes / 1048576)} MB
      </strong>
      <span>
        Leitura de teste (sem gravar): {SAMPLE_LABELS[sample.outcome]}
        {sample.readMs !== null && sample.readMs > 0
          ? ` em ${minutesSecondsV1(sample.readMs)}`
          : ''}
      </span>
      <span>Aviso da Graph: {webhookLabelV1(preview.webhook.accepted)}</span>
      {preview.names.length > 0 ? <small>{preview.names.join(' · ')}</small> : null}
    </div>
  );
}

/**
 * Navigates the secretaria's OneDrive and chooses the folder shown or one of its workbooks: a
 * source of the reading (after a preview) or a folder whose links are kept up to date.
 */
function SourcePickerV1({
  title,
  folderLabel,
  fileLabel,
  previewRequired,
  failure,
  onChosen,
  onCancel,
}: Readonly<{
  title: string;
  folderLabel: string;
  fileLabel: string;
  previewRequired: boolean;
  /** The sync did not take the choice (or does not answer). */
  failure: string | null;
  onChosen: (source: ChosenSourceV1) => Promise<void>;
  onCancel: () => void;
}>) {
  const [trail, setTrail] = useState<Array<{ id: string; name: string }>>([]);
  const [folders, setFolders] = useState<FolderV1[]>([]);
  const [workbooks, setWorkbooks] = useState<WorkbookEntryV1[]>([]);
  const [preview, setPreview] = useState<PreviewV1 | null>(null);
  /** What is on its way: the list, the preview, or the item chosen (its id). */
  const [busy, setBusy] = useState<string | null>('list');
  const [ownFailure, setOwnFailure] = useState<string | null>(null);
  const [listFailed, setListFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const current = trail.at(-1) ?? null;
  const path = trail.map((item) => item.name).join('/');
  const shownFailure = ownFailure ?? failure;

  useEffect(() => {
    const controller = new AbortController();
    setBusy('list');
    setPreview(null);
    setOwnFailure(null);
    setListFailed(false);
    void requestOneDriveSyncV1(
      { action: 'folders', parentId: current?.id ?? null },
      controller.signal,
    )
      .then((answer) => {
        // A failed list never leaves the previous folder's list on screen under the new path.
        setFolders(answer.state === 'folders' ? answer.folders : []);
        setWorkbooks(answer.state === 'folders' ? (answer.files ?? []) : []);
        if (answer.state !== 'folders') {
          setOwnFailure('Não foi possível listar as pastas do OneDrive.');
          setListFailed(true);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (!controller.signal.aborted) setBusy(null);
      });
    return () => controller.abort();
  }, [current?.id, attempt]);

  // The folder on screen now: a preview that comes back after the user moved on is dropped, so
  // "Usar esta pasta" never saves a folder with the preview of another.
  const shown = useRef<string | null>(null);
  shown.current = current?.id ?? null;
  const runPreview = async () => {
    if (!current) return;
    const folderId = current.id;
    setBusy('preview');
    setOwnFailure(null);
    try {
      const answer = await requestOneDriveSyncV1({
        action: 'preview',
        folderId,
        testWebhook: true,
      });
      if (shown.current !== folderId) return;
      if (answer.state === 'preview') setPreview(answer.preview);
      else setOwnFailure('Não foi possível ver a prévia desta pasta.');
    } finally {
      if (shown.current === folderId) setBusy(null);
    }
  };
  const choose = (source: ChosenSourceV1) => {
    setBusy(source.itemId);
    void onChosen(source).finally(() => setBusy(null));
  };

  return (
    <>
      <Modal.Header>
        <Modal.Heading>{title}</Modal.Heading>
      </Modal.Header>
      <Modal.Body>
        <nav aria-label="Caminho da pasta">
          <Button size="sm" variant="ghost" onPress={() => setTrail([])}>
            OneDrive da secretaria
          </Button>
          {trail.map((item, index) => (
            <Fragment key={item.id}>
              <ChevronRight size={14} aria-hidden="true" />
              <Button size="sm" variant="ghost" onPress={() => setTrail(trail.slice(0, index + 1))}>
                {item.name}
              </Button>
            </Fragment>
          ))}
        </nav>
        <div className="sync-picker__list" aria-busy={busy === 'list'}>
          {busy === 'list' ? (
            <Spinner size="sm" aria-label="Lendo a pasta" />
          ) : (
            <ul>
              {folders.length === 0 && workbooks.length === 0 ? (
                <li className="sync-picker__none">Nada aqui.</li>
              ) : null}
              {folders.map((folder) => (
                <li key={folder.id}>
                  <Button
                    size="sm"
                    variant="ghost"
                    fullWidth
                    onPress={() => setTrail([...trail, { id: folder.id, name: folder.name }])}
                  >
                    <FolderOpen aria-hidden="true" />
                    <span>{folder.name}</span>
                    <ChevronRight aria-hidden="true" />
                  </Button>
                </li>
              ))}
              {/* Each workbook can be chosen as a source on its own (e.g. the Relação). */}
              {workbooks.map((workbook) => (
                <li key={workbook.id} className="sync-picker__file">
                  <FileSpreadsheet size={16} aria-hidden="true" />
                  <span>{workbook.name}</span>
                  <Button
                    size="sm"
                    variant="secondary"
                    isPending={busy === workbook.id}
                    isDisabled={busy !== null && busy !== workbook.id}
                    onPress={() =>
                      choose({
                        kind: 'file',
                        itemId: workbook.id,
                        path: path ? `${path}/${workbook.name}` : workbook.name,
                      })
                    }
                  >
                    {fileLabel}
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {preview ? <PreviewSummary preview={preview} /> : null}
        {shownFailure ? (
          <p className="sync-picker__failure" role="alert">
            {shownFailure}
            {listFailed ? (
              <Button size="sm" variant="ghost" onPress={() => setAttempt((value) => value + 1)}>
                Tentar de novo
              </Button>
            ) : null}
          </p>
        ) : null}
      </Modal.Body>
      <Modal.Footer>
        <Button variant="ghost" onPress={onCancel}>
          Cancelar
        </Button>
        {previewRequired ? (
          <Button
            variant="secondary"
            isDisabled={!current || (busy !== null && busy !== 'preview')}
            isPending={busy === 'preview'}
            onPress={() => void runPreview()}
          >
            Ver prévia desta pasta
          </Button>
        ) : null}
        <Button
          variant="primary"
          isDisabled={
            !current || (previewRequired && !preview) || (busy !== null && busy !== current.id)
          }
          isPending={busy !== null && busy === current?.id}
          onPress={() => {
            if (current) choose({ kind: 'folder', itemId: current.id, path });
          }}
        >
          {folderLabel}
        </Button>
      </Modal.Footer>
    </>
  );
}

/** A status with a file being read, or a workbook's links being refreshed. */
function statusMovingV1(answer: OneDriveSyncResponseV1): boolean {
  // A file waiting for a later retry is not moving: only a read in progress asks every 10 s.
  return (
    answer.state !== 'status' ||
    answer.status.files.some((file) => file.state === 'reading') ||
    answer.status.links.files.some((file) => file.state === 'working')
  );
}

/**
 * Reads the status while the page is visible: every 10 s while something moves (or the last read
 * failed), every 60 s when everything is still, and not at all after 10 min without the user
 * touching the page (the next click, key or touch reads at once). A read made while the phone had
 * the page in the background can fail on its own; only repeated failures of this refresh are shown.
 */
function useStatusRefreshV1(
  isActive: boolean,
  apply: (answer: OneDriveSyncResponseV1) => void,
  loaded: RefObject<boolean>,
  answered: RefObject<number>,
): void {
  useEffect(() => {
    if (!isActive) return undefined;
    let controller = new AbortController();
    let misses = 0;
    let timer: number | undefined;
    let moving = true;
    let lastTouch = Date.now();
    let paused = false;
    const applyRefresh = (answer: OneDriveSyncResponseV1) => {
      moving = statusMovingV1(answer);
      if (answer.state === 'unavailable' && loaded.current && ++misses < REFRESH_FAILURES_SHOWN)
        return;
      if (answer.state !== 'unavailable') misses = 0;
      apply(answer);
    };
    const schedule = (ms: number) => {
      window.clearTimeout(timer);
      timer = window.setTimeout(refresh, ms);
    };
    function refresh() {
      if (document.visibilityState === 'hidden') return;
      if (Date.now() - lastTouch >= REFRESH_PAUSE_AFTER_MS) {
        paused = true;
        return;
      }
      controller.abort();
      controller = new AbortController();
      const before = answered.current;
      void requestOneDriveSyncV1({ action: 'status' }, controller.signal)
        .then((answer) => {
          // Asked before a command was answered, it can still tell how things were before it.
          if (answered.current === before) applyRefresh(answer);
        })
        .catch(() => undefined)
        .finally(() => {
          if (!controller.signal.aborted) schedule(moving ? REFRESH_BUSY_MS : REFRESH_IDLE_MS);
        });
    }
    const onTouch = () => {
      lastTouch = Date.now();
      if (!paused) return;
      paused = false;
      refresh();
    };
    // Back on the page: give the network a moment to wake up, then read.
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        lastTouch = Date.now();
        paused = false;
        schedule(RESUME_DELAY_MS);
      } else {
        window.clearTimeout(timer);
        controller.abort();
      }
    };
    refresh();
    document.addEventListener('visibilitychange', onVisibility);
    for (const name of ['pointerdown', 'keydown'] as const)
      window.addEventListener(name, onTouch, { passive: true });
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      for (const name of ['pointerdown', 'keydown'] as const)
        window.removeEventListener(name, onTouch);
    };
  }, [answered, apply, isActive, loaded]);
}

/** How the choice stands, its commands and what it reads. */
function SyncPanelV1({
  choice,
  status,
  view,
  failure,
  commands,
  canAdd,
  onAdd,
}: Readonly<{
  choice: ChoiceTextsV1;
  status: OneDriveSyncStatusV1 | null;
  view: ViewV1 | null;
  failure: string | null;
  commands: CommandsV1;
  canAdd: boolean;
  onAdd: () => void;
}>) {
  return (
    <>
      <SyncStateV1 choice={choice} view={view} failure={failure} commands={commands} />
      <div className="desk-buttons sync-actions">
        <CommandButtonV1
          request={{ action: choice.checkAll }}
          commands={commands}
          variant="secondary"
          isDisabled={!view?.on}
        >
          <RefreshCcw aria-hidden="true" />
          Conferir tudo
        </CommandButtonV1>
        {choice.pauses ? (
          <CommandButtonV1
            request={{ action: view?.paused ? 'resume' : 'pause' }}
            commands={commands}
            variant="secondary"
            isDisabled={!view?.on}
          >
            {view?.paused ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}
            {view?.paused ? 'Retomar' : 'Pausar'}
          </CommandButtonV1>
        ) : null}
      </div>
      <DeskMoreV1 label={choice.chosen} active={view?.chosen.length}>
        <ChosenItemsV1
          choice={choice}
          items={view?.chosen ?? null}
          canAdd={canAdd}
          onAdd={onAdd}
          commands={commands}
        />
        {choice.pauses && status ? (
          <ParallelV1 now={status.settings.maxParallel} most={status.parallelCeiling} />
        ) : null}
      </DeskMoreV1>
    </>
  );
}

export function OneDriveSyncPageV1({ isActive = true }: { isActive?: boolean } = {}) {
  const year = useGradebookYear()?.year ?? null;
  const [choiceId, setChoiceId] = useState<ChoiceV1>('notes');
  const [adding, setAdding] = useState(false);
  const [status, setStatus] = useState<OneDriveSyncStatusV1 | null>(null);
  const [failure, setFailure] = useState<string | null>(null);
  const [sending, setSending] = useState<OneDriveSyncRequestV1 | null>(null);
  const loaded = useRef(false);
  /** How many commands were answered. */
  const answered = useRef(0);

  const apply = useCallback((answer: OneDriveSyncResponseV1) => {
    if (answer.state === 'status') {
      setStatus(answer.status);
      setFailure(null);
      loaded.current = true;
    } else if (answer.state === 'not-authorized')
      setFailure('Sua sessão não possui autorização para esta área.');
    else setFailure('A leitura automática não respondeu agora. Tente de novo em instantes.');
  }, []);

  const send = useCallback(
    async (request: OneDriveSyncRequestV1) => {
      setSending(request);
      try {
        const answer = await requestOneDriveSyncV1(request);
        answered.current += 1;
        apply(answer);
        return answer.state === 'status';
      } finally {
        setSending(null);
      }
    },
    [apply],
  );

  useStatusRefreshV1(isActive, apply, loaded, answered);

  const choice = CHOICES_V1[choiceId];
  const view = status && choice.view(status);
  const commands = { sending, send };
  const onSite = useGradesOnSiteV1(year, isActive);
  // A source is of a year that has workbooks; the folders of the links are of none.
  const canAdd = choiceId === 'links' || (year !== null && !onSite);
  const add = async ({ itemId, kind, path }: ChosenSourceV1) => {
    const item = { itemId, kind, path: path.slice(0, 400) };
    let request: OneDriveSyncRequestV1 = { action: 'links-add-target', ...item };
    if (choiceId === 'notes') {
      if (year === null) return;
      request = { action: 'add-source', year, ...item };
    }
    if (await send(request)) setAdding(false);
  };

  return (
    <DeskV1
      panel={
        <DeskPanelV1 icon={CloudCog} title="OneDrive" note={choice.name}>
          <DeskChoiceV1
            strong
            label="Notas ou vínculos"
            value={choiceId}
            onChange={setChoiceId}
            items={(['notes', 'links'] as const).map((id) => {
              const { label, icon: Icon } = CHOICES_V1[id];
              return { id, label, icon: <Icon aria-hidden="true" /> };
            })}
          />
          {failure && !view ? null : (
            <SyncPanelV1
              choice={choice}
              status={status}
              view={view}
              // The window that adds a source shows its own.
              failure={adding ? null : failure}
              commands={commands}
              canAdd={canAdd}
              onAdd={() => setAdding(true)}
            />
          )}
        </DeskPanelV1>
      }
    >
      {onSite && choiceId === 'notes' ? <GradesOnSiteCardV1 year={year!} /> : null}
      {failure && !view ? (
        <DeskCardV1 icon={choice.icon} title={choice.list}>
          <DeskEmptyV1 icon={CloudOff}>
            <span role="alert">{failure}</span>
          </DeskEmptyV1>
        </DeskCardV1>
      ) : (
        <WorkbooksV1
          key={choiceId}
          choice={choice}
          lines={view?.lines ?? null}
          commands={commands}
        />
      )}
      {status ? <HistoryV1 events={status.events} /> : null}
      <Modal.Backdrop isOpen={adding && canAdd} onOpenChange={setAdding}>
        <Modal.Container placement="center">
          <Modal.Dialog className="sync-picker">
            <SourcePickerV1
              title={choice.adding}
              folderLabel={
                choiceId === 'notes' ? `Ler esta pasta inteira em ${year}` : 'Usar esta pasta'
              }
              fileLabel={
                choiceId === 'notes' ? `Ler só este arquivo em ${year}` : 'Usar só este arquivo'
              }
              previewRequired={choiceId === 'notes'}
              failure={failure}
              onChosen={add}
              onCancel={() => setAdding(false)}
            />
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </DeskV1>
  );
}
