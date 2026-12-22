import { schoolInstantOfV1, schoolIsoDateV1 } from '../../../../shared/locale-format-v1';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Button,
  Card,
  Chip,
  CloseButton,
  Input,
  Label,
  ProgressBar,
  Spinner,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
} from '@heroui/react';
import { Flag } from 'lucide-react';
import { FIRST_PORTAL_YEAR_V1 } from '../../../../shared/student-portal-contracts/core-v1';
import {
  calendarStartV1,
  SCHOOL_DAY_COUNTS_V1,
  SCHOOL_DAYS_REQUIRED_V1,
  schoolDayFitsWeekdayV1,
  type SchoolCalendarDayV1,
  type SchoolDayKindV1,
} from '../../../../shared/student-portal-contracts/school-calendar-v1';
import { officialCalendar2026V1 } from '../../../../shared/student-portal-contracts/school-calendar-2026-start-v1';
import type { CalendarV1 } from './settings-values-v1';
import type { PortalAdminClientV1 } from '../shared/admin-client-v1';
import { PortalClientErrorV1 } from '../../student-portal/shared/transport-v1';
import { useDraftNavigationGuardV1 } from '../../../shared/forms/draft-navigation-v1';
import './school-calendar-editor-v1.css';

/*
 * Calendário escolar: the school's days of the year, marked by hand in
 * the ADM, one calendar for the whole school. Pick a brush, click a day or drag over several, and
 * the count of school days follows at once. The rule is 200 school days and the editor never goes
 * past it (the server refuses it too): at 200, a new school day is not marked until another one is
 * cleared. Holidays, breaks and events carry a short description shown to families. The next year's
 * is marked before its classes begin.
 */
type BrushV1 = SchoolDayKindV1 | 'clear';
type DayV1 = { kind: SchoolDayKindV1; note?: string };

const BRUSHES: readonly { id: BrushV1; label: string; hint: string }[] = [
  { id: 'letivo', label: 'Dia letivo', hint: 'Dia com aula' },
  { id: 'sabado-letivo', label: 'Sábado letivo', hint: 'Sábado com aula' },
  { id: 'evento-letivo', label: 'Evento com aula', hint: 'Conta como dia letivo' },
  { id: 'feriado', label: 'Feriado', hint: 'Sem aula' },
  { id: 'recesso', label: 'Recesso', hint: 'Sem aula' },
  { id: 'evento', label: 'Evento sem aula', hint: 'Jornada, matrícula…' },
  { id: 'clear', label: 'Apagar', hint: 'Dia sem marcação' },
];
const KIND_LABELS: Record<SchoolDayKindV1, string> = {
  letivo: 'Dia letivo',
  'sabado-letivo': 'Sábado letivo',
  'evento-letivo': 'Evento com aula',
  feriado: 'Feriado',
  recesso: 'Recesso',
  evento: 'Evento sem aula',
};
/** Kinds with a description of their own (a plain school day needs none). */
const DESCRIBED = new Set<SchoolDayKindV1>(['evento-letivo', 'feriado', 'recesso', 'evento']);
const MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];
const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];
const COUNT_COLOR = { done: 'success', over: 'danger', short: 'warning' } as const;
/** Under the school-day count: ready, how many too many, or how many still missing. */
function countNote(tone: keyof typeof COUNT_COLOR, count: number) {
  if (tone === 'done') return 'Pronto: 200 dias letivos.';
  if (tone === 'over') return `${count - SCHOOL_DAYS_REQUIRED_V1} a mais. Desmarque para salvar.`;
  return `Faltam ${SCHOOL_DAYS_REQUIRED_V1 - count} para 200.`;
}
const pad = (value: number) => String(value).padStart(2, '0');
/** The calendars one can open: from the first to the next year's. */
const calendarYears = () => {
  const next = Number(schoolIsoDateV1().slice(0, 4)) + 1;
  return Array.from(
    { length: next - FIRST_PORTAL_YEAR_V1 + 1 },
    (_, index) => FIRST_PORTAL_YEAR_V1 + index,
  );
};

const mapOf = (days: readonly SchoolCalendarDayV1[]) =>
  new Map<string, DayV1>(
    days.map((day) => [day.date, { kind: day.kind, ...(day.note ? { note: day.note } : {}) }]),
  );
const listOf = (days: ReadonlyMap<string, DayV1>): SchoolCalendarDayV1[] =>
  [...days.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([date, day]) => ({
      date,
      kind: day.kind,
      ...(day.note && DESCRIBED.has(day.kind) ? { note: day.note } : {}),
    }));
/** What is on screen while nothing was saved: the official calendar of 2026, or an unmarked year. */
const startingDays = (year: number) =>
  mapOf(year === FIRST_PORTAL_YEAR_V1 ? officialCalendar2026V1() : []);
const schoolDaysIn = (days: ReadonlyMap<string, DayV1>) =>
  [...days.values()].filter((day) => SCHOOL_DAY_COUNTS_V1[day.kind]).length;

/*
 * Datas principais: the year's main dates are marked on this calendar
 * instead of a separate form. They stay where the server reads them (the school's Calendário
 * policy: grades agenda, term closing, older access windows), as whole days in Brasília time: a
 * start at the day's first moment, an end ("Fim do 1º trimestre", its last day) at the next day's
 * first moment, as they were saved before. A date not marked is pending (a new year starts with
 * all of them pending). The enrollment usually starts in December of the year before. That policy is
 * the Portal's, which only has the first year yet: the other calendars have no main dates.
 */
const MARKERS = [
  { key: 'enrollmentStartsAt', label: 'Início das matrículas', end: false },
  { key: 'yearStartsAt', label: 'Início do ano letivo e do 1º trimestre', end: false },
  { key: 't1EndsAt', label: 'Fim do 1º trimestre', end: true },
  { key: 't2StartsAt', label: 'Início do 2º trimestre', end: false },
  { key: 't2EndsAt', label: 'Fim do 2º trimestre', end: true },
  { key: 't3StartsAt', label: 'Início do 3º trimestre', end: false },
  { key: 't3EndsAt', label: 'Fim do 3º trimestre', end: true },
  { key: 'recoveriesStartAt', label: 'Início das recuperações', end: false },
  { key: 'yearEndsAt', label: 'Fim do ano letivo', end: true },
] as const;
type MarkerKeyV1 = (typeof MARKERS)[number]['key'];
type MarkersV1 = Record<MarkerKeyV1, string | null>;
/** The school day an instant names: an end is the day before its moment (its last day). */
const dateOfInstant = (instant: string | null, end: boolean) =>
  instant ? schoolIsoDateV1(new Date(Date.parse(instant) - Number(end))) : null;
/** Back to the instant, at the day's first moment in the school's time zone. */
const instantOfDate = (date: string, end: boolean) => {
  const day = end
    ? new Date(Date.parse(`${date}T12:00:00Z`) + 86_400_000).toISOString().slice(0, 10)
    : date;
  return new Date(schoolInstantOfV1(`${day}T00:00:00`)).toISOString().replace('.000Z', 'Z');
};
const markersOf = (calendar: CalendarV1): MarkersV1 =>
  Object.fromEntries(
    MARKERS.map(({ key, end }) => [key, dateOfInstant(calendar[key] ?? null, end)]),
  ) as MarkersV1;

/** Only unmarked Saturdays and Sundays lie between the two days (no class day in between). */
function weekendBetweenV1(days: ReadonlyMap<string, DayV1>, from: string, to: string) {
  const end = Date.parse(`${to}T12:00:00Z`);
  for (let at = Date.parse(`${from}T12:00:00Z`) + 86_400_000; at < end; at += 86_400_000) {
    const date = new Date(at);
    if (
      (date.getUTCDay() !== 0 && date.getUTCDay() !== 6) ||
      days.has(date.toISOString().slice(0, 10))
    )
      return false;
  }
  return true;
}

/** Consecutive days of the same kind and description, shown as one line ("20/07 a 31/07 · Recesso"). */
function eventsOf(days: ReadonlyMap<string, DayV1>, prefix: string) {
  const lines: { from: string; to: string; kind: SchoolDayKindV1; note?: string }[] = [];
  for (const [date, day] of [...days.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    if (!date.startsWith(prefix) || !DESCRIBED.has(day.kind)) continue;
    const last = lines.at(-1);
    // Consecutive days, or a weekend between two days of the same break, stay on one line.
    const gap = last
      ? (Date.parse(`${date}T12:00:00Z`) - Date.parse(`${last.to}T12:00:00Z`)) / 86_400_000
      : Infinity;
    if (
      last &&
      last.kind === day.kind &&
      last.note === day.note &&
      gap <= 3 &&
      weekendBetweenV1(days, last.to, date)
    )
      last.to = date;
    else
      lines.push({ from: date, to: date, kind: day.kind, ...(day.note ? { note: day.note } : {}) });
  }
  return lines;
}

/** Only the dates moved here change; every other part of the policy stays as read. */
function movedCalendarV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1) {
  const calendar = { ...policy.calendar };
  for (const { key, end } of MARKERS) {
    const date = markers[key];
    if (date !== policy.markers[key]) calendar[key] = date ? instantOfDate(date, end) : null;
  }
  return calendar;
}

/** The count against the 200 school days: reached, over, or still short. */
function countToneV1(count: number): 'done' | 'over' | 'short' {
  if (count === SCHOOL_DAYS_REQUIRED_V1) return 'done';
  return count > SCHOOL_DAYS_REQUIRED_V1 ? 'over' : 'short';
}

/** A painted day; only described kinds keep the typed description (up to 80 characters). */
function paintedDayV1(brush: Exclude<BrushV1, 'clear'>, note: string): DayV1 {
  const text = note.trim();
  return { kind: brush, ...(DESCRIBED.has(brush) && text ? { note: text.slice(0, 80) } : {}) };
}

const DAY_LIMIT_MESSAGE_V1 = `O limite é ${SCHOOL_DAYS_REQUIRED_V1} dias letivos. Desmarque um dia letivo antes de marcar outro.`;

/** The first main date out of the year's order (an end may share the day of the next start). */
function outOfOrderV1(markers: MarkersV1 | null): string | null {
  if (!markers) return null;
  let previous = -Infinity;
  for (const { key, label, end } of MARKERS) {
    const date = markers[key];
    if (!date) continue;
    const at = Date.parse(instantOfDate(date, end));
    if (at < previous) return label;
    previous = at;
  }
  return null;
}

/** A school day on the wrong weekday: a "dia letivo" on a weekend, a "sábado letivo" on a weekday. */
const WEEKDAY_MESSAGE_V1: Partial<Record<SchoolDayKindV1, string>> = {
  letivo: 'Dia letivo só de segunda a sexta. Para sábado com aula, use Sábado letivo.',
  'sabado-letivo': 'Sábado letivo só pode ser num sábado.',
  'evento-letivo': 'Evento com aula não pode ser num domingo.',
};

/**
 * One day painted on screen: the days to show and the message for it. A refused weekday says why
 * only on a single click (a drag passes over weekends quietly); `message` undefined keeps the
 * message shown.
 */
function paintStepV1(
  current: Map<string, DayV1>,
  date: string,
  brush: BrushV1,
  note: string,
  dragging: boolean,
): { readonly draft: Map<string, DayV1>; readonly message?: string | null } {
  const next = paintedDraftV1(current, date, brush, note);
  if (next === 'weekday') {
    return dragging || brush === 'clear'
      ? { draft: current }
      : { draft: current, message: WEEKDAY_MESSAGE_V1[brush] ?? null };
  }
  if (next === 'limit') return { draft: current, message: DAY_LIMIT_MESSAGE_V1 };
  return { draft: next, message: null };
}

/** The days with one more painted, or why not: past the 200 school days, or the wrong weekday. */
function paintedDraftV1(
  current: ReadonlyMap<string, DayV1>,
  date: string,
  brush: BrushV1,
  note: string,
): Map<string, DayV1> | 'limit' | 'weekday' {
  const next = new Map(current);
  if (brush === 'clear') {
    next.delete(date);
    return next;
  }
  if (!schoolDayFitsWeekdayV1({ date, kind: brush })) return 'weekday';
  const before = next.get(date);
  const counts = SCHOOL_DAY_COUNTS_V1[brush] && !(before && SCHOOL_DAY_COUNTS_V1[before.kind]);
  // The rule: never more than 200 school days.
  if (counts && schoolDaysIn(current) >= SCHOOL_DAYS_REQUIRED_V1) return 'limit';
  next.set(date, paintedDayV1(brush, note));
  return next;
}

/** The first day marked on the wrong weekday (a calendar saved before the rule), or null. */
function misplacedDayV1(days: ReadonlyMap<string, DayV1>): string | null {
  const wrong = [...days.entries()]
    .filter(([date, day]) => !schoolDayFitsWeekdayV1({ date, kind: day.kind }))
    .map(([date]) => date)
    .sort((left, right) => left.localeCompare(right));
  return wrong[0] ?? null;
}

/**
 * The main dates on screen against the policy as read: whether any changed, which are still
 * unmarked, and the ones this save changes with immediate effect (the editor asks first).
 */
export function markerStateV1(
  markers: MarkersV1 | null,
  policy: { calendar: CalendarV1; markers: MarkersV1 } | null,
): {
  readonly changed: boolean;
  readonly pending: (typeof MARKERS)[number][];
  readonly past: string[];
} {
  if (!markers) return { changed: false, pending: [], past: [] };
  const pending = MARKERS.filter(({ key }) => !markers[key]);
  if (!policy) return { changed: false, pending, past: [] };
  const changed = MARKERS.some(({ key }) => markers[key] !== policy.markers[key]);
  return { changed, pending, past: changed ? pastMarkersV1(policy, markers) : [] };
}

/**
 * The server's rule (policy-service immediateCalendarChange): a blank date counts as already in
 * force, so clearing a date or marking a pending one also takes effect at once.
 */
function pastMarkersV1(policy: { calendar: CalendarV1; markers: MarkersV1 }, markers: MarkersV1) {
  const now = Date.now();
  const after = movedCalendarV1(policy, markers);
  const settled = (value: string | null) => value === null || Date.parse(value) <= now;
  return MARKERS.filter(({ key }) => {
    const before = policy.calendar[key] ?? null;
    const next = after[key] ?? null;
    return before !== next && (settled(before) || settled(next));
  }).map(({ label }) => label);
}

/**
 * Saves the main dates. The policy version grows with any policy saved since it was read (other
 * tabs of this page too): it is read again, and the save stops only if someone else moved the
 * main dates meanwhile.
 */
async function saveMarkersV1(
  client: PortalAdminClientV1,
  readMarkers: MarkersV1,
  markers: MarkersV1,
) {
  const current = await client.query({
    contractVersion: 1,
    operation: 'settings',
    scope: { kind: 'school', academicYear: 2026 },
    page: { limit: 1 },
  });
  if (current.state !== 'settings') throw new PortalClientErrorV1('invalid-response');
  const read = markersOf(current.settings.value.calendar);
  if (MARKERS.some(({ key }) => read[key] !== readMarkers[key]))
    throw new PortalClientErrorV1('conflict');
  const calendar = movedCalendarV1(
    { calendar: current.settings.value.calendar, markers: read },
    markers,
  );
  await client.command({
    contractVersion: 1,
    operation: 'settings-set',
    scope: { kind: 'school', academicYear: 2026 },
    expectedVersion: current.settings.version,
    idempotencyKey: crypto.randomUUID(),
    value: { calendar },
    acknowledgeImmediateEffect: true,
  });
}

function saveFailureV1(error: unknown, daysSaved: boolean): string {
  const reason =
    error instanceof PortalClientErrorV1 && error.state === 'conflict'
      ? 'Outra pessoa alterou o calendário. Recarregue para ver a versão atual.'
      : 'Não foi possível salvar agora. Tente de novo.';
  return daysSaved ? `Os dias foram salvos, mas as datas principais não. ${reason}` : reason;
}

const fullDate = (date: string) => date.split('-').reverse().join('/');
/** What saving another first school day does, asked before it is saved. */
function startChangeV1(year: number, startsOn: string | null, count: number) {
  if (startsOn === null)
    return {
      title: `${year} fica sem primeiro dia de aula.`,
      text: `Faltam ${SCHOOL_DAYS_REQUIRED_V1 - count} dias letivos para 200. Até completar, ${year} não começa.`,
    };
  const now = startsOn <= schoolIsoDateV1() ? 'assim que você salvar' : 'nesse dia';
  return {
    title: `As aulas de ${year} começam em ${fullDate(startsOn)}.`,
    text: `O Centro e o Portal do Aluno passam para ${year} ${now}.`,
  };
}

function CalendarMessageV1({ message }: Readonly<{ message: string }>) {
  return (
    <Alert status={message === 'Calendário salvo.' ? 'success' : 'warning'}>
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>{message}</Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

function SaveLabelV1({ saving }: Readonly<{ saving: boolean }>) {
  return <>{saving ? 'Salvando…' : 'Salvar calendário'}</>;
}

/** Nothing saved yet: the official calendar on screen still has to be checked and saved. */
function OfficialCalendarNoticeV1({ unsaved }: Readonly<{ unsaved: boolean }>) {
  if (!unsaved) return null;
  return (
    <Alert status="accent">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>
          Este é o calendário oficial de 2026 da Secretaria de Educação. Confira e clique em Salvar
          calendário para ele valer no Portal.
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

function PendingMarkersAlertV1({
  pending,
}: Readonly<{ pending: readonly (typeof MARKERS)[number][] }>) {
  if (!pending.length) return null;
  return (
    <Alert status="warning">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Title>
          {pending.length === 1 ? 'Falta marcar 1 data' : `Faltam marcar ${pending.length} datas`}
        </Alert.Title>
        <Alert.Description>{pending.map(({ label }) => label).join(', ')}.</Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

function OutOfOrderAlertV1({ label: outOfOrder }: Readonly<{ label: string | null }>) {
  if (!outOfOrder) return null;
  return (
    <Alert status="danger">
      <Alert.Indicator />
      <Alert.Content>
        <Alert.Description>
          As datas principais estão fora de ordem: confira {outOfOrder}. Corrija para salvar.
        </Alert.Description>
      </Alert.Content>
    </Alert>
  );
}

/** Datas principais: pick one, then click its day in the calendar. */
function MainDatesV1({
  markers,
  armed,
  pending,
  outOfOrder,
  canWrite,
  isDisabled,
  dayLabel,
  onPick,
  onErase,
}: Readonly<{
  markers: MarkersV1;
  armed: MarkerKeyV1 | null;
  pending: readonly (typeof MARKERS)[number][];
  outOfOrder: string | null;
  canWrite: boolean;
  isDisabled: boolean;
  dayLabel: (date: string) => string;
  onPick: (key: MarkerKeyV1 | null) => void;
  onErase: (key: MarkerKeyV1) => void;
}>) {
  const armedLabel = MARKERS.find(({ key }) => key === armed)?.label;
  return (
    <Card variant="secondary" className="pa-school-marks">
      <Card.Header>
        <Card.Title>Datas principais</Card.Title>
        <Card.Description>
          {armedLabel
            ? `Clique no dia de: ${armedLabel}.`
            : 'Escolha uma data e clique no dia dela no calendário.'}
        </Card.Description>
      </Card.Header>
      <Card.Content className="pa-school-marks__body">
        <PendingMarkersAlertV1 pending={pending} />
        <OutOfOrderAlertV1 label={outOfOrder} />
        <ul className="pa-school-marks__list">
          {MARKERS.map(({ key, label }) => {
            const date = markers[key];
            return (
              <li key={key} className="pa-school-mark">
                <ToggleButton
                  className="pa-school-mark__pick"
                  size="sm"
                  isSelected={armed === key}
                  isDisabled={!canWrite || isDisabled}
                  onChange={(selected) => onPick(selected ? key : null)}
                >
                  <Flag size={14} aria-hidden="true" />
                  <span className="pa-school-mark__label">{label}</span>
                  <Chip size="sm" variant="soft" color={date ? 'accent' : 'warning'}>
                    {date ? dayLabel(date) : 'Pendente'}
                  </Chip>
                </ToggleButton>
                {date && canWrite ? (
                  <CloseButton
                    aria-label={`Apagar ${label}`}
                    isDisabled={isDisabled}
                    onPress={() => onErase(key)}
                  />
                ) : null}
              </li>
            );
          })}
        </ul>
      </Card.Content>
    </Card>
  );
}

export function SchoolCalendarEditorV1({
  client,
  canWrite,
  year,
  onYearChange,
  onSaved,
}: Readonly<{
  client: PortalAdminClientV1;
  canWrite: boolean;
  /** Kept by the page: leaving the edit mode mounts the editor again. */
  year: number;
  onYearChange: (year: number) => void;
  /** The main dates were saved in the school's policy: the settings on screen read it again. */
  onSaved?: () => void;
}>) {
  // On screen until the chosen year arrives: the calendar read last, of its own year.
  const [saved, setSaved] = useState<{
    year: number;
    version: number;
    days: Map<string, DayV1>;
    startsOn: string | null;
  } | null>(null);
  const [draft, setDraft] = useState<Map<string, DayV1> | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'saving' | 'error'>('loading');
  const [message, setMessage] = useState<string | null>(null);
  const [brush, setBrush] = useState<BrushV1>('feriado');
  const [note, setNote] = useState('');
  const painting = useRef(false);
  // The school's Calendário policy as read and its main dates.
  const [policy, setPolicy] = useState<{ calendar: CalendarV1; markers: MarkersV1 } | null>(null);
  const [markers, setMarkers] = useState<MarkersV1 | null>(null);
  const [armed, setArmed] = useState<MarkerKeyV1 | null>(null);
  const [confirming, setConfirming] = useState(false);

  // Saved, but reading it back failed: the editor stays, with a warning apart from "Calendário salvo.".
  const [refreshFailed, setRefreshFailed] = useState(false);

  /** Reads the calendar; after a save (keepOnFailure), a failure keeps the editor on screen. */
  const load = useCallback(
    async (signal?: AbortSignal, keepOnFailure = false) => {
      setState('loading');
      try {
        const query = {
          contractVersion: 1,
          scope: { kind: 'school', academicYear: year },
          page: { limit: 1 },
        } as const;
        const [result, settings] = await Promise.all([
          client.query({ ...query, operation: 'school-calendar' }, signal),
          year === FIRST_PORTAL_YEAR_V1
            ? client.query({ ...query, operation: 'settings' }, signal)
            : null,
        ]);
        if (result.state !== 'school-calendar' || (settings && settings.state !== 'settings'))
          throw new PortalClientErrorV1('invalid-response');
        const calendar = settings?.settings.value.calendar;
        setPolicy(calendar ? { calendar, markers: markersOf(calendar) } : null);
        setMarkers(calendar ? markersOf(calendar) : null);
        setArmed(null);
        const days = mapOf(result.calendar?.days ?? []);
        setSaved({
          year,
          version: result.calendar?.version ?? 0,
          days,
          startsOn: result.calendar?.startsOn ?? null,
        });
        setDraft(result.calendar ? new Map(days) : startingDays(year));
        setState('ready');
        return true;
      } catch {
        if (!signal?.aborted) setState(keepOnFailure ? 'ready' : 'error');
        return false;
      }
    },
    [client, year],
  );
  useEffect(() => {
    const controller = new AbortController();
    void load(controller.signal);
    return () => controller.abort();
  }, [load]);
  useEffect(() => {
    const stop = () => {
      painting.current = false;
    };
    window.addEventListener('pointerup', stop);
    window.addEventListener('pointercancel', stop);
    return () => {
      window.removeEventListener('pointerup', stop);
      window.removeEventListener('pointercancel', stop);
    };
  }, []);

  const count = useMemo(() => (draft ? schoolDaysIn(draft) : 0), [draft]);
  const daysChanged = useMemo(
    () =>
      !!draft && !!saved && JSON.stringify(listOf(draft)) !== JSON.stringify(listOf(saved.days)),
    [draft, saved],
  );
  // A calendar saved before the weekday rule may still have one: the server refuses it now.
  const misplaced = useMemo(() => (draft ? misplacedDayV1(draft) : null), [draft]);
  const { changed: markersChanged, pending, past: pastMarkers } = markerStateV1(markers, policy);
  const changed = daysChanged || markersChanged;
  // The first school day the days on screen put in force; undefined when they cannot be saved.
  const startsOn = useMemo(
    () =>
      draft && saved ? calendarStartV1(listOf(draft), saved.startsOn, schoolIsoDateV1()) : null,
    [draft, saved],
  );
  const startChange =
    daysChanged && saved && startsOn !== undefined && startsOn !== saved.startsOn
      ? startChangeV1(saved.year, startsOn, count)
      : null;
  // With nothing saved yet, the official calendar on screen is not an edit to protect.
  const daysEdited = useMemo(
    () =>
      daysChanged &&
      !(
        saved?.version === 0 &&
        draft &&
        JSON.stringify(listOf(draft)) === JSON.stringify(listOf(startingDays(saved.year)))
      ),
    [daysChanged, saved, draft],
  );
  useDraftNavigationGuardV1(canWrite && (daysEdited || markersChanged || state === 'saving'));
  // In the year's order, as the server requires (an end may share the day of the next start).
  const outOfOrder = useMemo(() => outOfOrderV1(markers), [markers]);
  const markersAt = (date: string) =>
    markers ? MARKERS.filter(({ key }) => markers[key] === date) : [];
  const inYear = (date: string) => date.startsWith(`${saved?.year}-`);
  /** "15/05", with the year when it is not the calendar's. */
  const dayLabel = (date: string) =>
    `${date.slice(8)}/${date.slice(5, 7)}${inYear(date) ? '' : '/' + date.slice(0, 4)}`;
  const openYear = (next: number) => {
    if (next === year) return;
    setMessage(null);
    setRefreshFailed(false);
    onYearChange(next);
  };
  /** With a main date chosen, a click marks it on that day instead of painting. */
  const place = (date: string) => {
    if (!armed || !canWrite || state !== 'ready') return false;
    if (armed !== 'enrollmentStartsAt' && !inYear(date)) return true;
    setMarkers((current) => (current ? { ...current, [armed]: date } : current));
    setMessage(null);
    // The next pending one is ready to be marked, so a new year is filled in one go.
    const next = MARKERS.find(({ key }) => key !== armed && markers && !markers[key]);
    setArmed(next ? next.key : null);
    return true;
  };

  /** A drag passes over the days of the wrong weekday (a weekend in a week of school days). */
  const paint = (date: string, dragging = false) => {
    if (place(date)) return;
    if (!canWrite || state !== 'ready' || !inYear(date)) return;
    setDraft((current) => {
      if (!current) return current;
      const painted = paintStepV1(current, date, brush, note, dragging);
      if (painted.message !== undefined) setMessage(painted.message);
      return painted.draft;
    });
  };

  const save = async (confirmed = false) => {
    if (!draft || !saved || count > SCHOOL_DAYS_REQUIRED_V1 || outOfOrder || misplaced) return;
    if (startsOn === undefined) return;
    if ((pastMarkers.length || startChange) && !confirmed) {
      setConfirming(true);
      return;
    }
    setConfirming(false);
    setState('saving');
    setMessage(null);
    setRefreshFailed(false);
    let daysSaved = false;
    try {
      if (daysChanged) {
        const result = await client.command({
          contractVersion: 1,
          operation: 'school-calendar-set',
          academicYear: saved.year,
          expectedVersion: saved.version,
          idempotencyKey: crypto.randomUUID(),
          days: listOf(draft),
          ...(startChange ? { confirmStartsOn: startsOn } : {}),
        });
        // The days are saved: if the main dates fail below, trying again sends only them.
        if (result.state === 'committed') {
          setSaved({ ...saved, version: result.version, days: new Map(draft), startsOn });
          daysSaved = true;
        }
      }
      if (markersChanged && policy && markers) {
        await saveMarkersV1(client, policy.markers, markers);
        // Saved: the next save reads the policy again, so only the dates on screen move here.
        setPolicy({
          ...policy,
          calendar: movedCalendarV1(policy, markers),
          markers: { ...markers },
        });
        onSaved?.();
      }
      setMessage('Calendário salvo.');
      if (!(await load(undefined, true))) setRefreshFailed(true);
    } catch (error) {
      setState('ready');
      setMessage(saveFailureV1(error, daysSaved));
    }
  };

  const yearChoice = (
    <ToggleButtonGroup
      className="pa-school-calendar__years"
      aria-label="Ano do calendário"
      size="sm"
      selectionMode="single"
      disallowEmptySelection
      selectedKeys={[String(year)]}
      isDisabled={state === 'loading' || state === 'saving' || daysEdited || markersChanged}
      onSelectionChange={(keys) => openYear(Number([...keys][0]))}
    >
      {calendarYears().map((option) => (
        <ToggleButton key={option} id={String(option)}>
          {option}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );

  if (state === 'loading' && !draft)
    return (
      <Card className="pa-school-calendar" aria-busy="true">
        <Card.Content className="pa-school-calendar__status">
          <Spinner size="sm" /> Carregando calendário…
        </Card.Content>
      </Card>
    );
  if (state === 'error' || !draft || !saved)
    return (
      <Alert status="danger" className="pa-school-calendar">
        <Alert.Indicator />
        <Alert.Content>
          <Alert.Title>Não foi possível carregar o calendário.</Alert.Title>
          <div className="pa-settings-actions mt-2">
            {yearChoice}
            <Button size="sm" variant="secondary" onPress={() => void load()}>
              Tentar de novo
            </Button>
          </div>
        </Alert.Content>
      </Alert>
    );

  /** One month: its days (painted with the brush, or marked with a main date) and its lines. */
  const monthOf = (monthYear: number, month: number, name: string) => {
    const first = new Date(Date.UTC(monthYear, month - 1, 1)).getUTCDay();
    const length = new Date(Date.UTC(monthYear, month, 0)).getUTCDate();
    const prefix = `${monthYear}-${pad(month)}-`;
    const events = eventsOf(draft, prefix);
    const marked = MARKERS.flatMap(({ key, label }) => {
      const date = markers?.[key];
      return date?.startsWith(prefix) ? [{ date, label }] : [];
    }).sort((left, right) => left.date.localeCompare(right.date));
    const schoolDays = [...draft.entries()].filter(
      ([date, day]) => date.startsWith(prefix) && SCHOOL_DAY_COUNTS_V1[day.kind],
    ).length;
    // Before the year, only the enrollment can be marked, and only while it is the one chosen.
    const before = monthYear !== saved.year;
    let monthNote = 'só matrículas';
    if (!before) monthNote = schoolDays ? `${schoolDays} letivos` : 'sem aula';
    return (
      <Card
        key={prefix}
        variant="secondary"
        className={'pa-school-month' + (before ? ' pa-school-month--before' : '')}
      >
        <div className="pa-school-month__head">
          <b>{name}</b>
          <Chip size="sm" variant="soft" color={!before && schoolDays ? 'success' : 'default'}>
            {monthNote}
          </Chip>
        </div>
        <div className="pa-school-month__grid">
          {WEEKDAYS.map((day, column) => (
            <span key={column} className="pa-school-month__weekday" aria-hidden="true">
              {day}
            </span>
          ))}
          {Array.from({ length: first }, (_, blank) => (
            <span key={'b' + blank} aria-hidden="true" />
          ))}
          {Array.from({ length }, (_, offset) => {
            const date = `${prefix}${pad(offset + 1)}`;
            const day = draft.get(date);
            const flags = markersAt(date);
            const note = day?.note ? ` — ${day.note}` : '';
            const label =
              `${dayLabel(date)}: ${day ? KIND_LABELS[day.kind] + note : 'sem marcação'}` +
              flags.map((flag) => ` · ${flag.label}`).join('');
            return (
              <button
                key={date}
                type="button"
                className={
                  'pa-school-day' +
                  (day ? ` pa-school-kind--${day.kind}` : '') +
                  (flags.length ? ' has-mark' : '')
                }
                title={label}
                aria-label={label}
                disabled={
                  !canWrite || state !== 'ready' || (before && armed !== 'enrollmentStartsAt')
                }
                onPointerDown={(event) => {
                  event.preventDefault();
                  // A touch is captured by the day it started on, so the next days would never
                  // see it pass: released, the drag paints them as it does with a mouse.
                  event.currentTarget.releasePointerCapture(event.pointerId);
                  painting.current = !armed;
                  paint(date);
                }}
                onPointerEnter={() => {
                  if (painting.current) paint(date, true);
                }}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    paint(date);
                  }
                }}
              >
                {offset + 1}
              </button>
            );
          })}
        </div>
        {events.length || marked.length ? (
          <ul className="pa-school-month__events">
            {marked.map((line) => (
              <li key={line.label} className="pa-school-month__mark">
                <Flag size={12} aria-hidden="true" />
                {dayLabel(line.date)} · {line.label}
              </li>
            ))}
            {events.map((line) => (
              <li key={line.from}>
                <span
                  className={`pa-school-brush__dot pa-school-kind--${line.kind}`}
                  aria-hidden="true"
                />
                {dayLabel(line.from)}
                {line.to !== line.from ? ` a ${dayLabel(line.to)}` : ''} ·{' '}
                {line.note ?? KIND_LABELS[line.kind]}
              </li>
            ))}
          </ul>
        ) : null}
      </Card>
    );
  };

  const tone = countToneV1(count);
  return (
    <Card className="pa-school-calendar" aria-labelledby="pa-school-calendar-title">
      <Card.Header className="pa-school-calendar__head">
        <div>
          <Card.Title id="pa-school-calendar-title">Calendário escolar {saved.year}</Card.Title>
          <Card.Description>
            Vale para a escola inteira. Escolha um pincel e clique nos dias, ou arraste para marcar
            vários.
          </Card.Description>
          {yearChoice}
        </div>
        <ProgressBar
          className="pa-school-calendar__count"
          aria-label="Dias letivos marcados"
          value={Math.min(count, SCHOOL_DAYS_REQUIRED_V1)}
          maxValue={SCHOOL_DAYS_REQUIRED_V1}
          color={COUNT_COLOR[tone]}
        >
          <Label>
            <strong>{count}</strong> / {SCHOOL_DAYS_REQUIRED_V1} dias letivos
          </Label>
          <ProgressBar.Track>
            <ProgressBar.Fill />
          </ProgressBar.Track>
          <span
            className={`pa-school-calendar__count-note pa-school-calendar__count-note--${tone}`}
          >
            <output className="contents">{countNote(tone, count)}</output>
          </span>
        </ProgressBar>
      </Card.Header>

      <Card.Content className="pa-school-calendar__body">
        <OfficialCalendarNoticeV1
          unsaved={saved.version === 0 && saved.year === FIRST_PORTAL_YEAR_V1}
        />

        {markers ? (
          <MainDatesV1
            markers={markers}
            armed={armed}
            pending={pending}
            outOfOrder={outOfOrder}
            canWrite={canWrite}
            isDisabled={state !== 'ready'}
            dayLabel={dayLabel}
            onPick={setArmed}
            onErase={(key) =>
              setMarkers((current) => (current ? { ...current, [key]: null } : current))
            }
          />
        ) : null}

        <ToggleButtonGroup
          className="pa-school-calendar__tools"
          aria-label="Pincel"
          size="sm"
          isDetached
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[brush]}
          isDisabled={!canWrite}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (typeof next === 'string') setBrush(next as BrushV1);
          }}
        >
          {BRUSHES.map((item) => (
            <ToggleButton
              key={item.id}
              id={item.id}
              className={`pa-school-brush pa-school-kind--${item.id}`}
            >
              <span className="pa-school-brush__dot" aria-hidden="true" />
              <span className="pa-school-brush__text">
                {item.label}
                <small>{item.hint}</small>
              </span>
            </ToggleButton>
          ))}
        </ToggleButtonGroup>
        {brush !== 'clear' && DESCRIBED.has(brush) ? (
          <TextField
            className="pa-school-calendar__note"
            value={note}
            maxLength={80}
            isDisabled={!canWrite}
            onChange={setNote}
          >
            <Label>Descrição dos dias marcados agora</Label>
            <Input placeholder="Ex.: Padroeiro da cidade" />
          </TextField>
        ) : null}
        {message ? <CalendarMessageV1 message={message} /> : null}
        {refreshFailed ? (
          <CalendarMessageV1 message="Salvo, mas não foi possível atualizar a tela. Recarregue a página para conferir." />
        ) : null}
        {misplaced ? (
          <CalendarMessageV1
            message={`${dayLabel(misplaced)} está como ${KIND_LABELS[draft.get(misplaced)!.kind]} no dia da semana errado. Corrija para salvar.`}
          />
        ) : null}

        {startsOn === undefined ? (
          <CalendarMessageV1 message="As aulas já começaram: para mudar o primeiro dia, marque os 200 dias letivos." />
        ) : null}

        <div className="pa-school-calendar__months">
          {/* December of the year before: only the enrollment's start is marked there. */}
          {markers ? monthOf(saved.year - 1, 12, `Dezembro de ${saved.year - 1}`) : null}
          {MONTHS.map((name, index) => monthOf(saved.year, index + 1, name))}
        </div>
      </Card.Content>

      {canWrite && confirming && (startChange || pastMarkers.length) ? (
        <Alert status="warning" className="pa-school-calendar__confirm">
          <Alert.Indicator />
          <Alert.Content>
            {startChange ? (
              <>
                <Alert.Title>{startChange.title}</Alert.Title>
                <Alert.Description>{startChange.text}</Alert.Description>
              </>
            ) : null}
            {pastMarkers.length ? (
              <>
                <Alert.Title>Estas datas mudam no Portal assim que você salvar:</Alert.Title>
                <Alert.Description>{pastMarkers.join(', ')}.</Alert.Description>
              </>
            ) : null}
            <div className="pa-settings-actions">
              <Button
                size="sm"
                variant="primary"
                isDisabled={state !== 'ready'}
                onPress={() => void save(true)}
              >
                {startChange ? 'Confirmar e salvar' : 'Salvar mesmo assim'}
              </Button>
              <Button size="sm" variant="secondary" onPress={() => setConfirming(false)}>
                Voltar
              </Button>
            </div>
          </Alert.Content>
        </Alert>
      ) : null}
      {canWrite ? (
        <Card.Footer className="pa-school-calendar__actions">
          <Button
            variant="primary"
            onPress={() => void save()}
            isDisabled={
              !changed ||
              state === 'saving' ||
              count > SCHOOL_DAYS_REQUIRED_V1 ||
              !!outOfOrder ||
              !!misplaced ||
              startsOn === undefined
            }
          >
            <SaveLabelV1 saving={state === 'saving'} />
          </Button>
          <Button
            variant="secondary"
            isDisabled={!changed || state === 'saving'}
            onPress={() => {
              setDraft(saved.version === 0 ? startingDays(saved.year) : new Map(saved.days));
              setMarkers(policy ? { ...policy.markers } : null);
              setArmed(null);
              setConfirming(false);
            }}
          >
            Desfazer alterações
          </Button>
        </Card.Footer>
      ) : null}
    </Card>
  );
}
